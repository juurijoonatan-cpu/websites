import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildPrompt, parseGeneratedSite } from "@/lib/prompts";
import type { GeneratorFormData, GenerateApiResponse } from "@/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<GenerateApiResponse>(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const data = body as GeneratorFormData;

  if (!data.clientName || !data.businessType || !data.tone || !data.siteType) {
    return NextResponse.json<GenerateApiResponse>(
      { error: "Missing required fields: clientName, businessType, tone, siteType" },
      { status: 422 }
    );
  }

  const { system, user } = buildPrompt(data);

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      temperature: 0.7,
      system,
      messages: [{ role: "user", content: user }],
    });

    const rawText = message.content
      .filter((block) => block.type === "text")
      .map((block) => (block as { type: "text"; text: string }).text)
      .join("");

    const site = parseGeneratedSite(rawText);

    return NextResponse.json<GenerateApiResponse>({ data: site });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json<GenerateApiResponse>(
      { error: message },
      { status: 500 }
    );
  }
}
