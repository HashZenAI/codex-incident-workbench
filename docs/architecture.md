# Architecture and decisions

## Purpose

Validate how Codex's existing harness manages engineering work inside a domain-specific application, and identify the integrations, controls and evidence needed around it. The eventual scenario begins with a customer bug report and ends with a reviewed, validated patch and an approved PR. A demo checkout service will provide a controlled first task.

## Foundation

Browser → Next.js `/api/*` proxy → local Fastify → Codex app-server over stdio.

Both HTTP processes bind to loopback. Fastify checks Host, Origin and cross-site browser request headers. The browser cannot supply a process command, filesystem path, model or arbitrary RPC method. SSE sends bounded, complete status snapshots; browser reconnection does not initiate another Codex process. Slow subscribers are closed.

The backend owns its child process, request/response correlation, timeouts and cleanup. Codex retains responsibility for the future agent execution loop; the adapter is transport code, not another harness. The application never attaches to this Codex desktop chat or reuses its thread.

The only current app-server calls are `initialize`, `initialized`, and `account/read` with refresh disabled. Unknown server requests receive an unsupported-method response. Credentials, account email, raw tool output and stderr are not streamed. The backend emits its own connection milestone records; these are clearly connection activity, not raw Codex execution events.

## Decisions

- One package and lockfile. Next.js + React frontend; Fastify backend; Node 24; TypeScript. Tailwind is available; shadcn components are deferred until needed.
- Frontend design inherits the supplied HashZen tokens, global styles and font roles through local copies and independently installed font packages. Application conventions and unimplemented form/table proposals are distinguished in [design conventions](design-conventions.md).
- Separate backend lifecycle, rather than hosting Codex in a serverless request.
- Stdio initially. Generate/check protocol types from the exact selected Codex CLI when expanding the API.
- No database or durable trace format for the connection-only foundation.
- No model invocation or billing during automatic verification.
- Dedicated experiment repository: `HashZenAI/codex-incident-workbench`, private initially. No website changes or deployment.

## Required before execution

Choose a model and budget. Materialize only the demo target into a disposable workspace. Set explicit effective sandbox, approvals, environment and integration configuration instead of inheriting personal capabilities. Verify allowed writes and blocked paths/commands with meaningful checks. Never give a generated-code worker publication credentials. Backend-approved writes must reference the reviewed revision, be idempotent and invalidate approval if code changes.

The model's explanation is evidence to inspect, not an independent correctness oracle. Tests outside the agent-editable target must verify the original expected behavior. A green CI result is not proof of a deployed incident resolution.

## Official references

- [Codex app-server](https://developers.openai.com/codex/app-server)
- [Fastify](https://fastify.dev/docs/latest/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Sentry MCP](https://mcp.sentry.dev/)
- [Linear MCP](https://linear.app/docs/mcp)
- [GitHub MCP](https://github.com/github/github-mcp-server)
