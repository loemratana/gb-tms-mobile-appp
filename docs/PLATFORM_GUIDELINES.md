# Platform Guidelines

The app shares all logic and most UI between iOS and Android, and adapts presentation so each
platform feels native: Apple's Human Interface Guidelines on iOS, Material Design 3 on Android.

## What differs today

| Element | iOS (HIG) | Android (Material 3) | Where |
|---|---|---|---|
| Tab bar | UITabBar (Liquid Glass on iOS 26), SF Symbols, outline → filled when selected | Navigation bar with active indicator, Material Symbols | `shared/ui/navigation/AppTabs.tsx` |
| Icons | SF Symbols | Material icons | `shared/ui/Icon.ios.tsx` / `Icon.android.tsx`, map in `iconMap.ts` |
| Buttons | Rounded rectangle (12) | Full pill | `controlShape` in `theme/platform.ts` |
| Press feedback | Control darkens while held | Ripple | `pressFeedback`, `getAndroidRipple()` |
| Pushed-screen header | Centred title, hairline | Title after the back arrow, no divider | `stackHeaderStyle`, `layout/StackHeader.tsx` |
| Back icon | Chevron | Arrow | `iconMap.ts` (`arrow-back`) |
| FAB | Round | Rounded square (16 on 56) | `controlShape.fabRadiusRatio` |
| Dialogs | `Alert.alert` → native alert | `Alert.alert` → Material dialog | built into React Native |
| Date/time pickers | Native iOS picker | Native Material picker | `@react-native-community/datetimepicker` |
| System back | Swipe from the edge | Back gesture/button | native stack; guarded with `usePreventRemove` where a form has unsaved input |

Shared on purpose: colours and dark mode, Kantumruy Pro font (Khmer support), spacing, cards,
bottom sheets, list layouts.

## How to add a platform difference

Pick the smallest tool that fits:

1. **A value differs** (radius, flag, size) → add it to `src/shared/ui/theme/platform.ts` and read
   it in the shared component:

   ```ts
   // platform.ts
   export const controlShape = { buttonRadiusClass: isAndroid ? "rounded-full" : "rounded-xl" } as const;
   // Button.tsx
   className={`... ${controlShape.buttonRadiusClass}`}
   ```

2. **Behaviour or a few props differ** → `Platform.select` inside the shared component, once.

3. **The component is drawn differently** → platform files with one shared type:

   ```text
   shared/ui/Icon.types.ts      props (one contract)
   shared/ui/Icon.ios.tsx       SF Symbols
   shared/ui/Icon.android.tsx   Material icons
   shared/ui/Icon.tsx           web/default + the type the app imports
   ```

   Everyone imports `@/shared/ui/Icon`; Metro picks the file, TypeScript checks against `Icon.tsx`.

Never put `Platform.OS` checks in screens or feature components. Never duplicate hooks, services,
validation or state per platform — only presentation.

## Icons

Use `Icon` with an Ionicons name:

```tsx
<Icon name="trash-outline" size={18} color={colors.danger} />
```

To make a name native on both platforms, add a row to `src/shared/ui/iconMap.ts`. Both names are
type-checked (`SFSymbol`, Material icon names), so a typo fails `npm run typecheck`. Names without
a row render the Ionicon on every platform.

## Tab screens

The native tab bar keeps content clear of itself: Android lays the screen out above the bar; on iOS
the screen's **first scroll view** gets automatic insets for the translucent bar. So:

- Make the screen's main scroll view (or list) the first one in the tree.
- Add `useTabBarInset()` as bottom padding — it's only breathing room now.
- Floating buttons: use `TabScreenFab`, which sits above the tab bar on both platforms.

## Testing on both platforms

- `npm test` runs every test as iOS **and** Android (`jest.config.js` projects), so platform files
  and tokens are exercised on both.
- Changes to anything in `shared/ui` must be checked on a real iPhone and a real Android phone (or
  simulator/emulator) before release: tab bar, headers, buttons, dark mode switch, keyboard.
- Native tabs and SF Symbols need a development build (`expo-dev-client`), not Expo Go.
