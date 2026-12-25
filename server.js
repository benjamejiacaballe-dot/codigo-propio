'use strict';

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const compression = require('compression');
const { z } = require('zod');

const app = express();
const ROOT_DIR = __dirname;
const WEB_DIR = path.join(ROOT_DIR, '03_web_src');
const PORT = Number.parseInt(process.env.PORT || '8080', 10) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const IS_PROD = process.env.NODE_ENV === 'production' || Boolean(process.env.K_SERVICE);

const DOLAR_BLUE_ARS = Number.parseFloat(process.env.DOLAR_BLUE_ARS || '1705') || 1705;
const DOLAR_BLUE_DATE = sanitizeEnvLabel(process.env.DOLAR_BLUE_DATE, '23/12/2026');
const DEFAULT_WA_NUMBER = '5493876856402';
const DEFAULT_WA_DISPLAY = '+54 9 387 685-6402';
const RAW_WA_NUMBER = String(process.env.WHATSAPP_NUMBER || DEFAULT_WA_NUMBER).replace(/[^\d]/g, '');
const WA_CONFIGURED = /^\d{10,15}$/.test(RAW_WA_NUMBER);
const WHATSAPP_NUMBER = WA_CONFIGURED ? RAW_WA_NUMBER : DEFAULT_WA_NUMBER;
const WHATSAPP_DISPLAY = sanitizeEnvLabel(
  process.env.WHATSAPP_DISPLAY,
  RAW_WA_NUMBER === DEFAULT_WA_NUMBER ? DEFAULT_WA_DISPLAY : `+${RAW_WA_NUMBER}`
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

const ALLOWED_EVENTS = [
  'demo_switch',
  'demo_viewport',
  'demo_brand_custom',
  'wa_sim_message',
  'wa_sim_stock_toggle',
  'wa_sim_webhook',
  'wa_sim_fraud_test',
  'quote_submitted',
  'whatsapp_copy',
  'roi_calc_interact',
  'arrepentimiento_submit',
];

const ProjectQuoteSchema = z.object({
  packageId: z.string().min(1).max(40),
  stage: z.string().max(40).optional().default('lanzar_rapido'),
  industry: z.string().min(2).max(60),
  city: z.string().min(2).max(80),
  addons: z.array(z.string().max(40)).max(6).optional().default([]),
  notes: z.string().max(400).optional().default(''),
  company_website: z.string().max(200).optional().default(''),
  utmTag: z.string().max(120).optional().default(''),
  turnstileToken: z.string().max(2048).optional().default(''),
}).strict();

const EventSchema = z.object({
  event: z.enum(ALLOWED_EVENTS),
  detail: z.string().max(60).optional().default(''),
}).strict();

const ArrepentimientoSchema = z.object({
  fullName: z.string().min(2).max(90),
  contact: z.string().min(5).max(120),
  orderRef: z.string().min(2).max(80),
  serviceDate: z.string().max(30).optional().default(''),
  reason: z.string().max(300).optional().default(''),
  company_website: z.string().max(200).optional().default(''),
  turnstileToken: z.string().max(2048).optional().default(''),
}).strict();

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
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeUtmTag(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/[^a-zA-Z0-9._:/|=,\- ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function buildTramiteCode(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `AR-CP-${y}${m}${d}-${suffix}`;
}

async function verifyTurnstile(token, ip) {
  const secret = String(process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) return { ok: true, skipped: true };
  if (!token || token.length < 10) return { ok: false };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token);
    if (ip) form.set('remoteip', ip);
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: controller.signal,
    });
    if (!resp.ok) return { ok: false };
    const result = await resp.json();
    return { ok: Boolean(result && result.success) };
  } catch (_err) {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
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

// CSP con nonce criptográfico por solicitud
app.use((_req, res, next) => {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.cspNonce = nonce;
  const cspHeader = [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https://tiles.openfreemap.org",
    "connect-src 'self' https://tiles.openfreemap.org",
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');

  res.setHeader('Content-Security-Policy', cspHeader);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if ((req.path.startsWith('/assets/') || req.path.startsWith('/fonts/')) && res.statusCode < 400) return;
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

// Rate limiter acotado por IP en memoria (25 req / min en /api/*, máx 5000 entradas)
const rateBuckets = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 25;
const RATE_MAX_BUCKETS = 5000;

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
    if (!entry && rateBuckets.size >= RATE_MAX_BUCKETS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey !== undefined) rateBuckets.delete(oldestKey);
    }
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

const INDEX_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, 'index.html'), 'utf8');
const NOT_FOUND_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, '404.html'), 'utf8');
const PRIVACIDAD_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, 'legal', 'privacidad.html'), 'utf8');
const TERMINOS_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, 'legal', 'terminos.html'), 'utf8');
const COOKIES_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, 'legal', 'cookies.html'), 'utf8');
const ARREPENTIMIENTO_TEMPLATE = fs.readFileSync(path.join(WEB_DIR, 'legal', 'arrepentimiento.html'), 'utf8');
const ROBOTS_TEMPLATE = fs.readFileSync(path.join(ROOT_DIR, 'robots.txt'), 'utf8');
const SITEMAP_TEMPLATE = fs.readFileSync(path.join(ROOT_DIR, 'sitemap.xml'), 'utf8');

