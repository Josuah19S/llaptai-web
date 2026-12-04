"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ApiError, postDictionary, postTranslate } from "@/lib/api";
import type { DictionaryEntry } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LangSelect, type Lang } from "./LangSelect";
import { ErrorReportDialog } from "./ErrorReportDialog";

const MAX_CHARS = 512;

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
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSent, setReportSent] = useState(false);
  const [flip, setFlip] = useState(false);
  const prefilled = useRef(false);

  // Enlace desde el diccionario: traduce el lema una vez al montar. El ?q=
  // llega del diccionario (lema jaqaru), así que la dirección es jqr→es.
  useEffect(() => {
    if (prefilled.current) return;
    const q = searchParams.get("q")?.slice(0, MAX_CHARS);
    if (!q) return;
    prefilled.current = true;
    void runTranslate(q, { src: "jqr_Latn", tgt: "spa_Latn" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Limpia el resultado al cambiar de idioma o intercambiar.
  function resetResult() {
    setTranslation(null);
    setLatency(null);
    setAlternatives([]);
    setError(null);
    setCopied(false);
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
