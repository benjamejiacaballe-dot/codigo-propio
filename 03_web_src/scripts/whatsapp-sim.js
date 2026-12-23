/**
 * Simulador en vivo del agente automático de WhatsApp (Video 5):
 * 1) Respuesta instantánea con menú/catálogo y precios exactos
 * 2) Envío de QR de pago
 * 3) Detección de comprobantes de pago con tarjeta de revisión para el dueño
 * 4) Control de stock en un toque (Ofrecido / Pausado) sincronizado con la IA
 */
(() => {
  'use strict';

  const formatArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(v);

  const SCENARIOS = {
    restaurante: {
      name: 'Brasa Norte',
      subtitle: 'Atención automática 24 h',
      alias: 'brasa.norte.salta',
      defaultAmount: 18500,
      items: [
        { id: 'bife', name: 'Bife de chorizo con papas', price: 18500, active: true },
        { id: 'empanadas', name: 'Docena de empanadas salteñas', price: 16200, active: true },
        { id: 'silpancho', name: 'Silpancho del día', price: 12400, active: true },
        { id: 'milanesa', name: 'Sándwich de milanesa', price: 9600, active: false },
      ],
      quickPrompts: [
        '¿Qué hay disponible hoy?',
        'Pasame el QR para pagar',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, soy el asistente automático de Brasa Norte. Consultame el menú disponible hoy, horarios o pedí el QR para confirmar tu pedido.',
    },
    ropa: {
      name: 'Norte Crudo',
      subtitle: 'Stock sincronizado en vivo',
      alias: 'norte.crudo.ar',
      defaultAmount: 62000,
      items: [
        { id: 'denim', name: 'Campera denim crudo (S / M)', price: 78500, active: true },
        { id: 'sobrecamisa', name: 'Sobrecamisa pesada (S / M / L)', price: 62000, active: true },
        { id: 'remera', name: 'Remera box pesada (todos)', price: 28500, active: true },
        { id: 'buzo', name: 'Buzo gris lavado (L)', price: 54000, active: false },
      ],
      quickPrompts: [
        '¿Qué prendas tenés en stock?',
        'Pasame el QR para reservar',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, te atiendo al instante desde Norte Crudo. Decime qué prenda buscás, te confirmo stock y te envío el QR si querés reservar.',
    },
    carpinteria: {
      name: 'Forja y Veta',
      subtitle: 'Pre-presupuesto automático',
      alias: 'forja.veta.salta',
      defaultAmount: 120000,
      items: [
        { id: 'mesas', name: 'Mesas a medida (desde)', price: 546000, active: true },
        { id: 'escritorios', name: 'Escritorios hierro/madera (desde)', price: 375000, active: true },
        { id: 'soldadura', name: 'Soldadura a domicilio (desde)', price: 77000, active: true },
        { id: 'pergolas', name: 'Agenda estructuras grandes', price: 989000, active: false },
      ],
      quickPrompts: [
        '¿Qué trabajos están tomando?',
        'Pasame el QR para la seña',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, soy el asistente de Forja y Veta en Salta Capital. Recordá que no hacemos puertas ni portones. Consultame rubros disponibles o cómo reservar fecha.',
    },
  };

  const state = {
    scenarioKey: 'restaurante',
    stock: {},
    messages: [],
    pendingReceipt: null,
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function track(event, detail) {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, detail }),
      keepalive: true,
    }).catch(() => {});
  }

  function nowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function initScenario(key) {
    const sc = SCENARIOS[key];
    state.scenarioKey = key;
    state.stock = {};
    sc.items.forEach((it) => {
      state.stock[it.id] = it.active;
    });
    state.pendingReceipt = null;
    state.messages = [
      { from: 'bot', type: 'text', text: sc.greeting, time: nowTime() },
    ];
    render();
  }

  function buildQrSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('width', '124');
    svg.setAttribute('height', '124');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Código QR de pago simulado');
    svg.style.background = '#FFFFFF';
    svg.style.padding = '8px';
    svg.style.borderRadius = '8px';

    // Matriz geométrica limpia con esquinas de QR reales
    const cells = [
      [0,0,7,7],[1,1,5,5],[2,2,3,3],
      [14,0,7,7],[15,1,5,5],[16,2,3,3],
      [0,14,7,7],[1,15,5,5],[2,16,3,3],
    ];
    const u = 120 / 21;
    cells.forEach(([x, y, w, h], idx) => {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', String(x * u));
      r.setAttribute('y', String(y * u));
      r.setAttribute('width', String(w * u));
      r.setAttribute('height', String(h * u));
      r.setAttribute('fill', idx % 3 === 1 ? '#FFFFFF' : '#080808');
      svg.appendChild(r);
    });
    // Patrón determinista central (sin aspecto aleatorio roto)
    const dots = [
      [9,1],[11,1],[9,3],[10,4],[12,3],[9,6],[11,6],[8,8],[10,8],[12,8],[14,9],[16,9],[18,9],
      [9,10],[11,10],[13,11],[15,10],[17,12],[19,10],[9,13],[10,14],[12,13],[14,14],[16,13],
      [18,15],[20,14],[9,16],[11,17],[13,16],[15,18],[17,17],[19,19],[10,19],[12,20],[14,19],
      [1,9],[3,9],[5,10],[2,11],[4,12],[6,11],[16,16],[18,18],[14,17],
    ];
    dots.forEach(([cx, cy]) => {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', String(cx * u));
      r.setAttribute('y', String(cy * u));
      r.setAttribute('width', String(u));
      r.setAttribute('height', String(u));
      r.setAttribute('fill', '#080808');
      svg.appendChild(r);
    });
    return svg;
  }

  function handleUserMessage(rawText) {
    const sc = SCENARIOS[state.scenarioKey];
    const clean = String(rawText || '').trim().slice(0, 220);
    if (!clean) return;

    state.messages.push({ from: 'user', type: 'text', text: clean, time: nowTime() });
    const lower = clean.toLowerCase();

    if (lower.includes('comprobante') || lower.includes('pagué') || lower.includes('pague') || lower.includes('transferí')) {
      const refNum = `MP-${Math.floor(100000 + Math.random() * 899999)}`;
      const amount = sc.defaultAmount;
      const dateStr = `23/12/2026 ${nowTime()}`;
      state.pendingReceipt = {
        amount,
        bank: 'Mercado Pago',
        reference: refNum,
        date: dateStr,
        confirmed: false,
      };
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: `Recibí tu comprobante por ${formatArs(amount)} (Ref. ${refNum}, Mercado Pago). Ya envié los datos extraídos al dueño para confirmar acreditación y dejarte el pedido listo.`,
        time: nowTime(),
      });
    } else if (lower.includes('qr') || lower.includes('pagar') || lower.includes('alias') || lower.includes('seña') || lower.includes('reservar')) {
      state.messages.push({
        from: 'bot',
        type: 'qr',
        alias: sc.alias,
        amount: sc.defaultAmount,
        text: `Acá tenés el QR para abonar ${formatArs(sc.defaultAmount)} (Alias: ${sc.alias}). Apenas transfieras, enviame la captura del comprobante y lo valido en el acto.`,
        time: nowTime(),
      });
    } else {
      const available = sc.items.filter((it) => state.stock[it.id]);
      const paused = sc.items.filter((it) => !state.stock[it.id]);
      const strip = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const lowerNorm = strip(clean);
      const askedPaused = paused.find((p) => lowerNorm.includes(strip(p.name.split(' ')[0])));

      if (askedPaused) {
        const alt = available.length > 0
          ? available.map((a) => `${a.name} (${formatArs(a.price)})`).join(' / ')
          : 'Por ahora no quedan opciones activas hoy.';
        state.messages.push({
          from: 'bot',
          type: 'text',
          text: `${askedPaused.name} está pausado en este momento por cupo o stock. Actualmente sí tengo disponible: ${alt}.`,
          time: nowTime(),
        });
      } else if (available.length === 0) {
        state.messages.push({
          from: 'bot',
          type: 'text',
          text: 'En este momento el dueño pausó todas las opciones del día. Dejame tu consulta y te avisamos apenas se libere stock.',
          time: nowTime(),
        });
      } else {
        const listText = available.map((a) => `- ${a.name}: ${formatArs(a.price)}`).join('\n');
        const pausedNote = paused.length > 0
          ? `\n(No disponible ahora: ${paused.map((p) => p.name.split(' (')[0]).join(', ')})`
          : '';
        state.messages.push({
          from: 'bot',
          type: 'text',
          text: `Esto es lo disponible ahora mismo:\n${listText}${pausedNote}\n\nSi querés confirmar, pedime el QR de pago.`,
          time: nowTime(),
        });
      }
    }

    track('wa_sim_message', state.scenarioKey);
    render();
    const log = document.getElementById('wa-chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  function render() {
    const sc = SCENARIOS[state.scenarioKey];
    const titleEl = document.getElementById('wa-bot-name');
    const subEl = document.getElementById('wa-bot-sub');
    const log = document.getElementById('wa-chat-log');
    const quick = document.getElementById('wa-quick-row');
    const stockHost = document.getElementById('wa-stock-list');
    const receiptHost = document.getElementById('wa-receipt-box');

    if (titleEl) titleEl.textContent = sc.name;
    if (subEl) subEl.textContent = sc.subtitle;

    if (log) {
      log.innerHTML = '';
      state.messages.forEach((m) => {
        const bubble = el('div', `wa-bubble ${m.from === 'user' ? 'is-user' : 'is-bot'}`);
        const txt = el('div', 'wa-bubble-text', m.text);
        bubble.appendChild(txt);
        if (m.type === 'qr') {
          const qrBox = el('div', 'wa-qr-card');
          qrBox.appendChild(buildQrSvg());
          qrBox.appendChild(el('span', 'mono', `Alias: ${m.alias}`));
          bubble.appendChild(qrBox);
        }
        bubble.appendChild(el('span', 'wa-time mono', m.time));
        log.appendChild(bubble);
      });
    }

    if (quick) {
      quick.innerHTML = '';
      sc.quickPrompts.forEach((q) => {
        const b = el('button', 'wa-quick-btn', q);
        b.type = 'button';
        b.addEventListener('click', () => handleUserMessage(q));
        quick.appendChild(b);
      });
    }

    if (stockHost) {
      stockHost.innerHTML = '';
      sc.items.forEach((it) => {
        const active = Boolean(state.stock[it.id]);
        const row = el('div', 'wa-stock-row');
        const info = el('div');
        info.appendChild(el('strong', '', it.name));
        info.appendChild(el('span', 'mono', formatArs(it.price)));

        const toggle = el('button', `wa-toggle-btn${active ? ' is-on' : ''}`, active ? 'Ofrecido' : 'Pausado');
        toggle.type = 'button';
        toggle.setAttribute('aria-pressed', active ? 'true' : 'false');
        toggle.addEventListener('click', () => {
          state.stock[it.id] = !state.stock[it.id];
          track('wa_sim_stock_toggle', `${state.scenarioKey}:${it.id}`);
          render();
        });

        row.appendChild(info);
        row.appendChild(toggle);
        stockHost.appendChild(row);
      });
    }

    if (receiptHost) {
      receiptHost.innerHTML = '';
      if (!state.pendingReceipt) {
        receiptHost.appendChild(el('p', 'wa-receipt-empty', 'Tocá "Simular envío de comprobante" en el chat para ver cómo la IA extrae monto, banco, referencia y fecha.'));
      } else {
        const r = state.pendingReceipt;
        const card = el('div', `wa-receipt-card${r.confirmed ? ' is-confirmed' : ''}`);
        card.appendChild(el('strong', '', r.confirmed ? 'Pago acreditado y confirmado' : 'Comprobante detectado'));
        const grid = el('dl', 'wa-receipt-dl');
        [
          ['Monto', formatArs(r.amount)],
          ['Billetera', r.bank],
          ['Referencia', r.reference],
          ['Fecha', r.date],
        ].forEach(([k, v]) => {
          grid.appendChild(el('dt', '', k));
          grid.appendChild(el('dd', 'mono', v));
        });
        card.appendChild(grid);

        if (!r.confirmed) {
          const confirmBtn = el('button', 'btn btn-primary', 'Confirmar acreditación');
          confirmBtn.type = 'button';
          confirmBtn.style.width = '100%';
          confirmBtn.style.minHeight = '42px';
          confirmBtn.addEventListener('click', () => {
            r.confirmed = true;
            state.messages.push({
              from: 'bot',
              type: 'text',
              text: `Listo, acreditación confirmada (${r.reference}). Tu pedido quedó reservado y te avisamos apenas salga.`,
              time: nowTime(),
            });
            render();
            const logEl = document.getElementById('wa-chat-log');
            if (logEl) logEl.scrollTop = logEl.scrollHeight;
          });
          card.appendChild(confirmBtn);
        }
        receiptHost.appendChild(card);
      }
    }
  }

  function init() {
    document.querySelectorAll('[data-wa-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-wa-scenario]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.waScenario === btn.dataset.waScenario ? 'true' : 'false');
        });
        initScenario(btn.dataset.waScenario);
      });
    });

    const form = document.getElementById('wa-input-form');
    const input = document.getElementById('wa-input-text');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      handleUserMessage(input.value);
      input.value = '';
    });

    initScenario('restaurante');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