function sendHtmlWithNonce(req, res, template, statusCode = 200) {
  const origin = resolvePublicOrigin(req);
  const nonce = String(res.locals.cspNonce || '');
  const html = template
    .replaceAll(DEFAULT_PUBLIC_ORIGIN, origin)
    .replaceAll('__CSP_NONCE__', nonce);
  res.setHeader('Cache-Control', 'no-cache');
  return res.status(statusCode).type('html').send(html);
}

app.use('/api', apiRateLimiter);

app.use(['/admin', '/debug', '/.env', '/.git', '/.agents', '/server.js', '/package.json', '/AGENTS.md', '/DESIGN.md', '/PRODUCT.md'], (req, res) => {
  logEvent('warn', { event: 'blocked_sensitive_path', status: 404 });
  return sendHtmlWithNonce(req, res, NOT_FOUND_TEMPLATE, 404);
});

app.post('/api/project-quote', async (req, res) => {
  const parsed = ProjectQuoteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Revisá los datos ingresados e intentá nuevamente.' });
  }

  const data = parsed.data;
  if (data.company_website.trim().length > 0) {
    logEvent('warn', { event: 'honeypot_triggered', path: req.path });
    return res.status(400).json({ error: 'No pudimos validar tu solicitud. Intentá nuevamente.' });
  }

  const ip = (req.ip || req.socket.remoteAddress || '').slice(0, 64);
  const turnstile = await verifyTurnstile(data.turnstileToken, ip);
  if (!turnstile.ok) {
    logEvent('warn', { event: 'turnstile_failed', path: req.path });
    return res.status(400).json({ error: 'No pudimos confirmar la verificación antispam. Volvé a intentar.' });
  }

  const packageId = sanitizeText(data.packageId, 40);
  const pkg = PACKAGES[packageId];
  if (!pkg) {
    return res.status(400).json({ error: 'Elegí una solución válida de la lista.' });
  }

  const rawStage = sanitizeText(data.stage, 40) || 'lanzar_rapido';
  const stageLabel = STAGES[rawStage];
  if (!stageLabel) {
    return res.status(400).json({ error: 'Elegí un objetivo válido para el proyecto.' });
  }

  const industry = sanitizeText(data.industry, 60);
  const city = sanitizeText(data.city, 80);
  const notes = sanitizeText(data.notes, 400);
  const utmTag = sanitizeUtmTag(data.utmTag);

  if (industry.length < 2) {
    return res.status(400).json({ error: 'Indicá el rubro de tu negocio.' });
  }
  if (city.length < 2) {
    return res.status(400).json({ error: 'Indicá tu ciudad o país.' });
  }

  const selectedAddons = [];
  const seen = new Set();
  for (const item of data.addons) {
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
  if (utmTag) {
    lines.push(`[origen: ${utmTag}]`);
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

app.post('/api/arrepentimiento', async (req, res) => {
  const parsed = ArrepentimientoSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Completá nombre, contacto y referencia de operación válidos.' });
  }

  const data = parsed.data;
  if (data.company_website.trim().length > 0) {
    logEvent('warn', { event: 'honeypot_triggered', path: req.path });
    return res.status(400).json({ error: 'No pudimos validar tu solicitud. Intentá nuevamente.' });
  }

  const ip = (req.ip || req.socket.remoteAddress || '').slice(0, 64);
  const turnstile = await verifyTurnstile(data.turnstileToken, ip);
  if (!turnstile.ok) {
    logEvent('warn', { event: 'turnstile_failed', path: req.path });
    return res.status(400).json({ error: 'No pudimos confirmar la verificación antispam. Volvé a intentar.' });
  }

  const fullName = sanitizeText(data.fullName, 90);
  const contact = sanitizeText(data.contact, 120);
  const orderRef = sanitizeText(data.orderRef, 80);

  if (fullName.length < 2 || contact.length < 5 || orderRef.length < 2) {
    return res.status(400).json({ error: 'Revisá que nombre, contacto y referencia no estén vacíos.' });
  }

  const now = new Date();
  const tramiteCode = buildTramiteCode(now);

  // Registro estructurado SIN PII (nunca se loguean fullName, contact ni reason)
  logEvent('info', {
    event: 'arrepentimiento_registered',
    tramiteCode,
    status: 201,
  });

  return res.status(201).json({
    tramiteCode,
    receivedAt: now.toISOString(),
    responseDeadlineHours: 24,
    legalBasis: 'Ley 24.240 Art. 34, Res. 424/2020 y Disp. 3/2026',
    message: 'Registramos tu solicitud de arrepentimiento. Conservá este código de trámite; te confirmamos la recepción y el estado dentro de las próximas 24 horas hábiles.',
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
  const parsed = EventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Evento no válido.' });
  }
  const detail = sanitizeText(parsed.data.detail, 60);
  logEvent('info', { event: 'ui_analytics', action: parsed.data.event, detail });
  return res.status(204).end();
});

app.get(['/', '/index.html'], (req, res) => sendHtmlWithNonce(req, res, INDEX_TEMPLATE, 200));

app.get('/robots.txt', (req, res) => {
  const origin = resolvePublicOrigin(req);
  return res.type('text/plain').send(ROBOTS_TEMPLATE.replaceAll(DEFAULT_PUBLIC_ORIGIN, origin));
});

app.get('/sitemap.xml', (req, res) => {
  const origin = resolvePublicOrigin(req);
  return res.type('application/xml').send(SITEMAP_TEMPLATE.replaceAll(DEFAULT_PUBLIC_ORIGIN, origin));
});

app.get(['/privacidad', '/legal/privacidad', '/legal/privacidad.html'], (req, res) => {
  if (req.path !== '/privacidad') return res.redirect(301, '/privacidad');
  return sendHtmlWithNonce(req, res, PRIVACIDAD_TEMPLATE, 200);
});

app.get(['/terminos', '/legal/terminos', '/legal/terminos.html'], (req, res) => {
  if (req.path !== '/terminos') return res.redirect(301, '/terminos');
  return sendHtmlWithNonce(req, res, TERMINOS_TEMPLATE, 200);
});

app.get(['/cookies', '/legal/cookies', '/legal/cookies.html'], (req, res) => {
  if (req.path !== '/cookies') return res.redirect(301, '/cookies');
  return sendHtmlWithNonce(req, res, COOKIES_TEMPLATE, 200);
});

app.get(['/arrepentimiento', '/legal/arrepentimiento', '/legal/arrepentimiento.html'], (req, res) => {
  if (req.path !== '/arrepentimiento') return res.redirect(301, '/arrepentimiento');
  return sendHtmlWithNonce(req, res, ARREPENTIMIENTO_TEMPLATE, 200);
});

app.get('/404.html', (req, res) => sendHtmlWithNonce(req, res, NOT_FOUND_TEMPLATE, 404));

app.use(express.static(WEB_DIR, {
  extensions: ['html'],
  maxAge: 0,
  setHeaders(res, filePath) {
    const normalized = filePath.replace(/\\/g, '/');
    if (normalized.includes('/vendor/maplibre/') || /\.(avif|webp|jpg|jpeg|png|svg|woff2)$/i.test(normalized)) {
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    } else if (/\.(html|css|js)$/i.test(normalized)) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  },
}));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Recurso no encontrado.' });
  }
  return sendHtmlWithNonce(req, res, NOT_FOUND_TEMPLATE, 404);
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
