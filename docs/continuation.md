# Continuation

## Confirmed direction

Explore Codex as the execution harness for an incident workbench. The primary question is what it provides and what the application must implement to reliably obtain useful outcomes. Upfront-context versus tool-discovery comparison is optional later work, not the experiment's defining requirement.

User approved an independent repository, private initially, with Next.js + TypeScript and a local Fastify backend. The HashZen website is out of scope. No model or spending limit is approved yet.

## Implemented

Local workbench shell, backend health, live connection readout, app-server stdio initialization/account check, disconnect, bounded in-memory events, origin/host checks, strict typing and CI configuration. Linear, Sentry, source changes, approvals for execution/publication and replay are not implemented.

## Verification

- `npm run check`: formatting, linting, types and all 7 backend/protocol tests passed.
- Production frontend/backend build passed.
- Real Codex CLI `0.147.0`: `initialize` / `initialized` / `account/read` passed outside the restricted tool sandbox. No model turn was requested. Authentication type was ChatGPT; no account identity was exposed.
- Browser verification through the Next.js proxy: backend online, real connection events streamed, connected readout, and clean disconnect all observed. The narrow viewport layout was visually inspected.
- Runtime dependency audit: zero vulnerabilities. Full audit: 7 moderate advisories in the development-only ESLint/typescript-eslint dependency chain (minimatch GHSA-g3hv-75wg-m249). A non-breaking audit fix did not resolve them. ESLint 9.39.5 is retained for peer compatibility with Next.js's lint plugins; it is deprecated upstream. TypeScript is pinned to 6.0.3 because the current lint tooling rejects TypeScript 7. Revisit the lint toolchain as upstream compatibility fixes arrive; do not force incompatible dependency upgrades.
- Restricted tool execution cannot start app-server or bind local HTTP listeners on this machine. Local runtime verification succeeded with the authorized sandbox escalation.
- Initial [GitHub Actions run](https://github.com/HashZenAI/codex-incident-workbench/actions/runs/43686634150) passed on a clean Linux checkout, including `npm ci`, all checks and the production build. The follow-up workflow pins Ubuntu 24.04 and current official action release tags to remove deprecated runtime warnings. Consult Actions for the latest commit's result.

## Design alignment

The frontend now follows the user-supplied HashZen design references. Implemented tokens/styles override the generic Vercel-inspired reference. Local CSS snapshots and the independently installed Figtree/Geist/Geist Mono packages remove any website runtime/build dependency. See [design conventions](design-conventions.md) for inherited decisions, implemented application conventions and unimplemented form/table/dialog proposals.

Design alignment verification (2026-11-15): `npm run check` and the production build passed. Browser inspection confirmed black canvas, Geist body, Figtree headings at weight 450, Geist Mono labels, and inherited 2px keyboard focus with a 5px offset. Skip navigation reached the workbench and its connection control. Desktop (1440px), intermediate (835px) and mobile (390px) layouts were inspected; desktop/mobile checks found no horizontal document overflow and mobile action height was 48px. Reduced-motion CSS retains transition suppression and additionally disables animations. No runtime reduced-motion emulation or interactive light-theme test was performed; the supplied light-theme token override is retained without a theme toggle. No model turns were requested during this design change.

## Latest interface revision

The user requested a simpler, less verbose interface. Replaced the card layout with a flat, centered page: one heading/action, status, activity and collapsed connection details. Removed the permanent sidebar, milestone cards, marketing copy, integration placeholders and footer. Event descriptions are available through native disclosure rows. HashZen tokens, fonts, keyboard focus and reduced-motion rules remain intact. Backend behavior is unchanged.

Verification: compact default and expanded connection metadata inspected; a genuine connect/disconnect produced four activity rows; keyboard expansion exposed an event description; inherited 2px/5px focus observed. Desktop 1440px and mobile 390px had no horizontal overflow; mobile action height remains 48px. No model turn was requested. Existing checks and the production build passed. Reused the developer's existing preview on port 3000; it was not stopped.

## Website link (2026-11-30)

The README introduction links to [HashZen](https://www.hashzen.in/), the canonical website. The GitHub organization and repository About panels also point to that URL. Reviewed the Markdown backlink and confirmed the repository homepage setting. Application checks were not rerun for this documentation-only update.

## Next milestone

Choose model and per-run budget. Add an explicit disposable workspace and runtime policy. Start one genuine thread/turn, stream actual item/command events, support interruption and developer continuation, and handle approval requests with deny-path verification. Preserve privacy and separate application interpretations from raw observed events. Only then connect the demo service, Sentry and Linear.
