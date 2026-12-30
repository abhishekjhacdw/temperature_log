# Architecture Requirements Document (ARD)

> Every material architecture decision or constraint has a stable ID that feature specifications can reference.

## Document Metadata

- **Product/Application:** Facilities Temperature Converter
- **Version:** 1.0

---

## 1. Architecture Summary

Facilities Temperature Converter will use a SPA + API architecture: a repository-supported React single-page application, one FastAPI backend API, and PostgreSQL for persistence. The app is intentionally small: one page, one conversion form, and one shared list of the last 20 conversions.

The architecture is optimized for simplicity, data minimization, and internal-only access. The system stores staff name as the only personal field, stores conversion records needed for the shared recent-conversions list, exposes no plant equipment or machine-control integration, creates no safety-critical alerts, and provides no offline mode. The application will be reachable only on the company internal network.

Although the approved product requirements describe no application sign-in, the platform architecture standard requires OIDC SSO through the BuildIQ Auth Kit for every app. Authorization is therefore minimal: authenticated internal users receive the single `user` capability set defined by the product requirements.

## 2. Architecture Drivers

- PRD-FR-001 — Users must be able to enter staff name, a numeric temperature value, and a conversion direction between Celsius and [PERSON_1], then see the converted result on the same page.
- PRD-FR-002 — The app must maintain and display a shared list containing the last 20 conversions, including staff name and conversion details.
- PRD-FR-003 — The interface must remain small: one page, one form, and one list.
- PRD-FR-004 — The app must not create safety-critical alerts or acknowledgment tasks.
- PRD-FR-005 — The app has one shared application role, `user`, with the same functional access for intended users.
- PRD-FR-006 — Staff names in the last-20 shared list must be visible to all users of the app.
- PRD-FR-007 — The app must not provide self-service export or deletion controls for staff-name data.
- PRD-NFR-001 — Staff name must be the only personal field associated with conversions.
- PRD-NFR-002 — The app must not support offline operation and must show a connection error when unavailable.
- PRD-NFR-003 — The app must be accessible only to users who can reach the internal network hosting location.
- CON-001 — The app will use React, FastAPI, and PostgreSQL.
- CON-002 — The app will have no business integrations.
- CON-003 — The app will store data in the United States.
- CON-004 — The app will be used by internal staff in the United States.
- CON-005 — The approved product requirement says the app has no product-level sign-in and anyone on the internal network has the same functional access; the implementation must also follow the platform OIDC SSO requirement.
- CON-006 — No regulations are recorded for this app.

## 3. Architecture Principles

1. Keep the solution small enough to match the product scope: one web app, one API, one data store.
2. Minimize personal data by storing only staff name and only the conversion fields required for the shared last-20 list.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.
5. Prefer explicit validation and predictable error messages over implicit conversion behavior.
6. Avoid manufacturing-control coupling: no plant equipment reads, no gateway dependency, and no machine-control writes.

## 4. System Context

### 4.1 Actors

- Facilities Staff — Use the internal web page to enter staff name, temperature value, and conversion direction; view the converted result and the shared list of the last 20 conversions.
- BuildIQ Auth Kit — Performs OIDC SSO token validation and provides signed-in user claims to the app.
- PostgreSQL — Stores the recent conversion records required for the shared list.
- Company Internal Network — Provides the network boundary that prevents public internet reachability.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | BuildIQ Auth Kit | OIDC SSO integration; validates issuer and tokens and provides signed-in user ID, email, name, and roles | OIDC / HTTP middleware | BuildIQ Platform |
| EXT-002 | Company Internal Network | Restricts application reachability to internal users and locations | Network | Customer IT |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React | Use the repository-supported React stack | Standard frontend technology stack for generated applications. |
| Backend | FastAPI | Use the repository-supported FastAPI stack | Standard backend API technology stack for generated applications. |
| Data | PostgreSQL | Use `jsonb` for JSON-shaped data | Required data store; suitable for the small relational conversion record set and any JSON-shaped request/response metadata. |
| Hosting | TBD (ARC-OQ-001) | Must be reachable only on the company internal network and store data in the United States | Hosting platform is not specified in the approved product requirements; internal-only exposure is required by PRD-NFR-003 and the architecture interview decision. |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — React Temperature Converter SPA

