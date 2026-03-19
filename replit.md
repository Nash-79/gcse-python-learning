# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: DuckDB (`@duckdb/node-api`) — local file-based, no PostgreSQL
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS 4 + shadcn/ui + Framer Motion
- **Python execution**: Skulpt (browser-side) via CDN
- **AI Integration**: OpenRouter (user-configured API key, stored in DuckDB)

## PyLearn Application

**PyLearn** is a GCSE Python Learning Platform for UK school students aged 14-16.

### Features
- 15 full GCSE Python topic lessons with YouTube video embeds
- Interactive code examples with "Try It" run buttons (Skulpt in-browser Python)
- Quiz system with Easy/Medium/Hard difficulty levels, hint toggles, and confetti
- Full-screen Python Playground with quick challenges
- AI-powered features (OpenRouter): quiz generation, learning assistant chat, code review
- Admin Settings page for configuring AI API key + model
- Anonymous session-based progress tracking via DuckDB backend
- Dark-mode-first design with neon blue/purple glow effects

### Key Pages
- `/` — Dashboard with hero, progress stats, course curriculum grid
- `/topic/:slug` — Lesson (video + runnable code examples), Practice (CodeRunner + solution), Quiz (difficulty-filtered)
- `/playground` — Full-width Python sandbox with challenges sidebar
- `/settings` — AI configuration (OpenRouter API key, model selector, test connection)

### Session System
- `pylearn_session` httpOnly cookie (1-year max-age, randomUUID)
- All progress/quiz rows include `session_id`
- Cookie `secure` flag gated by `NODE_ENV === "production"`

### Database Tables (DuckDB)
- `topics` — slug, title, category, order_index
- `topic_progress` — session_id, topic_slug, time_spent, quiz scores, completion
- `quiz_results` — session_id, topic_slug, score history
- `ai_settings` — api_key, model, base_url (single row)

### Quiz Completion
- 60% score marks topic as completed
- 80% score triggers confetti celebration

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express API server (DuckDB backend)
│   │   └── src/routes/      # health, topics, progress, quiz, ai
│   └── pylearn/             # React + Vite frontend
│       └── src/
│           ├── pages/       # Home, TopicPage, Playground, Settings
│           ├── components/  # code/, quiz/, ai/, layout/, ui/
│           ├── data/        # topicContent.ts (15 topics)
│           └── lib/         # theme, useAiSettings
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle schema (legacy, not used by API)
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── tsconfig.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly`

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with DuckDB backend. Routes: health, topics (with seed), progress, quiz, ai.

- Entry: `src/index.ts` — reads `PORT`, initialises schema + seeds, starts Express
- App setup: `src/app.ts` — CORS, cookie-parser, session middleware, routes at `/api`
- Database: `src/db/index.ts` — DuckDB via `@duckdb/node-api`, raw SQL queries
- AI routes: `src/routes/ai.ts` — settings CRUD, chat (SSE streaming), quiz generation, test connection

### `artifacts/pylearn` (`@workspace/pylearn`)

React + Vite frontend. Dark-mode-first with Tailwind CSS 4.

- Key components: RunnableCode, QuizComponent, AiHelper, CodeRunner
- Data: `src/data/topicContent.ts` — all 15 topic definitions with quizzes
- AI hook: `src/lib/useAiSettings.ts` — checks if AI is configured

### `lib/api-spec`, `lib/api-zod`, `lib/api-client-react`

OpenAPI spec, generated Zod schemas, and React Query hooks. Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `scripts` (`@workspace/scripts`)

Utility scripts. Run via `pnpm --filter @workspace/scripts run <script>`.
