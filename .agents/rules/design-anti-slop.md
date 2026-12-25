---
trigger: glob
globs: "*.html, *.css, *.js"
description: "Reglas de diseño editorial, contraste WCAG 2.2 / APCA, tipografía auto-alojada, motion compositor y DOM seguro."
---

# Regla: Design Anti-Slop y DOM Seguro

- **Tokens obligatorios (`@DESIGN.md`):** Usá las variables CSS de `:root` (`#080808`, `#0D0D0F`, `#141418`, `#1B1B21`, `#F5F5F4`, `#D4D2D0`, `#B2AFAD`, `#D41514`, `#FF7A78`). En la demo `Norte Crudo` (`#E5E8CE`), mantené texto secundario `#3F4F3D` (`6.99:1`, `APCA +75.0`) y botones sólidos `#2D402B`.
- **Sin CDNs externos:** Prohibido agregar `<link>` a `fonts.googleapis.com` / `fonts.gstatic.com` o `<script>`/`<link>` desde `unpkg.com`. Todo se sirve localmente desde `/fonts/`, `/vendor/maplibre/` y `/assets/`.
- **Imágenes AVIF + fallback:** Priorizá `<picture><source type="image/avif"><img src="...webp"></picture>` con `width` y `height` explícitos. El monolito hero usa `fetchpriority="high"`.
- **Glassmorphism y accesibilidad:** Ningún `backdrop-filter` supera `blur(12px)`. Incluir `@media (prefers-reduced-transparency: reduce)` y `@media (forced-colors: active)`.
- **Motion:** Animar solo `transform` y `opacity`, con duración `< 300ms` y salidas ~20 % más rápidas. Envolver `:hover` en `@media (hover: hover) and (pointer: fine)` y animaciones de scroll/parallax en `@media (prefers-reduced-motion: no-preference)`.
- **Mobile & Touch:** `min-height: 100svh; min-height: 100dvh;` en `.hero`, `font-size: 1rem` en inputs móviles, objetivos táctiles `>= 44px` con `gap >= 8px`.
- **Iconos SVG:** Trazo consistente `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- **Cero XSS:** Prohibido `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `setHTML`, `document.write` y manejadores inline `on*=`. Usá `document.createElement`, `textContent`, `replaceChildren` y `popup.setDOMContent(...)`.
- **Copy honesto:** Español argentino natural (voseo), sin clichés de plantillas IA, sin testimonios ni métricas inventadas, y sin tablas de tarifas de agencias externas.