- **Responsibility:** Render the single page with the conversion form, converted result area, connection-error state, and shared recent-conversions list.
- **Inputs:** Staff name, numeric temperature value, conversion direction, API responses.
- **Outputs:** Conversion submission requests, recent-list fetch requests, displayed converted result, displayed connection errors.
- **Dependencies:** COMP-002, EXT-001.
- **Repository Area:** `frontend/`.

#### COMP-002 — FastAPI Application API

- **Responsibility:** Expose REST endpoints for creating a conversion and retrieving the last 20 conversions; enforce request validation, authorization, error handling, and response contracts.
- **Inputs:** Authenticated request context from BuildIQ Auth Kit, conversion submission payloads, recent-list requests.
- **Outputs:** Conversion responses, recent-list responses, validation errors, connection/API errors.
- **Dependencies:** COMP-003, COMP-004, EXT-001.
- **Repository Area:** `backend/`.

#### COMP-003 — Temperature Conversion Domain Service

- **Responsibility:** Validate conversion direction and calculate converted values between Celsius and [PERSON_1].
- **Inputs:** Numeric source temperature and source/target units.
- **Outputs:** Converted numeric value and target unit.
- **Dependencies:** None beyond application code.
- **Repository Area:** `backend/app/domain/`.

#### COMP-004 — Recent Conversion Repository

- **Responsibility:** Persist conversion records, retrieve the 20 most recent conversions in reverse chronological order, and enforce retention of only the records needed for the shared last-20 list.
- **Inputs:** Conversion records from COMP-002, query requests from COMP-002.
- **Outputs:** Persisted conversion record IDs, ordered recent conversion records.
- **Dependencies:** COMP-005.
- **Repository Area:** `backend/app/repositories/`.

#### COMP-005 — PostgreSQL Database

- **Responsibility:** Store recent conversion records in the United States.
- **Inputs:** Insert, select, and delete statements from COMP-004.
- **Outputs:** Stored conversion records and query results.
- **Dependencies:** Hosting platform storage configuration.
- **Repository Area:** `database/`.

### 6.2 Data Flow

1. Facilities Staff opens the React SPA over the company internal network.
2. BuildIQ Auth Kit performs OIDC SSO and provides the signed-in user context to the application.
3. COMP-001 requests the shared recent-conversions list from COMP-002.
4. COMP-002 authorizes the request using the single `user` role model and asks COMP-004 for recent conversions.
5. COMP-004 reads the 20 most recent conversion records from COMP-005.
6. COMP-002 returns the recent-list response to COMP-001.
7. Facilities Staff enters staff name, source value, and conversion direction in COMP-001.
8. COMP-001 sends the conversion submission to COMP-002.
9. COMP-002 validates the request and calls COMP-003 to calculate the converted value.
10. COMP-002 passes the completed conversion record to COMP-004.
11. COMP-004 inserts the new conversion in COMP-005 and removes records outside the retained last-20 set.
12. COMP-002 returns the converted result and updated recent-list item to COMP-001.
13. COMP-001 displays the converted result on the same page and refreshes the shared list.
14. If COMP-001 cannot reach COMP-002, COMP-001 displays a connection error and does not claim the conversion was saved.

## 7. Architecture Decisions

### ARD-DEC-001 — Use SPA + API architecture

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, CON-001

**Decision**

Implement the application as a React single-page app backed by one FastAPI API and one PostgreSQL database.

**Rationale**

The application has one page, one form, one shared list, no business integrations, and one small data domain. A SPA + API architecture minimizes implementation complexity while preserving clean separation between presentation, API orchestration, domain calculation, and persistence.

**Consequences**

