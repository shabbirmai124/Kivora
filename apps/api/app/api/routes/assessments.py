from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session, selectinload

from app.api.deps import (
    CurrentContext,
    get_current_context,
    get_org_property_or_404,
    record_audit,
    require_roles,
)
from app.core.database import get_db
from app.core.rate_limit import enforce_rate_limit
from app.models.assessment import RiskAssessment
from app.models.property import Property
from app.schemas.risk import ObservationOut, RiskAssessmentOut
from app.services.assessment_service import run_property_assessment

router = APIRouter(tags=["Risk Assessments & RiskMap"])


def _serialize_assessment(assessment: RiskAssessment) -> RiskAssessmentOut:
    return RiskAssessmentOut(
        id=assessment.id,
        organization_id=assessment.organization_id,
        property_id=assessment.property_id,
        assessed_at=assessment.assessed_at,
        engine_version=assessment.engine_version,
        overall_score=assessment.overall_score,
        overall_tier=assessment.overall_tier,
        flood_score=assessment.flood_score,
        flood_tier=assessment.flood_tier,
        heat_score=assessment.heat_score,
        heat_tier=assessment.heat_tier,
        storm_score=assessment.storm_score,
        storm_tier=assessment.storm_tier,
        drought_score=assessment.drought_score,
        drought_tier=assessment.drought_tier,
        confidence_level=assessment.confidence_level,
        summary=assessment.summary,
        uncertainty_notes=assessment.uncertainty_notes or [],
        forecast_series=assessment.forecast_series or [],
        nearby_context=assessment.nearby_context or {},
        observations=[
            ObservationOut(
                id=obs.id,
                provider_name=obs.provider_name,
                provider_url=obs.provider_url,
                license=obs.license,
                data_category=obs.data_category,
                metric_name=obs.metric_name,
                metric_value=obs.metric_value,
                metric_unit=obs.metric_unit,
                observed_at=obs.observed_at,
                fetched_at=obs.fetched_at,
                quality_status=obs.quality_status,
                raw_notes=obs.raw_notes,
            )
            for obs in assessment.observations
        ],
    )


@router.post(
    "/properties/{property_id}/assessments",
    response_model=RiskAssessmentOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(enforce_rate_limit("run_assessment", max_requests=20))],
)
async def trigger_property_assessment(
    property_id: str,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> RiskAssessmentOut:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    assessment = await run_property_assessment(db, prop=prop, organization=ctx.organization)

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="assessment.executed",
        resource_type="risk_assessment",
        resource_id=assessment.id,
        request=request,
        metadata={
            "property_id": prop.id,
            "overall_score": assessment.overall_score,
            "confidence": assessment.confidence_level,
        },
    )
    return _serialize_assessment(assessment)


@router.get("/properties/{property_id}/assessments", response_model=list[RiskAssessmentOut])
def list_property_assessments(
    property_id: str,
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> list[RiskAssessmentOut]:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    rows = (
        db.query(RiskAssessment)
        .options(selectinload(RiskAssessment.observations))
        .filter(RiskAssessment.property_id == prop.id)
        .order_by(RiskAssessment.assessed_at.desc())
        .limit(20)
        .all()
    )
    return [_serialize_assessment(row) for row in rows]


@router.get("/assessments/map-geojson")
def get_riskmap_geojson(
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> dict:
    """Return RFC 7946 GeoJSON FeatureCollection for the interactive MapLibre RiskMap."""
    props = (
        db.query(Property)
        .filter(Property.organization_id == ctx.organization.id)
        .all()
    )
    features = []
    for prop in props:
        latest = (
            db.query(RiskAssessment)
            .filter(RiskAssessment.property_id == prop.id)
            .order_by(RiskAssessment.assessed_at.desc())
            .first()
        )
        features.append(
            {
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [prop.longitude, prop.latitude],
                },
                "properties": {
                    "property_id": prop.id,
                    "name": prop.name,
                    "building_type": prop.building_type,
                    "city": prop.city,
                    "country": prop.country,
                    "overall_score": latest.overall_score if latest else None,
                    "overall_tier": latest.overall_tier if latest else "unassessed",
                    "flood_tier": latest.flood_tier if latest else "unassessed",
                    "heat_tier": latest.heat_tier if latest else "unassessed",
                    "storm_tier": latest.storm_tier if latest else "unassessed",
                    "drought_tier": latest.drought_tier if latest else "unassessed",
                    "confidence_level": latest.confidence_level if latest else "none",
                },
            }
        )
    return {"type": "FeatureCollection", "features": features}
