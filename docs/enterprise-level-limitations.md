# Enterprise-Level Limitations

This project works today as a single-user, single-client QA automation station: one Jira board, one local SQLite database, one filesystem, driven by a human opening Claude Code and invoking the pipeline. Taking it to a point where a real external client could run it themselves requires closing the gaps below. Nothing here is a criticism of the current build — it's an intentionally scoped local/demo system — this is the punch list for the next stage.

## 1. Multi-tenancy

Every part of the system currently assumes a single tenant: one Jira `SCRUM` board, one `db/qastation.db` file, one local filesystem for `qa-artifacts/` and generated tests. A real client needs isolated data — either a `tenant_id` column with row-level scoping across every table, or fully separate databases/workspaces per client. This also means supporting requirement sources other than Jira (Azure DevOps, Linear, ServiceNow, or no ticketing system at all) without rewriting the Analysis Agent per client.

## 2. Auth & credentials

There's no user account system today — access is whoever has the machine and the local `.env`. Enterprise use needs real accounts, SSO/OIDC, and role-based access (QA engineer vs. lead vs. a client exec who should only see the dashboard, not trigger runs). Secrets (Jira tokens, Anthropic API keys, target-app credentials) need to move out of a local `.env` file into a proper vault, encrypted per tenant.

## 3. Infrastructure

SQLite is fine for one person; it isn't built for concurrent writers, doesn't have built-in backup/migration tooling, and has no story for multiple clients hitting it at once. This needs Postgres (or equivalent), containerization, a CI/CD pipeline, and separate dev/staging/prod environments — none of which exist yet.

## 4. Triggered execution instead of manual invocation

This is the biggest lever for turning the project from a tool into a service. `gateway/README.md` and `docs/architecture.md` both currently document that there is no supported way to start a pipeline run without a human opening Claude Code and issuing the dispatch sequence — `POST /webhook/trigger` only queues a row in `trigger_requests`; a person still has to notice it and process it manually. A closer look is warranted here: this environment now exposes a `RemoteTrigger` tool capable of creating persistent, cloud-hosted routines on a schedule or webhook, which may close exactly this gap (e.g., a new Jira ticket automatically kicking off the pipeline with no human in the loop). This has not yet been implemented or verified end-to-end — it's flagged here as the most promising next investigation, not a completed capability.

## 5. Reliability at scale

The flakiness already seen against a single public demo site (hover-triggered overlays timing out, some sites blocking headless Chromium — see SCRUM-1's original target) becomes a much bigger problem across many clients' internal, authenticated applications. This needs per-target-app health checks, smarter retry/backoff beyond the current two-attempt healing cap, and support for apps behind auth/VPN rather than just public sites. It also needs a human-approval gate before generated test cases run unsupervised — most real QA orgs won't accept AI-authored tests executing without review — plus generated automation landing as a PR for review instead of direct file writes to disk.

## 6. Observability & governance

`docs/governance-policy.md` is a policy document today, not live enforcement. Enterprise use needs real monitoring and alerting on failed runs and cost spikes, per-client usage/cost metering (every pipeline run spends LLM tokens), and tamper-evident audit logs of every agent decision — the data already exists in `db/qastation.db`'s decision log, but it isn't exposed or protected against tampering yet.

## 7. Product surface & compliance

`docs/dashboard.html` is a static file regenerated on demand, not a live web app behind auth — a client-facing product needs a real portal, onboarding documentation, and a defined SLA/support model. Separately, once clients are handing over application credentials and source access, this moves into SOC2/data-residency territory — for many organizations, this is the actual gate to "enterprise," more than any code change.

---

None of the above blocks a first design-partner client from tolerating the current shape (SQLite, manual triggering) if the core pipeline output is trustworthy. Items 1 (multi-tenancy) and 4 (triggered execution) are the two with the highest leverage for turning this from "a tool I run for myself" into "a service a client runs."
