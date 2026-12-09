import { jsonResponse } from "@/lib/server/security";

export async function GET() {
  return jsonResponse({ status: "ok", service: "kivora-api", version: "0.1.0" });
}
