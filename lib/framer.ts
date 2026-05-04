/**
 * Framer Server API client wrapper.
 *
 * Framer's Server API lets you programmatically read and write content to a
 * Framer project (text, images, CMS collections, component props).
 * Docs: https://www.framer.com/developers/server-api/
 *
 * Rate limit: ~10 req/min per project. All mutating calls use withRetry.
 */

import { withRetry } from "@/lib/utils";
import type { GeneratedSite, FramerNode, FramerPushPayload } from "@/types";

const FRAMER_API_BASE = "https://api.framer.com/store/v1";

interface FramerApiError {
  message: string;
  code?: string;
  status: number;
}

interface FramerCollection {
  id: string;
  name: string;
  fields: Array<{ name: string; type: string }>;
}

interface FramerCollectionItem {
  id?: string;
  slug?: string;
  [key: string]: unknown;
}

interface FramerPublishResponse {
  url: string;
  previewUrl?: string;
}

async function framerFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const apiKey = process.env.FRAMER_API_KEY;
  if (!apiKey) throw new Error("FRAMER_API_KEY is not set");

  const res = await fetch(`${FRAMER_API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    let message = `Framer API error ${res.status}`;
    try {
      const body = await res.json();
      message = (body as { message?: string }).message ?? message;
    } catch {
      // ignore parse error
    }
    const err: FramerApiError = { message, status: res.status };
    throw err;
  }

  return res.json() as Promise<T>;
}

// ─── Collections ──────────────────────────────────────────────────────────────

export async function listCollections(
  projectId: string
): Promise<FramerCollection[]> {
  return framerFetch<FramerCollection[]>(`/projects/${projectId}/collections`);
}

export async function createCollectionItem(
  projectId: string,
  collectionId: string,
  item: FramerCollectionItem
): Promise<FramerCollectionItem> {
  return withRetry(() =>
    framerFetch<FramerCollectionItem>(
      `/projects/${projectId}/collections/${collectionId}/items`,
      { method: "POST", body: JSON.stringify(item) }
    )
  );
}

export async function updateCollectionItem(
  projectId: string,
  collectionId: string,
  itemId: string,
  item: Partial<FramerCollectionItem>
): Promise<FramerCollectionItem> {
  return withRetry(() =>
    framerFetch<FramerCollectionItem>(
      `/projects/${projectId}/collections/${collectionId}/items/${itemId}`,
      { method: "PATCH", body: JSON.stringify(item) }
    )
  );
}

// ─── Site variables / tokens ───────────────────────────────────────────────

export async function setSiteVariables(
  projectId: string,
  variables: Record<string, string | number | boolean>
): Promise<void> {
  await withRetry(() =>
    framerFetch(`/projects/${projectId}/variables`, {
      method: "PATCH",
      body: JSON.stringify({ variables }),
    })
  );
}

// ─── Publish ──────────────────────────────────────────────────────────────────

export async function publishProject(
  projectId: string
): Promise<FramerPublishResponse> {
  return withRetry(() =>
    framerFetch<FramerPublishResponse>(`/projects/${projectId}/publish`, {
      method: "POST",
    })
  );
}

// ─── High-level: push generated site content ──────────────────────────────────

/**
 * Maps a GeneratedSite into Framer CMS items + site variables and pushes them.
 * Returns the published preview URL.
 */
export async function pushGeneratedSite(
  projectId: string,
  site: GeneratedSite
): Promise<{ previewUrl: string; projectUrl: string }> {
  // 1. Push brand tokens as site variables
  await setSiteVariables(projectId, {
    colorPrimary: site.colorPalette.primary,
    colorAccent: site.colorPalette.accent,
    colorBackground: site.colorPalette.background,
    colorText: site.colorPalette.text,
    fontHeading: site.typography.headingFont,
    fontBody: site.typography.bodyFont,
    siteTitle: site.title,
    siteDescription: site.description,
  });

  // 2. Discover CMS collections (expect "sections" or "pages" collection)
  const collections = await listCollections(projectId);
  const sectionsCollection = collections.find(
    (c) => c.name.toLowerCase() === "sections" || c.name.toLowerCase() === "pages"
  );

  // 3. Push each section as a CMS item if collection exists
  if (sectionsCollection) {
    for (const section of site.sections) {
      const item: FramerCollectionItem = {
        slug: section.id,
        name: section.heading,
        sectionType: section.type,
        heading: section.heading,
        subheading: section.subheading ?? "",
        body: section.body ?? "",
        ctaLabel: section.cta?.label ?? "",
        ctaHref: section.cta?.href ?? "",
        items: section.items ? JSON.stringify(section.items) : "[]",
      };

      await createCollectionItem(projectId, sectionsCollection.id, item);
    }
  }

  // 4. Publish and return URLs
  const published = await publishProject(projectId);

  return {
    previewUrl: published.previewUrl ?? published.url,
    projectUrl: `https://framer.com/projects/${projectId}`,
  };
}

// ─── Node builder helpers (for canvas-based injection) ────────────────────────

export function buildTextNode(name: string, text: string): FramerNode {
  return {
    name,
    type: "text",
    props: { text, fontSize: 16, color: "#FFFFFF" },
  };
}

export function buildFrameNode(
  name: string,
  children: FramerNode[]
): FramerNode {
  return {
    name,
    type: "frame",
    children,
    props: { width: "100%", height: "auto", padding: 64 },
  };
}

export function siteToFramerPayload(
  projectId: string,
  site: GeneratedSite
): FramerPushPayload {
  const nodes: FramerNode[] = site.sections.map((section) => {
    const children: FramerNode[] = [
      buildTextNode("heading", section.heading),
    ];
    if (section.subheading) {
      children.push(buildTextNode("subheading", section.subheading));
    }
    if (section.body) {
      children.push(buildTextNode("body", section.body));
    }
    return buildFrameNode(section.id, children);
  });

  return {
    projectId,
    nodes,
    variables: {
      primaryColor: site.colorPalette.primary,
      accentColor: site.colorPalette.accent,
    },
  };
}
