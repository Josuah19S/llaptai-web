# Diseño: 0001-bootstrap

## Context

Backend `llaptai-backend` desplegado y verificado en HF Space (smoke test 2026-12-03): `/translate` real (CT2 int8, 63 ms), `/dictionary` fuzzy, `/chat` (glm-5.3 vía MaaS), `POST /feedback` (Supabase), `GET /models` desde `LLM_MODELS`. El frontend consume esa API; no hay nada pendiente en el backend para el MVP.

## Goals

- UI mobile-first (360px) fiel a los mockups aprobados, desplegable en Vercel.
- i18n ES/EN/JAQARU y tema textil light/dark con WCAG AA.
- KISS: cliente HTTP tipado, sesiones en localStorage, sin estado en servidor.

## Non-Goals

Streaming, auth de usuarios, PWA/offline, EN/JQR como pares de traducción, lectura de feedback desde la web.

## Decisions

### Decision: mockups como puerta (grupo 0 de tareas)

3 alternativas de diseño **navegables** en HTML estático (`mockups/`), cada una con las 3 vistas (Traductor/Chat/Diccionario) enlazadas, tokens del tema, mobile-first 360px + desktop y light/dark, en 3 direcciones genuinamente distintas (p. ej. minimalista editorial / textilería de Yauyos marcada / app móvil nativa). El autor revisa las 3 en el navegador y elige (o pide una mezcla); la elección y su justificación se registran aquí antes de implementar. La UI se construye fiel al mockup elegido; por decisión final del autor, los mockups NO se suben al repo: permanecen en local como evidencia de diseño para la tesis (`mockups/` en `.gitignore`).

### Decision: sesiones solo en localStorage

Sin auth ni DB (decisión fija del prompt). Esquema versionado `sessions:v1` con cap de tamaño y manejo de errores de cuota; sincronización entre pestañas opcional (`storage` event). Nada sensible: solo texto de chat.

### Decision: API key pública en el bundle; admin key nunca

`NEXT_PUBLIC_APP_API_KEY` viaja en el bundle por diseño (el backend la trata como key pública con rate limit); la web **nunca** llama `GET /feedback` ni conoce `ADMIN_API_KEY` ni la service key de Supabase.

### Decision: sin streaming

Respuesta única de `POST /chat`; indicador de 3 puntos animados mientras espera. El backend no streamerá y el MVP gana simplicidad.

### Decision: selector de modelos desde `GET /models`

El backend define `LLM_MODELS` (los modelos MaaS cambian con frecuencia); la web no hardcodea IDs y hace fallback al default si `/models` falla.

### Decision: locale `jqr` con fallback `es`

La interfaz en jaqaru es parte del valor de la tesis, pero la cobertura de traducciones será parcial: `next-intl` con fallback `es` para las claves sin traducir.

### Decision: tokens CSS del tema como fuente de verdad

Las variables del prompt maestro (§7) se convierten a HSL para shadcn/ui en `globals.css`; los mockups usan las mismas variables, así la dirección elegida se traslada 1:1 a la implementación.

### Decision: dirección de diseño elegida — C (fusión editorial + textil)

El autor revisó las 3 alternativas navegables y eligió la **C: fusión editorial + textil**. Justificación: combina la legibilidad y sobriedad del lenguaje editorial (serif, líneas finas, blanco generoso, rojo como acento puntual) con los motivos textiles **reales** del pueblo jaqaru como acentos sutiles — el equilibrio exacto que pide el prompt maestro §7 ("motivos textiles sutiles, no recargados"). Los patrones SVG provienen de la investigación sobre la vestimenta real documentada en `tesoro-nombres-jaqaru.pdf` (faja de rombos de la wak'a, franjas de la manta colorada milak kacxa, greca escalonada del q'aqnushu) y se dosifican en solo 3 ubicaciones: banda bajo el header (7px), zigzag en el borde del banner experimental (4px) y franja al pie (6px).

El diseño se refinó en 5 rondas de feedback del autor: (1) traductor con estructura tipo Google Translate y chat tipo LLMs famosos; (2) escala compacta con el historial de mensajes como protagonista del chat; (3) diccionario con una tarjeta por fila; (4) desaturación del uso del color (aprendizaje de la ronda sobre B, aplicado por consistencia); (5) sidebar de sesiones anclado al lateral a todo el alto en desktop y composer extendido a lo ancho. La implementación debe ser fiel a esta versión final del mockup C.
