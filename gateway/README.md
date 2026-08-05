# API Gateway layer

A small local Express server (`server.cjs`) fronting the Data & Knowledge
layer with auth, rate limiting, and request logging — the pattern a real
API Management/Kong/AWS API Gateway layer provides in an enterprise stack,
scoped to what's honestly operable from a laptop with no hosting budget.

## Run it

```bash
npm run gateway
# Auth: header 'x-api-key: <GATEWAY_API_KEY>' (default 'dev-only-local-key' if unset)
```

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | none | Liveness check |
| GET | `/api/stats` | ✓ | Summary counts (stories, test cases, pass rate, defects) |
| GET | `/api/stories` | ✓ | All stories + latest coverage snapshot |
| GET | `/api/stories/:storyId` | ✓ | Test cases + run history for one story |
| GET | `/api/defects?all=1` | ✓ | Open defects (or all, including duplicate-comments, with `?all=1`) |
| GET | `/api/decisions?limit=50` | ✓ | Recent agent decisions (governance log) |
| POST | `/webhook/trigger` | ✓ | Queue a pipeline-run request — see limitation below |

## The one thing this gateway can't do

`POST /webhook/trigger` authenticates the caller, validates the story ID, and
inserts a row into `trigger_requests` — that's a real, working queue. What it
**cannot** do is actually start a pipeline run. Executing the 8-agent
pipeline requires a Claude Code session, and there is no supported way today
to spin one up programmatically from a plain Node process (see
`docs/architecture.md`'s "How execution actually gets started today" section
— the same limitation, just given a real front door here instead of no door
at all). A queued request needs a human to open Claude Code and say "process
the next queued story."

This is stated here deliberately rather than glossed over — a gateway that
silently drops the hard part isn't a complete gateway, and pretending
otherwise is exactly the kind of gap this project tries not to hide.

## Config

- `GATEWAY_PORT` — defaults to `4400`.
- `GATEWAY_API_KEY` — defaults to `dev-only-local-key` if unset. Set a real
  value before exposing this beyond `localhost`.
