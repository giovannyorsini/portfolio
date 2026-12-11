import { afterEach, describe, expect, it, vi } from "vitest";
import { copyText } from "./clipboard";
const setClipboard = (clipboard: unknown) =>
  Object.defineProperty(navigator, "clipboard", { value: clipboard, configurable: true });
const setExecCommand = (impl: () => boolean) =>
  Object.defineProperty(document, "execCommand", { value: vi.fn(impl), configurable: true });
describe("copyText", () => {
  afterEach(() => setClipboard(undefined));
  it("uses the Clipboard API when it works", async () => {
    const writeText = vi.fn(async () => {});
    setClipboard({ writeText });
    setExecCommand(() => true);
    expect(await copyText("a@b.co")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("a@b.co");
    expect(document.execCommand).not.toHaveBeenCalled();
  });
  it("falls back to a selection, cleans up and gives focus back", async () => {
    setClipboard({ writeText: async () => Promise.reject(new Error("denied")) });
    let copied = "";
    setExecCommand(() => {
      copied = (document.activeElement as HTMLTextAreaElement).value;
      return true;
    });
    const button = document.body.appendChild(document.createElement("button"));
    button.focus();
    expect(await copyText("a@b.co")).toBe(true);
    expect(copied).toBe("a@b.co");
    expect(document.querySelector("textarea")).toBeNull();
    expect(document.activeElement).toBe(button);
    button.remove();
  });
  it("reports failure when neither way works", async () => {
    setClipboard(undefined);
    setExecCommand(() => {
      throw new Error("unsupported");
    });
    expect(await copyText("a@b.co")).toBe(false);
    setExecCommand(() => false);
    expect(await copyText("a@b.co")).toBe(false);
  });
});
