# React Native / Expo Domain Architecture

## Purpose

Define the preferred client architecture for Expo and React Native applications.

## Current Recommendation

Use Expo, React Native, MobX, and a domain-first structure inspired by `taskyn`.
The architecture should preserve taskyn's clarity while using current Expo
Router, testing, and dependency practices for new projects.

## Why taskyn Matters

`taskyn` proves that a mobile app can stay understandable when each domain owns:

- entities,
- use cases,
- adapters,
- types,
- components,
- screens,
- an index export.

The exact library versions are historical. The layer separation is the masterpiece.

See [taskyn Architecture Study](taskyn-architecture-study.md) for the deeper source analysis.

## Target Layout

```text
src/
  app/                         # Expo Router route files
  domains/
    <domain>/
      entities/
        <name>.entity.ts       # MobX observable state and computed values
      usecases/
        <verb-noun>.ts         # domain workflow orchestration
      adapters/
        network/
        parsers/
        storage/
      types/
      components/
      screens/
      index.ts
  core/
    actions.ts                 # cross-domain side effects and facades
    reactions.ts               # MobX reactions with cleanup
    reset-domains.ts
  ui/
    Button.tsx
    TextField.tsx
    Screen.tsx
  theme/
  api/
  utils/
```

New code should prefer `src/domains/<domain>/...` because Expo Router owns the
top-level `app/` directory. A project may keep an older `app/<domain>/...`
layout only when maintaining an existing taskyn-style codebase.

## Layer Rules

| Layer | Owns | Must Not Own |
| --- | --- | --- |
| Entity | MobX observable state, computed values, setter actions | network calls |
| Use case / core action | workflows, async orchestration, persistence, cross-store coordination | rendering |
| Adapter | API calls, storage calls, parsing payloads | screen decisions |
| Screen | route guards, loading/error presentation, calling actions | deep business rules |
| Component | reusable UI for one domain or shared UI | hidden data fetching |
| UI foundation | cross-domain primitives and tokens | domain-specific workflows |

## Recommended State Pattern

MobX is the default state model:

- entities hold observable state and computed values,
- async side effects live in actions/use cases,
- screens read stores and call actions,
- reactions handle narrow cross-domain effects with explicit cleanup,
- transient form state can stay local unless it must survive navigation.

This combines taskyn's domain separation with Ball's later move away from one
large root store. Prefer small domain-owned entity stores over one global
application store.

## Network Pattern

```text
domains/auth/
  adapters/network/fetch-passwordless-start.ts
  adapters/parsers/parse-passwordless-start.ts
  usecases/passwordless-start.ts
  entities/auth.entity.ts
```

Rules:

- normalize server payloads in parsers,
- keep user-facing error copy in the client,
- treat API messages as developer-oriented unless the backend provides stable codes,
- make auth/CORS/API origins explicit for web/PWA clients.

## UI Foundation

Prefer a token-driven UI foundation:

- semantic colors,
- typography tokens,
- spacing tokens,
- shared focus/pressed/disabled/error states,
- reduced-motion handling,
- reduced-transparency fallback when using glass or blur,
- explicit layout rules for mixed-script or RTL needs.

Shared UI belongs in `src/ui`. Domain components belong in
`src/domains/<domain>/components`.

## Expo And Library Rules

- Let Expo own React Native version compatibility.
- Use `bunx expo install` for Expo-managed packages when available.
- Do not independently upgrade React Native outside the Expo SDK.
- Avoid duplicate `@react-navigation/*` packages when Expo Router already owns navigation.
- Keep web/PWA auth origins aligned with backend CORS and auth URLs.
- Use libraries only when they clearly improve correctness, performance, or
  maintainability for the feature.
- Use Reanimated as the animation foundation for gesture-driven, high-frequency,
  or UI-thread animation work.
- Use Moti when the feature benefits from declarative enter/exit, variant, or
  transition ergonomics on top of Reanimated.
- Use React Native Skia for canvas-heavy visuals, custom drawing, shaders,
  charts, image effects, and other graphics work that should not be built from
  regular views.
- Verify native-library compatibility with the current Expo SDK before adoption.

## Invariants

- Domain business behavior should not live in route files.
- Screens should not parse raw API payloads.
- Shared UI should not know domain state.
- Domain components should receive state and callbacks explicitly.
- Empty states are real states, not navigation failures.
- Loading, error, disabled, and offline states are part of the feature, not polish.

## Source Notes

This page synthesizes:

- `https://github.com/ME-dynamics/taskyn/tree/develop`
- `/Users/erfanyousefifar/Codes/ball-app/ball/docs`
- `/Users/erfanyousefifar/Codes/U-R/ultra-ralph-old/docs/GOTCHAS.md`
- official Expo libraries docs: `https://docs.expo.dev/workflow/using-libraries/`
- official MobX observable state docs: `https://mobx.js.org/observable-state`
- official Reanimated getting-started docs: `https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started`
- official React Native Skia installation docs: `https://shopify.github.io/react-native-skia/docs/getting-started/installation`
- official Moti docs: `https://moti.fyi/`

## Resolved Defaults

- MobX is the default state model for new clients.
- Domain use cases live under the owning domain; `src/core/actions.ts` is only
  for application-level orchestration across domains.
- Expo Router is the default routing model for new Expo apps.
