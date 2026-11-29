import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY, useTheme } from "./theme-context";
import { ThemeProvider } from "./theme-provider";

type Listener = () => void;

function mockMatchMedia(initialDark: boolean) {
  const listeners = new Set<Listener>();
  const media = {
    matches: initialDark,
    media: "(prefers-color-scheme: dark)",
    addEventListener: vi.fn((_: string, cb: Listener) => listeners.add(cb)),
    removeEventListener: vi.fn((_: string, cb: Listener) =>
      listeners.delete(cb),
    ),
  };
  window.matchMedia = vi.fn().mockReturnValue(media);
  return {
    media,
    listeners,
    setDark(dark: boolean) {
      media.matches = dark;
      listeners.forEach((cb) => cb());
    },
  };
}

function Probe() {
  const { theme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button onClick={() => setTheme("light")}>light</button>
      <button onClick={() => setTheme("dark")}>dark</button>
      <button onClick={() => setTheme("system")}>system</button>
    </div>
  );
}

const root = () => document.documentElement;

describe("ThemeProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    root().className = "";
    root().style.colorScheme = "";
  });

  afterEach(() => cleanup());

  it("defaults to system and follows the OS preference", () => {
    mockMatchMedia(true);
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("theme").textContent).toBe("system");
    expect(root().classList.contains("dark")).toBe(true);
    expect(root().style.colorScheme).toBe("dark");
  });

  it("restores the saved theme from localStorage", () => {
    mockMatchMedia(true);
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("theme").textContent).toBe("light");
    expect(root().classList.contains("light")).toBe(true);
    expect(root().classList.contains("dark")).toBe(false);
  });

  it("ignores an invalid stored value", () => {
    mockMatchMedia(false);
    localStorage.setItem(THEME_STORAGE_KEY, "purple");
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("theme").textContent).toBe("system");
    expect(root().classList.contains("light")).toBe(true);
  });

  it("switches theme, toggles the dark class, and persists the choice", () => {
    mockMatchMedia(false);
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    act(() => screen.getByText("dark").click());
    expect(root().classList.contains("dark")).toBe(true);
    expect(root().classList.contains("light")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    act(() => screen.getByText("light").click());
    expect(root().classList.contains("light")).toBe(true);
    expect(root().classList.contains("dark")).toBe(false);
    expect(root().style.colorScheme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("reacts live to OS changes only while on system, and cleans up", () => {
    const mm = mockMatchMedia(false);
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(root().classList.contains("light")).toBe(true);

    act(() => mm.setDark(true));
    expect(root().classList.contains("dark")).toBe(true);

    act(() => screen.getByText("light").click());
    expect(mm.listeners.size).toBe(0);
    act(() => mm.setDark(false));
    act(() => mm.setDark(true));
    expect(root().classList.contains("light")).toBe(true);
  });

  it("useTheme throws outside the provider", () => {
    mockMatchMedia(false);
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/within a ThemeProvider/);
    spy.mockRestore();
  });
});
