# Ecme admin in the website

The Next.js website hosts Ecme under `/admin`. Visiting `/admin` opens the ecommerce dashboard after the Gym4Me admin session is verified. For the database, SMS, and backend origin settings, see the [auth setup](auth-api.md).

- `/admin/auth/*` includes the Gym4Me sign-in, password setup, and recovery pages. Ecme auth demos remain available inside the protected admin area.
- `/admin/dashboards/*` contains the ecommerce, projects, marketing, and analytics dashboards.
- `/admin/concepts/*` contains the feature demos, including customers, inventory, orders, projects, calendar, files, mail, chat, and settings.
- `/admin/ui-components/*`, `/admin/guide/*`, and `/admin/pages/*` include component demos, guides, and sample pages.

The Next.js admin route owns session checks and navigation. The client shell reuses Ecme's lazy React Router route definitions within the admin area so existing links, route parameters, and layouts work. Feature routes, screens, and API services live together under `apps/frontend/src/ecme/features`. Shared Ecme layouts, navigation, localization, and mock adapters live in the surrounding `ecme` folder. Import primitives from `@repo/ui/kit` and styles from `@repo/ui/kit/styles.css`.

Ecme's feature data uses the template's in-browser mock adapters. Gym4Me authentication uses the NestJS backend. Template data changes reset after a full reload, and the original demo sign-in and OAuth forms cannot establish a Gym4Me session.
