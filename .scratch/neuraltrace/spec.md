# NeuralTrace AI Code Reviewer — Project Spec

> Living reference spec for ongoing development, `/to-tickets` decomposition, and `/implement` runs. Domain vocabulary lives in [`GLOSSARY.md`](../../GLOSSARY.md); architectural trade-offs live in [`docs/adr/`](../../docs/adr/).

## 1. Purpose & Product Truth

NeuralTrace connects to a developer's GitHub repositories, indexes their codebase for Retrieval-Augmented Generation (RAG), and automatically produces context-aware code reviews on Pull Requests via Google Gemini.

## 2. Tech Stack & Runtime Configuration

- **Framework**: Next.js 16 (App Router, `reactCompiler: true`, `typedRoutes: true`, `cacheComponents: true`)
- **Language / Package Manager**: TypeScript 5.9 (strict), `pnpm@12.23.0` (single lockfile: `pnpm-lock.yaml`)
- **UI**: React 19, Tailwind CSS v4 (`src/styles/globals.css`, `src/styles/theme.css`), shadcn/ui (`components.json`), Lucide icons, Recharts, `react-activity-calendar`
- **Database**: PostgreSQL via Prisma 7 (client generated to `src/generated/prisma`, imported via `@/generated/prisma`)
- **Auth**: Better Auth with GitHub OAuth (`scope: ["repo"]`), Prisma adapter, cookie sessions (`src/lib/auth.ts`, `src/lib/auth-client.ts`)
- **Background Jobs**: Inngest (`src/integrations/inngest/`, `/api/inngest`)
- **Vector Store / RAG**: Pinecone (`src/integrations/pinecone-db/client.ts`, `src/_module/ai/lib/rag.ts`)
- **AI**: Vercel AI SDK (`ai`) + `@ai-sdk/google` (`GOOGLE_GENERATIVE_AI_API_KEY`)
- **Client Data Fetching**: TanStack React Query (`src/integrations/tanstack-query/config.ts`)
- **CI**: GitHub Actions (`.github/workflows/ci.yml`) running `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`

### Environment Variables

