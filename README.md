# Kivora

> **Changing the Future Is Our Mission.**  
> *Know the risk. Take action. Protect the future.*

Kivora is a climate intelligence and resilience workspace for organizations that manage buildings and facilities. It connects property context and environmental indicators with assessment findings, assigned actions, and reporting—so teams can move from understanding exposure to documenting practical work.

![Kivora mission: turn environmental context into practical resilience work](docs/images/01-mission.svg)

## Mission

Make environmental intelligence, preparedness, and resilience tools more accessible to people and organizations worldwide. Help teams understand possible risks, make better-informed decisions, and protect the people, places, and operations they depend on.

### Vision

A world where every community and organization has the knowledge, tools, and ability to prepare for environmental challenges and build a more resilient future.

### Values

- **Human impact:** technology should help people and the places they depend on.
- **Scientific integrity:** distinguish measured information, modeled indicators, user reports, and guidance; never invent facts.
- **Accessibility:** explain complex information in a useful, understandable way.
- **Transparency:** show sources, methods, assumptions, and uncertainty.
- **Responsibility:** protect organizational information and communicate limits clearly.
- **Continuous progress:** track completed work and evidence instead of making unsupported impact claims.

![Kivora values: people, evidence, access, and responsibility](docs/images/02-values.svg)

## Product direction

The initial product is the **Kivora Resilience Workspace**, designed around small and medium businesses and property managers responsible for several sites. Its central workflow is:

![The five-stage Kivora resilience workflow](docs/images/03-workflow.svg)

1. **Understand context:** register a property, location, building traits, and critical assets.
2. **Review indicators:** run an assessment using available environmental data and the property profile.
3. **Choose next steps:** review prioritized resilience actions and their rationale.
4. **Coordinate work:** assign owners, deadlines, status, and completion notes.
5. **Document progress:** review history and export reports for internal planning.

The first customer focus is multi-property organizations. Families, farms, schools, NGOs, and municipalities are longer-term audiences; the current app should not be presented as a validated solution for every segment.

## Features in this repository

![Kivora workspace capabilities](docs/images/04-capabilities.svg)

### Public site and onboarding

- Product landing page with mission, operating principles, workflow, data context, and proposed plan examples.
- Organization registration and login.
- Pricing shown as a **commercial hypothesis**, not active billing or a live subscription checkout.

### Organization workspace

- Multi-tenant organization and membership model with `owner`, `admin`, `manager`, and `viewer` roles.
- Organization overview with property and action summaries.
- Organization member and security audit views.

### Property portfolio and RiskMap

- Register properties and building characteristics, including elevation, basement, roof, drainage, backup power, occupants, and critical assets.
- Search locations using OpenStreetMap Nominatim or select coordinates on the map.
- Search the portfolio by property name, city, country, address, and building type.
- View organization properties on an interactive MapLibre map and filter by overall risk tier.

### Environmental assessments

- Deterministic, versioned indicators for flood, extreme heat, storm/wind, and drought/water stress.
- Property vulnerability factors and available location context inform the assessment.
- Forecast series, source records, units, timestamps, data quality, confidence, and uncertainty notes are stored with assessment results.
- Upstream data failures are represented as unavailable information rather than fabricated measurements.

### Action Planner

- Assessment-linked recommendations with priority, hazard category, estimated cost range, and source reference.
- Organization-wide filters for status and priority.
- Update status and retain completion notes through the API and property workflow.

### Inspections

- Schedule inspections against properties with a planned due date and check description.
- Track scheduled, in-progress, completed, and cancelled records.
- Record findings, completion time, and the next due date; inspection changes create audit entries.
- Organization-scoped API access with role checks for creating and updating inspections.

### Advisor and reports

- Property-scoped advisor uses the latest assessment context and a curated guidance library; optional model providers can be configured.
- PDF and CSV resilience report endpoints are available from the API.
- A workspace Reports screen provides a per-property export center for PDF and CSV files.
- Reports are planning aids and do not certify that a property is safe or that a hazard has been prevented.

![Example portfolio and assessment overview](docs/images/05-portfolio.svg)

## Evidence and assessment principles

Kivora separates four questions that are often confused:

| Concept | Meaning |
| --- | --- |
| Hazard | What environmental condition or event may occur? |
| Exposure | Which property, people, assets, or operations could be affected? |
| Vulnerability | What site characteristics may increase susceptibility? |
| Consequence | What could happen if the exposed and vulnerable assets are affected? |

