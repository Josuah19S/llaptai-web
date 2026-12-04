# AGENTS.md — llaptai-web

Web **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui** de LlaptAI (Traductor ES↔JQR, Chat con LLM y Diccionario de lemas) que consume la API HTTP de `llaptai-backend` (FastAPI en HF Space). i18n ES/EN/JAQARU, tema "Textilería roja de Yauyos" light/dark, mobile-first desde 360px, sesiones solo en `localStorage`. Deploy en Vercel. Los mockups de diseño viven en `mockups/` (local, gitignored). Fuente de verdad: `openspec/`.

## Comandos

```bash
npm install                        # instalar dependencias
npm run dev                        # dev server (http://localhost:3000)
npm run lint                       # ESLint
npm run typecheck                  # tsc --noEmit
npm test                           # tests unitarios (Vitest + Testing Library)
npm run test:e2e                   # tests E2E (Playwright + axe, backend mockeado)
npm run build                      # build de producción
npm run format                     # Prettier --write .
npx -y @fission-ai/openspec@1.16.0 validate --all   # validar specs
pre-commit install                 # activar git hooks (ejecutar una vez)
```

Antes de cerrar un cambio: `npm run lint && npm run typecheck && npm test && npm run build && npx -y @fission-ai/openspec@1.16.0 validate --all`.

## Arquitectura

```
app/
  globals.css
  [locale]/             # layout.tsx, page.tsx y rutas: translate/, chat/, dictionary/
components/
  chat/ translate/ dictionary/ layout/ ui/   # ui/ = shadcn generado
i18n/                   # routing.ts, navigation.ts, request.ts
lib/                    # api.ts, sessions.ts, theme.ts, i18n/messages/
hooks/                  # hooks de cliente (useSessions, ...)
types/                  # tipos compartidos (contrato API)
tests/                  # unit (Vitest) + e2e/ (Playwright)
public/
```

Estado solo en `localStorage` (sin auth ni DB en servidor). La web consume la API de `llaptai-backend`; no implementa lógica de traducción ni LLM.

## Contrato API (resumen)

- `GET /health` (sin key) · `GET /languages` · `GET /models` (puebla el selector del chat; **no hardcodear IDs**)
- `POST /translate` (text ≤ 512, `src`/`tgt` ∈ `spa_Latn|jqr_Latn`) · `POST /generate`
- `POST /chat` (mensaje ≤ 1500, reply ≤ 2000, historial ≤ 20, request ≤ 32 KB)
- `POST /dictionary` (query ≤ 64, máx. 20)
- `POST /feedback` (`error_type` ∈ `ortografia|sufijacion|vocabulario|sentido`)
- Auth: header `X-API-Key` con `NEXT_PUBLIC_APP_API_KEY`
- Errores: `{"error":{code,message,details?}}` con HTTP coherente; exceso → 422 `INPUT_TOO_LONG`

## Convenciones

- **KISS**: la solución más simple que funcione; sin abstracciones preventivas.
- Sangría **2 espacios**; identificadores en inglés; comentarios y mensajes de usuario en **español**.
- Conventional Commits; ramas `feat/…`, `fix/…`.
- **El agente no hace commit/push**: el Kanban y los merges los gestiona el autor.
- Los mensajes i18n viven en `lib/i18n/messages/`; el locale `jqr` es cobertura parcial con fallback `es` — las traducciones al jaqaru las redacta el autor.
- `prefers-reduced-motion` respetado; mobile-first desde 360px; touch targets ≥ 44px; inputs a 16px.
- ESLint corre en CI y en el hook local de pre-commit (`npx eslint --fix`); Prettier + gitleaks + whitespace/EOF también en pre-commit.

## Seguridad

- `NEXT_PUBLIC_APP_API_KEY` es **pública por diseño** (viaja en el bundle; la protege el rate limit del backend).
- **NUNCA** poner `ADMIN_API_KEY` ni service keys de Supabase en la web.
- La web **nunca** llama a `GET /feedback` (reservado a `X-Admin-Key`).
- `gitleaks` en pre-commit evita commitear secretos.

## No hacer

- No hardcodear IDs de modelo LLM (usar `GET /models`) ni secretos.
- No commitear `.env*` (solo `.env.example`).
- No implementar streaming, auth de usuarios ni lectura de feedback (non-goles del proyecto).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
