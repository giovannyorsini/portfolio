import { describe, expect, it, vi } from "vitest";
import { emit, on } from "./bus";

describe("bus", () => {
  it("delivers payloads to every handler until they unsubscribe", () => {
    const a = vi.fn();
    const b = vi.fn();
    const offA = on("motion", a);
    const offB = on("motion", b);
    emit("motion", true);
    offA();
    emit("motion", false);
    offB();
    emit("motion", true);
    expect(a.mock.calls).toEqual([[true]]);
    expect(b.mock.calls).toEqual([[true], [false]]);
  });

  it("keeps going when a handler throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const after = vi.fn();
    const offs = [
      on("ready", () => {
        throw new Error("boom");
      }),
      on("ready", after),
    ];
    emit("ready");
    offs.forEach((off) => off());
    expect(after).toHaveBeenCalledOnce();
    expect(console.error).toHaveBeenCalledOnce();
  });
});
