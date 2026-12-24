/**
 * Calculadora interactiva de retorno y costo acumulado (alquiler de plataformas vs. Código Propio).
 * Toma el valor de referencia de siteConfig.js y dólar blue actualizado.
 */
(() => {
  'use strict';

  const cfg = window.CP_CONFIG || { dolarBlueArs: 1705, packages: [], addons: [] };
  const roundK = (v) => Math.round(v / 1000) * 1000;
  const formatArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(roundK(v));

  const SCENARIOS = {
    tienda: {
      label: 'Tienda Online',
      packageId: 'tienda_3pasos',
      addons: [],
      industry: 'Tienda online de venta directa',
      plan: 85000,
      sales: 2500000,
      commissionRate: 0.02,
      hasBot: false,
      hasMaint: true,
    },
    restaurante: {
      label: 'Restaurante / Pedidos',
      packageId: 'tienda_3pasos',
      addons: [],
      industry: 'Restaurante y pedidos online',
      plan: 30000,
      sales: 1800000,
      commissionRate: 0.02,
      hasBot: true,
      hasMaint: false,
    },
    consultorio: {
      label: 'Consultorio / Turnos',
      packageId: 'sitio_completo',
      addons: ['turnero_online'],
      industry: 'Consultorio médico con turnos online',
      plan: 30000,
      sales: 1500000,
      commissionRate: 0,
      hasBot: true,
      hasMaint: false,
    },
    web_whatsapp: {
      label: 'Web + WhatsApp IA',
      packageId: 'landing',
      addons: ['whatsapp_bot'],
      industry: 'Landing Page con WhatsApp IA',
      plan: 0,
      sales: 1000000,
      commissionRate: 0,
      hasBot: true,
      hasMaint: true,
    },
  };

  const BOT_MONTHLY_ARS = 85000;
  const MAINT_MONTHLY_ARS = 45000;

  const state = {
    scenario: 'tienda',
    plan: 85000,
    sales: 2500000,
    commissionRate: 0.02,
    hasBot: false,
    hasMaint: true,
  };

  function track(detail) {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'roi_calc_interact', detail }),
      keepalive: true,
    }).catch(() => {});
  }

  function getOneTimeInvestment(sc) {
    const pkg = (cfg.packages || []).find((p) => p.id === sc.packageId);
    const baseMin = pkg ? pkg.baseUsdMin : 340;
    const baseMax = pkg ? pkg.baseUsdMax : 590;
    let addMin = 0;
    let addMax = 0;
    (sc.addons || []).forEach((id) => {
      const a = (cfg.addons || []).find((x) => x.id === id);
      if (a) {
        addMin += a.usdMin;
        addMax += a.usdMax;
      }
    });
    const minUsd = baseMin + addMin;
    const maxUsd = baseMax + addMax;
    const midUsd = Math.round((minUsd + maxUsd) / 2);
    return {
      minUsd,
      maxUsd,
      midUsd,
      ars: roundK(midUsd * (cfg.dolarBlueArs || 1705)),
      pkgName: pkg ? pkg.name : 'Solución a medida',
    };
  }

  function syncControls() {
    document.querySelectorAll('[data-roi-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.roiScenario === state.scenario ? 'true' : 'false');
    });
    const planSel = document.getElementById('roi-plan');
    if (planSel) planSel.value = String(state.plan);
    const salesInput = document.getElementById('roi-sales');
    if (salesInput) salesInput.value = String(state.sales);
    const salesOut = document.getElementById('roi-sales-val');
    if (salesOut) salesOut.textContent = formatArs(state.sales);
    document.querySelectorAll('[data-roi-commission]').forEach((btn) => {
      const isActive = Number(btn.dataset.roiCommission) === state.commissionRate;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    const botToggle = document.getElementById('roi-bot');
    if (botToggle) botToggle.setAttribute('aria-pressed', state.hasBot ? 'true' : 'false');
    const maintToggle = document.getElementById('roi-maint');
    if (maintToggle) maintToggle.setAttribute('aria-pressed', state.hasMaint ? 'true' : 'false');
  }

  function setBar(id, value, maxVal) {
    const bar = document.getElementById(id);
    if (!bar) return;
    const pct = maxVal > 0 ? Math.max(value > 0 ? 4 : 0, Math.min(100, Math.round((value / maxVal) * 100))) : 0;
    bar.style.width = `${pct}%`;
  }

  function render() {
    const sc = SCENARIOS[state.scenario] || SCENARIOS.tienda;
    const inv = getOneTimeInvestment(sc);
    const commissionArs = Math.round(state.sales * state.commissionRate);
    const monthlyRent = state.plan
      + commissionArs
      + (state.hasBot ? BOT_MONTHLY_ARS : 0)
      + (state.hasMaint ? MAINT_MONTHLY_ARS : 0);

    const rent12 = monthlyRent * 12;
    const rent24 = monthlyRent * 24;
    const savings24 = rent24 - inv.ars;
    const maxChart = Math.max(rent24, inv.ars, 1);

    const set = (id, text) => {
      const node = document.getElementById(id);
      if (node) node.textContent = text;
    };

    set('roi-monthly-rent', `${formatArs(monthlyRent)} / mes`);
    set('roi-monthly-detail', state.commissionRate > 0
      ? `Incluye ${formatArs(commissionArs)} en comisión (${Math.round(state.commissionRate * 100)} %)`
      : 'Sin comisión porcentual por venta');
    set('roi-own-label', `${sc.label} (ref. punto medio ${inv.midUsd} USD)`);
    set('roi-rent-12', formatArs(rent12));
    set('roi-own-12', formatArs(inv.ars));
    set('roi-rent-24', formatArs(rent24));
    set('roi-own-24', formatArs(inv.ars));

    setBar('roi-bar-rent-12', rent12, maxChart);
    setBar('roi-bar-own-12', inv.ars, maxChart);
    setBar('roi-bar-rent-24', rent24, maxChart);
    setBar('roi-bar-own-24', inv.ars, maxChart);

    if (monthlyRent <= 0) {
      set('roi-savings-24', 'Sin abono actual ($0)');
      set('roi-savings-note', 'Si hoy no pagás plataformas mensuales, tu ganancia principal es empezar con código 100 % propio, sin comisiones ni ataduras desde el día 1.');
      set('roi-breakeven', 'No aplica');
    } else if (savings24 <= 0) {
      set('roi-savings-24', 'Inversión mayor al alquiler a 24 meses');
      set('roi-savings-note', `Con un gasto mensual de ${formatArs(monthlyRent)}, la inversión única se amortiza más allá de los 24 meses, aunque conservás la propiedad total del código.`);
      const be = Math.ceil(inv.ars / monthlyRent);
      set('roi-breakeven', `Mes ${be} aprox.`);
    } else {
      set('roi-savings-24', formatArs(savings24));
      set('roi-savings-note', 'Ahorro estimado en 24 meses respecto a alquilar plataformas y abonos.');
      const be = Math.ceil(inv.ars / monthlyRent);
      set('roi-breakeven', `Mes ${be}`);
    }

    syncControls();
  }

  function applyScenario(key) {
    const sc = SCENARIOS[key];
    if (!sc) return;
    state.scenario = key;
    state.plan = sc.plan;
    state.sales = sc.sales;
    state.commissionRate = sc.commissionRate;
    state.hasBot = sc.hasBot;
    state.hasMaint = sc.hasMaint;
    render();
    track(`scenario:${key}`);
  }

  function init() {
    if (!document.getElementById('roi-calc')) return;

    document.querySelectorAll('[data-roi-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => applyScenario(btn.dataset.roiScenario));
    });

    document.getElementById('roi-plan')?.addEventListener('change', (e) => {
      state.plan = Math.max(0, Number.parseInt(e.target.value, 10) || 0);
      render();
    });

    document.getElementById('roi-sales')?.addEventListener('input', (e) => {
      state.sales = Math.max(500000, Math.min(12000000, Number.parseInt(e.target.value, 10) || 500000));
      render();
    });

    document.querySelectorAll('[data-roi-commission]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.commissionRate = Number(btn.dataset.roiCommission) === 0.02 ? 0.02 : 0;
        render();
      });
    });

    document.getElementById('roi-bot')?.addEventListener('click', () => {
      state.hasBot = !state.hasBot;
      render();
    });

    document.getElementById('roi-maint')?.addEventListener('click', () => {
      state.hasMaint = !state.hasMaint;
      render();
    });

    document.getElementById('roi-quote-btn')?.addEventListener('click', () => {
      const sc = SCENARIOS[state.scenario] || SCENARIOS.tienda;
      track(`quote:${state.scenario}`);
      if (typeof window.cpApplyDemoPreset === 'function') {
        window.cpApplyDemoPreset(sc.packageId, sc.industry, sc.addons || []);
      }
      document.getElementById('cotizador')?.scrollIntoView({ behavior: 'smooth' });
    });

    render();
  }

  window.cpRefreshRoiCalc = render;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
