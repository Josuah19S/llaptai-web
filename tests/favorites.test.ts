import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DictionaryEntry } from "@/types";
import {
  FAVORITES_KEY,
  isFavorite,
  loadFavorites,
  saveFavorites,
  toggleFavorite,
} from "@/lib/favorites";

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
});

function makeEntry(overrides: Partial<DictionaryEntry> = {}): DictionaryEntry {
  return { id: "e1", jqr: "wara", esp: "agua", pos: "sust", ...overrides };
}

describe("lib/favorites", () => {
  it("toggleFavorite agrega una entrada nueva al inicio", () => {
    const next = toggleFavorite([], makeEntry());
    expect(next.map((e) => e.id)).toEqual(["e1"]);
  });

  it("toggleFavorite quita la entrada si ya existe por id", () => {
    const next = toggleFavorite([makeEntry()], makeEntry());
    expect(next).toEqual([]);
  });

  it("isFavorite indica si la entrada ya está", () => {
    expect(isFavorite([makeEntry()], "e1")).toBe(true);
    expect(isFavorite([makeEntry()], "otra")).toBe(false);
  });

  it("loadFavorites devuelve [] si no hay nada guardado", () => {
    expect(loadFavorites()).toEqual([]);
  });

  it("loadFavorites devuelve [] con JSON inválido", () => {
    localStorage.setItem(FAVORITES_KEY, "{no es json");
    expect(loadFavorites()).toEqual([]);
  });

  it("saveFavorites persiste y loadFavorites las recupera", () => {
    saveFavorites([makeEntry()]);
    expect(loadFavorites()).toHaveLength(1);
    expect(loadFavorites()[0].jqr).toBe("wara");
  });
});
