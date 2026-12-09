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
from app.core.rate_limit import enforce_rate_limit
from app.models.action import ActionItem
from app.models.assessment import RiskAssessment
from app.models.property import Property
from app.schemas.property import (
    GeocodeResult,
    LatestRiskBrief,
    PropertyCreate,
    PropertyOut,
    PropertyUpdate,
)
from app.services.ingestion.osm import geocode_place

router = APIRouter(prefix="/properties", tags=["Properties"])


def _serialize_property(db: Session, prop: Property) -> PropertyOut:
    latest = (
        db.query(RiskAssessment)
        .filter(RiskAssessment.property_id == prop.id)
        .order_by(RiskAssessment.assessed_at.desc())
        .first()
    )
    open_count = (
        db.query(ActionItem)
        .filter(ActionItem.property_id == prop.id, ActionItem.status != "completed")
        .count()
    )
    done_count = (
        db.query(ActionItem)
        .filter(ActionItem.property_id == prop.id, ActionItem.status == "completed")
        .count()
    )
    brief = (
        LatestRiskBrief(
            id=latest.id,
            assessed_at=latest.assessed_at,
            overall_score=latest.overall_score,
            overall_tier=latest.overall_tier,
            flood_tier=latest.flood_tier,
            heat_tier=latest.heat_tier,
            storm_tier=latest.storm_tier,
            drought_tier=latest.drought_tier,
            confidence_level=latest.confidence_level,
        )
        if latest
        else None
    )
    return PropertyOut(
        id=prop.id,
        organization_id=prop.organization_id,
        name=prop.name,
        building_type=prop.building_type,
        address_line=prop.address_line,
        city=prop.city,
        country=prop.country,
        latitude=prop.latitude,
        longitude=prop.longitude,
        floor_area_sqm=prop.floor_area_sqm,
        ground_floor_elevation_m=prop.ground_floor_elevation_m,
        has_basement=prop.has_basement,
        roof_type=prop.roof_type,
        drainage_condition=prop.drainage_condition,
        backup_power=prop.backup_power,
        critical_assets=prop.critical_assets or [],
        occupants_count=prop.occupants_count,
        notes=prop.notes,
        created_at=prop.created_at,
        updated_at=prop.updated_at,
        latest_assessment=brief,
        open_actions_count=open_count,
        completed_actions_count=done_count,
    )


@router.get(
    "/geocode",
    response_model=list[GeocodeResult],
    dependencies=[Depends(enforce_rate_limit("geocode_search", max_requests=30))],
)
async def search_geocode(
    q: str = Query(min_length=2, max_length=200),
    _: CurrentContext = Depends(get_current_context),
) -> list[GeocodeResult]:
    try:
        items = await geocode_place(q)
        return [GeocodeResult(**item) for item in items]
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Geocoding service temporarily unavailable: {type(exc).__name__}",
        )


@router.get("", response_model=list[PropertyOut])
def list_properties(
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> list[PropertyOut]:
    rows = (
        db.query(Property)
        .filter(Property.organization_id == ctx.organization.id)
        .order_by(Property.updated_at.desc())
        .all()
    )
    return [_serialize_property(db, prop) for prop in rows]


@router.post("", response_model=PropertyOut, status_code=status.HTTP_201_CREATED)
def create_property(
    payload: PropertyCreate,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> PropertyOut:
    prop = Property(
        organization_id=ctx.organization.id,
        **payload.model_dump(),
    )
    db.add(prop)
    db.commit()
    db.refresh(prop)

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="property.created",
        resource_type="property",
        resource_id=prop.id,
        request=request,
        metadata={"name": prop.name, "lat": prop.latitude, "lon": prop.longitude},
    )
    return _serialize_property(db, prop)


@router.get("/{property_id}", response_model=PropertyOut)
def get_property(
    property_id: str,
    ctx: CurrentContext = Depends(get_current_context),
    db: Session = Depends(get_db),
) -> PropertyOut:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    return _serialize_property(db, prop)


@router.patch("/{property_id}", response_model=PropertyOut)
def update_property(
    property_id: str,
    payload: PropertyUpdate,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db),
) -> PropertyOut:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(prop, key, value)
    db.commit()
    db.refresh(prop)

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="property.updated",
        resource_type="property",
        resource_id=prop.id,
        request=request,
        metadata={"updated_fields": sorted(updates.keys())},
    )
    return _serialize_property(db, prop)


@router.delete("/{property_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_property(
    property_id: str,
    request: Request,
    ctx: CurrentContext = Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db),
) -> None:
    prop = get_org_property_or_404(db, property_id, ctx.organization.id)
    prop_name = prop.name
    db.delete(prop)
    db.commit()

    record_audit(
        db,
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        action="property.deleted",
        resource_type="property",
        resource_id=property_id,
        request=request,
        metadata={"name": prop_name},
    )
