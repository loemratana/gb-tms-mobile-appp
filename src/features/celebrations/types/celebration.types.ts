/** GET /celebrations/today and POST /celebrations/wishes (`CelebrationResponse`, `CelebrationWishResponse`). */
export type CelebrationOccasion = "BIRTHDAY" | "TOP_PERFORMER";

export type CelebrationWish = {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  message: string;
  /** One emoji, or null. */
  reaction: string | null;
  /** Key of an animated sticker bundled in the app (e.g. "confetti-burst"), or null. */
  sticker: string | null;
  createdAt: string;
};

export type Celebration = {
  occasion: CelebrationOccasion;
  /** Send back with a wish: "BIRTHDAY-2026" or "AWARD-<id>". */
  occasionKey: string;
  person: { id: string; fullName: string; avatarUrl: string | null; positionName: string | null };
  /** The viewer's own birthday or place. */
  mine: boolean;
  /** 1–3 for TOP_PERFORMER. */
  rank: number | null;
  /** The age turned today, for BIRTHDAY. */
  age: number | null;
  /** "November 2026" for TOP_PERFORMER. */
  periodLabel: string | null;
  wishCount: number;
  myWish: CelebrationWish | null;
  /** Newest first, at most 30. */
  wishes: CelebrationWish[];
};

export type SendWishRequest = {
  occasionKey: string;
  recipientId: string;
  /** Required, at most 300 characters. */
  message: string;
  /** One emoji (no letters or spaces), at most 32 UTF-16 units. */
  reaction?: string;
  /** Lowercase kebab-case sticker key, at most 40 characters. */
  sticker?: string;
};

/** GET /celebrations/wishes/received (`ReceivedWishResponse`): a wish to you, with what it was for. */
export type ReceivedWish = {
  occasion: CelebrationOccasion;
  /** Wishes with the same key are for the same celebration. */
  occasionKey: string;
  /** "Birthday 2026", or the award period ("November 2026"), or "Top performer" once the award is gone. */
  occasionLabel: string;
  /** Your place (1–3) for TOP_PERFORMER. */
  rank: number | null;
  wish: CelebrationWish;
};

/** Received wishes of one celebration, for the Celebrations screen. */
export type ReceivedWishGroup = Omit<ReceivedWish, "wish"> & { wishes: CelebrationWish[] };
