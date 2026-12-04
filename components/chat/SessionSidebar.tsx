"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { Session } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  sessions: Session[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

type DialogState = { type: "rename" | "delete"; id: string } | null;

// Sidebar de sesiones: columna fija en desktop (≥md) y drawer deslizante en móvil.
export function SessionSidebar({
  sessions,
  activeId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: Props) {
  const t = useTranslations("chat");
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [renameValue, setRenameValue] = useState("");

  function openRename(session: Session) {
    setRenameValue(session.title || t("untitled"));
    setDialog({ type: "rename", id: session.id });
  }

  function submitRename(event: React.FormEvent) {
    event.preventDefault();
    if (dialog?.type === "rename") onRename(dialog.id, renameValue);
    setDialog(null);
  }

  function confirmDelete() {
    if (dialog?.type === "delete") onDelete(dialog.id);
    setDialog(null);
  }

  return (
    <>
      {/* Botón que abre el drawer (solo móvil). */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="sessions-panel"
        className="mb-1.5 min-h-11 self-start text-[0.68rem] font-bold uppercase tracking-[0.12em] text-primary underline md:hidden"
      >
        {t("sessions")}
      </button>

      {/* Overlay del drawer: cierra al tocar fuera (solo móvil). */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="sessions-panel"
        aria-label={t("sessions")}
        className={cn(
          // Móvil: drawer fijo; desktop: columna en flujo bajo el header.
          "fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-border bg-card p-4",
          "motion-safe:transition-transform md:static md:z-auto md:shrink-0 md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="m-0 text-[0.78rem] font-bold uppercase tracking-[0.14em]">
            {t("sessions")}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("close")}
            className="min-h-11 min-w-11 text-right text-muted-foreground md:hidden"
          >
            ✕
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onCreate();
            setOpen(false);
          }}
          className="mb-1.5 min-h-11 self-start text-[0.78rem] font-bold uppercase tracking-[0.08em] text-primary underline"
        >
          + {t("newSession")}
        </button>

        <ul className="m-0 flex-1 list-none overflow-y-auto p-0">
          {sessions.map((session) => (
            <li
              key={session.id}
              // Toda la fila selecciona la sesión; ✎/✕ frenan la propagación.
              onClick={() => {
                onSelect(session.id);
                setOpen(false);
              }}
              aria-current={session.id === activeId || undefined}
              className={cn(
                "flex cursor-pointer items-center gap-1 rounded px-2 py-1.5 hover:bg-muted",
                session.id === activeId && "text-primary italic",
              )}
            >
              <button
                type="button"
                onClick={() => {
                  onSelect(session.id);
                  setOpen(false);
                }}
                className="min-w-0 flex-1 truncate text-left text-[0.78rem] font-medium"
              >
                {session.title || t("untitled")}
              </button>
              <button
                type="button"
                aria-label={t("rename")}
                onClick={(e) => {
                  e.stopPropagation();
                  openRename(session);
                }}
                className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded text-muted-foreground hover:text-foreground"
              >
                ✎
              </button>
              <button
                type="button"
                aria-label={t("delete")}
                onClick={(e) => {
                  e.stopPropagation();
                  setDialog({ type: "delete", id: session.id });
                }}
                className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded text-muted-foreground hover:text-destructive"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Diálogo único para renombrar o confirmar eliminación (KISS). */}
      <Dialog open={dialog !== null} onOpenChange={(next) => !next && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialog?.type === "delete" ? t("delete") : t("rename")}</DialogTitle>
          </DialogHeader>

          {dialog?.type === "delete" ? (
            <>
              <p className="m-0 text-sm text-muted-foreground">{t("confirmDelete")}</p>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                  {t("cancel")}
                </Button>
                <Button type="button" variant="destructive" onClick={confirmDelete}>
                  {t("delete")}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={submitRename} className="grid gap-3">
              <input
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                aria-label={t("rename")}
                autoFocus
                maxLength={60}
                className="min-h-11 w-full rounded-[3px] border border-border bg-background px-2.5 text-base"
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                  {t("cancel")}
                </Button>
                <Button type="submit">{t("save")}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