- Keeps the architecture simple and proportional to the product scope.
- Avoids microservice overhead for a single small internal workflow.
- Centralizes validation and persistence in one API.

**Alternatives Considered**

- Microservices split by capability — Not selected because the product requirements do not define separate business domains, independent data ownership, independent scaling needs, or separate teams.
- Frontend-only implementation — Not selected because the shared last-20 list requires server-side persistence.

### ARD-DEC-002 — Store only the recent conversion data needed for the shared list

- **Status:** Accepted
- **Related Requirements:** PRD-FR-002, PRD-FR-006, PRD-FR-007, PRD-NFR-001

**Decision**

Persist conversion records containing staff name, source value, source unit, converted value, converted unit, and creation timestamp. Retain only the last 20 conversion records needed for the shared list.

**Rationale**

The product requires a shared list of the last 20 conversions and data minimization. Retaining only the last 20 records limits staff-name exposure and supports the requirement that staff-name data leaves the shared list after rollover.

**Consequences**

- Reduces stored personal data to the smallest practical set.
- Prevents historical reporting beyond the last 20 conversions.
- Removes the need for export/deletion workflows in the app scope.

**Alternatives Considered**

- Store all conversion history indefinitely — Not selected because it increases personal-data retention without a product requirement.
- Store only browser-local history — Not selected because the list must be shared.

### ARD-DEC-003 — Do not integrate with plant equipment or safety systems

- **Status:** Accepted
- **Related Requirements:** PRD-FR-004, CON-002

**Decision**

Do not read plant equipment data, do not connect to an equipment gateway, do not write to machine controls, and do not create safety-critical alerts or acknowledgment tasks.

**Rationale**

The product scope is limited to manual temperature conversion and a shared recent-conversions list. The approved requirements explicitly exclude plant equipment data, equipment gateway access, machine-control writes, and safety-critical alerting.

**Consequences**

- Reduces manufacturing safety risk.
- Avoids operational technology integration complexity.
- Converted values must not be interpreted by the app as operational safety signals.

**Alternatives Considered**

- Connect to plant equipment for automatic readings — Not selected because plant equipment data access is out of scope.
- Generate alerts for high or low converted values — Not selected because safety-critical alert behavior is explicitly excluded.

### ARD-DEC-004 — Use OIDC SSO through BuildIQ Auth Kit with a single functional role

- **Status:** Accepted
- **Related Requirements:** PRD-FR-005, PRD-NFR-003, CON-005

**Decision**

Use OIDC SSO through the BuildIQ Auth Kit for application authentication. Apply a single functional application role, `user`, so all authorized internal users have the same in-app permissions.

**Rationale**

The platform requires OIDC SSO through the BuildIQ Auth Kit for every app. The approved product requirements define one role with uniform functional access and internal-network reachability.

**Consequences**

- The app can use platform-provided signed-in user context without creating local user accounts.
- Authorization remains simple and maps to the product role table.
- Staff name remains a user-entered field for conversion records, because the approved product requirement requires staff name entry and storage.

**Alternatives Considered**

- Local application accounts — Not selected because platform SSO is required.
- Multiple application roles — Not selected because PRD-FR-005 defines one shared `user` role.

### ARD-DEC-005 — Internal-only network exposure

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-003

**Decision**

Expose the application only on the company internal network. The app must not be reachable from the public internet.

**Rationale**

The app is for internal staff, and PRD-NFR-003 requires an internal network access boundary.

**Consequences**

- Public internet attack surface is reduced.
- Users outside the internal network cannot access the app unless they have approved network access.
- Hosting and routing must support internal-only reachability.

**Alternatives Considered**

- Public internet exposure with application authentication only — Not selected because the approved requirement is internal-network-only access.

### ARD-DEC-006 — No offline application mode

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-002

**Decision**

Do not implement offline storage, offline queueing, background sync, or service-worker-based offline conversion flows. When the API or network is unavailable, show a connection error and do not claim a conversion was saved.

**Rationale**

