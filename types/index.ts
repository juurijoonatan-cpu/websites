export type SiteTone = "minimal" | "bold" | "luxury" | "playful";
export type SiteType = "personal" | "business" | "saas";

export interface GeneratorFormData {
  clientName: string;
  businessType: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  tone: SiteTone;
  siteType: SiteType;
  pages: string[];
}

export interface GeneratedSection {
  id: string;
  type: "hero" | "features" | "about" | "pricing" | "contact" | "cta" | "testimonials";
  heading: string;
  subheading?: string;
  body?: string;
  cta?: { label: string; href: string };
  items?: Array<{ title: string; description: string; icon?: string }>;
}

export interface GeneratedSite {
  title: string;
  description: string;
  sections: GeneratedSection[];
  colorPalette: {
    primary: string;
    accent: string;
    background: string;
    text: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
}

export interface FramerNode {
  id?: string;
  name: string;
  type: "frame" | "text" | "component";
  children?: FramerNode[];
  props?: Record<string, unknown>;
}

export interface FramerPushPayload {
  projectId: string;
  nodes: FramerNode[];
  variables?: Record<string, string | number | boolean>;
}

export interface GenerateApiResponse {
  data?: GeneratedSite;
  error?: string;
}

export interface FramerApiResponse {
  data?: { previewUrl: string; projectUrl: string };
  error?: string;
}
