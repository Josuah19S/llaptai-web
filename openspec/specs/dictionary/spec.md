# Especificación: Diccionario

## Purpose

Búsqueda de lemas jaqaru (RF-06) sobre `/dictionary` del backend (~6 900 lemas): filtros por categoría gramatical, coincidencia exacta/fuzzy y dirección JQR↔ES.

## Requirements

### Requirement: search

Búsqueda con filtros: categoría gramatical (s, v, adj, suf, pref), modo exact/fuzzy (tolerante a errores ortográficos), dirección JQR↔ES; resultados `id, jqr, esp, pos` (máx. 20).

#### Scenario: búsqueda fuzzy

- **WHEN** se busca "achka" sin filtro de POS
- **THEN** se listan los lemas más similares (máx. 20) con su traducción y categoría gramatical

### Requirement: lemma-actions

Al tocar un lema: **traducirlo** (lleva el lema a la vista Traductor) o **generar un ejemplo** (vía `/generate`).

#### Scenario: generar ejemplo

- **WHEN** se pulsa "ejemplo" en el lema "uta"
- **THEN** se muestra el ejemplo generado con la nota de resultado experimental

### Requirement: mobile-filters

Los filtros son un drawer/sheet en móvil.

#### Scenario: filtros en móvil

- **WHEN** el viewport es móvil
- **THEN** los filtros se abren desde un botón como sheet inferior
