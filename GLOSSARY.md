# NeuralTrace AI Code Reviewer

Automated, context-aware pull request review platform for GitHub repositories.

## Language

**User**:
A developer authenticated via GitHub who owns connected repositories and reads generated **Reviews**.
_Avoid_: Account, member, customer

**Repository**:
A GitHub codebase that a **User** has connected to NeuralTrace for indexing and automated **Reviews**.
_Avoid_: Project, workspace, integration

**Connection**:
The active link between a **Repository** and NeuralTrace that authorizes webhook delivery and codebase **Indexing**. Disconnecting removes the link and its associated **Reviews**.
_Avoid_: Sync, binding, attachment

**Indexing**:
The background process that ingests a connected **Repository**'s source files into semantic chunks for **Retrieval Context**.
_Avoid_: Crawling, scanning, syncing

**Retrieval Context**:
The relevant codebase excerpts fetched during a **Review** to ground feedback in the repository's existing conventions and architecture.
_Avoid_: Memory, prompt context, embeddings

**Pull Request**:
A GitHub change proposal on a connected **Repository** that triggers an automated **Review** when opened or synchronized.
_Avoid_: Merge request, patch, diff

**Review**:
An AI-generated analysis produced for a single **Pull Request**, recorded with a lifecycle status (`pending`, `completed`, `failed`).
_Avoid_: Comment, feedback, report, analysis

**Contribution Activity**:
A **User**'s GitHub commit and pull request history over the past 12 months, summarized as a heatmap, streak metrics, and monthly breakdown.
_Avoid_: Stats, analytics, telemetry
