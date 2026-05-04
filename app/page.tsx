"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion";
import { Sparkles, Layers, Globe, ArrowRight, Check, Copy, ExternalLink, RefreshCw, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { GeneratorFormData, SiteTone, SiteType, GeneratedSite } from "@/types";

// ─── Constants ────────────────────────────────────────────────────────────────

const TONES: { value: SiteTone; label: string; desc: string }[] = [
  { value: "minimal", label: "Minimal", desc: "Clean & spacious" },
  { value: "bold", label: "Bold", desc: "High-energy" },
  { value: "luxury", label: "Luxury", desc: "Sophisticated" },
  { value: "playful", label: "Playful", desc: "Warm & witty" },
];

const SITE_TYPES: { value: SiteType; label: string; icon: string }[] = [
  { value: "personal", label: "Personal / Portfolio", icon: "👤" },
  { value: "business", label: "Business", icon: "🏢" },
  { value: "saas", label: "SaaS Product", icon: "⚡" },
];

const PAGE_OPTIONS = ["hero", "about", "features", "pricing", "testimonials", "contact", "cta", "work"];

const EASE = [0.25, 0.46, 0.45, 0.94] as [number, number, number, number];

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepDot({ active, done, n }: { active: boolean; done: boolean; n: number }) {
  return (
    <motion.div
      animate={{ scale: active ? 1.15 : 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono border transition-colors",
        done
          ? "bg-indigo-600 border-indigo-600 text-white"
          : active
          ? "bg-zinc-900 border-indigo-500 text-indigo-400"
          : "bg-zinc-950 border-zinc-800 text-zinc-600"
      )}
    >
      {done ? <Check className="w-3.5 h-3.5" /> : n}
    </motion.div>
  );
}

// ─── 3D tilt card ─────────────────────────────────────────────────────────────

function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-4, 4]), { stiffness: 300, damping: 30 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("relative", className)}
    >
      {children}
    </motion.div>
  );
}

// ─── Animated grid background ─────────────────────────────────────────────────

function GridBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: [
            "linear-gradient(rgba(99,102,241,0.5) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(99,102,241,0.5) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "80px 80px",
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.08)_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(0,0,0,0.8)_0%,transparent_70%)]" />
    </div>
  );
}

// ─── Floating orb ─────────────────────────────────────────────────────────────

function FloatingOrb({ delay = 0, className }: { delay?: number; className?: string }) {
  return (
    <motion.div
      animate={{ y: [0, -20, 0], opacity: [0.4, 0.7, 0.4] }}
      transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}
      className={cn("pointer-events-none absolute rounded-full blur-3xl", className)}
    />
  );
}

// ─── Result card ──────────────────────────────────────────────────────────────

