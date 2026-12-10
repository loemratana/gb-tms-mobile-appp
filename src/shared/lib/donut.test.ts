import { hitTestDonut, layoutDonutArcs } from "./donut";

const C = 400;
const options = { circumference: C, strokeWidth: 12, gap: 6 };

describe("layoutDonutArcs", () => {
  it("splits the ring in proportion and fills it exactly", () => {
    const arcs = layoutDonutArcs([1, 1, 2], options);
    expect(arcs.map((arc) => arc.span)).toEqual([100, 100, 200]);
    expect(arcs.map((arc) => arc.start)).toEqual([0, 100, 200]);
  });

  it("insets each stroke by the cap and half the gap on both sides", () => {
    const [first] = layoutDonutArcs([1, 1], options);
    expect(first.strokeStart).toBe(9);
    expect(first.strokeLength).toBe(200 - 18);
  });

  it("skips zero values but keeps their index", () => {
    const arcs = layoutDonutArcs([0, 3, 0, 1], options);
    expect(arcs.map((arc) => arc.index)).toEqual([1, 3]);
  });

  it("draws a single value as a full ring", () => {
    expect(layoutDonutArcs([0, 5], options)).toEqual([{ index: 1, start: 0, span: C, strokeStart: 0, strokeLength: C }]);
  });

  it("gives a tiny value at least a visible dot", () => {
    const arcs = layoutDonutArcs([1000, 1], options);
    expect(arcs[1].span).toBe(20);
    expect(arcs[0].span).toBe(380);
  });

  it("returns nothing when every value is zero", () => {
    expect(layoutDonutArcs([0, 0], options)).toEqual([]);
  });
});

describe("hitTestDonut", () => {
  const size = 140;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const arcs = layoutDonutArcs([1, 1, 1, 1], { circumference: 2 * Math.PI * radius, strokeWidth, gap: 6 });
  const hit = (x: number, y: number) => hitTestDonut(x, y, arcs, { size, strokeWidth });

  it("finds the segment under each quarter of the ring, clockwise from the top", () => {
    expect(hit(70 + radius * 0.7, 70 - radius * 0.7)).toEqual({ kind: "segment", index: 0 });
    expect(hit(70 + radius * 0.7, 70 + radius * 0.7)).toEqual({ kind: "segment", index: 1 });
    expect(hit(70 - radius * 0.7, 70 + radius * 0.7)).toEqual({ kind: "segment", index: 2 });
    expect(hit(70 - radius * 0.7, 70 - radius * 0.7)).toEqual({ kind: "segment", index: 3 });
  });

  it("treats the hole as the centre and far corners as nothing", () => {
    expect(hit(70, 70)).toEqual({ kind: "center" });
    expect(hit(0, 0)).toEqual({ kind: "none" });
  });
});
