/**
 * Simulador en vivo del agente automático de WhatsApp (6 rubros):
 * 1) Respuesta instantánea con menú/catálogo, horarios, zona y envíos/visitas
 * 2) Envío de QR de pago
 * 3) Detección de comprobantes con selector de billetera (Mercado Pago / Transferencia / MODO)
 * 4) Control de stock o cupos en un toque (Ofrecido / Pausado) sincronizado con la IA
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
      subtitle: 'Atención automática 24 h',
      alias: 'brasa.norte.salta',
      defaultAmount: 18500,
      hours: 'Martes a Domingo, de 12:00 a 15:30 y de 20:00 a 23:30.',
      zone: 'Salta Centro (calle Balcarce al 400).',
      deliveryInfo: 'Retiro en local sin cargo ($0), envío Salta Centro $2.800 y Tres Cerritos $3.500.',
      items: [
        { id: 'bife', name: 'Bife de chorizo con papas', price: 18500, active: true },
        { id: 'empanadas', name: 'Docena de empanadas salteñas', price: 16200, active: true },
        { id: 'silpancho', name: 'Silpancho del día', price: 12400, active: true },
        { id: 'milanesa', name: 'Sándwich de milanesa', price: 9600, active: false },
      ],
      quickPrompts: [
        '¿Qué hay disponible hoy?',
        '¿Hacen envío y qué horario tienen?',
        'Pasame el QR para pagar',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, soy el asistente automático de Brasa Norte. Consultame el menú disponible hoy, horarios, envíos o pedí el QR para confirmar tu pedido.',
    },
    ropa: {
      name: 'Norte Crudo',
      subtitle: 'Stock sincronizado en vivo',
      alias: 'norte.crudo.ar',
      defaultAmount: 62000,
      hours: 'Lunes a Sábado, de 10:00 a 13:30 y de 17:00 a 21:00.',
      zone: 'Salta Centro (galería céntrica sobre calle Caseros).',
      deliveryInfo: 'Retiro en local sin cargo, moto en Salta Capital $3.000 y envíos al interior. 10 % OFF pagando por transferencia.',
      items: [
        { id: 'denim', name: 'Campera denim crudo (S / M)', price: 78500, active: true },
        { id: 'sobrecamisa', name: 'Sobrecamisa pesada (S / M / L)', price: 62000, active: true },
        { id: 'remera', name: 'Remera box pesada (todos)', price: 28500, active: true },
        { id: 'buzo', name: 'Buzo gris lavado (L)', price: 54000, active: false },
      ],
      quickPrompts: [
        '¿Qué prendas tenés en stock?',
        '¿Dónde quedan y hacen envíos?',
        'Pasame el QR para reservar',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, te atiendo al instante desde Norte Crudo. Decime qué prenda buscás, te confirmo stock y te envío el QR si querés reservar.',
    },
    turismo: {
      name: 'Hotel Valle Calchaquí',
      subtitle: 'Reservas y excursiones NOA',
      alias: 'valle.calchaqui.salta',
      defaultAmount: 45000,
      hours: 'Check-in desde las 14:00, check-out hasta las 11:00. Recepción de 08:00 a 22:00.',
      zone: 'Valles Calchaquíes, Salta (traslados coordinados desde Salta Capital).',
      deliveryInfo: 'Incluimos desayuno regional en todas las estadías y salida en combi desde Salta Centro para excursiones. Seña del 30 % por QR para congelar fecha.',
      items: [
        { id: 'suite_cerro', name: 'Suite Cerro (por noche)', price: 78000, active: true },
        { id: 'loft_jardin', name: 'Loft Jardín (por noche)', price: 62000, active: true },
        { id: 'cafayate', name: 'Excursión Cafayate y Bodegas (por pers.)', price: 38000, active: true },
        { id: 'salinas', name: 'Excursión Salinas Grandes (por pers.)', price: 46000, active: false },
      ],
      quickPrompts: [
        '¿Qué habitaciones y excursiones hay?',
        '¿Check-in, ubicación y traslados?',
        'Pasame el QR para la seña',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, soy el asistente automático de Hotel Valle Calchaquí en Salta. Consultame habitaciones, excursiones al NOA, check-in o pedí el QR para congelar tu fecha.',
    },
    consultorio: {
      name: 'Clínica Salta Norte',
      subtitle: 'Turnos y obras sociales',
      alias: 'clinica.salta.norte',
      defaultAmount: 15000,
      hours: 'Lunes a Viernes, de 08:30 a 20:00. Sábados de 09:00 a 13:00.',
      zone: 'Tres Cerritos, Salta Capital.',
      deliveryInfo: 'Atención con turno previo. Aceptamos IPS Salta, OSDE, Swiss Medical y Particular.',
      items: [
        { id: 'odonto', name: 'Odontología — Hoy 16:30', price: 24000, active: true },
        { id: 'clinica', name: 'Clínica Médica — Mañana 10:30', price: 19000, active: true },
        { id: 'kine', name: 'Kinesiología — Mañana 15:00', price: 18000, active: true },
        { id: 'derma', name: 'Dermatología — Jueves 18:00', price: 28000, active: false },
      ],
      quickPrompts: [
        '¿Qué turnos hay hoy y mañana?',
        '¿Qué obras sociales aceptan?',
        'Pasame el QR de la seña',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, te comunicaste con Clínica Salta Norte. Te paso turnos libres por especialidad, obras sociales o el QR para confirmar tu lugar.',
    },
    inmobiliaria: {
      name: 'Cerro & Valle',
      subtitle: 'Visitas y alquileres en Salta',
      alias: 'cerro.valle.salta',
      defaultAmount: 50000,
      hours: 'Lunes a Viernes, de 09:00 a 18:30. Sábados de 09:30 a 13:00.',
      zone: 'Salta Capital (Tres Cerritos, Grand Bourg, Centro y San Lorenzo).',
      deliveryInfo: 'Coordinamos visitas presenciales en el día o videollamada para consultas desde otra provincia.',
      items: [
        { id: 'depto_tc', name: 'Alq. Depto Tres Cerritos (mes)', price: 716000, active: true },
        { id: 'semi_centro', name: 'Alq. Semipiso Centro Belgrano (mes)', price: 580000, active: true },
        { id: 'casa_gb', name: 'Venta Casa Grand Bourg', priceLabel: 'USD 138.000', active: true },
        { id: 'chalet_sl', name: 'Venta Chalet San Lorenzo', priceLabel: 'USD 185.000', active: false },
      ],
      quickPrompts: [
        '¿Qué propiedades tenés disponibles?',
        '¿Cómo coordinar una visita?',
        'Pasame el QR para reservar',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, soy el asistente de Cerro & Valle Inmobiliaria. Consultame alquileres o ventas por barrio en Salta, coordiná visita o reservá con QR.',
    },
    barberia: {
      name: 'Oficio & Navaja',
      subtitle: 'Turnos y señas al instante',
      alias: 'oficio.navaja.salta',
      defaultAmount: 9000,
      hours: 'Martes a Sábado, de 10:00 a 20:30 de corrido.',
      zone: 'Salta Centro (a dos cuadras de Plaza 9 de Julio).',
      deliveryInfo: 'Turnos puntuales de 15 a 55 minutos. Seña del 50 % por QR para congelar el horario con tu barbero.',
      items: [
        { id: 'corte_mateo', name: 'Corte clásico — Mateo 16:00', price: 12000, active: true },
        { id: 'combo_lucas', name: 'Combo completo — Lucas 17:30', price: 18000, active: true },
        { id: 'barba_franco', name: 'Perfilado barba — Franco 18:15', price: 8500, active: true },
        { id: 'express_mateo', name: 'Turno noche — Mateo 20:00', price: 12000, active: false },
      ],
      quickPrompts: [
        '¿Qué turnos y precios hay hoy?',
        '¿Horarios y dónde quedan?',
        'Pasame el QR de la seña',
        'Simular envío de comprobante',
      ],
      greeting: 'Hola, te atiendo desde Oficio & Navaja. Elegí servicio, chequeá horarios libres con Mateo, Lucas o Franco y congelá el turno con seña por QR.',
    },
  };

  const STOP_WORDS = new Set([
    'para', 'como', 'desde', 'turno', 'hoy', 'mes', 'alq', 'venta',
    'completo', 'clasico', 'disponible', 'excursion', 'perfilado', 'salta',
  ]);

  const state = {
    scenarioKey: 'restaurante',
    walletId: 'mp',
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

  function itemPriceText(it) {
    return it.priceLabel || formatArs(it.price);
  }

  function strip(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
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

  function initScenario(key, preserveStock = false) {
    const sc = SCENARIOS[key];
    if (!sc) return;
    state.scenarioKey = key;
    if (!preserveStock) {
      state.stock = {};
      sc.items.forEach((it) => {
        state.stock[it.id] = it.active;
      });
    }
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

    const cells = [
      [0, 0, 7, 7], [1, 1, 5, 5], [2, 2, 3, 3],
      [14, 0, 7, 7], [15, 1, 5, 5], [16, 2, 3, 3],
      [0, 14, 7, 7], [1, 15, 5, 5], [2, 16, 3, 3],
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

  function extractSlotMinutes(name) {
    const match = String(name || '').match(/\b(\d{1,2}):(\d{2})\b/);
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
  }

  function matchesTimeWindow(item, windowKey) {
    const mins = extractSlotMinutes(item.name);
    if (mins === null) return false;
    if (windowKey === 'manana') return mins < 13 * 60;
    if (windowKey === 'tarde') return mins >= 13 * 60 && mins < 19 * 60 + 30;
    if (windowKey === 'noche') return mins >= 19 * 60 + 30;
    return false;
  }

  function getItemMatches(items, lowerNorm) {
    return items.filter((item) => {
      const words = strip(item.name.split('(')[0])
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
      return words.some((w) => lowerNorm.includes(w));
    });
  }

  function handleUserMessage(rawText) {
    const sc = SCENARIOS[state.scenarioKey];
    const wallet = WALLETS[state.walletId] || WALLETS.mp;
    const clean = String(rawText || '').trim().slice(0, 220);
    if (!clean) return;

    state.messages.push({ from: 'user', type: 'text', text: clean, time: nowTime() });
    const lowerNorm = strip(clean);

    const asksReceipt = lowerNorm.includes('comprobante') || lowerNorm.includes('pague') || lowerNorm.includes('transferi');
    const asksQr = lowerNorm.includes('qr') || lowerNorm.includes('pagar') || lowerNorm.includes('alias') || lowerNorm.includes('sena') || lowerNorm.includes('reservar');
    const asksPrice = /\b(precio|precios|cuanto|sale|salen|cuesta|cuestan|valor|valores|tarifa|tarifas|arancel|costo)\b/.test(lowerNorm);
    const asksHours = lowerNorm.includes('horario') || lowerNorm.includes('hora') || lowerNorm.includes('abren') || lowerNorm.includes('atienden') || lowerNorm.includes('dias') || lowerNorm.includes('sabado') || lowerNorm.includes('domingo') || lowerNorm.includes('cuando') || lowerNorm.includes('check-in') || lowerNorm.includes('checkin') || lowerNorm.includes('check-out') || lowerNorm.includes('checkout') || lowerNorm.includes('ingreso');
    const asksLocation = lowerNorm.includes('donde') || lowerNorm.includes('direccion') || lowerNorm.includes('ubicacion') || lowerNorm.includes('zona') || lowerNorm.includes('salta') || lowerNorm.includes('barrio') || lowerNorm.includes('quedan');
    const asksDelivery = lowerNorm.includes('envio') || lowerNorm.includes('delivery') || lowerNorm.includes('retiro') || lowerNorm.includes('visita') || lowerNorm.includes('traslado') || lowerNorm.includes('combi') || lowerNorm.includes('desayuno') || lowerNorm.includes('obra social') || lowerNorm.includes('obras sociales') || lowerNorm.includes('ips') || lowerNorm.includes('osde') || lowerNorm.includes('swiss') || lowerNorm.includes('cobertura');

    const wantsMorning = /\b(a la manana|por la manana|de manana)\b/.test(lowerNorm);
    const wantsAfternoon = /\btarde\b/.test(lowerNorm);
    const wantsEvening = /\b(a la noche|por la noche|de noche|turno noche)\b/.test(lowerNorm);
    const timeWindow = wantsAfternoon ? 'tarde' : (wantsMorning ? 'manana' : (wantsEvening ? 'noche' : null));
    const windowLabels = { manana: 'la mañana', tarde: 'la tarde', noche: 'la noche' };

    const available = sc.items.filter((it) => state.stock[it.id]);
    const paused = sc.items.filter((it) => !state.stock[it.id]);
    const matchedAvail = getItemMatches(available, lowerNorm);
    const matchedPaused = getItemMatches(paused, lowerNorm);

    if (asksReceipt) {
      const refNum = `${wallet.prefix}-${Math.floor(100000 + Math.random() * 899999)}`;
      const amount = sc.defaultAmount;
      const dateStr = `23/12/2026 ${nowTime()}`;
      state.pendingReceipt = {
        amount,
        bank: wallet.label,
        reference: refNum,
        date: dateStr,
        confirmed: false,
      };
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: `Recibí tu comprobante por ${formatArs(amount)} (Ref. ${refNum}, ${wallet.label}). Ya envié los datos extraídos al dueño para confirmar acreditación.`,
        time: nowTime(),
      });
    } else if (asksQr) {
      state.messages.push({
        from: 'bot',
        type: 'qr',
        alias: sc.alias,
        amount: sc.defaultAmount,
        text: `Acá tenés el QR para abonar ${formatArs(sc.defaultAmount)} por ${wallet.label} (Alias: ${sc.alias}). Apenas transfieras, enviame el comprobante y lo valido en el acto.`,
        time: nowTime(),
      });
    } else if ((asksHours || asksLocation || asksDelivery) && !(matchedAvail.length > 0 && asksPrice)) {
      const parts = [];
      if (asksHours) parts.push(`Horarios: ${sc.hours}`);
      if (asksLocation) parts.push(`Zona: ${sc.zone}`);
      if (asksDelivery) parts.push(sc.deliveryInfo);
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: `${parts.join('\n')}\n\nSi querés consultar disponibilidad o pedir el QR de seña, escribime.`,
        time: nowTime(),
      });
    } else if (matchedAvail.length === 0 && matchedPaused.length > 0) {
      const askedPaused = matchedPaused[0];
      const alt = available.length > 0
        ? available.map((a) => `${a.name} (${itemPriceText(a)})`).join(' / ')
        : 'Por ahora no quedan opciones activas hoy.';
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: `${askedPaused.name} está pausado en este momento por cupo o stock. Actualmente sí tengo disponible: ${alt}.`,
        time: nowTime(),
      });
    } else if (matchedAvail.length > 0) {
      const directList = matchedAvail.map((a) => `- ${a.name}: ${itemPriceText(a)}`).join('\n');
      const windowMatched = timeWindow ? matchedAvail.filter((a) => matchesTimeWindow(a, timeWindow)) : [];
      const hasTimedItems = available.some((a) => extractSlotMinutes(a.name) !== null);
      let replyHead = asksPrice ? 'Acá tenés el valor y la disponibilidad:' : 'Sí, tengo disponible:';
      let extraNote = '';

      if (timeWindow && hasTimedItems) {
        if (windowMatched.length > 0) {
          replyHead = `Sí, para ${windowLabels[timeWindow]} tengo disponible:`;
          const otherWindow = available.filter(
            (a) => matchesTimeWindow(a, timeWindow) && !windowMatched.some((w) => w.id === a.id)
          );
          if (otherWindow.length > 0) {
            extraNote = `\n\nTambién hay lugar a ${windowLabels[timeWindow]} en: ${otherWindow.map((o) => `${o.name} (${itemPriceText(o)})`).join(', ')}.`;
          }
        } else {
          replyHead = `No tengo ese horario puntual a ${windowLabels[timeWindow]}, pero sí está activo:`;
        }
      }

      const shownList = windowMatched.length > 0
        ? windowMatched.map((a) => `- ${a.name}: ${itemPriceText(a)}`).join('\n')
        : directList;
      const pausedMatchNote = matchedPaused.length > 0
        ? `\n(Pausado ahora: ${matchedPaused.map((p) => p.name.split(' (')[0]).join(', ')})`
        : '';

      const depositHint = (matchedAvail.length === 1 && matchedAvail[0].price && sc.defaultAmount > matchedAvail[0].price)
        ? 'Si querés confirmar, pedime el QR para la seña.'
        : `Si querés confirmar, pedime el QR para la seña (${formatArs(sc.defaultAmount)}).`;

      state.messages.push({
        from: 'bot',
        type: 'text',
        text: `${replyHead}\n${shownList}${pausedMatchNote}${extraNote}\n\n${depositHint}`,
        time: nowTime(),
      });
    } else if (timeWindow && available.some((a) => extractSlotMinutes(a.name) !== null)) {
      const slotItems = available.filter((a) => matchesTimeWindow(a, timeWindow));
      if (slotItems.length > 0) {
        const listText = slotItems.map((a) => `- ${a.name}: ${itemPriceText(a)}`).join('\n');
        state.messages.push({
          from: 'bot',
          type: 'text',
          text: `Para ${windowLabels[timeWindow]} tengo disponible:\n${listText}\n\nSi querés reservar, pedime el QR para la seña (${formatArs(sc.defaultAmount)}).`,
          time: nowTime(),
        });
      } else {
        const alt = available.map((a) => `${a.name} (${itemPriceText(a)})`).join(' / ');
        state.messages.push({
          from: 'bot',
          type: 'text',
          text: `No quedan turnos libres para ${windowLabels[timeWindow]} en este momento. En otras franjas tengo: ${alt}.`,
          time: nowTime(),
        });
      }
    } else if (available.length === 0) {
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: 'En este momento el dueño pausó todas las opciones del día. Dejame tu consulta y te avisamos apenas se libere cupo.',
        time: nowTime(),
      });
    } else {
      const listText = available.map((a) => `- ${a.name}: ${itemPriceText(a)}`).join('\n');
      const pausedNote = paused.length > 0
        ? `\n(Pausado ahora: ${paused.map((p) => p.name.split(' (')[0]).join(', ')})`
        : '';
      const heading = asksPrice ? 'Estos son los precios disponibles ahora:' : 'Esto es lo disponible ahora mismo:';
      state.messages.push({
        from: 'bot',
        type: 'text',
        text: `${heading}\n${listText}${pausedNote}\n\nSi querés confirmar, pedime el QR de pago.`,
        time: nowTime(),
      });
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

    document.querySelectorAll('[data-wa-wallet]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.waWallet === state.walletId ? 'true' : 'false');
    });

    if (log) {
      log.replaceChildren();
      state.messages.forEach((m) => {
        const bubble = el('div', `wa-bubble ${m.from === 'user' ? 'is-user' : 'is-bot'}`);
        bubble.appendChild(el('div', 'wa-bubble-text', m.text));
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
        const active = Boolean(state.stock[it.id]);
        const row = el('div', 'wa-stock-row');
        const info = el('div');
        info.appendChild(el('strong', '', it.name));
        info.appendChild(el('span', 'mono', itemPriceText(it)));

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
      receiptHost.replaceChildren();
      if (!state.pendingReceipt) {
        receiptHost.appendChild(el('p', 'wa-receipt-empty', 'Tocá "Simular envío de comprobante" en el chat para ver cómo la IA extrae monto, billetera, referencia y fecha.'));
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
              text: `Listo, acreditación confirmada vía ${r.bank} (${r.reference}). Tu reserva quedó registrada y te avisamos por acá.`,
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
        if (!SCENARIOS[btn.dataset.waScenario]) return;
        document.querySelectorAll('[data-wa-scenario]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.waScenario === btn.dataset.waScenario ? 'true' : 'false');
        });
        initScenario(btn.dataset.waScenario, false);
      });
    });

    document.querySelectorAll('[data-wa-wallet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.waWallet;
        if (!WALLETS[key]) return;
        state.walletId = key;
        if (state.pendingReceipt && !state.pendingReceipt.confirmed) {
          const digits = state.pendingReceipt.reference.split('-').pop();
          state.pendingReceipt.bank = WALLETS[key].label;
          state.pendingReceipt.reference = `${WALLETS[key].prefix}-${digits}`;
        }
        render();
      });
    });

    document.getElementById('wa-reset-btn')?.addEventListener('click', () => {
      initScenario(state.scenarioKey, false);
    });

    const form = document.getElementById('wa-input-form');
    const input = document.getElementById('wa-input-text');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      handleUserMessage(input.value);
      input.value = '';
    });

    initScenario('restaurante', false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
