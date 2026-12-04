// Tema "Textilería roja de Yauyos": claro por defecto, oscuro con clase .dark.

export type Theme = "light" | "dark";

const STORAGE_KEY = "llaptai-theme";

// Lee el tema guardado; si no hay, respeta prefers-color-scheme del sistema.
export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // localStorage puede fallar (modo privado, datos bloqueados)
  }
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

// Aplica el tema al documento y lo persiste.
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignorar fallo de persistencia
  }
}

// Alterna entre claro y oscuro; devuelve el tema resultante.
export function toggleTheme(): Theme {
  const next: Theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  return next;
}

// Script inline para el <head>: fija .dark antes del paint y evita el flash.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}if(t==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`;
