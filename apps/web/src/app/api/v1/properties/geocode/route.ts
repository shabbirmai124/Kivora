import { geocodePlace } from "@/lib/server/ingestion";
import {
  ApiRouteError,
  enforceRateLimit,
  getCurrentContext,
  handleRouteError,
  jsonResponse,
} from "@/lib/server/security";

export async function GET(req: Request) {
  try {
    enforceRateLimit("geocode_search", req, 30);
    getCurrentContext(req);
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim();
    if (q.length < 2 || q.length > 200) {
      throw new ApiRouteError(422, "Search query must be between 2 and 200 characters.");
    }
    try {
      const results = await geocodePlace(q);
      return jsonResponse(results);
    } catch (err) {
      throw new ApiRouteError(
        502,
        `Geocoding service temporarily unavailable: ${err instanceof Error ? err.name : "Error"}`
      );
    }
  } catch (err) {
    return handleRouteError(err);
  }
}
