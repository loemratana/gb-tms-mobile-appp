import type { Celebration, CelebrationWish, ReceivedWish } from "@/features/celebrations/types/celebration.types";
import {
  celebrationHeadline,
  composerHeading,
  wishListHeading,
  defaultReaction,
  filterCelebrations,
  formatBirthday,
  onFirstDay,
  recordFirstSeen,
  groupReceivedWishes,
  medalFor,
  rankTopPerformers,
  topPerformersSubtitle,
  nextOccasionToShow,
  quickReactions,
  quickWishes,
  receivedGroupTitle,
  sortCelebrations,
  wishesSummary,
} from "@/features/celebrations/utils/celebration.utils";

function wish(senderName: string): CelebrationWish {
  return { id: senderName, senderId: senderName, senderName, senderAvatarUrl: null, message: "Happy birthday!", reaction: "🎂", sticker: null, createdAt: "" };
}

function celebration(overrides: Partial<Celebration> = {}): Celebration {
  return {
    occasion: "BIRTHDAY",
    occasionKey: "BIRTHDAY-2026",
    person: { id: "p1", fullName: "Sokha Chan", avatarUrl: null, positionName: "Designer" },
    mine: false,
    rank: null,
    age: 28,
    periodLabel: null,
    wishCount: 0,
    myWish: null,
    wishes: [],
    ...overrides,
  };
}

describe("celebration wording", () => {
  it("writes headlines for birthdays and top places, yours and others'", () => {
    expect(celebrationHeadline(celebration()).title).toBe("It's Sokha's birthday!");
    expect(celebrationHeadline(celebration({ mine: true })).title).toBe("Happy birthday, Sokha!");
    expect(celebrationHeadline(celebration()).subtitle).toBe("Turns 28 today 🎉 Send a wish to make their day");
    expect(celebrationHeadline(celebration({ mine: true })).subtitle).toBe("You're 28 today 🎉 Your team is celebrating you");
    expect(celebrationHeadline(celebration({ age: null })).subtitle).toBe("Send a wish to make their day");
    const top = celebration({ occasion: "TOP_PERFORMER", occasionKey: "AWARD-1", rank: 2, periodLabel: "November 2026" });
    expect(celebrationHeadline(top)).toEqual({
      emoji: "🥈",
      title: "Sokha is a top performer",
      subtitle: "2nd place · November 2026",
    });
    expect(celebrationHeadline({ ...top, rank: 1, mine: true }).title).toBe("You made the top spot!");
  });

  it("formats a birthday with the age", () => {
    expect(formatBirthday("12-07", 28)).toBe("7 December · 28 years old");
    expect(formatBirthday("02-29", null)).toBe("29 February");
    expect(formatBirthday(null, 28)).toBeNull();
  });

  it("picks reactions and quick wishes that fit the occasion", () => {
    expect(defaultReaction(celebration())).toBe("🎂");
    expect(defaultReaction(celebration({ occasion: "TOP_PERFORMER" }))).toBe("🏆");
    expect(quickWishes(celebration())[0]).toBe("Happy birthday, Sokha! 🎉");
    expect(quickWishes(celebration({ occasion: "TOP_PERFORMER" }))[0]).toBe("Congrats, Sokha! 🎉");
    expect(quickReactions(celebration())[0]).toBe("🎂");
    expect(composerHeading(celebration()).title).toBe("Wish Sokha a happy birthday");
    expect(composerHeading(celebration({ occasion: "TOP_PERFORMER" })).title).toBe("Congratulate Sokha");
  });

  it("titles the wish list for yours and others'", () => {
    expect(wishListHeading(celebration({ wishCount: 2 }))).toEqual({ title: "Wishes for Sokha", subtitle: "2 wishes from the team" });
    expect(wishListHeading(celebration({ mine: true, wishCount: 1 }))).toEqual({ title: "Your wishes", subtitle: "1 wish from the team" });
    expect(wishListHeading(celebration({ occasion: "TOP_PERFORMER" })).subtitle).toBe("No wishes yet");
  });

  it("summarises who already sent wishes", () => {
    expect(wishesSummary(celebration())).toBe("Be the first to send a wish");
    expect(wishesSummary(celebration({ mine: true }))).toBe("Wishes from your team will show up here");
    expect(wishesSummary(celebration({ wishCount: 1, wishes: [wish("Dara Kim")] }))).toBe("Dara sent a wish");
    expect(wishesSummary(celebration({ wishCount: 2, wishes: [wish("Dara Kim"), wish("Vibol")] }))).toBe(
      "Dara and 1 other sent wishes",
    );
    expect(wishesSummary(celebration({ wishCount: 5, wishes: [wish("Dara Kim")] }))).toBe("Dara and 4 others sent wishes");
  });

  it("puts your own first, then birthdays, then top places by rank", () => {
    const third = celebration({ occasion: "TOP_PERFORMER", rank: 3, person: { id: "c", fullName: "C", avatarUrl: null, positionName: null } });
    const first = celebration({ occasion: "TOP_PERFORMER", rank: 1, person: { id: "a", fullName: "A", avatarUrl: null, positionName: null } });
    const birthday = celebration();
    const mine = celebration({ mine: true, person: { id: "me", fullName: "Me", avatarUrl: null, positionName: null } });
    expect(sortCelebrations([third, first, birthday, mine]).map((item) => item.person.id)).toEqual(["me", "p1", "a", "c"]);
  });
});

