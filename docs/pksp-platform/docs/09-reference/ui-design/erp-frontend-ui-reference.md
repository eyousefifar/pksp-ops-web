# ERP Frontend UI Design Reference

- **Status**: implementation reference
- **Snapshot date**: 2026-06-02
- **Purpose**: guide the first PKSP Persian ERP frontend design system before building screens

## Selected Direction

Use a quiet enterprise dashboard style:

- light, neutral base
- restrained brand color
- dense but readable tables
- strong sidebar/topbar navigation
- clear filters and action panels
- consistent 4px sizing grid
- cards only for repeated summaries or framed tools
- Persian RTL layout from the first component

The implementation will use Next.js, React, Tailwind, TypeScript, Radix-style primitives where useful, and lucide icons. The visual direction is inspired by dashboard/admin Figma systems, not copied from any single template.

## References Reviewed

| Source | Link | Useful signals |
|--------|------|----------------|
| Figma dashboard templates | https://www.figma.com/templates/dashboard-designs/ | Figma positions dashboard kits as collections of widgets, statistics, styles, charts, admin templates, analytics dashboards, CRM dashboards, finance/logistics dashboards, and reusable components. Useful for high-level page patterns. |
| Ant Design Dashboard Template for Figma | https://www.antforfigma.com/templates/dashboard-template | Enterprise/admin reference with 82 pages, 67 dashboard components, table/chart/tab/form/modal/navigation patterns, light/dark themes, variables, Tokens Studio, and a 4px grid foundation. Useful for ERP density and consistency. |
| Dribbble ERP dashboard search | https://dribbble.com/search/erp%20dashboard | Visual inspiration for simple ERP dashboard layouts. Use only as mood/reference; do not copy artwork or screenshots. |
| TailAdmin Figma dashboard UI kits article | https://tailadmin.com/blog/figma-dashboard-ui-kits | Confirms modern Tailwind-style admin dashboard kits focus on scalable systems, reusable UI elements, templates, and developer-friendly dashboards. Useful as a Tailwind-compatible direction check. |

## 2026-06-02 Refresh Notes

- Figma's dashboard template catalog includes admin dashboard templates, CRM dashboards, logistics/finance dashboards, responsive mobile dashboard layouts, reusable widgets, statistics, styles, and symbols.
- Ant Design's Figma dashboard template is the strongest enterprise-density reference: admin/SaaS screens, sortable tables, filter panels, chart containers, form/modal/navigation patterns, variables, and a globally adjustable 4px spacing foundation.
- TailAdmin remains the closest Tailwind-compatible reference: Tailwind, React, Next.js, Figma source files, 500+ dashboard elements, reusable tables/forms/cards/charts, responsive layouts, and multiple dashboard shells.
- The PKSP implementation should borrow principles, not screens: stable tokens, compact records, restrained navigation, reusable filter/action panels, and Persian RTL ergonomics.

## Design Decisions For PKSP

| Area | Decision |
|------|----------|
| Density | ERP-first compact density, with comfortable spacing for forms. |
| Grid | 4px grid. Component heights use 32, 36, 40, 44, 52, 56. |
| Radius | 6px default, 8px maximum for cards/dialogs. |
| Color | Neutral gray base, emerald/teal PKSP accent, semantic red/yellow/green/blue. Avoid one-note purple, beige, dark slate, or decorative gradients. |
| Typography | Persian-readable font first. Use Vazirmatn unless PKSP provides a brand font. |
| Navigation | Right-side RTL sidebar plus topbar for search, notifications, and user state. |
| Tables | Sticky header, compact rows, visible owner/status/deadline/action columns, empty/error/loading states. |
| Forms | Labels above fields, visible required markers, inline Persian errors, stable 40px controls. |
| Actions | Final workflow actions use text labels; utility actions can be icon-only with Persian tooltip. |
| Charts | Secondary to records. Every metric must drill down to source records. |

## First Component Set

Build before screens:

1. tokens and global CSS
2. Persian RTL app shell frame
3. button and icon button
4. badge and status badge
5. input, textarea, select, checkbox
6. table primitives
7. empty, loading, error, permission states
8. timeline
9. notification item
10. date and amount display

## Do Not Copy

- Do not copy proprietary Figma screens or Dribbble artwork.
- Do not build a marketing-style dashboard with oversized hero cards.
- Do not use decorative gradients, blobs, or bokeh backgrounds.
- Do not ship charts that cannot drill to records.
- Do not optimize for screenshots over real ERP data density.
