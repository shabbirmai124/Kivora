from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentContext, get_current_context, get_org_property_or_404, record_audit, require_roles
from app.core.database import get_db
from app.models.inspection import InspectionRecord
from app.models.property import Property
from app.schemas.inspection import InspectionCreate, InspectionOut, InspectionUpdate

router = APIRouter(prefix="/inspections", tags=["Inspections"])


def _serialize(record: InspectionRecord, property_name: str) -> InspectionOut:
    return InspectionOut(
        id=record.id,
        organization_id=record.organization_id,
        property_id=record.property_id,
        property_name=property_name,
        inspector_user_id=record.inspector_user_id,
        status=record.status,
        findings=record.findings,
        inspected_at=record.inspected_at,
        next_due_at=record.next_due_at,
        created_at=record.created_at,
    )


@router.get("", response_model=list[InspectionOut])
def list_inspections(
    property_id: str | None = Query(default=None),
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> list[InspectionOut]:
    query = (
        db.query(InspectionRecord, Property.name)
        .join(Property, Property.id == InspectionRecord.property_id)
        .filter(InspectionRecord.organization_id == ctx.organization.id)
    )
    if property_id:
        query = query.filter(InspectionRecord.property_id == property_id)
    rows = query.order_by(InspectionRecord.next_due_at.asc(), InspectionRecord.created_at.desc()).all()
    return [_serialize(record, name) for record, name in rows]


@router.post("", response_model=InspectionOut, status_code=status.HTTP_201_CREATED)
def create_inspection(
    payload: InspectionCreate,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> InspectionOut:
    prop = get_org_property_or_404(db, payload.property_id, ctx.organization.id)
    record = InspectionRecord(
        organization_id=ctx.organization.id,
        property_id=prop.id,
        inspector_user_id=ctx.user.id,
        status="scheduled",
        findings=payload.findings.strip(),
        next_due_at=payload.next_due_at,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="inspection.scheduled",
        resource_type="inspection",
        resource_id=record.id,
        request=request,
        metadata={"property_id": prop.id},
    )
    return _serialize(record, prop.name)


@router.patch("/{inspection_id}", response_model=InspectionOut)
def update_inspection(
    inspection_id: str,
    payload: InspectionUpdate,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> InspectionOut:
    record = (
        db.query(InspectionRecord)
        .filter(
            InspectionRecord.id == inspection_id,
            InspectionRecord.organization_id == ctx.organization.id,
        )
        .first()
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inspection not found.")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(record, key, value)
    if updates.get("status") == "completed" and not record.inspected_at:
        record.inspected_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(record)
    prop = db.query(Property).filter(Property.id == record.property_id).first()
    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="inspection.updated",
        resource_type="inspection",
        resource_id=record.id,
        request=request,
        metadata={"status": record.status},
    )
    return _serialize(record, prop.name if prop else "")
