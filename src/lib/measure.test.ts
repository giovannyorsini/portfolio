import { describe, expect, it } from "vitest";
import { MZ_TARGETS, easeOutCubic, overlaps, tag, tickMarks, type Box } from "./measure";

describe("measure geometry", () => {
  it("keeps a 4 px horizontal and 2 px vertical clearance between labels", () => {
    const list: Box[] = [{ x: 100, y: 100, w: 50, h: 16 }];
    expect(overlaps({ x: 153, y: 100, w: 20, h: 16 }, list)).toBe(true);
    expect(overlaps({ x: 155, y: 100, w: 20, h: 16 }, list)).toBe(false);
    expect(overlaps({ x: 100, y: 117, w: 20, h: 16 }, list)).toBe(true);
    expect(overlaps({ x: 100, y: 119, w: 20, h: 16 }, list)).toBe(false);
  });

  it("draws labels and refuses a colliding one", () => {
    const list: Box[] = [];
    const first = tag(200, 50, "<h1> 737 × 256", 1, list, 1440);
    expect(first).toBe(
      '<g opacity="1.00"><rect class="mz-tag" x="149.6" y="42.0" width="100.9" height="16" rx="2.5"/>' +
        '<text x="200.0" y="50.5">&lt;h1&gt; 737 × 256</text></g>',
    );
    expect(tag(210, 52, "gutter 24", 1, list, 1440)).toBeNull();
    expect(list).toHaveLength(1);
  });

  it("keeps labels inside the viewport", () => {
    const list: Box[] = [];
    expect(tag(2, 50, "abc", 0.5, list, 1440)).toContain('x="4.0"');
    expect(tag(1438, 90, "abc", 0.5, list, 1440)).toContain('x="1405.0"');
  });

  it("ports the tick marks, easing and target order", () => {
    expect(tickMarks(10, 20)).toBe("M6.5 23.5L13.5 16.5");
    expect(easeOutCubic(0.5)).toBe(0.875);
    expect(MZ_TARGETS.map((t) => t[1])).toContain("ProfileCard");
    expect(MZ_TARGETS).toHaveLength(18);
  });
});
