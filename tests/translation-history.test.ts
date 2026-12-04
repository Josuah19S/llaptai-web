import { beforeEach, describe, expect, it, vi } from "vitest";
import type { HistoryEntry } from "@/types";
import {
  HISTORY_KEY,
  MAX_HISTORY,
  addHistory,
  clearHistory,
  loadHistory,
  saveHistory,
} from "@/lib/translation-history";

// localStorage mínimo y sustituible (mismo patrón que tests/sessions.test.ts).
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

function makeEntry(text: string, overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    id: `id-${text}`,
    text,
    src: "spa_Latn",
    tgt: "jqr_Latn",
    translation: `t-${text}`,
    ts: 1,
    ...overrides,
  };
}

describe("lib/translation-history", () => {
  it("addHistory agrega la entrada al inicio", () => {
    const next = addHistory([], {
      text: "hola",
      src: "spa_Latn",
      tgt: "jqr_Latn",
      translation: "kamsa",
    });
    expect(next).toHaveLength(1);
    expect(next[0].text).toBe("hola");
    expect(next[0].translation).toBe("kamsa");
    expect(typeof next[0].id).toBe("string");
    expect(typeof next[0].ts).toBe("number");
  });

  it("addHistory deduplica por text+src+tgt moviendo al inicio y actualizando", () => {
    const existing = [makeEntry("a"), makeEntry("b"), makeEntry("c")];
    const next = addHistory(existing, {
      text: "b",
      src: "spa_Latn",
      tgt: "jqr_Latn",
      translation: "nueva-b",
    });
    expect(next.map((e) => e.text)).toEqual(["b", "a", "c"]);
    expect(next[0].translation).toBe("nueva-b");
    expect(next).toHaveLength(3);
  });

  it("addHistory recorta a MAX_HISTORY", () => {
    const full = Array.from({ length: MAX_HISTORY }, (_, i) => makeEntry(`e${i}`));
    const next = addHistory(full, {
      text: "nuevo",
      src: "spa_Latn",
      tgt: "jqr_Latn",
      translation: "tnuevo",
    });
    expect(next).toHaveLength(MAX_HISTORY);
    expect(next[0].text).toBe("nuevo");
    // Se descartó el más antiguo (el último de la lista).
    expect(next.some((e) => e.text === "e19")).toBe(false);
    expect(next.some((e) => e.text === "e0")).toBe(true);
  });

  it("loadHistory devuelve [] con JSON inválido", () => {
    localStorage.setItem(HISTORY_KEY, "{no es json");
    expect(loadHistory()).toEqual([]);
  });

  it("loadHistory devuelve lo guardado", () => {
    saveHistory([makeEntry("a")]);
    expect(loadHistory()).toHaveLength(1);
  });

  it("clearHistory devuelve un arreglo vacío", () => {
    expect(clearHistory()).toEqual([]);
  });
});
