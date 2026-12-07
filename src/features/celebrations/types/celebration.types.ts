/** GET /celebrations/today and POST /celebrations/wishes (`CelebrationResponse`, `CelebrationWishResponse`). */
export type CelebrationOccasion = "BIRTHDAY" | "TOP_PERFORMER";

export type CelebrationGift = "CAKE" | "FLOWERS" | "COFFEE" | "BALLOON" | "TROPHY" | "HEART" | "CLAP" | "STAR";

export type CelebrationWish = {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  gift: CelebrationGift;
  message: string | null;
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
  gift: CelebrationGift;
  message?: string;
};
