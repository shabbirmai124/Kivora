# KIVORA — Implementation-Ready Master Specification

**Tagline:** *Know the risk. Take action. Protect the future.*  
**Category:** Global Climate Intelligence & Operational Resilience SaaS Platform  
**Version:** 1.0.0 (MVP Foundation — P0 Release Blueprint)  
**Last Updated:** 2026-12-09

> **Status note:** this document describes the product target and design specification, not a statement that every item below exists in the current application. Use the repository README's implemented, limited, and planned table as the source of truth for current delivery. Items labeled P1, P2, or planned require implementation and validation before they are described as available.

---

## 1. Executive Summary & Product Strategy

### 1.1 The Problem
Businesses, property managers, farms, and institutions worldwide face rising physical environmental disruptions—flooding, extreme heat, severe storms, and drought—yet critical information is scattered across weather apps, GIS portals, static PDFs, and spreadsheets. Existing tools show *what the weather might be*, not *what it means for specific buildings, assets, and operations—or what prioritized actions to take before loss occurs*.

### 1.2 Kivora's Core Value Loop
Kivora operates a continuous 5-stage operational cycle:

```
Evidence  ──▶  Risk  ──▶  Decision  ──▶  Action  ──▶  Verification
```

1. **Collect Evidence:** Pull timestamped, unit-labeled weather, hydrological/flood, historical baseline, and geospatial data from attributed providers.
2. **Understand Risk:** Combine hazard exposure indicators with property-specific vulnerability factors (floor elevation, basement presence, drainage condition, backup power) and display explicit confidence/uncertainty.
3. **Recommend Decisions:** Generate prioritized, cost-estimated mitigation checklists and source-grounded AI Advisor guidance.
4. **Execute Actions:** Assign tasks, deadlines, owners, and inspection notes within an organization workspace.
5. **Verify Impact:** Track completion evidence, recalculate readiness posture, and export auditable PDF/CSV resilience reports.

### 1.3 Target Customer Segments & Launch Focus
While the architecture supports five global customer segments, **P0 commercialization focuses on #2 and #3** (highest urgency and clearest B2B willingness to pay):

| Segment | Primary Use Case | Tier | Launch Phase |
|---|---|---|---|
| **1. Individuals & Families** | Home hazard awareness & preparedness checklists | Explorer (Free) / Personal Plus | P1 |
| **2. Small & Medium Businesses (SMBs)** | Protect shops, warehouses, inventory, and equipment | Business (\$19/mo hypothesis) | **P0 Launch** |
| **3. Property Managers** | Multi-site exposure tracking, maintenance & reporting | Professional (\$59/mo hypothesis) | **P0 Launch** |
| **4. Farmers & Agribusiness** | Drought, heat stress, and irrigation planning | Professional / Custom | P1–P2 |
| **5. NGOs, Schools & Municipalities** | Institutional vulnerability mapping & community action | Organization / Enterprise | P1–P2 |

---

## 2. Long-Term 12-Module Vision vs. MVP Scope

| # | Module | Priority | MVP Status | Scope Summary |
|---|---|---|---|---|
| 01 | **Kivora Intelligence** | **P0** | Implemented | Multi-hazard property risk indicator engine with provenance & uncertainty |
| 02 | **Kivora RiskMap** | **P0** | Implemented | Interactive MapLibre GL global map with property risk pins & coordinate picker |
| 03 | **Kivora AI Advisor** | **P0** | Implemented | Source-grounded Q&A assistant citing property data & curated public guidance |
| 04 | **Kivora Action Planner** | **P0** | Implemented | Prioritized checklists, cost ranges, deadlines, assignees, completion evidence |
| 05 | **Kivora PropertyGuard** | **P0 / P1** | P0 Core | Multi-property portfolio registry, building attributes, asset vulnerability |
| 06 | **Kivora Alerts** | **P1** | Planned | Threshold notifications (Email/SMS/Webhook) distinguishing official alerts |
| 07 | **Kivora Organization** | **P0** | Implemented | Multi-tenant workspaces, RBAC (`owner`, `admin`, `manager`, `viewer`), audit logs |
| 08 | **Kivora Reports** | **P0** | Implemented | Downloadable PDF & JSON/CSV property resilience reports with citations |
| 09 | **Kivora Inspections** | **P1** | Implemented (basic workflow) | Scheduled field inspection records, findings, due dates, and status history |
| 10 | **Kivora Resource Intelligence** | **P2** | Planned | Water, energy, and waste efficiency baselines & emission factors |
| 11 | **Kivora Community** | **P2** | Planned | Moderated, geo-validated local hazard reporting & cleanup coordination |
| 12 | **Kivora Developer Platform** | **P2** | Planned | Public API keys, webhooks, OpenAPI SDKs, third-party integrations |

