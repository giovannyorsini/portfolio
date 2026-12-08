import { afterEach, describe, expect, it, vi } from "vitest";
import { LIVE_REGION_ID, say } from "./announce";

describe("say", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("clears the live region, then writes the message", () => {
    vi.useFakeTimers();
    document.body.innerHTML = `<div id="${LIVE_REGION_ID}">old</div>`;
    const live = document.getElementById(LIVE_REGION_ID);
    say("Language: English");
    expect(live?.textContent).toBe("");
    vi.advanceTimersByTime(60);
    expect(live?.textContent).toBe("Language: English");
  });
});
