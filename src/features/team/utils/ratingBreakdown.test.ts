import { describeScoreSlices, getEarnedPoints, getScoreSlices } from "./ratingBreakdown";

const all = { onTime: 100, quality: 80, completion: 50, overdue: 100, speed: 0 };

describe("getScoreSlices", () => {
  it("gives each part weight × score, and the rest to 'not earned'", () => {
    const slices = getScoreSlices(all);
    expect(slices.map((slice) => [slice.key, slice.points])).toEqual([
      ["onTime", 30],
      ["quality", 20],
      ["completion", 10],
      ["overdue", 15],
      ["speed", 0],
      ["missed", 25],
    ]);
    expect(slices.map((slice) => slice.maxPoints)).toEqual([30, 25, 20, 15, 10, 0]);
    // Matches the server's raw score: (30·100 + 25·80 + 20·50 + 15·100 + 10·0) / 100.
    expect(getEarnedPoints(slices)).toBe(75);
  });

  it("re-shares the weights over the parts that were measured", () => {
    const slices = getScoreSlices({ onTime: 100, quality: null, completion: 100, overdue: null, speed: null });
    const byKey = Object.fromEntries(slices.map((slice) => [slice.key, slice]));
    expect(byKey.onTime.points).toBe(60);
    expect(byKey.completion.points).toBe(40);
    expect(byKey.quality).toMatchObject({ value: null, points: 0, maxPoints: 0 });
    expect(byKey.missed.points).toBe(0);
  });

  it("is empty when nothing was measured", () => {
    const slices = getScoreSlices({ onTime: null, quality: null, completion: null, overdue: null, speed: null });
    expect(slices.every((slice) => slice.points === 0)).toBe(true);
  });

  it("uses the weights the server sends", () => {
    const slices = getScoreSlices(all, { onTime: 1, quality: 1, completion: 1, overdue: 1, speed: 0 });
    expect(slices.map((slice) => slice.maxPoints)).toEqual([25, 25, 25, 25, 0, 0]);
    expect(getEarnedPoints(slices)).toBe(83);
  });

  it("rounds part scores for display", () => {
    expect(getScoreSlices({ ...all, quality: 66.6 })[1].value).toBe(67);
  });
});

describe("describeScoreSlices", () => {
  it("reads each part and skips 'not earned'", () => {
    expect(describeScoreSlices(getScoreSlices({ ...all, speed: null }))).toBe(
      "Score parts: On time 100, Quality 80, Completion 50, No overdue 100, Speed not measured",
    );
  });
});
