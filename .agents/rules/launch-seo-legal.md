---
trigger: manual
description: "Checklist de lanzamiento SEO 2026, Open Graph, Schema.org y cumplimiento legal argentino (Leyes 25.326 y 24.240)."
---

# Checklist Manual: Lanzamiento, SEO y Legal (Argentina 2026)

1. **Meta y Open Graph:** Verificar `canonical`, `og:title`, `og:description`, `og:image` con versión (`?v=...`), `og:image:width` (`1200`), `og:image:height` (`630`) y `og:image:alt`.
2. **Schema.org 2026 (`@graph` JSON-LD con `nonce`):** Validar `ProfessionalService`, `Organization`, `BreadcrumbList`, `OfferCatalog` (precios exactos de `PRODUCT.md`) y `FAQPage` conciso. Prohibido declarar `aggregateRating` o reseñas inventadas.
3. **Sitemaps y rastreo:** Confirmar que `/robots.txt` y `/sitemap.xml` respondan dinámicamente con el origen público y que `/arrepentimiento` esté listado en `sitemap.xml`.
4. **Ley 25.326 (Privacidad):** Informar consentimiento libre, expreso e informado, finalidad, titular de la base, derecho de acceso (10 días corridos), rectificación/supresión (5 días hábiles) y aviso de autoridad de control (AAIP).
5. **Botón de Arrepentimiento (Ley 24.240 Art. 34, Res. 424/2020, Disp. 3/2026):** Enlace visible desde el primer acceso en hero, pie de página y bottom sheet; ruta `/arrepentimiento` sin login, con código `AR-CP-YYYYMMDD-XXXX`, confirmación en 24 h y nota sobre Art. 1116 CCyC para software a medida.
6. **CMP simétrico y GPC:** Banner con botones `Aceptar` y `Rechazar` visualmente equivalentes; respetar `navigator.globalPrivacyControl === true`; bloquear `/api/events` si `analytics !== true`.
7. **Verificación final:** Ejecutar `npm run check`, `node scripts/secret-scan.mjs` y `node scripts/antigravity-stop-gate.mjs`. Comprobar que `.gcloudignore` ancle `/.agents/` y `/scripts/` sin ocultar `03_web_src/scripts/`.
