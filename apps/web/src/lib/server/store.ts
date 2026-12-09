import fs from "node:fs";
import crypto from "node:crypto";
import type {
  ActionOut,
  AssetOut,
  AuditLogOut,
  FindingOut,
  ForecastDayPoint,
  InspectionOut,
  LatestRiskBrief,
  MaintenanceOut,
  MemberOut,
  ObservationOut,
  OrganizationSettingsOut,
  PropertyOut,
  RiskAssessmentOut,
} from "@/lib/types";

export interface UserRecord {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  is_active: boolean;
  created_at: string;
}

export interface OrganizationRecord {
  id: string;
  name: string;
  slug: string;
  industry: string;
  country_code: string;
  currency_code: string;
  plan_tier: string;
  created_at: string;
}

export interface MembershipRecord {
  id: string;
  user_id: string;
  organization_id: string;
  role: MemberOut["role"];
  created_at: string;
}

export interface PropertyRecord {
  id: string;
  organization_id: string;
  name: string;
  building_type: string;
  address_line: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  floor_area_sqm: number | null;
  ground_floor_elevation_m: number;
  has_basement: boolean;
  roof_type: string;
  drainage_condition: string;
  backup_power: boolean;
  critical_assets: string[];
  occupants_count: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ObservationRecord extends ObservationOut {
  assessment_id: string;
}

export interface AssessmentRecord {
  id: string;
  organization_id: string;
  property_id: string;
  assessed_at: string;
  engine_version: string;
  overall_score: number;
  overall_tier: string;
  flood_score: number;
  flood_tier: string;
  heat_score: number;
  heat_tier: string;
  storm_score: number;
  storm_tier: string;
  drought_score: number;
  drought_tier: string;
  confidence_level: string;
  summary: string;
  uncertainty_notes: string[];
  forecast_series: ForecastDayPoint[];
  nearby_context: RiskAssessmentOut["nearby_context"];
}

export interface ActionRecord {
  id: string;
  organization_id: string;
  property_id: string;
  assessment_id: string | null;
  title: string;
  description: string;
  hazard_category: string;
  priority: string;
  status: string;
  estimated_cost_min: number;
  estimated_cost_max: number;
  currency_code: string;
  due_date: string | null;
  assigned_to_user_id: string | null;
  evidence_notes: string;
  source_reference: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InspectionRecord {
  id: string;
  organization_id: string;
  property_id: string;
  inspector_user_id: string | null;
  status: InspectionOut["status"];
  findings: string;
  inspected_at: string | null;
  next_due_at: string | null;
  created_at: string;
}

export interface AssetRecord {
  id: string;
  organization_id: string;
  property_id: string;
  name: string;
  category: string;
  criticality: AssetOut["criticality"];
  status: AssetOut["status"];
  location_zone: string;
  last_serviced_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface FindingRecord {
  id: string;
  organization_id: string;
  property_id: string;
  assessment_id: string | null;
  title: string;
  description: string;
  hazard_category: string;
  severity: FindingOut["severity"];
  status: FindingOut["status"];
  evidence_source: string;
  linked_action_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceRecord {
  id: string;
  organization_id: string;
  property_id: string;
  asset_id: string | null;
  title: string;
  interval_days: number;
  status: MaintenanceOut["status"];
  assigned_to_name: string;
  due_at: string;
  completed_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationSettingsRecord {
  organization_id: string;
  timezone: string;
  measurement_system: "metric" | "imperial";
  retention_days: number;
  email_alerts_enabled: boolean;
  inspection_reminder_days: number;
  updated_at: string;
}

export interface NotificationReadRecord {
  organization_id: string;
  user_id: string;
  read_ids: string[];
}

export interface ContactInquiryRecord {
  id: string;
  inquiry_type: "general" | "business" | "partnership" | "support";
  full_name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  consent_accepted: boolean;
  ip_address: string;
  created_at: string;
}

export interface DemoRequestRecord {
  id: string;
  full_name: string;
  work_email: string;
  organization_name: string;
  role_title: string;
  organization_type: string;
  property_count_range: string;
  primary_use_case: string;
  country_region: string;
  notes: string;
  consent_accepted: boolean;
  ip_address: string;
  created_at: string;
}

export interface AuditLogRecord extends AuditLogOut {
  organization_id: string | null;
}

export interface KivoraStore {
  users: UserRecord[];
  organizations: OrganizationRecord[];
  memberships: MembershipRecord[];
  properties: PropertyRecord[];
  assessments: AssessmentRecord[];
  observations: ObservationRecord[];
  actions: ActionRecord[];
  inspections: InspectionRecord[];
  assets: AssetRecord[];
  findings: FindingRecord[];
  maintenanceRecords: MaintenanceRecord[];
  organizationSettings: OrganizationSettingsRecord[];
  notificationReads: NotificationReadRecord[];
  contactInquiries: ContactInquiryRecord[];
  demoRequests: DemoRequestRecord[];
  auditLogs: AuditLogRecord[];
}

const STORE_PATH = "/tmp/kivora-store.json";

declare global {
  var __kivoraStore: KivoraStore | undefined;
}

function createEmptyStore(): KivoraStore {
  return {
    users: [],
    organizations: [],
    memberships: [],
    properties: [],
    assessments: [],
    observations: [],
    actions: [],
    inspections: [],
    assets: [],
    findings: [],
    maintenanceRecords: [],
    organizationSettings: [],
    notificationReads: [],
    contactInquiries: [],
    demoRequests: [],
    auditLogs: [],
  };
}

function loadInitialStore(): KivoraStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<KivoraStore>;
      return {
        ...createEmptyStore(),
        ...parsed,
      };
    }
  } catch {
    // Fall back to fresh in-memory store if temp snapshot cannot be read.
  }
  return createEmptyStore();
}

export function getStore(): KivoraStore {
  if (!globalThis.__kivoraStore) {
    globalThis.__kivoraStore = loadInitialStore();
  }
  return globalThis.__kivoraStore;
}

export function saveStore(): void {
  const store = getStore();
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store), "utf-8");
  } catch {
    // Non-fatal in ephemeral containers; in-memory globalThis.__kivoraStore remains authoritative.
  }
}

