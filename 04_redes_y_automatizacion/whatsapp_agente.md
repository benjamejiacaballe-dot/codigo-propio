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
`CP Consulta nueva` · `CP Diagnóstico 24 h` · `CP Propuesta enviada` · `CP Entregable día 15` · `CP Publicado`

## 4. Cómo Activar el Número en Cloud Run
Cuando compres la línea nueva, configurás `WHATSAPP_NUMBER` (ej. `5493875123456`) y `WHATSAPP_DISPLAY` (ej. `+54 9 387 512-3456`) en los dos servicios de Google Cloud Run. Ambas webs lo detectan vía `/api/public-config` sin recompilar ni volver a subir código.
