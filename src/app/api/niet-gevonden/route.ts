import type { NextRequest } from "next/server";
import { notFoundResponse } from "@/lib/not-found-response";

/** Unknown addresses with a dot (/oude-pagina.html) skip the proxy; next.config.ts sends them here for the 404 page. */
export function GET(request: NextRequest) {
  return notFoundResponse(request.nextUrl.origin, request.nextUrl.searchParams.get("lang") === "en" ? "en" : "nl");
}
