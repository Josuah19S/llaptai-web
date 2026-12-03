# Especificación: i18n y Tema

## Purpose

Internacionalización de la interfaz (ES default + EN + JAQARU, `next-intl`) y tema "Textilería roja de Yauyos" (light/dark, tokens CSS del prompt §7) con animaciones cuidadas que respetan `prefers-reduced-motion`.

## Requirements

### Requirement: locales

Locales `es` (default), `en`, `jqr` con `next-intl`; archivos `lib/i18n/messages/<locale>.json`; fallback `es`; **todo texto visible pasa por traducción** (sin strings hardcodeados), incluidas claves de diccionario, feedback y banner experimental.

#### Scenario: cambio de idioma

- **WHEN** el usuario cambia a `jqr` con el `LocaleSwitcher`
- **THEN** la interfaz se muestra en jaqaru y las claves sin traducción caen al fallback `es`

### Requirement: theme

Tokens CSS del tema (variables en `:root` y `[data-theme="dark"]`); respeta `prefers-color-scheme` en la primera visita; toggle persistido en localStorage; contraste **WCAG AA** en ambos modos.

#### Scenario: primera visita en sistema dark

- **WHEN** un usuario con sistema dark abre la web por primera vez
- **THEN** el tema inicial es dark

### Requirement: animations

Animaciones básicas (framer-motion/CSS): fade/slide de mensajes, typing dots, flip del swap, skeletons, transición de tema y de vistas; **`prefers-reduced-motion` desactiva las animaciones no esenciales**.

#### Scenario: reduced motion

- **WHEN** el SO indica `prefers-reduced-motion: reduce`
- **THEN** las animaciones se minimizan sin perder funcionalidad
