from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import generate_uuid, utcnow


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    organization_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("organizations.id", ondelete="CASCADE"), index=True, nullable=False
    )
    property_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False
    )
    assessed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, index=True, nullable=False
    )
    engine_version: Mapped[str] = mapped_column(String(40), default="v1.0-deterministic", nullable=False)

    overall_score: Mapped[float] = mapped_column(Float, nullable=False)
    overall_tier: Mapped[str] = mapped_column(String(32), nullable=False)

    flood_score: Mapped[float] = mapped_column(Float, nullable=False)
    flood_tier: Mapped[str] = mapped_column(String(32), nullable=False)

    heat_score: Mapped[float] = mapped_column(Float, nullable=False)
    heat_tier: Mapped[str] = mapped_column(String(32), nullable=False)

    storm_score: Mapped[float] = mapped_column(Float, nullable=False)
    storm_tier: Mapped[str] = mapped_column(String(32), nullable=False)

    drought_score: Mapped[float] = mapped_column(Float, nullable=False)
    drought_tier: Mapped[str] = mapped_column(String(32), nullable=False)

    confidence_level: Mapped[str] = mapped_column(String(24), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    uncertainty_notes: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    forecast_series: Mapped[list[dict]] = mapped_column(JSON, default=list, nullable=False)
    nearby_context: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False)

    property = relationship("Property", back_populates="assessments")
    observations = relationship(
        "EnvironmentalObservation",
        back_populates="assessment",
        cascade="all, delete-orphan",
    )


class EnvironmentalObservation(Base):
    __tablename__ = "environmental_observations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    assessment_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("risk_assessments.id", ondelete="CASCADE"), index=True, nullable=False
    )
    provider_name: Mapped[str] = mapped_column(String(120), nullable=False)
    provider_url: Mapped[str] = mapped_column(String(255), nullable=False)
    license: Mapped[str] = mapped_column(String(80), nullable=False)
    data_category: Mapped[str] = mapped_column(String(48), nullable=False)
    metric_name: Mapped[str] = mapped_column(String(100), nullable=False)
    metric_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    metric_unit: Mapped[str] = mapped_column(String(40), nullable=False)
    observed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    fetched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    quality_status: Mapped[str] = mapped_column(String(32), default="ok", nullable=False)
    raw_notes: Mapped[str] = mapped_column(Text, default="", nullable=False)

    assessment = relationship("RiskAssessment", back_populates="observations")
