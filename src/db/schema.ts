import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export interface DbForecastPoint {
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  precipitation_mm: number | null;
  wind_gusts_kmh: number | null;
}

export interface DbNearbyContext {
  status?: string;
  provider?: string;
  license?: string;
  emergency_facilities_2km?: number | null;
  waterways_1500m?: number | null;
  note?: string;
  reason?: string;
}

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  uid: text("uid").unique(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  passwordHash: text("password_hash"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const organizations = pgTable("organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  industry: text("industry").notNull().default("small_business"),
  countryCode: text("country_code").notNull().default("US"),
  currencyCode: text("currency_code").notNull().default("USD"),
  planTier: text("plan_tier").notNull().default("explorer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const memberships = pgTable("memberships", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  role: text("role").notNull().default("owner"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userSessions = pgTable("user_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  role: text("role").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const properties = pgTable("properties", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  buildingType: text("building_type").notNull().default("warehouse"),
  addressLine: text("address_line").notNull().default(""),
  city: text("city").notNull().default(""),
  country: text("country").notNull().default(""),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  floorAreaSqm: doublePrecision("floor_area_sqm"),
  groundFloorElevationM: doublePrecision("ground_floor_elevation_m").notNull().default(0.3),
  hasBasement: boolean("has_basement").notNull().default(false),
  roofType: text("roof_type").notNull().default("concrete"),
  drainageCondition: text("drainage_condition").notNull().default("fair"),
  backupPower: boolean("backup_power").notNull().default(false),
  criticalAssets: jsonb("critical_assets").$type<string[]>().notNull().default([]),
  occupantsCount: integer("occupants_count").notNull().default(5),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const assessments = pgTable("assessments", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  propertyId: text("property_id")
    .references(() => properties.id, { onDelete: "cascade" })
    .notNull(),
  assessedAt: timestamp("assessed_at").defaultNow().notNull(),
  engineVersion: text("engine_version").notNull().default("kivora-engine-v0.1"),
  overallScore: doublePrecision("overall_score").notNull(),
  overallTier: text("overall_tier").notNull(),
  floodScore: doublePrecision("flood_score").notNull(),
  floodTier: text("flood_tier").notNull(),
  heatScore: doublePrecision("heat_score").notNull(),
  heatTier: text("heat_tier").notNull(),
  stormScore: doublePrecision("storm_score").notNull(),
  stormTier: text("storm_tier").notNull(),
  droughtScore: doublePrecision("drought_score").notNull(),
  droughtTier: text("drought_tier").notNull(),
  confidenceLevel: text("confidence_level").notNull(),
  summary: text("summary").notNull(),
  uncertaintyNotes: jsonb("uncertainty_notes").$type<string[]>().notNull().default([]),
  forecastSeries: jsonb("forecast_series").$type<DbForecastPoint[]>().notNull().default([]),
  nearbyContext: jsonb("nearby_context")
    .$type<DbNearbyContext>()
    .notNull()
    .default({ status: "ok" }),
});

export const observations = pgTable("observations", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id")
    .references(() => assessments.id, { onDelete: "cascade" })
    .notNull(),
  providerName: text("provider_name").notNull(),
  providerUrl: text("provider_url").notNull(),
  license: text("license").notNull(),
  dataCategory: text("data_category").notNull(),
  metricName: text("metric_name").notNull(),
  metricValue: doublePrecision("metric_value"),
  metricUnit: text("metric_unit").notNull(),
  observedAt: text("observed_at").notNull(),
  fetchedAt: text("fetched_at").notNull(),
  qualityStatus: text("quality_status").notNull(),
  rawNotes: text("raw_notes").notNull().default(""),
});

export const actions = pgTable("actions", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  propertyId: text("property_id")
    .references(() => properties.id, { onDelete: "cascade" })
    .notNull(),
  assessmentId: text("assessment_id").references(() => assessments.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  hazardCategory: text("hazard_category").notNull().default("general"),
  priority: text("priority").notNull().default("medium"),
  status: text("status").notNull().default("open"),
  estimatedCostMin: doublePrecision("estimated_cost_min").notNull().default(0),
  estimatedCostMax: doublePrecision("estimated_cost_max").notNull().default(0),
  currencyCode: text("currency_code").notNull().default("USD"),
  dueDate: text("due_date"),
  assignedToUserId: text("assigned_to_user_id"),
  evidenceNotes: text("evidence_notes").notNull().default(""),
  sourceReference: text("source_reference").notNull().default(""),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const inspections = pgTable("inspections", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  propertyId: text("property_id")
    .references(() => properties.id, { onDelete: "cascade" })
    .notNull(),
  inspectorUserId: text("inspector_user_id"),
  status: text("status").notNull().default("scheduled"),
  findings: text("findings").notNull().default(""),
  inspectedAt: text("inspected_at"),
  nextDueAt: text("next_due_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assets = pgTable("assets", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  propertyId: text("property_id")
    .references(() => properties.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  category: text("category").notNull().default("infrastructure"),
  criticality: text("criticality").notNull().default("medium"),
  status: text("status").notNull().default("operational"),
  locationZone: text("location_zone").notNull().default(""),
  lastServicedAt: text("last_serviced_at"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const findings = pgTable("findings", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  propertyId: text("property_id")
    .references(() => properties.id, { onDelete: "cascade" })
    .notNull(),
  assessmentId: text("assessment_id"),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  hazardCategory: text("hazard_category").notNull().default("flood"),
  severity: text("severity").notNull().default("medium"),
  status: text("status").notNull().default("open"),
  evidenceSource: text("evidence_source").notNull().default(""),
  linkedActionId: text("linked_action_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const maintenanceRecords = pgTable("maintenance_records", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .references(() => organizations.id, { onDelete: "cascade" })
    .notNull(),
  propertyId: text("property_id")
    .references(() => properties.id, { onDelete: "cascade" })
    .notNull(),
  assetId: text("asset_id"),
  title: text("title").notNull(),
  intervalDays: integer("interval_days").notNull().default(90),
  status: text("status").notNull().default("scheduled"),
  assignedToName: text("assigned_to_name").notNull().default("Facilities Team"),
  dueAt: text("due_at").notNull(),
  completedAt: text("completed_at"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const organizationSettings = pgTable("organization_settings", {
  organizationId: text("organization_id")
    .primaryKey()
    .references(() => organizations.id, { onDelete: "cascade" }),
  timezone: text("timezone").notNull().default("UTC"),
  measurementSystem: text("measurement_system").notNull().default("metric"),
  retentionDays: integer("retention_days").notNull().default(730),
  emailAlertsEnabled: boolean("email_alerts_enabled").notNull().default(true),
  inspectionReminderDays: integer("inspection_reminder_days").notNull().default(14),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const notificationReads = pgTable(
  "notification_reads",
  {
    organizationId: text("organization_id")
      .references(() => organizations.id, { onDelete: "cascade" })
      .notNull(),
    userId: text("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    readIds: jsonb("read_ids").$type<string[]>().notNull().default([]),
  },
  (table) => [primaryKey({ columns: [table.organizationId, table.userId] })]
);

export const contactInquiries = pgTable("contact_inquiries", {
  id: text("id").primaryKey(),
  inquiryType: text("inquiry_type").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  organization: text("organization").notNull().default(""),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  consentAccepted: boolean("consent_accepted").notNull(),
  ipAddress: text("ip_address").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const demoRequests = pgTable("demo_requests", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  workEmail: text("work_email").notNull(),
  organizationName: text("organization_name").notNull(),
  roleTitle: text("role_title").notNull(),
  organizationType: text("organization_type").notNull(),
  propertyCountRange: text("property_count_range").notNull(),
  primaryUseCase: text("primary_use_case").notNull(),
  countryRegion: text("country_region").notNull(),
  notes: text("notes").notNull().default(""),
  consentAccepted: boolean("consent_accepted").notNull(),
  ipAddress: text("ip_address").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id"),
  actorUserId: text("actor_user_id"),
  action: text("action").notNull(),
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id").notNull(),
  ipAddress: text("ip_address").notNull(),
  metadataJson: jsonb("metadata_json").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
