# taskyn Architecture Study

## Purpose

Capture what should be preserved from `taskyn` as the preferred React Native
domain architecture pattern.

Source: [ME-dynamics/taskyn develop](https://github.com/ME-dynamics/taskyn/tree/develop).
Local study clone: `/tmp/taskyn-develop`.

## First Finding

The strongest idea in taskyn is the feature folder contract:

```text
app/<domain>/
  entities/
  usecases/
  adapters/
  types/
  components/
  screens/
  index.ts
```

That structure appears consistently across authentication, notes, requests,
customers, providers, psychology tests, tasks, user info, profile, and dashboard.

Observed TypeScript file counts:

| Layer | Count |
| --- | ---: |
| adapters | 87 |
| usecases | 66 |
| types | 45 |
| entities | 27 |
| screens | 67 |
| components | 85 |
| shared library | 99 |

## Domain Anatomy

### Entities

Entities are MobX classes or typed records. They own local observable state,
computed views, and setter actions.

Example: `app/task/entities/Task.ts` owns task lists, current edit task,
computed ordering, and mutations like `addTask`, `updateTask`, `removeTask`,
and `setTaskDone`.

### Use Cases

Use cases are named functions that orchestrate entity state and adapters.

Example: `app/task/usecases/createTask.ts` calls `fetchCreateTask`, handles the
error result, then updates `taskState`.

This is the key pattern to preserve: screens do not call raw network functions
directly when a use case exists.

### Adapters

Adapters handle network calls, parsing, and platform conversion.

Examples:

- `app/authentication/adapters/network/fetchPasswordlessStart.ts`
- `app/authentication/adapters/parsers/parsePasswordlessStart.ts`
- `app/task/adapters/network/fetchCreateTask.ts`

The adapter layer is why use cases can talk in domain terms instead of raw HTTP
payload terms.

### Screens

Screens compose state, use cases, and UI.

Example: `app/task/screens/Tasks/index.tsx` loads tasks in `init`, reads
`taskState.taskList`, renders `TaskItem`, and opens the edit bottom sheet.

This is a good role boundary: screen-level routing and presentation are here,
while network and domain mutation are not.

### Shared Library

`app/library` centralizes reusable infrastructure:

- network request builder with token cache and timeout,
- storage and secure storage,
- event singleton,
- logger,
- app state and net info,
- typography, inputs, buttons, container, scroller, icons.

The current architecture should keep that idea, even if new projects rename it
to `src/ui`, `src/core`, `src/api`, and `src/platform`.

## Flow Example: Authentication

```mermaid
flowchart TD
  Screen[Auth Screen] --> Usecase[passwordlessStart]
  Usecase --> Adapter[fetchPasswordlessStart]
  Adapter --> Request[shared request]
  Adapter --> Parser[parsePasswordlessStart]
  Parser --> Usecase
  Usecase --> Entity[authState]
  Entity --> ScreenNav[screen autorun navigates]
```

Notable strengths:

- device metadata is gathered in the use case,
- HTTP details are isolated in the adapter,
- payload normalization lives in the parser,
- `authState` is the source of auth UI state,
- screen navigation reacts to state.

## Flow Example: Tasks

```mermaid
flowchart TD
  TaskScreen[Tasks screen] --> Retrieve[retrieveTasks]
  TaskScreen --> Edit[Edit modal]
  Edit --> Create[createTask usecase]
  Create --> Fetch[fetchCreateTask adapter]
  Fetch --> Request[shared request]
  Fetch --> Parse[date and payload parsing]
  Create --> State[taskState.addTask]
  State --> TaskScreen
```

## What To Preserve

- Domain folders as the primary architecture unit.
- Use cases as plain named functions.
- Entity state separated from screens.
- Network and parser code separated from use cases.
- Shared request/storage/logger infrastructure.
- Domain components close to the domain.
- Barrel exports at domain and layer boundaries.

## What To Modernize

- Prefer Expo Router for new Expo apps; use React Navigation directly only when
  maintaining an existing navigation stack or meeting a native-first constraint.
- Keep taskyn's domain structure, but use `src/domains/<domain>` when top-level
  `app/` is reserved for Expo Router routes.
- Keep parser logic tested. One representative caution from the clone:
  `Date.parse(value) !== NaN` is always true; use `Number.isNaN(...)` checks
  instead.
- Move hard-coded UI text toward an i18n boundary in multilingual apps.
- Make error handling typed and user-facing copy stable.
- Keep environment/auth origin rules explicit for web/PWA builds.

## Mapping To New Apps

| taskyn concept | New app equivalent |
| --- | --- |
| `app/<domain>/entities` | `src/domains/<domain>/entities` |
| `app/<domain>/usecases` | `src/domains/<domain>/usecases` |
| `app/<domain>/adapters/network` | `src/domains/<domain>/adapters/network` |
| `app/library/network` | `src/api` or `src/platform/network` |
| `app/library/* UI` | `src/ui` and `src/theme` |
| `nativeNavigation` | Expo Router route tree or navigation shell |

## Source Notes

Studied files include:

- `/tmp/taskyn-develop/package.json`
- `/tmp/taskyn-develop/App.tsx`
- `/tmp/taskyn-develop/app/library/network/request.ts`
- `/tmp/taskyn-develop/app/library/storage/storage.ts`
- `/tmp/taskyn-develop/app/authentication/*`
- `/tmp/taskyn-develop/app/task/*`
- `/tmp/taskyn-develop/app/library/events/eventSingleton.ts`
- `/tmp/taskyn-develop/app/library/logger/index.ts`

## Resolved Defaults And Remaining Questions

- New mobile apps use domain-local use cases by default.
- `src/core/actions.ts` is reserved for application-level orchestration across domains.
- MobX is the default state model.
- Which taskyn shared library primitives should become mandatory in all new apps?
