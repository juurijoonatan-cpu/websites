import { NextRequest, NextResponse } from "next/server";
import { pushGeneratedSite } from "@/lib/framer";
import type { GeneratedSite, FramerApiResponse } from "@/types";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<FramerApiResponse>(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { site, projectId } = body as { site?: GeneratedSite; projectId?: string };

  if (!site || typeof site !== "object") {
    return NextResponse.json<FramerApiResponse>(
      { error: "Missing required field: site" },
      { status: 422 }
    );
  }

  const targetProjectId = projectId ?? process.env.FRAMER_PROJECT_ID;
  if (!targetProjectId) {
    return NextResponse.json<FramerApiResponse>(
      { error: "No Framer project ID provided. Set FRAMER_PROJECT_ID env var or pass projectId in body." },
      { status: 422 }
    );
  }

  if (!process.env.FRAMER_API_KEY) {
    return NextResponse.json<FramerApiResponse>(
      { error: "FRAMER_API_KEY is not configured" },
      { status: 500 }
    );
  }

  try {
    const result = await pushGeneratedSite(targetProjectId, site);
    return NextResponse.json<FramerApiResponse>({ data: result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Framer push failed";
    const status =
      typeof err === "object" && err !== null && "status" in err
        ? (err as { status: number }).status
        : 500;
    return NextResponse.json<FramerApiResponse>({ error: message }, { status });
  }
}
