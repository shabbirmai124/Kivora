from dataclasses import dataclass

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.audit import AuditLog
from app.models.property import Property
from app.models.user import Membership, Organization, User

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass
class CurrentContext:
    user: User
    organization: Organization
    membership: Membership


def get_current_context(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> CurrentContext:
    if credentials is None or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        payload = decode_access_token(credentials.credentials)
        user_id = payload.get("sub")
        org_id = payload.get("org_id")
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user_id or not org_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Malformed token payload.")

    user = db.query(User).filter(User.id == user_id, User.is_active.is_(True)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account unavailable.")

    membership = (
        db.query(Membership)
        .filter(Membership.user_id == user.id, Membership.organization_id == org_id)
        .first()
    )
    if not membership:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Organization membership not found.")

    org = db.query(Organization).filter(Organization.id == org_id).first()
    if not org:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found.")

    return CurrentContext(user=user, organization=org, membership=membership)


def require_roles(*allowed_roles: str):
    """Enforce RBAC role checks for mutating or privileged endpoints."""

    def _guard(ctx: CurrentContext = Depends(get_current_context)) -> CurrentContext:
        if ctx.membership.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{ctx.membership.role}' lacks permission for this operation.",
            )
        return ctx

    return _guard


def get_org_property_or_404(db: Session, property_id: str, organization_id: str) -> Property:
    """Strictly enforce multi-tenant ownership when loading a property."""
    prop = (
        db.query(Property)
        .filter(Property.id == property_id, Property.organization_id == organization_id)
        .first()
    )
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found.")
    return prop


def record_audit(
    db: Session,
    *,
    organization_id: str | None,
    actor_user_id: str | None,
    action: str,
    resource_type: str,
    resource_id: str = "",
    request: Request | None = None,
    metadata: dict | None = None,
) -> None:
    ip = request.client.host if (request and request.client) else "unknown"
    db.add(
        AuditLog(
            organization_id=organization_id,
            actor_user_id=actor_user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip,
            metadata_json=metadata or {},
        )
    )
    db.commit()
