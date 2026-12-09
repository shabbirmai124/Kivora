from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


InspectionStatus = Literal["scheduled", "in_progress", "completed", "cancelled"]


class InspectionCreate(BaseModel):
    property_id: str
    findings: str = Field(default="", max_length=4000)
    next_due_at: datetime | None = None


class InspectionUpdate(BaseModel):
    status: InspectionStatus | None = None
    findings: str | None = Field(default=None, max_length=4000)
    inspected_at: datetime | None = None
    next_due_at: datetime | None = None


class InspectionOut(BaseModel):
    id: str
    organization_id: str
    property_id: str
    property_name: str
    inspector_user_id: str | None
    status: str
    findings: str
    inspected_at: datetime | None
    next_due_at: datetime | None
    created_at: datetime
