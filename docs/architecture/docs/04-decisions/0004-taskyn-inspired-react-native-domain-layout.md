# 0004 Taskyn-Inspired React Native Domain Layout

## Status

Accepted

## Date

2026-05-27

## Context

The taskyn codebase shows a strong mobile architecture with clear domain folders:
entities, use cases, adapters, types, components, and screens. Ball adds newer
Expo Router, token UI, and MobX domain-state lessons.

## Decision

Use Expo, React Native, MobX, and taskyn-style domain layers as the default
mobile architecture, updated for modern Expo projects.

New apps should prefer:

```text
src/domains/<domain>/
  entities/
  usecases/
  adapters/
  types/
  components/
  screens/
  index.ts
```

Route files stay thin because Expo Router owns the top-level `app/` directory.
MobX entity stores are the default state model. Reanimated is the animation
foundation; Moti and React Native Skia are preferred when their strengths fit
the feature.

## Consequences

- Mobile apps remain navigable as feature count grows.
- Network/parsing code stays out of screens.
- MobX entity state and side effects stay separate.
- Library choices stay performance-oriented without weakening domain clarity.

## Alternatives Considered

- Flat `components/screens/api` folders: rejected because domain ownership gets blurry.
- One giant root store: rejected as default because Ball already moved away from it.
- Copy taskyn library versions exactly: rejected because the architecture pattern is current, not the old SDK stack.

## Related

- `../01-architecture/react-native-expo-domain.md`
