---
trigger: model_decision
description: "Aplicar al editar server.js, APIs REST, esquemas de validación, CSP, rate limiting, webhooks o scripts de seguridad."
---

# Regla: Seguridad Backend 2026

- **CSP con nonce por solicitud:** Generar `crypto.randomBytes(16).toString('base64')` por request, reemplazar `__CSP_NONCE__` en **todas** las plantillas HTML (incluidas rutas legales, rutas bloqueadas y 404), y enviar `script-src 'nonce-${nonce}' 'strict-dynamic'`.
- **Cabeceras endurecidas:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, `Strict-Transport-Security` en producción y `app.disable('x-powered-by')`.
- **Zod v4 estricto:** Validar cada `POST /api/*` con esquemas `z.object(...).strict()` para bloquear mass assignment y campos inesperados.
- **Abuso y límites:** Mantener `express.json({ limit: '16kb', strict: true })`, `rateBuckets` acotado (máx. 5.000 entradas con evicción FIFO), honeypot `company_website` y soporte opcional de Cloudflare Turnstile solo cuando `TURNSTILE_SECRET_KEY` está definido.
- **Privacidad en logs:** Nunca registrar PII (`fullName`, `contact`, `reason`, `notes`, tokens) ni secretos en stdout.
- **Anti-fraude WhatsApp:** Nunca implementar ni sugerir auto-aprobación de pagos por OCR sobre capturas de pantalla; validar acreditación únicamente vía webhook firmado (HMAC) + clave de idempotencia.
- **Mapeo de errores:** Responder `400` en JSON inválido, `413` en payload excesivo, `429` con `Retry-After` en rate limit y `500` genérico sin trazas ni rutas internas.
