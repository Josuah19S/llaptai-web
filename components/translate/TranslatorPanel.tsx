"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ApiError, postDictionary, postTranslate } from "@/lib/api";
import type { DictionaryEntry, HistoryEntry } from "@/types";
import { addHistory, clearHistory, loadHistory, saveHistory } from "@/lib/translation-history";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LangSelect, type Lang } from "./LangSelect";
import { ErrorReportDialog } from "./ErrorReportDialog";

const MAX_CHARS = 512;

// RNF-03: marcas glotal (') y aspirada ('') + dígrafos/letras propias del jaqaru
// (según jaqaru-ortography.csv: cx, tx, tz, ch, nh, sh, ll, ñ).
const GLOTTAL = ["'", "''", "cx", "tx", "tz", "ch", "nh", "sh", "ll", "ñ"] as const;

// Banner experimental persistente: banda zigzag de 4px en el borde superior.
function ExperimentalBanner() {
  const t = useTranslations("translate");
  return (
    <aside className="mb-4 border border-border bg-card">
      <div className="strip strip--zigzag" aria-hidden="true" />
      <p className="m-0 px-3 py-2 text-[0.78rem] italic text-muted-foreground">
        <span className="font-bold not-italic text-primary">{t("banner")}</span> — {t("bannerText")}
      </p>
    </aside>
  );
}

