"""ORM models for temperature conversion records."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import JSON, DateTime, Numeric, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Base class for ORM models."""


class Conversion(Base):
    """A recorded temperature conversion for plant staff workflows."""

    __tablename__ = "conversions"
    __table_args__ = (
        UniqueConstraint(
            "staff_name",
            "source_value",
            "source_unit",
            "converted_unit",
            "created_at",
            name="uq_conversions_seed_identity",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    staff_name: Mapped[str] = mapped_column(String(120), nullable=False)
    source_value: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    source_unit: Mapped[str] = mapped_column(String(20), nullable=False)
    converted_value: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    converted_unit: Mapped[str] = mapped_column(String(20), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    metadata_json: Mapped[dict[str, Any]] = mapped_column(
        "metadata",
        JSON().with_variant(JSONB, "postgresql"),
        nullable=False,
        default=dict,
    )
