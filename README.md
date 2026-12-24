# Código Propio — Web y Kit de Redes (`@codigopropio`)

Sitio web de **Código Propio**: desarrollo de páginas web a medida (código 100 % propiedad del cliente desde el día 1), **8 ejemplos interactivos por rubro**, **simulador en vivo de IA en WhatsApp (6 escenarios)**, calculadora de ahorro a 12/24 meses, cotizador en 3 pasos y kits listos para Facebook, Instagram y WhatsApp Business.

## Qué incluye
- **8 ejemplos interactivos (`#ejemplos`)** con barra de navegador dinámica, personalizador de marca en vivo y vista Escritorio / Celular (`390px`): Restaurante (`Brasa Norte`), Local de ropa (`Norte Crudo`), Pastelería 3 pasos (`Masa & Cacao`), Hotel boutique y excursiones (`Valle Calchaquí`), Consultorio (`Clínica Salta Norte`), Gimnasio (`Núcleo Entrenamiento`), Inmobiliaria (`Cerro & Valle`) y Barbería (`Oficio & Navaja`).
- **Simulador de IA en WhatsApp (`#whatsapp-ia`)**: tira editorial de 4 funciones y 6 rubros (incluyendo `Hotel Valle Calchaquí`) con respuestas de catálogo, horarios, zona y traslados/envíos, detección de consultas puntuales, control de stock/cupos en un toque, selector de billetera (`Mercado Pago`, `Transferencia Bancaria`, `MODO`), QR SVG, detección de comprobantes y reinicio de conversación.
- **Argumentario y calculadora ROI (`#comparativa`)**: comparativa contra software enlatado y freelancer barato, calculadora interactiva a 12 y 24 meses con valores accesibles actualizados (desde `USD 55–95` para Landing Page, dólar blue `$1.705`), las 4 reglas de oro, 10 controles de seguridad y checklist de 20 puntos.
- **Cotizador en 3 pasos**: selector de objetivo/etapa (`lanzar_rapido`, `rediseno`, `automatizar`), lista dinámica de entregables y conexión a `POST /api/project-quote` con precios recalibrados en ARS y USD.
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

Todos los mensajes salientes empiezan automáticamente con `[CÓDIGO PROPIO — Diseño web a medida]` para distinguirlos de otras consultas en el mismo número (ver guía interna en `04_redes_y_automatizacion/whatsapp_agente.md`).
