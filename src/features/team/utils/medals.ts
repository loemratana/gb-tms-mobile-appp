import { palette } from "@/shared/ui/theme";

export type Medal = {
  /** Avatar ring, light to dark. */
  ring: readonly [string, string];
  /** Rank badge fill and text. */
  badge: string;
  badgeText: string;
  /** Score colour and the soft band behind the avatar. */
  accent: string;
  label: string;
  emoji: string;
};

/** Gold, silver and bronze for the top three; the same metals as the top-performers stage. */
const MEDALS: Record<1 | 2 | 3, Medal> = {
  1: { ring: ["#FDE68A", "#D97706"], badge: "#F59E0B", badgeText: palette.white, accent: "#D97706", label: "Gold", emoji: "👑" },
  2: { ring: ["#F1F5F9", "#94A3B8"], badge: "#94A3B8", badgeText: palette.white, accent: "#64748B", label: "Silver", emoji: "🏅" },
  3: { ring: ["#FBBF77", "#B45309"], badge: "#C2703D", badgeText: palette.white, accent: "#B45309", label: "Bronze", emoji: "🏅" },
};

/** The medal for places 1 to 3; undefined for everyone else and the unrated. */
export function medalForRank(rank: number | null | undefined): Medal | undefined {
  return rank === 1 || rank === 2 || rank === 3 ? MEDALS[rank] : undefined;
}
