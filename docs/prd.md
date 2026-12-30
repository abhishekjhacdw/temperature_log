# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** Facilities Temperature Converter
- **Version:** 1.1
- **Interview ended:** complete
- **Must topics:** must topics: 8 of 8 settled

---

## Compliance profile

| Data class | Evidence |
|---|---|
| Personal data | Project facts state the app handles personal data; the requirement states there is no personal data beyond staff name. |
| Staff name | The requirement states the app stores no personal data beyond the staff name. |

| Regulation | Evidence |
|---|---|
| None recorded | Project facts state regulations: none recorded. |

## 1. Executive Summary

Facilities Temperature Converter is a small internal web app for facilities staff to convert temperature readings between Celsius and [PERSON_1]. The app will be intentionally minimal: one page, one form, and one shared list showing the last 20 conversions.

The app is for internal staff in a United States manufacturing environment, with data stored in the United States. It will use React, FastAPI, and PostgreSQL, with no integrations, no plant equipment data, no equipment gateway, no safety-critical alerts, and no personal data beyond staff name.

## 2. Problem Statement

Facilities staff need a quick way to convert temperature readings between Celsius and [PERSON_1] and see the most recent shared conversion activity. Today’s problem is the lack of a simple shared internal tool that combines conversion entry with a short common history visible to facilities staff.

## 3. Product Vision

The target end state is a lightweight internal web page where anyone on the internal network can enter their staff name and a temperature reading, convert between Celsius and [PERSON_1], and immediately see the shared list of the last 20 conversions.

## 4. Goals and Success Measures

### 4.1 Goals

- Provide a one-page internal tool for converting temperatures between Celsius and [PERSON_1].
- Display a shared list of the last 20 conversions for facilities staff.
- Keep the app small, with one page, one form, one list, no integrations, and no personal data beyond staff name.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---:|---:|---|
| KPI-001 | Facilities staff can complete a temperature conversion using the one-page form | TBD (OQ-001) | TBD (OQ-001) | Product acceptance testing |
| KPI-002 | The shared list displays only the last 20 conversions | TBD (OQ-002) | 20 visible conversions | Product acceptance testing |

## 5. Scope

### 5.1 In Scope

- One internal web page for facilities staff.
- One form for entering staff name, source unit, temperature value, and conversion direction.
- Temperature conversion between Celsius and [PERSON_1].
- A shared list of the last 20 conversions.
- Storage of conversion records needed to display the shared last-20 list.
- Staff name as the only personal field.

### 5.2 Out of Scope

- Integrations with other systems.
- Plant equipment data access.
- Equipment gateway access.
- Machine-control writes.
- Safety-critical alerts.
- Offline operation.
- Self-service export or deletion of staff-name data.
- Personal data beyond staff name.

## 6. Personas and Users

### PERSONA-001 — Facilities Staff

- **Description:** Internal staff who need to convert temperature readings during facilities work.
- **Primary Need:** Quickly convert temperature readings between Celsius and [PERSON_1] and view recent shared conversions.
- **Key Pain Point:** Temperature conversions and recent conversion context are not available in one simple shared internal page.

### Roles and Permissions

| Role value | Who has this role | Allowed actions |
|---|---|---|
| user | Anyone on the internal network | Enter staff name and temperature readings, convert between Celsius and [PERSON_1], and view the shared list of the last 20 conversions including staff names. |

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — The app will be available only on the internal network. (assumption)
- ASM-002 — The app will not read plant equipment data and will use no equipment gateway.

### Dependencies

- DEP-001 — React, FastAPI, and PostgreSQL are available for implementation.
- DEP-002 — Internal network access is available to intended users.

## 8. Functional Requirements

### PRD-FR-001 — Convert temperature readings

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall allow a user to enter a staff name, a numeric temperature value, and a conversion direction between Celsius and [PERSON_1], then display the converted result on the same page.

**Business Rationale**

Facilities staff need a quick internal tool for temperature conversion.

**Acceptance Criteria**

1. Given a user enters a staff name, a numeric temperature value, and a valid conversion direction, when the user submits the form, then the converted result is displayed on the page.
2. Given the user has not entered a required form value, when the user submits the form, then the conversion is not saved and the missing required field is indicated.
3. Given the user enters a non-numeric temperature value, when the user submits the form, then the conversion is not saved and a validation error is shown.

