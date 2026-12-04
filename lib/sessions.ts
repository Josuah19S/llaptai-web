// Persistencia de sesiones de chat en localStorage con esquema versionado.
// Funciones puras sobre Session[] (no tocan la UI); solo load/save tocan storage.

import type { Session } from "@/types";

export const SESSIONS_KEY = "sessions:v1";
export const MAX_SESSIONS = 30;
export const MAX_MESSAGES = 100;
// El backend trunca el historial a 20 mensajes por petición.
export const MAX_HISTORY = 20;

type ChatEntry = Session["messages"][number];

// Estado serializado en localStorage. La versión permite migrar el formato.
type SessionsState = { version: 1; sessions: Session[] };

// Error tipado para que la UI avise de que no se pudo persistir (cuota llena),
// sin perder la sesión activa que ya vive en memoria.
export class SessionsStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SessionsStorageError";
  }
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Carga defensiva: JSON inválido, ausente, versión inesperada o sesiones sin
// la forma correcta → se descartan (un JSON corrupto pero parseable no debe
// crashear la vista con .map sobre undefined).
export function loadSessions(): Session[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<SessionsState> | null;
    if (parsed?.version !== 1 || !Array.isArray(parsed.sessions)) return [];
    return parsed.sessions.filter(
      (s) =>
        s !== null &&
        typeof s === "object" &&
        typeof s.id === "string" &&
        typeof s.title === "string" &&
        Array.isArray(s.messages),
    ) as Session[];
  } catch {
    return [];
  }
}

// Guarda el estado versionado. Propaga la cuota llena como error tipado.
export function saveSessions(sessions: Session[]): void {
  const state: SessionsState = { version: 1, sessions };
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(state));
  } catch {
    throw new SessionsStorageError("No se pudieron guardar las sesiones (almacenamiento lleno).");
  }
}

// Nueva sesión vacía; el título queda vacío y la UI muestra "Nueva sesión" (i18n).
export function createSession(model = ""): Session {
  const now = Date.now();
  return { id: newId(), title: "", model, createdAt: now, updatedAt: now, messages: [] };
}

export function renameSession(sessions: Session[], id: string, title: string): Session[] {
  const clean = title.trim();
  return sessions.map((s) =>
    s.id === id ? { ...s, title: clean || s.title, updatedAt: Date.now() } : s,
  );
}

export function deleteSession(sessions: Session[], id: string): Session[] {
  return sessions.filter((s) => s.id !== id);
}

// Añade un mensaje, autogenera el título desde el primer mensaje del usuario,
// actualiza updatedAt y recorta a los MAX_MESSAGES más recientes.
export function addMessage(sessions: Session[], id: string, message: ChatEntry): Session[] {
  return sessions.map((s) => {
    if (s.id !== id) return s;
    const messages = [...s.messages, message].slice(-MAX_MESSAGES);
    const title =
      s.title || (message.role === "user" ? message.content.trim().slice(0, 40) : s.title);
    return { ...s, messages, title, updatedAt: Date.now() };
  });
}
