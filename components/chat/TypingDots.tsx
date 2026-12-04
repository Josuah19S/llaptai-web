"use client";

// Tres puntos animados (CSS puro) mientras se espera la respuesta. Sin streaming.
export function TypingDots({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i
            key={i}
            className="size-1.5 rounded-full bg-muted-foreground motion-safe:animate-[blink_1.2s_infinite]"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
