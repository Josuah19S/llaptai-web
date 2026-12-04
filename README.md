# LlaptAI Web

Aplicación web de **LlaptAI**: traductor español ↔ jaqaru, chat con un LLM y
diccionario de lemas. Revitalización digital de la lengua jaqaru, con una
interfaz mobile-first inspirada en la textilería roja de Yauyos.

La web **no** implementa la lógica de traducción ni del LLM: consume la API HTTP
de `llaptai-backend` (FastAPI en un Hugging Face Space).

## Vistas

- **Traductor** (`/translate`): traducción español ↔ jaqaru con contador de 512
  caracteres, copiar resultado, latencia y alternativas del diccionario para
  palabras únicas. Incluye el reporte de errores (HITL) y un banner experimental.
- **Chat** (`/chat`): conversación con el LLM con selector de modelo (poblado
  desde `GET /models`) y sesiones guardadas solo en el navegador (`localStorage`).
- **Diccionario** (`/dictionary`): búsqueda de lemas con filtros (categoría,
  modo exacto/fuzzy, dirección) y acciones por lema (traducir / generar ejemplo).

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router) + React 19
- TypeScript
- Tailwind CSS 4 + shadcn/ui
- [next-intl](https://next-intl.dev/) (i18n es / en / jqr)
- Tests: Vitest + React Testing Library (unit) y Playwright + axe-core (E2E)

## Requisitos

- Node.js 22+
- npm

## Setup

```bash
npm install
cp .env.example .env   # y rellena los valores
npm run dev            # http://localhost:3000
```

Variables de entorno (ver `.env.example`):

| Variable                  | Descripción                                         |
| ------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`     | URL base del backend (`llaptai-backend`).           |
| `NEXT_PUBLIC_APP_API_KEY` | API key **pública** de la app (viaja en el bundle). |

## Scripts

| Comando             | Descripción                                                         |
| ------------------- | ------------------------------------------------------------------- |
| `npm run dev`       | Servidor de desarrollo.                                             |
| `npm run lint`      | ESLint.                                                             |
| `npm run typecheck` | Chequeo de tipos (`tsc --noEmit`).                                  |
| `npm test`          | Tests unitarios (Vitest).                                           |
| `npm run test:e2e`  | Tests E2E (Playwright). Requiere `npx playwright install chromium`. |
| `npm run build`     | Build de producción.                                                |
| `npm run format`    | Prettier `--write`.                                                 |

## i18n

- Locales soportados: `es` (por defecto), `en` y `jqr`.
- Los mensajes viven en `lib/i18n/messages/<locale>.json`. Cada locale no
  predeterminado (`en`, `jqr`) se fusiona sobre el español, así que cualquier
  clave ausente **cae al fallback en español**.
- El `jqr` es cobertura parcial: las traducciones al jaqaru las redacta el
  autor. Para añadirlas, edita `lib/i18n/messages/jqr.json` (solo las claves
  nuevas; el resto hereda de `es`).
- Configuración: `i18n/routing.ts` (locales + prefijo), `i18n/request.ts`
  (carga y fusión de mensajes) e `i18n/navigation.ts` (links con locale).

## Arquitectura

```
app/[locale]/           # App Router (layout + rutas translate/chat/dictionary)
components/
  layout/               # AppShell, BottomNav, LocaleSwitcher, ThemeToggle
  translate/ chat/ dictionary/   # vistas
  ui/                   # componentes shadcn generados
lib/                    # api.ts, sessions.ts, theme.ts, i18n/
hooks/                  # hooks de cliente (useSessions)
types/                  # tipos compartidos (contrato de la API)
tests/                  # unit (Vitest) + e2e/ (Playwright)
public/
```

Estado solo en `localStorage` (sin auth ni base de datos en el servidor). El
cliente HTTP tipado (`lib/api.ts`) añade el header `X-API-Key`, timeouts y
errores tipados `{ error: { code, message, details? } }`.

## Testing

- **Unit** (`tests/*.test.ts(x)`): funciones puras de sesiones, `ErrorReportDialog`
  (incluido el 429 de rate limit) y el manejo de `INPUT_TOO_LONG` en el traductor.
- **E2E** (`tests/e2e/*.spec.ts`): traductor, chat y diccionario con el backend
  **mockeado** mediante `page.route()` (determinista, sin red externa), pruebas
  de accesibilidad WCAG AA con axe en las tres vistas y verificación responsive a
  360px. Playwright levanta el build de producción en el puerto 3100.

```bash
npx playwright install chromium   # una sola vez
npm test
npm run test:e2e
```

## Deploy en Vercel

1. Importa el repositorio de GitHub en [Vercel](https://vercel.com/new). Detecta
   Next.js automáticamente (build con `npm run build`).
2. Define las variables `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_APP_API_KEY` en
   **Project Settings → Environment Variables** (Production y Preview).
3. Cada Pull Request genera un **Preview Deployment** automático con su propia URL.

## Seguridad

- `NEXT_PUBLIC_APP_API_KEY` es **pública por diseño**: viaja en el bundle y la
  protege el rate limit del backend.
- **Nunca** pongas `ADMIN_API_KEY` ni service keys (por ejemplo de Supabase) en
  la web.
- `gitleaks` (pre-commit) evita commitear secretos y `.env*` está gitignored;
  solo se versiona `.env.example`.
