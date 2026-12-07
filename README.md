# TMS Mobile App

Mobile client (Expo / React Native) for the Task Management System. Employees see and work
their tasks, submit work and get reminders; managers (and admins) also create and assign
tasks, review submissions and follow their team. The backend is `taskmanagement-api`
(Spring Boot) — this app talks to its `/api/v1` REST API.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Configure the API — copy `.env.example` to `.env`. In development you can leave
   `EXPO_PUBLIC_API_URL` empty: the app uses your machine's LAN IP and `EXPO_PUBLIC_API_PORT`.

3. Start the app

   ```bash
   npx expo start            # Metro; open in a development build
   npm run android           # build and run the native Android app
   ```

Push notifications (Firebase) and the reminder alarm (`modules/task-alarm`) need a
development build — they don't work in Expo Go.

## Release builds

Builds run on EAS (`eas.json`). A preview/production build **must** have
`EXPO_PUBLIC_API_URL` set (in the build profile's `env` or in EAS environment variables)
— a release build refuses to start without it. Production must use `https://`. The `preview`
profile currently points at the office server over plain `http://`, which works only because
`app.json` enables `usesCleartextTraffic` for Android; remove both once that server has HTTPS.

## Checks

```bash
npm run lint
npm run typecheck
npm test          # every test runs as iOS and as Android
```

CI (`.github/workflows/ci.yml`) runs all three on every push and pull request to `main`.

## Documentation

| Doc | Read it for |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Folder layout, data flow, state, navigation, dependency rules |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Tokens, colours, light/dark mode, typography, components |
| [docs/PLATFORM_GUIDELINES.md](docs/PLATFORM_GUIDELINES.md) | iOS (HIG) vs Android (Material 3) differences and how to add one |
| [docs/COMPONENT_GUIDELINES.md](docs/COMPONENT_GUIDELINES.md) | Building components, correct vs incorrect examples |
| [docs/DEVELOPMENT_GUIDE.md](docs/DEVELOPMENT_GUIDE.md) | Setup, scripts, adding a feature, testing, releasing |

## Project layout

- `src/app/` — routes (Expo Router). `(employee)` and `(manager)` route groups are gated
  by role in `src/app/_layout.tsx`.
- `src/features/<feature>/` — everything one domain owns: screens, components, hooks,
  services (`*.service.ts` API calls), stores, schemas, types and utils.
- `src/shared/` — code no single feature owns:
  - `api/` — the Axios client (auth header, token refresh) and `getApiErrorMessage`.
  - `storage/` — SecureStore / AsyncStorage wrappers.
  - `ui/` — design-system components, plus `layout/`, `navigation/` and `theme/` (design tokens).
  - `providers/` — `AppProviders` (Query, safe area, gestures, sheets, toasts).
  - `hooks/`, `stores/`, `lib/` — shared hooks, global UI state (toasts) and utilities.
- `src/config/` — env parsing, React Query client, Sentry, fonts.

`shared/` never imports from `features/`. When shared code needs a feature's behaviour, the
feature registers it at startup (e.g. `configureApiSession` in `features/auth/stores/authStore.ts`).

## State management

- **Server state** — tasks, submissions, users, departments — uses **TanStack Query**
  (e.g. `src/features/tasks/hooks/useTasks.ts`, `useTaskMutations.ts`) over the API
  services in `src/features/<feature>/services/`. Query owns caching, refetching, invalidation, and
  loading/error state; don't copy server data into `useState` or a store.
- **Client state** that several screens share — auth session, notification inbox —
  lives in **Zustand** stores in each feature's `stores/` (`features/auth/stores/authStore.ts`,
  `features/notifications/stores/notificationStore.ts`).
- **Local UI state** (a search box, whether a sheet is open) stays in `useState`
  inside the component that needs it.
