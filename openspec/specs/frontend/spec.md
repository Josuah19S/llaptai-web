# Especificación: Frontend (shell y navegación)

## Purpose

Shell de la aplicación: layout mobile-first, navegación (bottom nav móvil / header desktop), cliente HTTP tipado contra `llaptai-backend` y accesibilidad WCAG AA. Transversal a Traductor, Chat y Diccionario.

## Requirements

### Requirement: app-shell

`AppShell` con header (nav desktop ≥ md, `LocaleSwitcher`, `ThemeToggle`) y `BottomNav` móvil (Chat / Traductor / Diccionario); navegación entre las 3 vistas sin recarga.

#### Scenario: navegación móvil

- **WHEN** el viewport es < md (diseñado desde 360px)
- **THEN** la navegación es el `BottomNav` inferior con touch targets ≥ 44px y el header no muestra nav

### Requirement: mobile-first

Diseño y pruebas desde **360px**; escritorio es la extensión, no al revés. Inputs con `font-size: 16px` (evita zoom automático en iOS); sidebars y filtros son drawers/sheets en móvil.

#### Scenario: input en iOS

- **WHEN** un usuario enfoca un input en un iPhone
- **THEN** el navegador no hace zoom automático (font-size ≥ 16px)

### Requirement: api-client

`lib/api.ts`: fetch wrappers de todos los endpoints con header `X-API-Key`, timeouts y errores tipados `{error:{code,message,details?}}`; sin IDs de modelo hardcodeados.

#### Scenario: input demasiado largo

- **WHEN** el backend responde 422 `INPUT_TOO_LONG`
- **THEN** la UI muestra un mensaje claro (i18n) sin romperse

#### Scenario: backend caído

- **WHEN** el backend no responde (timeout / 503)
- **THEN** la vista muestra un error tipado reintentable, sin stack ni internals

### Requirement: accessibility

WCAG **AA**: contraste, foco visible, roles y labels accesibles, `prefers-reduced-motion` respetado.

#### Scenario: lector de pantalla

- **WHEN** se navega con lector de pantalla
- **THEN** botones e inputs tienen nombre y rol accesibles

### Requirement: health-status

La web consulta `GET /health` y muestra un aviso discreto (no bloqueante) si el modelo no está cargado o el servicio no responde; el chat avisa si `llm_configured` es false.

#### Scenario: modelo caído

- **WHEN** `/health` responde `model_loaded=false` o falla
- **THEN** se muestra un aviso discreto de servicio no disponible sin romper la UI
