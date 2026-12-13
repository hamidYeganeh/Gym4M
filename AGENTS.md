<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Gym4Me architecture

- Give each function one responsibility. Keep rendering, validation, payload mapping, HTTP transport, caching and persistence in their respective layers. Reuse shared logic and keep framework entry points thin.
- Organize the website by portal under `apps/frontend/src/modules/admin` and `modules/business`. Shared workflows belong under `features/<feature>`, including `features/auth`. Follow the form and UI rules in `apps/frontend/AGENTS.md`.
- Use the shared `packages/api/src/<domain>` workspace for every first-party API domain. Use `<domain>.endpoints.ts` for REST paths, `<domain>.dto.ts` for wire types, `<domain>.keys.ts` for query keys, `<domain>.client.ts` for React-independent HTTP calls and `<domain>.hooks.ts` for TanStack React Query hooks and invalidation. Include filters and identifiers in query keys. Use clients directly on the server.
- Keep backend modules vertical by domain. Separate role controllers such as `admin.controller.ts` and `business.controller.ts`. Put DTOs in `dto/` and each service in its own file under `service/`. Use versioned, domain-based REST paths under `/api/v1`. Enforce JWT session scope and current roles in backend guards for protected operations.
