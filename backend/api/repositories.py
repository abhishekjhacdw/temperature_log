"""Repository helpers for application persistence operations."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Conversion


@dataclass(frozen=True)
class ConversionSeedRecord:
    """Data needed to create an idempotent seeded conversion record."""

    staff_name: str
    source_value: Decimal
    source_unit: str
    converted_value: Decimal
    converted_unit: str
    created_at: datetime
    metadata: dict[str, Any]


class ConversionRepository:
    """Data access boundary for conversion records."""

    def __init__(self, session: Session) -> None:
        self._session = session

    def list_recent(self) -> list[Conversion]:
        """Return conversion records newest first."""
        statement = select(Conversion).order_by(Conversion.created_at.desc(), Conversion.id.desc())
        return list(self._session.scalars(statement).all())

    def seed_missing(self, records: Iterable[ConversionSeedRecord]) -> int:
        """Insert seed records that are not already present and return the insert count."""
        inserted = 0
        for record in records:
            if self._seed_record_exists(record):
                continue
            self._session.add(
                Conversion(
                    staff_name=record.staff_name,
                    source_value=record.source_value,
                    source_unit=record.source_unit,
                    converted_value=record.converted_value,
                    converted_unit=record.converted_unit,
                    created_at=record.created_at,
                    metadata_json=record.metadata,
                )
            )
            inserted += 1
        return inserted

    def _seed_record_exists(self, record: ConversionSeedRecord) -> bool:
        statement = select(Conversion.id).where(
            Conversion.staff_name == record.staff_name,
            Conversion.source_value == record.source_value,
            Conversion.source_unit == record.source_unit,
            Conversion.converted_unit == record.converted_unit,
            Conversion.created_at == record.created_at,
        )
        return self._session.execute(statement).first() is not None
