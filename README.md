# KIVORA — Global Climate Intelligence & Resilience Platform

> **Changing the Future Is Our Mission.**

**Kivora** is an enterprise-grade, multi-tenant Climate Intelligence and Physical Asset Resilience platform connecting real-time environmental telemetry, facility vulnerability analysis, preventative maintenance schedules, corrective mitigation workflows, and audit-ready PDF/CSV reporting into one cohesive operational system.

---

## Live Links & Source Repository

| Resource | Link | Description |
| :--- | :--- | :--- |
| **GitHub Repository** | [https://github.com/shabbirmai124/Kivora](https://github.com/shabbirmai124/Kivora) | Full monorepo source code (`apps/web` Next.js + `apps/api` Python FastAPI) |
| **Open-Meteo Forecast API** | [https://open-meteo.com/](https://open-meteo.com/) | Live 7-day temperature, precipitation, and 10m wind-gust telemetry (CC BY 4.0) |
| **GloFAS Flood API** | [https://www.globalfloods.eu/](https://www.globalfloods.eu/) | Copernicus Emergency Management hydrological discharge monitoring (`m³/s`) |
| **Copernicus ERA5 Archive** | [https://cds.climate.copernicus.eu/](https://cds.climate.copernicus.eu/) | Multi-year historical baseline reanalysis datasets |
| **OpenStreetMap & OpenFreeMap** | [https://www.openstreetmap.org/](https://www.openstreetmap.org/) | Interactive vector tile basemaps rendered via MapLibre GL JS (ODbL) |

> **Planning Support & Safety Notice:** Kivora provides structured environmental screening, organizational workflows, and operational preparedness records grounded in open third-party datasets and user-supplied facility details. Kivora is **not** an official life-safety emergency warning system or licensed civil/structural engineering certification authority.

---

## Platform Showcase — 13 Real High-Resolution Application Screenshots

All 13 Retina (`2880 × 1800`) screenshots below were captured directly from the live running Kivora platform using Chromium against real-time API responses, PostgreSQL Cloud SQL persistence, and active chart instances.

### 1. Flagship Hero & Animated Orbital Telemetry Engine (`/`)
![Kivora Hero and Animated Orbital Telemetry Engine](docs/images/screens/01-hero-orbital-telemetry.png)
- Features multi-ring rotating azimuth orbital tracks, counter-rotating gimbal markers, an active radar scan sweep, and a rotating longitudinal meridian globe housing the dynamic hazard tier readout.
- Switching between `Dhaka Basin`, `Rotterdam Port`, `Houston Belt`, and `Nairobi Corridor` (or clicking **Live Feed · Sync**) queries `/api/v1/telemetry/live` in real time, displaying exact river discharge (`m³/s`), 7-day rain (`mm`), peak temperature (`°C`), wind gusts (`km/h`), dry days, and UTC fetch timestamp.

### 2. Dual-Panel Enterprise Mega-Menus (`Navigation Header`)
![Kivora Dual-Panel Enterprise Mega-Menu Navigation](docs/images/screens/02-enterprise-mega-menu.png)
- Five organized desktop mega-menus (`Platform`, `Solutions`, `Data & Trust`, `Resources`, `Company`) engineered with seamless hover-and-pin click interaction (`Escape`, outside-click, and keyboard focus support).
- Pairs icon-indexed route grids on the left with a contextual **Pine Spotlight Panel** on the right, supplemented by a persistent one-click top **Route Tab Bar** and responsive mobile drawer.

### 3. Interactive 8-Module Capability Explorer (`/#preview`)
![Kivora Interactive Capability Explorer](docs/images/screens/03-capability-explorer-charts.png)
- Allows visitors to step across all 8 platform subsystems (`Intelligence`, `RiskMap`, `Properties`, `Assessments`, `Action Planner`, `Inspections`, `AI Advisor`, `Reporting`) with dedicated provider attribution, failure-mode explanations, and illustrative ECharts 7-day precipitation & temperature trajectory previews.

### 4. Global Intelligence Explorer & Live Station Telemetry (`/platform/risk-map`)
![Kivora Global Intelligence Explorer](docs/images/screens/04-global-intelligence-explorer.png)
- Interactive spatial explorer supporting keyword filtering, hazard layer filtering (`Flood`, `Extreme Heat`, `Storm & Wind`, `Drought`), data-type distinction (`Forecast`, `Current observations`, `Historical`, `Modelled estimates`), live station Open-Meteo/GloFAS synchronization, **MapLibre GL JS** canvas switching, and a slide-over Data Source Directory drawer.

### 5. Transparent Data Sources & Scientific Boundaries (`/data-and-methodology/data-sources`)
![Kivora Data Sources Registry](docs/images/screens/05-data-sources-methodology.png)
- Dedicated governance registry documenting spatial grid resolution (`~1–11 km` Forecast, `~5 km` GloFAS Flood, `~25 km` ERA5 Archive), update cycles, attribution licenses (`CC BY 4.0`, `ODbL`), and known physical limitations.

### 6. Multi-Tenant Portfolio Command Center (`/dashboard`)
![Kivora Workspace Overview Dashboard](docs/images/screens/06-dashboard-overview.png)
- Authenticated tenant-isolated workspace header with cross-entity live search, real-time notification unread badge, KPI metrics, an interactive **Apache ECharts** multi-property exposure vs. open-actions bar/line visualization, and a filterable Property Exposure Matrix.

### 7. Site Risk Dossier, 7-Day Live Forecast & Grounded AI Advisor (`/dashboard/properties/[id]`)
![Kivora Property Intelligence Dossier](docs/images/screens/07-property-dossier-ai.png)
- Facility-level operational dossier presenting composite flood, heat, storm, and drought exposure indices (`0–100`), linked physical equipment (`Assets`), site `Findings`, prioritized `Action Plan`, recurring `Inspections & Maintenance`, live 7-day **Open-Meteo** ECharts precipitation & temperature charts, and the grounded **AI Resilience Advisor**.

### 8. Action Planner — Switchable Kanban Board & Table (`/dashboard/actions`)
![Kivora Kanban Action Planner](docs/images/screens/08-actions-kanban-board.png)
- Interactive corrective-action management featuring **Table / Kanban Board** toggle views, priority badges (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), USD capital cost ranges, target completion dates, overdue visual highlighting, and inline status progression (`Open` → `In Progress` → `Completed` / `Deferred`).

### 9. Preventative Maintenance & Scheduled Inspections (`/dashboard/maintenance`)
![Kivora Preventative Maintenance Schedule](docs/images/screens/09-inspections-maintenance.png)
- Recurring preventative maintenance schedule (`7–730 day` intervals) tied directly to facility assets such as ammonia chiller plants, backup generators, and perimeter retention basins, tracking scheduled vs. overdue tasks and instant completion logging.

### 10. Portfolio Resilience Analytics & PDF/CSV Export Center (`/dashboard/reports`)
![Kivora Reports and Export Analytics](docs/images/screens/10-reports-analytics-export.png)
- Portfolio execution dashboard graphing open vs. completed mitigation tasks alongside instant tenant-authorized **Export PDF** dossiers and **Export CSV** site action ledgers.

### 11. Organization Registration, Salted Scrypt & Cloud SQL Provisioning (`/register`)
![Kivora Organization Registration Workspace](docs/images/screens/11-auth-organization-register.png)
- Full-width sector selection (`Small Business`, `Property Management`, `Warehousing & Logistics`, `Agriculture`, `NGO / School / Public`), ISO country and currency defaults, live `10+` character password strength validation with show/hide visibility toggle, and one-click **Continue with Google** onboarding.
- Creates tenant-isolated records in Cloud SQL PostgreSQL (`users`, `organizations`, `memberships`, `user_sessions`) using cryptographic salted `scrypt` password hashing (`16`-byte salt + `64`-byte derived key), records an immutable `user.registered` audit event, and issues a partitioned `HttpOnly; Secure; SameSite=None` session cookie (`kivora_session`).

### 12. Multi-Factor Workspace Sign-In, Google OAuth & Demo Access (`/login`)
![Kivora Workspace Sign-In Portal](docs/images/screens/12-auth-workspace-signin.png)
- Supports both **Google Sign-In** (verified server-side via `firebase-admin` ID token validation and `GoogleAuthProvider` popup/redirect flows) and **Work Email & Password** verification stored in PostgreSQL (`user_sessions` SHA-256 session token hashes).
- Automatically detects active authenticated sessions for zero-friction workspace continuation, embeds CSRF protection (`X-Requested-With` / `Origin` checks) on cookie-authenticated mutations, and allows instant exploration via **Launch Instant Demo Workspace (3 Sample Properties)**.

### 13. Team RBAC Administration & Immutable Security Audit Log (`/dashboard/organization`)
![Kivora Team RBAC and Security Audit Log](docs/images/screens/13-auth-rbac-security-audit.png)
- Live post-authentication **Governance** console displaying persisted Cloud SQL organization metrics, owner-scoped team member provisioning (`Owner`, `Admin`, `Manager`, `Viewer`), real-time role assignment updates, and the immutable **Security Audit Log** capturing `user.registered`, `user.logged_in`, `user.google_logged_in`, and `user.login_failed` events with timestamp and client IP attribution.

---

## Core Mission, Legal Trust Center & Transparency

- **Mission (*Changing the Future Is Our Mission.*):** Translate open environmental climate data and physical building parameters into structured, auditable mitigation plans.
- **Enterprise Legal & Trust Center (`/privacy`, `/terms`, `/cookies`, `/security`):**
  - **Terms & Conditions (`/terms`):** Comprehensive 10-section enterprise service agreement covering analytical planning scope vs. emergency services, RBAC governance, third-party CC BY 4.0 / ODbL licenses, full customer data ownership, and liability boundaries.
  - **Privacy Policy (`/privacy`):** 9-section global privacy notice with a transparent data-collection matrix, strict coordinate-only outbound lookup guarantees (customer names/emails are never sent to Open-Meteo or OSM), multi-tenant isolation documentation, cascading deletion policy, and GDPR data rights.
  - **Cookie & Storage Policy (`/cookies`):** Complete key-by-key inventory documenting the essential `kivora_session` (`HttpOnly; Secure; SameSite=None; Partitioned`) session cookie, in-memory session context, and UI notice preferences with zero advertising or behavioral tracking pixels.

---

## Architecture & Monorepo File Organization

Kivora separates the presentation/BFF layer (`apps/web`) from the Python analytical & relational service layer (`apps/api`) while maintaining identical `/api/v1/*` JSON schemas across both runtimes.

```text
.
├── .env.example                          # Shared environment contract (no secrets)
├── package.json                          # Workspace root coordinator (echarts, zod)
├── README.md                             # Platform documentation & visual showcase
├── docs/
│   ├── ARCHITECTURE.md                   # Detailed technical design architecture
│   └── images/
│       └── screens/                      # 13 Retina (2880x1800) verified app screenshots
│           ├── 01-hero-orbital-telemetry.png
│           ├── 02-enterprise-mega-menu.png
│           ├── 03-capability-explorer-charts.png
│           ├── 04-global-intelligence-explorer.png
│           ├── 05-data-sources-methodology.png
│           ├── 06-dashboard-overview.png
│           ├── 07-property-dossier-ai.png
│           ├── 08-actions-kanban-board.png
│           ├── 09-inspections-maintenance.png
│           ├── 10-reports-analytics-export.png
│           ├── 11-auth-organization-register.png
│           ├── 12-auth-workspace-signin.png
│           └── 13-auth-rbac-security-audit.png
├── apps/
│   ├── api/                              # Python 3.11 + FastAPI + SQLAlchemy + PostGIS backend
│   │   ├── Dockerfile
│   │   ├── pyproject.toml                # FastAPI, Uvicorn, HTTPX, PyJWT, ReportLab, Pytest
│   │   ├── app/
│   │   │   ├── main.py                   # App factory, CORS, strict security headers, v1 routing
│   │   │   ├── core/                     # config.py, database.py, rate_limit.py, security.py
│   │   │   ├── models/                   # SQLAlchemy models (User, Organization, Property, Assessment, Action, Inspection, Audit)
│   │   │   ├── schemas/                  # Pydantic v2 request/response contracts
│   │   │   ├── api/routes/               # auth, telemetry, properties, assessments, actions, inspections, advisor, reports, organizations, audit, health
│   │   │   └── services/                 # risk_engine, ingestion (Open-Meteo/GloFAS/OSM), ai_advisor, recommendations, reports
│   │   └── tests/                        # Pytest verification suite (RBAC, auth security, risk engine, licensing)
│   └── web/                              # Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS
│       ├── Dockerfile
│       ├── next.config.ts
│       ├── package.json
│       ├── tailwind.config.ts
│       └── src/
│           ├── design-system/            # Color tokens, typography, breakpoints, nav structure
│           ├── content/                  # Verified copy for modules, solutions, methodology & resources
│           ├── lib/                      # api.ts, types.ts, seo/, server/ (store, security, risk engine, PDF)
│           ├── components/
│           │   ├── brand/                # Kivora emblem & lockup graphics
│           │   ├── charts/               # Apache ECharts visualization wrappers
│           │   ├── forms/                # Contact & Demo Request validated interactive forms
│           │   ├── marketing/            # Corporate sections, animated orbital telemetry, dual-panel mega-menus
│           │   ├── AdvisorDrawer.tsx     # Interactive property AI Advisor slide-over
│           │   ├── ForecastChart.tsx     # Live 7-day precipitation & peak temp visualization
│           │   ├── ProvenancePanel.tsx   # Source status & license transparency widget
│           │   └── RiskMapCanvas.tsx     # MapLibre GL JS persistent WebGL map canvas
│           ├── features/marketing/home/  # GlobalIntelligenceExplorer with live /api/v1/telemetry/live sync
│           └── app/
│               ├── (marketing)/          # /, /platform, /platform/[module], /solutions/[slug], /data-and-methodology/*, /security, /resources/*, /documentation, /about, /mission, /partners, /contact, /request-demo
│               ├── (legal)/              # Legal & Trust Center: /privacy, /terms, /cookies
│               ├── login/ & register/    # Tenant authentication routes
│               ├── dashboard/            # Authenticated SaaS workspace (Overview, RiskMap, Properties, Assets, Assessments, Findings, Actions, Inspections, Maintenance, Reports, Notifications, Team & Security, Settings)
│               └── api/v1/               # Full-stack API endpoints (telemetry/live, auth, properties, assessments, assets, findings, actions, inspections, maintenance, notifications, search, organizations, audit-logs, contact, demo-requests, health)
```

---

## REST API v1 Endpoints & Role-Based Access Control (RBAC)

Both `apps/web/src/app/api/v1/*` and `apps/api/app/api/routes/*` serve consistent `/api/v1` endpoints:

- `GET /api/v1/health` — System health & database readiness check
- `GET /api/v1/telemetry/live?lat=...&lon=...&label=...` — Cached (5 min TTL) real-time Open-Meteo Forecast + GloFAS Flood ingestion with explicit status flags
- `POST /api/v1/auth/register`, `/login`, `/google`, `/demo`, `/logout`, & `GET /me` — PostgreSQL Cloud SQL organization onboarding, salted `scrypt` password verification, Firebase ID token validation, `HttpOnly` session cookies, and instant demo workspace seeding
- `GET/POST/DELETE /api/v1/properties` — Tenant-scoped site CRUD with cascade deletion across child assets, findings, and maintenance tasks
- `POST /api/v1/properties/{id}/assessments` & `GET /api/v1/assessments/map-geojson` — Live hazard assessment engine & MapLibre GeoJSON output
- `GET/POST/PATCH /api/v1/assets`, `/findings`, `/actions`, `/inspections`, `/maintenance` — Full resilience operations workflow
- `GET /api/v1/properties/{id}/reports/pdf` & `/csv` — Authorized PDF dossiers & CSV ledger exports
- `POST /api/v1/properties/{id}/advisor/ask` — Site-grounded resilience Q&A
- `GET /api/v1/notifications`, `/search`, `/audit-logs`, `/organizations/settings` — Proactive alert inbox, instant search, immutable audit trails, and team administration

### RBAC Permissions

| Action Scope | Owner | Admin | Manager | Member | Viewer |
| :--- | :---: | :---: | :---: | :---: | :---: |
| View Portfolio, Maps, Analytics & AI Advisor | Yes | Yes | Yes | Yes | Yes |
| Export PDF Reports & CSV Action Ledgers | Yes | Yes | Yes | Yes | Yes |
| Manage Properties, Assets, Findings, Actions & Maintenance | Yes | Yes | Yes | No | No |
| Delete Properties & Cascade Linked Records | Yes | Yes | No | No | No |
| Manage Team Members, Roles & Organization Settings | Yes | Yes | No | No | No |

---

## Quick Start — Local Development & Python FastAPI Execution

### 1. Clone Repository
```bash
git clone https://github.com/shabbirmai124/Kivora.git
cd Kivora
cp .env.example .env
```

### 2. Run Integrated Full-Stack Web App (`apps/web` on Port 3000)
```bash
npm install
npm run dev
# Available at http://localhost:3000 (serves corporate site, SaaS dashboard, and integrated /api/v1/* endpoints)
```

### 3. Run Standalone Python FastAPI Backend & Pytest Suite (`apps/api` on Port 8000)
```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"

# Verify backend unit & security test suite
pytest -v

# Start FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Production Verification Checks
```bash
npm run build                    # Next.js standalone production compilation
npm run lint                     # Strict TypeScript checking across apps/web
```

---

## Creator & License Information

**Created & Maintained by:** **Md Shabbir Mia** ([shabbirmia520@gmail.com](mailto:shabbirmia520@gmail.com))  
**Source Repository:** [https://github.com/shabbirmai124/Kivora](https://github.com/shabbirmai124/Kivora)

Built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS**, **FastAPI**, **Python**, **PostgreSQL / PostGIS**, **MapLibre GL JS**, and **Apache ECharts**.
