from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field

RoleType = Literal["owner", "admin", "manager", "viewer"]


class MemberOut(BaseModel):
    membership_id: str
    user_id: str
    email: EmailStr
    full_name: str
    role: RoleType
    created_at: datetime


class InviteMemberRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=120)
    role: RoleType = "manager"
    temporary_password: str = Field(min_length=10, max_length=128)


class UpdateMemberRoleRequest(BaseModel):
    role: RoleType


class OrganizationDetailResponse(BaseModel):
    id: str
    name: str
    slug: str
    industry: str
    country_code: str
    currency_code: str
    plan_tier: str
    members: list[MemberOut]
    property_count: int
    open_actions_count: int
    completed_actions_count: int


class AuditLogOut(BaseModel):
    id: str
    actor_user_id: str | None
    action: str
    resource_type: str
    resource_id: str
    ip_address: str
    metadata_json: dict
    created_at: datetime
