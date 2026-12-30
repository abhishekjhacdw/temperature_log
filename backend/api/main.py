"""FastAPI entry point for the Temperature Log service."""

from __future__ import annotations

import os
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import datetime
from decimal import Decimal
from typing import Annotated, Any
from urllib.parse import urlsplit

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from .auth.deps import auth_lifespan, require_role
from .auth.routes import auth_mode
from .auth.routes import router as auth_router
from .db import get_session, init_database
from .models import Conversion
from .repositories import ConversionRepository

USER_ROLE_GUARD = require_role("user")


class HealthResponse(BaseModel):
    """Response body for the public health endpoint."""

    status: str
    auth_mode: str


class ReadyResponse(BaseModel):
    """Response body for the public readiness endpoint."""

    status: str


class ConversionResponse(BaseModel):
    """Response body for a stored temperature conversion."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: int
    staff_name: str
    source_value: Decimal
    source_unit: str
    converted_value: Decimal
    converted_unit: str
    created_at: datetime
    metadata: dict[str, Any] = Field(validation_alias="metadata_json")


def _app_base_origin() -> str | None:
    app_base_url = os.environ.get("APP_BASE_URL", "").strip()
    if not app_base_url:
        return None
    parsed = urlsplit(app_base_url)
    if not parsed.scheme or not parsed.netloc:
        raise ValueError("APP_BASE_URL must be an absolute URL")
    return f"{parsed.scheme}://{parsed.netloc}"


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    """Start Auth Kit before any other application resources."""
    async with auth_lifespan(app):
        init_database()
        yield


app = FastAPI(title="Temperature Log API", lifespan=lifespan)
app.include_router(auth_router)

cors_origin = _app_base_origin()
if cors_origin is not None:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[cors_origin],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Dev-User"],
    )


@app.get("/api/health", response_model=HealthResponse)
def health(request: Request) -> HealthResponse:
    """Return liveness and active authentication mode."""
    return HealthResponse(status="ok", auth_mode=auth_mode(request))


@app.get("/api/ready", response_model=ReadyResponse)
def ready() -> ReadyResponse:
    """Return readiness for preview and deployment probes."""
    return ReadyResponse(status="ready")


@app.get("/api/conversions", response_model=list[ConversionResponse])
def list_conversions(
    _: Annotated[object, Depends(USER_ROLE_GUARD)],
    session: Annotated[Session, Depends(get_session)],
) -> list[Conversion]:
    """Return conversion records for signed-in internal users."""
    return ConversionRepository(session).list_recent()
