import * as Haptics from "expo-haptics";

/**
 * A light tick when the user picks something: a tab, a chip, an option, a day. Native apps give
 * this feedback on selection changes (iOS UISelectionFeedbackGenerator, Android "clock tick").
 * Success / error haptics come with toasts (see ToastHost), so actions don't call this.
 * Never throws — haptics are a nicety, and some devices or settings turn them off.
 */
export function selectionFeedback(): void {
  void Haptics.selectionAsync().catch(() => undefined);
}
