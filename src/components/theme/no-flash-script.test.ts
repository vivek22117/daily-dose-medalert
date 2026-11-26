import { readFileSync } from "fs";
import path from "path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY } from "./theme-context";

const html = readFileSync(path.resolve(__dirname, "../../../index.html"), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";

function run(stored: string | null, osDark: boolean) {
  localStorage.clear();
  if (stored !== null) localStorage.setItem(THEME_STORAGE_KEY, stored);
  window.matchMedia = vi.fn().mockReturnValue({ matches: osDark });
  new Function(script)();
  return document.documentElement;
}

describe("index.html pre-paint theme script", () => {
  beforeEach(() => {
    document.documentElement.className = "";
    document.documentElement.style.colorScheme = "";
  });

  it("uses the same storage key as ThemeProvider", () => {
    expect(script).toContain(`"${THEME_STORAGE_KEY}"`);
  });

  it.each([
    [null, true, "dark"],
    [null, false, "light"],
    ["system", true, "dark"],
    ["dark", false, "dark"],
    ["light", true, "light"],
  ])("stored=%s osDark=%s -> %s", (stored, osDark, expected) => {
    const root = run(stored, osDark);
    expect(root.classList.contains(expected)).toBe(true);
    expect(root.style.colorScheme).toBe(expected);
  });

  it("does not throw when storage is unavailable", () => {
    const spy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    expect(() => new Function(script)()).not.toThrow();
    spy.mockRestore();
  });
});