---

### PRD-FR-002 — Maintain shared recent-conversions list

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall display a shared list containing the last 20 conversions, including staff name, source value, source unit, converted value, and converted unit.

**Business Rationale**

Facilities staff need visibility into recent shared conversion activity.

**Acceptance Criteria**

1. Given fewer than 20 conversions exist, when the page loads, then all existing conversions are displayed in the shared list.
2. Given 20 or more conversions exist, when the page loads, then only the 20 most recent conversions are displayed.
3. Given a new valid conversion is submitted, when the conversion is saved, then it appears in the shared list.
4. Given the shared list already contains 20 conversions, when a new conversion is saved, then the oldest visible conversion is no longer displayed.

---

### PRD-FR-003 — Keep the interface small

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall provide the conversion form and shared recent-conversions list on a single page.

**Business Rationale**

The requirement is to keep the app very small: one page, one form, and one list.

**Acceptance Criteria**

1. Given a user opens the app, when the page loads, then the conversion form and shared recent-conversions list are visible on one page.
2. Given a user completes a conversion, when the result is displayed, then the user is not required to navigate to another page.

---

### PRD-FR-004 — Exclude safety-critical alert behavior

- **Priority:** Must
- **Feature:** FEAT-003
- **Persona:** PERSONA-001

**Requirement**

The system shall not create safety-critical alerts or acknowledgment tasks from converted temperature readings.

**Business Rationale**

The app is only for conversion and display of recent conversions.

**Acceptance Criteria**

1. Given any valid conversion is submitted, when the conversion is saved, then no safety-critical alert is created.
2. Given any valid conversion is submitted, when the conversion is saved, then no alert acknowledgment task is displayed or required.

- The app will have no safety-critical alerts and will only convert and display recent conversions.

---

### PRD-FR-005 — Apply one shared user role

- **Priority:** Must
- **Feature:** FEAT-004
- **Persona:** PERSONA-001

**Requirement**

The system shall use one application role, `user`, where anyone on the internal network has the same access.

**Business Rationale**

There is no sign-in, and access is intended to be the same for anyone on the internal network.

**Acceptance Criteria**

1. Given a person can reach the app on the internal network, when the page loads, then the person has `user` capabilities.
2. Given a person can reach the app on the internal network, when the person views the page, then no alternate role selection or role assignment workflow is presented.

- The app will use one role, user, and anyone on the internal network will have the same access.

---

### PRD-FR-006 — Show staff names in the shared list

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall show staff names in the shared recent-conversions list to all users.

**Business Rationale**

All users have the same access and the list is shared.

**Acceptance Criteria**

1. Given a conversion has a staff name, when any user views the shared recent-conversions list, then that staff name is visible with the conversion.
2. Given the shared list contains the last 20 conversions, when any user views the list, then staff names are visible for those conversions.

- All users can see staff names for the last 20 conversions.

---

### PRD-FR-007 — Exclude self-service export and deletion

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall not provide self-service export or deletion controls for staff-name data.

**Business Rationale**

The shared list only keeps the last 20 conversions.

**Acceptance Criteria**

1. Given a user views the app, when the shared list is displayed, then no self-service export control is available.
2. Given a user views the app, when the shared list is displayed, then no self-service deletion control is available.
3. Given more than 20 conversions are saved, when the shared list updates, then staff-name data for conversions outside the last 20 is no longer visible in the shared list.

- The app will provide no self-service export or deletion, and staff-name data will leave the shared list after the last 20 conversions roll over.

## 9. Non-Functional Requirements

### PRD-NFR-001 — Privacy data minimization

- **Category:** Privacy
- **Priority:** Must

**Requirement**

The system shall store staff name as the only personal field associated with conversions.

**Acceptance Criteria**

1. Given a conversion is saved, when the stored record is inspected, then it contains no personal fields other than staff name.
2. Given a user opens the form, when the form is displayed, then it does not request personal fields other than staff name.

- The app stores identifiable staff names with conversions.
- The only personal field the app stores is staff name, about facilities staff.

