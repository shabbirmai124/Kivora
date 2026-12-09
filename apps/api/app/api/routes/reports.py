import re

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.orm import Session, selectinload

from app.api.deps import CurrentContext, get_current_context, get_org_property_or_404, record_audit
from app.core.database import get_db
from app.models.action import ActionItem
from app.models.assessment import RiskAssessment
from app.services.reports.pdf_generator import generate_property_csv, generate_property_pdf_bytes

router = APIRouter(tags=["Reports"])


def _safe_filename(name: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "-", name).strip("-").lower() or "property"


@router.get("/properties/{property_id}/reports/pdf")
def export_property_pdf(
    property_id: str,
    request: Request,
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> Response:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    latest = (
        db.query(RiskAssessment)
        .options(selectinload(RiskAssessment.observations))
        .filter(RiskAssessment.property_id == prop.id)
        .order_by(RiskAssessment.assessed_at.desc())
        .first()
    )
    actions = (
        db.query(ActionItem)
        .filter(ActionItem.property_id == prop.id)
        .order_by(ActionItem.created_at.desc())
        .all()
    )
    pdf_bytes = generate_property_pdf_bytes(
        organization=ctx.organization,
        prop=prop,
        assessment=latest,
        actions=actions,
    )
    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="report.exported_pdf",
        resource_type="property",
        resource_id=prop.id,
        request=request,
    )
    filename = f"kivora-resilience-{_safe_filename(prop.name)}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/properties/{property_id}/reports/csv")
def export_property_csv(
    property_id: str,
    request: Request,
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> Response:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    latest = (
        db.query(RiskAssessment)
        .options(selectinload(RiskAssessment.observations))
        .filter(RiskAssessment.property_id == prop.id)
        .order_by(RiskAssessment.assessed_at.desc())
        .first()
    )
    actions = (
        db.query(ActionItem)
        .filter(ActionItem.property_id == prop.id)
        .order_by(ActionItem.created_at.desc())
        .all()
    )
    csv_text = generate_property_csv(prop=prop, assessment=latest, actions=actions)
    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="report.exported_csv",
        resource_type="property",
        resource_id=prop.id,
        request=request,
    )
    filename = f"kivora-resilience-{_safe_filename(prop.name)}.csv"
    return Response(
        content=csv_text,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
