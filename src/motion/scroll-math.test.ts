import { describe, expect, it } from "vitest";
import {
  LENIS_LERP,
  anchorDuration,
  expoOut,
  parallaxTransforms,
  progressScale,
  through,
} from "./scroll-math";

describe("scroll math", () => {
  it("eases 9 % of the distance per frame", () => {
    expect(1 - Math.exp(-LENIS_LERP * 60 * (1 / 60))).toBeCloseTo(0.09, 10);
  });

  it("clamps the anchor glide between 700 and 1500 ms", () => {
    expect(anchorDuration(0)).toBe(700);
    expect(anchorDuration(2000)).toBe(900);
    expect(anchorDuration(10000)).toBe(1500);
  });

  it("eases out exponentially and lands exactly", () => {
    expect(expoOut(0)).toBe(0);
    expect(expoOut(0.5)).toBeCloseTo(1 - 1 / 32);
    expect(expoOut(1)).toBe(1);
  });

  it("fills the progress bar with the scroll position", () => {
    expect(progressScale(0, 1000)).toBe(0);
    expect(progressScale(250, 1000)).toBe(0.25);
    expect(progressScale(1200, 1000)).toBe(1);
    expect(progressScale(10, 0)).toBe(0);
  });

  it("drifts the preview layers at two speeds", () => {
    expect(through(900, 500, 900)).toBe(0);
    expect(through(200, 500, 900)).toBe(0.5);
    expect(through(-600, 500, 900)).toBe(1);
    expect(parallaxTransforms(0)).toEqual({
      desk: "translate3d(0,6.0px,0)",
      phone: "translate3d(0,14.0px,0)",
    });
    expect(parallaxTransforms(1)).toEqual({
      desk: "translate3d(0,-6.0px,0)",
      phone: "translate3d(0,-14.0px,0)",
    });
  });
});
