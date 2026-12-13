# ADR 0001 · Integrate Ecme as the Gym4Me admin

**Status** · Accepted

Gym4Me needs a separate admin workspace with an independent development port and the existing Ecme screens.

`apps/admin` runs on Next.js and participates in the root npm and Turbo tasks. A client-only catch-all renders Ecme's React Router tree, preserving its routes, lazy views, and client-side authentication demos. The admin serves on port 5082.

`packages/ui` owns the Ecme primitives and their styles alongside the existing shared exports. Admin navigation, layouts, mocks, and feature wrappers stay in the app.

`packages/i18n` owns the Persian catalog and next-intl request configuration. The admin layout sets `lang="fa"` and RTL direction. URLs are unprefixed, and the locale is fixed in request configuration.

next-themes owns the persisted dark/light choice, with dark as the initial preference. The default brand tokens use `#20FA6F`. Ecme's existing demo services remain available for template features.
