"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ApiError, getModels, postChat } from "@/lib/api";
import { MAX_HISTORY } from "@/lib/sessions";
import type { Session } from "@/types";
import { useSessions } from "@/hooks/useSessions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageBubble } from "./MessageBubble";
import { TypingDots } from "./TypingDots";
import { SessionSidebar } from "./SessionSidebar";

const MAX_CHARS = 1500;

// Vista de chat: sidebar de sesiones + columna de mensajes + composer ancho.
export function ChatWindow() {
  const t = useTranslations("chat");
  const locale = useLocale();
  const {
    sessions,
    activeId,
    activeSession,
    create,
    rename,
    remove,
    select,
    addMessage,
    setModel,
    storageError,
  } = useSessions();

  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [defaultModel, setDefaultModel] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Puebla el selector desde GET /models; si falla, se usa el default del backend.
  useEffect(() => {
    let cancelled = false;
    getModels()
      .then((res) => {
        if (cancelled) return;
        setModels(res.models);
        setDefaultModel(res.default);
      })
      .catch(() => {
        if (cancelled) return;
        setModels([]);
        setDefaultModel("");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Guarda el modelo por defecto en la sesión activa si aún no tiene uno.
  useEffect(() => {
    if (defaultModel && activeId && activeSession && !activeSession.model) {
      setModel(activeId, defaultModel);
    }
  }, [defaultModel, activeId, activeSession, setModel]);

  // Auto-scroll al último mensaje / indicador de escritura.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [activeSession?.messages.length, pending, errorMsg]);

  const currentModel = activeSession?.model || defaultModel;

  // Cambiar de sesión limpia el error previo (sin un efecto de estado).
  function handleSelect(id: string) {
    setErrorMsg(null);
    select(id);
  }
  function handleCreate() {
    setErrorMsg(null);
    create(currentModel);
  }

  async function sendTo(session: Session, content: string) {
    setPending(true);
    const now = Date.now();
    addMessage(session.id, { role: "user", content, ts: now });

    // Historial truncado a los últimos 20 mensajes (límite del backend).
    const history = [...session.messages, { role: "user" as const, content, ts: now }]
      .slice(-MAX_HISTORY)
      .map(({ role, content: c }) => ({ role, content: c }));

    try {
      const res = await postChat({
        messages: history,
        model: session.model || undefined,
        locale,
      });
      addMessage(session.id, { role: "assistant", content: res.reply, ts: Date.now() });
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.code === "INPUT_TOO_LONG"
            ? t("errors.inputTooLong")
            : err.message || t("errors.generic")
          : t("errors.generic"),
      );
    } finally {
      setPending(false);
    }
  }

  async function handleSubmit() {
    const content = text.trim();
    if (!content || pending) return;
    const session = activeSession ?? create(currentModel);
    setText("");
    setErrorMsg(null);
    await sendTo(session, content);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void handleSubmit();
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <SessionSidebar
        sessions={sessions}
        activeId={activeId}
        onSelect={handleSelect}
        onCreate={handleCreate}
        onRename={rename}
        onDelete={remove}
      />

      {/* Columna derecha (junto al sidebar en desktop): mensajes + composer. */}
      <div className="flex min-h-0 flex-1 flex-col px-5 pb-[74px] md:px-7 md:pb-0">
        {/* Columna de mensajes con scroll propio. */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[680px] flex-col gap-2.5 py-1">
            {activeSession?.messages.map((message, i) => (
              <MessageBubble key={i} role={message.role} content={message.content} />
            ))}
            {errorMsg && <MessageBubble role="error" content={errorMsg} />}
            {pending && (
              <div
                className="max-w-[86%] self-start border-l-2 border-border py-2 pl-3"
                role="status"
              >
                <TypingDots label={t("typing")} />
              </div>
            )}
            {!activeSession?.messages.length && !pending && !errorMsg && (
              <p className="m-0 py-8 text-center text-sm text-muted-foreground">{t("empty")}</p>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* Composer ancho, estilo ChatGPT: botón dentro abajo-derecha. */}
        <div className="mt-2.5 border-t border-border pt-2.5">
          {storageError && (
            <p role="alert" className="m-0 mb-1.5 text-[0.68rem] text-destructive">
              {t("errors.storage")}
            </p>
          )}

          <label className="mb-1.5 flex items-center gap-1.5 text-[0.68rem] font-bold text-muted-foreground">
            <span>{t("model")}:</span>
            <select
              value={currentModel}
              onChange={(e) => activeId && setModel(activeId, e.target.value)}
              disabled={models.length === 0}
              className="rounded-full border border-border bg-card px-2 py-1 text-[0.78rem] font-bold text-foreground"
            >
              {models.length > 0 ? (
                models.map((model) => (
                  <option key={model} value={model} className="bg-card text-foreground">
                    {model}
                  </option>
                ))
              ) : (
                <option value="" className="bg-card text-foreground">
                  {t("modelDefault")}
                </option>
              )}
            </select>
          </label>

          <div className="rounded border border-border bg-card p-2 focus-within:border-ring">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_CHARS}
              rows={1}
              placeholder={t("placeholder")}
              aria-label={t("placeholder")}
              className="max-h-40 min-h-11 resize-none border-0 bg-transparent p-0 text-base font-semibold shadow-none focus-visible:ring-0"
            />
            <div className="mt-1.5 flex items-center justify-between gap-2.5">
              <span className="text-[0.62rem] font-bold text-muted-foreground">
                {t("counter", { n: text.length, max: MAX_CHARS })}
              </span>
              <Button
                type="button"
                size="sm"
                onClick={() => void handleSubmit()}
                disabled={!text.trim() || pending}
                className="min-h-11 rounded-full px-5"
              >
                {t("send")}
              </Button>
            </div>
          </div>
          <p className="mt-1 text-right text-[0.62rem] text-muted-foreground">{t("enterHint")}</p>
        </div>
      </div>
    </div>
  );
}
