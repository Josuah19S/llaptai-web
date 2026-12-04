"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ApiError, postDictionary, postGenerate } from "@/lib/api";
import { loadFavorites, saveFavorites, toggleFavorite, isFavorite } from "@/lib/favorites";
import type { DictionaryEntry } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SearchFilters, type Filters } from "./SearchFilters";

const DEFAULT_FILTERS: Filters = { pos: null, mode: "fuzzy", direction: "jqr" };

// Diálogo pequeño con el ejemplo generado para un lema (POST /generate).
function ExampleDialog({ lemma, onClose }: { lemma: string; onClose: () => void }) {
  const t = useTranslations("dictionary");
  const tTranslate = useTranslations("translate");
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "ready"; example: string; latency: number }
    | { status: "error"; message: string }
  >({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    postGenerate({ lemma })
      .then((res) => {
        if (!cancelled)
          setState({ status: "ready", example: res.example, latency: res.latency_ms });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            status: "error",
            message: err instanceof ApiError && err.message ? err.message : t("errors.generic"),
          });
        }
      });
    return () => {
      cancelled = true;
    };
    // Solo depende del lema montado; el diálogo se remonta por cada tarjeta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lemma]);

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("exampleDialog.title")} · <span className="italic">{lemma}</span>
          </DialogTitle>
        </DialogHeader>

        {state.status === "loading" && (
          <p className="m-0 text-base text-muted-foreground">{t("exampleDialog.loading")}</p>
        )}
        {state.status === "error" && (
          <p role="alert" className="m-0 text-sm text-destructive">
            {state.message}
          </p>
        )}
        {state.status === "ready" && (
          <div className="grid gap-2">
            <p className="m-0 text-base font-semibold">{state.example}</p>
            <p className="m-0 text-[0.78rem] italic text-muted-foreground">
              {tTranslate("banner")} — {tTranslate("bannerText")}
            </p>
            <span className="justify-self-start rounded-[3px] border border-border px-1.5 py-0.5 text-[0.68rem] tracking-[0.08em] text-muted-foreground">
              {tTranslate("latency", { ms: state.latency })}
            </span>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" className="min-h-11" onClick={onClose}>
            {t("exampleDialog.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DictionaryPanel() {
  const t = useTranslations("dictionary");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [results, setResults] = useState<DictionaryEntry[] | null>(null);
  const [total, setTotal] = useState(0);
  const [searched, setSearched] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exampleLemma, setExampleLemma] = useState<string | null>(null);
  // Carga perezosa de favoritos: solo en cliente (en SSR loadFavorites → []).
  const [favorites, setFavorites] = useState<DictionaryEntry[]>(() => loadFavorites());
  const [tab, setTab] = useState<"all" | "favorites">("all");

  // Alterna el favorito de una tarjeta y persiste.
  function handleToggleFavorite(entry: DictionaryEntry) {
    const next = toggleFavorite(favorites, entry);
    setFavorites(next);
    saveFavorites(next);
  }

  async function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    setLoading(true);
    setError(null);
    try {
      const res = await postDictionary({
        query: value,
        pos: filters.pos ?? undefined,
        mode: filters.mode,
        direction: filters.direction,
      });
      setResults(res.results);
      setTotal(res.total);
      setSearched(value);
    } catch (err) {
      setResults(null);
      setError(err instanceof ApiError && err.message ? err.message : t("errors.generic"));
    } finally {
      setLoading(false);
    }
  }

  // Tarjeta de lema con estrella de favorito; reutilizada por ambas pestañas.
  function renderEntry(entry: DictionaryEntry) {
    const fav = isFavorite(favorites, entry.id);
    return (
      <li key={entry.id} className="rounded-md border border-border bg-card px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <p className="m-0 text-[1.1rem] font-bold leading-tight">{entry.jqr}</p>
            <p className="m-0 text-[0.88rem] font-semibold italic text-muted-foreground">
              {entry.esp}
            </p>
            {entry.pos && (
              <span className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-accent">
                {entry.pos}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => handleToggleFavorite(entry)}
              aria-label={fav ? t("removeFavorite") : t("addFavorite")}
              aria-pressed={fav}
              className="inline-grid min-h-11 min-w-11 place-items-center rounded-full text-xl leading-none text-accent hover:bg-muted"
            >
              {fav ? "★" : "☆"}
            </button>
            <Link
              href={`/translate?q=${encodeURIComponent(entry.jqr)}`}
              className="inline-flex min-h-11 items-center text-[0.68rem] font-bold uppercase tracking-[0.08em] text-primary underline"
            >
              {t("actions.translate")}
            </Link>
            <button
              type="button"
              onClick={() => setExampleLemma(entry.jqr)}
              className="inline-flex min-h-11 items-center text-[0.68rem] font-bold uppercase tracking-[0.08em] text-primary underline"
            >
              {t("actions.example")}
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <div>
      <form onSubmit={handleSearch} className="flex gap-2.5">
        <div className="relative min-w-0 flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={64}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="min-h-11 w-full rounded-[3px] border border-border bg-card py-2 pr-12 pl-3 text-base font-semibold"
          />
          {/* Limpiar: botón propio con glifo (el ✕ nativo de type=search no se
              controla y renderiza como emoji en algunos SO). */}
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("clear")}
              className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-base leading-none text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
          )}
        </div>
        <Button
          type="submit"
          variant="outline"
          className="min-h-11"
          disabled={!query.trim() || loading}
        >
          {t("search")}
        </Button>
      </form>

      <div className="mt-2.5">
        <SearchFilters value={filters} onChange={setFilters} />
      </div>

      <div className="mt-3.5 flex gap-2">
        <button
          type="button"
          aria-pressed={tab === "all"}
          onClick={() => setTab("all")}
          className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
            tab === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("all")}
        </button>
        <button
          type="button"
          aria-pressed={tab === "favorites"}
          onClick={() => setTab("favorites")}
          className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
            tab === "favorites"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("favorites")}
        </button>
      </div>

      {tab === "favorites" ? (
        favorites.length === 0 ? (
          <p className="mt-3.5 text-sm text-muted-foreground">{t("noFavorites")}</p>
        ) : (
          <ul className="mt-3.5 grid list-none gap-2 p-0">{favorites.map(renderEntry)}</ul>
        )
      ) : (
        <>
          {loading && (
            <div className="mt-3.5 grid gap-2" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-md border border-border bg-muted motion-safe:animate-pulse"
                />
              ))}
            </div>
          )}

          {!loading && error && (
            <p role="alert" className="mt-3.5 text-sm text-destructive">
              {error}
            </p>
          )}

          {!loading && !error && results !== null && (
            <>
              {results.length === 0 ? (
                <p className="mt-3.5 text-sm text-muted-foreground">
                  {t("noResults", { query: searched })}
                </p>
              ) : (
                <>
                  <p className="mt-3.5 text-[0.78rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {t("results", { count: total })}
                  </p>
                  <ul className="mt-2 grid list-none gap-2 p-0">{results.map(renderEntry)}</ul>
                </>
              )}
              <p className="mt-3.5 text-[0.68rem] tracking-[0.08em] text-muted-foreground">
                {t("maxResults")}
              </p>
            </>
          )}
        </>
      )}

      {exampleLemma !== null && (
        <ExampleDialog lemma={exampleLemma} onClose={() => setExampleLemma(null)} />
      )}
    </div>
  );
}
