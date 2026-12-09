from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field

HazardCategory = Literal["flood", "heat", "storm", "drought", "general"]
PriorityLevel = Literal["critical", "high", "medium", "low"]
ActionStatus = Literal["open", "in_progress", "completed", "deferred"]


class ActionCreate(BaseModel):
    property_id: str
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(default="", max_length=2000)
    hazard_category: HazardCategory = "general"
    priority: PriorityLevel = "medium"
    estimated_cost_min: float = Field(default=0.0, ge=0.0)
    estimated_cost_max: float = Field(default=0.0, ge=0.0)
    due_date: date | None = None
    assigned_to_user_id: str | None = None


class ActionUpdate(BaseModel):
    status: ActionStatus | None = None
    priority: PriorityLevel | None = None
    due_date: date | None = None
    assigned_to_user_id: str | None = None
    evidence_notes: str | None = Field(default=None, max_length=2000)


class ActionOut(BaseModel):
    id: str
    organization_id: str
    property_id: str
    property_name: str = ""
    assessment_id: str | None
    title: str
    description: str
    hazard_category: str
    priority: str
    status: str
    estimated_cost_min: float
    estimated_cost_max: float
    currency_code: str
    due_date: date | None
    assigned_to_user_id: str | None
    evidence_notes: str
    source_reference: str
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime
