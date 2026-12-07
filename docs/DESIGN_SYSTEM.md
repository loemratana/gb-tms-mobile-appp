# TMS Mobile — Design System

One source of truth for how the app looks. Visual direction follows the
[Appetite UI Tasks screens](https://www.appetiteui.com/docs/screens-tasks):
white surfaces without borders or shadows, neutral text in three strengths, one brand
colour for primary actions and progress, and status shown as dot + light fill + dark text.

## Where the values live

| Layer | File | Use it for |
|---|---|---|
| Raw tokens (single source) | `src/shared/ui/theme/tokens.json` | Every colour, size, radius value. Read by both layers below. |
| Tailwind classes | `tailwind.config.js` | `className="bg-surface text-fg rounded-card"` in components |
| TypeScript tokens | `src/shared/ui/theme` (`colors`, `palette`, `statusColors`, …) | Values you need in JS: icon colours, charts, `style={}` |
| Platform tokens | `src/shared/ui/theme/platform.ts` | Where iOS and Android differ: button shape, FAB shape, press feedback, header layout. See [PLATFORM_GUIDELINES.md](PLATFORM_GUIDELINES.md). |
| Components | `src/shared/ui` | Button, IconButton, Icon, Badge, Card, SearchInput, SegmentedControl, ScreenHeader, SectionHeader, ProgressBar, StateView (`Avatar` lives in `src/features/users/components`) |

**Rules:** no hex values in screens or feature components — use a class or a token.
Need a colour that doesn't exist? Add it to `tokens.json`, not inline.

## Colour

Light and dark. `tokens.json` holds `color` (light) and `colorDark` (dark) with the same keys, and
the app follows the phone's appearance **live**: switching the system setting redraws the app at
once (see "Light and dark mode" below). The values in this table are the light set.

| Role | Class | Value | Use |
|---|---|---|---|
| Primary (brand) | `bg-brand` / `text-brand-strong` | `#2563EB` / `#1D4ED8` | Primary buttons, active tab, progress, links |
| Primary soft | `bg-brand-subtle` | `#EFF6FF` | Selected items, subtle highlights |
| Text strong | `text-fg` | `#111827` | Titles, task names, values |
| Text sub | `text-fg-sub` | `#4B5563` | Body, descriptions |
| Text soft | `text-fg-soft` | `#6B7280` | Metadata, dates, captions, inactive tabs |
| Text faint | `text-fg-faint` | `#9CA3AF` | Placeholders, disabled, section labels |
| Background | `bg-screen` | `#F3F4F6` | Screen background |
| Card | `bg-surface` | `#FFFFFF` | Cards, sheets, headers — flat white surface separated from `bg-screen` |
| Muted | `bg-subtle` | `#F3F4F6` | Segmented tracks, icon squares, pressed rows |
| Surface | `bg-field` | `#F9FAFB` | Text inputs, search, raised areas |
| Border | `border-line` | `#E5E7EB` | Card and input outlines |
| Divider | `border-line-soft` | `#F3F4F6` | Hairlines between rows |
| Border strong | `border-line-strong` | `#D1D5DB` | Dashed empty states, checkboxes |
| Success / Warning / Error / Info | `text-success`, `bg-success-subtle`, … | `#16A34A`·`#DCFCE7` / `#D97706`·`#FEF3C7` / `#DC2626`·`#FEE2E2` / `#2563EB`·`#DBEAFE` | Feedback and states (colour · background) |

**Primary is blue `#2563EB`** (the brand used to be green `#16A34A`). Green is now only the
**success / completed** state. Blue doubles as the **In progress** status colour, by design.

### Task status and priority (one mapping, `src/shared/ui/theme/status.ts`)

| Status | Tone | | Priority | Colour |
|---|---|---|---|---|
| To do / Pending | warning amber | | Low | gray `#6B7280` |
| In progress | info blue | | Medium | blue `#2563EB` |
| In review | violet `#7C3AED` | | High | amber `#D97706` |
| Done / Approved | success green | | Urgent | red `#DC2626` |
| Rejected / Overdue | error red | | | |
| Cancelled | neutral gray `#6B7280` | | | |

### Light and dark mode

- Classes (`bg-surface`, `text-fg`, …) resolve through CSS variables set on the root view by
  `AppProviders` from the active token set.
- JS tokens (`colors`, `palette`, `toneColors`, …) are **getters / objects updated in place**, so
  `colors.text` always returns the active scheme's value. Read them **during render**, never into a
  module-level constant:

  ```ts
  // ✗ Frozen at app start — stays light after the phone switches to dark.
  const CHIP_TINT = withAlpha(colors.brand, 0.08);

  // ✓ Read on render.
  backgroundColor: withAlpha(colors.brand, CHIP_TINT_ALPHA)

  // ✓ Module-level maps are fine as getters (see NotificationItem's TYPE_ACCENT).
  const TONE_COLOR = { get free() { return colors.success; } };
  ```

- On a switch, the root layout remounts the screens (keyed on `useColorSchemeName()`), so every
  component re-reads its colours. Navigation state is kept; unsaved text in a form resets.
- Need the scheme in code (e.g. a native date picker's `themeVariant`)? Use `isDarkMode()`.

## Typography

Kantumruy Pro on both platforms (`src/config/fonts.ts`), loaded once at startup. It renders Khmer
and Latin consistently; the platform system fonts don't cover Khmer well.

| Token | Class | Size / line | Weight | Use |
|---|---|---|---|---|
| Hero | `text-hero` | 28 / 34 | bold | Sign-in title, big time pickers |
| Display | `text-display` | 24 / 32 | bold | Screen titles |
| Heading | `text-heading` | 20 / 26 | bold | Tab-header and sheet titles |
| Title | `text-title` | 18 / 24 | semibold | Sheet titles, section headings |
| Headline | `text-headline` | 16 / 22 | semibold | Card and task titles |
| Body | `text-body` | 15 / 22 | regular | Paragraphs, inputs |
| Body small | `text-body-sm` | 14 / 20 | regular/medium | Row text, buttons (small) |
| Caption | `text-caption` | 13 / 18 | regular | Descriptions, metadata |
| Label | `text-label` | 12 / 16 | medium/semibold | Field labels, timestamps |
| Micro | `text-micro` | 11 / 14 | semibold | Badges, uppercase section labels |

Type classes set **size only**; the line-height column is a recommendation applied with `leading-*`
on multi-line text. A forced line height clips Khmer stacked vowels, so it is never global.
Long text: titles `numberOfLines={2}`, metadata `numberOfLines={1}`.
No one-off sizes (`text-[17px]`): pick the nearest step, or add a named step to `tokens.json`.
No `leading-*` on text people write.

## Spacing (4-pt grid)

| Token | Value | Use |
|---|---|---|
| Screen padding | 16 (`px-4`) | Horizontal edge of every screen |
| Card padding | 16 (`p-4`) | Inside cards and sheets |
| Section gap | 24 (`gap-6`) | Between sections on a screen |
| Stack gap | 12 (`gap-3`) | Between cards in a list |
| Row padding | 12 vertical (`py-3`) | List rows; min height 48 |
| Icon–label gap | 8 (`gap-2`), 6 for tight badges | |
| Field gap | 16 between fields, 8 label→input | |
| Touch target | ≥ 44 (iOS) / 48 (Android) | `h-11`/`h-12` controls, `hitSlop` on small icons |

## Radius, borders, elevation

| Token | Class | Value | Use |
|---|---|---|---|
| Small | `rounded-lg` | 8 | Icon squares, small tags |
| Control | `rounded-xl` | 12 | Inputs, segmented control; buttons on iOS (Android buttons are pills: `controlShape.buttonRadiusClass`) |
| Card | `rounded-2xl` | 16 | Cards, list groups, toasts |
| Sheet | `rounded-t-3xl` | 24 | Bottom-sheet top corners |
| Pill | `rounded-full` | — | Badges, chips, avatars |

Borders are 1px `border-line` (inputs, buttons, chips); dividers 1px `border-line-soft`. **Cards are flat surfaces (`bg-surface`) with no border and no shadow.**
Stronger shadows (`shadows.lg` / `shadows.xl`) are for floating surfaces: FAB, tab bar, toasts, bottom sheets.

## Components and variants

| Component | Variants | Why only these |
|---|---|---|
| `Button` | `primary`, `secondary`, `outline`, `ghost`, `destructive`, `success` (call actions); sizes `md` (48) / `sm` (36) | Covers every action found in the app (submit/save, cancel, reject, inline links) |
| `IconButton` | `ghost`, `subtle`, `brand` | Header actions (back, filter, notifications, chart) were 6 different hand-made circles |
| `Badge` | `neutral`, `info`, `success`, `warning`, `error`, `violet`; optional dot | Status, priority, role tags |
| `Card` | `default` (flat surface), `subtle` (subtle fill) | Content cards vs summary panels |
| `Avatar` | sizes 28 / 36 / 44 / 48 / 72; image or initials | Replaces ~10 ad-hoc avatar implementations |
| `SearchInput` | — | Was implemented 3 times |
| `SegmentedControl` | — | Calendar Schedule/Month; filters |
| `ScreenHeader` | title, subtitle, actions | Tab screen headers |
| `SectionHeader` | title, optional action | "Teammates", "Today's tasks", … |
| `ProgressBar` | tone | Task and completion progress |
| `StateView` | `empty`, `error` (+ action) | Replaces 4 separate empty/error implementations |
| `StatCard` / `StatsGrid` | `tone` fills the card solid (neutral uses dark grey); text switches to dark ink on light fills (green, amber) for contrast; `rounded-lg` (8), icon chip `rounded-lg` | Dashboard and task-status headline numbers |

No `Text` wrapper component: Tailwind type classes already give one source of truth without
an extra abstraction.

## Screen layout rules

1. Tab screens: `ScreenHeader` on `bg-surface` with a bottom `border-line`, content on `bg-screen`, `px-4`, sections `gap-6`.
2. Stack screens (detail): `StackHeader` — back button left, actions right; the title is centred on
   iOS and left-aligned (Material top app bar) on Android.
3. Lists: cards `gap-3` or grouped rows with hairline dividers — never both in one list.
4. Every async section has loading (skeleton), empty and error states via `StateView`.
5. One primary (brand) button per view. Secondary actions use `outline`/`ghost`.

## Migration status

| Area | Status |
|---|---|
| Tokens (`tokens.json` → Tailwind + `@/shared/ui/theme`) | ✅ Done |
| Hardcoded colour classes (665) and font-size classes (355) in all screens | ✅ Converted to token classes; 0 hex colour classes remain |
| Hex colours in JS props / inline styles | ✅ 125 converted to `colors.*`; ~28 special cases remain (charts, `#FFFFFF`) |
| Status / priority colours | ✅ One mapping (`src/shared/ui/theme/status.ts`) used by badges, calendar, task helpers |
| Primitives in `src/shared/ui` | ✅ Button, IconButton, Badge, Card, StatCard/StatsGrid, SearchInput, SegmentedControl, SectionHeader, StateView, ProgressBar; `ScreenHeader` in `shared/ui/layout`; `Avatar` in `features/users/components` |
| Consolidated duplicates | ✅ 3 search inputs → `SearchInput`; calendar toggle → `SegmentedControl`; task-list/team states → `StateView`; Tasks/Team/Calendar headers → `ScreenHeader` |
| Dashboard (employee + manager) | ✅ Migrated (Overview stats, My work Today/Upcoming/Done, `StateView` errors) |
| Task list & cards (`TaskCard`, `ManagerTaskCard`) | ✅ Same anatomy, built on `StatusBadge`/`Badge`, `ProgressBar`, `AvatarStack` (on `Avatar`), `DueDateChip`, `ActivityCounts`, `Button` |
| `StatusBadge` | ✅ One soft style everywhere (task cards, task detail header and screen) |
| Task detail, submissions, reminders | ✅ Header (`IconButton`s), title + badges, Details card of `PropertyRow`s, review bar and action bar on `Button`; submit / reminder / reject sheets on `Button`; skeleton matches the layout |
| Team (roster, member detail, dashboard preview, performance sheet) | ✅ `Avatar` initials replace pravatar placeholders; `useTeamRoster` / `useTeamMemberDetail` hold the data logic |
| Profile + Settings | ✅ Profile (identity, details shown only when set, performance, Settings link, separate sign-out) and a new Settings screen (`SettingsGroup` / `SettingsRow`); edit-profile and change-password sheets on shared sheet header + `Button`, logic in hooks; phone number editable |
| Notifications, create/edit task form (incl. `AssigneePicker`, voice modal buttons) | ⏳ Next — top performers, notifications and the create-task form still use pravatar placeholder photos |
| Icons | ✅ `Icon` component: Ionicons names everywhere, drawn as SF Symbols on iOS and Material icons on Android (`src/shared/ui/iconMap.ts`); unmapped names fall back to Ionicons. Every screen uses it; no file imports Ionicons directly |
| Tab bar | ✅ Native tabs (`AppTabs`): UITabBar on iOS, Material 3 navigation bar on Android |
| Dark mode | ✅ Live: follows the phone setting without a restart |
