"""Foundation tests for idempotent demo-data seeding."""

from __future__ import annotations

import importlib
from collections.abc import Iterator
from pathlib import Path
from unittest import TestCase

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

CHECK = TestCase()


@pytest.fixture(autouse=True)
def reset_database_engine() -> Iterator[None]:
    """Reset the shared engine so the SQLite fallback can be patched per test."""
    import api.db

    api.db._engine = None  # noqa: SLF001
    yield
    if api.db._engine is not None:  # noqa: SLF001
        api.db._engine.dispose()  # noqa: SLF001
    api.db._engine = None  # noqa: SLF001


def test_ac_010_sqlite_fallback_seed_is_idempotent(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-004.

    AC-010 verifies seed idempotency against the SQLite fallback helper.
    """
    fallback_path = tmp_path / "temperature_log.sqlite3"
    monkeypatch.delenv("DATABASE_URL", raising=False)

    import api.db
    import api.seed_demo_data

    monkeypatch.setattr(api.db, "DEFAULT_SQLITE_PATH", fallback_path)
    seed_module = importlib.reload(api.seed_demo_data)

    seed_module.init_database()
    first_insert_count = seed_module.seed_conversions()
    second_insert_count = seed_module.seed_conversions()

    from api.models import Conversion

    with Session(api.db.get_engine()) as session:
        records = list(session.scalars(select(Conversion)).all())

    CHECK.assertTrue(fallback_path.exists())
    CHECK.assertEqual(first_insert_count, len(seed_module.SEED_CONVERSIONS))
    CHECK.assertEqual(second_insert_count, 0)
    CHECK.assertEqual(len(records), len(seed_module.SEED_CONVERSIONS))
