# Propuesta: 0001-bootstrap

## Why

La tesis LlaptAI necesita su artefacto web: consumir el backend ya desplegado (HF Space, verificado con smoke test 2026-12-03) con una UI mobile-first, i18n ES/EN/JAQARU y tema textil de Yauyos. Los requisitos provienen del instrumento aplicado a lingüistas y estudiantes (n=8; RF/RNF/RCL) y del prompt maestro `PROMPT_llaptai-web.md`. El modelo es baseline (chrF++ ~14), por lo que la UI debe comunicarlo con un banner experimental persistente y canalizar correcciones vía feedback HITL (RF-05).

## What Changes

- Crea el repositorio `llaptai-web` desde cero (hitos M0→M4 del prompt maestro).
- **Puerta de mockups:** antes de implementar la UI se generan 3 alternativas de diseño navegables (HTML estático en `mockups/`); el autor elige y la decisión se registra en `design.md` (grupo 0 de tareas).
- Nuevas capabilities: `frontend`, `translator`, `chat`, `dictionary`, `i18n-theme`.

### Capabilities affected

- `specs/frontend/spec.md`
- `specs/translator/spec.md`
- `specs/chat/spec.md`
- `specs/dictionary/spec.md`
- `specs/i18n-theme/spec.md`
