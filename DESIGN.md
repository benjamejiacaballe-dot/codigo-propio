# DESIGN.md — Código Propio (Stitch Open Spec)

```yaml
spec: stitch-design-v1
brand: Código Propio
theme: Pura Intensidad (Obsidian Black / Chrome Silver / Laser Crimson)
colors:
  bg_deep: "#080808"
  bg_base: "#0D0D0F"
  bg_elevated: "#141418"
  bg_surface: "#1B1B21"
  chrome: "#CDCBCA"
  text_primary: "#F5F5F4"        # 18.36:1 vs #080808 | APCA Lc -101.2
  text_secondary: "#D4D2D0"      # 13.28:1 vs #080808 | APCA Lc -79.4 (>= 75)
  text_muted: "#B2AFAD"          # 9.18:1  vs #080808 | APCA Lc -59.2
  accent: "#D41514"              # CTA fill; white ink 5.36:1 | APCA Lc -79.8
  accent_hover: "#E62221"
  accent_ink: "#FFFFFF"
  accent_text: "#FF7A78"         # 7.92:1 vs #080808 | APCA Lc -52.9 (bold/UI accent)
  demo_norte_crudo:
    bg: "#E5E8CE"
    text_primary: "#243322"      # 10.67:1 | APCA Lc +84.8
    text_secondary: "#3F4F3D"    # 6.99:1  | APCA Lc +75.0
    cta_bg: "#2D402B"            # 8.92:1 con #E5E8CE | APCA Lc -83.1
typography:
  display: "'Archivo Black', 'Archivo Black Fallback', 'Impact', 'Arial Black', sans-serif"
  body: "'Archivo', 'Archivo Fallback', 'Liberation Sans', system-ui, sans-serif"
  mono: "'IBM Plex Mono', 'IBM Plex Mono Fallback', 'DejaVu Sans Mono', ui-monospace, monospace"
  hosting: self-hosted WOFF2 (/fonts/*.woff2, font-display swap)
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  section_y: "clamp(4rem, 8vw, 7rem)"
  max_width: "1320px"
  touch_target_min: "44px"
  touch_gap_min: "8px"
radii:
  sm: "6px"
  md: "10px"
  lg: "16px"
  pill: "999px"
motion:
  ui_max_ms: 280
  exit_ratio: 0.8
  properties_only: [transform, opacity]
  glass_blur_max: "12px"
```

## 1. Visual Theme and Atmosphere
Estética editorial industrial de alto contraste (*Pura Intensidad*). Superficies negro obsidiana mate (`#080808` → `#1B1B21`), líneas finas en cromo satinado y un único acento rojo láser (`#D41514`) reservado para la acción principal, indicadores de estado y bordes de enfoque. Sin degradados violeta/azul genéricos, sin tarjetas flotantes en exceso y sin clichés de plantillas IA. Cada demo dentro de `#ejemplos` conserva su propia piel cromática real del rubro con contraste verificado.

## 2. Color Palette and Roles
- **Superficies (`#080808`, `#0D0D0F`, `#141418`, `#1B1B21`):** Profundidad por escalón tonal en lugar de sombras pesadas.
- **Tipografía (`#F5F5F4`, `#D4D2D0`, `#B2AFAD`):** Jerarquía WCAG 2.2 AA/AAA con lectura descansada en fondos oscuros; `--text-secondary` supera `|Lc| >= 75`.
- **Acento (`#D41514` / `#FF7A78`):** `#D41514` se usa en botones primarios con tinta `#FFFFFF` (`5.36:1`, `Lc -79.8`). `#FF7A78` se usa para texto/cifras destacadas en fondo oscuro (`7.92:1` AAA en `#080808`).
- **Demo `Norte Crudo` (`#E5E8CE`):** Texto secundario `#3F4F3D` (`6.99:1`, `Lc +75.0`) y botones sólidos `#2D402B` (`8.92:1`). Reemplaza tonos salvia claros de bajo contraste.

## 3. Typography Rules
- **100 % auto-alojada:** Sin peticiones a `fonts.googleapis.com` ni `fonts.gstatic.com`. Ocho archivos WOFF2 (`latin` y `latin-ext`) en `/fonts/` con métricas de fallback ajustadas (`size-adjust`, `ascent-override`) para evitar saltos de layout (CLS).
- **Titulares (`Archivo Black`):** Tracking cerrado (`-0.03em` a `-0.045em`), interlineado compacto (`0.87`–`0.98`).
- **Cuerpo (`Archivo` variable 400–700):** Interlineado `1.55`, ancho máximo de lectura `46ch`–`68ch`.
- **Cifras y código (`IBM Plex Mono` 500–600):** `font-variant-numeric: tabular-nums` obligatorio en precios, dólar blue, calculadora ROI y referencias de comprobantes.
- **Formularios móviles:** `font-size: 1rem` (`16px`) en `<input>`, `<select>` y `<textarea>` para impedir auto-zoom en iOS.

## 4. Component Stylings
- **Botones y CMP:** Áreas táctiles mínimas de `44px` con separación `>= 8px`. El banner de cookies usa dos botones **simétricos** (`.btn-cmp`: mismo alto, relleno, peso, borde y contraste) para `Aceptar` y `Rechazar`.
- **Glassmorphism acotado:** `backdrop-filter: blur(12px)` como techo estricto; desactivado y reemplazado por fondos sólidos bajo `@media (prefers-reduced-transparency: reduce)`.
- **Modo alto contraste:** `@media (forced-colors: active)` aplica bordes nítidos (`1px solid CanvasText`).
- **Iconos SVG:** Trazo unificado `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- **Animación y hover:** Solo `transform` y `opacity` (barras ROI con `scaleX(...)`), salidas ~20 % más rápidas que entradas, transiciones `< 300ms`. Hover envuelto en `@media (hover: hover) and (pointer: fine)`; parallax y animaciones de scroll bajo `@media (prefers-reduced-motion: no-preference)`.

## 5. Layout Principles
- **Hero monumental:** `min-height: 100svh; min-height: 100dvh;` con wordmark, monolito AVIF (`fetchpriority="high"`), barra glass acotada y enlace visible desde el primer acceso al **Botón de Arrepentimiento**.
- **Precios unitarios (Baymard 2026):** En `Masa & Cacao` se muestra el valor por unidad (`$6.000 c/u` en caja de 4 y `$5.500 c/u` en caja de 6); en `Núcleo Entrenamiento` el equivalente `$/mes`; en `Valle Calchaquí` el desglose `$/noche` y `$/pers.`.
- **Mobile-first (`390px`):** Tab bar fija inferior (`aria-current="page"` dinámico), bottom sheet con focus trap y restauración de foco, sin scroll horizontal (`overflow-x: clip`).
