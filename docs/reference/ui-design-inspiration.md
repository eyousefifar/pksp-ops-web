# UI Design Inspiration Reference

Date: 2026-06-05

This note captures the external UI references used for the PKSP operations frontend direction. The product remains a Persian RTL ERP work surface, so these references are inspiration only; implementation must stay token-driven, dense, accessible, and domain-specific.

## Sources Read

- Dribbble ERP dashboard search: https://dribbble.com/search/erp-dashboard
  - Useful signal: ERP dashboard examples repeatedly use sidebar navigation, compact operational summaries, data tables, charts, filters, and restrained card sections.
- Untitled UI Figma kit: https://www.untitledui.com/figma
  - Useful signal: mature system design with Auto Layout, variables, accessibility-oriented variants, dashboard examples, tables, filters, file uploaders, empty states, and application navigation.
- Untitled UI dashboards/components: https://www.untitledui.com/components/dashboards
  - Useful signal: pre-built dashboard layouts, KPI cards, recent activity feeds, and responsive grid patterns.
- Tailwind UI Application UI: https://tailwindcss.com/plus/ui-blocks/application-ui
  - Useful signal: practical app patterns for application shells, tables, forms, select menus, textareas, checkboxes, side navigation, breadcrumbs, badges, buttons, cards, and detail screens.
- Figma dashboard templates/search: https://www.figma.com/templates/dashboard/
  - Useful signal: community and official dashboard templates for layout structure, data density, and RTL adaptation ideas.

## PKSP Design Direction

- Use quiet enterprise density rather than marketing-style hero layouts.
- Keep 4px/8px token discipline: compact controls, stable table rows, predictable spacing, and small radii.
- Prefer full-width operational sections and tables; avoid decorative nested cards.
- Keep Persian RTL labels direct and short.
- Keep workflow panels locked in fixture mode when ERPNext permission is unavailable.
- Use Lucide icons only for action recognition; do not replace clear Persian labels on operational commands.
- Prioritize scanning, comparison, and repeated use over visual novelty.
