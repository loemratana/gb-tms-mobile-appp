import type { CelebrationTarget } from "@/features/celebrations/stores/celebrationStore";
import type {
  Celebration,
  CelebrationOccasion,
  ReceivedWish,
  ReceivedWishGroup,
} from "@/features/celebrations/types/celebration.types";

/** One-tap reactions that fit the occasion; any other emoji can be sent too. */
export function quickReactions(celebration: Celebration): string[] {
  return celebration.occasion === "BIRTHDAY"
    ? ["🎂", "🎉", "🥳", "🎈", "💐", "❤️"]
    : ["🏆", "👏", "🎉", "⭐", "🔥", "💪"];
}

/** Reaction picked when the composer opens. */
export function defaultReaction(celebration: Celebration): string {
  return celebration.occasion === "BIRTHDAY" ? "🎂" : "🏆";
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

/** Title and subtitle of the wish composer sheet. */
export function composerHeading(celebration: Celebration): { title: string; subtitle: string } {
  const name = firstName(celebration.person.fullName);
  const subtitle = "A few words are enough. Add an emoji or sticker if you like.";
  return celebration.occasion === "BIRTHDAY"
    ? { title: `Wish ${name} a happy birthday`, subtitle }
    : { title: `Congratulate ${name}`, subtitle };
}

/** Title and subtitle of the sheet listing everyone's wishes. */
export function wishListHeading(celebration: Celebration): { title: string; subtitle: string } {
  const name = firstName(celebration.person.fullName);
  const count = celebration.wishCount;
  const subtitle = count === 0 ? "No wishes yet" : `${count} ${count === 1 ? "wish" : "wishes"} from the team`;
  if (celebration.mine) return { title: "Your wishes", subtitle };
  return { title: celebration.occasion === "BIRTHDAY" ? `Wishes for ${name}` : `Congrats for ${name}`, subtitle };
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

/**
 * Birthdays and top performers never share a popup: each is shown on its own, birthdays first.
 * Order the popup works through the occasions on a day that has both.
 */
const OCCASION_ORDER: CelebrationOccasion[] = ["BIRTHDAY", "TOP_PERFORMER"];

/** The celebrations a request is about: one occasion, or only the viewer's own cards. */
export function filterCelebrations(list: Celebration[], target: CelebrationTarget): Celebration[] {
  return target === "mine" ? list.filter((item) => item.mine) : list.filter((item) => item.occasion === target);
}

/** The next occasion to pop up on its own from the not-yet-seen list, or null when nothing is left. */
export function nextOccasionToShow(unseen: Celebration[]): CelebrationOccasion | null {
  return OCCASION_ORDER.find((occasion) => unseen.some((item) => item.occasion === occasion)) ?? null;
}

/** Top performers in place order (1st, 2nd, 3rd) for the one-card podium. */
export function rankTopPerformers(list: Celebration[]): Celebration[] {
  return list
    .filter((item) => item.occasion === "TOP_PERFORMER")
    .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
}

/** 🥇 🥈 🥉 for places 1–3, a trophy otherwise. */
export function medalFor(rank: number | null): string {
  return MEDAL[rank ?? 0] || "🏆";
}

/** The line under "Top performers": the period, and a note when you're one of them. */
export function topPerformersSubtitle(list: Celebration[]): string {
  const period = list.find((item) => item.periodLabel)?.periodLabel ?? "This month";
  return list.some((item) => item.mine) ? `${period} · You made the top 3 🎉` : `${period} · Send them a congrats`;
}

/** Received wishes grouped by celebration, in the order each celebration first appears (newest first). */
export function groupReceivedWishes(received: ReceivedWish[]): ReceivedWishGroup[] {
  const groups = new Map<string, ReceivedWishGroup>();
  for (const { wish, ...occasion } of received) {
    const group = groups.get(occasion.occasionKey);
    if (group) group.wishes.push(wish);
    else groups.set(occasion.occasionKey, { ...occasion, wishes: [wish] });
  }
  return [...groups.values()];
}

/** "🎂 Birthday 2026" or "🥈 2nd place · November 2026". */
export function receivedGroupTitle(group: ReceivedWishGroup): string {
  if (group.occasion === "BIRTHDAY") return `🎂 ${group.occasionLabel}`;
  const place = PLACE[group.rank ?? 0];
  return place ? `${medalFor(group.rank)} ${place} place · ${group.occasionLabel}` : `🏆 ${group.occasionLabel}`;
}

/** "2026-12-08" in the phone's own time zone. */
export function localDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Celebration id → the day this phone first saw it ("yyyy-MM-dd"). */
export type FirstSeenDays = Record<string, string>;

/**
 * Adds today's date for celebrations seen for the first time, and forgets ones the server no
 * longer lists. Returns the same object when nothing changed, so callers can skip saving.
 */
export function recordFirstSeen(days: FirstSeenDays, list: Celebration[], today: string): FirstSeenDays {
  const ids = list.map(celebrationId);
  const next: FirstSeenDays = {};
  for (const id of ids) next[id] = days[id] ?? today;
  const isSame = Object.keys(days).length === ids.length && ids.every((id) => days[id] === next[id]);
  return isSame ? days : next;
}

/**
 * Celebrations still on their first day. The server keeps a top-3 place listed for a week, but the
 * header buttons and the popup show it only on the day it first appeared, then let it go.
 */
export function onFirstDay(list: Celebration[], days: FirstSeenDays, today: string): Celebration[] {
  return list.filter((item) => (days[celebrationId(item)] ?? today) === today);
}
