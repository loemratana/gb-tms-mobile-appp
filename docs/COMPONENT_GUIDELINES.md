# Component Guidelines

How to build and change components. Visual tokens are in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md);
platform differences in [PLATFORM_GUIDELINES.md](PLATFORM_GUIDELINES.md).

## Where a component goes

| It is… | Put it in | Example |
|---|---|---|
| Generic UI with no domain knowledge, used by several features | `src/shared/ui/` | `Button`, `StateView`, `TextField` |
| Screen chrome | `src/shared/ui/layout/` | `ScreenHeader`, `StackHeader`, `Screen` |
| Navigation UI | `src/shared/ui/navigation/` | `AppTabs`, `TabScreenFab` |
| Specific to one domain | `src/features/<feature>/components/` | `TaskCard`, `RoomCard`, `SettingsRow` |

A component in `shared/ui` must not import from `features/`. If it needs the signed-in user or a
store, it belongs in a feature (that's why `Avatar` lives in `features/users/components`).

## Rules

1. **Search first.** Extend an existing component with a variant; never fork it
   (`ButtonV2`, `NewCard`).
2. **Thin components.** Rendering, layout, styling, simple UI state. Data fetching, rules,
   validation, navigation flows and device APIs go in a hook.
3. **Semantic props.** `variant`, `size`, `tone` — not `backgroundColor`, `padding`.
4. **Tokens only.** Tailwind token classes or `colors.*` read on render. No hex values, no
   module-level colour constants.
5. **Booleans** start with `is/has/can/should`; event props with `on`, handlers with `handle`.
6. **Accessibility.** Pressables get `accessibilityRole` and a label; icon-only buttons need
   `accessibilityLabel`; loading/disabled go in `accessibilityState`. Touch targets ≥ 44 pt.
7. **Every async view** handles loading (skeleton), empty, error with retry, and success.
8. **Khmer text:** no fixed line heights on user text; 12 px minimum.
9. **Document props** with a one-line JSDoc on anything that isn't obvious.

## Example: the shared `Button`

```tsx
<Button
  label="Save changes"
  variant="primary"          // primary | secondary | outline | ghost | destructive | success
  size="md"                  // md (48) | sm (36)
  icon="checkmark"           // optional, any Ionicons name — drawn natively per platform
  isLoading={isSubmitting}   // spinner, blocks presses, reports busy to screen readers
  disabled={!isDirty}
  onPress={handleSave}
/>
```

Inside, it reads `controlShape` and `pressFeedback` so it's a pill with a ripple on Android and a
rounded rectangle that darkens on iOS — callers never see the difference.

## Correct vs incorrect

```tsx
// ✗ Feature logic and a raw request inside a component
function RoomCard({ id }) {
  const [room, setRoom] = useState();
  useEffect(() => { api.get(`/rooms/${id}`).then((r) => setRoom(r.data.data)); }, [id]);
  ...
}

// ✓ Component receives data; the screen gets it from a hook
function RoomCard({ room, onPress }: RoomCardProps) { ... }
const { data: room } = useRoom(id); // features/meetings/hooks/useMeetings.ts
```

```tsx
// ✗ Platform branch in a screen
{Platform.OS === "ios" ? <Ionicons name="chevron-back" /> : <MaterialIcons name="arrow-back" />}

// ✓ The shared Icon resolves it
<Icon name="arrow-back" color={colors.text} />
```

```tsx
// ✗ Captured once at app start (wrong after a light/dark switch)
const ACCENT = colors.brand;

// ✓ Read on render, or as a getter in a module-level map
const TONE = { get free() { return colors.success; } };
```

## Tests

Shared components get a `*.test.tsx` next to them (see `Button.test.tsx`, `Icon.test.tsx`). Test
behaviour the user sees — presses, disabled/loading, accessibility — not implementation details.
Tests run on both platforms automatically.
