/**
 * Único archivo de configuración editable para Código Propio.
 */
window.CP_CONFIG = {
  brandName: 'Código Propio',
  handle: '@codigopropio',
  city: 'Salta Capital, Argentina (alcance remoto)',
  hours: 'Lunes a Sábado, 09:00 a 19:00',

  // Cotización dólar blue de referencia
  dolarBlueArs: 1705,
  dolarBlueDate: '23/12/2026',

  // Completar cuando compres la línea nueva de WhatsApp
  whatsappNumber: '5493870000000',
  whatsappDisplay: '+54 9 387 XXX-XXXX (próximamente)',
  whatsappConfigured: false,

  mapCenter: [-65.4117, -24.7859],
  mapZoom: 12.1,

  coverageZones: [
    'Salta Capital',
    'NOA y todo el país',
    'Trabajo remoto para Latam',
  ],

  packages: [
    {
      id: 'landing',
      name: 'Landing Page de conversión',
      shortDesc: 'Una sola página enfocada en conseguir consultas, reservas o presupuestos desde Instagram y Facebook.',
      idealFor: 'Promocionar un servicio puntual o validar rápido',
      baseUsdMin: 350,
      baseUsdMax: 550,
    },
    {
      id: 'sitio_completo',
      name: 'Sitio Web Completo a medida',
      shortDesc: 'Tu local abierto en internet con múltiples secciones, catálogo, equipo, proceso y contacto.',
      idealFor: 'Negocios con varios servicios y presencia integral',
      baseUsdMin: 750,
      baseUsdMax: 1250,
    },
    {
      id: 'tienda_3pasos',
      name: 'Tienda Online con compra en 3 pasos',
      shortDesc: 'Pensada para vender desde el celular con catálogo visual, armador en tiempo real y fecha de entrega.',
      idealFor: 'Gastronomía, indumentaria, pastelería y venta directa',
      baseUsdMin: 1100,
      baseUsdMax: 1900,
    },
    {
      id: 'whatsapp_ia',
      name: 'Automatización de WhatsApp con IA',
      shortDesc: 'Respuestas al instante con menú y precios, QR de pago, detección de comprobantes y pausa de stock.',
      idealFor: 'Negocios con cuello de botella en hora pico',
      baseUsdMin: 300,
      baseUsdMax: 650,
    },
    {
      id: 'auditoria_seguridad',
      name: 'Auditoría y rescate de seguridad',
      shortDesc: 'Cierre de los 10 errores típicos en webs creadas con apuro o plantillas, mejora de carga y diseño.',
      idealFor: 'Si ya tenés una web lenta o insegura',
      baseUsdMin: 220,
      baseUsdMax: 420,
    },
  ],

  addons: [
    { id: 'whatsapp_bot', label: 'Agente IA de WhatsApp con QR y stock', usdMin: 220, usdMax: 380 },
    { id: 'mapa_custom', label: 'Mapa interactivo con colores de marca', usdMin: 70, usdMax: 110 },
    { id: 'seo_avanzado', label: 'SEO técnico, Open Graph y analítica', usdMin: 90, usdMax: 140 },
    { id: 'identidad_redes', label: 'Kit de perfiles Facebook e Instagram', usdMin: 110, usdMax: 180 },
  ],
};
