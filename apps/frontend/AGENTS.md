<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Website structure

- Keep Next.js routes in `src/app`. Route files handle parameters, server access checks, redirects and composition. Put portal-specific screens, components and hooks under `src/modules/admin` or `src/modules/business` by domain.
- Put shared workflows in `src/features/<feature>`. Keep dependencies flowing from routes to modules and features. Shared features must work without importing either portal module. Keep reusable, domain-independent hooks in `src/hooks`.
- Compose each auth screen from focused forms and shared fields. Give each form its own validation and submission contract. Avoid a universal form driven by screen flags. Keep multi-step state, resend timers and request coordination in dedicated hooks.
- Use Ecme layouts and shared UI components. Build lists with TanStack React Table through the Ecme DataTable where suitable. Use Persian copy and validation, RTL layout, next-themes with dark as the default and the primary color token for `#20FA6F`.
- Use the domain clients and React Query hooks in `@repo/api`. Keep URLs, request DTOs, query keys and invalidation in that package. Keep navigation, field errors and display formatting in the website.

## Forms and hooks

Use React Hook Form with the Zod resolver. Place each first-party form in its own folder. Use `FormName.tsx` for the
component, `FormName.schema.ts` for Zod validation, `FormName.types.ts` for
form and payload types, and `FormName.mappers.ts` for API payload adapters.
Infer field types from the schema when possible. Keep localized validation
messages in the schema and exclude presentation-only fields from API payloads.

Keep form rendering in components. Move reusable stateful behavior such as
countdowns into hooks, and use feature hooks to coordinate multi-step forms.
