import { create } from "zustand";

type CelebrationStore = {
  /** Set to show the popup again, even for celebrations already seen today. */
  isRequested: boolean;
  open: () => void;
  close: () => void;
};

/** Lets the award popup ("Congratulate") and the home header open the celebration popup. */
export const useCelebrationStore = create<CelebrationStore>((set) => ({
  isRequested: false,
  open: () => set({ isRequested: true }),
  close: () => set({ isRequested: false }),
}));