---

## 3. Screen Inventory & Functional Requirements (P0 Web/PWA)

### 3.1 Public Landing & Onboarding
- **`/` — Public Product & Trust Landing Page**
  - Hero communicating Kivora's mission, Intelligence Cycle, live capability overview, pricing tiers (clearly marked as initial plans), global data sources, and emergency disclaimer.
  - Direct CTAs to register an organization or sign in.
- **`/register` — Organization & Account Registration**
  - Inputs: Full name, email, password (min 10 chars, strength validation), organization name, industry/segment, primary country/currency.
  - Creates both the `User` and `Organization` + `Membership(role="owner")` atomically.
- **`/login` — Authentication**
  - Email + password login returning JWT bearer token, plus password reset token request flow.

### 3.2 Authenticated Workspace (`/dashboard/*`)
- **Persistent Shell:** Top status bar (organization switcher/badge, non-emergency official warning banner), left navigation (`Overview`, `RiskMap`, `Properties`, `Action Planner`, `Organization & Security`).
- **`/dashboard` — Executive Resilience Dashboard**
  - Summary KPIs: Registered Properties, Assessed Properties, High/Elevated Risk Sites, Open Actions, Completed Actions, Overall Resilience Completion %.
  - Property Risk Matrix table showing latest flood, heat, storm, drought, and composite risk tiers with assessment timestamps.
  - Priority Action Queue showing urgent open tasks across all properties.
- **`/dashboard/map` — Kivora RiskMap**
  - Interactive MapLibre GL JS canvas using global OpenStreetMap-compatible tiles.
  - Displays organization properties styled by composite risk band (`low`, `moderate`, `elevated`, `high`, `insufficient_data`).
  - Clicking a pin opens a property card with hazard summary and direct link to `/dashboard/properties/[id]`.
  - Sidebar filter by hazard type and risk level.
- **`/dashboard/properties` — Property Portfolio & Registration**
  - Searchable/filterable grid of properties.
  - **Register Property Drawer/Form:**
    - Property name, building type (`warehouse`, `retail_shop`, `office`, `apartment_building`, `factory`, `school`, `farm_facility`, `other`).
    - Address search via OpenStreetMap Nominatim geocoding *or* direct latitude/longitude + interactive map click picker.
    - Structural vulnerability profile: `ground_floor_elevation_m`, `has_basement` (bool), `roof_type`, `drainage_condition` (`good` | `fair` | `poor` | `unknown`), `backup_power` (bool), `critical_assets` (list/tags, e.g., `electrical_panels`, `cold_storage`, `ground_inventory`, `server_room`), `occupants_count`.
- **`/dashboard/properties/[id]` — Property Intelligence Detail**
  - **Header:** Property metadata, coordinates, edit profile button, **Run Live Assessment** button, **Download PDF Report** button.
  - **Hazard Exposure Cards:** Flood, Extreme Heat, Storm/Wind, Drought — each displaying score (0–100), risk tier, key observed physical metric (e.g., 7-day peak precipitation mm, river discharge m³/s, peak heat °C, max gust km/h), and confidence badge.
  - **7-Day Forecast Trend Chart:** Observed/forecast daily precipitation and max temperature chart directly from Open-Meteo data.
  - **Data Provenance & Transparency Panel:** Exact provider name, dataset category (`forecast`, `historical_reanalysis`, `geospatial_osm`), license, fetched timestamp, units, and explicit uncertainty notes.
  - **Nearby Infrastructure Context:** Hospitals, fire stations, water bodies/drains queried via OpenStreetMap Overpass (when available).
  - **Action Plan Tab:** Prioritized recommendations generated from the assessment + manual custom action creation + inline status updates (`open` -> `in_progress` -> `completed`), priority, estimated cost range, due date, and completion evidence notes.
  - **AI Advisor Panel:** Context-aware chat scoped to this property, displaying every answer alongside exact cited guidance documents and measured observations, plus a clear notice when deterministic grounded synthesis vs external LLM is active.
- **`/dashboard/actions` — Organization Action Planner**
  - Cross-property action table filtered by status (`open`, `in_progress`, `completed`), priority (`critical`, `high`, `medium`, `low`), and property.
- **`/dashboard/inspections` — Inspection Register**
  - Schedule an inspection for an organization property, record its check plan and due date, update findings, and mark its lifecycle (`scheduled`, `in_progress`, `completed`, `cancelled`).
  - Inspection data and mutations are scoped to the active organization and included in audit history.
