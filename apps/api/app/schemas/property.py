from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

BuildingType = Literal[
    "warehouse",
    "retail_shop",
    "office",
    "apartment_building",
    "factory",
    "school",
    "farm_facility",
    "other",
]
DrainageCondition = Literal["good", "fair", "poor", "unknown"]
RoofType = Literal["concrete", "metal_uninsulated", "metal_insulated", "shingle", "tile", "flat_membrane", "other"]


class PropertyCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    building_type: BuildingType = "warehouse"
    address_line: str = Field(default="", max_length=255)
    city: str = Field(default="", max_length=120)
    country: str = Field(default="", max_length=120)
    latitude: float = Field(ge=-90.0, le=90.0)
    longitude: float = Field(ge=-180.0, le=180.0)
    floor_area_sqm: float | None = Field(default=None, gt=0, le=10_000_000)
    ground_floor_elevation_m: float = Field(default=0.3, ge=-20.0, le=100.0)
    has_basement: bool = False
    roof_type: RoofType = "concrete"
    drainage_condition: DrainageCondition = "fair"
    backup_power: bool = False
    critical_assets: list[str] = Field(default_factory=list, max_length=20)
    occupants_count: int = Field(default=5, ge=0, le=100_000)
    notes: str = Field(default="", max_length=2000)


class PropertyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    building_type: BuildingType | None = None
    address_line: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=120)
    country: str | None = Field(default=None, max_length=120)
    latitude: float | None = Field(default=None, ge=-90.0, le=90.0)
    longitude: float | None = Field(default=None, ge=-180.0, le=180.0)
    floor_area_sqm: float | None = Field(default=None, gt=0, le=10_000_000)
    ground_floor_elevation_m: float | None = Field(default=None, ge=-20.0, le=100.0)
    has_basement: bool | None = None
    roof_type: RoofType | None = None
    drainage_condition: DrainageCondition | None = None
    backup_power: bool | None = None
    critical_assets: list[str] | None = Field(default=None, max_length=20)
    occupants_count: int | None = Field(default=None, ge=0, le=100_000)
    notes: str | None = Field(default=None, max_length=2000)


class GeocodeResult(BaseModel):
    display_name: str
    latitude: float
    longitude: float
    city: str = ""
    country: str = ""
    provider: str = "OpenStreetMap Nominatim"
    license: str = "ODbL"


class LatestRiskBrief(BaseModel):
    id: str
    assessed_at: datetime
    overall_score: float
    overall_tier: str
    flood_tier: str
    heat_tier: str
    storm_tier: str
    drought_tier: str
    confidence_level: str


class PropertyOut(BaseModel):
    id: str
    organization_id: str
    name: str
    building_type: str
    address_line: str
    city: str
    country: str
    latitude: float
    longitude: float
    floor_area_sqm: float | None
    ground_floor_elevation_m: float
    has_basement: bool
    roof_type: str
    drainage_condition: str
    backup_power: bool
    critical_assets: list[str]
    occupants_count: int
    notes: str
    created_at: datetime
    updated_at: datetime
    latest_assessment: LatestRiskBrief | None = None
    open_actions_count: int = 0
    completed_actions_count: int = 0
