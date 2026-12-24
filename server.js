'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const compression = require('compression');

const app = express();
const ROOT_DIR = __dirname;
const WEB_DIR = path.join(ROOT_DIR, '03_web_src');
const PORT = Number.parseInt(process.env.PORT || '8080', 10) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const IS_PROD = process.env.NODE_ENV === 'production' || Boolean(process.env.K_SERVICE);

const DOLAR_BLUE_ARS = Number.parseFloat(process.env.DOLAR_BLUE_ARS || '1705') || 1705;
const DOLAR_BLUE_DATE = sanitizeEnvLabel(process.env.DOLAR_BLUE_DATE, '23/12/2026');
const RAW_WA_NUMBER = String(process.env.WHATSAPP_NUMBER || '').replace(/[^\d]/g, '');
const WA_CONFIGURED = /^\d{10,15}$/.test(RAW_WA_NUMBER);
const WHATSAPP_NUMBER = WA_CONFIGURED ? RAW_WA_NUMBER : '5493870000000';
const WHATSAPP_DISPLAY = sanitizeEnvLabel(
  process.env.WHATSAPP_DISPLAY,
  WA_CONFIGURED ? `+${RAW_WA_NUMBER}` : '+54 9 387 XXX-XXXX (próximamente)'
);
const DEFAULT_PUBLIC_ORIGIN = 'https://codigopropio.cloud.run';

function sanitizeEnvLabel(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 80);
  return cleaned || fallback;
}

function resolvePublicOrigin(req) {
  const envUrl = String(process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(envUrl)) {
    return envUrl;
  }
  const host = String(req.get('host') || '').trim();
  if (/^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(host)) {
    const proto = req.get('x-forwarded-proto') === 'http' && !IS_PROD ? 'http' : (IS_PROD ? 'https' : req.protocol || 'http');
    return `${proto}://${host}`;
  }
  return DEFAULT_PUBLIC_ORIGIN;
}

const PACKAGES = Object.freeze({
  landing: {
    id: 'landing',
    name: 'Landing Page de conversión',
    baseUsdMin: 55,
    baseUsdMax: 95,
    timeline: 'Propuesta en 24 h / Primer entregable en 15 días',
  },
  sitio_completo: {
    id: 'sitio_completo',
    name: 'Sitio Web Completo a medida',
    baseUsdMin: 110,
    baseUsdMax: 185,
    timeline: 'Propuesta en 24 h / Primer entregable en 15 días',
  },
  tienda_3pasos: {
    id: 'tienda_3pasos',
    name: 'Tienda Online / Pedidos o Turnos en 3 pasos',
    baseUsdMin: 165,
    baseUsdMax: 280,
    timeline: 'Propuesta en 24 h / Primer entregable en 15 días',
  },
  whatsapp_ia: {
    id: 'whatsapp_ia',
    name: 'Automatización de WhatsApp con IA',
    baseUsdMin: 70,
    baseUsdMax: 140,
    timeline: 'Propuesta en 24 h / Flujo inicial en 10 a 15 días',
  },
  auditoria_seguridad: {
    id: 'auditoria_seguridad',
    name: 'Auditoría y rescate de seguridad',
    baseUsdMin: 40,
    baseUsdMax: 75,
    timeline: 'Diagnóstico en 24 h / Correcciones en 7 a 10 días',
  },
});

const ADDONS = Object.freeze({
  whatsapp_bot: { id: 'whatsapp_bot', label: 'Agente IA de WhatsApp con QR y stock', usdMin: 60, usdMax: 105 },
  turnero_online: { id: 'turnero_online', label: 'Turnero online con agenda y recordatorios', usdMin: 40, usdMax: 70 },
  catalogo_vivo: { id: 'catalogo_vivo', label: 'Catálogo con filtros, talles y stock en vivo', usdMin: 35, usdMax: 65 },
  mapa_custom: { id: 'mapa_custom', label: 'Mapa interactivo con colores de marca', usdMin: 20, usdMax: 35 },
  seo_avanzado: { id: 'seo_avanzado', label: 'SEO técnico, Open Graph y analítica', usdMin: 25, usdMax: 45 },
  identidad_redes: { id: 'identidad_redes', label: 'Kit de perfiles Facebook e Instagram', usdMin: 30, usdMax: 55 },
});

const STAGES = Object.freeze({
  lanzar_rapido: 'Lanzar rápido (primer avance en 15 días)',
  rediseno: 'Renovar una web que ya tengo',
  automatizar: 'Sumar pedidos, turnos o WhatsApp IA',
});

const ALLOWED_EVENTS = new Set([
  'demo_switch',
  'demo_viewport',
  'demo_brand_custom',
  'wa_sim_message',
  'wa_sim_stock_toggle',
  'quote_submitted',
  'whatsapp_copy',
  'roi_calc_interact',
]);

function logEvent(level, payload) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    service: 'codigo-propio-web',
    ...payload,
  };
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

function roundToThousand(value) {
  return Math.round(value / 1000) * 1000;
}

