# Codex Incident Workbench

An independent [HashZen](https://www.hashzen.in/) experiment exploring how the existing Codex harness can power a developer-controlled bug investigation workflow, and what application support it needs.

## Current milestone

The foundation includes a Next.js interface, a local Fastify backend, live connection activity over SSE, and a stdio app-server adapter. **Connect to Codex** performs initialization and reads account status. It does not create a thread, start a model turn, run generated code, or write to external services.

Incident investigation, sandboxed repair, Linear, Sentry, PR publication, durable traces and public replay are future milestones. The interface shows their actual unconnected state. Protocol tests use a clearly labeled test double; they are not experiment results.

## Local setup

Requires Node.js 24, npm, and a locally installed Codex CLI. The development machine has Codex CLI `0.147.0`; compatibility with other versions has not been established.

```sh
nvm use
npm ci
# Optional: copy .env.example to .env.local and adjust defaults.
npm run dev
```

Open <http://127.0.0.1:3000>. Fastify listens only on `127.0.0.1:4310`. Next.js forwards `/api/*` to it. Use `CODEX_BIN` in `.env.local` if Codex is not on your PATH. Sign in separately with `codex login` if needed. A missing login is shown separately from a successful protocol connection.

The worker currently inherits local Codex configuration for this connection-only check. **Do not add model turns until explicit execution, environment and integration policies are implemented.** No model or spending limit has been selected.

If Codex fails to start, verify `codex --version`, `codex login status`, and `codex app-server --help` in a normal local terminal. Restricted execution environments may prevent Codex from initializing its local state or processes. Raw stderr is deliberately not sent to the browser.

## Checks and production build

```sh
npm run check
npm run build
npm start
```

`check` covers formatting, linting, strict types, protocol framing, timeout/cancellation handling and local access restrictions. CI needs no Codex installation or credentials. `npm start` serves the compiled frontend and backend locally; this is not a hosted deployment configuration.

TypeScript is pinned to the version supported by the lint tooling. There are currently 7 moderate development-only dependency audit findings; the runtime dependency audit is clear. See [continuation notes](docs/continuation.md) for the affected tooling and compatibility limitations.

## Stop and reset

Disconnect closes the owned Codex child process. Stop the dev processes with Ctrl+C. Activity is held in memory (at most 100 events) and clears when the backend restarts. No experiment traces are persisted yet. `.local/` is reserved and ignored for future private artifacts; `.env.local` is ignored. Run `npm run format` to format source changes.

## Project map

- `src/app`, `src/components`: interface.
- `src/shared`: browser/backend readout contract.
- `server/app.ts`: local HTTP endpoints and SSE.
- `server/codex`: connection adapter, runtime lifecycle and protocol tests.
- `docs/architecture.md`: boundaries and decisions.
- `docs/design-conventions.md`: inherited HashZen design decisions and new application conventions/proposals.
- `docs/continuation.md`: progress, verification and next work.

The website and publishing repository, `HashZenAI/hashzen`, is outside this experiment. This repository has one root package manifest and lockfile, with no package workspaces.
