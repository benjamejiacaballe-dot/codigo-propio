/**
 * Simulador anti-fraude del agente de WhatsApp Cloud API + Flows 7.3 (Playbook 2026):
 * 1) Respuestas consolidadas (optimizadas para facturación por mensaje desde oct. 2026)
 * 2) QR dinámico de un solo uso (15 min vía Orders API) con reserva atómica de stock
 * 3) Conciliación por Webhook firmado (HMAC + idempotencia) — NUNCA auto-aprueba capturas por OCR
 * 4) Stock con estados Disponible / Reservado (15m) / Pausado en un toque
 */
(() => {
  'use strict';

  const formatArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(v);

  const WALLETS = {
    mp: { id: 'mp', label: 'Mercado Pago', prefix: 'MP' },
    transferencia: { id: 'transferencia', label: 'Transferencia Bancaria', prefix: 'TB' },
    modo: { id: 'modo', label: 'MODO', prefix: 'MODO' },
  };

  const SCENARIOS = {
    restaurante: {
      name: 'Brasa Norte',
      subtitle: 'Cloud API + Flows 7.3',
      alias: 'brasa.norte.salta',
      defaultAmount: 18500,
      hours: 'Martes a Domingo, 12:00 a 15:30 y 20:00 a 23:30.',
      zone: 'Salta Centro (calle Balcarce al 400).',
      deliveryInfo: 'Retiro sin cargo ($0), Salta Centro $2.800, Tres Cerritos $3.500.',
      items: [
        { id: 'bife', name: 'Bife de chorizo con papas', price: 18500, status: 'available' },
        { id: 'empanadas', name: 'Docena de empanadas salteñas', price: 16200, status: 'available' },
        { id: 'silpancho', name: 'Silpancho del día', price: 12400, status: 'available' },
        { id: 'milanesa', name: 'Sándwich de milanesa', price: 9600, status: 'paused' },
      ],
      quickPrompts: [
        '¿Qué hay disponible y horarios?',
        'Generar QR dinámico (15 min)',
        'Probar captura alterada',
      ],
      greeting: 'Hola, soy el asistente oficial de Brasa Norte (WhatsApp Cloud API). Para ahorrar mensajes respondo menú, horarios y envíos en un solo bloque, y emito QR dinámico por 15 min.',
    },
    ropa: {
      name: 'Norte Crudo',
      subtitle: 'Reserva atómica por talle',
      alias: 'norte.crudo.ar',
      defaultAmount: 62000,
      hours: 'Lunes a Sábado, 10:00 a 13:30 y 17:00 a 21:00.',
      zone: 'Salta Centro (calle Caseros).',
      deliveryInfo: 'Retiro sin cargo, moto Salta Capital $3.000 y envíos al interior. 10 % OFF transferencia.',
      items: [
        { id: 'denim', name: 'Campera denim crudo (S / M)', price: 78500, status: 'available' },
        { id: 'sobrecamisa', name: 'Sobrecamisa pesada (S / M / L)', price: 62000, status: 'available' },
        { id: 'remera', name: 'Remera box pesada (todos)', price: 28500, status: 'available' },
        { id: 'buzo', name: 'Buzo gris lavado (L)', price: 54000, status: 'paused' },
      ],
      quickPrompts: [
        '¿Qué prendas y envíos tenés?',
        'Generar QR dinámico (15 min)',
        'Probar captura alterada',
      ],
      greeting: 'Hola, te atiendo desde Norte Crudo. Al generar un QR dinámico reservo tu talle por 15 min para evitar sobreventa simultánea.',
    },
    turismo: {
      name: 'Hotel Valle Calchaquí',
      subtitle: 'Reservas NOA + Webhook HMAC',
      alias: 'valle.calchaqui.salta',
      defaultAmount: 45000,
      hours: 'Check-in desde 14:00, check-out hasta 11:00. Recepción 08:00 a 22:00.',
      zone: 'Valles Calchaquíes, Salta (traslados desde Salta Capital).',
      deliveryInfo: 'Desayuno regional incluido y salida en combi desde Salta Centro. Seña del 30 % por QR dinámico.',
      items: [
        { id: 'suite_cerro', name: 'Suite Cerro (por noche)', price: 78000, status: 'available' },
        { id: 'loft_jardin', name: 'Loft Jardín (por noche)', price: 62000, status: 'available' },
        { id: 'cafayate', name: 'Excursión Cafayate y Bodegas (por pers.)', price: 38000, status: 'available' },
        { id: 'salinas', name: 'Excursión Salinas Grandes (por pers.)', price: 46000, status: 'paused' },
      ],
      quickPrompts: [
        'Habitaciones, check-in y traslados',
        'Generar QR dinámico (15 min)',
        'Probar captura alterada',
      ],
      greeting: 'Hola, soy el asistente de Hotel Valle Calchaquí. Bloqueamos la fecha por 15 min con QR dinámico y confirmamos únicamente por webhook acreditado.',
    },
    consultorio: {
      name: 'Clínica Salta Norte',
      subtitle: 'Turnos atómicos y coberturas',
      alias: 'clinica.salta.norte',
      defaultAmount: 15000,
      hours: 'Lunes a Viernes, 08:30 a 20:00. Sábados 09:00 a 13:00.',
      zone: 'Tres Cerritos, Salta Capital.',
      deliveryInfo: 'Atención con turno previo. Obras sociales: IPS Salta, OSDE, Swiss Medical y Particular.',
      items: [
        { id: 'odonto', name: 'Odontología — Hoy 16:30', price: 24000, status: 'available' },
        { id: 'clinica', name: 'Clínica Médica — Mañana 10:30', price: 19000, status: 'available' },
        { id: 'kine', name: 'Kinesiología — Mañana 15:00', price: 18000, status: 'available' },
        { id: 'derma', name: 'Dermatología — Jueves 18:00', price: 28000, status: 'paused' },
      ],
      quickPrompts: [
        'Turnos libres y obras sociales',
        'Generar QR dinámico (15 min)',
        'Probar captura alterada',
      ],
      greeting: 'Hola, te comunicaste con Clínica Salta Norte. Reservamos tu horario por 15 min mientras se acredita la seña por webhook.',
    },
    inmobiliaria: {
      name: 'Cerro & Valle',
      subtitle: 'Visitas y reservas verificadas',
      alias: 'cerro.valle.salta',
      defaultAmount: 50000,
      hours: 'Lunes a Viernes, 09:00 a 18:30. Sábados 09:30 a 13:00.',
      zone: 'Salta Capital (Tres Cerritos, Grand Bourg, Centro y San Lorenzo).',
      deliveryInfo: 'Visitas presenciales o videollamada para consultas desde otra provincia.',
      items: [
        { id: 'depto_tc', name: 'Alq. Depto Tres Cerritos (mes)', price: 716000, status: 'available' },
        { id: 'semi_centro', name: 'Alq. Semipiso Centro Belgrano (mes)', price: 580000, status: 'available' },
        { id: 'casa_gb', name: 'Venta Casa Grand Bourg', priceLabel: 'USD 138.000', status: 'available' },
        { id: 'chalet_sl', name: 'Venta Chalet San Lorenzo', priceLabel: 'USD 185.000', status: 'paused' },
      ],
      quickPrompts: [
        'Propiedades y cómo coordinar visita',
        'Generar QR dinámico (15 min)',
        'Probar captura alterada',
      ],
      greeting: 'Hola, soy el asistente de Cerro & Valle. Consultame propiedades en Salta o emití un QR dinámico único de reserva.',
    },
    barberia: {
      name: 'Oficio & Navaja',
      subtitle: 'Señas seguras sin duplicados',
      alias: 'oficio.navaja.salta',
      defaultAmount: 9000,
      hours: 'Martes a Sábado, 10:00 a 20:30 de corrido.',
      zone: 'Salta Centro (a dos cuadras de Plaza 9 de Julio).',
      deliveryInfo: 'Turnos puntuales de 15 a 55 min. Seña por QR dinámico de un solo uso.',
      items: [
        { id: 'corte_mateo', name: 'Corte clásico — Mateo 16:00', price: 12000, status: 'available' },
        { id: 'combo_lucas', name: 'Combo completo — Lucas 17:30', price: 18000, status: 'available' },
        { id: 'barba_franco', name: 'Perfilado barba — Franco 18:15', price: 8500, status: 'available' },
        { id: 'express_mateo', name: 'Turno noche — Mateo 20:00', price: 12000, status: 'paused' },
      ],
      quickPrompts: [
        'Turnos, precios y horarios',
        'Generar QR dinámico (15 min)',
        'Probar captura alterada',
      ],
      greeting: 'Hola, te atiendo desde Oficio & Navaja. Elegí tu turno y congelalo 15 min con QR dinámico de un solo uso.',
    },
  };

  const state = {
    scenarioKey: 'restaurante',
    walletId: 'mp',
    stock: {}, // { [itemId]: 'available' | 'reserved' | 'paused' }
    messages: [],
    activeOrder: null, // { orderRef, itemId, itemName, amount, walletLabel, expiresAt, confirmed, idempotencyKey, hmacSig }
    fraudTest: null, // { sha256, fileLabel, time }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function itemPriceText(it) {
    return it.priceLabel || formatArs(it.price);
  }

  function strip(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function randomHex(byteLen) {
    const arr = new Uint8Array(byteLen);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < byteLen; i += 1) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function nowTime(offsetMin = 0) {
    const d = new Date(Date.now() + offsetMin * 60000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function track(event, detail) {
    if (typeof window.cpTrackEvent === 'function') {
      window.cpTrackEvent(event, detail);
    }
  }

  function scrollChatBottom() {
    const log = document.getElementById('wa-chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  function buildQrSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('width', '124');
    svg.setAttribute('height', '124');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Código QR dinámico de un solo uso simulado');
    svg.style.background = '#FFFFFF';
    svg.style.padding = '8px';
    svg.style.borderRadius = '8px';

    const u = 120 / 21;
    const cells = [
      [0, 0, 7, 7], [1, 1, 5, 5], [2, 2, 3, 3],
      [14, 0, 7, 7], [15, 1, 5, 5], [16, 2, 3, 3],
      [0, 14, 7, 7], [1, 15, 5, 5], [2, 16, 3, 3],
    ];
    cells.forEach(([x, y, w, h], idx) => {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', String(x * u));
      r.setAttribute('y', String(y * u));
      r.setAttribute('width', String(w * u));
      r.setAttribute('height', String(h * u));
      r.setAttribute('fill', idx % 3 === 1 ? '#FFFFFF' : '#080808');
      svg.appendChild(r);
    });
    const dots = [
      [9, 1], [11, 1], [9, 3], [10, 4], [12, 3], [9, 6], [11, 6], [8, 8], [10, 8], [12, 8], [14, 9], [16, 9], [18, 9],
      [9, 10], [11, 10], [13, 11], [15, 10], [17, 12], [19, 10], [9, 13], [10, 14], [12, 13], [14, 14], [16, 13],
      [18, 15], [20, 14], [9, 16], [11, 17], [13, 16], [15, 18], [17, 17], [19, 19], [10, 19], [12, 20], [14, 19],
      [1, 9], [3, 9], [5, 10], [2, 11], [4, 12], [6, 11], [16, 16], [18, 18], [14, 17],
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

  function initScenario(key) {
    const sc = SCENARIOS[key];
    if (!sc) return;
    state.scenarioKey = key;
    state.stock = {};
    sc.items.forEach((it) => {
      state.stock[it.id] = it.status;
    });
    state.activeOrder = null;
    state.fraudTest = null;
    state.messages = [
      { from: 'bot', type: 'text', text: sc.greeting, time: nowTime() },
    ];
    render();
  }

  function triggerDynamicQr() {
    const sc = SCENARIOS[state.scenarioKey];
    const wallet = WALLETS[state.walletId] || WALLETS.mp;

    // Liberar reserva anterior no confirmada si existía
    if (state.activeOrder && !state.activeOrder.confirmed && state.stock[state.activeOrder.itemId] === 'reserved') {
      state.stock[state.activeOrder.itemId] = 'available';
    }

    const availableItem = sc.items.find((it) => state.stock[it.id] === 'available');
    if (!availableItem) {
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: 'No quedan ítems disponibles para reservar en este momento. Activá al menos uno en el panel del dueño.',
        time: nowTime(),
      });
      render();
      scrollChatBottom();
      return;
    }

    // Reserva atómica de 1 unidad durante 15 minutos
    state.stock[availableItem.id] = 'reserved';
    const orderRef = `${wallet.prefix}-ORD-${randomHex(3)}`;
    const expiresAt = nowTime(15);
    const amount = sc.defaultAmount;

    state.activeOrder = {
      orderRef,
      itemId: availableItem.id,
      itemName: availableItem.name,
      amount,
      walletLabel: wallet.label,
      expiresAt,
      confirmed: false,
      idempotencyKey: null,
      hmacSig: null,
    };
    state.fraudTest = null;

    state.messages.push({
      from: 'user',
      type: 'text',
      text: `Quiero reservar ${availableItem.name} con QR dinámico`,
      time: nowTime(),
    });
    state.messages.push({
      from: 'bot',
      type: 'qr',
      orderRef,
      expiresAt,
      alias: sc.alias,
      amount,
      text: [
        `Reserva atómica creada: ${availableItem.name}`,
        `Orden única: ${orderRef} | Monto exacto: ${formatArs(amount)} (${wallet.label})`,
        `Vence: ${expiresAt} (15 min, uso único vía Orders API).`,
        'No hace falta mandar captura: el pedido se confirma solo cuando llega el webhook acreditado.',
      ].join('\n'),
      time: nowTime(),
    });

    track('wa_sim_message', `${state.scenarioKey}:qr`);
    render();
    scrollChatBottom();
  }

  function triggerWebhookConfirm() {
    if (!state.activeOrder) {
      triggerDynamicQr();
    }
    if (!state.activeOrder || state.activeOrder.confirmed) return;

    const order = state.activeOrder;
    order.confirmed = true;
    order.idempotencyKey = `idem_${randomHex(6).toLowerCase()}`;
    order.hmacSig = `sha256=${randomHex(10).toLowerCase()}…`;
    // Compromete la reserva confirmada
    state.stock[order.itemId] = 'available';
    state.fraudTest = null;

    state.messages.push({
      from: 'bot',
      type: 'verified',
      text: [
        `Webhook payment.approved verificado (${order.walletLabel})`,
        `Orden: ${order.orderRef} | Firma HMAC válida | Idempotency-Key OK`,
        `Acreditación real confirmada por ${formatArs(order.amount)}. Pedido confirmado automáticamente sin OCR.`,
      ].join('\n'),
      time: nowTime(),
    });

    track('wa_sim_webhook', state.scenarioKey);
    render();
    scrollChatBottom();
  }

  function triggerFraudTest() {
    const sha256 = `${randomHex(12).toLowerCase()}…`;
    const time = nowTime();
    state.fraudTest = {
      sha256,
      fileLabel: 'comprobante_transferencia.jpg (simulado)',
      time,
    };

    state.messages.push({
      from: 'user',
      type: 'text',
      text: '[Adjunto simulado: captura de transferencia]',
      time,
    });
    state.messages.push({
      from: 'bot',
      type: 'blocked',
      text: [
        'No auto-aprobado: la IA puede falsificar capturas. Queda pendiente de verificación manual en extracto bancario.',
        `Huella SHA-256 registrada: ${sha256}`,
      ].join('\n'),
      time,
    });

    track('wa_sim_fraud_test', state.scenarioKey);
    render();
    scrollChatBottom();
  }

  function handleUserMessage(rawText) {
    const sc = SCENARIOS[state.scenarioKey];
    const clean = String(rawText || '').trim().slice(0, 220);
    if (!clean) return;

    const lowerNorm = strip(clean);
    if (lowerNorm.includes('captura') || lowerNorm.includes('comprobante') || lowerNorm.includes('alterada') || lowerNorm.includes('fraude')) {
      triggerFraudTest();
      return;
    }
    if (lowerNorm.includes('webhook') || lowerNorm.includes('hmac') || lowerNorm.includes('acredit')) {
      triggerWebhookConfirm();
      return;
    }
    if (lowerNorm.includes('qr') || lowerNorm.includes('pagar') || lowerNorm.includes('reservar') || lowerNorm.includes('sena')) {
      triggerDynamicQr();
      return;
    }

    state.messages.push({ from: 'user', type: 'text', text: clean, time: nowTime() });

    const available = sc.items.filter((it) => state.stock[it.id] === 'available');
    const reserved = sc.items.filter((it) => state.stock[it.id] === 'reserved');
    const paused = sc.items.filter((it) => state.stock[it.id] === 'paused');

    const lines = [];
    if (available.length > 0) {
      lines.push('Disponible ahora:');
      available.forEach((it) => lines.push(`- ${it.name}: ${itemPriceText(it)}`));
    } else {
      lines.push('Por ahora no hay unidades libres para nueva reserva.');
    }
    if (reserved.length > 0) {
      lines.push(`Reservado (15m): ${reserved.map((r) => r.name.split(' (')[0]).join(', ')}`);
    }
    if (paused.length > 0) {
      lines.push(`Pausado: ${paused.map((p) => p.name.split(' (')[0]).join(', ')}`);
    }
    lines.push(`\nHorarios: ${sc.hours}`);
    lines.push(`Zona: ${sc.zone}`);
    lines.push(sc.deliveryInfo);
    lines.push('\nTodo en 1 mensaje consolidado (optimizado ante facturación Cloud API). Pedime el QR dinámico cuando quieras.');

    state.messages.push({
      from: 'bot',
      type: 'text',
      text: lines.join('\n'),
      time: nowTime(),
    });

    track('wa_sim_message', state.scenarioKey);
    render();
    scrollChatBottom();
  }

  function statusMeta(st) {
    if (st === 'reserved') return { label: 'Reservado (15m)', cls: 'is-reserved', btn: 'Liberar', btnCls: ' is-reserved' };
    if (st === 'paused') return { label: 'Pausado', cls: 'is-paused', btn: 'Activar', btnCls: '' };
    return { label: 'Disponible', cls: 'is-avail', btn: 'Pausar', btnCls: ' is-on' };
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

    document.querySelectorAll('[data-wa-wallet]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.waWallet === state.walletId ? 'true' : 'false');
    });

    if (log) {
      log.replaceChildren();
      state.messages.forEach((m) => {
        const extraCls = m.type === 'blocked' ? ' is-blocked' : (m.type === 'verified' ? ' is-verified' : '');
        const bubble = el('div', `wa-bubble ${m.from === 'user' ? 'is-user' : 'is-bot'}${extraCls}`);
        bubble.appendChild(el('div', 'wa-bubble-text', m.text));
        if (m.type === 'qr') {
          const qrBox = el('div', 'wa-qr-card');
          qrBox.appendChild(buildQrSvg());
          qrBox.appendChild(el('span', 'mono', `${m.orderRef} | vence ${m.expiresAt}`));
          qrBox.appendChild(el('span', 'mono', `Alias: ${m.alias}`));
          bubble.appendChild(qrBox);
        }
        bubble.appendChild(el('span', 'wa-time mono', m.time));
        log.appendChild(bubble);
      });
    }

    if (quick) {
      quick.replaceChildren();
      sc.quickPrompts.forEach((q) => {
        const b = el('button', 'wa-quick-btn', q);
        b.type = 'button';
        b.addEventListener('click', () => handleUserMessage(q));
        quick.appendChild(b);
      });
    }

    if (stockHost) {
      stockHost.replaceChildren();
      sc.items.forEach((it) => {
        const st = state.stock[it.id] || 'available';
        const meta = statusMeta(st);
        const row = el('div', 'wa-stock-row');
        const info = el('div');
        info.appendChild(el('strong', '', it.name));
        const metaRow = el('div', 'wa-stock-meta');
        metaRow.appendChild(el('span', 'mono', itemPriceText(it)));
        metaRow.appendChild(el('span', `wa-status-pill ${meta.cls}`, meta.label));
        info.appendChild(metaRow);

        const toggle = el('button', `wa-toggle-btn${meta.btnCls}`, meta.btn);
        toggle.type = 'button';
        toggle.setAttribute('aria-pressed', st === 'available' ? 'true' : 'false');
        toggle.addEventListener('click', () => {
          if (st === 'available') {
            state.stock[it.id] = 'paused';
          } else {
            state.stock[it.id] = 'available';
            if (state.activeOrder && state.activeOrder.itemId === it.id && !state.activeOrder.confirmed) {
              state.activeOrder = null;
            }
          }
          track('wa_sim_stock_toggle', `${state.scenarioKey}:${it.id}`);
          render();
        });

        row.appendChild(info);
        row.appendChild(toggle);
        stockHost.appendChild(row);
      });
    }

    if (receiptHost) {
      receiptHost.replaceChildren();

      if (state.fraudTest) {
        const card = el('div', 'wa-receipt-card is-blocked');
        card.appendChild(el('strong', '', 'Auto-aprobación BLOQUEADA (anti-fraude)'));
        const dl = el('dl', 'wa-receipt-dl');
        [
          ['Archivo', state.fraudTest.fileLabel],
          ['SHA-256', state.fraudTest.sha256],
          ['Estado', 'Pendiente verificación bancaria manual'],
          ['Hora', state.fraudTest.time],
        ].forEach(([k, v]) => {
          dl.appendChild(el('dt', '', k));
          dl.appendChild(el('dd', 'mono', v));
        });
        card.appendChild(dl);
        card.appendChild(el('p', 'wa-receipt-note', 'La IA puede alterar capturas de pantalla. Solo se acredita contra el extracto real o un Webhook HMAC firmado.'));
        receiptHost.appendChild(card);
        return;
      }

      if (!state.activeOrder) {
        receiptHost.appendChild(el('p', 'wa-receipt-empty', 'Probá los 3 controles de arriba: generá un QR dinámico de 15 min, confirmá por Webhook HMAC o testeá una captura alterada.'));
        return;
      }

      const o = state.activeOrder;
      const card = el('div', `wa-receipt-card${o.confirmed ? ' is-confirmed' : ''}`);
      card.appendChild(el('strong', '', o.confirmed ? 'Acreditación verificada vía Webhook HMAC' : 'QR dinámico activo (reserva 15 min)'));
      const dl = el('dl', 'wa-receipt-dl');
      const rows = [
        ['Orden', o.orderRef],
        ['Ítem', o.itemName],
        ['Monto', formatArs(o.amount)],
        ['Billetera', o.walletLabel],
        ['Vencimiento', o.confirmed ? 'Confirmada (uso único consumido)' : `${o.expiresAt} (15 min)`],
      ];
      if (o.confirmed) {
        rows.push(['HMAC', o.hmacSig]);
        rows.push(['Idempotencia', o.idempotencyKey]);
      }
      rows.forEach(([k, v]) => {
        dl.appendChild(el('dt', '', k));
        dl.appendChild(el('dd', 'mono', v));
      });
      card.appendChild(dl);
      receiptHost.appendChild(card);
    }
  }

  function init() {
    document.querySelectorAll('[data-wa-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!SCENARIOS[btn.dataset.waScenario]) return;
        document.querySelectorAll('[data-wa-scenario]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.waScenario === btn.dataset.waScenario ? 'true' : 'false');
        });
        initScenario(btn.dataset.waScenario);
      });
    });

    document.querySelectorAll('[data-wa-wallet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.waWallet;
        if (!WALLETS[key]) return;
        state.walletId = key;
        render();
      });
    });

    document.getElementById('wa-btn-qr')?.addEventListener('click', triggerDynamicQr);
    document.getElementById('wa-btn-webhook')?.addEventListener('click', triggerWebhookConfirm);
    document.getElementById('wa-btn-fraud')?.addEventListener('click', triggerFraudTest);
    document.getElementById('wa-reset-btn')?.addEventListener('click', () => initScenario(state.scenarioKey));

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
