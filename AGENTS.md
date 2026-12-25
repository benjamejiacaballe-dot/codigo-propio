# AGENTS.md — Constitución técnica de Código Propio

Referencias obligatorias: @PRODUCT.md y @DESIGN.md.

## 1. Stack verificado
- **Runtime y servidor:** Node.js `>=20` (v22 en dev/prod), Express `^5.1.0`, `compression`, `zod ^4.6.7`.
- **Frontend:** HTML semántico, CSS nativo con tokens propios, JavaScript vanilla sin framework ni bundler.
- **Mapas:** `maplibre-gl@5.24.2` auto-alojado en `03_web_src/vendor/maplibre/` con carga diferida (`IntersectionObserver`) y mosaicos OpenFreeMap.
- **Fuentes e imágenes:** WOFF2 auto-alojadas en `03_web_src/fonts/` y activos `.avif` con fallback `.webp` en `03_web_src/assets/`.

## 2. Comandos ejecutables
- `npm start` — Levanta `server.js` en `PORT` (por defecto `8080`, `127.0.0.1` en local y `0.0.0.0` con `K_SERVICE`).
- `npm run check` — Verifica sintaxis (`node --check`) de `server.js`, scripts del cliente (`03_web_src/scripts/*.js`, `03_web_src/mapa/salta-map.js`) y scripts de verificación (`scripts/*.mjs`).
- `node scripts/secret-scan.mjs` — Escanea árbol de trabajo e historial `git log --all -p` en busca de secretos reales.
- `node scripts/antigravity-stop-gate.mjs` — Puerta de cierre que ejecuta `npm run check` y `secret-scan.mjs`.

## 3. Estilo de código y seguridad
- **DOM seguro:** Prohibido `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `setHTML`, `document.write` y atributos `on*=`. Construir nodos con `document.createElement`, `textContent` y `replaceChildren`. En MapLibre usar `popup.setDOMContent(node)`.
- **CSP estricta por solicitud:** Nonce criptográfico de 16 bytes (`base64`) inyectado en `__CSP_NONCE__` en todos los HTML; `script-src 'nonce-${nonce}' 'strict-dynamic'`. Sin CDNs externos de fuentes o scripts (`fonts.googleapis.com`, `fonts.gstatic.com`, `unpkg.com`).
- **Validación backend:** Esquemas `zod` v4 con `.strict()` para impedir mass assignment; límites de tamaño (`16kb`), honeypot antispam, `rateBuckets` acotado (máx. 5.000 entradas) y Turnstile opcional por entorno (`TURNSTILE_SECRET_KEY`).
- **Idioma:** Español argentino natural (voseo) en todo texto visible para usuarios.
- **Legal y privacidad:** Consentimiento CMP simétrico (`Aceptar` / `Rechazar`), respeto automático de `Global Privacy Control (GPC)` y Botón de Arrepentimiento (`/arrepentimiento`, Ley 24.240 Art. 34 / Res. 424/2020 / Disp. 3/2026).

## 4. Flujo Git y despliegue
- Revisar `git status` y `git diff` antes de confirmar cambios.
- Mantener `.gcloudignore` con rutas ancladas (`/.agents/`, `/scripts/`) para **no** excluir nunca `03_web_src/scripts/`.
- Sin `Dockerfile` propio; despliegue compatible con source deploy / buildpacks en Cloud Run.

## 5. Límites en 3 niveles
- **Siempre hacer:** Leer archivos antes de editar, respetar exactamente los precios y el dólar blue de `PRODUCT.md`, validar contrastes contra `DESIGN.md`, correr `npm run check` + `secret-scan.mjs` + `antigravity-stop-gate.mjs` antes de cerrar.
- **Preguntar primero:** Cambiar precios base/addons, agregar dependencias externas de producción, modificar contratos de API públicos, tocar `.env.example` o cambiar rutas legales indexadas.
- **Nunca hacer:** Exponer secretos ni crear `.env` versionados, usar `innerHTML`/`setHTML`/`unpkg.com`/Google Fonts externos, inventar testimonios/métricas, auto-aprobar comprobantes por OCR, crear un `Dockerfile`, o referenciar marcas externas ajenas a Código Propio.
