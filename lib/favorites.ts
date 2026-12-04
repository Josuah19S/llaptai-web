// Persistencia de favoritos del diccionario en localStorage con esquema versionado.
// Funciones puras sobre DictionaryEntry[] (no tocan la UI); solo load/save tocan storage.

import type { DictionaryEntry } from "@/types";

export const FAVORITES_KEY = "favorites:v1";
export const MAX_FAVORITES = 200;

// Estado serializado en localStorage. La versión permite migrar el formato.
type FavoritesState = { version: 1; items: DictionaryEntry[] };

// Carga defensiva: JSON inválido, ausente o entradas sin la forma correcta →
// se descartan (un JSON corrupto pero parseable no debe crashear la vista).
export function loadFavorites(): DictionaryEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<FavoritesState> | null;
    if (parsed?.version !== 1 || !Array.isArray(parsed.items)) return [];
    return parsed.items.filter(
      (e) =>
        e !== null &&
        typeof e === "object" &&
        typeof e.id === "string" &&
        typeof e.jqr === "string" &&
        typeof e.esp === "string" &&
        typeof e.pos === "string",
    ) as DictionaryEntry[];
  } catch {
    return [];
  }
}

// Guarda el estado versionado. La cuota llena no rompe la vista: se conserva
// lo que ya vive en memoria.
export function saveFavorites(items: DictionaryEntry[]): void {
  const state: FavoritesState = { version: 1, items };
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(state));
  } catch {
    // Sin persistencia; la lista en memoria sigue siendo válida.
  }
}

export function isFavorite(items: DictionaryEntry[], id: string): boolean {
  return items.some((e) => e.id === id);
}

// Alterna: si ya existe por id lo quita; si no, lo agrega al inicio (cap MAX_FAVORITES).
export function toggleFavorite(
  items: DictionaryEntry[],
  entry: DictionaryEntry,
): DictionaryEntry[] {
  if (isFavorite(items, entry.id)) return items.filter((e) => e.id !== entry.id);
  return [entry, ...items].slice(0, MAX_FAVORITES);
}