---

### PRD-NFR-002 — Availability during network loss

- **Category:** Availability
- **Priority:** Must

**Requirement**

The system shall not support offline operation and shall show a connection error when the app is unavailable due to network or service failure.

**Acceptance Criteria**

1. Given the app cannot reach the service, when a user attempts to load or use the app, then a connection error is displayed.
2. Given the app cannot reach the service, when a user submits a conversion, then the app does not claim the conversion was saved.

- No screens need offline support and the app will show a connection error when unavailable.

---

### PRD-NFR-003 — Internal network access boundary

- **Category:** Security
- **Priority:** Must

**Requirement**

The system shall be accessible only to users who can reach the internal network hosting location.

**Acceptance Criteria**

1. Given a person is outside the internal network boundary, when they attempt to reach the app, then the app is not reachable through the public internet.
2. Given a person is on the internal network, when they open the app URL, then the app page can load without application sign-in.

## 10. User Journeys

### JOURNEY-001 — Convert and review a temperature reading

1. A facilities staff member opens the internal web app on the internal network.
2. The staff member enters their staff name, a temperature value, and a conversion direction between Celsius and [PERSON_1].
3. The staff member submits the form and sees the converted result on the same page.
4. The shared recent-conversions list updates to include the new conversion.
5. The staff member can see staff names and conversion details for the last 20 conversions.

**Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-006, PRD-NFR-001

## 11. Features

### FEAT-001 — One-page temperature conversion form

- **Summary:** A single-page form for entering staff name and converting a temperature reading between Celsius and [PERSON_1].
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-003

### FEAT-002 — Shared recent-conversions list

- **Summary:** A shared list showing the last 20 conversions and associated staff names.
- **Priority:** Must
- **Related Requirements:** PRD-FR-002, PRD-FR-006, PRD-FR-007, PRD-NFR-001

### FEAT-003 — No safety-critical alerting

- **Summary:** The app does not create safety-critical alerts or require acknowledgments.
- **Priority:** Must
- **Related Requirements:** PRD-FR-004

### FEAT-004 — Internal network shared access

- **Summary:** Anyone on the internal network can access the app with the same user permissions and no app sign-in.
- **Priority:** Must
- **Related Requirements:** PRD-FR-005, PRD-NFR-003

## 12. Constraints

- CON-001 — The app will use React, FastAPI, and PostgreSQL.
- CON-002 — The app will have no integrations.
- CON-003 — The app will store data in the United States.
- CON-004 — The app will be used by internal staff in the United States.
- CON-005 — The app will have no sign-in and anyone on the internal network can access it.
- CON-006 — No regulations are recorded for this app.

## 13. Risks

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | Staff names are visible to anyone who can access the app on the internal network. | Medium | Medium | Keep the app limited to the internal network and store only staff name as the personal field. |
| RISK-002 | Without sign-in, the app cannot attribute entries to authenticated users. | Medium | Medium | Treat entered staff name as user-provided and keep permissions uniform for the single `user` role. |
| RISK-003 | Network or service outages prevent use because offline support is out of scope. | Medium | Medium | Show a connection error when unavailable. |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| OQ-001 | What baseline and target should be used for successful completion of a temperature conversion? | Product Owner | Open | TBD |
| OQ-002 | What baseline should be used for the current availability of a shared recent-conversions list? | Product Owner | Open | TBD |
| OQ-003 | What is the target release date? | Product Owner | Open | TBD |

## 15. Release and Rollout Considerations

- **Target Release:** TBD (OQ-003)
- **Rollout Approach:** Full internal release to users on the internal network. (assumption)
- **Migration Considerations:** No migration is expected because this is a new small app. (assumption)
- **Training/Support Considerations:** Minimal support guidance should explain the form, conversion direction, shared last-20 list, and connection error behavior. (assumption)

## 16. Definition of Product Success

The product is successful when:

- Facilities staff can convert temperature readings between Celsius and [PERSON_1] on one internal page.
- The shared list displays the last 20 conversions with staff names.
- The app remains small: one page, one form, one list, no integrations, and no personal data beyond staff name.
- All Must-priority requirements are accepted.
- Required quality, security, and compliance outcomes are evidenced.