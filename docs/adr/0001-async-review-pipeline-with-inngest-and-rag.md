# Async review pipeline with Inngest and Pinecone RAG

GitHub pull request webhooks must respond quickly without timing out, while full codebase indexing and AI review generation take seconds to minutes. We execute indexing and review generation asynchronously through Inngest functions backed by Pinecone vector retrieval rather than inside the webhook HTTP handler.

## Consequences

- Webhook route handlers (`src/app/api/webhooks/github/route.ts`) only validate events and emit Inngest jobs.
- Review records can exist in `pending` and `failed` states before reaching `completed`, so UI surfaces must handle all three statuses.
- Local development requires running the Inngest dev server (`INNGEST_DEV=1`) alongside Next.js to process events.
