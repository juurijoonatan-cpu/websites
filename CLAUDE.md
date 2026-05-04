# CLAUDE.md — Website Generator

## Project
AI-powered client website generator. Takes brand inputs → Claude generates copy/structure → pushes to Framer via Server API → returns preview link.

## Stack
- Next.js 14 App Router, TypeScript (strict)
- Tailwind CSS — dark theme (`bg-[#0A0A0A]` base, `#111` cards)
- Framer Motion — all transitions use `ease: [0.25, 0.46, 0.45, 0.94]`
- shadcn/ui primitives via Radix UI

## Code conventions
- All components are Client Components when they use hooks or motion; otherwise Server Components
- No `any` types — use `unknown` and narrow
- API routes return `{ data, error }` shape consistently
- Tailwind only — no CSS modules, no inline styles except dynamic values
- `cn()` from `@/lib/utils` for conditional classes

## Design system
- Font: `font-mono` for labels/caps, `font-sans` for body
- Accent: `#6366F1` (indigo-500)
- Muted text: `text-zinc-400`
- Borders: `border-zinc-800`
- Card backgrounds: `bg-zinc-900`
- Inputs: `bg-zinc-900 border-zinc-700 focus:border-indigo-500`
- All interactive elements must have focus-visible rings

## Framer API
- Client wrapper is at `@/lib/framer.ts`
- Always validate response shape before returning to client
- Rate limit: 10 req/min — include retry with backoff

## AI generation
- Prompt templates live in `@/lib/prompts.ts`
- Always include `max_tokens: 4096` and `temperature: 0.7`
- Use `claude-sonnet-4-6` model
- Stream responses where possible

## Env vars
- `ANTHROPIC_API_KEY` — Claude API
- `FRAMER_API_KEY` — Framer Server API key (from project settings)
- `FRAMER_PROJECT_ID` — target Framer project ID