export function TranslatorPanel() {
  const t = useTranslations("translate");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [src, setSrc] = useState<Lang>("spa_Latn");
  const [tgt, setTgt] = useState<Lang>("jqr_Latn");
  // Prellena desde ?q= (enlace del diccionario) en el primer render; el
  // maxLength solo frena el tecleo, así que se recorta aquí también.
  const [text, setText] = useState(() => searchParams.get("q")?.slice(0, MAX_CHARS) ?? "");
  const [resultSource, setResultSource] = useState("");
  const [translation, setTranslation] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [alternatives, setAlternatives] = useState<DictionaryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  // Feedback del botón Compartir: "shared" o "shareError" durante ~2s.
  const [shareMsg, setShareMsg] = useState<"shared" | "shareError" | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSent, setReportSent] = useState(false);
  const [flip, setFlip] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Ref espejo para leer el historial actual sin depender del cierre de estado.
  const historyRef = useRef<HistoryEntry[]>([]);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const prefilled = useRef(false);

  // Carga el historial una vez en cliente (evita desajuste de hidratación).
  useEffect(() => {
    const loaded = loadHistory();
    historyRef.current = loaded;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial desde localStorage (solo cliente)
    setHistory(loaded);
  }, []);

  // Al montar traduce el ?q= una vez. Los enlaces compartidos traen `src`/`tgt`
  // válidos y reproducen su dirección; el enlace del diccionario (/translate?q=lema)
  // no los trae, así que se asume jqr→es como antes.
  useEffect(() => {
    if (prefilled.current) return;
    const q = searchParams.get("q")?.slice(0, MAX_CHARS);
    if (!q) return;
    prefilled.current = true;
    const srcParam = searchParams.get("src");
    const tgtParam = searchParams.get("tgt");
    const valid = (v: string | null): v is Lang => v === "spa_Latn" || v === "jqr_Latn";
    const dir =
      valid(srcParam) && valid(tgtParam)
        ? { src: srcParam, tgt: tgtParam }
        : { src: "jqr_Latn" as Lang, tgt: "spa_Latn" as Lang };
    void runTranslate(q, dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Limpia el resultado al cambiar de idioma o intercambiar.
  function resetResult() {
    setTranslation(null);
    setLatency(null);
    setAlternatives([]);
    setError(null);
    setCopied(false);
    setShareMsg(null);
    setReportSent(false);
    setResultSource("");
  }

  function handleSwap() {
    setSrc(tgt);
    setTgt(src);
    setFlip(true);
    setTimeout(() => setFlip(false), 300);
    resetResult();
  }

  // dir fija la dirección de esta traducción (lema jaqaru desde el diccionario);
  // sin dir usa la selección actual de los selects.
  async function runTranslate(raw: string, dir?: { src: Lang; tgt: Lang }) {
    const value = raw.trim();
    if (!value) return;
    if (dir) {
      setSrc(dir.src);
      setTgt(dir.tgt);
    }
    setLoading(true);
    resetResult();
    try {
      const res = await postTranslate({ text: value, src: dir?.src ?? src, tgt: dir?.tgt ?? tgt });
      setTranslation(res.translation);
      setLatency(res.latency_ms);
      setResultSource(value);
      // Historial reciente: guarda esta traducción (dedup por text+src+tgt).
      const nextHistory = addHistory(historyRef.current, {
        text: value,
        src: dir?.src ?? src,
        tgt: dir?.tgt ?? tgt,
        translation: res.translation,
      });
      historyRef.current = nextHistory;
      saveHistory(nextHistory);
      setHistory(nextHistory);
      // RF-01: si es una palabra única, busca alternativas en el diccionario.
      if (/^\S+$/.test(value)) {
        try {
          const dict = await postDictionary({ query: value });
          setAlternatives(dict.results);
        } catch {
          // Las alternativas son opcionales: un fallo del diccionario no rompe la traducción.
        }
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === "INPUT_TOO_LONG") {
        setError(t("errors.inputTooLong"));
      } else {
        setError(err instanceof ApiError && err.message ? err.message : t("errors.generic"));
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!translation) return;
    try {
      await navigator.clipboard.writeText(translation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Si el navegador bloquea el portapapeles, no rompemos la vista.
    }
  }

  function translateLemma(lemma: string) {
    setText(lemma);
    // Las alternativas del diccionario son lemas jaqaru: dirección jqr→es.
    void runTranslate(lemma, { src: "jqr_Latn", tgt: "spa_Latn" });
  }

  // Inserta un carácter jaqaru en la posición del cursor del textarea.
  function insertGlottal(ch: string) {
    const el = textRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = (text.slice(0, start) + ch + text.slice(end)).slice(0, MAX_CHARS);
    setText(next);
    requestAnimationFrame(() => {
      if (!el) return;
      const pos = Math.min(start + ch.length, next.length);
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  }

  // Copia una URL absoluta que reproduce esta traducción (sin navegar).
  async function handleShare() {
    if (!resultSource) return;
    const url = `${window.location.origin}/${locale}/translate?q=${encodeURIComponent(
      resultSource,
    )}&src=${src}&tgt=${tgt}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg("shared");
    } catch {
      setShareMsg("shareError");
    }
    setTimeout(() => setShareMsg(null), 2000);
  }

  function replayEntry(entry: HistoryEntry) {
    setText(entry.text);
    void runTranslate(entry.text, { src: entry.src, tgt: entry.tgt });
  }

  function handleClearHistory() {
    const empty = clearHistory();
    historyRef.current = empty;
    saveHistory(empty);
    setHistory(empty);
  }

  // Nombre legible del idioma para la línea de dirección del historial.
  const langLabel = (l: Lang) => (l === "spa_Latn" ? t("languages.es") : t("languages.jqr"));

  // Historial sin la entrada que ya se está mostrando como resultado actual.
  const recentVisible = history.filter(
    (e) => !(e.text === resultSource && e.src === src && e.tgt === tgt),
  );

  return (
    <>
      <ExperimentalBanner />

      <div className="mb-5">
        <div className="mb-2.5 flex items-center gap-2">
          <LangSelect
            value={src}
            onChange={(value) => {
              // Par ES↔JQR: si se elige el idioma del otro lado, se intercambia
              // la pareja (nunca puede quedar jqr/jqr ni es/es).
              setSrc(value);
              if (value === tgt) setTgt(src);
              resetResult();
            }}
            label={t("sourceLanguage")}
          />
          <button
            type="button"
            onClick={handleSwap}
            aria-label={t("swap")}
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-full border border-border text-lg text-primary motion-safe:transition-transform motion-safe:duration-300 hover:rotate-180",
              flip && "rotate-180",
            )}
          >
            ⇄
          </button>
          <LangSelect
            value={tgt}
            onChange={(value) => {
              setTgt(value);
              if (value === src) setSrc(tgt);
              resetResult();
            }}
            label={t("targetLanguage")}
          />
        </div>

        <div className="grid border border-border bg-card md:grid-cols-2">
          {/* Panel origen */}
          <div className="flex min-h-30 flex-col gap-1.5 p-3 md:border-r md:border-border">
            <Textarea
              ref={textRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_CHARS}
              placeholder={t("placeholder")}
              aria-label={t("sourceLanguage")}
              className="min-h-18 resize-y border-0 bg-transparent p-0 text-base font-semibold shadow-none focus-visible:ring-0"
            />
            <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
              <Button
                type="button"
                size="sm"
                onClick={() => void runTranslate(text)}
                disabled={!text.trim() || loading}
              >
                {t("translate")}
              </Button>
              <span className="text-[0.68rem] tracking-[0.08em] text-muted-foreground">
                {text.length} / {MAX_CHARS}
              </span>
            </div>
          </div>

          {/* Panel resultado */}
          <div className="flex min-h-30 flex-col gap-1.5 border-t border-border p-3 md:border-t-0">
            {loading ? (
              <p className="m-0 text-base text-muted-foreground motion-safe:animate-pulse">
                {t("translating")}
              </p>
            ) : (
              translation && <p className="m-0 text-xl font-bold leading-tight">{translation}</p>
            )}

            {error && (
              <p role="alert" className="m-0 text-sm text-destructive">
                {error}
              </p>
            )}

            {translation && (
              <div className="mt-auto flex flex-wrap items-center gap-3.5 pt-1.5">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={handleCopy}
                  className="h-auto min-h-11 p-0 text-[0.68rem] font-bold uppercase tracking-[0.08em] underline"
                >
                  {copied ? t("copied") : t("copy")}
                </Button>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => void handleShare()}
                  className="h-auto min-h-11 p-0 text-[0.68rem] font-bold uppercase tracking-[0.08em] underline"
                >
                  {shareMsg === "shared"
                    ? t("shared")
                    : shareMsg === "shareError"
                      ? t("shareError")
                      : t("share")}
                </Button>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => setReportOpen(true)}
                  className="h-auto min-h-11 p-0 text-[0.68rem] font-bold uppercase tracking-[0.08em] underline"
                >
                  {t("reportError")}
                </Button>
                {latency !== null && (
                  <span className="rounded-[3px] border border-border px-1.5 py-0.5 text-[0.68rem] tracking-[0.08em] text-muted-foreground">
                    {t("latency", { ms: latency })}
                  </span>
                )}
              </div>
            )}

            {reportSent && (
              <p role="status" className="m-0 text-sm text-primary">
                {t("reportSuccess")}
              </p>
            )}
          </div>
        </div>

        {/* RNF-03: barra glotalizada — 5 columnas x 2 filas en móvil, una fila en desktop. */}
        <div
          className="mt-2 grid grid-cols-5 gap-1.5 border border-border bg-card p-2 md:grid-cols-10"
          role="group"
          aria-label={t("glottal")}
        >
          {GLOTTAL.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => insertGlottal(ch)}
              className="min-h-11 rounded-md border border-border bg-card px-1 text-[0.95rem] font-bold text-primary hover:bg-muted"
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* RF-01: alternativas del diccionario para palabra única */}
      {alternatives.length > 0 && (
        <section className="mt-6" aria-labelledby="alternatives-title">
          <h2
            id="alternatives-title"
            className="mb-2 text-[0.78rem] font-bold uppercase tracking-[0.14em]"
          >
            {t("alternatives")}
          </h2>
          <ul className="m-0 list-none border-t border-border p-0">
            {alternatives.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center gap-2.5 border-b border-border px-0.5 py-2 text-sm"
              >
                <span className="font-semibold">{entry.jqr}</span>
                <span className="text-muted-foreground">— {entry.esp}</span>
                <span className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-accent">
                  {entry.pos}
                </span>
                <button
                  type="button"
                  onClick={() => translateLemma(entry.jqr)}
                  className="ml-auto min-h-11 text-[0.78rem] text-primary underline"
                >
                  {t("translate")}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Historial reciente: discreto, oculto si está vacío. Se excluye la
          traducción que ya se muestra arriba para no duplicarla. */}
      {recentVisible.length > 0 && (
        <section className="mt-6" aria-labelledby="recent-title">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="recent-title" className="text-[0.78rem] font-bold uppercase tracking-[0.14em]">
              {t("recent")}
            </h2>
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={handleClearHistory}
              className="h-auto min-h-11 p-0 text-[0.68rem] font-bold uppercase tracking-[0.08em] underline"
            >
              {t("clearRecent")}
            </Button>
          </div>
          <ul className="m-0 list-none border-t border-border p-0">
            {recentVisible.map((entry) => (
              <li key={entry.id} className="border-b border-border">
                <button
                  type="button"
                  onClick={() => replayEntry(entry)}
                  className="flex min-h-11 w-full flex-col items-start gap-0.5 px-0.5 py-2 text-left text-sm"
                >
                  <span className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-semibold">{entry.text}</span>
                    <span aria-hidden="true" className="text-muted-foreground">
                      →
                    </span>
                    <span className="text-muted-foreground">{entry.translation}</span>
                  </span>
                  <span className="text-[0.68rem] uppercase tracking-[0.08em] text-muted-foreground">
                    {langLabel(entry.src)} → {langLabel(entry.tgt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Se monta al abrir: así el formulario arranca limpio en cada reporte. */}
      {reportOpen && (
        <ErrorReportDialog
          open={reportOpen}
          onOpenChange={setReportOpen}
          sourceText={resultSource}
          translation={translation ?? ""}
          onSubmitted={() => setReportSent(true)}
        />
      )}
    </>
  );
}
