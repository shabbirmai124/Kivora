import { desc, eq } from "drizzle-orm";
import { db } from "@db/index.ts";
import { assessments, properties } from "@db/schema.ts";
import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";

export async function GET(req: Request) {
  try {
    const ctx = await getCurrentContext(req);
    const [orgProps, orgAssessments] = await Promise.all([
      db.select().from(properties).where(eq(properties.organizationId, ctx.organization.id)),
      db
        .select()
        .from(assessments)
        .where(eq(assessments.organizationId, ctx.organization.id))
        .orderBy(desc(assessments.assessedAt)),
    ]);

    const latestByProp = new Map<string, typeof orgAssessments[number]>();
    for (const a of orgAssessments) {
      if (!latestByProp.has(a.propertyId)) latestByProp.set(a.propertyId, a);
    }

    const features = orgProps.map((prop) => {
      const latest = latestByProp.get(prop.id) ?? null;
      return {
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [prop.longitude, prop.latitude],
        },
        properties: {
          property_id: prop.id,
          name: prop.name,
          building_type: prop.buildingType,
          city: prop.city,
          country: prop.country,
          overall_score: latest ? latest.overallScore : null,
          overall_tier: latest ? latest.overallTier : "unassessed",
          flood_tier: latest ? latest.floodTier : "unassessed",
          heat_tier: latest ? latest.heatTier : "unassessed",
          storm_tier: latest ? latest.stormTier : "unassessed",
          drought_tier: latest ? latest.droughtTier : "unassessed",
          confidence_level: latest ? latest.confidenceLevel : "none",
        },
      };
    });

    return jsonResponse({ type: "FeatureCollection", features });
  } catch (err) {
    return handleRouteError(err);
  }
}
