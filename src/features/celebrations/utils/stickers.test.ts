import { findSticker, STICKERS, stickersFor } from "@/features/celebrations/utils/stickers";

describe("celebration stickers", () => {
  it("uses keys the API accepts, each once", () => {
    const keys = STICKERS.map((sticker) => sticker.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(key.length).toBeLessThanOrEqual(40);
    }
  });

  it("bundles a looping shape animation for each", () => {
    for (const { source } of STICKERS) {
      expect(source.w).toBe(200);
      expect(source.h).toBe(200);
      expect(source.op).toBeGreaterThan(source.ip);
      expect(source.layers.length).toBeGreaterThan(0);
      // No missing numbers anywhere (a NaN would serialise to null and blank the sticker).
      expect(JSON.stringify(source)).not.toContain("null");
    }
  });

  it("finds a sticker by key and ignores unknown ones", () => {
    expect(findSticker("balloons")?.label).toBe("Balloons");
    expect(findSticker("from-a-newer-app")).toBeUndefined();
    expect(findSticker(null)).toBeUndefined();
  });

  it("lists the ones that suit the occasion first", () => {
    expect(stickersFor("BIRTHDAY").map((sticker) => sticker.key)).toEqual([
      "confetti-burst",
      "balloons",
      "hearts",
      "sparkles",
      "fireworks",
    ]);
    expect(stickersFor("TOP_PERFORMER")[0].key).toBe("confetti-burst");
    expect(stickersFor("TOP_PERFORMER").slice(1, 3).map((sticker) => sticker.key)).toEqual(["sparkles", "fireworks"]);
  });
});
