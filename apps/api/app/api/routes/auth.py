import re
import secrets

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentContext, get_current_context, record_audit
from app.core.database import get_db
from app.core.rate_limit import enforce_rate_limit
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import Membership, Organization, User
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    MeResponse,
    OrganizationSummary,
    RegisterRequest,
    UserSummary,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _slugify(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "org"
    return f"{base[:48]}-{secrets.token_hex(3)}"


def _to_auth_response(user: User, org: Organization, role: str) -> AuthResponse:
    token = create_access_token(subject=user.id, org_id=org.id, role=role)
    return AuthResponse(
        access_token=token,
        role=role,
        user=UserSummary(id=user.id, email=user.email, full_name=user.full_name),
        organization=OrganizationSummary(
            id=org.id,
            name=org.name,
            slug=org.slug,
            industry=org.industry,
            country_code=org.country_code,
            currency_code=org.currency_code,
            plan_tier=org.plan_tier,
        ),
    )


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(enforce_rate_limit("auth_register", max_requests=20))],
)
def register(payload: RegisterRequest, request: Request, db: Session = Depends(get_db)) -> AuthResponse:
    normalized_email = payload.email.lower().strip()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        email=normalized_email,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
    )
    org = Organization(
        name=payload.organization_name.strip(),
        slug=_slugify(payload.organization_name),
        industry=payload.industry.strip() or "small_business",
        country_code=payload.country_code.upper(),
        currency_code=payload.currency_code.upper(),
    )
    db.add(user)
    db.add(org)
    db.flush()

    membership = Membership(user_id=user.id, organization_id=org.id, role="owner")
    db.add(membership)
    db.commit()
    db.refresh(user)
    db.refresh(org)

    record_audit(
        db,
        organization_id=org.id,
        actor_user_id=user.id,
        action="user.registered",
        resource_type="organization",
        resource_id=org.id,
        request=request,
        metadata={"email": user.email, "org_slug": org.slug},
    )
    return _to_auth_response(user, org, "owner")


@router.post(
    "/login",
    response_model=AuthResponse,
    dependencies=[Depends(enforce_rate_limit("auth_login", max_requests=25))],
)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> AuthResponse:
    normalized_email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == normalized_email, User.is_active.is_(True)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        record_audit(
            db,
            organization_id=None,
            actor_user_id=user.id if user else None,
            action="user.login_failed",
            resource_type="user",
            resource_id=normalized_email,
            request=request,
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    membership = db.query(Membership).filter(Membership.user_id == user.id).first()
    if not membership:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No organization attached to account.")

    org = db.query(Organization).filter(Organization.id == membership.organization_id).first()
    if not org:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found.")

    record_audit(
        db,
        organization_id=org.id,
        actor_user_id=user.id,
        action="user.logged_in",
        resource_type="user",
        resource_id=user.id,
        request=request,
    )
    return _to_auth_response(user, org, membership.role)


@router.get("/me", response_model=MeResponse)
def get_me(ctx: CurrentContext = Depends(get_current_context)) -> MeResponse:
    return MeResponse(
        user=UserSummary(id=ctx.user.id, email=ctx.user.email, full_name=ctx.user.full_name),
        organization=OrganizationSummary(
            id=ctx.organization.id,
            name=ctx.organization.name,
            slug=ctx.organization.slug,
            industry=ctx.organization.industry,
            country_code=ctx.organization.country_code,
            currency_code=ctx.organization.currency_code,
            plan_tier=ctx.organization.plan_tier,
        ),
        role=ctx.membership.role,
    )
