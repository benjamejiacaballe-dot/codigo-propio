# Código Propio — Web y Kit de Redes (`@codigopropio`)

Sitio web de **Código Propio**: desarrollo de páginas web a medida (código 100 % propiedad del cliente desde el día 1), **4 ejemplos interactivos por rubro**, **simulador en vivo de IA en WhatsApp**, cotizador en 3 pasos y kits listos para Facebook, Instagram y WhatsApp Business.

## Qué incluye
- **4 ejemplos interactivos (`#ejemplos`)** con vista Escritorio / Celular (`390px`): Restaurante (`Brasa Norte`), Local de ropa (`Norte Crudo` con stock por talle), Pastelería 3 pasos (`Masa & Cacao` con `Sorpréndeme` / `Vaciar caja`) y Carpintería a medida (`Forja y Veta`).
- **Simulador de IA en WhatsApp (`#whatsapp-ia`)**: menú/precios al instante, control de stock en un toque (`Ofrecido` / `Pausado`), envío de QR SVG y detección de comprobantes con botón de confirmación para el dueño.
- **Argumentario a medida**: comparativa contra software enlatado y freelancer barato, las 4 reglas de oro, 10 controles de seguridad y checklist de 20 puntos.
- **Cotizador en 3 pasos**: conectado a `POST /api/project-quote` con estimación en ARS al dólar blue y USD.
- **Seguridad y SEO**: rate limit (`429`), CSP y cabeceras de seguridad, validación/sanitización, honeypot antispam, `GET /api/public-config`, páginas legales, `404` personalizada, `robots.txt` y `sitemap.xml` dinámicos.

## Cómo ejecutar localmente
```bash
bun install   # o npm install
npm run check
npm start
```

## Cómo activar el número único compartido de WhatsApp o actualizar el dólar blue
Configurá estas variables de entorno en Google Cloud Run (sin subir secretos a GitHub):
- `WHATSAPP_NUMBER` (ej. `5493875123456`, sin `+` ni espacios)
- `WHATSAPP_DISPLAY` (ej. `+54 9 387 512-3456`)
- `DOLAR_BLUE_ARS` (ej. `1705`)
- `DOLAR_BLUE_DATE` (ej. `23/12/2026`)

Todos los mensajes salientes empiezan automáticamente con `[CÓDIGO PROPIO — Diseño web a medida]` para distinguirlos de consultas de Forja y Veta en el mismo número.
