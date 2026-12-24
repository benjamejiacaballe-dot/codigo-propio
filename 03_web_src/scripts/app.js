/**
 * Lógica general de Código Propio:
 * - Precios ARS / USD sincronizados con siteConfig.js
 * - Tabs de estándares técnicos (10 controles de seguridad + checklist 20 puntos)
 * - Cotizador en 3 pasos con selector de objetivo/etapa y entregables dinámicos
 * - Componentes móviles (tab bar, bottom sheet, FAB scroll, snackbar con Deshacer, cookie banner)
 */
(() => {
  'use strict';

  const cfg = window.CP_CONFIG;
  if (!cfg) return;

  const DEFAULT_STAGES = [
    { id: 'lanzar_rapido', label: 'Lanzar rápido (primer avance en 15 días)' },
    { id: 'rediseno', label: 'Renovar una web que ya tengo' },
    { id: 'automatizar', label: 'Sumar pedidos, turnos o WhatsApp IA' },
  ];

  const ADDON_DELIVERABLES = {
    whatsapp_bot: 'Flujo de WhatsApp IA con QR, detección de comprobantes y pausa de stock.',
    turnero_online: 'Turnero online con agenda filtrable y recordatorios listos.',
    catalogo_vivo: 'Catálogo filtrable con variantes, talles y stock actualizado.',
    mapa_custom: 'Mapa interactivo MapLibre con paleta de marca (sin costo de API).',
    seo_avanzado: 'SEO técnico completo, Open Graph y analítica base de eventos.',
    identidad_redes: 'Kit de perfiles de Facebook e Instagram alineados con la web.',
  };

  const state = {
    step: 1,
    packageId: 'landing',
    stage: 'lanzar_rapido',
    industry: '',
    addons: [],
    city: 'Salta Capital, Argentina',
    notes: '',
    serverEstimate: null,
    resetSnapshot: null,
    snackbarTimer: null,
  };

  const COOKIE_KEY = 'codigopropio_cookie_v1';
  const DRAFT_KEY = 'codigopropio_quote_v1';

  const roundK = (v) => Math.round(v / 1000) * 1000;
  const formatArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(roundK(v));
  const formatBlue = (v) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(v);

  function getStages() {
    return Array.isArray(cfg.stages) && cfg.stages.length > 0 ? cfg.stages : DEFAULT_STAGES;
  }

  function getStageObj(id) {
    const stages = getStages();
    return stages.find((s) => s.id === id) || stages[0];
  }

  function getPkg(id) {
    return cfg.packages.find((p) => p.id === id) || cfg.packages[0];
  }

  function showSnackbar(message, actionLabel, onAction) {
    const bar = document.getElementById('snackbar');
    const txt = document.getElementById('snackbar-text');
    const act = document.getElementById('snackbar-action');
    if (!bar || !txt || !act) return;

    txt.textContent = message;
    if (actionLabel && typeof onAction === 'function') {
      act.hidden = false;
      act.textContent = actionLabel;
      act.onclick = () => {
        onAction();
        bar.classList.remove('is-open');
      };
    } else {
      act.hidden = true;
      act.onclick = null;
    }

    bar.classList.add('is-open');
    clearTimeout(state.snackbarTimer);
    state.snackbarTimer = setTimeout(() => bar.classList.remove('is-open'), actionLabel ? 6500 : 3800);
  }

  function computeLocalEstimate() {
    const pkg = getPkg(state.packageId);
    const stageObj = getStageObj(state.stage);
    const chosen = cfg.addons.filter((a) => state.addons.includes(a.id));
    const minUsd = pkg.baseUsdMin + chosen.reduce((acc, a) => acc + a.usdMin, 0);
    const maxUsd = pkg.baseUsdMax + chosen.reduce((acc, a) => acc + a.usdMax, 0);
    const minArs = roundK(minUsd * cfg.dolarBlueArs);
    const maxArs = roundK(maxUsd * cfg.dolarBlueArs);
    const addonNames = chosen.length > 0 ? chosen.map((a) => a.label).join(', ') : 'Ninguno adicional';

    const lines = [
      '[CÓDIGO PROPIO — Diseño web a medida]',
      'Hola, quiero pedir propuesta en 24 h:',
      `Solución: ${pkg.name}`,
      `Etapa / Objetivo: ${stageObj.label}`,
      `Rubro: ${state.industry.trim() || 'A definir'}`,
      `Módulos extra: ${addonNames}`,
      `Ciudad / Alcance: ${state.city.trim() || 'Salta Capital, Argentina'}`,
      `Rango orientativo: ${formatArs(minArs)} a ${formatArs(maxArs)} (USD ${minUsd} a ${maxUsd}, ref. dólar blue $${formatBlue(cfg.dolarBlueArs)})`,
      'Garantía: Código 100% propio desde el día 1 y sin licencias ocultas.',
    ];
    if (state.notes.trim()) lines.push(`Detalle: ${state.notes.trim()}`);

    return {
      packageName: pkg.name,
      stage: stageObj.id,
      stageLabel: stageObj.label,
      addons: chosen.map((a) => a.label),
      rangeFormatted: `${formatArs(minArs)} a ${formatArs(maxArs)}`,
      usdFormatted: `USD ${minUsd} a ${maxUsd}`,
      timeline: 'Propuesta en 24 h / Primer entregable en 15 días',
      whatsappMessage: lines.join('\n'),
    };
  }

  function hydrateBrand() {
    const blue = `$${formatBlue(cfg.dolarBlueArs)}`;
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set('hero-blue-value', `Dólar blue ${blue}`);
    set('hero-blue-date', `Ref. ARS al ${cfg.dolarBlueDate}`);
    set('sheet-blue-detail', `1 USD = ${blue} ARS (${cfg.dolarBlueDate})`);
    set('footer-contact-note', cfg.whatsappConfigured
      ? `${cfg.handle} | WhatsApp ${cfg.whatsappDisplay}`
      : `${cfg.handle} | WhatsApp próximamente`);
    set('wa-status-note', cfg.whatsappConfigured
      ? `Abre chat directo con ${cfg.whatsappDisplay}.`
      : 'Mientras activás el número nuevo, este botón copia la solicitud estructurada al portapapeles.');
    set('btn-whatsapp-action', cfg.whatsappConfigured
      ? 'Enviar propuesta por WhatsApp'
      : 'Copiar solicitud para WhatsApp');
  }

  function renderPickers() {
    const host = document.getElementById('package-picker');
    if (host) {
      host.replaceChildren();
      cfg.packages.forEach((pkg) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'service-option';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', state.packageId === pkg.id ? 'true' : 'false');

        const t = document.createElement('span');
        t.className = 'service-option-title';
        t.textContent = pkg.name;

        const p = document.createElement('span');
        p.className = 'service-option-price';
        p.textContent = `USD ${pkg.baseUsdMin}–${pkg.baseUsdMax} (${formatArs(pkg.baseUsdMin * cfg.dolarBlueArs)}+)`;

        b.appendChild(t);
        b.appendChild(p);
        b.addEventListener('click', () => {
          state.packageId = pkg.id;
          state.serverEstimate = null;
          renderPickers();
          updateSummary();
          saveDraft();
        });
        host.appendChild(b);
      });
    }

    const stageHost = document.getElementById('stage-picker');
    if (stageHost) {
      stageHost.replaceChildren();
      getStages().forEach((st) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'addon-chip';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', state.stage === st.id ? 'true' : 'false');
        b.setAttribute('aria-pressed', state.stage === st.id ? 'true' : 'false');
        b.textContent = st.label;
        b.addEventListener('click', () => {
          state.stage = st.id;
          state.serverEstimate = null;
          renderPickers();
          updateSummary();
          saveDraft();
        });
        stageHost.appendChild(b);
      });
    }

    const addonsHost = document.getElementById('addon-picker');
    if (addonsHost) {
      addonsHost.replaceChildren();
      cfg.addons.forEach((a) => {
        const active = state.addons.includes(a.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'addon-chip';
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        b.textContent = `${active ? 'Agregado: ' : '+ '}${a.label} (+USD ${a.usdMin})`;
        b.addEventListener('click', () => {
          if (state.addons.includes(a.id)) {
            state.addons = state.addons.filter((id) => id !== a.id);
          } else {
            state.addons.push(a.id);
          }
          state.serverEstimate = null;
          renderPickers();
          updateSummary();
          saveDraft();
        });
        addonsHost.appendChild(b);
      });
    }
  }

  function renderDeliverables() {
    const list = document.getElementById('sum-deliverables');
    if (!list) return;
    list.replaceChildren();

    const items = [
      'Repositorio 100 % propio desde el día 1',
      '10 controles de seguridad aplicados',
      'Revisión real en celular (390 px) y escritorio',
    ];

    if (state.stage === 'rediseno') {
      items.push('Migración visual y técnica sin perder contenido útil');
    } else if (state.stage === 'automatizar') {
      items.push('Priorización del flujo de pedidos, turnos o WhatsApp IA');
    } else if (state.packageId === 'auditoria_seguridad') {
      items.push('Informe escrito de vulnerabilidades y correcciones aplicadas');
    }

    state.addons.forEach((id) => {
      if (ADDON_DELIVERABLES[id]) items.push(ADDON_DELIVERABLES[id]);
    });

    items.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
  }

  function updateSummary() {
    const est = state.serverEstimate || computeLocalEstimate();
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set('sum-pkg', est.packageName);
    set('sum-stage', est.stageLabel || getStageObj(state.stage).label);
    set('sum-industry', state.industry.trim() || 'A definir');
    set('sum-addons', est.addons && est.addons.length > 0 ? est.addons.join(', ') : 'Ninguno adicional');
    set('sum-city', state.city.trim() || 'Salta Capital, Argentina');
    set('sum-range', est.rangeFormatted);
    set('sum-usd', `${est.usdFormatted} (ref. dólar blue $${formatBlue(cfg.dolarBlueArs)})`);
    set('message-preview', est.whatsappMessage);
    renderDeliverables();
  }

  function syncFields() {
    const ind = document.getElementById('cp-industry');
    const city = document.getElementById('cp-city');
    const notes = document.getElementById('cp-notes');
    if (ind) ind.value = state.industry;
    if (city) city.value = state.city;
    if (notes) notes.value = state.notes;
  }

  function goToStep(stepNum) {
    const target = Math.max(1, Math.min(3, stepNum));
    state.step = target;
    [1, 2, 3].forEach((n) => {
      const tab = document.getElementById(`tab-step-${n}`);
      const panel = document.getElementById(`panel-step-${n}`);
      if (tab) {
        tab.classList.toggle('is-active', n === target);
        tab.classList.toggle('is-done', n < target);
        tab.setAttribute('aria-selected', n === target ? 'true' : 'false');
      }
      if (panel) panel.classList.toggle('is-active', n === target);
    });
  }

  function clearErrors() {
    ['err-step-1', 'err-step-2', 'err-step-3'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
  }

  function validateStep(n) {
    clearErrors();
    if (n === 2 && state.industry.trim().length < 2) {
      document.getElementById('err-step-2').textContent = 'Indicá el rubro o actividad de tu negocio.';
      return false;
    }
    if (n === 3 && state.city.trim().length < 2) {
      document.getElementById('err-step-3').textContent = 'Indicá tu ciudad o país.';
      return false;
    }
    return true;
  }

  function resetQuote() {
    state.resetSnapshot = {
      packageId: state.packageId,
      stage: state.stage,
      industry: state.industry,
      addons: [...state.addons],
      city: state.city,
      notes: state.notes,
      step: state.step,
    };
    state.packageId = 'landing';
    state.stage = 'lanzar_rapido';
    state.industry = '';
    state.addons = [];
    state.city = 'Salta Capital, Argentina';
    state.notes = '';
    state.serverEstimate = null;
    clearErrors();
    syncFields();
    renderPickers();
    updateSummary();
    goToStep(1);
    saveDraft();
    showSnackbar('Consulta reiniciada.', 'Deshacer', () => {
      if (!state.resetSnapshot) return;
      Object.assign(state, state.resetSnapshot);
      state.serverEstimate = null;
      syncFields();
      renderPickers();
      updateSummary();
      goToStep(state.step);
      saveDraft();
    });
  }

  async function submitQuote(e) {
    e.preventDefault();
    if (!validateStep(2)) return goToStep(2);
    if (!validateStep(3)) return;

    const btn = document.getElementById('btn-submit-quote');
    const errEl = document.getElementById('err-step-3');
    const honeypot = document.getElementById('company_website')?.value || '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Calculando...';
    }

    try {
      const resp = await fetch('/api/project-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: state.packageId,
          stage: state.stage,
          industry: state.industry.trim(),
          addons: state.addons,
          city: state.city.trim(),
          notes: state.notes.trim(),
          company_website: honeypot,
        }),
      });
      let data = null;
      try {
        data = await resp.json();
      } catch (_parseErr) {
        data = null;
      }
      if (!resp.ok) {
        if (errEl && data?.error) {
          errEl.textContent = data.error;
          return;
        }
        state.serverEstimate = null;
        updateSummary();
        showSnackbar('Rango estimado calculado en el navegador.');
        return;
      }
      state.serverEstimate = data;
      updateSummary();
      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'quote_submitted', detail: state.packageId }),
        keepalive: true,
      }).catch(() => {});
      showSnackbar('Rango actualizado en el resumen.');
    } catch (_err) {
      state.serverEstimate = null;
      updateSummary();
      showSnackbar('Calculamos el rango en modo local.');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Preparar propuesta en 24 h';
      }
    }
  }

  async function handleWhatsapp() {
    const est = state.serverEstimate || computeLocalEstimate();
    if (cfg.whatsappConfigured && /^\d{10,15}$/.test(cfg.whatsappNumber)) {
      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'whatsapp_copy', detail: 'direct_open' }),
        keepalive: true,
      }).catch(() => {});
      window.open(`https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(est.whatsappMessage)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      await navigator.clipboard.writeText(est.whatsappMessage);
      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'whatsapp_copy', detail: 'clipboard' }),
        keepalive: true,
      }).catch(() => {});
      showSnackbar('Solicitud copiada. Lista para pegar en WhatsApp.');
    } catch (_err) {
      const prev = document.getElementById('message-preview');
      if (prev) {
        const range = document.createRange();
        range.selectNodeContents(prev);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      showSnackbar('Seleccionamos el mensaje para copiarlo.');
    }
  }

  function saveDraft() {
    try {
      if (localStorage.getItem(COOKIE_KEY) !== 'accepted') return;
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        packageId: state.packageId,
        stage: state.stage,
        industry: state.industry,
        addons: state.addons,
        city: state.city,
        notes: state.notes,
      }));
    } catch (_err) {}
  }

  function restoreDraft() {
    try {
      if (localStorage.getItem(COOKIE_KEY) !== 'accepted') return;
      const parsed = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (!parsed) return;
      if (cfg.packages.some((p) => p.id === parsed.packageId)) state.packageId = parsed.packageId;
      if (getStages().some((s) => s.id === parsed.stage)) state.stage = parsed.stage;
      if (typeof parsed.industry === 'string') state.industry = parsed.industry.slice(0, 60);
      if (Array.isArray(parsed.addons)) {
        state.addons = parsed.addons.filter((id) => cfg.addons.some((a) => a.id === id));
      }
      if (typeof parsed.city === 'string') state.city = parsed.city.slice(0, 80);
      if (typeof parsed.notes === 'string') state.notes = parsed.notes.slice(0, 400);
    } catch (_err) {}
  }

  function initStandardsTabs() {
    document.querySelectorAll('[data-std-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.stdTab;
        document.querySelectorAll('[data-std-tab]').forEach((b) => {
          b.setAttribute('aria-selected', b.dataset.stdTab === target ? 'true' : 'false');
        });
        document.querySelectorAll('[data-std-panel]').forEach((p) => {
          p.hidden = p.dataset.stdPanel !== target;
        });
      });
    });
  }

  function initSheet() {
    const sheet = document.getElementById('info-sheet');
    const backdrop = document.getElementById('sheet-backdrop');
    const open = () => {
      sheet?.classList.add('is-open');
      backdrop?.classList.add('is-open');
      sheet?.setAttribute('aria-hidden', 'false');
      document.getElementById('open-menu-sheet')?.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      sheet?.classList.remove('is-open');
      backdrop?.classList.remove('is-open');
      sheet?.setAttribute('aria-hidden', 'true');
      document.getElementById('open-menu-sheet')?.setAttribute('aria-expanded', 'false');
    };

    document.getElementById('open-rate-sheet')?.addEventListener('click', open);
    document.getElementById('open-menu-sheet')?.addEventListener('click', open);
    document.getElementById('close-info-sheet')?.addEventListener('click', close);
    backdrop?.addEventListener('click', close);
    document.querySelectorAll('[data-sheet-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.cpSelectDemo === 'function') window.cpSelectDemo(btn.dataset.sheetDemo);
        close();
        document.getElementById('ejemplos')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  function initCookies() {
    const banner = document.getElementById('cookie-banner');
    if (!banner) return;
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        banner.classList.add('is-visible');
        document.body.classList.add('has-cookie-banner');
      }
    } catch (_err) {
      banner.classList.add('is-visible');
      document.body.classList.add('has-cookie-banner');
    }

    document.getElementById('cookie-accept')?.addEventListener('click', () => {
      try { localStorage.setItem(COOKIE_KEY, 'accepted'); saveDraft(); } catch (_err) {}
      banner.classList.remove('is-visible');
      document.body.classList.remove('has-cookie-banner');
      showSnackbar('Preferencias guardadas.');
    });

    document.getElementById('cookie-essential')?.addEventListener('click', () => {
      try { localStorage.setItem(COOKIE_KEY, 'essential'); localStorage.removeItem(DRAFT_KEY); } catch (_err) {}
      banner.classList.remove('is-visible');
      document.body.classList.remove('has-cookie-banner');
    });
  }

  function initScrollUi() {
    const el = document.getElementById('hero-parallax');
    const fab = document.getElementById('fab-quote');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      if (el && !reduced) el.style.transform = `translate3d(0, ${(Math.min(y, 700) * 0.05).toFixed(1)}px, 0)`;
      if (fab) fab.classList.toggle('is-visible', y > 380);
      ticking = false;
    };
    update();
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  // API interna para que demos.js y roi-calc.js precarguen el cotizador
  window.cpApplyDemoPreset = (packageId, industry, addons = []) => {
    if (cfg.packages.some((p) => p.id === packageId)) state.packageId = packageId;
    if (industry) state.industry = industry;
    if (Array.isArray(addons)) {
      state.addons = addons.filter((id) => cfg.addons.some((a) => a.id === id));
    }
    state.serverEstimate = null;
    syncFields();
    renderPickers();
    updateSummary();
    goToStep(2);
    saveDraft();
    showSnackbar('Ejemplo cargado en el cotizador.');
  };

  function bindEvents() {
    document.querySelectorAll('[data-next]').forEach((b) => {
      b.addEventListener('click', () => {
        if (validateStep(state.step)) goToStep(Number(b.dataset.next));
      });
    });
    document.querySelectorAll('[data-prev]').forEach((b) => {
      b.addEventListener('click', () => goToStep(Number(b.dataset.prev)));
    });
    [1, 2, 3].forEach((n) => {
      document.getElementById(`tab-step-${n}`)?.addEventListener('click', () => {
        if (n <= state.step || validateStep(state.step)) goToStep(n);
      });
    });
    document.getElementById('cp-industry')?.addEventListener('input', (e) => {
      state.industry = e.target.value;
      state.serverEstimate = null;
      updateSummary();
      saveDraft();
    });
    document.getElementById('cp-city')?.addEventListener('input', (e) => {
      state.city = e.target.value;
      state.serverEstimate = null;
      updateSummary();
      saveDraft();
    });
    document.getElementById('cp-notes')?.addEventListener('input', (e) => {
      state.notes = e.target.value;
      state.serverEstimate = null;
      updateSummary();
      saveDraft();
    });
    document.getElementById('quote-form')?.addEventListener('submit', submitQuote);
    document.getElementById('btn-whatsapp-action')?.addEventListener('click', handleWhatsapp);
    document.getElementById('btn-reset-quote-1')?.addEventListener('click', resetQuote);
    document.getElementById('btn-reset-quote-2')?.addEventListener('click', resetQuote);
    document.getElementById('fab-quote')?.addEventListener('click', () => {
      document.getElementById('cotizador')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  async function loadPublicConfig() {
    try {
      const resp = await fetch('/api/public-config', { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data || typeof data !== 'object') return;
      if (Number.isFinite(Number(data.dolarBlueArs)) && Number(data.dolarBlueArs) > 0) {
        cfg.dolarBlueArs = Number(data.dolarBlueArs);
      }
      if (typeof data.dolarBlueDate === 'string' && data.dolarBlueDate) {
        cfg.dolarBlueDate = data.dolarBlueDate;
      }
      if (typeof data.whatsappNumber === 'string' && data.whatsappNumber) {
        cfg.whatsappNumber = data.whatsappNumber;
      }
      if (typeof data.whatsappDisplay === 'string' && data.whatsappDisplay) {
        cfg.whatsappDisplay = data.whatsappDisplay;
      }
      cfg.whatsappConfigured = Boolean(data.whatsappConfigured);
      hydrateBrand();
      renderPickers();
      updateSummary();
      if (typeof window.cpRefreshDemos === 'function') window.cpRefreshDemos();
      if (typeof window.cpRefreshRoiCalc === 'function') window.cpRefreshRoiCalc();
    } catch (_err) {
      // Mantiene valores locales de siteConfig.js
    }
  }

  restoreDraft();
  hydrateBrand();
  renderPickers();
  syncFields();
  updateSummary();
  initStandardsTabs();
  initSheet();
  initCookies();
  initScrollUi();
  bindEvents();
  loadPublicConfig();
})();