export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export const ASSESSMENT_DISCLAIMER =
  "Analytical environmental indicators only. Not a replacement for official " +
  "government emergency warnings or licensed engineering surveys.";

export function getLatestAssessmentForProperty(
  store: KivoraStore,
  propertyId: string
): AssessmentRecord | null {
  const matches = store.assessments
    .filter((a) => a.property_id === propertyId)
    .sort((a, b) => b.assessed_at.localeCompare(a.assessed_at));
  return matches[0] ?? null;
}

export function serializeProperty(store: KivoraStore, prop: PropertyRecord): PropertyOut {
  const latest = getLatestAssessmentForProperty(store, prop.id);
  const propActions = store.actions.filter((a) => a.property_id === prop.id);
  const openCount = propActions.filter((a) => a.status !== "completed").length;
  const doneCount = propActions.filter((a) => a.status === "completed").length;

  const brief: LatestRiskBrief | null = latest
    ? {
        id: latest.id,
        assessed_at: latest.assessed_at,
        overall_score: latest.overall_score,
        overall_tier: latest.overall_tier,
        flood_score: latest.flood_score,
        heat_score: latest.heat_score,
        storm_score: latest.storm_score,
        drought_score: latest.drought_score,
        flood_tier: latest.flood_tier,
        heat_tier: latest.heat_tier,
        storm_tier: latest.storm_tier,
        drought_tier: latest.drought_tier,
        confidence_level: latest.confidence_level,
      }
    : null;

  return {
    ...prop,
    latest_assessment: brief,
    open_actions_count: openCount,
    completed_actions_count: doneCount,
  };
}

export function serializeAssessment(
  store: KivoraStore,
  assessment: AssessmentRecord
): RiskAssessmentOut {
  const observations = store.observations
    .filter((o) => o.assessment_id === assessment.id)
    .map(({ assessment_id: _aid, ...obs }) => obs);

  return {
    ...assessment,
    observations,
    disclaimer: ASSESSMENT_DISCLAIMER,
  };
}

export function getOrCreateOrgSettings(
  store: KivoraStore,
  org: OrganizationRecord
): OrganizationSettingsOut {
  let settings = store.organizationSettings.find((s) => s.organization_id === org.id);
  if (!settings) {
    settings = {
      organization_id: org.id,
      timezone: "UTC",
      measurement_system: "metric",
      retention_days: 730,
      email_alerts_enabled: true,
      inspection_reminder_days: 14,
      updated_at: nowIso(),
    };
    store.organizationSettings.push(settings);
    saveStore();
  }
  return {
    organization_id: org.id,
    name: org.name,
    industry: org.industry,
    country_code: org.country_code,
    currency_code: org.currency_code,
    timezone: settings.timezone,
    measurement_system: settings.measurement_system,
    retention_days: settings.retention_days,
    email_alerts_enabled: settings.email_alerts_enabled,
    inspection_reminder_days: settings.inspection_reminder_days,
    updated_at: settings.updated_at,
  };
}
