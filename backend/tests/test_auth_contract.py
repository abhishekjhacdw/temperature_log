"""Tests for the TASK-AUTH-000 Auth Kit integration contract."""

from __future__ import annotations

import importlib
from collections.abc import Iterator
from unittest import TestCase

import pytest
from fastapi.testclient import TestClient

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


def test_ac_auth_001_health_returns_dev_auth_mode(client: TestClient) -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-AUTH-000.

    AC-AUTH-001 verifies /api/health reports dev mode.
    """
    response = client.get("/api/health")

    CHECK.assertEqual(response.status_code, 200)
    CHECK.assertEqual(response.json(), {"status": "ok", "auth_mode": "dev"})


def test_ac_auth_002_config_is_public_and_me_has_every_app_role(client: TestClient) -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-AUTH-000.

    AC-AUTH-002 verifies public config and dev user roles.
    """
    from api.auth.roles import APP_ROLES

    config_response = client.get("/api/auth/config")
    me_response = client.get("/api/auth/me")

    CHECK.assertEqual(config_response.status_code, 200)
    CHECK.assertEqual(config_response.json(), {"auth_mode": "dev"})
    CHECK.assertEqual(me_response.status_code, 200)
    CHECK.assertEqual(me_response.json()["roles"], list(APP_ROLES))


def test_ac_auth_001_cors_uses_app_base_url_origin_only(monkeypatch: pytest.MonkeyPatch) -> None:
    """run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-AUTH-000.

    AC-AUTH-001 verifies CORS is not wildcarded.
    """
    monkeypatch.setenv("AUTH_MODE", "dev")
    monkeypatch.setenv("APP_ENV", "local")
    monkeypatch.setenv("APP_BASE_URL", "http://127.0.0.1:5173/workspace")

    import api.main

    module = importlib.reload(api.main)
    with TestClient(module.app) as cors_client:
        response = cors_client.options(
            "/api/auth/config",
            headers={
                "Origin": "http://127.0.0.1:5173",
                "Access-Control-Request-Method": "GET",
            },
        )
        denied_response = cors_client.options(
            "/api/auth/config",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET",
            },
        )

    CHECK.assertEqual(
        response.headers["access-control-allow-origin"],
        "http://127.0.0.1:5173",
    )
    CHECK.assertNotIn("access-control-allow-origin", denied_response.headers)
