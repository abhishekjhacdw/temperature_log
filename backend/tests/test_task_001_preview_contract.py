"""Tests for the TASK-001 BuildIQ preview scaffold contract."""

from __future__ import annotations

import importlib
import json
from collections.abc import Iterator
from pathlib import Path
from unittest import TestCase

import pytest
from fastapi.testclient import TestClient

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
CHECK = TestCase()


@pytest.fixture(name="client")
def client_fixture(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setenv("AUTH_MODE", "dev")
    monkeypatch.setenv("APP_ENV", "local")
    monkeypatch.delenv("APP_BASE_URL", raising=False)

    import api.main

    module = importlib.reload(api.main)
    with TestClient(module.app) as client:
        yield client


def test_ac_001_preview_contract_starts_fastapi_and_react() -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-001.

    AC-001 verifies BuildIQ Preview Contract v1 process wiring.
    """
    contract = json.loads((WORKSPACE_ROOT / "buildiq.preview.json").read_text(encoding="utf-8"))

    CHECK.assertEqual(contract["version"], 1)
    CHECK.assertIs(contract["showLoginCredentials"], False)
    CHECK.assertLessEqual(
        {
            "type": "fastapi",
            "workdir": "backend",
            "entrypoint": "api.main:app",
            "healthPath": "/api/health",
        }.items(),
        contract["processes"][0].items(),
    )
    CHECK.assertLessEqual(
        {"type": "react", "workdir": "frontend"}.items(),
        contract["processes"][1].items(),
    )


def test_ac_002_health_returns_auth_mode_for_internal_user(client: TestClient) -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-001.

    AC-002 verifies /api/health returns status and Auth Kit mode for a signed-in user role.
    """
    response = client.get("/api/health", headers={"X-Dev-User": "operator@example.test;user"})

    CHECK.assertEqual(response.status_code, 200)
    CHECK.assertEqual(response.json(), {"status": "ok", "auth_mode": "dev"})
