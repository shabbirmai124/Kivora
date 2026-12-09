from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentContext, get_current_context, record_audit, require_roles
from app.core.database import get_db
from app.core.security import hash_password
from app.models.action import ActionItem
from app.models.property import Property
from app.models.user import Membership, User
from app.schemas.organization import (
    InviteMemberRequest,
    MemberOut,
    OrganizationDetailResponse,
    UpdateMemberRoleRequest,
)

router = APIRouter(prefix="/organizations", tags=["Organizations & RBAC"])


@router.get("/current", response_model=OrganizationDetailResponse)
def get_current_organization(
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> OrganizationDetailResponse:
    rows = (
        db.query(Membership, User)
        .join(User, User.id == Membership.user_id)
        .filter(Membership.organization_id == ctx.organization.id)
        .order_by(Membership.created_at.asc())
        .all()
    )
    members = [
        MemberOut(
            membership_id=m.id,
            user_id=u.id,
            email=u.email,
            full_name=u.full_name,
            role=m.role,
            created_at=m.created_at,
        )
        for m, u in rows
    ]
    prop_count = db.query(Property).filter(Property.organization_id == ctx.organization.id).count()
    open_actions = (
        db.query(ActionItem)
        .filter(ActionItem.organization_id == ctx.organization.id, ActionItem.status != "completed")
        .count()
    )
    completed_actions = (
        db.query(ActionItem)
        .filter(ActionItem.organization_id == ctx.organization.id, ActionItem.status == "completed")
        .count()
    )
    return OrganizationDetailResponse(
        id=ctx.organization.id,
        name=ctx.organization.name,
        slug=ctx.organization.slug,
        industry=ctx.organization.industry,
        country_code=ctx.organization.country_code,
        currency_code=ctx.organization.currency_code,
        plan_tier=ctx.organization.plan_tier,
        members=members,
        property_count=prop_count,
        open_actions_count=open_actions,
        completed_actions_count=completed_actions,
    )


@router.post("/members", response_model=MemberOut, status_code=status.HTTP_201_CREATED)
def add_member(
    payload: InviteMemberRequest,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db),
) -> MemberOut:
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if user:
        existing_membership = (
            db.query(Membership)
            .filter(Membership.user_id == user.id, Membership.organization_id == ctx.organization.id)
            .first()
        )
        if existing_membership:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="User is already a member.")
    else:
        user = User(
            email=email,
            full_name=payload.full_name.strip(),
            password_hash=hash_password(payload.temporary_password),
        )
        db.add(user)
        db.flush()

    membership = Membership(user_id=user.id, organization_id=ctx.organization.id, role=payload.role)
    db.add(membership)
    db.commit()
    db.refresh(membership)

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="member.added",
        resource_type="membership",
        resource_id=membership.id,
        request=request,
        metadata={"email": user.email, "role": membership.role},
    )
    return MemberOut(
        membership_id=membership.id,
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=membership.role,
        created_at=membership.created_at,
    )


@router.patch("/members/{member_id}", response_model=MemberOut)
def update_member_role(
    member_id: str,
    payload: UpdateMemberRoleRequest,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db),
) -> MemberOut:
    membership = (
        db.query(Membership)
        .filter(Membership.id == member_id, Membership.organization_id == ctx.organization.id)
        .first()
    )
    if not membership:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found.")

    if membership.role == "owner" and payload.role != "owner":
        owner_count = (
            db.query(Membership)
            .filter(Membership.organization_id == ctx.organization.id, Membership.role == "owner")
            .count()
        )
        if owner_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot demote the sole organization owner.",
            )

    old_role = membership.role
    membership.role = payload.role
    db.commit()
    db.refresh(membership)

    user = db.query(User).filter(User.id == membership.user_id).first()
    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="member.role_updated",
        resource_type="membership",
        resource_id=membership.id,
        request=request,
        metadata={"old_role": old_role, "new_role": payload.role},
    )
    return MemberOut(
        membership_id=membership.id,
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=membership.role,
        created_at=membership.created_at,
    )
