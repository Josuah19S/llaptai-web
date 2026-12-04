// Persistencia del historial de traducciones recientes en localStorage con
// esquema versionado. Espeja lib/sessions.ts: funciones puras sobre
// HistoryEntry[]; solo load/save tocan storage.

import type { HistoryEntry } from "@/types";

export const HISTORY_KEY = "translations:v1";
export const MAX_HISTORY = 20;

// Estado serializado en localStorage. La versión permite migrar el formato.
type HistoryState = { version: 1; items: HistoryEntry[] };

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Carga defensiva: JSON inválido, ausente, versión inesperada o entradas sin
// la forma correcta → se descartan.
export function loadHistory(): HistoryEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<HistoryState> | null;
    if (parsed?.version !== 1 || !Array.isArray(parsed.items)) return [];
    return parsed.items.filter(
      (e) =>
        e !== null &&
        typeof e === "object" &&
        typeof e.id === "string" &&
        typeof e.text === "string" &&
        typeof e.src === "string" &&
        typeof e.tgt === "string" &&
        typeof e.translation === "string" &&
        typeof e.ts === "number",
    ) as HistoryEntry[];
  } catch {
    return [];
  }
}

// Guarda el estado versionado. El historial es un extra: si la cuota está
// llena no rompemos la vista, así que se ignora el error.
export function saveHistory(items: HistoryEntry[]): void {
  const state: HistoryState = { version: 1, items };
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state));
  } catch {
    // Cuota llena: el historial no es un dato crítico.
  }
}

// Añade una entrada generando id/ts. Deduplica por text+src+tgt moviendo la
// coincidencia al inicio (y actualiza su traducción) y recorta a MAX_HISTORY.
export function addHistory(
  items: HistoryEntry[],
  entry: Omit<HistoryEntry, "id" | "ts">,
): HistoryEntry[] {
  const rest = items.filter(
    (e) => !(e.text === entry.text && e.src === entry.src && e.tgt === entry.tgt),
  );
  const next: HistoryEntry = { ...entry, id: newId(), ts: Date.now() };
  return [next, ...rest].slice(0, MAX_HISTORY);
}

// Vacía el historial (el llamador persiste el resultado con saveHistory).
export function clearHistory(): HistoryEntry[] {
  return [];
}
