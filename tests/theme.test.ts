import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme, getInitialTheme } from "@/lib/theme";

const STORAGE_KEY = "llaptai-theme";

// localStorage mínimo y sustituible, igual que en sessions.test.ts.
let store: Record<string, string>;

beforeEach(() => {
  store = {};
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  });
  // El sistema prefiere oscuro: se prueba que getInitialTheme lo ignora.
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("dark"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  document.documentElement.classList.remove("dark");
});

describe("lib/theme", () => {
  it("getInitialTheme sin valor guardado es light aunque el sistema prefiera dark", () => {
    expect(window.matchMedia("(prefers-color-scheme: dark)").matches).toBe(true);
    expect(getInitialTheme()).toBe("light");
  });

  it("getInitialTheme respeta 'dark' guardado", () => {
    localStorage.setItem(STORAGE_KEY, "dark");
    expect(getInitialTheme()).toBe("dark");
  });

  it("getInitialTheme respeta 'light' guardado", () => {
    localStorage.setItem(STORAGE_KEY, "light");
    expect(getInitialTheme()).toBe("light");
  });

  it("getInitialTheme cae a light con basura guardada", () => {
    localStorage.setItem(STORAGE_KEY, "xyz");
    expect(getInitialTheme()).toBe("light");
  });

  it("applyTheme('dark') añade la clase dark y persiste", () => {
    applyTheme("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(store[STORAGE_KEY]).toBe("dark");
  });

  it("applyTheme('light') quita la clase dark y persiste", () => {
    document.documentElement.classList.add("dark");
    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(store[STORAGE_KEY]).toBe("light");
  });
});