function formatArs(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(roundToThousand(value));
}

function formatBlue(value) {
  return new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(value);
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(compression());
app.use(express.json({ limit: '16kb', strict: true }));

app.use((req, res, next) => {
  if (IS_PROD) {
    const proto = req.get('x-forwarded-proto');
    if (proto === 'http') {
      const host = req.get('host');
      if (host && /^[a-zA-Z0-9.:-]+$/.test(host)) {
        return res.redirect(301, `https://${host}${req.originalUrl}`);
      }
    }
  }
  return next();
});

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' https://unpkg.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://tiles.openfreemap.org",
  "connect-src 'self' https://tiles.openfreemap.org https://unpkg.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', CSP_HEADER);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (req.path.startsWith('/assets/') && res.statusCode < 400) return;
    logEvent('info', {
      event: 'http_request',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - start,
    });
  });
  next();
});

// Rate limiter por IP en memoria (25 req / min en /api/*)
const rateBuckets = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 25;

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets.entries()) {
    if (now - bucket.start > RATE_WINDOW_MS * 2) {
      rateBuckets.delete(key);
    }
  }
}, RATE_WINDOW_MS).unref();

function apiRateLimiter(req, res, next) {
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  const now = Date.now();
  const entry = rateBuckets.get(ip);

  if (!entry || now - entry.start >= RATE_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return next();
  }

  entry.count += 1;
  if (entry.count > RATE_MAX_REQUESTS) {
    const retryAfter = Math.max(1, Math.ceil((entry.start + RATE_WINDOW_MS - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    logEvent('warn', { event: 'rate_limit_exceeded', path: req.path, status: 429 });
    return res.status(429).json({
      error: 'Recibimos demasiadas solicitudes seguidas. Esperá un momento y volvé a intentar.',
    });
  }
  return next();
}

app.use('/api', apiRateLimiter);

app.use(['/admin', '/debug', '/.env', '/.git', '/server.js', '/package.json'], (_req, res) => {
  logEvent('warn', { event: 'blocked_sensitive_path', status: 404 });
  return res.status(404).sendFile(path.join(WEB_DIR, '404.html'));
});

app.post('/api/project-quote', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Revisá los datos ingresados e intentá nuevamente.' });
  }

  if (typeof body.company_website === 'string' && body.company_website.trim().length > 0) {
    logEvent('warn', { event: 'honeypot_triggered', path: req.path });
    return res.status(400).json({ error: 'No pudimos validar tu solicitud. Intentá nuevamente.' });
  }

  const packageId = sanitizeText(body.packageId, 40);
  const pkg = PACKAGES[packageId];
  if (!pkg) {
    return res.status(400).json({ error: 'Elegí una solución válida de la lista.' });
  }

  const industry = sanitizeText(body.industry, 60);
  const city = sanitizeText(body.city, 80);
  const notes = sanitizeText(body.notes, 400);
  const rawStage = typeof body.stage === 'string' && body.stage.trim()
    ? sanitizeText(body.stage, 40)
    : 'lanzar_rapido';
  const stageLabel = STAGES[rawStage];

  if (!stageLabel) {
    return res.status(400).json({ error: 'Elegí un objetivo válido para el proyecto.' });
  }
  if (industry.length < 2) {
    return res.status(400).json({ error: 'Indicá el rubro de tu negocio.' });
  }
  if (city.length < 2) {
    return res.status(400).json({ error: 'Indicá tu ciudad o país.' });
  }

  const rawAddons = Array.isArray(body.addons) ? body.addons : [];
  const selectedAddons = [];
  const seen = new Set();
  for (const item of rawAddons) {
    const key = sanitizeText(item, 40);
    if (ADDONS[key] && !seen.has(key)) {
      seen.add(key);
      selectedAddons.push(ADDONS[key]);
    }
  }

  const addonsUsdMin = selectedAddons.reduce((acc, a) => acc + a.usdMin, 0);
  const addonsUsdMax = selectedAddons.reduce((acc, a) => acc + a.usdMax, 0);

  const minUsd = pkg.baseUsdMin + addonsUsdMin;
  const maxUsd = pkg.baseUsdMax + addonsUsdMax;
  const minArs = roundToThousand(minUsd * DOLAR_BLUE_ARS);
  const maxArs = roundToThousand(maxUsd * DOLAR_BLUE_ARS);

  const addonNames = selectedAddons.length > 0
    ? selectedAddons.map((a) => a.label).join(', ')
    : 'Ninguno adicional';

  const lines = [
    '[CÓDIGO PROPIO — Diseño web a medida]',
    'Hola, quiero pedir propuesta en 24 h:',
    `Solución: ${pkg.name}`,
    `Etapa / Objetivo: ${stageLabel}`,
    `Rubro: ${industry}`,
    `Módulos extra: ${addonNames}`,
    `Ciudad / Alcance: ${city}`,
    `Rango orientativo: ${formatArs(minArs)} a ${formatArs(maxArs)} (USD ${minUsd} a ${maxUsd}, ref. dólar blue $${formatBlue(DOLAR_BLUE_ARS)})`,
    'Garantía: Código 100% propio desde el día 1 y sin licencias ocultas.',
  ];
  if (notes) {
    lines.push(`Detalle: ${notes}`);
  }

  logEvent('info', {
    event: 'project_quote_estimated',
    packageId: pkg.id,
    stage: rawStage,
    addonCount: selectedAddons.length,
    status: 200,
  });

  return res.status(200).json({
    packageId: pkg.id,
    packageName: pkg.name,
    stage: rawStage,
    stageLabel,
    industry,
    city,
    addons: selectedAddons.map((a) => a.label),
    timeline: pkg.timeline,
    dolarBlueArs: DOLAR_BLUE_ARS,
    dolarBlueDate: DOLAR_BLUE_DATE,
    minUsd,
    maxUsd,
    minArs,
    maxArs,
    rangeFormatted: `${formatArs(minArs)} a ${formatArs(maxArs)}`,
    usdFormatted: `USD ${minUsd} a ${maxUsd}`,
    whatsappMessage: lines.join('\n'),
  });
});

app.get('/api/public-config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    brandTag: '[CÓDIGO PROPIO]',
    dolarBlueArs: DOLAR_BLUE_ARS,
    dolarBlueDate: DOLAR_BLUE_DATE,
    whatsappNumber: WHATSAPP_NUMBER,
    whatsappDisplay: WHATSAPP_DISPLAY,
    whatsappConfigured: WA_CONFIGURED,
  });
});

