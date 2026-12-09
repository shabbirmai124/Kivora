from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.api.deps import (
    CurrentContext,
    get_current_context,
    get_org_property_or_404,
    record_audit,
    require_roles,
)
from app.core.database import get_db
from app.models.action import ActionItem
from app.models.property import Property
from app.models.user import Membership
from app.schemas.action import ActionCreate, ActionOut, ActionUpdate

router = APIRouter(prefix="/actions", tags=["Action Planner"])


def _serialize_action(item: ActionItem, property_name: str = "") -> ActionOut:
    return ActionOut(
        id=item.id,
        organization_id=item.organization_id,
        property_id=item.property_id,
        property_name=property_name,
        assessment_id=item.assessment_id,
        title=item.title,
        description=item.description,
        hazard_category=item.hazard_category,
        priority=item.priority,
        status=item.status,
        estimated_cost_min=item.estimated_cost_min,
        estimated_cost_max=item.estimated_cost_max,
        currency_code=item.currency_code,
        due_date=item.due_date,
        assigned_to_user_id=item.assigned_to_user_id,
        evidence_notes=item.evidence_notes,
        source_reference=item.source_reference,
        completed_at=item.completed_at,
        created_at=item.created_at,
        updated_at=item.updated_at,
    )


@router.get("", response_model=list[ActionOut])
def list_actions(
    property_id: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> list[ActionOut]:
    query = (
        db.query(ActionItem, Property.name)
        .join(Property, Property.id == ActionItem.property_id)
        .filter(ActionItem.organization_id == ctx.organization.id)
    )
    if property_id:
        query = query.filter(ActionItem.property_id == property_id)
    if status_filter:
        query = query.filter(ActionItem.status == status_filter)
    if priority:
        query = query.filter(ActionItem.priority == priority)

    rows = query.order_by(ActionItem.created_at.desc()).all()
    return [_serialize_action(item, prop_name) for item, prop_name in rows]


@router.post("", response_model=ActionOut, status_code=status.HTTP_201_CREATED)
def create_action(
    payload: ActionCreate,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> ActionOut:
    prop = get_org_property_or_404(db, payload.property_id, ctx.organization.id)
    if payload.assigned_to_user_id:
        member = (
            db.query(Membership)
            .filter(
                Membership.user_id == payload.assigned_to_user_id,
                Membership.organization_id == ctx.organization.id,
            )
            .first()
        )
        if not member:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Assignee is not in this organization.")

    item = ActionItem(
        organization_id=ctx.organization.id,
        property_id=prop.id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        hazard_category=payload.hazard_category,
        priority=payload.priority,
        status="open",
        estimated_cost_min=payload.estimated_cost_min,
        estimated_cost_max=max(payload.estimated_cost_min, payload.estimated_cost_max),
        currency_code=ctx.organization.currency_code,
        due_date=payload.due_date,
        assigned_to_user_id=payload.assigned_to_user_id,
        source_reference="Organization Custom Action",
    )
    db.add(item)
    db.commit()
    db.refresh(item)

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="action.created",
        resource_type="action_item",
        resource_id=item.id,
        request=request,
        metadata={"property_id": prop.id, "priority": item.priority},
    )
    return _serialize_action(item, prop.name)


@router.patch("/{action_id}", response_model=ActionOut)
def update_action(
    action_id: str,
    payload: ActionUpdate,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> ActionOut:
    item = (
        db.query(ActionItem)
        .filter(ActionItem.id == action_id, ActionItem.organization_id == ctx.organization.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action item not found.")

    updates = payload.model_dump(exclude_unset=True)
    if "assigned_to_user_id" in updates and updates["assigned_to_user_id"] is not None:
        member = (
            db.query(Membership)
            .filter(
                Membership.user_id == updates["assigned_to_user_id"],
                Membership.organization_id == ctx.organization.id,
            )
            .first()
        )
        if not member:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Assignee is not in this organization.")

    for key, value in updates.items():
        setattr(item, key, value)

    if "status" in updates:
        item.completed_at = datetime.now(timezone.utc) if updates["status"] == "completed" else None

    db.commit()
    db.refresh(item)

    prop = db.query(Property).filter(Property.id == item.property_id).first()
    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="action.updated",
        resource_type="action_item",
        resource_id=item.id,
        request=request,
        metadata={"status": item.status},
    )
    return _serialize_action(item, prop.name if prop else "")
