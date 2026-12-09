from sqlalchemy import JSON, Boolean, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, generate_uuid


class Property(TimestampMixin, Base):
    __tablename__ = "properties"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    organization_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    building_type: Mapped[str] = mapped_column(String(64), default="warehouse", nullable=False)
    address_line: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    city: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    country: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)

    floor_area_sqm: Mapped[float | None] = mapped_column(Float, nullable=True)
    ground_floor_elevation_m: Mapped[float] = mapped_column(Float, default=0.3, nullable=False)
    has_basement: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    roof_type: Mapped[str] = mapped_column(String(64), default="concrete", nullable=False)
    drainage_condition: Mapped[str] = mapped_column(String(32), default="fair", nullable=False)
    backup_power: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    critical_assets: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    occupants_count: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    notes: Mapped[str] = mapped_column(Text, default="", nullable=False)

    organization = relationship("Organization", back_populates="properties")
    assessments = relationship(
        "RiskAssessment",
        back_populates="property",
        cascade="all, delete-orphan",
        order_by="desc(RiskAssessment.assessed_at)",
    )
    actions = relationship(
        "ActionItem",
        back_populates="property",
        cascade="all, delete-orphan",
        order_by="desc(ActionItem.created_at)",
    )
    inspections = relationship(
        "InspectionRecord",
        back_populates="property",
        cascade="all, delete-orphan",
    )
