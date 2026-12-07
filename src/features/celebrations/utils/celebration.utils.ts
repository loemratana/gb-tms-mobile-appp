import type { Celebration, CelebrationGift } from "@/features/celebrations/types/celebration.types";

export const GIFTS: { id: CelebrationGift; emoji: string; label: string }[] = [
  { id: "CAKE", emoji: "🎂", label: "Cake" },
  { id: "FLOWERS", emoji: "💐", label: "Flowers" },
  { id: "BALLOON", emoji: "🎈", label: "Balloons" },
  { id: "COFFEE", emoji: "☕", label: "Coffee" },
  { id: "TROPHY", emoji: "🏆", label: "Trophy" },
  { id: "CLAP", emoji: "👏", label: "Applause" },
  { id: "STAR", emoji: "⭐", label: "Star" },
  { id: "HEART", emoji: "❤️", label: "Heart" },
];

export function giftEmoji(gift: CelebrationGift): string {
  return GIFTS.find((item) => item.id === gift)?.emoji ?? "🎁";
}

/** Gift picked when the composer opens. */
export function defaultGift(celebration: Celebration): CelebrationGift {
  return celebration.occasion === "BIRTHDAY" ? "CAKE" : "TROPHY";
}

const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

const PLACE = ["", "1st", "2nd", "3rd"];
const MEDAL = ["", "🥇", "🥈", "🥉"];

/** One-tap wishes that fit the occasion. */
export function quickWishes(celebration: Celebration): string[] {
  const name = firstName(celebration.person.fullName);
  return celebration.occasion === "BIRTHDAY"
    ? [`Happy birthday, ${name}! 🎉`, "Wishing you a wonderful year ahead ✨", "Enjoy your special day 🥳"]
    : [`Congrats, ${name}! 🎉`, "Well deserved! 👏", "Amazing work, keep shining ⭐"];
}

/** The headline and the line under it on the popup card. */
export function celebrationHeadline(celebration: Celebration): { emoji: string; title: string; subtitle: string } {
  const name = firstName(celebration.person.fullName);
  const rank = celebration.rank ?? 0;
  if (celebration.occasion === "BIRTHDAY") {
    const age = celebration.age;
    return celebration.mine
      ? {
          emoji: "🎂",
          title: `Happy birthday, ${name}!`,
          subtitle: age ? `You're ${age} today 🎉 Your team is celebrating you` : "Your team is celebrating you today",
        }
      : {
          emoji: "🎂",
          title: `It's ${name}'s birthday!`,
          subtitle: age ? `Turns ${age} today 🎉 Send a wish to make their day` : "Send a wish to make their day",
        };
  }
  const place = `${PLACE[rank] ?? `#${rank}`} place · ${celebration.periodLabel ?? "this month"}`;
  return celebration.mine
    ? { emoji: MEDAL[rank] ?? "🏆", title: `You made the top ${rank === 1 ? "spot" : "3"}!`, subtitle: place }
    : { emoji: MEDAL[rank] ?? "🏆", title: `${name} is a top performer`, subtitle: place };
}

/** "Sokha and 4 others sent wishes", or a nudge to be first. */
export function wishesSummary(celebration: Celebration): string {
  const count = celebration.wishCount;
  if (count === 0) return celebration.mine ? "Wishes from your team will show up here" : "Be the first to send a wish";
  const first = celebration.wishes[0]?.senderName.split(" ")[0] ?? "A teammate";
  return count === 1 ? `${first} sent a wish` : `${first} and ${count - 1} ${count === 2 ? "other" : "others"} sent wishes`;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "7 December · 28 years old" from the API's "MM-dd" birthday and age; null when not set. */
export function formatBirthday(birthday: string | null | undefined, age: number | null | undefined): string | null {
  if (!birthday) return null;
  const [month, day] = birthday.split("-").map(Number);
  const date = `${day} ${MONTHS[month - 1] ?? ""}`.trim();
  return age != null ? `${date} · ${age} years old` : date;
}

/** A stable id for "already shown today". */
export function celebrationId(celebration: Celebration): string {
  return `${celebration.occasionKey}:${celebration.person.id}`;
}

/** Your own first, then birthdays, then top places in rank order. */
export function sortCelebrations(list: Celebration[]): Celebration[] {
  const weight = (item: Celebration) => (item.mine ? 0 : item.occasion === "BIRTHDAY" ? 1 : 1 + (item.rank ?? 3));
  return [...list].sort((a, b) => weight(a) - weight(b));
}