The approved non-functional requirement explicitly excludes offline operation.

**Consequences**

- Keeps the app simple.
- Avoids conflict resolution for shared-list updates.
- Users cannot use the app during network or service outages.

**Alternatives Considered**

- Browser-local offline conversion — Not selected because the approved requirement says no screens need offline support.
- Offline queue with later sync — Not selected because it adds complexity and could confuse the shared last-20 ordering.

## 8. API and Integration Architecture

### ARD-API-001 — Create Conversion

- **Type:** REST
- **Operation/Topic:** `POST /api/conversions`
- **Provider:** COMP-002
- **Consumers:** COMP-001
- **Authentication:** OIDC SSO through BuildIQ Auth Kit
- **Versioning:** URI path versioning may be introduced if needed; initial internal API uses unversioned `/api` paths for the single app consumer.

**Request/Input Contract**

```json
{
  "staff_name": "string; required; only personal field; non-empty",
  "source_value": "number; required",
  "source_unit": "Celsius or [PERSON_1]; required",
  "target_unit": "Celsius or [PERSON_1]; required; opposite of source_unit"
}
```

**Response/Output Contract**

```json
{
  "id": "string",
  "staff_name": "string",
  "source_value": "number",
  "source_unit": "Celsius or [PERSON_1]",
  "converted_value": "number",
  "converted_unit": "Celsius or [PERSON_1]",
  "created_at": "ISO-8601 timestamp"
}
```

**Error Handling**

- Return `400 Bad Request` for invalid units or unsupported conversion direction.
- Return `422 Unprocessable Entity` for missing required fields or non-numeric temperature values.
- Return `401 Unauthorized` when the BuildIQ Auth Kit does not provide a valid signed-in user context.
- Return `403 Forbidden` when the signed-in user lacks the `user` role.
- Return `500 Internal Server Error` for unexpected failures, without exposing stack traces or secrets.
- The operation is not idempotent; repeated valid submissions create repeated conversion entries.
- The frontend must show a connection error when the request cannot reach the API or fails due to service unavailability.

### ARD-API-002 — Get Recent Conversions

- **Type:** REST
- **Operation/Topic:** `GET /api/conversions/recent?limit=20`
- **Provider:** COMP-002
- **Consumers:** COMP-001
- **Authentication:** OIDC SSO through BuildIQ Auth Kit
- **Versioning:** URI path versioning may be introduced if needed; initial internal API uses unversioned `/api` paths for the single app consumer.

**Request/Input Contract**

```json
{
  "limit": "integer; optional; maximum 20; default 20"
}
```

**Response/Output Contract**

```json
{
  "items": [
    {
      "id": "string",
      "staff_name": "string",
      "source_value": "number",
      "source_unit": "Celsius or [PERSON_1]",
      "converted_value": "number",
      "converted_unit": "Celsius or [PERSON_1]",
      "created_at": "ISO-8601 timestamp"
    }
  ]
}
```

The response must contain no more than 20 items.

**Error Handling**

- Return `400 Bad Request` when `limit` is invalid or greater than 20.
- Return `401 Unauthorized` when the BuildIQ Auth Kit does not provide a valid signed-in user context.
- Return `403 Forbidden` when the signed-in user lacks the `user` role.
- Return `500 Internal Server Error` for unexpected failures, without exposing stack traces or secrets.
- The operation is safe and idempotent.
- The frontend must show a connection error when the request cannot reach the API or fails due to service unavailability.

### ARD-API-003 — Health Check

- **Type:** REST
- **Operation/Topic:** `GET /api/health`
- **Provider:** COMP-002
- **Consumers:** Hosting platform health monitor, internal operations users
- **Authentication:** Internal network only; no personal data returned
- **Versioning:** Not versioned

**Request/Input Contract**

No request body.

**Response/Output Contract**

```json
{
  "status": "ok",
  "database": "ok"
}
```

**Error Handling**

