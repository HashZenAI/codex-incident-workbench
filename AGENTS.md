# Working instructions

HashZen is an independent applied AI research lab building agentic applications. Challenge assumptions directly; avoid empty praise. Distinguish documented capabilities, observations, hypotheses and measured results.

This repository is only the Codex Incident Workbench experiment. Never modify the separate HashZen website repository as part of its work. Keep implementation, future demo fixtures, evaluations, traces and documentation together here. Do not introduce a shared experiments monorepo.

Use the existing Codex app-server harness. Do not implement a custom agent loop or introduce LangChain/LangGraph, multi-agent orchestration, databases or distributed infrastructure without a demonstrated need.

Current scope: local single-user foundation and protocol connection check. No model turns, generated-code execution, or external writes are enabled. Before enabling them, establish model/budget, disposable target workspace, explicit runtime configuration, filesystem/network controls and backend-enforced action approval. A worktree is not a security sandbox. Keep credentials away from the future target workspace. External writes require explicit approval, bound to the reviewed action and code revision.

Keep private logs and credentials out of Git. Do not expose private model reasoning, personal account information or raw runtime output in the UI or public exports. Label illustrative data and test doubles. Never present protocol tests as live agent evaluations.

Use strict TypeScript and one root dependency manifest. Keep documentation concise. Run `npm run check` and `npm run build` for relevant changes. Update `docs/continuation.md` with actual observations and next tasks. Do not fabricate working integrations, CI results, or experimental findings.

For frontend work, follow `docs/design-conventions.md`. Implemented HashZen tokens, styles and font roles take precedence over generic Vercel-inspired references. Keep all assets/dependencies local to this repository; never introduce a runtime dependency on the website. Preserve monochrome colors, spacing tokens, keyboard focus and reduced-motion behavior. Document application-specific conventions as new proposals, especially for forms, tables and navigation; the supplied reference is not a complete application component system.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
