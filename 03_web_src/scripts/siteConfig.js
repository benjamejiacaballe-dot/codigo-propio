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
      baseUsdMin: 110,
      baseUsdMax: 190,
    },
    {
      id: 'sitio_completo',
      name: 'Sitio Web Completo a medida',
      shortDesc: 'Tu local abierto en internet con múltiples secciones, catálogo, equipo, proceso y contacto.',
      idealFor: 'Negocios con varios servicios y presencia integral',
      baseUsdMin: 220,
      baseUsdMax: 380,
    },
    {
      id: 'tienda_3pasos',
      name: 'Tienda Online / Pedidos o Turnos en 3 pasos',
      shortDesc: 'Pensada para vender desde el celular con catálogo visual, armador en tiempo real y fecha o turno de entrega.',
      idealFor: 'Gastronomía, indumentaria, pastelería, salud y venta directa',
      baseUsdMin: 340,
      baseUsdMax: 590,
    },
    {
      id: 'whatsapp_ia',
      name: 'Automatización de WhatsApp con IA',
      shortDesc: 'Respuestas al instante con menú y precios, QR de pago, detección de comprobantes y pausa de stock.',
      idealFor: 'Negocios con cuello de botella en hora pico',
      baseUsdMin: 140,
      baseUsdMax: 280,
    },
    {
      id: 'auditoria_seguridad',
      name: 'Auditoría y rescate de seguridad',
      shortDesc: 'Cierre de los 10 errores típicos en webs creadas con apuro o plantillas, mejora de carga y diseño.',
      idealFor: 'Si ya tenés una web lenta o insegura',
      baseUsdMin: 80,
      baseUsdMax: 150,
    },
  ],

  stages: [
    { id: 'lanzar_rapido', label: 'Lanzar rápido (primer avance en 15 días)' },
    { id: 'rediseno', label: 'Renovar una web que ya tengo' },
    { id: 'automatizar', label: 'Sumar pedidos, turnos o WhatsApp IA' },
  ],

  addons: [
    { id: 'whatsapp_bot', label: 'Agente IA de WhatsApp con QR y stock', usdMin: 110, usdMax: 190 },
    { id: 'turnero_online', label: 'Turnero online con agenda y recordatorios', usdMin: 75, usdMax: 130 },
    { id: 'catalogo_vivo', label: 'Catálogo con filtros, talles y stock en vivo', usdMin: 65, usdMax: 115 },
    { id: 'mapa_custom', label: 'Mapa interactivo con colores de marca', usdMin: 35, usdMax: 60 },
    { id: 'seo_avanzado', label: 'SEO técnico, Open Graph y analítica', usdMin: 45, usdMax: 75 },
    { id: 'identidad_redes', label: 'Kit de perfiles Facebook e Instagram', usdMin: 55, usdMax: 95 },
  ],
};