- Return `200 OK` when the API and database dependency are available.
- Return `503 Service Unavailable` when the database dependency is unavailable.
- Do not return secrets, personal data, environment variables, stack traces, or dependency connection strings.

## 9. Data Architecture

### DATA-001 — Conversion Record

- **Purpose:** Store the data required to display the shared list of the last 20 conversions and the converted result after submission.
- **System of Record:** Facilities Temperature Converter PostgreSQL database.
- **Classification:** Confidential
- **Retention:** Retain only the latest 20 conversion records; delete records older than the latest 20 after successful insertion of a new conversion.
- **Key Relationships:** No user-account relationship is stored; staff name is stored as user-entered text on the conversion record.

Logical fields:

| Field | Type | Notes |
|---|---|---|
| `id` | UUID or database-generated identifier | Primary key |
| `staff_name` | Text | Required; only personal field |
| `source_value` | Numeric | Required |
| `source_unit` | Text or enum | Required; Celsius or [PERSON_1] |
| `converted_value` | Numeric | Required |
| `converted_unit` | Text or enum | Required; Celsius or [PERSON_1] |
| `created_at` | Timestamp | Required; used to order last-20 list |
| `metadata` | `jsonb` | Optional JSON-shaped operational metadata only; must not contain additional personal fields |

### DATA-002 — Authenticated User Context

- **Purpose:** Represent the signed-in user context supplied by the BuildIQ Auth Kit for request authentication and role-based authorization.
- **System of Record:** BuildIQ Auth Kit / identity provider.
- **Classification:** Confidential
- **Retention:** Not persisted by this application.
- **Key Relationships:** Used only for request-time authorization; not linked to conversion records.

### Data Migration

- **Required:** No
- **Approach:** Not applicable. The product requirements describe a new small app, and no existing conversion data source or migration requirement is recorded.

## 10. Security Architecture

### ARD-SEC-001 — Internal-only authenticated access with minimal authorization

- **Related Requirements:** PRD-FR-005, PRD-FR-006, PRD-NFR-001, PRD-NFR-003

The implementation must:

- Use OIDC SSO through the BuildIQ Auth Kit for authentication.
- Validate requests through the BuildIQ Auth Kit before allowing access to conversion APIs.
- Authorize all product functions through the single `user` role defined by PRD-FR-005.
- Restrict application reachability to the company internal network.
- Store staff name as the only personal field associated with conversions.
- Show staff names only in the shared last-20 conversion list required by PRD-FR-006.
- Store data in the United States.

The implementation must not:

- Create local application passwords or local user accounts.
- Store additional personal fields beyond staff name on conversion records.
- Store identity-provider-specific object IDs, tenant IDs, or provider-specific identity checks in conversion records.
- Expose the app to the public internet.
- Add plant equipment, machine-control, or safety-alert integrations.
- Provide self-service export or deletion controls for staff-name data.

### Threat Model

| Asset | Attacker | Control |
|---|---|---|
| Staff names in recent conversion records | Unauthorized external user attempting public internet access | ARD-DEC-005, ARD-SEC-001, internal-only network exposure |
| Staff names in recent conversion records | Internal user with app access viewing the shared list | PRD-FR-006 permits this visibility; ARD-DEC-002 limits retention to the last 20 records |
| Conversion API | Unauthenticated requester on the network | ARD-SEC-001, BuildIQ Auth Kit token validation |
| Conversion API | Authenticated user attempting unsupported actions | ARD-SEC-001, single-role authorization and API validation |
| PostgreSQL conversion table | Application defect or over-retention | ARD-DEC-002, DATA-001 retention limited to latest 20 records |
| Temperature conversion result integrity | User submitting invalid values or units | ARD-API-001 validation and COMP-003 domain validation |
| App availability | Network or service outage | PRD-NFR-002, ARD-DEC-006, connection-error behavior |
| Secrets and database credentials | Developer, internal user, or attacker attempting disclosure | ARD-SEC-002 secrets management and no secret logging |
| Application dependencies | Supply-chain attacker | Enforced by BuildIQ's build checks |

