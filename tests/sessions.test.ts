import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "@/types";
import {
  MAX_MESSAGES,
  MAX_SESSIONS,
  SESSIONS_KEY,
  SessionsStorageError,
  addMessage,
  createSession,
  deleteSession,
  loadSessions,
  renameSession,
  saveSessions,
} from "@/lib/sessions";

// localStorage mínimo y sustituible; el setItem se puede mockear por test.
let store: Record<string, string>;
let setItemMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  store = {};
  setItemMock = vi.fn((key: string, value: string) => {
    store[key] = value;
  });
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: setItemMock,
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  });
});

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: "s1",
    title: "",
    model: "m",
    createdAt: 1,
    updatedAt: 1,
    messages: [],
    ...overrides,
  };
}

describe("lib/sessions", () => {
  it("createSession crea una sesión vacía con título vacío", () => {
    const s = createSession("glm");
    expect(s.title).toBe("");
    expect(s.model).toBe("glm");
    expect(s.messages).toEqual([]);
    expect(typeof s.id).toBe("string");
    expect(s.createdAt).toBe(s.updatedAt);
  });

  it("renameSession recorta el título y actualiza updatedAt", () => {
    const next = renameSession([makeSession()], "s1", "  Hola mundo  ");
    expect(next[0].title).toBe("Hola mundo");
    expect(next[0].updatedAt).toBeGreaterThan(1);
  });

  it("renameSession ignora un título vacío y conserva el anterior", () => {
    const next = renameSession([makeSession({ title: "previa" })], "s1", "   ");
    expect(next[0].title).toBe("previa");
  });

  it("deleteSession elimina solo la sesión indicada", () => {
    const next = deleteSession([makeSession({ id: "a" }), makeSession({ id: "b" })], "a");
    expect(next.map((s) => s.id)).toEqual(["b"]);
  });

  it("addMessage actualiza updatedAt y autotitula (~40 chars) desde el usuario", () => {
    const next = addMessage([makeSession()], "s1", {
      role: "user",
      content: "x".repeat(60),
      ts: 2,
    });
    expect(next[0].updatedAt).toBeGreaterThan(1);
    expect(next[0].title).toBe("x".repeat(40));
    expect(next[0].messages).toHaveLength(1);
  });

  it("addMessage no autotitula con un mensaje del asistente", () => {
    const next = addMessage([makeSession()], "s1", {
      role: "assistant",
      content: "hola",
      ts: 2,
    });
    expect(next[0].title).toBe("");
  });

  it("addMessage recorta a MAX_MESSAGES conservando los más recientes", () => {
    const full = Array.from({ length: MAX_MESSAGES }, (_, i) => ({
      role: "user" as const,
      content: `m${i}`,
      ts: i,
    }));
    const next = addMessage([makeSession({ title: "t", messages: full })], "s1", {
      role: "user",
      content: "nuevo",
      ts: 999,
    });
    expect(next[0].messages).toHaveLength(MAX_MESSAGES);
    expect(next[0].messages.at(-1)?.content).toBe("nuevo");
    // Se descartó el mensaje más antiguo.
    expect(next[0].messages[0]?.content).toBe("m1");
  });

  it("expone los caps esperados", () => {
    expect(MAX_SESSIONS).toBe(30);
    expect(MAX_MESSAGES).toBe(100);
  });

  it("loadSessions devuelve [] si no hay nada guardado", () => {
    expect(loadSessions()).toEqual([]);
  });

  it("loadSessions devuelve [] con JSON inválido", () => {
    localStorage.setItem(SESSIONS_KEY, "{no es json");
    expect(loadSessions()).toEqual([]);
  });

  it("loadSessions devuelve las sesiones que se guardaron", () => {
    saveSessions([makeSession()]);
    expect(loadSessions()).toHaveLength(1);
  });

  it("saveSessions propaga SessionsStorageError si la cuota está llena", () => {
    setItemMock.mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });
    expect(() => saveSessions([makeSession()])).toThrow(SessionsStorageError);
  });
});
