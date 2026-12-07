# Architecture

How the TMS mobile app is put together, and where new code goes. For the visual layer see
[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); for iOS/Android differences see
[PLATFORM_GUIDELINES.md](PLATFORM_GUIDELINES.md).

**Stack:** Expo SDK 58 · React Native 0.88 · React 19 · TypeScript (strict) · Expo Router ·
NativeWind (Tailwind) · TanStack Query · Zustand · React Hook Form + Zod · Axios · Firebase
Cloud Messaging · Sentry.

## Principle

> Write business logic once, share components, adapt presentation per platform.

Data, rules, hooks, validation and state are platform-neutral. Only presentation differs, and it
differs **inside shared components** (`Button`, `Icon`, `StackHeader`, `AppTabs`, …), so screens
don't branch on the platform.

## Folder layout

```text
src/
├── app/            Routes only (Expo Router). Thin files that re-export a feature screen.
├── config/         env parsing, React Query client, Sentry, fonts
├── shared/         Code no single feature owns — never imports from features/
│   ├── api/        Axios client: auth header, token refresh, error mapping
│   ├── storage/    SecureStore (tokens) / AsyncStorage (non-secret) wrappers
│   ├── ui/         Design system: components, Icon, layout/, navigation/, theme/
│   ├── providers/  AppProviders (Query, safe area, gestures, theme variables, sheets, toasts)
│   ├── hooks/      Hooks not tied to a feature (useDebouncedValue, useDiscardGuard, …)
│   ├── stores/     Global UI state no feature owns (toasts)
│   └── lib/        Pure helpers (remoteImage)
└── features/       One folder per domain
    ├── auth/ calendar/ dashboard/ meetings/ notifications/ profile/ tasks/ team/
    └── users/ departments/        (data hooks, services and types used by other features)
```

Inside a feature: `components/`, `hooks/`, `screens/`, `services/`, `stores/`, `schemas/`,
`types/`, `utils/` — only the ones it needs.

### Dependency rules

| From | May import | Must not import |
|---|---|---|
| `app/` routes | `features/*/screens`, `shared/` | services, stores directly |
| `features/x` | its own code, `shared/`, `config/`, another feature's **public** hooks/types/components | another feature's internal utils or stores without a reason |
| `shared/` | `shared/`, `config/` | anything in `features/` |

When shared code needs feature behaviour, the feature **registers** it. Example: the API client
must sign the user out when a refresh fails, but it can't import the auth store, so
`features/auth/stores/authStore.ts` calls `configureApiSession({ onTokenRefreshed, onSessionExpired })`.

## Data flow

```text
Screen  →  hook (useX)  →  service (x.service.ts)  →  shared/api  →  backend
  UI        state, rules,      typed HTTP calls          auth, refresh,
            Query/Zustand                                errors
```

Real example — submitting work on a task:

| Layer | File |
|---|---|
| Route | `src/app/(employee)/submit-work/[id].tsx` → re-exports the screen |
| Screen | `features/tasks/screens/SubmitWorkScreen.tsx` — layout only |
| Screen hook | `features/tasks/hooks/useSubmitWorkForm.ts` — form state, limits, leave guard, navigation |
| Mutation hook | `features/tasks/hooks/useSubmitWork.ts` — the request, cache invalidation, late-reason rule |
| Service | `features/tasks/services/submissions.service.ts` — typed HTTP calls |
| Client | `shared/api/apiClient.ts` — token, refresh, error normalisation |

### State

| Kind | Where | Example |
|---|---|---|
| Server data | TanStack Query in feature hooks | `useTasks`, `useMeetings` |
| Global client state | Zustand store in the owning feature | `authStore`, `notificationStore`, `reminderAlarmStore` |
| Form state | React Hook Form + Zod in a `use…Form` hook | `useEditProfileForm` |
| Local UI state | `useState` in the component | sheet open, selected tab |

Don't copy server data into Zustand or `useState`; read it from the query.

### API calls and errors

- Only services call `api` from `@/shared/api`. Components and screens never import Axios.
- Every request and response is typed (`ApiEnvelope<T>` wraps the backend's response).
- Show errors with `getApiErrorMessage(error)` — it turns Axios/network errors into a sentence.
- Tokens live in SecureStore (`shared/storage/appStorage.ts`); never in AsyncStorage.

## Navigation

- Expo Router, file-based. `src/app/_layout.tsx` gates the `(employee)` and `(manager)` groups with
  `Stack.Protected`, so a deep link can't open a screen the role may not see.
- Tabs: `src/app/(employee|manager)/(tabs)/_layout.tsx` render `AppTabs` (native tab bar).
- Pushed screens are declared in the group's `_layout.tsx` and use `StackHeader`.
- Route params are typed (`typedRoutes` is on) — use `router.push({ pathname, params })`.

## App start

`_layout.tsx` → Sentry → `AppProviders` → `AuthBootstrap` (restore session, load fonts, start push
listeners) → `GuardedStack`. The screens are keyed on the colour scheme so a light/dark switch
redraws them (see DESIGN_SYSTEM.md → Light and dark mode).

## What not to do

- ✗ `axios.get(...)` or `api.get(...)` in a component → ✓ a service + a hook.
- ✗ `if (Platform.OS === "android")` in a screen to change a button → ✓ a platform token or a
  `.ios.tsx`/`.android.tsx` shared component.
- ✗ A new `NewButton`/`TaskButtonV2` → ✓ extend `Button` with a variant.
- ✗ `const ACCENT = colors.brand` at module level → ✓ read tokens on render.
- ✗ A store for one screen's sheet visibility → ✓ `useState`.