### Security Controls

- **Authentication:** OIDC SSO through the BuildIQ Auth Kit.
- **Authorization:** Role-based authorization using the product-defined `user` role; all authorized internal users have the same allowed actions from PRD-FR-005.
- **Secrets Management:** Store database credentials, OIDC configuration, and runtime secrets in the hosting platform secret mechanism; do not commit secrets to source control or return them in API responses.
- **Encryption:** Use TLS for data in transit where supported by the internal hosting platform; encrypt PostgreSQL storage at rest where supported by the hosting platform.
- **Audit Logging:** Log conversion creation events with timestamp, request outcome, and non-sensitive operational context; do not log additional personal data beyond staff name required by the conversion record; do not log secrets or tokens.
- **Dependency/CVE Scanning:** Enforced by BuildIQ's build checks.
- **SBOM:** Not in scope for now.

### Identity Provider

- **idp:** entra
- **roles_claim:** roles

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Connection-error behavior during outage

- **Target:** In 100% of tested API-unreachable scenarios, the UI displays a connection error and does not claim the conversion was saved.
- **Validation Method:** Integration test that disables or mocks API connectivity and verifies the UI error state and absence of saved-record confirmation.

### ARD-OPS-002 — Recent-list size bound

- **Target:** 100% of recent-list API responses contain no more than 20 conversion records.
- **Validation Method:** Integration test that creates more than 20 conversions and verifies `GET /api/conversions/recent` returns only the 20 most recent records.

### ARD-OPS-003 — Retention enforcement

- **Target:** After any successful conversion insert when more than 20 records would exist, the database retains only the latest 20 conversion records.
- **Validation Method:** Repository-level integration test against PostgreSQL verifying insert-and-prune behavior.

### ARD-OPS-004 — Performance target

- **Target:** TBD (ARC-OQ-002)
- **Validation Method:** Performance test using the agreed target once ARC-OQ-002 is resolved.

## 12. Observability

- **Logging:** Log API request outcome, endpoint, status code, timestamp, and conversion creation success/failure. Logs must not include tokens, secrets, stack traces in client responses, or personal fields beyond staff name when required for operational traceability.
- **Metrics:** Track request count, error count, conversion creation count, recent-list request count, API latency once a target is defined, and database operation failures.
- **Tracing:** Use request correlation IDs across the React client and FastAPI API where supported by the repository pattern.
- **Alerting:** Alerting requirements are TBD (ARC-OQ-003); no safety-critical product alerts are allowed by PRD-FR-004.
- **Sensitive Data Restrictions:** Staff name is confidential personal data; do not add personal fields beyond staff name; do not log OIDC tokens, secrets, database credentials, or identity-provider-specific identifiers.

## 13. Deployment Architecture

- **Environments:** Development, test, staging, and production (assumption); exact environment set TBD (ARC-OQ-004).
- **Deployment Model:** React SPA and FastAPI API deployed as one small internal application with PostgreSQL as the backing data store; reachable only on the company internal network.
- **Configuration Management:** Runtime configuration through environment-specific settings and hosting-platform secrets; no hard-coded secrets.
- **Rollback:** Not in scope for now.
- **Infrastructure as Code:** Not in scope for now.

## 14. Testing Architecture

Required test levels:

- Unit tests
- Integration tests
- Contract tests
- End-to-end tests
- Security tests
- Performance tests, where applicable

Minimum quality expectations:

- **Coverage Threshold:** Enforced by BuildIQ's build checks.
- **Blocking Security Severity:** Enforced by BuildIQ's build checks.
- **Required Build/Lint Checks:** Enforced by BuildIQ's build checks.

Test focus areas:

- Temperature conversion formulas for both supported directions.
- Required-field validation and non-numeric temperature validation.
- Recent-list ordering and maximum size of 20 records.
- Retention pruning to keep only the latest 20 conversion records.
- Staff name as the only personal field on conversion records.
- Connection-error behavior when the API or database is unavailable.
- Authorization behavior for the single `user` role.
- Internal-only network exposure validation in the hosting environment.