function ResultCard({
  site,
  previewUrl,
  onReset,
}: {
  site: GeneratedSite;
  previewUrl?: string;
  onReset: () => void;
}) {
  const [copied, setCopied] = useState(false);

  function copyUrl() {
    if (previewUrl) {
      navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="w-full max-w-2xl mx-auto"
    >
      <TiltCard className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-xl p-8 glow-indigo">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-0.5">Generated</p>
            <h3 className="text-white font-semibold">{site.title}</h3>
          </div>
        </div>

        <p className="text-zinc-400 text-sm leading-relaxed mb-6">{site.description}</p>

        <div className="mb-6">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">Color palette</p>
          <div className="flex gap-2">
            {Object.entries(site.colorPalette).map(([key, hex]) => (
              <div key={key} className="flex flex-col items-center gap-1.5">
                <div
                  className="w-10 h-10 rounded-lg border border-zinc-700 shadow-lg"
                  style={{ backgroundColor: hex }}
                />
                <span className="text-[10px] font-mono text-zinc-500">{hex}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">
            Sections ({site.sections.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {site.sections.map((s) => (
              <span
                key={s.id}
                className="px-3 py-1 rounded-full border border-zinc-700 bg-zinc-800 text-xs text-zinc-300 font-mono"
              >
                {s.type}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-8 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-2">Typography</p>
          <p className="text-zinc-300 text-sm">
            <span className="text-zinc-500">Heading: </span>{site.typography.headingFont}
            <span className="mx-2 text-zinc-700">·</span>
            <span className="text-zinc-500">Body: </span>{site.typography.bodyFont}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {previewUrl ? (
            <>
              <Button variant="glow" size="lg" className="flex-1 gap-2" asChild>
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                  Open Preview
                </a>
              </Button>
              <Button variant="outline" size="icon" onClick={copyUrl} title="Copy URL">
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </Button>
            </>
          ) : (
            <div className="flex-1 px-4 py-2 rounded-md bg-zinc-800/50 border border-zinc-700 text-sm text-zinc-500 italic">
              Set FRAMER_API_KEY + FRAMER_PROJECT_ID to push to Framer
            </div>
          )}
          <Button variant="ghost" size="icon" onClick={onReset} title="Start over">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </TiltCard>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

type Phase = "form" | "generating" | "pushing" | "done" | "error";

const STEP_LABELS = ["Brand", "Style", "Pages", "Generate"];

export default function GeneratorPage() {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("form");
  const [error, setError] = useState<string | null>(null);
  const [generatedSite, setGeneratedSite] = useState<GeneratedSite | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>();

  const [form, setForm] = useState<GeneratorFormData>({
    clientName: "",
    businessType: "",
    tagline: "",
    primaryColor: "#6366F1",
    accentColor: "#a78bfa",
    tone: "minimal",
    siteType: "business",
    pages: ["hero", "features", "contact"],
  });

  function update<K extends keyof GeneratorFormData>(key: K, value: GeneratorFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function togglePage(page: string) {
    setForm((prev) => ({
      ...prev,
      pages: prev.pages.includes(page)
        ? prev.pages.filter((p) => p !== page)
        : [...prev.pages, page],
    }));
  }

  const canAdvance = useCallback(() => {
    if (step === 0) return form.clientName.trim() && form.businessType.trim();
    if (step === 2) return form.pages.length > 0;
    return true;
  }, [step, form]);

  async function handleGenerate() {
    setPhase("generating");
    setError(null);

    try {
      const genRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const genJson = await genRes.json() as { data?: GeneratedSite; error?: string };

      if (!genRes.ok || genJson.error) {
        throw new Error(genJson.error ?? "Generation failed");
      }

      const site = genJson.data!;
      setGeneratedSite(site);

      setPhase("pushing");
      try {
        const framerRes = await fetch("/api/framer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ site }),
        });
        const framerJson = await framerRes.json() as { data?: { previewUrl: string }; error?: string };
        if (framerRes.ok && framerJson.data?.previewUrl) {
          setPreviewUrl(framerJson.data.previewUrl);
        }
      } catch {
        // Framer push is best-effort
      }

      setPhase("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPhase("error");
    }
  }

  function reset() {
    setPhase("form");
    setStep(0);
    setGeneratedSite(null);
    setPreviewUrl(undefined);
    setError(null);
  }

  const isProcessing = phase === "generating" || phase === "pushing";

  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-white overflow-hidden">
      <GridBackground />

      <FloatingOrb className="w-96 h-96 bg-indigo-600/20 -top-48 -left-48" delay={0} />
      <FloatingOrb className="w-64 h-64 bg-violet-600/15 top-1/3 -right-32" delay={2} />
      <FloatingOrb className="w-80 h-80 bg-indigo-800/10 bottom-0 left-1/4" delay={4} />

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-mono uppercase tracking-widest mb-6">
            <Sparkles className="w-3 h-3" />
            AI Website Generator
          </div>

          <h1 className="text-5xl font-bold tracking-tight mb-4 leading-none">
            <span className="text-gradient">Generate stunning</span>
            <br />
            <span className="text-gradient-indigo">Framer sites</span>
            <br />
            <span className="text-gradient">with AI</span>
          </h1>

          <p className="text-zinc-400 text-lg max-w-md mx-auto leading-relaxed">
            Brand inputs → AI-generated copy → pushed to Framer → live preview. In under 60 seconds.
          </p>
        </motion.div>

        {/* Step indicators */}
        {phase === "form" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-2 mb-12"
          >
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <StepDot active={step === i} done={step > i} n={i + 1} />
                  <span className={cn(
                    "text-[10px] font-mono uppercase tracking-wider",
                    step === i ? "text-indigo-400" : step > i ? "text-zinc-400" : "text-zinc-700"
                  )}>
                    {label}
                  </span>
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div className={cn(
                    "w-12 h-px mb-5 transition-colors",
                    step > i ? "bg-indigo-600" : "bg-zinc-800"
                  )} />
                )}
              </div>
            ))}
          </motion.div>
        )}

        {/* Steps / Processing / Result */}
        <AnimatePresence mode="wait">
          {/* Step 0 — Brand */}
          {phase === "form" && step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <TiltCard className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-xl p-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Layers className="w-4 h-4 text-indigo-400" />
                  </div>
                  <h2 className="text-lg font-semibold">Brand details</h2>
                </div>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Client / Brand name</Label>
                    <Input
                      id="clientName"
                      placeholder="e.g. Meridian Studio"
                      value={form.clientName}
                      onChange={(e) => update("clientName", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessType">Business type / industry</Label>
                    <Input
                      id="businessType"
                      placeholder="e.g. Creative agency, SaaS analytics tool"
                      value={form.businessType}
                      onChange={(e) => update("businessType", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tagline">Tagline (optional)</Label>
                    <Input
                      id="tagline"
                      placeholder="e.g. Design that moves people"
                      value={form.tagline}
                      onChange={(e) => update("tagline", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Site type</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {SITE_TYPES.map(({ value, label, icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => update("siteType", value)}
                          className={cn(
                            "flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-mono transition-all",
                            form.siteType === value
                              ? "border-indigo-500 bg-indigo-600/15 text-white"
                              : "border-zinc-800 bg-zinc-950/50 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                          )}
                        >
                          <span className="text-xl">{icon}</span>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          )}

          {/* Step 1 — Style */}
          {phase === "form" && step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <TiltCard className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-xl p-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                  </div>
                  <h2 className="text-lg font-semibold">Tone & colors</h2>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label>Tone</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {TONES.map(({ value, label, desc }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => update("tone", value)}
                          className={cn(
                            "flex flex-col items-start gap-0.5 p-4 rounded-xl border text-left transition-all",
                            form.tone === value
                              ? "border-indigo-500 bg-indigo-600/15"
                              : "border-zinc-800 bg-zinc-950/50 hover:border-zinc-600"
                          )}
                        >
                          <span className={cn("text-sm font-medium", form.tone === value ? "text-white" : "text-zinc-300")}>
                            {label}
                          </span>
                          <span className="text-xs text-zinc-500">{desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="primaryColor">Primary color</Label>
                      <div className="flex items-center gap-2 h-10 rounded-md border border-zinc-700 bg-zinc-900 px-3">
                        <input
                          id="primaryColor"
                          type="color"
                          value={form.primaryColor}
                          onChange={(e) => update("primaryColor", e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer"
                        />
                        <span className="text-sm font-mono text-zinc-300">{form.primaryColor}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="accentColor">Accent color</Label>
                      <div className="flex items-center gap-2 h-10 rounded-md border border-zinc-700 bg-zinc-900 px-3">
                        <input
                          id="accentColor"
                          type="color"
                          value={form.accentColor}
                          onChange={(e) => update("accentColor", e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer"
                        />
                        <span className="text-sm font-mono text-zinc-300">{form.accentColor}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60">
                    <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">Preview</p>
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full" style={{ background: form.primaryColor }} />
                      <div
                        className="flex-1 h-2 rounded-full"
                        style={{ background: `linear-gradient(90deg, ${form.primaryColor}, ${form.accentColor})` }}
                      />
                      <div className="w-5 h-5 rounded-full" style={{ background: form.accentColor }} />
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          )}

          {/* Step 2 — Pages */}
          {phase === "form" && step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <TiltCard className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-xl p-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-indigo-400" />
                  </div>
                  <h2 className="text-lg font-semibold">Page sections</h2>
                </div>
                <div className="space-y-4">
                  <p className="text-sm text-zinc-400">Select the sections to generate. AI writes copy for each.</p>
                  <div className="grid grid-cols-2 gap-2">
                    {PAGE_OPTIONS.map((page) => {
                      const active = form.pages.includes(page);
                      return (
                        <motion.button
                          key={page}
                          type="button"
                          onClick={() => togglePage(page)}
                          whileTap={{ scale: 0.97 }}
                          className={cn(
                            "flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-mono transition-all",
                            active
                              ? "border-indigo-500 bg-indigo-600/15 text-white"
                              : "border-zinc-800 bg-zinc-950/50 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                          )}
                        >
                          <span className="capitalize">{page}</span>
                          {active && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                        </motion.button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-zinc-600">
                    {form.pages.length} section{form.pages.length !== 1 ? "s" : ""} selected
                  </p>
                </div>
              </TiltCard>
            </motion.div>
          )}

          {/* Step 3 — Review */}
          {phase === "form" && step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <TiltCard className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-xl p-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                  </div>
                  <h2 className="text-lg font-semibold">Review & generate</h2>
                </div>
                <div className="space-y-4 mb-8">
                  {([
                    ["Client", form.clientName],
                    ["Industry", form.businessType],
                    ["Type", form.siteType],
                    ["Tone", form.tone],
                    ["Tagline", form.tagline || "—"],
                    ["Colors", `${form.primaryColor} · ${form.accentColor}`],
                    ["Sections", form.pages.join(", ")],
                  ] as [string, string][]).map(([k, v]) => (
                    <div key={k} className="flex items-start gap-4">
                      <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 w-20 shrink-0 mt-0.5">{k}</span>
                      <span className="text-sm text-zinc-200 font-medium">{v}</span>
                    </div>
                  ))}
                </div>
                <Button
                  variant="glow"
                  size="lg"
                  className="w-full gap-3 text-base"
                  onClick={handleGenerate}
                >
                  <Sparkles className="w-5 h-5" />
                  Generate website
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </TiltCard>
            </motion.div>
          )}

          {/* Processing */}
          {isProcessing && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="flex flex-col items-center gap-8 py-16"
            >
              <div className="relative w-24 h-24">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-t-2 border-indigo-500"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-2 rounded-full border-t-2 border-violet-500/60"
                />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-4 rounded-full border-t-2 border-indigo-400/40"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                </div>
              </div>
              <div className="text-center">
                <motion.h3
                  key={phase}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-white text-xl font-semibold mb-2"
                >
                  {phase === "generating" ? "Generating your site…" : "Pushing to Framer…"}
                </motion.h3>
                <p className="text-zinc-500 text-sm">
                  {phase === "generating"
                    ? "Claude is writing copy and designing your page structure"
                    : "Sending content to your Framer project"}
                </p>
              </div>
              <div className="flex gap-2">
                {(["generating", "pushing"] as const).map((p, i) => (
                  <div
                    key={p}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors",
                      phase === p
                        ? "border-indigo-500/60 bg-indigo-600/15 text-indigo-300"
                        : phase === "pushing" && i === 0
                        ? "border-zinc-700 bg-zinc-800/50 text-zinc-400"
                        : "border-zinc-800 text-zinc-700"
                    )}
                  >
                    {phase === "pushing" && i === 0 && <Check className="w-3 h-3 text-green-400" />}
                    {phase === p && (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="w-2.5 h-2.5 rounded-full border-t border-indigo-400"
                      />
                    )}
                    {p === "generating" ? "AI copy" : "Framer push"}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Done */}
          {phase === "done" && generatedSite && (
            <ResultCard
              key="done"
              site={generatedSite}
              previewUrl={previewUrl}
              onReset={reset}
            />
          )}

          {/* Error */}
          {phase === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="rounded-2xl border border-red-900/50 bg-red-950/30 p-8 text-center"
            >
              <p className="text-red-400 text-sm font-mono mb-2">Error</p>
              <p className="text-zinc-300 mb-6">{error}</p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={reset} className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Start over
                </Button>
                <Button onClick={() => { setPhase("form"); setStep(3); }} className="gap-2">
                  Try again
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav buttons */}
        {phase === "form" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-between mt-6"
          >
            <Button
              variant="ghost"
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 0}
              className="gap-2"
            >
              <ChevronDown className="w-4 h-4 rotate-90" />
              Back
            </Button>
            {step < 3 && (
              <Button
                variant="default"
                onClick={() => setStep((s) => s + 1)}
                disabled={!canAdvance()}
                className="gap-2"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-xs text-zinc-700 mt-16 font-mono"
        >
          Powered by Claude Sonnet · Framer Server API · Next.js 14
        </motion.p>
      </div>
    </div>
  );
}