- **`/dashboard/reports` — Report Center**
  - Select a registered site and download its current PDF or CSV export through the authenticated API.
- **`/dashboard/organization` — Organization, Team RBAC & Security Audit**
  - Organization profile summary, member roster with role assignment (`owner`, `admin`, `manager`, `viewer`), invite/add member workflow, and immutable Security Audit Log viewer.

---

## 4. Database Schema (PostgreSQL 16 + PostGIS 3.4)

In production (`docker-compose.yml`), Kivora runs on **PostgreSQL 16 + PostGIS 3.4** (`GEOGRAPHY(POINT, 4326)` for spatial queries). Local unit tests and lightweight dev environments maintain schema parity using SQLAlchemy types with coordinate columns + spatial indexing hooks.

### Core Tables
1. **`users`**: `id (UUID PK)`, `email (UNIQUE, indexed)`, `full_name`, `password_hash`, `is_active`, `created_at`, `updated_at`.
2. **`organizations`**: `id (UUID PK)`, `name`, `slug (UNIQUE)`, `industry`, `country_code`, `currency_code`, `plan_tier`, `created_at`, `updated_at`.
3. **`memberships`**: `id (UUID PK)`, `user_id (FK -> users)`, `organization_id (FK -> organizations)`, `role (owner|admin|manager|viewer)`, `created_at`, unique `(user_id, organization_id)`.
4. **`properties`**: `id (UUID PK)`, `organization_id (FK -> organizations, indexed)`, `name`, `building_type`, `address_line`, `city`, `country`, `latitude (DOUBLE PRECISION)`, `longitude (DOUBLE PRECISION)`, `location (GEOGRAPHY(POINT, 4326) in PostGIS)`, `floor_area_sqm`, `ground_floor_elevation_m`, `has_basement (BOOLEAN)`, `drainage_condition`, `backup_power (BOOLEAN)`, `critical_assets (JSONB)`, `occupants_count`, `created_at`, `updated_at`.
5. **`risk_assessments`**: `id (UUID PK)`, `organization_id (FK, indexed)`, `property_id (FK -> properties, indexed)`, `assessed_at`, `engine_version`, `overall_score (FLOAT)`, `overall_tier`, `flood_score`, `flood_tier`, `heat_score`, `heat_tier`, `storm_score`, `storm_tier`, `drought_score`, `drought_tier`, `confidence_level (high|medium|low)`, `summary`, `uncertainty_notes (JSONB)`, `forecast_series (JSONB)`, `nearby_context (JSONB)`.
6. **`environmental_observations`**: `id (UUID PK)`, `assessment_id (FK -> risk_assessments, indexed)`, `provider_name`, `provider_url`, `license`, `data_category (forecast|historical_reanalysis|modeled_indicator|geospatial_osm)`, `metric_name`, `metric_value (FLOAT nullable)`, `metric_unit`, `observed_at`, `fetched_at`, `quality_status (ok|stale|unavailable)`, `raw_notes`.
7. **`action_items`**: `id (UUID PK)`, `organization_id (FK, indexed)`, `property_id (FK -> properties, indexed)`, `assessment_id (FK nullable)`, `title`, `description`, `hazard_category (flood|heat|storm|drought|general)`, `priority (critical|high|medium|low)`, `status (open|in_progress|completed|deferred)`, `estimated_cost_min (FLOAT)`, `estimated_cost_max (FLOAT)`, `currency_code`, `due_date`, `assigned_to_user_id (FK nullable)`, `evidence_notes`, `source_reference`, `completed_at`, `created_at`, `updated_at`.
8. **`inspections`** (P1 schema foundation): `id (UUID PK)`, `organization_id (FK)`, `property_id (FK)`, `inspector_user_id (FK)`, `status`, `findings`, `inspected_at`, `next_due_at`.
9. **`audit_logs`**: `id (UUID PK)`, `organization_id (FK nullable, indexed)`, `actor_user_id (FK nullable)`, `action`, `resource_type`, `resource_id`, `ip_address`, `metadata_json (JSONB)`, `created_at (indexed)`.

---

## 5. REST API Specification (v1 — `/api/v1`)

All endpoints return standard JSON and enforce JWT bearer authentication + tenant scoping (`organization_id`), except `/health` and `/auth/*`.

