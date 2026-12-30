"""Idempotently seed realistic temperature conversion data."""

from __future__ import annotations

import json
import logging
import sys
from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy.exc import SQLAlchemyError

from .db import SessionLocal, database_label, get_engine, init_database
from .repositories import ConversionRepository, ConversionSeedRecord

logger = logging.getLogger(__name__)
SEED_REQUEST_ID = "seed-demo-data"


class StructuredSeedFormatter(logging.Formatter):
    """Format seed command logs as structured JSON lines."""

    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "level": record.levelname,
            "time": self.formatTime(record, "%Y-%m-%dT%H:%M:%S%z"),
            "request_id": getattr(record, "request_id", SEED_REQUEST_ID),
            "message": record.getMessage(),
        }
        return json.dumps(payload, separators=(",", ":"))


def configure_logging() -> None:
    """Configure structured logging for the seed command."""
    handler = logging.StreamHandler()
    handler.setFormatter(StructuredSeedFormatter())
    logging.basicConfig(level=logging.INFO, handlers=[handler], force=True)


SEED_CONVERSIONS: tuple[ConversionSeedRecord, ...] = (
    ConversionSeedRecord(
        staff_name="Maya Chen",
        source_value=Decimal("68.00"),
        source_unit="F",
        converted_value=Decimal("20.00"),
        converted_unit="C",
        created_at=datetime(2026, 3, 4, 13, 15, tzinfo=UTC),
        metadata={
            "facility": "North Line Packaging",
            "area": "Finished goods cooler",
            "instrument": "Wall sensor T-18",
            "shift": "Day",
        },
    ),
    ConversionSeedRecord(
        staff_name="Jordan Rivera",
        source_value=Decimal("4.00"),
        source_unit="C",
        converted_value=Decimal("39.20"),
        converted_unit="F",
        created_at=datetime(2026, 3, 4, 14, 5, tzinfo=UTC),
        metadata={
            "facility": "West Assembly",
            "area": "Adhesive storage",
            "instrument": "Handheld probe HP-7",
            "shift": "Day",
        },
    ),
    ConversionSeedRecord(
        staff_name="Nora Okafor",
        source_value=Decimal("185.00"),
        source_unit="F",
        converted_value=Decimal("85.00"),
        converted_unit="C",
        created_at=datetime(2026, 3, 5, 2, 40, tzinfo=UTC),
        metadata={
            "facility": "South Heat Treat",
            "area": "Quench tank inlet",
            "instrument": "Process display PD-42",
            "shift": "Night",
        },
    ),
    ConversionSeedRecord(
        staff_name="Eli Morgan",
        source_value=Decimal("-18.00"),
        source_unit="C",
        converted_value=Decimal("-0.40"),
        converted_unit="F",
        created_at=datetime(2026, 3, 5, 9, 30, tzinfo=UTC),
        metadata={
            "facility": "Central Cold Storage",
            "area": "Blast freezer bay 2",
            "instrument": "Rack sensor RS-3",
            "shift": "Morning",
        },
    ),
)


def seed_conversions() -> int:
    """Create missing conversion records and return the number inserted."""
    with SessionLocal(bind=get_engine()) as session:
        inserted = ConversionRepository(session).seed_missing(SEED_CONVERSIONS)
        session.commit()
    return inserted


def main() -> int:
    """Run idempotent preview data seeding."""
    configure_logging()
    try:
        init_database()
        inserted = seed_conversions()
    except SQLAlchemyError as exc:
        logger.error(
            "Unable to seed conversion data in %s: %s",
            database_label(),
            exc,
            extra={"request_id": SEED_REQUEST_ID},
        )
        return 1
    except OSError as exc:
        logger.error(
            "Unable to access the configured database location: %s",
            exc,
            extra={"request_id": SEED_REQUEST_ID},
        )
        return 1

    logger.info(
        "Conversion data seed complete; inserted %s records",
        inserted,
        extra={"request_id": SEED_REQUEST_ID},
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