The API currently combines provider observations and property factors into deterministic, versioned indicators. Tiers are `low`, `moderate`, `elevated`, and `high`; confidence and missing-data notes provide context. This is a decision-support model, not a scientifically validated property-level prediction or a substitute for an engineering survey. Data coverage and model assumptions vary by location.

![Evidence sources and confidence flow](docs/images/06-evidence.svg)

### Current data integrations

- **Open-Meteo forecast API:** daily temperature, precipitation, wind gust, and evapotranspiration indicators. Its free endpoint is non-commercial; a commercial plan and customer API key are required for a commercial service. Data attribution is required under CC BY 4.0.
- **Open-Meteo Flood API / GloFAS:** modeled river discharge indicators where the grid has coverage.
- **Open-Meteo historical archive:** trailing historical rainfall and evapotranspiration context.
- **OpenStreetMap Nominatim:** address and place lookup (ODbL attribution applies). The public geocoder is limited to one request per second and is not a bulk geocoding service.
- **OpenStreetMap Overpass:** optional nearby infrastructure and waterway context (ODbL attribution applies).
- **MapLibre-compatible OpenStreetMap tiles:** map display in the web client; tile availability and attribution depend on the configured style/provider.

Provider availability, licensing terms, rate limits, coverage, and appropriate attribution should be reviewed before production use. Kivora shows provider links and map attribution in the interface. The public OpenStreetMap raster tile service has no service-level guarantee; configure an appropriate map style/provider with `NEXT_PUBLIC_MAP_STYLE_URL` for a commercial deployment. A source returning no data is not evidence that no hazard exists.

## Application screens

![Kivora screen map](docs/images/07-screens.svg)

| Route | Purpose |
| --- | --- |
| `/` | Public product, mission, workflow, and product overview |
| `/register` | Create an account and organization workspace |
| `/login` | Sign in to a workspace |
| `/dashboard` | Organization overview and property/action summary |
| `/dashboard/map` | Map registered properties and filter by risk tier |
| `/dashboard/properties` | Search, register, and browse the portfolio |
| `/dashboard/properties/[id]` | Property assessment, evidence, forecast, advisor, and actions |
| `/dashboard/actions` | Filter and update organization actions |
| `/dashboard/inspections` | Schedule and update site inspections |
| `/dashboard/reports` | Download PDF and CSV exports by property |
| `/dashboard/organization` | Organization members and audit information |
| `/docs` on API | Interactive FastAPI OpenAPI documentation |

## Technical architecture

![Kivora technical architecture](docs/images/08-architecture.svg)

| Area | Technology |
| --- | --- |
| Web | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS |
| Maps and charts | MapLibre GL JS, client-side forecast visualization |
| API | Python 3.11+, FastAPI, Pydantic, SQLAlchemy |
| Data storage | PostgreSQL 16 + PostGIS in Docker; SQLite for local development |
| Reports | ReportLab PDF generation and CSV export |
| Optional AI | OpenAI or Gemini API; deterministic local source-grounded synthesis when no provider key is set |
| Local services | Docker Compose, PostgreSQL/PostGIS; Redis is included as an optional service but is not currently connected to application features |

The web project requires Node.js 20.9 or newer. The Docker image uses Node.js 24 LTS. For reproducible container builds, the image installs the exact versions in `package-lock.json` with `npm ci`.

```text
Browser (Next.js)
       │ HTTPS / REST + JWT
       ▼
FastAPI ── data adapters ── Open-Meteo / GloFAS / OpenStreetMap
   ├── risk and recommendation services
   ├── grounded advisor and report generation
   └── SQLAlchemy ── PostgreSQL + PostGIS (or local SQLite)
```

## Run locally

### Full stack with Docker

