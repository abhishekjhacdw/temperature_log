Feature: FEAT-000 Foundation.

  @FEAT-000 @FAC-001
  Scenario: Preview contract starts the authenticated foundation app
    Given a signed-in internal user has the user role
    And the BuildIQ preview contract defines the backend service as a FastAPI process
    And the backend process uses entrypoint api.main:app with health path /api/health
    And the BuildIQ preview contract defines the frontend service as a React process in frontend
    When the preview environment starts the foundation application
    Then the user can load the temperature converter React app
    And the app is served through the configured frontend and backend preview processes

  @FEAT-000 @FAC-002
  Scenario: Health endpoint reports service status and active authentication mode
    Given the Auth Kit-enabled API is running for an internal user with the user role
    When the user checks the service health
    Then the health response reports status "ok"
    And the health response includes auth_mode for the active Auth Kit mode

  @FEAT-000 @FAC-003
  Scenario: Temperature converter shell renders shared foundation UI and exact formats
    Given a signed-in internal user with the user role opens the temperature converter
    When the foundation screen is displayed
    Then the shell shows "Facilities Temperature Converter"
    And the page shows "Convert a temperature reading"
    And the page shows the "Temperature conversion" form
    And the page shows the "Last 20 conversions" shared list
    And the shared UI foundation provides Button, Tag, Table, Panel, Filters bar, Tabs, Metric card, Notice, Error, Empty, and Dialog components
    And the frontend styles import the approved tokens and components styles once from frontend/src/styles/
    And the date format output for 2026-01-04 is "Jan 4, 2026"
    And the date format output for 2027-01-04 is "Jan 4, 2027"
    And the date-time format output for the fixture instant is "Jan 4, 2027, 9:30 AM UTC"
    And the period format output for the first quarter of 2027 is "Q1 2027"

  @FEAT-000 @FAC-004
  Scenario: Conversion seed data is realistic, database-backed, and idempotent
    Given the application database is configured through the shared backend database helper
    And the deterministic conversion seed records do not already exist
    When the seed command creates the foundation conversion records
    Then realistic conversion records are stored in the same database used by the app
    And SQLite is used when DATABASE_URL is absent
    And PostgreSQL is used when DATABASE_URL is set
    When the seed command is run again
    Then the same conversion records still exist exactly once
    And no user-visible seeded conversion text contains sample, demo, or preview labels
