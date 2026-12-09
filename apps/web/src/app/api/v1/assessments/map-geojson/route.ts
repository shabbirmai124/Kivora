import { getCurrentContext, handleRouteError, jsonResponse } from "@/lib/server/security";
import { getLatestAssessmentForProperty, getStore } from "@/lib/server/store";

export async function GET(req: Request) {
  try {
    const ctx = getCurrentContext(req);
    const store = getStore();
    const props = store.properties.filter((p) => p.organization_id === ctx.organization.id);

    const features = props.map((prop) => {
      const latest = getLatestAssessmentForProperty(store, prop.id);
      return {
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [prop.longitude, prop.latitude],
        },
        properties: {
          property_id: prop.id,
          name: prop.name,
          building_type: prop.building_type,
          city: prop.city,
          country: prop.country,
          overall_score: latest ? latest.overall_score : null,
          overall_tier: latest ? latest.overall_tier : "unassessed",
          flood_tier: latest ? latest.flood_tier : "unassessed",
          heat_tier: latest ? latest.heat_tier : "unassessed",
          storm_tier: latest ? latest.storm_tier : "unassessed",
          drought_tier: latest ? latest.drought_tier : "unassessed",
          confidence_level: latest ? latest.confidence_level : "none",
        },
      };
    });

    return jsonResponse({ type: "FeatureCollection", features });
  } catch (err) {
    return handleRouteError(err);
  }
}
