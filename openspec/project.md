# LlaptAI Web — Project

## Project Overview

Web **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui** para la revitalización digital del jaqaru: **Traductor** ES↔JQR, **Chat** con LLM y **Diccionario** de lemas. Consume la API HTTP de `llaptai-backend` (FastAPI en HF Space, desplegado y verificado con smoke test). i18n ES/EN/JAQARU (`next-intl`), tema "Textilería roja de Yauyos" light/dark, **mobile-first desde 360px**. Sesiones solo en `localStorage` (sin auth ni DB). Deploy en **Vercel**.

**Fuente de requisitos:** instrumento aplicado a lingüistas y estudiantes (n=8) — `tesis-isw/temp/Consolidado_Requisitos_LlaptAI.md`. Los requisitos se citan como RF-xx/RNF-xx/RCL-xx.

## Goals

- MVP desplegable en Vercel del artefacto 3 (software web) de la tesis LlaptAI.
- UI fiel a los mockups aprobados (§13 del prompt maestro): 3 alternativas navegables antes de implementar.
- Accesibilidad WCAG AA y responsive mobile-first (360px).

## Non-Goals

- Streaming de respuestas del chat.
- Auth de usuarios, DB ni sesiones en servidor.
- EN o JAQARU como pares de traducción (solo idiomas de interfaz).
- Lectura de feedback desde la web (el backend la reserva a `X-Admin-Key`).
- PWA/offline, barra de botones glotalizados, procedencia dialectal (roadmap).

## Conventions

- **KISS**: la solución más simple que funcione; sin abstracciones preventivas.
- Sangría de **2 espacios**; identificadores en inglés; comentarios y mensajes de usuario en español.
- Convenciones oficiales de OpenSpec: cada requirement con al menos un escenario WHEN/THEN.
- El agente de código no hace commit/push; el Kanban y los merges los gestiona el autor.
