# Auditoría de accesibilidad visual — `¿Cómo vivimos?`

**Estándar de referencia:** WCAG 2.2 AA
**Alcance:** auditoría visual completa (contraste, foco, estados, motion, tamaños)
**Fuente:** export ZIP del 20/05/2026 — `styles.css` (1.312 líneas) + JSX de componentes
**Método:** cálculo de luminancia relativa WCAG sobre los 14 tokens de la paleta, mapeo contra los usos reales en CSS/JSX, revisión de estados interactivos en JSX.

> **Nota previa.** Esta auditoría se basa en el código estático. No se ha podido inspeccionar el render en navegador real ni con herramientas de teclado, lectores de pantalla o zoom. Issues marcados con `[verificar render]` requieren prueba visual una vez aplicado el fix.

---

## Resumen ejecutivo

| Severidad | Nº | Categoría |
|---|---|---|
| 🔴 **Crítico** | 6 | Texto que falla AA + ausencia total de `:focus-visible` + motion sin opt-out |
| 🟠 **Alto** | 5 | Bordes de cards/dividers muy por debajo de 3:1 + naranja en superficies |
| 🟡 **Medio** | 4 | Targets táctiles pequeños, iconos sin alternativa textual, tamaños de meta |
| 🟢 **Bajo** | 3 | Refinamientos, sin bloqueo de conformidad |

**Los 3 focos que ya habíais detectado están confirmados con datos:**