## 15. Architecture Constraints

- ARC-CON-001 — The implementation must follow the mandated technology stack in Section 5: React for the frontend and FastAPI for the backend.
- ARC-CON-002 — PostgreSQL must be used as the data store, with `jsonb` for JSON-shaped data.
- ARC-CON-003 — The application must store data in the United States.
- ARC-CON-004 — The application must be reachable only on the company internal network.
- ARC-CON-005 — The application must use OIDC SSO through the BuildIQ Auth Kit.
- ARC-CON-006 — The application must not create local application passwords or local user accounts.
- ARC-CON-007 — The application must not store personal data beyond staff name on conversion records.
- ARC-CON-008 — The application must not integrate with plant equipment, equipment gateways, machine controls, or safety-critical alerting systems.
- ARC-CON-009 — The application must not support offline operation.
- ARC-CON-010 — The application must not include self-service export or deletion controls for staff-name data.
- ARC-CON-011 — The application must have no business integrations beyond platform authentication and infrastructure dependencies.
- ARC-CON-012 — No recorded regulatory framework applies to this app.

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Staff names are visible to all users who can access the app. | Confidential staff-name exposure within the internal user population. | Limit exposure to the internal network, require platform SSO, and retain only the latest 20 records. |
| ARC-RISK-002 | The approved product requirement says no application sign-in, while the platform requires OIDC SSO for every app. | User experience may include SSO even though product language says no sign-in. | Implement BuildIQ Auth Kit SSO as a platform control and keep in-app authorization to the single `user` role. |
| ARC-RISK-003 | No offline mode means outages block conversion use. | Facilities staff cannot use the app during network or service failures. | Display a clear connection error and do not claim unsaved conversions were saved. |
| ARC-RISK-004 | Retaining only 20 records prevents historical reporting. | Future analytics or audit requests cannot be satisfied from this app's database. | This matches current scope; future reporting would require a new requirement and architecture decision. |
| ARC-RISK-005 | Internal-only network exposure depends on correct hosting and network configuration. | Misconfiguration could expose the app outside the intended boundary. | Validate network exposure before release and monitor for public reachability where supported. |

## 17. Open Architecture Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Which hosting platform will be used for the React app, FastAPI API, and PostgreSQL database while preserving United States data storage and internal-only reachability? | Architecture Owner | Open | TBD |
| ARC-OQ-002 | What measurable API/UI performance target should be used for conversion submission and recent-list loading? | Product Owner | Open | TBD |
| ARC-OQ-003 | What operational alerting channels and thresholds should be used for non-safety-critical service health alerts? | Operations Owner | Open | TBD |
| ARC-OQ-004 | What exact deployment environments are required beyond production? | Product Owner | Open | TBD |
| ARC-OQ-005 | What baseline and target should be used for successful completion of a temperature conversion? | Product Owner | Open | TBD; inherited from product open question OQ-001 |
| ARC-OQ-006 | What baseline should be used for the current availability of a shared recent-conversions list? | Product Owner | Open | TBD; inherited from product open question OQ-002 |
| ARC-OQ-007 | What is the target release date? | Product Owner | Open | TBD; inherited from product open question OQ-003 |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 | COMP-001, COMP-002, COMP-003 | ARD-DEC-001, ARD-DEC-006 | ARD-API-001 | ARD-SEC-001 |
| FEAT-002 | COMP-001, COMP-002, COMP-004, COMP-005 | ARD-DEC-001, ARD-DEC-002 | ARD-API-001, ARD-API-002 | ARD-SEC-001 |
| FEAT-003 | COMP-002, COMP-003 | ARD-DEC-003 | ARD-API-001 | ARD-SEC-001 |
| FEAT-004 | COMP-001, COMP-002 | ARD-DEC-004, ARD-DEC-005 | ARD-API-001, ARD-API-002, ARD-API-003 | ARD-SEC-001 |