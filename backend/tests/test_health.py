"""Foundation tests for the public health endpoint."""

from __future__ import annotations

import importlib
from collections.abc import Iterator
from pathlib import Path
from unittest import TestCase

import pytest
from fastapi.testclient import TestClient

CHECK = TestCase()


@pytest.fixture(autouse=True)
def reset_database_engine() -> Iterator[None]:
    """Reset the shared engine so each test can isolate database settings."""
    import api.db

    api.db._engine = None  # noqa: SLF001
    yield
    if api.db._engine is not None:  # noqa: SLF001
        api.db._engine.dispose()  # noqa: SLF001
    api.db._engine = None  # noqa: SLF001


@pytest.fixture(name="client")
def client_fixture(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Iterator[TestClient]:
    """Create a dev-mode client using an isolated SQLite database."""
    monkeypatch.setenv("AUTH_MODE", "dev")
    monkeypatch.setenv("APP_ENV", "local")
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'health.sqlite3'}")
    monkeypatch.delenv("APP_BASE_URL", raising=False)

    import api.main

    module = importlib.reload(api.main)
    with TestClient(module.app) as client:
        yield client


def test_ac_010_health_response_reports_mode_without_secrets(client: TestClient) -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-004.

    AC-010 verifies health returns status/auth_mode and does not expose secret fields.
    """
    response = client.get("/api/health")

    CHECK.assertEqual(response.status_code, 200)
    CHECK.assertEqual(response.json(), {"status": "ok", "auth_mode": "dev"})
    serialized_payload = response.text.lower()
    for forbidden in ("secret", "token", "password", "credential", "database_url"):
        CHECK.assertNotIn(forbidden, serialized_payload)