describe("keeping birthdays and top performers apart", () => {
  const birthday = celebration({ person: { id: "b", fullName: "Dara Kim", avatarUrl: null, positionName: null } });
  const myBirthday = celebration({ mine: true });
  const topPerformer = celebration({ occasion: "TOP_PERFORMER", occasionKey: "AWARD-1", rank: 1, age: null });

  it("picks one occasion, or only your own cards", () => {
    const list = [birthday, myBirthday, topPerformer];
    expect(filterCelebrations(list, "BIRTHDAY")).toEqual([birthday, myBirthday]);
    expect(filterCelebrations(list, "TOP_PERFORMER")).toEqual([topPerformer]);
    expect(filterCelebrations(list, "mine")).toEqual([myBirthday]);
  });

  it("shows birthdays first, then top performers, then nothing", () => {
    expect(nextOccasionToShow([topPerformer, birthday])).toBe("BIRTHDAY");
    expect(nextOccasionToShow([topPerformer])).toBe("TOP_PERFORMER");
    expect(nextOccasionToShow([])).toBeNull();
  });
});

describe("top performers podium", () => {
  const place = (rank: number, mine = false) =>
    celebration({ occasion: "TOP_PERFORMER", occasionKey: "AWARD-1", rank, age: null, mine, periodLabel: "November 2026", person: { id: `p${rank}`, fullName: `Person ${rank}`, avatarUrl: null, positionName: null } });

  it("lists places in order with their medals", () => {
    expect(rankTopPerformers([place(3), place(1), place(2)]).map((item) => item.rank)).toEqual([1, 2, 3]);
    expect([medalFor(1), medalFor(2), medalFor(3), medalFor(null)]).toEqual(["🥇", "🥈", "🥉", "🏆"]);
  });

  it("says when you made the top 3", () => {
    expect(topPerformersSubtitle([place(1)])).toBe("November 2026 · Send them a congrats");
    expect(topPerformersSubtitle([place(1), place(2, true)])).toBe("November 2026 · You made the top 3 🎉");
  });
});

describe("received wishes", () => {
  const received = (occasionKey: string, sender: string, overrides: Partial<ReceivedWish> = {}): ReceivedWish => ({
    occasion: "BIRTHDAY",
    occasionKey,
    occasionLabel: "Birthday 2026",
    rank: null,
    wish: wish(sender),
    ...overrides,
  });

  it("groups by celebration, newest celebration first, keeping each group's order", () => {
    const groups = groupReceivedWishes([
      received("BIRTHDAY-2026", "Dara"),
      received("AWARD-1", "Vibol", { occasion: "TOP_PERFORMER", occasionLabel: "November 2026", rank: 2 }),
      received("BIRTHDAY-2026", "Sokha"),
    ]);
    expect(groups.map((group) => group.occasionKey)).toEqual(["BIRTHDAY-2026", "AWARD-1"]);
    expect(groups[0].wishes.map((item) => item.senderName)).toEqual(["Dara", "Sokha"]);
    expect(groups[1]).toMatchObject({ occasionLabel: "November 2026", rank: 2 });
  });

  it("titles each group", () => {
    const [birthday, award, gone] = groupReceivedWishes([
      received("BIRTHDAY-2026", "Dara"),
      received("AWARD-1", "Vibol", { occasion: "TOP_PERFORMER", occasionLabel: "November 2026", rank: 2 }),
      received("AWARD-2", "Vibol", { occasion: "TOP_PERFORMER", occasionLabel: "Top performer", rank: null }),
    ]);
    expect(receivedGroupTitle(birthday)).toBe("🎂 Birthday 2026");
    expect(receivedGroupTitle(award)).toBe("🥈 2nd place · November 2026");
    expect(receivedGroupTitle(gone)).toBe("🏆 Top performer");
  });
});

describe("showing a celebration only on its first day", () => {
  const award = celebration({ occasion: "TOP_PERFORMER", occasionKey: "AWARD-7", rank: 1, age: null });
  const birthday = celebration();

  it("remembers the first day and keeps it", () => {
    const day1 = recordFirstSeen({}, [award], "2026-12-08");
    expect(day1).toEqual({ "AWARD-7:p1": "2026-12-08" });
    expect(recordFirstSeen(day1, [award], "2026-12-09")).toBe(day1);
  });

  it("shows it on that day and hides it the next", () => {
    const days = { "AWARD-7:p1": "2026-12-08" };
    expect(onFirstDay([award], days, "2026-12-08")).toEqual([award]);
    expect(onFirstDay([award], days, "2026-12-09")).toEqual([]);
  });

  it("treats something new as today's, and forgets what the server dropped", () => {
    const days = recordFirstSeen({ "AWARD-7:p1": "2026-12-08" }, [birthday], "2026-12-09");
    expect(days).toEqual({ "BIRTHDAY-2026:p1": "2026-12-09" });
    expect(onFirstDay([birthday], days, "2026-12-09")).toEqual([birthday]);
  });
});