- Grises (`--muted-2`): falla AA con ratio **2.35:1**.
- Flechas/chevrones: usan `--muted` que sí pasa como texto (4.62:1) pero falla a 3:1 cuando se usan como elementos gráficos finos (ver Issue #10).
- Naranja `--accent`: **2.86:1** sobre `--bg`. Falla AA tanto para texto pequeño como para componentes UI.
- Bordes con `--rule` y `--rule-soft`: ratios entre **1.22 y 1.73** sobre los tres fondos. Muy por debajo del mínimo 3:1.

---

## 🔴 CRÍTICOS

### Issue #1 — `--muted-2` (#9c9c98) es invisible para muchos usuarios

- **Ratio:** 2.35:1 sobre `--bg` ❌ (mínimo AA: 4.5:1 texto / 3:1 large)
- **Dónde se usa:**
  - `.topbar .brand .sep` — separador entre brand y nombre de ámbito
  - `.home-hero .meta .row .k` — etiquetas de metadatos del hero ("EDICIÓN", "SAMPLE", etc.)
  - `.delegation-line .axis` — etiquetas del eje del continuum
  - `.accept-progression .arrow-line` (gradient start)
  - `.delegation-line` (gradient end)
- **Fix sugerido:**
  - Para texto: subir el token a **#7a7a78** (ratio 3.45:1 — todavía falla AA estricto pero pasa para texto large ≥18pt) o mejor a **#6a6a68** = `--muted` (4.62:1, pasa AA).
  - Si lo que se quiere preservar es la jerarquía visual entre `--muted` y `--muted-2`, eliminar el segundo nivel: usar `--muted` para todos los casos de texto y reservar `--muted-2` solo para elementos puramente decorativos (no texto, no UI funcional).
  - En los gradientes (`accept-progression`, `delegation-line`), el problema es menor porque son decorativos, pero si la flecha al final tiene función semántica, debería partir desde un color con ratio ≥3:1.

### Issue #2 — Naranja `--accent` (#ff4a2b) sobre `--bg` falla AA en texto y UI

- **Ratio:** 2.86:1 sobre `--bg` ❌ / 3.35:1 sobre `--surface` ⚠️ (pasa large pero falla normal)
- **Dónde se usa como TEXTO (crítico):**
  - `.home-hero h1 .qmark` — interrogante naranja gigante (~14vw): aunque sea texto grande, en este tamaño la lectura no es el problema; **pero** si alguna marca `<em>` o decorativa naranja aparece en texto corrido, falla.
  - `.barchart .bar-label .pct` — porcentajes (16px) ❌
  - `.bigstat .num sup` — superíndice (18px) ⚠️ borderline para large
  - `.ring-stat .ring-val span` — "%" pequeño (11px) ❌
  - `.related-bar-row.is-focus .related-bar-pct` (15px) ❌
- **Dónde se usa como ELEMENTO UI (3:1):**
  - `.filter-bar .filter-label::before` — cuadrado indicador ❌
  - `.col ul.argument li::before` — guion antes de cada bullet (12px × 1px) ❌
  - `.entry::before` (3px de altura, top de la card) ❌
  - `.stub-list li::before` — bullets de listas ❌
  - `.bar-fill` y `.related-bar-fill` (en estado focus): el patrón rayado mezcla `--accent` con casi-negro, lo que sube el ratio promedio, pero los píxeles claros siguen a 2.86:1.
- **Fix sugerido:**
  - **Definir un naranja "texto" oscuro** además del actual. Por ejemplo `--accent-text: #c8341c` (ratio 4.5:1 sobre `--bg`, ✅ AA texto normal) y reservar `--accent: #ff4a2b` solo para fondos grandes y elementos decorativos.
  - Aplicar `--accent-text` en: `.pct`, `.qmark` (si se mantiene en cuerpo de texto), `.ring-val span`, `sup`, `.related-bar-pct.is-focus`.
  - Para los bullets/indicadores tipo `::before` y la línea `.entry::before` (3px): aumentar grosor a 4px ayuda perceptualmente pero **no resuelve el contraste**. La opción sólida es usar `--ink` y reservar el naranja solo para el estado hover/active.

### Issue #3 — Texto `--bg` (#ededeb) sobre `--accent` (#ff4a2b) falla AA

- **Ratio:** 2.86:1 ❌ (mismo número que el inverso, por simetría)
- **Dónde se usa:**
  - `.related-tag` (badges al lado del toggle "Ver datos relacionados")
  - `.col .thesis em` — palabras destacadas con fondo naranja en las tesis
  - `.quote.expert .attr .tag` — etiqueta "EXPERTA" en quotes
  - `.extra-quote.expert .attr .tag`
  - `.anchor:hover` / `.anchor.is-active` — al hacer hover sobre datos anclados
- **Fix sugerido:**
  - Cambiar el texto a `--ink` (negro). Ratio sube a **5.91:1** ✅ AA.
  - Esto es coherente con lo que ya hacéis en `.accept-grid .head-cell.h4` (negro sobre naranja, que sí cumple).
  - Tip de marca: si visualmente el negro sobre naranja resta a la "vibra editorial", una alternativa intermedia es usar fondo naranja con borde negro 2px y texto negro — pero el cambio de color de texto a negro es el mínimo necesario.

### Issue #4 — Bordes de cards y dividers indistinguibles del fondo

- **`--rule` (#c5c5bf) sobre `--bg`:** 1.48:1 ❌
- **`--rule-soft` (#d8d8d3) sobre `--bg`:** 1.22:1 ❌ (prácticamente invisible)
- **`--rule` sobre `--surface`:** 1.73:1 ❌
- **WCAG 1.4.11 Non-text Contrast exige 3:1** para componentes UI y estados que comunican información (bordes que delimitan una card son UI funcional, no decoración).
- **Dónde se usa (selección):**
  - `.entry`, `.quote`, `.extra-quote`, `.chip` — bordes de todas las cards
  - `.filter-bar` (border-bottom)
  - `.stub-block` (border 1px solid `--rule-soft`)
  - `.quote .attr` (border-top `--rule-soft`)
  - `.col .thesis-sub` (border-top `--rule-soft`)
  - `.col ul.argument li` (border-top dashed `--rule-soft`)
  - `.barchart .source` (border-top `--rule-soft`)
  - `.related-source` (border-top dashed `--rule-soft`)
  - `.ambito-foot` (border-top `--rule-soft`)
- **Fix sugerido:**
  - Subir `--rule` a **#a8a8a3** (ratio 3.01:1 sobre `--bg`, ✅ pasa mínimo UI). Si visualmente es demasiado fuerte, **#b0b0aa** (ratio 2.85:1) sigue sin pasar; el límite está realmente en el #a8.
  - Subir `--rule-soft` a **#b5b5b0** (ratio 2.66:1 — todavía falla; para llegar a 3:1 hay que ir a `#a8a8a3`). Es decir, **el sistema de dos niveles de borde es inviable bajo AA** sobre `--bg`; solo cabe uno.
  - **Alternativa que preserva la jerarquía visual:** mantener un solo color de borde (`--rule = #a8a8a3`) y diferenciar mediante grosor (1px vs 2px) o estilo (solid vs dashed). Los dashed siguen necesitando 3:1 de contraste.
  - **Caso especial cards sobre fondo blanco** (`.quote`, `.extra-quote`): si la card sí necesita una distinción suave, otra opción es eliminar el borde y usar **`box-shadow: 0 0 0 1px #a8a8a3`** o un fondo `var(--surface)` claramente diferente del entorno. Pero el ratio mínimo sigue siendo 3:1 con el fondo *contenedor*, no con el fondo de la card.

### Issue #5 — Ausencia total de `:focus-visible` en elementos interactivos

- **Búsqueda en CSS:** `0 reglas` para `:focus`, `:focus-visible`, `outline` (salvo `outline:none` en el panel de tweaks, que es un componente interno).
- **Elementos interactivos sin estado de foco:**
  - `.topbar .brand`, `.topbar .crumbs button`
  - `.entry` (la card entera es clickable)
  - `.chip`
  - `.related-toggle`
  - `.pagefoot button`
  - `.anchor`
  - `.ambito-entry`
  - Cualquier `<a>` (`a { color: inherit; text-decoration: none; }` además elimina indicación visual del link)
- **WCAG 2.4.7 Focus Visible (AA) — falla.**
- **WCAG 2.4.11 Focus Not Obscured (AA, nuevo en 2.2) — no verificable, pero el sticky topbar con `z-index:50` puede ocultar el foco si no hay scroll-margin.**
- **Fix sugerido:**
  ```css
  /* Estilo de foco global y consistente */
  :where(button, a, [role="button"], [tabindex]):focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 3px;
    /* O un anillo con accent para diferenciar de border */
    /* box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent); */
  }
  ```
  - Si se usa `--accent` como foco (2.86:1 sobre `--bg`), **no cumple 3:1**. Usar `--ink` (16.89:1) o un naranja oscurecido.
  - El componente `.focusable.is-focused` ya tiene `box-shadow: 0 0 0 2px var(--accent)`, pero está pensado para el flujo de "focus mode" interno, no para foco de teclado. Falla por el mismo ratio.
  - **Verificar en cada componente que el foco no queda tapado por el topbar sticky** (scroll-margin-top en encabezados de secciones).

### Issue #6 — Motion sin opt-out (`prefers-reduced-motion`)

- **Animaciones encontradas:**
  - `@keyframes pulse` — dot pulsante en topbar y en `.stub-state-dot`, `1.6s infinite` → animación continua, alto riesgo para usuarios con sensibilidad vestibular o TDAH.
  - `@keyframes pageIn` — entrada de cada página (translateY + fade)
  - `@keyframes relatedIn` — apertura del panel de datos relacionados
  - Transición de barra (`.bar-fill`, `.related-bar-fill`) de **1300–1400ms** con easing exagerado
- **WCAG 2.3.3 Animation from Interactions (AAA, no obligatorio en AA)** pero **WCAG 2.2.2 Pause, Stop, Hide (A, obligatorio)** sí aplica al dot pulsante continuo: cualquier animación que dure más de 5 segundos y se reproduzca en paralelo con otro contenido debe poder pausarse.
- **El pulse infinito incumple SC 2.2.2 A** — esto es más grave que AA.
- **Fix sugerido:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    .topbar .brand .dot,
    .stub-state-dot { animation: none; }
  }
  ```
  - Para el dot pulsante: además de respetar la media query, considerar una versión "estática" del indicador (un punto sólido sin animación) cuando esté activo, ya que la información que comunica ("live") puede transmitirse con presencia/color, no requiere movimiento.

---

## 🟠 ALTOS

### Issue #7 — `--muted` sobre `--bg-soft` falla AA texto normal

- **Ratio:** 4.18:1 ❌ (mínimo 4.5:1)
- **Dónde:** previsiblemente texto de muted dentro de bloques con fondo `--bg-soft` — `.related-block-quotes` (cuando hay `.attr` muted dentro) y posibles meta dentro de `.stub-block`. **[verificar render]**: hay que comprobar en navegador si efectivamente alguna instancia de `--muted` cae sobre `--bg-soft`.
- **Fix:** sobre fondos más oscuros (`--bg-soft`, `--bg-deep`) usar **`--ink-soft`** o un muted alternativo `#5e5e5c` (ratio 5.0:1). Si la jerarquía requiere algo más claro que `--ink-soft`, definir `--muted-on-soft: #5e5e5c`.

### Issue #8 — `--accent` (#ff4a2b) sobre `--surface` (blanco)

- **Ratio:** 3.35:1 ⚠️ pasa AA solo como texto large o como UI; falla texto normal.
- **Dónde:** mismos usos del Issue #2 cuando ocurren dentro de cards blancas: `.quote` con anchor naranja, bullets de listas dentro de related-band, etc.
- **Fix:** la solución del Issue #2 (token `--accent-text` oscuro) cubre también este caso.

### Issue #9 — Subrayado dinámico de `.entry .title` es la única señal de hover

- El título de cada entry se subraya al hacer hover con un gradient en 360ms.
- **Problema mixto:** (a) usuarios sin hover (táctil, teclado) no ven nunca este estado; (b) sin `:focus-visible` no hay equivalente teclado del hover.
- El elemento parece visualmente un texto plano sin afordancia clara de "clicable" en estado reposo.
- **Fix:**
  - Añadir `:focus-visible` que active el mismo estado que `:hover`.
  - Considerar un microindicador permanente en reposo (flecha visible pequeña, no solo al hover) — la flecha `.arr` ya existe pero está casi invisible por `--muted` 1px.

### Issue #10 — Flecha `.arr` (1px de alto) en `.entry` y `.ambito-cta`

- La flecha decorativa es **una línea de 1px de alto con color `--muted` (#6a6a68)**.
- Sobre `--bg`: ratio 4.62:1 ✅ como color. **Pero**: una línea de 1px sobre 7px de "punta" en diagonal es un elemento gráfico tan fino que perceptualmente desaparece, especialmente en pantallas de baja densidad o con reflejo.
- **WCAG 1.4.11** considera el contraste del elemento *adyacente al color del fondo*, sin importar grosor — formalmente pasa. **Pero el problema es perceptual real.**
- **Fix:**
  - Subir grosor a `2px` (height: 2px en `.arr`, `border-top/right: 2px` en el `::after`).
  - O usar SVG con caps redondos a un tamaño mayor.
  - En hover ya pasa a `--ink` (16.89:1), pero como dijimos: sin focus, sin estado teclado.

### Issue #11 — Heading celdas del accept-grid con fondos personalizados

- `.head-cell.h3 { background: #6a3a2e; }` (marrón) con `.step` en `--muted-2` (#9c9c98).
- **Ratio muted-2 sobre #6a3a2e: 3.38:1** ❌ falla AA texto normal (es `.step` de las cabeceras, 10px en mayúsculas).
- **Fix:** subir el color de `.head-cell .step` a `--rule` (#c5c5bf) o más claro. Con `#c5c5bf` sobre `#6a3a2e` ≈ 5.6:1 ✅.

---

## 🟡 MEDIOS

### Issue #12 — Tamaños táctiles por debajo del mínimo WCAG 2.2 SC 2.5.8 (24×24 CSS px)

- `.topbar .crumbs button` — padding `5px 10px` con texto 11px → aprox **21×21 px** ❌
- `.chip` — padding `6px 10px`, texto 11px → aprox **24×24 px** ✅ borderline (verificar en render)
- `.stub-state-dot` (10px), `.delegation-line .stop` (13×13) — son decorativos, no clicables, ok.
- `.related-chev` — 22×22 ❌
- `.entry .num .arr` (1px) — no es clicable individualmente, la card entera sí lo es.
- **WCAG 2.2 SC 2.5.8 Target Size (Minimum)** es **AA**, 24×24 CSS px o "exception spacing" (espacio alrededor que llegue a 24×24).
- **Fix:**
  - Crumbs del topbar: aumentar padding a `8px 12px` mínimo → ~28×28.
  - `.related-chev`: pasar a 28×28 o mantener 22×22 si el padding del contenedor `.related-toggle` (`18px 20px`) deja suficiente "exception spacing" alrededor — formalmente lo cumple por el hit area del toggle entero, pero conviene revisar.

### Issue #13 — Iconos y elementos puramente gráficos sin `aria-label` ni texto alternativo

- `.entry .num .arr` — flecha decorativa, ok como `aria-hidden`.
- `.filter-label::before` — cuadrado naranja, decorativo, ok.
- `.stub-state-dot`, `.topbar .brand .dot` — comunican estado ("live", "wip"). Si transmiten información, **necesitan texto alternativo** o el estado debe estar expresado en otro lugar accesible.
- `.related-tag` ("DATOS RELACIONADOS") — es texto, ok.
- **Verificar en JSX:** los SVG decorativos del tweaks-panel ya tienen `aria-hidden="true"`. Bien. Pero los dots `.dot`/`.stub-state-dot` se renderizan como `<span>` sin texto adyacente que aclare el estado — **[verificar render]**.
- **Fix:**
  - Si el dot pulsante junto a "LIVE" significa "sesión en vivo", el texto "LIVE" ya lo dice; el dot puede ir `aria-hidden`.
  - Si en `.stub-state-headline` no hay texto que comunique el estado y solo está el dot pulsante, añadir texto invisible o `aria-label` al contenedor.

### Issue #14 — Tamaños de fuente muy pequeños en metadatos

- `.topbar` font-size: **11px**
- `.eyebrow`: **10.5px**
- `.barchart .bar-axis`: **9.5px** ⚠️ muy pequeño
- `.delegation-line .stop-label .role`: **10px**
- WCAG no impone un mínimo absoluto, pero combinado con `text-transform: uppercase` y `color: var(--muted)` la legibilidad para personas con baja visión, présbicia o lectura rápida queda comprometida. **WCAG 1.4.4 Resize Text (AA)** exige que el texto se pueda ampliar al 200% — verificar que no se rompa el layout.
- **Fix sugerido:**
  - Mínimo recomendado: 11px para metadatos, 12px para texto secundario.
  - Subir `.bar-axis` a 10.5px y comprobar que el zoom 200% no rompa los grids.

### Issue #15 — `::selection` con verde lima sobre negro

- `::selection { background: var(--ink); color: var(--accent-3); }` — el verde lima (#b8ff5a) sobre negro da 16.49:1 ✅
- Pero el verde lima por sí mismo es **muy saturado** y puede ser molesto perceptualmente para personas con sensibilidad. Es una decisión estilística, no un fallo formal de WCAG.
- **Fix opcional:** considerar usar `--accent-2` (peach) o blanco para selección. No es bloqueante.

---

## 🟢 BAJOS / Refinamientos

### Issue #16 — Líneas guía verticales (background-image de body)

- Las líneas de 1px con `color-mix(in oklab, var(--ink) 5%, transparent)` son extremadamente sutiles. No es problema de accesibilidad (decoración pura), pero pueden interferir con la legibilidad en zoom alto o pantallas de tinta electrónica.
- **Fix:** ya las ocultáis en `@media (max-width: 700px)`. Considerar también hacerlo con `@media (prefers-reduced-motion: reduce)` o `prefers-contrast: more`.

### Issue #17 — `prefers-contrast: more` no contemplado

- Para usuarios con preferencia de alto contraste, el sistema actual no ofrece refuerzo.
- **Fix:**
  ```css
  @media (prefers-contrast: more) {
    :root {
      --muted: #4a4a48;
      --muted-2: #5e5e5c;
      --rule: #8a8a85;
      --rule-soft: #8a8a85;
    }
  }
  ```

### Issue #18 — Links sin subrayado visible (`a { color: inherit; text-decoration: none; }`)

- Si hay `<a>` reales en el contenido markdown (ver `md.jsx`), no son distinguibles del texto plano.
- **WCAG 1.4.1 Use of Color (A)** exige que el color no sea el único indicador.
- **Fix:** revisar el renderizado de markdown en `md.jsx` y aplicar al menos `text-decoration: underline; text-decoration-color: var(--accent);` para links en contenido de cuerpo, o un patrón visual claro distinto.

---

## Priorización para sprint

Si tuviera que escalonar el trabajo:

**Sprint 1 (bloqueantes AA, ~1-2 días):**

1. Issue #5 — Añadir `:focus-visible` global *(impacto mayor, esfuerzo bajo)*
2. Issue #6 — `prefers-reduced-motion` + pausar el dot infinito *(SC 2.2.2 nivel A)*
3. Issue #1 — Subir `--muted-2` a algo legible (o eliminarlo y usar `--muted`)
4. Issue #2 + #3 — Token `--accent-text` oscuro + cambiar texto sobre naranja a negro

**Sprint 2 (bordes y estructura visual, ~2-3 días):**

5. Issue #4 — Unificar `--rule` / `--rule-soft` y subir a #a8a8a3 mínimo
6. Issue #11 — Color de `.step` en accept-grid `.h3`
7. Issue #7 — Definir variante muted para fondos no-`--bg`

**Sprint 3 (refinamientos):**

8. Issues #9, #10, #12, #13, #14 — afordancias, targets táctiles, alt-text en dots
9. Issues #16, #17, #18 — preferencias de usuario, links

---

## Tabla completa de ratios calculados

| FG | BG | Ratio | Verdict | Uso |
|---|---|---|---|---|
| `--ink` | `--bg` | 16.89:1 | ✅ AAA | Texto principal |
| `--ink-soft` | `--bg` | 12.24:1 | ✅ AAA | Body, blurb, listas |
| `--muted` | `--bg` | 4.62:1 | ✅ AA | Eyebrow, meta, breadcrumbs |
| `--muted-2` | `--bg` | **2.35:1** | ❌ FAIL | Sep, .k, axis |
| `--ink` | `--surface` | 19.80:1 | ✅ AAA | Texto en cards blancas |
| `--ink-soft` | `--surface` | 14.35:1 | ✅ AAA | Body en cards |
| `--muted` | `--surface` | 5.42:1 | ✅ AA | Attr en quote cards |
| `--ink-soft` | `--bg-soft` | 11.06:1 | ✅ AAA | Stub-block |
| `--muted` | `--bg-soft` | **4.18:1** | ❌ FAIL texto | (verificar usos reales) |
| `--accent` | `--bg` | **2.86:1** | ❌ FAIL | Bullets, %, qmark |
| `--accent` | `--surface` | **3.35:1** | ⚠️ FAIL texto normal | En cards blancas |
| `--bg` | `--accent` | **2.86:1** | ❌ FAIL | Texto sobre naranja |
| `--ink` | `--accent` | 5.91:1 | ✅ AA | Head-cell.h4 |
| `--bg` | `--ink` | 16.89:1 | ✅ AAA | Chips activos |
| `--accent-3` | `--ink` | 16.49:1 | ✅ AAA | Pagefoot hover |
| `--rule` | `--bg` | **1.48:1** | ❌ FAIL | Bordes de cards |
| `--rule-soft` | `--bg` | **1.22:1** | ❌ FAIL | Dividers soft |
| `--rule` | `--surface` | **1.73:1** | ❌ FAIL | Bordes quote cards |
| `--rule-soft` | `--surface` | **1.43:1** | ❌ FAIL | Border-top quote |
| `--rule` | `--bg-soft` | **1.34:1** | ❌ FAIL | Bordes en related |
| `--muted-2` | `#6a3a2e` | **3.38:1** | ❌ FAIL texto | Head-cell.h3 .step |
| `--ink` | `--accent-2` | 14.59:1 | ✅ AAA | Anchor normal |

---

## Lo que NO se ha podido auditar desde el código

Estas verificaciones requieren navegador real o herramientas de test:

- **Orden de tabulación** y trampas de foco (probablemente ok porque no hay modales custom, pero el panel `tweaks-panel.jsx` sí gestiona foco manualmente — revisar).
- **Zoom al 200% y 400%** — no se ha podido comprobar que el layout no se rompa.
- **Lectura con NVDA / VoiceOver** — la estructura semántica (`<button>` vs `<div onClick>`, headings en orden, `<main>`, `<nav>`) requiere inspeccionar JSX página por página.
- **Foco no ocultado por topbar sticky** (SC 2.4.11 AA, nuevo en WCAG 2.2).
- **Renderizado real de fuentes** (`Switzer` puede no cargarse y caer en system-ui, lo que cambia métricas).

**Recomiendo complementar esta auditoría con:**

- Tests automáticos (axe DevTools, Pa11y, Lighthouse) en cada página renderizada.
- Pase manual con teclado únicamente para verificar foco y orden.
- Pase con lector de pantalla en al menos una página completa de insight.
