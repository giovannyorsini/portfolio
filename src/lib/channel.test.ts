import { describe, expect, it } from "vitest";
import { channelGeometry, channelProgress, hangerPath, hangerYs } from "./channel";

const g = channelGeometry({ wrapLeft: 80, workTop: 900.5, cta: { left: 80, top: 7000, height: 52 } });

describe("channel geometry", () => {
  it("builds the gutter path", () => {
    expect(g).toMatchObject({ x0: 40, startY: 924.5, endY: 7026, xEnd: 66, r: 10 });
    expect(g.d).toBe("M40 924.5 V7016 Q40 7026 50 7026 H66");
  });

  it("caps the bend radius at 28 and keeps the gutter off the edge", () => {
    expect(channelGeometry({ wrapLeft: 80, workTop: 0, cta: { left: 400, top: 0, height: 0 } }).r).toBe(28);
    expect(channelGeometry({ wrapLeft: 10, workTop: 0, cta: { left: 100, top: 0, height: 0 } }).x0).toBe(9);
  });

  it("hangs a U at each section between the start and the bend", () => {
    expect(hangerYs([900.5, 2000, 3000, 7100], g)).toEqual([2024, 3024]);
    expect(hangerPath(40, 2024)).toBe("M31 2019H49M34 2019V2025Q34 2029 38 2029H42Q46 2029 46 2025V2019");
  });
});

describe("channelProgress", () => {
  const base = { vh: 1000, mainTop: 0, scrollHeight: 9000, startY: 924.5, endY: 7026, reduced: false };

  it("fills from the probe line and is full at the bottom or under reduced motion", () => {
    expect(channelProgress({ ...base, scrollY: 0 })).toBe(0);
    expect(channelProgress({ ...base, scrollY: 3355.25 })).toBeCloseTo(0.5, 5);
    expect(channelProgress({ ...base, scrollY: 7997 })).toBe(1);
    expect(channelProgress({ ...base, scrollY: 0, reduced: true })).toBe(1);
  });
});
