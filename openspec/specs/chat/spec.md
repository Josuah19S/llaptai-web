# Especificación: Chat

## Purpose

Vista tipo ChatGPT con sesiones en localStorage, respondida por el LLM (Huawei MaaS) a través del backend; sin streaming (3 puntos animados mientras espera).

## Requirements

### Requirement: chat-view

Ventana con burbujas usuario/asistente; input multilínea (Enter envía, Shift+Enter salto de línea); contador ≤ 1500 caracteres; al enviar se trunca el historial a los últimos **20 mensajes** (límite del backend).

#### Scenario: envío

- **WHEN** el usuario pulsa Enter con texto válido
- **THEN** el mensaje se envía a `POST /chat` y la respuesta aparece como burbuja del asistente

### Requirement: model-selector

Selector de modelo poblado desde `GET /models` (el backend define `LLM_MODELS`; el primero es default); la web no hardcodea IDs; fallback al default si falla la carga.

#### Scenario: fallo de /models

- **WHEN** `GET /models` falla
- **THEN** el selector usa el modelo default sin romper el chat

### Requirement: typing-indicator

Mientras espera la respuesta: **3 puntos animados**; sin streaming.

#### Scenario: espera

- **WHEN** la respuesta del LLM está pendiente
- **THEN** se muestran los puntos animados y el input permanece usable

### Requirement: sessions

Sidebar de sesiones: **crear, renombrar, eliminar, seleccionar**; título autogenerado desde el primer mensaje del usuario; persistencia en localStorage con esquema versionado `sessions:v1`, cap de tamaño y manejo de errores de cuota; en móvil es un drawer integrado en `SessionSidebar`.

#### Scenario: persistencia

- **WHEN** se recarga la página
- **THEN** las sesiones y sus mensajes se restauran desde localStorage

#### Scenario: cuota llena

- **WHEN** localStorage excede la cuota al guardar
- **THEN** la UI informa el error sin perder la sesión activa
