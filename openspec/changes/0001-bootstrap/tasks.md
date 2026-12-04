# Tareas: 0001-bootstrap

## 0. Mockups (puerta — la implementación de UI no arranca sin este grupo completo)

- [x] 0.1 `mockups/a-*`: alternativa 1 (dirección minimalista editorial): 3 vistas (Traductor/Chat/Diccionario) enlazadas, mobile-first 360px + desktop, light/dark, tokens del tema
- [x] 0.2 `mockups/b-*`: alternativa 2 (dirección textilería de Yauyos marcada: patrones/bordes SVG refinados con la vestimenta real del `tesoro-nombres-jaqaru.pdf`)
- [x] 0.3 `mockups/c-*`: alternativa 3 — la dirección original "app móvil nativa" fue reemplazada a pedido del autor por la **fusión editorial + textil**
- [x] 0.4 El autor eligió la alternativa **C (fusión editorial + textil)** tras 5 rondas de feedback; elección y justificación registradas en `design.md`. Los mockups no se suben al repo (gitignored)

## 1. Setup (M0)

- [x] 1.1 Scaffold Next.js (App Router) + TypeScript + Tailwind + shadcn/ui; `package.json`, `tsconfig.json`, `next.config.ts`, `components.json`
- [x] 1.2 ESLint + Prettier + `.env.example` (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_API_KEY`); `.env*` gitignored
- [x] 1.3 CI GitHub Actions (install → lint → typecheck → test → build)
- [x] 1.4 Pre-commit (prettier, eslint, gitleaks, trailing/EOF)
- [x] 1.5 `AGENTS.md` (comandos, arquitectura, contrato API, KISS, 2 espacios, sin commit/push)

## 2. Shell (M1)

- [x] 2.1 Tokens del tema en `globals.css` (formato shadcn) + `lib/theme.ts` (clase `.dark`, light por defecto, persistencia) + `ThemeToggle`
- [x] 2.2 i18n `next-intl` (es/en/jqr, fallback es) + `LocaleSwitcher`
- [x] 2.3 `AppShell` + header + `BottomNav` mobile-first (touch targets ≥ 44px, inputs 16px)
- [x] 2.4 `lib/api.ts` (fetch wrappers, X-API-Key, timeouts, errores tipados) + `types/index.ts`

## 3. Traductor (M2)

- [x] 3.1 `TranslatorPanel` + `LangSelect` + swap con flip + contador 512 + copiar + `latency_ms`
- [x] 3.2 Banner experimental persistente (i18n)
- [x] 3.3 `ErrorReportDialog` → `POST /feedback` (RF-05) con manejo de 429
- [x] 3.4 Alternativas del diccionario para palabra única (RF-01)

## 4. Chat (M3)

- [x] 4.1 `lib/sessions.ts` (localStorage `sessions:v1`, CRUD, cap, cuota) + `hooks/useSessions`
- [x] 4.2 `ChatWindow` + `MessageBubble` + input multilínea + contador 1500 + truncado a 20 mensajes
- [x] 4.3 `TypingDots` (sin streaming) + selector de modelo desde `GET /models` con fallback
- [x] 4.4 `SessionSidebar` / `MobileDrawer` (crear/renombrar/eliminar, título autogenerado)

## 5. Diccionario (M4)

- [x] 5.1 `DictionaryPanel` + `SearchFilters` (pos, exact/fuzzy, dirección; drawer en móvil)
- [x] 5.2 Acciones por lema: traducir / generar ejemplo

## 6. Calidad y deploy (M4)

- [x] 6.1 Vitest + React Testing Library: `ErrorReportDialog`, manejo de `INPUT_TOO_LONG`, `lib/sessions.ts`
- [x] 6.2 Playwright (chat/translate/dictionary) + a11y AA + responsive 360px verificado
- [x] 6.3 Docs (README) + deploy Vercel con preview por PR
