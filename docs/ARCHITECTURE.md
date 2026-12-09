# Kivora System Architecture

## 1. High-Level Component Architecture

```mermaid
flowchart LR
    User["Business / Property Manager<br/>(Web PWA Browser)"] --> Web["Next.js 16 + TypeScript<br/>Tailwind + MapLibre GL JS"]
    Web -->|HTTPS / REST + JWT| API["FastAPI Application Layer<br/>Auth · RBAC · Rate Limiter · OpenAPI"]
    API --> Ingestion["Data Ingestion Adapters<br/>Open-Meteo · GloFAS · OSM"]
    API --> Risk["Risk & Action Engine<br/>Deterministic Multi-Hazard + Planner"]
    API --> Advisor["Grounded AI Advisor<br/>Local RAG Citations + Pluggable LLM"]
    API --> PDF["Report Generator<br/>ReportLab PDF + CSV"]
    API --> DB[("PostgreSQL 16 + PostGIS 3.4<br/>(SQLite fallback in local tests)")]
```

Redis is included in the development Compose stack as an optional service, but the current application does not use it for caching, queues, or shared rate limits. The API rate limiter is process-local today.

## 2. Intelligence Cycle Data Flow

```mermaid
sequenceDiagram
    participant U as User (Manager)
    participant W as Next.js Web App
    participant A as FastAPI API
    participant E as Open-Meteo / GloFAS / OSM
    participant R as Risk & Action Engine
    participant D as PostGIS Database

    U->>W: Click "Run Live Assessment"
    W->>A: POST /api/v1/properties/{id}/assessments
    A->>D: Verify Tenant Membership & Load Property Profile
    A->>E: Fetch 7d Weather, GloFAS River Discharge, 30d Baseline, OSM Context
    E-->>A: Timestamped Observations (or partial timeout status)
    A->>R: Score Flood, Heat, Storm, Drought + Confidence + Actions
    R-->>A: Assessment + Provenance Records + Prioritized Checklist
    A->>D: Persist Assessment, Observations, Actions, AuditLog
    A-->>W: Return Assessment + Provenance + Forecast Series
```

## 3. Repository Directory Structure

- `apps/api/` — Python 3.12 FastAPI backend, SQLAlchemy models, intelligence adapters, deterministic hazard engine, grounded RAG advisor, ReportLab PDF generator, and Pytest suite.
- `apps/web/` — Next.js App Router TypeScript PWA frontend, MapLibre GL JS interactive RiskMap, provenance inspector, AI Advisor drawer, and organization workspace.
- `infrastructure/database/` — PostgreSQL + PostGIS initialization scripts.
- `docs/` — Master specification and architecture documentation.
