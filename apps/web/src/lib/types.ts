export interface UserSummary {
  id: string;
  email: string;
  full_name: string;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  industry: string;
  country_code: string;
  currency_code: string;
  plan_tier: string;
}

export type OrganizationOut = OrganizationSummary;

export interface AuthResponse {
  access_token: string;
  token_type: string;
  role: string;
  user: UserSummary;
  organization: OrganizationSummary;
}

export interface LatestRiskBrief {
  id: string;
  assessed_at: string;
  overall_score: number;
  overall_tier: string;
  flood_score?: number;
  heat_score?: number;
  storm_score?: number;
  drought_score?: number;
  flood_tier: string;
  heat_tier: string;
  storm_tier: string;
  drought_tier: string;
  confidence_level: string;
}

export interface PropertyOut {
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
  latest_assessment: LatestRiskBrief | null;
  open_actions_count: number;
  completed_actions_count: number;
}

export interface ObservationOut {
  id: string;
  provider_name: string;
  provider_url: string;
  license: string;
  data_category: string;
  metric_name: string;
  metric_value: number | null;
  metric_unit: string;
  observed_at: string;
  fetched_at: string;
  quality_status: string;
  raw_notes: string;
}

export interface ForecastDayPoint {
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  precipitation_mm: number | null;
  wind_gusts_kmh: number | null;
}

export interface RiskAssessmentOut {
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
  nearby_context: {
    status?: string;
    provider?: string;
    license?: string;
    emergency_facilities_2km?: number | null;
    waterways_1500m?: number | null;
    note?: string;
  };
  observations: ObservationOut[];
  disclaimer: string;
}

export interface ActionOut {
  id: string;
  organization_id: string;
  property_id: string;
  property_name: string;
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

export interface InspectionOut {
  id: string;
  organization_id: string;
  property_id: string;
  property_name: string;
  inspector_user_id: string | null;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  findings: string;
  inspected_at: string | null;
  next_due_at: string | null;
  created_at: string;
}

export interface AssetOut {
  id: string;
  organization_id: string;
  property_id: string;
  property_name: string;
  name: string;
  category: string;
  criticality: "critical" | "high" | "medium" | "low";
  status: "operational" | "attention_needed" | "offline" | "retired";
  location_zone: string;
  last_serviced_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface FindingOut {
  id: string;
  organization_id: string;
  property_id: string;
  property_name: string;
  assessment_id: string | null;
  title: string;
  description: string;
  hazard_category: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "reviewed" | "mitigated" | "accepted";
  evidence_source: string;
  linked_action_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceOut {
  id: string;
  organization_id: string;
  property_id: string;
  property_name: string;
  asset_id: string | null;
  asset_name: string | null;
  title: string;
  interval_days: number;
  status: "scheduled" | "overdue" | "completed";
  assigned_to_name: string;
  due_at: string;
  completed_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationItemOut {
  id: string;
  category: "action" | "inspection" | "maintenance" | "assessment" | "organization";
  severity: "info" | "warning" | "alert";
  title: string;
  detail: string;
  href: string;
  created_at: string;
  read: boolean;
}

export interface OrganizationSettingsOut {
  organization_id: string;
  name: string;
  industry: string;
  country_code: string;
  currency_code: string;
  timezone: string;
  measurement_system: "metric" | "imperial";
  retention_days: number;
  email_alerts_enabled: boolean;
  inspection_reminder_days: number;
  updated_at: string;
}

export interface SearchResultItem {
  id: string;
  type: "property" | "asset" | "finding" | "action" | "inspection" | "maintenance";
  title: string;
  subtitle: string;
  href: string;
}

export interface CitationItem {
  source_id: string;
  title: string;
  organization: string;
  url: string;
  excerpt: string;
  evidence_type: string;
}

export interface AdvisorAnswerResponse {
  answer: string;
  synthesis_mode: string;
  property_id: string;
  assessment_id: string | null;
  citations: CitationItem[];
  observed_metrics_used: string[];
  disclaimer: string;
}

export interface MemberOut {
  membership_id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: "owner" | "admin" | "manager" | "viewer";
  created_at: string;
}

export interface OrganizationDetailResponse {
  id: string;
  name: string;
  slug: string;
  industry: string;
  country_code: string;
  currency_code: string;
  plan_tier: string;
  members: MemberOut[];
  property_count: number;
  open_actions_count: number;
  completed_actions_count: number;
}

export interface AuditLogOut {
  id: string;
  actor_user_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string;
  ip_address: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface GeocodeResult {
  display_name: string;
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  provider: string;
  license: string;
}

export interface GeoJsonFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    property_id: string;
    name: string;
    building_type: string;
    city: string;
    country: string;
    overall_score: number | null;
    overall_tier: string;
    flood_tier: string;
    heat_tier: string;
    storm_tier: string;
    drought_tier: string;
    confidence_level: string;
  };
}

export interface GeoJsonFeatureCollection {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
}
