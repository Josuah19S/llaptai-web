"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ApiError, postFeedback } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const ERROR_TYPES = ["ortografia", "sufijacion", "vocabulario", "sentido"] as const;
type ErrorType = (typeof ERROR_TYPES)[number];

// Diálogo HITL (RF-05): reporta una traducción fallida al backend.
export function ErrorReportDialog({
  open,
  onOpenChange,
  sourceText,
  translation,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceText: string;
  translation: string;
  onSubmitted: () => void;
}) {
  const t = useTranslations("translate");
  const [errorType, setErrorType] = useState<ErrorType>("ortografia");
  const [suggested, setSuggested] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      await postFeedback({
        endpoint: "translate",
        source_text: sourceText,
        system_output: translation,
        error_type: errorType,
        suggested: suggested.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      onSubmitted();
      onOpenChange(false);
    } catch (err) {
      // 429: rate limit. Mantiene el diálogo abierto para no perder lo escrito.
      setMessage(
        err instanceof ApiError && err.status === 429
          ? t("errors.rateLimited")
          : t("errors.generic"),
      );
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("dialog.title")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-3.5">
          <div className="grid gap-1.5">
            <label
              htmlFor="error-type"
              className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              {t("dialog.errorType")}
            </label>
            <select
              id="error-type"
              value={errorType}
              onChange={(e) => setErrorType(e.target.value as ErrorType)}
              className="min-h-11 w-full rounded-[3px] border border-border bg-background px-2.5 py-2 text-base"
            >
              {ERROR_TYPES.map((value) => (
                <option key={value} value={value}>
                  {t(`errorTypes.${value}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="suggested"
              className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              {t("dialog.suggested")}
            </label>
            <input
              id="suggested"
              type="text"
              value={suggested}
              onChange={(e) => setSuggested(e.target.value)}
              maxLength={512}
              className="min-h-11 w-full rounded-[3px] border border-border bg-background px-2.5 text-base"
            />
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="notes"
              className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              {t("dialog.notes")}
            </label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={512}
              className="min-h-20"
            />
          </div>

          {message && (
            <p role="alert" className="m-0 text-sm text-destructive">
              {message}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              {t("dialog.cancel")}
            </Button>
            <Button type="submit" disabled={submitting}>
              {t("dialog.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
