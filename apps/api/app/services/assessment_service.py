import asyncio

import httpx
from sqlalchemy.orm import Session

from app.models.action import ActionItem
from app.models.assessment import EnvironmentalObservation, RiskAssessment
from app.models.property import Property
from app.models.user import Organization
from app.services.ingestion.open_meteo import fetch_open_meteo_bundle
from app.services.ingestion.osm import fetch_nearby_context
from app.services.recommendations.planner import compute_due_date, generate_recommendations
from app.services.risk_engine.scoring import compute_hazard_scores


async def run_property_assessment(
    db: Session,
    *,
    prop: Property,
    organization: Organization,
    http_client: httpx.AsyncClient | None = None,
) -> RiskAssessment:
    """Execute end-to-end intelligence cycle: ingest -> score -> persist provenance & actions."""
    bundle, nearby = await asyncio.gather(
        fetch_open_meteo_bundle(prop.latitude, prop.longitude, client=http_client),
        fetch_nearby_context(prop.latitude, prop.longitude, client=http_client),
    )
    bundle.nearby_context = nearby

    scores = compute_hazard_scores(
        bundle,
        ground_floor_elevation_m=prop.ground_floor_elevation_m,
        has_basement=prop.has_basement,
        drainage_condition=prop.drainage_condition,
        roof_type=prop.roof_type,
        backup_power=prop.backup_power,
    )

    assessment = RiskAssessment(
        organization_id=prop.organization_id,
        property_id=prop.id,
        overall_score=scores.overall_score,
        overall_tier=scores.overall_tier,
        flood_score=scores.flood_score,
        flood_tier=scores.flood_tier,
        heat_score=scores.heat_score,
        heat_tier=scores.heat_tier,
        storm_score=scores.storm_score,
        storm_tier=scores.storm_tier,
        drought_score=scores.drought_score,
        drought_tier=scores.drought_tier,
        confidence_level=scores.confidence_level,
        summary=scores.summary,
        uncertainty_notes=scores.uncertainty_notes,
        forecast_series=bundle.forecast_series,
        nearby_context=nearby,
    )
    db.add(assessment)
    db.flush()

    for obs in bundle.observations:
        db.add(
            EnvironmentalObservation(
                assessment_id=assessment.id,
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
        )

    existing_open_titles = {
        row.title
        for row in db.query(ActionItem)
        .filter(ActionItem.property_id == prop.id, ActionItem.status != "completed")
        .all()
    }

    recs = generate_recommendations(
        scores,
        building_type=prop.building_type,
        has_basement=prop.has_basement,
        ground_floor_elevation_m=prop.ground_floor_elevation_m,
        drainage_condition=prop.drainage_condition,
        backup_power=prop.backup_power,
        critical_assets=prop.critical_assets or [],
        roof_type=prop.roof_type,
    )
    for rec in recs:
        if rec.title in existing_open_titles:
            continue
        db.add(
            ActionItem(
                organization_id=prop.organization_id,
                property_id=prop.id,
                assessment_id=assessment.id,
                title=rec.title,
                description=rec.description,
                hazard_category=rec.hazard_category,
                priority=rec.priority,
                status="open",
                estimated_cost_min=rec.estimated_cost_min,
                estimated_cost_max=rec.estimated_cost_max,
                currency_code=organization.currency_code,
                due_date=compute_due_date(rec.due_in_days),
                source_reference=rec.source_reference,
            )
        )

    db.commit()
    db.refresh(assessment)
    return assessment