| Method | Path | Auth / Role | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Liveness, API version, database status |
| `POST` | `/api/v1/auth/register` | Public (Rate-limited) | Create user + organization + owner membership |
| `POST` | `/api/v1/auth/login` | Public (Rate-limited) | Authenticate & issue JWT access token |
| `GET` | `/api/v1/auth/me` | Authenticated | Current user profile + active org + role |
| `GET` | `/api/v1/organizations/current` | Authenticated | Org profile, members, summary metrics |
| `POST` | `/api/v1/organizations/members` | `owner`, `admin` | Add/invite member with role |
| `PATCH` | `/api/v1/organizations/members/{member_id}` | `owner`, `admin` | Update member RBAC role |
| `GET` | `/api/v1/properties` | Authenticated | List org properties with latest risk summary |
| `POST` | `/api/v1/properties` | `owner`, `admin`, `manager` | Register property |
| `GET` | `/api/v1/properties/geocode` | Authenticated | Search places via OpenStreetMap Nominatim |
| `GET` | `/api/v1/properties/{property_id}` | Authenticated | Property detail + latest assessment + actions |
| `PATCH` | `/api/v1/properties/{property_id}` | `owner`, `admin`, `manager` | Update building attributes |
| `DELETE` | `/api/v1/properties/{property_id}` | `owner`, `admin` | Delete property & cascade records |
| `POST` | `/api/v1/properties/{property_id}/assessments` | `owner`, `admin`, `manager` | Fetch live Open-Meteo/GloFAS/OSM data, compute hazard assessment, generate recommended actions |
| `GET` | `/api/v1/properties/{property_id}/assessments` | Authenticated | Assessment history for property |
| `GET` | `/api/v1/assessments/map-geojson` | Authenticated | GeoJSON FeatureCollection for RiskMap |
| `GET` | `/api/v1/actions` | Authenticated | Filterable list of org action items |
| `POST` | `/api/v1/actions` | `owner`, `admin`, `manager` | Create manual action item |
| `PATCH` | `/api/v1/actions/{action_id}` | `owner`, `admin`, `manager` | Update status, assignee, due date, evidence notes |
| `GET` | `/api/v1/inspections` | Authenticated | List inspections in the active organization; optional `property_id` filter |
| `POST` | `/api/v1/inspections` | `owner`, `admin`, `manager` | Schedule a property inspection |
| `PATCH` | `/api/v1/inspections/{inspection_id}` | `owner`, `admin`, `manager` | Update status, findings, inspection time, or next due date |
| `POST` | `/api/v1/properties/{property_id}/advisor/ask` | Authenticated (Rate-limited) | Source-grounded AI Advisor question answering |
| `GET` | `/api/v1/properties/{property_id}/reports/pdf` | Authenticated | Stream downloadable PDF resilience assessment |
| `GET` | `/api/v1/properties/{property_id}/reports/csv` | Authenticated | Stream downloadable CSV hazard & action export |
| `GET` | `/api/v1/audit-logs` | `owner`, `admin` | Paginated immutable audit log |

---

## 6. Intelligence, Data Provenance & AI Grounding Rules

### 6.1 External Data Providers (Global, Zero-Lock-In)
1. **Open-Meteo Forecast API** (`https://api.open-meteo.com/v1/forecast`, CC BY 4.0): 7-day daily max/min temperature, precipitation sum, precipitation hours, max wind gusts, evapotranspiration (`et0_fao_evapotranspiration`), soil moisture / VPD indicators.
2. **Open-Meteo Flood / GloFAS API** (`https://flood-api.open-meteo.com/v1/flood`, CC BY 4.0): River discharge (`river_discharge`, `river_discharge_max`, `river_discharge_mean`) from Copernicus GloFAS global hydrological model.
3. **Open-Meteo Historical / Archive API** (`https://archive-api.open-meteo.com/v1/archive`, CC BY 4.0): Trailing 30-day & seasonal baseline rainfall/temperature context to detect anomalous deficits or saturation.
4. **OpenStreetMap Nominatim & Overpass API** (ODbL): Global geocoding and nearby critical infrastructure / water features within 2 km radius (graceful degradation if rate-limited).

### 6.2 Strict Provenance Rules
- Every numeric observation stored in `environmental_observations` MUST record `provider_name`, `license`, `data_category`, `metric_unit`, `observed_at`, `fetched_at`, and `quality_status`.
- If a provider request times out or returns null data, **do not impute fake weather data**: mark `quality_status = "unavailable"`, exclude or cap the affected indicator as `"insufficient_data"` when core fields are missing, and downgrade `confidence_level` with an explicit note in `uncertainty_notes`.

