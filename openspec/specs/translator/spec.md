# Especificación: Traductor

## Purpose

Vista tipo Google Translate ES↔JQR (único par soportado por el modelo) con banner experimental (modelo baseline, chrF++ ~14), reporte de errores HITL (RF-05) y alternativas del diccionario para palabras únicas (RF-01).

## Requirements

### Requirement: translate-view

Dos paneles; selectores origen/destino limitados a **ES/JQR**; botón **swap** con animación flip; botón Traducir (deshabilitado con texto vacío); copiar resultado; contador de caracteres (≤ 512); muestra `latency_ms`.

#### Scenario: traducción exitosa

- **WHEN** se traduce "casa vieja" ES→JQR
- **THEN** el panel destino muestra el resultado y la latencia, con botón de copiar

#### Scenario: exceso de caracteres

- **WHEN** el texto supera 512 caracteres
- **THEN** el contador lo indica y la UI previene el envío (o muestra el error tipado del backend)

### Requirement: experimental-banner

Banner **persistente** e i18n en la vista: "Resultado experimental — verificar con hablantes o lingüistas" (el modelo es baseline, chrF++ ~14). No se descarta.

#### Scenario: banner visible

- **WHEN** se entra a la vista Traductor
- **THEN** el banner experimental está visible en el idioma de la interfaz

### Requirement: error-report

Botón **Reportar error** en cada resultado → `ErrorReportDialog` (RF-05): tipo (Ortografía/Sufijación/Vocabulario/Sentido) + traducción sugerida opcional → `POST /feedback`; maneja 429 (rate limit 5/min) con mensaje claro.

#### Scenario: reporte enviado

- **WHEN** se reporta un error de sufijación con traducción sugerida
- **THEN** el backend responde `{feedback_id, stored:true}` y la UI confirma el envío

#### Scenario: rate limit

- **WHEN** el backend responde 429 al feedback
- **THEN** la UI informa que se alcanzó el límite sin perder el diálogo

### Requirement: word-alternatives

Si la entrada es una **palabra única**, bajo el resultado se muestran las alternativas del diccionario (vía `/dictionary`) con su categoría gramatical (RF-01, RF-06).

#### Scenario: palabra única

- **WHEN** se traduce "achka" y existen lemas similares
- **THEN** se listan las alternativas con su POS debajo del resultado
