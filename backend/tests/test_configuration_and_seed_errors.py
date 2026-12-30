"""Tests for configuration validation and seed failure reporting."""

from __future__ import annotations

import importlib
import json
from collections.abc import Callable
from unittest import TestCase

import pytest
from sqlalchemy.exc import SQLAlchemyError

CHECK = TestCase()


def test_oidc_settings_load_valid_environment() -> None:
    env = {
        "AUTH_MODE": "oidc",
        "APP_ENV": "local",
        "OIDC_ISSUER": "http://localhost:8080/realms/plant",
        "OIDC_CLIENT_ID": "temperature-log",
        "OIDC_AUDIENCE": "temperature-log-api",
        "APP_BASE_URL": "http://localhost:5173",
        "OIDC_SCOPES": "openid profile email",
        "OIDC_ROLES_CLAIM": "groups",
        "ROLE_MAP": '{"plant-operators":"user"}',
    }

    from api.auth.settings import load_settings

    settings = load_settings(("user",), env)

    CHECK.assertEqual(settings.issuer, "http://localhost:8080/realms/plant")
    CHECK.assertEqual(settings.app_base_url, "http://localhost:5173")
    CHECK.assertEqual(settings.roles_claim, "groups")
    CHECK.assertEqual(settings.role_map, {"plant-operators": "user"})


@pytest.mark.parametrize(
    "operation",
    [
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {"AUTH_MODE": "dev", "APP_ENV": "prod"},
        ),
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {"AUTH_MODE": "invalid", "APP_ENV": "local"},
        ),
        lambda: __import__("api.auth.settings", fromlist=["require_url"]).require_url(
            "http://example.com",
            "OIDC_ISSUER",
            app_env="prod",
        ),
        lambda: __import__("api.auth.settings", fromlist=["require_url"]).require_url(
            "https://example.com/app",
            "APP_BASE_URL",
            app_env="prod",
            origin=True,
        ),
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {"AUTH_MODE": "oidc", "APP_ENV": "local"},
        ),
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {
                "AUTH_MODE": "oidc",
                "APP_ENV": "local",
                "OIDC_ISSUER": "http://localhost:8080",
                "OIDC_CLIENT_ID": "temperature-log",
                "OIDC_AUDIENCE": "temperature-log-api",
                "APP_BASE_URL": "http://localhost:5173",
                "OIDC_SCOPES": "profile email",
            },
        ),
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {
                "AUTH_MODE": "oidc",
                "APP_ENV": "local",
                "OIDC_ISSUER": "http://localhost:8080",
                "OIDC_CLIENT_ID": "temperature-log",
                "OIDC_AUDIENCE": "temperature-log-api",
                "APP_BASE_URL": "http://localhost:5173",
                "OIDC_ROLES_CLAIM": " ",
            },
        ),
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {
                "AUTH_MODE": "oidc",
                "APP_ENV": "local",
                "OIDC_ISSUER": "http://localhost:8080",
                "OIDC_CLIENT_ID": "temperature-log",
                "OIDC_AUDIENCE": "temperature-log-api",
                "APP_BASE_URL": "http://localhost:5173",
                "ROLE_MAP": "{bad json",
            },
        ),
        lambda: __import__("api.auth.settings", fromlist=["load_settings"]).load_settings(
            ("user",),
            {
                "AUTH_MODE": "oidc",
                "APP_ENV": "local",
                "OIDC_ISSUER": "http://localhost:8080",
                "OIDC_CLIENT_ID": "temperature-log",
                "OIDC_AUDIENCE": "temperature-log-api",
                "APP_BASE_URL": "http://localhost:5173",
                "ROLE_MAP": '{"plant-operators":"admin"}',
            },
        ),
    ],
)
def test_auth_settings_reject_invalid_configuration(operation: Callable[[], object]) -> None:
    with pytest.raises(ValueError):
        operation()


@pytest.mark.parametrize("exception", [SQLAlchemyError("database unavailable"), OSError("denied")])
def test_seed_main_logs_structured_failures(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    exception: Exception,
) -> None:
    import api.seed_demo_data

    seed_module = importlib.reload(api.seed_demo_data)

    def raise_failure() -> None:
        raise exception

    monkeypatch.setattr(seed_module, "init_database", raise_failure)

    CHECK.assertEqual(seed_module.main(), 1)

    log_record = json.loads(capsys.readouterr().err)
    CHECK.assertEqual(log_record["level"], "ERROR")
    CHECK.assertEqual(log_record["request_id"], "seed-demo-data")
    CHECK.assertIn("Unable to", log_record["message"])