### 6.3 Transparent Hazard Scoring Model (`v1.0-deterministic`)
Each hazard score (`0–100`) combines **measured/forecast environmental exposure (70% weight)** and **property vulnerability modifiers (30% weight)**:
- **Flood (`flood_score`):** Driven by 7-day cumulative precipitation (mm), single-day peak precipitation (mm), trailing 30-day saturation (mm), and GloFAS river discharge ratio (`peak / mean`), modified by `has_basement`, `ground_floor_elevation_m <= 0.5`, and `drainage_condition == "poor"`.
- **Extreme Heat (`heat_score`):** Driven by 7-day peak daily max temperature (°C), consecutive hot days (`>= 35°C`), and apparent temperature peak, modified by `roof_type` (e.g., uninsulated metal) and absence of cooling/backup power (`backup_power == False`).
- **Storm & Wind (`storm_score`):** Driven by 7-day max wind gusts (km/h) and peak weather code severity (thunderstorm/squall codes), modified by `roof_type` and `backup_power == False`.
- **Drought & Water Stress (`drought_score`):** Driven by 30-day rainfall deficit vs evapotranspiration (`ET0`) balance and zero-rain streak days.
- **Risk Tiers:** `0–24 = low`, `25–49 = moderate`, `50–74 = elevated`, `75–100 = high`.

### 6.4 AI Advisor Grounding Contract
- Prompts and responses MUST distinguish measured/forecast data from preparedness guidance.
- Every response includes a structured `citations[]` array referencing:
  1. Specific `environmental_observations` from the latest assessment.
  2. Verified public guidance sources (`WHO Heat-Health Action Plans`, `UNDRR / PreventionWeb Business Resilience`, `IPCC AR6 WGII Adaptation`, `FEMA/Red Cross Flood & Power Continuity`).
- **Forbidden behavior:** The Advisor must never invent probabilities (e.g., "there is a 73% chance your shop floods tomorrow"), fabricate sensor measurements, or issue authoritative evacuation orders. Every response carries an operational non-emergency disclaimer.

---

## 7. Security, Privacy & Governance (OWASP ASVS & NIST CSF Alignment)

- **Authentication:** `PBKDF2-SHA256` / `scrypt` password hashing (work-factor hardened) + short-lived HS256 JWT tokens + explicit input length & complexity checks.
- **Authorization & Tenant Isolation:** Every query to `properties`, `risk_assessments`, `action_items`, and `audit_logs` filters by `organization_id` resolved from the authenticated user's verified `Membership`.
- **Rate Limiting:** In-memory / Redis-backed sliding-window limiter on `/auth/*`, `/assessments`, and `/advisor/ask`.
- **HTTP Hardening:** Strict CORS allowlist, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control: no-store` on auth responses.
- **Privacy:** No sale or public exposure of private property coordinates or organization data. All properties are private to their organization in P0.
- **Auditability:** All auth events, member role changes, property mutations, assessments, and report downloads record immutable rows in `audit_logs`.

---

## 8. Acceptance Criteria (P0 Definition of Done)

1. A new business owner can register an account + organization, log in, and receive a valid scoped session.
2. They can search or pick any global coordinate on the interactive RiskMap and register a property with vulnerability attributes.
3. Clicking **Run Live Assessment** fetches real Open-Meteo / GloFAS / OSM data, stores timestamped provenance rows, computes hazard scores + uncertainty, and creates tailored prioritized Action Items.
4. They can inspect data sources, update action progress/evidence notes, ask the grounded AI Advisor questions with citations, and download a valid PDF Resilience Report.
5. Role restrictions (`viewer` cannot mutate properties/actions; cross-org IDs return `404`/`403`) and security controls pass automated pytest verification.
6. Next.js production build (`npm run build`) and FastAPI test suite (`pytest`) pass cleanly with zero TypeScript or runtime errors.

---

## 9. 12-Week Execution Roadmap

- **Weeks 1–2 (Foundation — Completed in Repo Scaffold):** Master spec, PostgreSQL+PostGIS schema, Docker setup, CI-ready test harness, customer discovery script.
- **Weeks 3–4 (Core Multi-Tenant SaaS):** Auth, RBAC, property registry, audit logs, responsive dashboard.
- **Weeks 5–6 (Geospatial & Environmental Intelligence):** Live Open-Meteo / GloFAS / OSM ingestion, RiskMap, provenance tracking, hazard engine.
- **Weeks 7–8 (AI Advisor & Action Engine):** Grounded RAG advisor, prioritized action workflows, evidence tracking.
- **Weeks 9–10 (Commercialization):** PDF/CSV exports, usage quotas, Stripe/billing hooks, email/SMS alert channels (P1).
- **Weeks 11–12 (Pilot Validation):** Pilot onboarding with 5–10 local businesses/property managers, security review, production deployment.
