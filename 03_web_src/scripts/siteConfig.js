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

  mapCenter: [-65.4200, -24.7980],
  mapZoom: 10.8,
  mapBounds: [[-65.520, -24.910], [-65.320, -24.690]],

  coverageZones: [
    'Toda Salta Capital (Zona Sur, Centro y Zona Norte)',
    'San Lorenzo, Vaqueros y Cerrillos',
    'NOA, Argentina y Latam remoto',
  ],

  packages: [
    {
      id: 'landing',
      name: 'Landing Page de conversión',
      shortDesc: 'Una sola página enfocada en conseguir consultas, reservas o presupuestos desde Instagram y Facebook.',
      idealFor: 'Promocionar un servicio puntual o validar rápido',
      baseUsdMin: 55,
      baseUsdMax: 95,
    },
    {
      id: 'sitio_completo',
      name: 'Sitio Web Completo a medida',
      shortDesc: 'Tu local abierto en internet con múltiples secciones, catálogo, equipo, proceso y contacto.',
      idealFor: 'Negocios con varios servicios y presencia integral',
      baseUsdMin: 110,
      baseUsdMax: 185,
    },
    {
      id: 'tienda_3pasos',
      name: 'Tienda Online / Pedidos o Turnos en 3 pasos',
      shortDesc: 'Pensada para vender desde el celular con catálogo visual, armador en tiempo real y fecha o turno de entrega.',
      idealFor: 'Gastronomía, indumentaria, pastelería, salud y venta directa',
      baseUsdMin: 165,
      baseUsdMax: 280,
    },
    {
      id: 'whatsapp_ia',
      name: 'Automatización de WhatsApp con IA',
      shortDesc: 'WhatsApp Cloud API + Flows 7.3, QR dinámico (15 min), conciliación por Webhook HMAC anti-fraude y reserva atómica de stock.',
      idealFor: 'Negocios con cuello de botella en hora pico',
      baseUsdMin: 70,
      baseUsdMax: 140,
    },
    {
      id: 'auditoria_seguridad',
      name: 'Auditoría y rescate de seguridad',
      shortDesc: 'Cierre de los 12 controles de seguridad Playbook 2026 (CSP nonce, Zod estricto, RLS, anti-fraude), mejora de carga y diseño.',
      idealFor: 'Si ya tenés una web lenta o insegura',
      baseUsdMin: 40,
      baseUsdMax: 75,
    },
  ],

  stages: [
    { id: 'lanzar_rapido', label: 'Lanzar rápido (primer avance en 15 días)' },
    { id: 'rediseno', label: 'Renovar una web que ya tengo' },
    { id: 'automatizar', label: 'Sumar pedidos, turnos o WhatsApp IA' },
  ],

  addons: [
    { id: 'whatsapp_bot', label: 'Agente IA WhatsApp Cloud API + QR dinámico y stock', usdMin: 60, usdMax: 105 },
    { id: 'turnero_online', label: 'Turnero online con agenda y recordatorios', usdMin: 40, usdMax: 70 },
    { id: 'catalogo_vivo', label: 'Catálogo con filtros, talles y stock en vivo', usdMin: 35, usdMax: 65 },
    { id: 'mapa_custom', label: 'Mapa interactivo con colores de marca', usdMin: 20, usdMax: 35 },
    { id: 'seo_avanzado', label: 'SEO técnico, Open Graph y analítica', usdMin: 25, usdMax: 45 },
    { id: 'identidad_redes', label: 'Kit de perfiles Facebook e Instagram', usdMin: 30, usdMax: 55 },
  ],
};
