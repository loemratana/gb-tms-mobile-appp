# Development Guide

Day-to-day workflow for the TMS mobile app. Start with [ARCHITECTURE.md](ARCHITECTURE.md).

## Setup

```bash
npm install
cp .env.example .env        # then set EXPO_PUBLIC_API_URL (see below)
npx expo start --dev-client -c
```

The app uses native modules (Firebase messaging, native tabs, SF Symbols, the task alarm), so it
runs in a **development build**, not Expo Go. Build one with
`npx eas-cli build --platform android --profile development` (or `ios`), install it, then start
Metro as above.

### Environment

- `EXPO_PUBLIC_API_URL` — backend base URL including `/api/v1`. Leave empty in development to
  auto-detect your computer's LAN IP (`EXPO_PUBLIC_API_PORT` / `EXPO_PUBLIC_API_PATH`).
- `EXPO_PUBLIC_*` values are bundled into the app: **never put secrets there.**
- Builds take their values from `eas.json` profiles, not from `.env`.
- After changing `.env`, restart Metro with `-c` (values are inlined at bundle time).

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Metro dev server |
| `npm run lint` | ESLint (`eslint-config-expo`) |
| `npm run typecheck` | TypeScript, strict |
| `npm test` | Jest — every test as iOS and as Android |
| `npm run test:watch` | Jest in watch mode |

CI (`.github/workflows/ci.yml`) runs lint, typecheck and tests on every push and pull request to
`main`. Run all three before pushing.

## Adding a feature

1. Create `src/features/<name>/` with only the folders you need.
2. **Types** in `types/<name>.types.ts`.
3. **Service** in `services/<name>.service.ts` — typed calls through `api` from `@/shared/api`.
4. **Hooks** in `hooks/` — `useQuery`/`useMutation` around the service; forms in `use…Form`
   with a Zod schema in `schemas/`.
5. **Components** in `components/`, built from `shared/ui`.
6. **Screen** in `screens/` — composes components and connects hooks; handles loading, empty,
   error and success.
7. **Route**: a thin file in `src/app/...` that default-exports the screen; register pushed
   screens in the group's `_layout.tsx`.
8. **Tests** for utils and any non-trivial hook/component; then lint, typecheck, test.

## Conventions

- Imports in four groups: packages, `@/…` aliases, relative (same folder), types. Use `@/` instead
  of `../../`.
- Named exports; route files under `src/app` default-export (Expo Router requirement).
- No `any` without a comment; no `@ts-ignore`.
- Files: components `PascalCase.tsx`, hooks `useX.ts`, services `x.service.ts`, schemas
  `x.schema.ts`, types `x.types.ts`, stores `xStore.ts`.
- Errors shown to users go through `getApiErrorMessage`; success/failure feedback through the toast
  store (`shared/stores/toastStore.ts`).
- Comments explain *why*, not *what*. Don't log tokens or personal data.

Full rules: `.claude/rules/naming-conventions.md` and `.claude/rules/typescript-formatting.md`.

## Testing

- Unit tests sit next to the code: `task.utils.test.ts`, `Button.test.tsx`.
- `jest.config.js` defines two projects, `ios` and `android`, using the matching `jest-expo`
  presets, so `.ios.tsx`/`.android.tsx` files and `Platform.OS` resolve as on a device. Use
  `Platform.OS` in a test to assert per-platform behaviour (see `Button.test.tsx`).
- Testing Library v14: `render` and `fireEvent` are async — `await` them.
- Before release, check changed screens on a real iPhone and Android phone, in light and dark
  mode (switch the phone setting while the app is open).

## Releasing

| Profile | Command | Output |
|---|---|---|
| Internal APK | `npx eas-cli build --platform android --profile preview` | Installable `.apk` |
| Store | `npx eas-cli build --platform all --profile production` | `.aab` / `.ipa` |

Store submission (`eas submit`) and Apple sign-in are done by a team member, interactively.
