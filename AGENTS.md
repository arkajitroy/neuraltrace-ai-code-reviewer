# Agent Instructions

NeuralTrace AI Code Reviewer is a Next.js 16 (App Router, `reactCompiler`, `typedRoutes`, `cacheComponents`) app using Prisma 7 (PostgreSQL), Better Auth, Inngest, Pinecone, and the Vercel AI SDK (`@ai-sdk/google`).

## Conventions & gotchas

- **Package manager**: Use `pnpm` (`pnpm@12.23.0`). Run `pnpm typecheck` and `pnpm lint` to verify changes.
- **Feature layout**: Domain features live in `src/_module/<feature>/` (`ai`, `auth`, `dashboard`, `repository`, `reviews`, `settings`). External service integrations live in `src/integrations/` (`ai`, `better-auth`, `inngest`, `pinecone-db`, `tanstack-query`).
- **Generated code**: Prisma 7 outputs its client to `src/generated/prisma` (ignored by ESLint). Run `pnpm db:generate` after editing `prisma/schema.prisma`, and import from `@/generated/prisma`.
- **Styling**: Global styles live in `src/styles/globals.css` (configured in `components.json`).
- **Environment**: Keep `env.d.ts` and `.env.example` in sync when adding env vars. Browser code (e.g. `src/lib/auth-client.ts`) reads `NEXT_PUBLIC_*` vars only.

## Subagents

Delegate focused tasks to keep the main context sharp. Launch independent subagents in parallel; wait for results before integrating.

| Subagent | When to use | Scope / rules |
| --- | --- | --- |
| **Explorer** (`research`) | Broad codebase surveys, tracing webhook/Inngest/RAG flows, or reading docs across many files | Read-only. Return file paths, line numbers, and concrete findings — no edits. |
| **Implementer** (`self`) | Implementing an isolated ticket or feature slice under `src/_module/<feature>/` | Write minimal code matching existing patterns; verify with `pnpm typecheck` and `pnpm lint`. |
| **Reviewer** (`self`) | Running `/code-review` (Standards + Spec) against a diff or branch before merging | Read-only. Report bugs, spec drift, security issues, and convention violations with exact lines. |
| **Browser QA** (`browser`) | Verifying UI flows, auth redirects, or dashboard states against a running `localhost:3000` server | Drive the UI directly; report visual or console errors. |

## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root, created lazily as needed). See `docs/agents/domain.md`.
