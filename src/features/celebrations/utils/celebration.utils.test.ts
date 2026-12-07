import type { Celebration, CelebrationWish } from "@/features/celebrations/types/celebration.types";
import {
  celebrationHeadline,
  defaultGift,
  formatBirthday,
  quickWishes,
  sortCelebrations,
  wishesSummary,
} from "@/features/celebrations/utils/celebration.utils";

function wish(senderName: string): CelebrationWish {
  return { id: senderName, senderId: senderName, senderName, senderAvatarUrl: null, gift: "CAKE", message: null, createdAt: "" };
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

  it("picks gifts and quick wishes that fit the occasion", () => {
    expect(defaultGift(celebration())).toBe("CAKE");
    expect(defaultGift(celebration({ occasion: "TOP_PERFORMER" }))).toBe("TROPHY");
    expect(quickWishes(celebration())[0]).toBe("Happy birthday, Sokha! 🎉");
    expect(quickWishes(celebration({ occasion: "TOP_PERFORMER" }))[0]).toBe("Congrats, Sokha! 🎉");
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
