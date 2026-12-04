# Especificación: i18n y Tema

## Purpose

Internacionalización de la interfaz (ES default + EN + JAQARU, `next-intl`) y tema "Textilería roja de Yauyos" (light/dark, tokens CSS del prompt §7) con animaciones cuidadas que respetan `prefers-reduced-motion`.

## Requirements

### Requirement: locales

Locales `es` (default), `en`, `jqr` con `next-intl`; el catálogo `jqr` se puebla con coincidencias exactas del vocabulario jaqaru (palabras sueltas) y el resto cae a `es`; archivos `lib/i18n/messages/<locale>.json`; fallback `es`; **todo texto visible pasa por traducción** (sin strings hardcodeados), incluidas claves de diccionario, feedback y banner experimental.

#### Scenario: cambio de idioma

- **WHEN** el usuario cambia a `jqr` con el `LocaleSwitcher`
- **THEN** la interfaz se muestra en jaqaru y las claves sin traducción caen al fallback `es`

### Requirement: theme

Tokens CSS del tema (variables en `:root` y `.dark`); el tema inicial es **light** salvo preferencia guardada en localStorage (`prefers-color-scheme` se ignora); toggle persistido en localStorage; contraste **WCAG AA** en ambos modos.

#### Scenario: primera visita

- **WHEN** un usuario abre la web por primera vez (sin preferencia guardada)
- **THEN** el tema inicial es light, sin importar el tema de su sistema

#### Scenario: cambio de idioma conserva el tema

- **WHEN** el usuario con tema dark guardado cambia de idioma con el LocaleSwitcher
- **THEN** la interfaz sigue en dark (el shell re-aplica el tema guardado al remontar el layout)

### Requirement: animations

Animaciones básicas (framer-motion/CSS): fade/slide de mensajes, typing dots, flip del swap, skeletons, transición de tema y de vistas; **`prefers-reduced-motion` desactiva las animaciones no esenciales**.

#### Scenario: reduced motion

- **WHEN** el SO indica `prefers-reduced-motion: reduce`
- **THEN** las animaciones se minimizan sin perder funcionalidad
