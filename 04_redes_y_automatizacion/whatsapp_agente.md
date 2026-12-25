# Estrategia de WhatsApp Único Compartido y Automatización — Código Propio

Usás **un solo número nuevo de WhatsApp Business** para atender tanto **Código Propio** como **Forja y Veta**, manteniendo dos webs, dos Facebook y dos Instagram completamente separados.

## 1. Enrutamiento limpio desde dos marcas distintas
- **Limitación real de Meta:** un mismo número de WhatsApp Business no puede conectarse como botón nativo simultáneo en dos Páginas de Facebook distintas.
- **Solución limpia:** cada perfil de Facebook e Instagram enlaza exclusivamente a **su propia página web**. Cada web arma el enlace `wa.me/<TU_NUMERO>` con su prefijo automático:
  - Desde Código Propio: `[CÓDIGO PROPIO — Diseño web a medida]`
  - Desde Forja y Veta: `[FORJA Y VETA — Carpintería madera y metal]`
- Si en el futuro conectás un agente de IA al mismo número, el bot detecta ese encabezado en el primer mensaje y enruta automáticamente al catálogo/flujo de Código Propio o de Forja y Veta.

## 2. Mensaje de bienvenida cuando escriben directo (sin prefijo)
> ¡Hola! Gracias por escribir. Atendemos dos proyectos desde este número:
>
> **1** — **Forja y Veta** (carpintería en madera y metal a medida en Salta Capital; no hacemos puertas ni portones).
> **2** — **Código Propio** (páginas web a medida y automatización de WhatsApp con código 100 % tuyo).
>
> Respondé **1** o **2** para enviarte la info exacta.

## 3. Etiquetas de Código Propio en WhatsApp Business
`CP Consulta nueva` | `CP Diagnóstico 24 h` | `CP Propuesta enviada` | `CP Entregable día 15` | `CP Publicado`

## 4. Línea Activa y Bot Oficial (WhatsApp Cloud API)
El número compartido ya está activo en ambos sitios y en el servicio `salta-whatsapp-bot`:
- `WHATSAPP_NUMBER`: `5493876856402`
- `WHATSAPP_DISPLAY`: `+54 9 387 685-6402`

Ambas webs lo cargan vía `/api/public-config` y abren `https://wa.me/5493876856402?text=...` automáticamente. Para activar respuestas automáticas reales en Meta for Developers, conectá el webhook HTTPS (`/webhook`) del servicio `salta-whatsapp-bot` y definí `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET` y `WHATSAPP_VERIFY_TOKEN` en Cloud Run (nunca en Git).
