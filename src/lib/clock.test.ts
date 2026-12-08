import { describe, expect, it } from "vitest";
import { TICKS, city, gmt, handAngles, isBrazil, isValidZone, offsetMin, span, timeStr } from "./clock";

const WINTER = new Date("2026-12-07T17:30:00Z");
const SUMMER = new Date("2026-07-07T17:30:00Z");

describe("clock helpers", () => {
  it("reads offsets across daylight saving", () => {
    expect(offsetMin("America/Sao_Paulo", WINTER)).toBe(-180);
    expect(offsetMin("America/New_York", WINTER)).toBe(-300);
    expect(offsetMin("America/New_York", SUMMER)).toBe(-240);
    expect(offsetMin("Asia/Kolkata", WINTER)).toBe(330);
    expect(offsetMin("UTC", WINTER)).toBe(0);
  });

  it("formats offsets and differences", () => {
    expect(gmt(-180)).toBe("GMT−3");
    expect(gmt(330)).toBe("GMT+5:30");
    expect(gmt(0)).toBe("GMT");
    expect(span(120)).toBe("2 h");
    expect(span(-510)).toBe("8 h 30 min");
    expect(span(30)).toBe("30 min");
  });

  it("names cities in both languages", () => {
    expect(city("America/New_York", "pt")).toBe("Nova York");
    expect(city("Asia/Ho_Chi_Minh", "en")).toBe("Ho Chi Minh");
    expect(city("Asia/Calcutta", "en")).toBe("Kolkata");
  });

  it("writes times in each language's convention", () => {
    expect(timeStr("America/Sao_Paulo", WINTER, "en")).toBe("2:30 PM");
    expect(timeStr("America/Sao_Paulo", WINTER, "pt")).toBe("14:30");
  });

  it("knows Brazil's zones and rejects unknown ones", () => {
    expect(isBrazil("America/Manaus")).toBe(true);
    expect(isBrazil("America/New_York")).toBe(false);
    expect(isValidZone("Not/AZone")).toBe(false);
  });

  it("turns the hands and draws the tick marks", () => {
    expect(handAngles({ hour: 14, minute: 30, second: 0 })).toEqual({ h: 75, m: 180 });
    expect(TICKS).toBe(
      "M24.00 7.00L24.00 3.00M33.50 7.55L34.50 5.81M40.45 14.50L42.19 13.50M41.00 24.00L45.00 24.00M40.45 33.50L42.19 34.50M33.50 40.45L34.50 42.19M24.00 41.00L24.00 45.00M14.50 40.45L13.50 42.19M7.55 33.50L5.81 34.50M7.00 24.00L3.00 24.00M7.55 14.50L5.81 13.50M14.50 7.55L13.50 5.81",
    );
  });
});
