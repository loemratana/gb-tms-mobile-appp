import { getContrastRatio, getReadableTextColor } from "./colors";

describe("getReadableTextColor", () => {
  it("uses dark text on light-ish fills (green, amber) that white can't reach AA on", () => {
    expect(getReadableTextColor("#16A34A")).toBe("#0F172A");
    expect(getReadableTextColor("#D97706")).toBe("#0F172A");
  });

  it("keeps white on deep fills (blue, red, violet)", () => {
    expect(getReadableTextColor("#2563EB")).toBe("#FFFFFF");
    expect(getReadableTextColor("#DC2626")).toBe("#FFFFFF");
  });

  it("measures contrast like WCAG", () => {
    expect(getContrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 0);
    expect(getContrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
  });
});
