---
name: react-native-expo-domain
description: Use when designing, implementing, or reviewing an Expo or React Native app with taskyn-style domain folders, entity state, use cases, adapters, types, components, screens, and a shared UI foundation.
---

# React Native Expo Domain

## Default Shape

Use domain folders:

```text
src/domains/<domain>/
  entities/
  usecases/
  adapters/
  types/
  components/
  screens/
```

Expo Router owns top-level `app/` in new apps. Keep route files thin and put
feature code under `src/domains`.

## Rules

- Entities hold MobX observable state and computed values.
- Use cases/actions own workflows and async side effects.
- Adapters own API, storage, parser, and platform calls.
- Screens read state and call actions; they do not parse raw API payloads.
- Shared UI primitives live in `src/ui`; domain UI lives in the domain.
- Use tokens for colors, spacing, typography, focus, errors, and disabled states.
- Keep loading, error, empty, offline, and permission states explicit.
- Let Expo own React Native compatibility.
- Use Reanimated as the animation foundation when animation needs UI-thread performance.
- Use Moti for declarative transitions when it improves ergonomics.
- Use React Native Skia for canvas-heavy graphics, shaders, charts, and custom drawing.
- Add libraries only when they clearly improve the feature.

## Verification

- Run typecheck, lint, tests, and Expo health checks when available.
- Smoke key auth and navigation flows on web/PWA targets.

## Reference

Read `docs/01-architecture/react-native-expo-domain.md` for full guidance.
