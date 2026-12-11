import { create } from "zustand";

export type ToastType = "success" | "error" | "warning" | "info";

export type Toast = {
  /** New for every toast, so showing the same text twice still replays the animation. */
  id: number;
  type: ToastType;
  title: string;
  message?: string;
};

type ToastState = {
  current: Toast | null;
  show: (type: ToastType, title: string, message?: string) => void;
  /** Hides the toast, if it's still the one with this id (a newer one may have replaced it). */
  hide: (id: number) => void;
};

let nextId = 1;

/** One toast at a time: a new one replaces the current, which suits quick success / failure notes. */
export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (type, title, message) => set({ current: { id: nextId++, type, title, message } }),
  hide: (id) => set((state) => (state.current?.id === id ? { current: null } : state)),
}));

/** Shows a phone notification; resolves false when it couldn't (e.g. permission not granted). */
type SuccessNotifier = (title: string, message?: string) => Promise<boolean>;

let successNotifier: SuccessNotifier | null = null;

/**
 * Success messages go out as phone notifications instead of in-app toasts. The notifications
 * feature registers how at startup (shared/ can't import features/), see pushNotifications.ts.
 */
export function configureSuccessNotifier(notifier: SuccessNotifier): void {
  successNotifier = notifier;
}

function showSuccess(title: string, message?: string): void {
  const showToast = () => useToastStore.getState().show("success", title, message);
  if (!successNotifier) {
    showToast();
    return;
  }
  void successNotifier(title, message)
    .then((isShown) => {
      if (!isShown) showToast();
    })
    .catch(showToast);
}

/**
 * Short, non-blocking feedback after an action — use instead of a plain `Alert.alert` message.
 * Keep `Alert.alert` for questions that need an answer (Delete? Discard? Sign out?).
 * `success` becomes a phone notification when one can be shown; errors and warnings stay
 * in-app, next to the screen they're about.
 */
export const toast = {
  success: (title: string, message?: string) => showSuccess(title, message),
  error: (title: string, message?: string) => useToastStore.getState().show("error", title, message),
  warning: (title: string, message?: string) => useToastStore.getState().show("warning", title, message),
  info: (title: string, message?: string) => useToastStore.getState().show("info", title, message),
};
