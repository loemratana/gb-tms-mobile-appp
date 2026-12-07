/** Breathing room below the last item of a tab screen's scroll content. */
const TAB_CONTENT_BOTTOM_SPACE = 24;

/**
 * Bottom padding for a tab screen's scroll content. The native tab bar keeps content clear of
 * itself — Android lays the screen out above the navigation bar, and on iOS the screen's first
 * scroll view gets automatic content insets for the tab bar — so this only adds breathing room.
 * Kept as a hook so screens don't change if the tab bar ever needs extra space again.
 */
export function useTabBarInset(): number {
  return TAB_CONTENT_BOTTOM_SPACE;
}
