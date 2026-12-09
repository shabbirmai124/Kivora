from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)
    organization_name: str = Field(min_length=2, max_length=160)
    industry: str = Field(default="small_business", max_length=80)
    country_code: str = Field(default="US", min_length=2, max_length=8)
    currency_code: str = Field(default="USD", min_length=3, max_length=8)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserSummary(BaseModel):
    id: str
    email: EmailStr
    full_name: str


class OrganizationSummary(BaseModel):
    id: str
    name: str
    slug: str
    industry: str
    country_code: str
    currency_code: str
    plan_tier: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user: UserSummary
    organization: OrganizationSummary


class MeResponse(BaseModel):
    user: UserSummary
    organization: OrganizationSummary
    role: str