app.post('/api/events', (req, res) => {
  const name = sanitizeText(req.body?.event, 40);
  if (!ALLOWED_EVENTS.has(name)) {
    return res.status(400).json({ error: 'Evento no válido.' });
  }
  const detail = sanitizeText(req.body?.detail, 60);
  logEvent('info', { event: 'ui_analytics', action: name, detail });
  return res.status(204).end();
});

const INDEX_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, 'index.html'), 'utf8');
const ROBOTS_TEMPLATE = fs.readFileSync(path.join(ROOT_DIR, 'robots.txt'), 'utf8');
const SITEMAP_TEMPLATE = fs.readFileSync(path.join(ROOT_DIR, 'sitemap.xml'), 'utf8');

app.get(['/', '/index.html'], (req, res) => {
  const origin = resolvePublicOrigin(req);
  res.setHeader('Cache-Control', 'no-cache');
  return res.type('html').send(INDEX_TEMPLATE.replaceAll(DEFAULT_PUBLIC_ORIGIN, origin));
});

app.get('/robots.txt', (req, res) => {
  const origin = resolvePublicOrigin(req);
  return res.type('text/plain').send(ROBOTS_TEMPLATE.replaceAll(DEFAULT_PUBLIC_ORIGIN, origin));
});

app.get('/sitemap.xml', (req, res) => {
  const origin = resolvePublicOrigin(req);
  return res.type('application/xml').send(SITEMAP_TEMPLATE.replaceAll(DEFAULT_PUBLIC_ORIGIN, origin));
});

app.get('/privacidad', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(WEB_DIR, 'legal', 'privacidad.html'));
});

app.get('/terminos', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(WEB_DIR, 'legal', 'terminos.html'));
});

app.get('/cookies', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(WEB_DIR, 'legal', 'cookies.html'));
});

app.use(express.static(WEB_DIR, {
  extensions: ['html'],
  maxAge: 0,
  setHeaders(res, filePath) {
    if (/\.(html|css|js)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(webp|jpg|jpeg|png|svg|woff2)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    }
  },
}));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Recurso no encontrado.' });
  }
  const notFoundPath = path.join(WEB_DIR, '404.html');
  if (fs.existsSync(notFoundPath)) {
    res.setHeader('Cache-Control', 'no-cache');
    return res.status(404).sendFile(notFoundPath);
  }
  return res.status(404).type('text/plain').send('Página no encontrada.');
});

app.use((err, _req, res, _next) => {
  const isBadJson = err && err.type === 'entity.parse.failed';
  const isTooLarge = err && err.type === 'entity.too.large';
  logEvent(isBadJson || isTooLarge ? 'warn' : 'error', {
    event: isBadJson ? 'invalid_json_payload' : (isTooLarge ? 'payload_too_large' : 'server_error'),
    code: err?.code || 'ERR',
  });
  if (isBadJson) {
    return res.status(400).json({ error: 'Formato de solicitud inválido.' });
  }
  if (isTooLarge) {
    return res.status(413).json({ error: 'La solicitud excede el tamaño permitido.' });
  }
  return res.status(500).json({ error: 'Ocurrió un error. Intenta nuevamente.' });
});

app.listen(PORT, HOST, () => {
  logEvent('info', { event: 'server_started', url: `http://localhost:${PORT}`, prod: IS_PROD });
  console.log(`Código Propio activo en http://localhost:${PORT}`);
});