1. Install Docker Desktop (or Docker Engine with Compose).
2. Copy `.env.example` to `.env` and replace the example signing secret with a long random value.
3. From the repository root, start the services:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open the web app at [http://localhost:3000](http://localhost:3000) and API docs at [http://localhost:8000/docs](http://localhost:8000/docs).

### Local services without Docker

Start the API in one terminal:

```powershell
cd apps/api
uv venv
.venv\Scripts\Activate.ps1
uv pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Start the web app in a second terminal:

```powershell
cd apps/web
npm ci
npm run dev
```

The API defaults to a local SQLite database at `apps/api/kivora_dev.db`. Set `NEXT_PUBLIC_API_URL` if the API is running at a different address. The web app expects the API at `http://localhost:8000/api/v1` by default.

![Local development setup](docs/images/09-local-setup.svg)

### Environment settings

| Setting | Purpose |
| --- | --- |
| `KIVORA_SECRET_KEY` | JWT signing secret; set a unique secret of at least 32 characters for production. |
| `KIVORA_ENVIRONMENT` | Runtime mode; production mode rejects a default/short secret. |
| `KIVORA_ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime. |
| `DATABASE_URL` | SQLAlchemy URL; SQLite locally or PostgreSQL in Docker/deployment. |
| `KIVORA_CORS_ORIGINS` | Comma-separated allowed web origins. |
| `NEXT_PUBLIC_API_URL` | API base URL exposed to the browser. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Optional Advisor model provider configuration. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional alternative Advisor model provider configuration. |
| `OPEN_METEO_API_KEY` | Required in production mode; switches ingestion requests to Open-Meteo customer endpoints. Use a commercial plan for a commercial service. |
| `KIVORA_NOMINATIM_URL` | Optional Nominatim-compatible geocoding endpoint; the public endpoint is suitable only within its usage policy. |
| `NEXT_PUBLIC_MAP_STYLE_URL` | Optional map style URL from a provider whose service and data licenses you reviewed. |

Never commit real secrets. Do not put confidential or personal information into public provider/model services. Property coordinates are sent to environmental data providers for assessment and to OpenStreetMap Overpass for nearby context. Make this clear to users and review the privacy terms before using real customer data.

## API overview

API routes use the `/api/v1` prefix. Protected routes expect a bearer token from login or registration.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health status |
| `POST` | `/auth/register` | Create a user, organization, and owner membership |
| `POST` | `/auth/login` | Authenticate and issue access token |
| `GET` | `/auth/me` | Current user/workspace context |
| `GET`, `POST` | `/properties` | List and create properties |
| `GET`, `PATCH`, `DELETE` | `/properties/{property_id}` | Read, update, or remove a property, subject to role rules |
| `POST` | `/properties/{property_id}/assessments` | Fetch available context and create an assessment |
| `GET` | `/assessments/map-geojson` | Organization-scoped RiskMap data |
| `GET`, `POST` | `/actions` | List and create action items |
| `PATCH` | `/actions/{action_id}` | Update an action |
| `GET`, `POST` | `/inspections` | List and schedule organization inspections |
| `PATCH` | `/inspections/{inspection_id}` | Update inspection status, findings, and dates |
| `POST` | `/properties/{property_id}/advisor/ask` | Ask the property-scoped Advisor |
| `GET` | `/properties/{property_id}/reports/pdf` | Download a PDF report |
| `GET` | `/properties/{property_id}/reports/csv` | Download a CSV report |
| `GET` | `/organizations/current`, `/audit-logs` | Organization and permitted audit records |

Consult `/docs` for the running API schema and request models.

## Workspace roles

The API checks the active organization membership on protected requests. A user can belong to more than one organization, but the current login token selects one organization context at a time.

| Role | Read workspace | Manage properties, assessments, actions, and inspections | Manage members | Read audit log |
| --- | --- | --- | --- | --- |
| `owner` | Yes | Yes | Yes | Yes |
| `admin` | Yes | Yes | Yes | Yes |
| `manager` | Yes | Yes | No | No |
| `viewer` | Yes | No | No | No |

Member creation is an administrator action: it creates or adds an account with a temporary password provided by the administrator. This is not an email invitation service. Share temporary credentials through an appropriate private channel and review account recovery and onboarding needs before a real organization rollout.

## Run checks

Run the API suite from `apps/api`:

```powershell
cd apps/api
.\.venv\Scripts\python.exe -m pytest
```

For a new API environment, use the setup commands above to create `apps/api/.venv`. For the web project:

```powershell
cd apps/web
npm run typecheck
npm run build
```

`npm run build` also performs the framework's TypeScript validity check. A separate ESLint configuration is not currently included. Docker Compose can be checked before starting services with `docker compose config -q`.

## Security, privacy, and emergency limits

- The API uses scrypt password hashing, signed bearer tokens (60-minute default), database-backed role checks, organization-scoped records, rate limits, and security response headers. Production configuration requires PostgreSQL, a strong secret, HTTPS origins, and an Open-Meteo commercial key.
- Use HTTPS at the deployment edge, keep secrets in a secret manager, restrict database/network access, rotate credentials, and test database restore procedures. Configure trusted proxy handling and request logging carefully so client IPs and property details are not exposed accidentally.
- Property coordinates and organization records are intended to remain private to their workspace. Review deployment settings, backups, logs, access controls, and retention before using real customer data.
- Current rate limits are in-memory and apply per API process; a multi-instance deployment needs a shared limiter and shared OSM geocoder throttling before launch.
- The current MVP does not provide MFA, email verification, self-service password reset, a production migration framework, centralized monitoring, or a tested backup/restore workflow. Plan and validate these before onboarding real customers.
- Kivora provides analytical exposure indicators and resilience planning support. **It is not an emergency warning service, evacuation tool, insurance determination, engineering survey, or guarantee against loss.** During severe weather, follow official local alerts and emergency services.
- Environmental estimates can be incomplete or unavailable. Assessments should be reviewed by people with relevant local knowledge.

## What is implemented and what is planned

![Implementation status and product roadmap](docs/images/10-roadmap.svg)

The working repository includes the web/API foundation and core workflow described above. The full company blueprint is an ambitious direction, not a claim that every future capability is already delivered.

| Status | Scope |
| --- | --- |
| **Implemented MVP workflows** | Registration/login, organization workspace and role checks, property registry and search, RiskMap, deterministic multi-hazard assessments, data provenance, action planning/status, inspection scheduling and records, Advisor, PDF/CSV reports with a workspace export center, and audit views. |
| **Present but limited** | Member accounts are created by admins with temporary passwords; the Advisor falls back to deterministic synthesis unless an optional model key is configured; public data sources may be unavailable or incomplete; development maps use public OSM tiles; request throttles are per process. |
| **Production readiness work** | MFA and account recovery, verified email/onboarding, shared rate limiting and geocoder throttling, database migrations, monitoring/alerting, backup and restore drills, provider plan selection, privacy and security review, accessibility review, support operations, and load testing. |
| **Planned product work** | Inspection photo evidence, hazard alerts, billing and subscription checkout, richer portfolio analytics, and dedicated mobile apps. |
| **Long-term research direction** | Document intelligence, natural-language portfolio search, validated machine-learning models, community coordination, resource intelligence, and a developer integration platform. |

Do not treat the roadmap as a promise or the proposed subscription tiers as active billing. Validate product decisions with customers and domain experts before relying on assessments for important decisions.

### Before a production pilot

1. Set production secrets and HTTPS origins; connect a managed PostgreSQL/PostGIS database and confirm recovery from a backup.
2. Select paid/commercial data and map providers whose terms allow the intended usage; configure attribution and alerting for provider failures.
3. Add shared API and geocoder rate limits before running multiple API replicas.
4. Complete security, privacy, accessibility, and domain-expert reviews; document what site data is collected and where it is sent.
5. Test tenant isolation, role permissions, account recovery, report exports, and failure/empty-data behavior with representative users.
6. Define support ownership, incident response, data retention/deletion, and a way for users to report incorrect or incomplete data.

This list is a product readiness guide, not a security certification or a guarantee of compliance.

## Product success measures

Kivora should measure whether teams can move from insight to completed work: time to first property assessment, action assignment and completion, inspection coverage when available, repeat use by organizations, report usefulness, retention, and evidence quality. Impact claims should be tied to documented outcomes and should not claim that an action prevented a disaster without evidence.

## Repository layout

```text
.
├── apps/
│   ├── api/                 # FastAPI, data adapters, risk engine, reports
│   └── web/                 # Next.js product and workspace UI
├── docs/
│   ├── images/              # README illustrations (10 local SVGs)
│   ├── ARCHITECTURE.md      # System diagrams
│   ├── MASTER_SPECIFICATION.md
│   └── THIRD_PARTY_NOTICES.md # Direct dependency and data-provider notices
├── infrastructure/database/ # PostGIS initialization
├── docker-compose.yml
├── LICENSE
└── README.md
```

## Contributing and product decisions

Keep changes small and reviewable. Preserve source attribution and explicit missing-data behavior. Add clear error and empty states. Do not describe proposed, experimental, or unvalidated functionality as a live product capability. For changes affecting risk interpretation, record assumptions and obtain suitable scientific or domain review.

---

**Kivora — Changing the Future Is Our Mission.**

See [Third-Party Notices](docs/THIRD_PARTY_NOTICES.md) for software licenses, map and data attribution, and provider restrictions relevant to redistribution and deployment.

## Project credit

Designed and built by **Md Shabbir Mia**.  
Contact: [shabbirmia520@gmail.com](mailto:shabbirmia520@gmail.com).

The project-specific source and original Kivora assets are covered by the repository [LICENSE](LICENSE). Third-party software, maps, and data retain their own licenses and provider terms; see [Third-Party Notices](docs/THIRD_PARTY_NOTICES.md). A copyright notice does not replace permission checks for material owned by others.
