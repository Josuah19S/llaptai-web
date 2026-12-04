"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export type BubbleRole = "user" | "assistant" | "error";

// Burbuja de mensaje: usuario a la derecha; asistente a la izquierda con línea
// fina (como el mockup); error tipado en tono destructivo.
export function MessageBubble({ role, content }: { role: BubbleRole; content: string }) {
  const t = useTranslations("chat");
  const isUser = role === "user";
  const isError = role === "error";

  return (
    <div
      className={cn(
        "motion-safe:animate-[msg-in_0.22s_ease-out_both]",
        isUser
          ? "max-w-[86%] self-end rounded border border-border bg-card px-3 py-2 text-right italic"
          : "max-w-[86%] self-start border-l-2 py-2 pr-0 pl-3",
        !isUser && (isError ? "border-destructive" : "border-border"),
      )}
      role={isError ? "alert" : undefined}
    >
      <span className="mb-0.5 block text-[0.62rem] font-bold uppercase tracking-[0.14em] opacity-75">
        {isUser ? t("you") : t("assistant")}
      </span>
      <p
        className={cn(
          "m-0 whitespace-pre-wrap text-[0.95rem] leading-snug",
          isError && "text-destructive",
        )}
      >
        {content}
      </p>
    </div>
  );
}
