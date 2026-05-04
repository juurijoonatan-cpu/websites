import type { GeneratorFormData, SiteType, SiteTone, GeneratedSite } from "@/types";

// ─── Tone descriptors ─────────────────────────────────────────────────────────

const TONE_VOICE: Record<SiteTone, string> = {
  minimal: "Clean, spacious, and restrained. Short sentences. White space is intentional. No hyperbole.",
  bold: "High-energy, confident, and direct. Strong verbs. Short punchy phrases. Imperatives encouraged.",
  luxury: "Sophisticated, exclusive, and aspirational. Elevated vocabulary. Sensory language. Never flashy.",
  playful: "Warm, witty, and approachable. Light humor welcome. Contractions always. Conversational.",
};

const TONE_DESIGN: Record<SiteTone, string> = {
  minimal: "typography-forward, lots of negative space, monochromatic palette with a single accent",
  bold: "high contrast, large type, geometric shapes, gradient accents, strong CTAs",
  luxury: "serif headings, gold or deep jewel tones, editorial photography framing, generous spacing",
  playful: "rounded corners, bright colors, illustrated icons, friendly micro-copy, approachable CTAs",
};

// ─── Site type page sets ───────────────────────────────────────────────────────

const DEFAULT_PAGES: Record<SiteType, string[]> = {
  personal: ["hero", "about", "work", "contact"],
  business: ["hero", "features", "about", "testimonials", "contact"],
  saas: ["hero", "features", "pricing", "testimonials", "cta", "contact"],
};

// ─── System prompt ────────────────────────────────────────────────────────────

export const SYSTEM_PROMPT = `You are an expert brand copywriter and UX architect specializing in high-converting websites. You produce structured JSON that drives a visual website builder.

Rules:
- Every heading must be benefit-focused, not feature-focused
- CTAs use action verbs: "Start building", "Get early access", "See the work"
- Never use placeholder text like "Lorem ipsum" or "[Insert X]"
- Feature items always have exactly 3–6 entries
- All copy must feel native to the specified tone — not generic
- Color palette must be derived from the provided brand colors
- Return ONLY valid JSON matching the GeneratedSite schema — no prose, no markdown fences`;

// ─── Per site-type base prompts ───────────────────────────────────────────────

function personalPrompt(data: GeneratorFormData): string {
  return `Build a personal portfolio/brand site for ${data.clientName}.

Context:
- Tagline: "${data.tagline}"
- Tone: ${data.tone} — ${TONE_VOICE[data.tone]}
- Design direction: ${TONE_DESIGN[data.tone]}
- Primary brand color: ${data.primaryColor}
- Accent color: ${data.accentColor}
- Pages requested: ${data.pages.join(", ")}

Generate sections for: ${data.pages.join(", ")}.

Hero must include: a bold first-person headline that references their craft, a subheading expanding on the tagline, and a primary CTA to view work.
About section must feel personal and specific — not a resume.
Work/portfolio section should have 3 feature items representing case studies or projects.`;
}

function businessPrompt(data: GeneratorFormData): string {
  return `Build a business website for "${data.clientName}" — a ${data.businessType} company.

Context:
- Tagline: "${data.tagline}"
- Tone: ${data.tone} — ${TONE_VOICE[data.tone]}
- Design direction: ${TONE_DESIGN[data.tone]}
- Primary brand color: ${data.primaryColor}
- Accent color: ${data.accentColor}
- Pages requested: ${data.pages.join(", ")}

Hero: headline focused on the customer's transformation, not company features. Subheading clarifies the "how". Two CTAs: primary (start/book) and secondary (learn more).
Features: 4–6 specific differentiators — avoid generic phrases like "world-class" or "best-in-class".
Testimonials: write 3 realistic client quotes with names, roles, and companies. Make them specific and credible.
Contact: clear value statement above the form, not just "Get in touch".`;
}

function saasPrompt(data: GeneratorFormData): string {
  return `Build a SaaS product marketing site for "${data.clientName}" — ${data.businessType}.

Context:
- Tagline: "${data.tagline}"
- Tone: ${data.tone} — ${TONE_VOICE[data.tone]}
- Design direction: ${TONE_DESIGN[data.tone]}
- Primary brand color: ${data.primaryColor}
- Accent color: ${data.accentColor}
- Pages requested: ${data.pages.join(", ")}

Hero: product-led headline (what it does, for whom, outcome). Badge/label optional (e.g. "Now in public beta"). Primary CTA: free trial or demo. Secondary: see how it works.
Features: 5 capabilities with technical but accessible descriptions. Each has an icon name (from lucide-react icon set).
Pricing: 3 tiers — Free/Starter, Pro, Enterprise. Include feature lists per tier (4–6 items). Monthly/annual pricing placeholder values welcome.
CTA section: urgency-based closing section above footer. Different copy from hero.
Testimonials: 3 customer quotes from realistic SaaS buyer personas (founders, ops leads, engineers).`;
}

// ─── Schema description injected into each prompt ─────────────────────────────

export const SCHEMA_INSTRUCTION = `
Return JSON matching this exact TypeScript interface:

{
  title: string,
  description: string,  // 150-char meta description
  sections: Array<{
    id: string,           // kebab-case identifier
    type: "hero" | "features" | "about" | "pricing" | "contact" | "cta" | "testimonials",
    heading: string,
    subheading?: string,
    body?: string,
    cta?: { label: string, href: string },
    items?: Array<{ title: string, description: string, icon?: string }>
  }>,
  colorPalette: {
    primary: string,    // hex
    accent: string,     // hex
    background: string, // hex
    text: string        // hex
  },
  typography: {
    headingFont: string,  // Google Fonts name
    bodyFont: string      // Google Fonts name
  }
}`;

// ─── Public builder ───────────────────────────────────────────────────────────

export function buildPrompt(data: GeneratorFormData): {
  system: string;
  user: string;
} {
  const pages = data.pages.length > 0
    ? data.pages
    : DEFAULT_PAGES[data.siteType];

  const enriched = { ...data, pages };

  const siteSpecific =
    data.siteType === "personal"
      ? personalPrompt(enriched)
      : data.siteType === "saas"
      ? saasPrompt(enriched)
      : businessPrompt(enriched);

  return {
    system: SYSTEM_PROMPT,
    user: `${siteSpecific}\n\n${SCHEMA_INSTRUCTION}`,
  };
}

// ─── Parse + validate AI response ────────────────────────────────────────────

export function parseGeneratedSite(raw: string): GeneratedSite {
  // Strip any accidental markdown code fences
  const cleaned = raw.replace(/^```(?:json)?\n?/m, "").replace(/\n?```$/m, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`AI response is not valid JSON: ${cleaned.slice(0, 200)}`);
  }

  const site = parsed as Record<string, unknown>;

  if (
    typeof site.title !== "string" ||
    !Array.isArray(site.sections) ||
    typeof site.colorPalette !== "object"
  ) {
    throw new Error("AI response missing required fields (title, sections, colorPalette)");
  }

  return parsed as GeneratedSite;
}
