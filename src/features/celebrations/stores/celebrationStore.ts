import { create } from "zustand";

import type { CelebrationOccasion } from "@/features/celebrations/types/celebration.types";

/** What the popup should show when opened on request: one occasion, or only your own cards. */
export type CelebrationTarget = CelebrationOccasion | "mine";

type CelebrationStore = {
  /** Set to show the popup again, even for celebrations already seen today. */
  requested: CelebrationTarget | null;
  open: (target: CelebrationTarget) => void;
  close: () => void;
};

/**
 * Lets the home header (birthdays / top performers buttons), the award popup ("Congratulate") and
 * wish notifications open the celebration popup on just the celebrations they're about.
 */
export const useCelebrationStore = create<CelebrationStore>((set) => ({
  requested: null,
  open: (target) => set({ requested: target }),
  close: () => set({ requested: null }),
}));
