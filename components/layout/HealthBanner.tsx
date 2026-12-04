"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { getHealth } from "@/lib/api";

// Aviso de estado discreto bajo el header: consulta /health al montar y solo
// muestra una barra fina si el servicio está caído o alguna capacidad falta.
export function HealthBanner() {
  const t = useTranslations("health");
  const pathname = usePathname();
  const [status, setStatus] = useState<"pending" | "ok" | "down">("pending");
  const [modelLoaded, setModelLoaded] = useState(true);
  const [llmConfigured, setLlmConfigured] = useState(true);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((health) => {
        if (!active) return;
        setStatus("ok");
        setModelLoaded(health.model_loaded);
        setLlmConfigured(health.llm_configured);
      })
      .catch(() => {
        if (active) setStatus("down");
      });
    return () => {
      active = false;
    };
  }, []);

  // Sin respuesta todavía o todo correcto: no ocupa espacio.
  if (status === "pending") return null;

  const messages: string[] = [];
  if (status === "down" || !modelLoaded) messages.push(t("translateUnavailable"));
  if (pathname === "/chat" && !llmConfigured) messages.push(t("chatUnavailable"));
  if (messages.length === 0) return null;

  return (
    <div
      role="status"
      className="border-b border-border bg-muted px-5 py-1 text-[0.68rem] text-muted-foreground md:px-7"
    >
      {messages.join(" · ")}
    </div>
  );
}
