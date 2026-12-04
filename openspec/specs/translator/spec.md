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

### Requirement: share-link

`/translate` lee `q`, `src` y `tgt` de la URL (enlace compartido) y reproduce la traducción en esa dirección al montar; un botón "Compartir" copia al portapapeles una URL con `q`, `src` y `tgt` del resultado actual.

#### Scenario: enlace compartido

- **WHEN** se abre `/translate?q=uta&src=jqr_Latn&tgt=spa_Latn`
- **THEN** el panel traduce "uta" en dirección jaqaru→español automáticamente

#### Scenario: copiar enlace

- **WHEN** se pulsa "Compartir" con un resultado visible
- **THEN** se copia una URL que, al abrirla, reproduce la misma traducción

### Requirement: recent-history

Las últimas traducciones se guardan en localStorage (`translations:v1`, máximo 20); la vista muestra una sección discreta "Traducciones recientes" que permite recargar una entrada; se puede borrar el historial.

#### Scenario: reciente reutilizable

- **WHEN** el usuario abre una entrada reciente
- **THEN** el texto y la dirección se cargan y se traducen de nuevo

### Requirement: glottal-input

El Traductor incluye una barra de botones glotalizados (`'`, `''`, `cx`, `tx`, `tz`, `ch`, `nh`, `sh`, `ll`, `ñ` — según `jaqaru-ortography.csv`) bajo los paneles del traductor que inserta el carácter en la posición del cursor, para escribir jaqaru en móvil sin teclado especial (RNF-03). En móvil se muestra en 5 columnas × 2 filas; en desktop en una sola fila.

#### Scenario: insertar apóstrofo

- **WHEN** el usuario pulsa el botón `'` con el cursor al final de "mish"
- **THEN** el texto pasa a ser "mish'"
