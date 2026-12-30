"""Tests for TASK-003 demo conversion seeding."""

from __future__ import annotations

import importlib
import json
from collections.abc import Iterator
from pathlib import Path
from unittest import TestCase

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
FORBIDDEN_LABELS = ("sample", "demo", "preview")
CHECK = TestCase()


@pytest.fixture(autouse=True)
def reset_database_engine() -> Iterator[None]:
    import api.db

    api.db._engine = None  # noqa: SLF001
    yield
    if api.db._engine is not None:  # noqa: SLF001
        api.db._engine.dispose()  # noqa: SLF001
    api.db._engine = None  # noqa: SLF001


@pytest.fixture(name="client")
def client_fixture(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Iterator[TestClient]:
    monkeypatch.setenv("AUTH_MODE", "dev")
    monkeypatch.setenv("APP_ENV", "local")
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'app.sqlite3'}")
    monkeypatch.delenv("APP_BASE_URL", raising=False)

    import api.main

    module = importlib.reload(api.main)
    with TestClient(module.app) as client:
        yield client


def test_ac_006_sqlite_fallback_seed_uses_app_database(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """feature_id=4806e30d16934960ba50314e0965a0df task_id=TASK-003.

    AC-006 verifies SQLite fallback seeding creates records in the app database file.
    """
    fallback_path = tmp_path / "temperature_log.sqlite3"
    monkeypatch.delenv("DATABASE_URL", raising=False)

    import api.db
    import api.seed_demo_data

    monkeypatch.setattr(api.db, "DEFAULT_SQLITE_PATH", fallback_path)
    seed_module = importlib.reload(api.seed_demo_data)

    CHECK.assertEqual(seed_module.main(), 0)
    CHECK.assertTrue(fallback_path.exists())

    from api.models import Conversion

    engine = create_engine(f"sqlite:///{fallback_path}", future=True)
    with Session(engine) as session:
        records = list(session.scalars(select(Conversion)).all())
    engine.dispose()

    CHECK.assertEqual(len(records), len(seed_module.SEED_CONVERSIONS))
    CHECK.assertTrue(all(record.metadata_json["facility"] for record in records))


def test_ac_007_configured_database_seed_is_idempotent(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    """feature_id=4806e30d16934960ba50314e0965a0df task_id=TASK-003.

    AC-007 verifies configured database seeding reruns without duplicate records.
    """
    database_path = tmp_path / "configured.sqlite3"
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{database_path}")

    import api.seed_demo_data

    seed_module = importlib.reload(api.seed_demo_data)

    CHECK.assertEqual(seed_module.main(), 0)
    CHECK.assertEqual(seed_module.main(), 0)

    from api.db import get_engine
    from api.models import Conversion

    with Session(get_engine()) as session:
        records = list(session.scalars(select(Conversion)).all())

    CHECK.assertEqual(len(records), len(seed_module.SEED_CONVERSIONS))


def test_ac_008_seeded_records_are_available_to_signed_in_user(
    client: TestClient,
) -> None:
    """feature_id=4806e30d16934960ba50314e0965a0df task_id=TASK-003.

    AC-008 verifies seeded records are readable by a signed-in user and avoid disallowed labels.
    """
    import api.seed_demo_data

    CHECK.assertEqual(api.seed_demo_data.main(), 0)

    response = client.get("/api/conversions", headers={"X-Dev-User": "operator@example.test;user"})

    CHECK.assertEqual(response.status_code, 200)
    records = response.json()
    CHECK.assertEqual(len(records), len(api.seed_demo_data.SEED_CONVERSIONS))
    visible_text = json.dumps(records).lower()
    for label in FORBIDDEN_LABELS:
        CHECK.assertNotIn(label, visible_text)


def test_ac_009_preview_seed_suppresses_credentials() -> None:
    """feature_id=4806e30d16934960ba50314e0965a0df task_id=TASK-003.

    AC-009 verifies preview seed config does not declare or display credentials.
    """
    contract = json.loads((WORKSPACE_ROOT / "buildiq.preview.json").read_text(encoding="utf-8"))

    CHECK.assertEqual(
        contract["seed"],
        {
            "enabled": True,
            "workdir": "backend",
            "command": "python -m api.seed_demo_data",
            "showLoginCredentials": False,
        },
    )
    CHECK.assertIs(contract["showLoginCredentials"], False)
    serialized_contract = json.dumps(contract).lower()
    for credential_key in ("password", "username", "email", "secret"):
        CHECK.assertNotIn(credential_key, serialized_contract)