See `.env.example` and `env.d.ts`:
- `APP_BASE_URL`, `NEXT_PUBLIC_APP_BASE_URL` (browser client uses `NEXT_PUBLIC_*` only)
- `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- `DATABASE_URL`
- `INNGEST_SIGNING_KEY`, `INNGEST_EVENT_KEY`, `INNGEST_DEV` (optional)
- `PINECONE_INDEX_NAME`, `PINECONE_DB_API_KEY`
- `GOOGLE_GENERATIVE_AI_API_KEY`, `OPEN_ROUTER_API_KEY`

## 3. Repository Structure

```text
src/
├── app/
│   ├── (auth)/                   # Sign-in / authentication pages
│   ├── (protected)/              # Authenticated AppLayout routes
│   │   ├── dashboard/page.tsx
│   │   ├── repositories/page.tsx
│   │   ├── reviews/page.tsx
│   │   └── settings/page.tsx
│   └── api/
│       ├── auth/[...all]/route.ts
│       ├── inngest/route.ts
│       └── webhooks/github/route.ts
├── _module/
│   ├── ai/                       # RAG helper, review prompts, AI server actions
│   ├── auth/                     # Auth UI components & session guard
│   ├── dashboard/                # Shell (sidebar, header), overview, pages, skeletons
│   ├── repository/               # GitHub Octokit helpers, webhooks, hooks, actions
│   ├── reviews/                  # Review queries & server actions
│   └── settings/                 # Profile form, connected repos list, actions
├── components/
│   ├── custom/                   # BrandLogo, PageHeader, ThemeToggle
│   ├── layouts/                  # AppLayout
│   ├── ai-elements/              # Reusable AI UI primitives
│   └── ui/                       # shadcn/ui components
├── integrations/                 # Third-party SDK clients (ai, better-auth, inngest, pinecone-db, tanstack-query)
├── lib/                          # db.ts, auth.ts, auth-client.ts, sessions.ts, utils.ts
├── styles/                       # globals.css, theme.css
└── generated/prisma/             # Generated Prisma 7 client (ESLint-ignored)
```

## 4. Data Model (`prisma/schema.prisma`)

- `User` (`user`): GitHub-authenticated user (`id`, `name`, `email`, `emailVerified`, `image`, timestamps). Relations: `Session[]`, `Account[]`, `Repository[]`.
- `Session` (`session`): Better Auth sessions (`token` unique).
- `Account` (`account`): OAuth provider tokens (`providerId`, `accessToken`, `refreshToken`, `scope`).
- `Verification` (`verification`): Better Auth verification records.
- `Repository` (`repository`): Connected GitHub repo (`githubId` BigInt unique, `name`, `owner`, `fullName`, `url`, `userId`). Cascade-deletes `Review[]`.
- `Review` (`review`): Generated PR review (`repositoryId`, `pullRequestNumber`, `pullRequestTitle`, `pullRequestUrl`, `status`: `"pending" | "completed" | "failed"`, `review` markdown text).
- `Test`: Leftover placeholder model (candidate for removal).

## 5. Core User Flows

1. **Authentication**: User signs in via GitHub OAuth (`/sign-in` → `/api/auth/[...all]`). `src/proxy.ts` / `getAppSession()` guards protected routes.
2. **Dashboard (`/dashboard`)**: Displays KPI strip (Repositories, Commits, Pull Requests, AI Reviews), 12-month Contribution Activity heatmap + streak metrics, Recent Repositories list, and 6-month Activity Overview bar chart.
3. **Repositories (`/repositories`)**: Infinite-scrolls GitHub repositories, supports search + filter (`All`, `Connected`, `Not connected`), and connects a repository (creates DB row, registers GitHub webhook, triggers background Indexing).
4. **Code Reviews (`/reviews`)**: Lists generated Reviews with stripped plain-text excerpts, semantic status pills (`Completed`, `Pending`, `Failed`), GitHub PR links, and Full Analysis route (`/dashboard/reviews/[id]`).
5. **Settings (`/settings`)**: Profile details update (`name`, `email`) and Connected Repositories management (individual disconnect or Disconnect All with confirmation dialogs).

## 6. Design System

- **Mode**: Operate (scanability, restraint, consistency, fixed rem scale, `tabular-nums` for metrics).
- **Palette**: Cool slate neutrals + restrained Emerald/Teal accent (`--ring`, `--chart-1`, heatmap ramp) in both light and dark modes (`src/styles/theme.css`).
- **Sidebar**: Distinct `--sidebar*` tokens for both light and dark mode. Collapsible icon sidebar with theme-aware `<BrandLogo variant="full" | "mark" />` using `public/brand/` SVGs (`neuraltrace-full-dark.svg` on light, `neuraltrace-full-light.svg` on dark, `neuraltrace-logo.svg` when collapsed).
- **Typography**: `Inter` (`--font-sans`), `Merriweather` (`--font-serif`), `JetBrains_Mono` (`--font-mono`) loaded in `src/app/layout.tsx`.
- **Feedback States**: Skeleton loaders instead of content spinners, explicit error fallbacks with recovery guidance, and actionable empty states.

## 7. Known Gaps & Backlog

Items discovered during repo audit — good candidates for `/to-tickets`:

1. **Mocked dashboard metrics**: `getDashboardStatistics()` and `getMonthlyActivity()` in `src/_module/dashboard/server/actions.ts` still use `DEFAULT_REPOSITORY_COUNT` (30), `DEFAULT_REVIEW_COUNT` (45), and randomized monthly review counts instead of live Prisma queries.
2. **Review detail route mismatch**: `review-page-content.tsx` links to `/dashboard/reviews/${review.id}`, which does not have a corresponding `src/app/(protected)/` page yet.
3. **Test suite & formatter**: No Vitest/Playwright test runner or Prettier/Biome config installed yet.
4. **Unused dependencies**: `react-hook-form`, `@hookform/resolvers`, and redundant direct dep `@better-auth/prisma-adapter` in `package.json`.
5. **Pre-existing lint errors outside `dashboard`/`settings`**: `@typescript-eslint/no-explicit-any` and React hooks warnings/errors in `src/_module/auth`, `src/components/ai-elements`, `src/components/ui/carousel.tsx`, and `src/hooks/use-mobile.ts`.
6. **Prisma cleanup**: Remove placeholder `model Test` from `prisma/schema.prisma`.
7. **Unused legacy component**: `src/_module/dashboard/components/dashboard-sidebar/team-switcher.tsx` is no longer rendered after switching to `<BrandLogo />`.
