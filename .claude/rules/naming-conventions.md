# Naming Conventions

## Folders

Always plural, never singular:

```text
components/   not component/
hooks/        not hook/
screens/      not screen/
stores/       not store/
schemas/      not schema/
types/        not type/
utils/        not util/
```

## Project layout

Features are organised by **domain**, not by role. There are no `employee/` or `manager/` feature folders — role differences live inside the screens (e.g. `canAccessManagerArea(role)`).

```text
src/
├── app/            Expo Router routes only — thin files that re-export a feature screen
├── config/         App-wide setup: env parsing, React Query client, Sentry, fonts
├── shared/         Code no single feature owns
│   ├── api/        API client (auth header, token refresh) and error mapping
│   ├── storage/    SecureStore / AsyncStorage wrappers
│   ├── ui/         Design-system components, plus layout/, navigation/, theme/ (design tokens)
│   ├── providers/  AppProviders
│   ├── hooks/      Hooks not tied to one feature
│   ├── stores/     Global UI state no feature owns (toasts)
│   └── lib/        Pure utilities
└── features/
    ├── auth/  calendar/  dashboard/  meetings/  notifications/  profile/  tasks/  team/
    └── users/  departments/          (data hooks, services + types only)
```

Inside a feature use only: `components/`, `hooks/`, `screens/`, `services/`, `stores/`, `schemas/`, `types/`, `utils/`. API modules (`*.service.ts`) and Zustand stores belong to the feature that owns the data. Group a large `components/` folder by area (e.g. `tasks/components/{list,create,detail,submissions,reminders,voice,shared}`). Don't add `helpers/` or `data/` folders — pure functions and constants go in `utils/`.

`shared/` must never import from `features/`. When shared code needs feature behaviour (e.g. the API client signing out on an expired session), the feature registers it at startup — see `configureApiSession` in `features/auth/stores/authStore.ts`.

## Files

| Kind | Convention | Example |
|---|---|---|
| Component | `PascalCase.tsx` | `TaskCard.tsx` |
| Platform-specific component | `PascalCase.ios.tsx` / `.android.tsx` + shared `PascalCase.types.ts` and a default `PascalCase.tsx` (see docs/PLATFORM_GUIDELINES.md) | `Icon.ios.tsx` |
| Test | next to the code, `*.test.ts(x)` | `task.utils.test.ts` |
| Hook | `camelCase.ts`, starts with `use` | `useTaskDetails.ts` |
| Service / API module | `camelCase.service.ts` | `auth.service.ts` |
| Zod schema | `camelCase.schema.ts` | `createTask.schema.ts` |
| Type-only module | `camelCase.types.ts` | `task.types.ts` |
| Zustand store | `camelCase.store.ts` (or `xStore.ts` to match existing `authStore.ts`) | `tasksStore.ts` |
| Expo Router route | lowercase, per [Expo Router file conventions](https://docs.expo.dev/versions/v57.0.0/router/reference/), dynamic segments in `[brackets]`, groups in `(parens)` | `[id].tsx`, `(employee)/tasks.tsx` |

Never suffix a component with `New`, `V2`, `Updated`, `Copy`, etc. Extend or refactor the existing component instead of forking it.

## Identifiers

* Components, types, interfaces: `PascalCase`.
* Variables, functions, hooks, props: `camelCase`.
* Booleans: prefix with `is`, `has`, `can`, or `should` (`isLoading`, `hasError`, `canEdit`).
* Event handler props: prefix with `on` (`onPress`, `onSubmit`). Internal handler implementations: prefix with `handle` (`handlePress`, `handleSubmit`).
* True constants (module-level, never reassigned, environment-independent): `SCREAMING_SNAKE_CASE`. Configuration objects and enums stay `PascalCase`/`camelCase`.
* Avoid abbreviations that aren't already established in this codebase (`btn`, `usr`, `idx`) — prefer the full word.
