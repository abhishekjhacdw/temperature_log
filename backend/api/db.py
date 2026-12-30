"""Database configuration and session helpers for application data."""

from __future__ import annotations

import os
from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.engine.url import make_url
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from .models import Base

DEFAULT_SQLITE_PATH = Path(__file__).resolve().parents[1] / "temperature_log.sqlite3"


def database_url() -> str:
    """Return DATABASE_URL or the local SQLite fallback used by app and seed command."""
    configured_url = os.environ.get("DATABASE_URL", "").strip()
    if configured_url:
        parsed_url = make_url(configured_url)
        if parsed_url.drivername == "postgresql":
            parsed_url = parsed_url.set(drivername="postgresql+psycopg")
        return parsed_url.render_as_string(hide_password=False)
    return f"sqlite:///{DEFAULT_SQLITE_PATH}"


def database_label() -> str:
    """Return a sanitized database target for operator-facing messages."""
    configured_url = os.environ.get("DATABASE_URL", "").strip()
    if configured_url:
        return make_url(configured_url).render_as_string(hide_password=True)
    return str(DEFAULT_SQLITE_PATH)


def create_database_engine() -> Engine:
    """Create the SQLAlchemy engine for the configured database."""
    url = database_url()
    connect_args: dict[str, object] = {}
    if url.startswith("sqlite:///"):
        connect_args["check_same_thread"] = False
    return create_engine(url, connect_args=connect_args, future=True)


_engine: Engine | None = None


def get_engine() -> Engine:
    """Return the process-wide database engine."""
    global _engine
    if _engine is None:
        _engine = create_database_engine()
    return _engine


SessionLocal = sessionmaker(autoflush=False, autocommit=False, future=True)


def init_database() -> None:
    """Create application tables when they do not already exist."""
    Base.metadata.create_all(bind=get_engine())


def get_session() -> Generator[Session]:
    """Yield a database session for FastAPI dependencies."""
    session = SessionLocal(bind=get_engine())
    try:
        yield session
    except SQLAlchemyError:
        session.rollback()
        raise
    finally:
        session.close()
