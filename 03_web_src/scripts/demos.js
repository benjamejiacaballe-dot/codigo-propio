/**
 * Galería interactiva de 8 ejemplos reales de sitios web por rubro para Código Propio.
 * Permite personalizar el nombre del negocio en vivo, probar cada flujo como cliente real
 * y alternar vista Escritorio / Celular (390 px). Renderizado estricto con textContent.
 */
(() => {
  'use strict';

  const cfg = window.CP_CONFIG || { dolarBlueArs: 1705 };
  const formatArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Math.round(v / 1000) * 1000);
  const formatUnitArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Math.round(v));
  const formatUsd = (v) => `USD ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(Math.round(v))}`;

  const REST_MENU = [
    { id: 'bife', cat: 'parrilla', name: 'Bife de chorizo con papas', desc: '400 g a las brasas con chimichurri casero.', price: 18500 },
    { id: 'empanadas', cat: 'almuerzo', name: 'Docena de empanadas salteñas', desc: 'Carne cortada a cuchillo, papa y verdeo.', price: 16200 },
    { id: 'vacio', cat: 'parrilla', name: 'Vacío braseado para dos', desc: 'Con ensalada criolla y pan de campo.', price: 29800 },
    { id: 'milanesa', cat: 'llevar', name: 'Sándwich de milanesa completo', desc: 'Bandeja lista para retirar en 15 min.', price: 9600 },
  ];

  const REST_DELIVERY_OPTIONS = [
    { id: 'retiro', label: 'Retiro en local ($0)', fee: 0 },
    { id: 'centro', label: 'Envío Salta Centro ($2.800)', fee: 2800 },
    { id: 'tres_cerritos', label: 'Tres Cerritos ($3.500)', fee: 3500 },
  ];

  const CLOTH_ITEMS_BASE = [
    { id: 'denim', name: 'Campera denim crudo', price: 78500, stock: { S: 2, M: 4, L: 0, XL: 1 } },
    { id: 'sobrecamisa', name: 'Sobrecamisa algodón pesado', price: 62000, stock: { S: 3, M: 5, L: 2, XL: 0 } },
    { id: 'remera', name: 'Remera corte box pesada', price: 28500, stock: { S: 6, M: 8, L: 5, XL: 3 } },
    { id: 'pantalon', name: 'Pantalón cargo ripstop', price: 66000, stock: { S: 2, M: 3, L: 4, XL: 2 } },
  ];
  const CLOTH_COLORS = ['Crudo', 'Carbón', 'Oliva'];

  const PASTRY_FLAVORS = [
    { name: 'Chocolate amargo', desc: 'Masa húmeda y escamas de sal marina.' },
    { name: 'Dulce de leche', desc: 'Centro tibio de dulce repostero.' },
    { name: 'Pistacho', desc: 'Chocolate blanco y pistacho tostado.' },
    { name: 'Avellana', desc: 'Trozos enteros y cacao tostado.' },
    { name: 'Limón y merengue', desc: 'Crema cítrica fresca y toque tostado.' },
    { name: 'Frutos rojos', desc: 'Confitura natural de arándanos y frambuesa.' },
  ];
  const PASTRY_BOX_PRICES = { 4: 24000, 6: 33000 };

  const TOURISM_ROOMS = [
    {
      id: 'suite_cerro',
      name: 'Suite Cerro',
      price: 78000,
      unit: '/noche',
      maxGuests: 2,
      desc: 'Vista a los cerros, desayuno regional y terraza privada.',
    },
    {
      id: 'loft_jardin',
      name: 'Loft Jardín',
      price: 62000,
      unit: '/noche',
      maxGuests: 2,
      desc: 'Salida directa al patio de olivos y wifi de alta velocidad.',
    },
    {
      id: 'cabana_familiar',
      name: 'Cabaña Familiar',
      price: 115000,
      unit: '/noche',
      maxGuests: 4,
      desc: 'Dos dormitorios, galería con asador y estacionamiento propio.',
    },
  ];
  const TOURISM_EXCURSIONS = [
    {
      id: 'cafayate',
      name: 'Cafayate y Bodegas',
      price: 38000,
      unit: '/pers.',
      desc: 'Quebrada de las Conchas y visita con degustación en dos bodegas.',
    },
    {
      id: 'salinas',
      name: 'Salinas Grandes',
      price: 46000,
      unit: '/pers.',
      desc: 'Cuesta de Lipán, parada en Purmamarca y recorrido en salar.',
    },
    {
      id: 'cachi',
      name: 'Cachi y Cuesta del Obispo',
      price: 35000,
      unit: '/pers.',
      desc: 'Parque Los Cardones, miradores de altura y pueblo histórico.',
    },
  ];

  const CLINIC_SPECIALTIES = {
    odontologia: { label: 'Odontología', baseFee: 24000, duration: '40 min', occupied: { Hoy: ['10:30', '16:30'], Mañana: ['09:00', '15:00'], Jueves: ['11:15'] } },
    clinica: { label: 'Clínica Médica', baseFee: 19000, duration: '30 min', occupied: { Hoy: ['09:00', '15:00', '18:00'], Mañana: ['11:15'], Jueves: ['16:30'] } },
    kinesiologia: { label: 'Kinesiología', baseFee: 18000, duration: '45 min', occupied: { Hoy: ['11:15', '15:00'], Mañana: ['10:30', '18:00'], Jueves: ['09:00'] } },
    dermatologia: { label: 'Dermatología', baseFee: 28000, duration: '25 min', occupied: { Hoy: ['09:00', '10:30', '16:30'], Mañana: ['16:30'], Jueves: ['15:00', '18:00'] } },
  };
  const CLINIC_COVERAGES = {
    particular: { label: 'Particular', copayFactor: 1.0, detail: 'Arancel completo con factura.' },
    ips: { label: 'IPS Salta', copayFactor: 0.35, detail: 'Coseguro estimado en recepción.' },
    osde: { label: 'OSDE', copayFactor: 0.2, detail: 'Cobertura según plan activo.' },
    swiss: { label: 'Swiss Medical', copayFactor: 0.25, detail: 'Autorización digital en el acto.' },
  };
  const CLINIC_DAYS = ['Hoy', 'Mañana', 'Jueves'];
  const CLINIC_SLOTS = ['09:00', '10:30', '11:15', '15:00', '16:30', '18:00'];

  const GYM_PLANS = {
    musculacion: { label: 'Musculación', monthly: 34000, desc: 'Acceso libre a sala de pesas y rutina base.' },
    pase_libre: { label: 'Pase Libre + Clases', monthly: 46000, desc: 'Pesas, funcional, HIIT y movilidad sin límite.' },
    personalizado: { label: 'Personalizado', monthly: 82000, desc: 'Seguimiento 1 a 1 con evaluación y plan semanal.' },
  };
  const GYM_SCHEDULE = [
    { branch: 'Centro', shift: 'Mañana', time: '07:30', name: 'Funcional matinal', spots: '4 cupos' },
    { branch: 'Centro', shift: 'Mañana', time: '09:00', name: 'Fuerza y técnica', spots: '6 cupos' },
    { branch: 'Centro', shift: 'Tarde', time: '16:00', name: 'Movilidad y core', spots: '5 cupos' },
    { branch: 'Centro', shift: 'Noche', time: '19:30', name: 'Box funcional', spots: '3 cupos' },
    { branch: 'Tres Cerritos', shift: 'Mañana', time: '08:00', name: 'HIIT metabólico', spots: '5 cupos' },
    { branch: 'Tres Cerritos', shift: 'Tarde', time: '17:30', name: 'Fuerza general', spots: '7 cupos' },
    { branch: 'Tres Cerritos', shift: 'Noche', time: '20:00', name: 'Circuito resistencia', spots: '2 cupos' },
  ];

  const REAL_ESTATE_PROPERTIES = [
    {
      id: 'tc_depto',
      op: 'alquiler',
      neighborhood: 'Tres Cerritos',
      title: 'Depto 2 dorm. con balcón vista al cerro',
      area: 74,
      rooms: 3,
      expensesArs: 68000,
      priceUsd: 420,
      periodLabel: '/mes',
    },
    {
      id: 'centro_semi',
      op: 'alquiler',
      neighborhood: 'Centro',
      title: 'Semipiso luminoso sobre calle Belgrano',
      area: 62,
      rooms: 2,
      expensesArs: 54000,
      priceUsd: 340,
      periodLabel: '/mes',
    },
    {
      id: 'gb_casa',
      op: 'venta',
      neighborhood: 'Grand Bourg',
      title: 'Casa 3 dorm. con galería y asador',
      area: 185,
      rooms: 4,
      expensesArs: 0,
      priceUsd: 138000,
      periodLabel: '',
    },
    {
      id: 'sl_chalet',
      op: 'venta',
      neighborhood: 'San Lorenzo',
      title: 'Chalet con parque y quincho cerrado',
      area: 240,
      rooms: 5,
      expensesArs: 0,
      priceUsd: 185000,
      periodLabel: '',
    },
  ];

  const BARBER_SERVICES = [
    { id: 'corte', name: 'Corte clásico', minutes: 35, price: 12000 },
    { id: 'barba', name: 'Perfilado de barba', minutes: 25, price: 8500 },
    { id: 'combo', name: 'Combo completo', minutes: 55, price: 18000 },
    { id: 'lavado', name: 'Lavado y peinado', minutes: 15, price: 5500 },
  ];
  const BARBER_PROS = {
    Mateo: ['10:00', '11:30', '16:00', '18:30'],
    Lucas: ['11:00', '14:30', '17:30', '19:30'],
    Franco: ['10:30', '15:00', '18:15', '20:00'],
  };

  const DEMOS_META = {
    restaurante: {
      defaultBrand: 'Brasa Norte',
      subtitle: 'Restaurante y parrilla',
      structure: 'Tienda / Pedidos rápidos desde el celular',
      problem: 'Evita perder clientes a las 12:30 respondiendo por chat qué platos hay hoy, cuánto sale el envío y a qué hora retiran.',
      packageId: 'tienda_3pasos',
      industry: 'Restaurante y gastronomía',
      usdMin: 165,
      usdMax: 280,
      paletteLabel: 'Borgoña y crema (#790B13 / #FFF0DC)',
    },
    ropa: {
      defaultBrand: 'Norte Crudo',
      subtitle: 'Local de ropa urbana',
      structure: 'Sitio Completo con stock real por talle',
      problem: 'Descuenta stock por talle al sumar a la bolsa, permite elegir color y calcula el 10 % OFF por transferencia sin preguntar por chat.',
      packageId: 'sitio_completo',
      industry: 'Local de indumentaria y ropa',
      usdMin: 110,
      usdMax: 185,
      paletteLabel: 'Salvia y marfil (#E5E8CE / #2D402B)',
    },
    pasteleria: {
      defaultBrand: 'Masa & Cacao',
      subtitle: 'Pastelería en 3 pasos',
      structure: 'Constructor interactivo de caja (mobile-first)',
      problem: 'El cliente arma su caja de 4 o 6 unidades, toca para quitar sabores, escribe dedicatoria y elige ventana de entrega sin saturar el WhatsApp.',
      packageId: 'tienda_3pasos',
      industry: 'Pastelería y alimentos artesanales',
      usdMin: 165,
      usdMax: 280,
      paletteLabel: 'Lujo cálido (#E8D2B5 / #590907)',
    },
    turismo: {
      defaultBrand: 'Valle Calchaquí',
      subtitle: 'Hotel boutique y excursiones',
      structure: 'Sitio Completo con reservas y tarifas ARS/USD',
      problem: 'Permite elegir habitación o excursión NOA, cantidad de noches o personas y moneda en vivo antes de señar sin ida y vuelta por chat.',
      packageId: 'sitio_completo',
      industry: 'Hotelería, cabañas y turismo',
      usdMin: 110,
      usdMax: 185,
      paletteLabel: 'Azul noche y ámbar (#131C26 / #E0A44B)',
    },
    consultorio: {
      defaultBrand: 'Clínica Salta Norte',
      subtitle: 'Consultorio médico y odontológico',
      structure: 'Turnero en 3 pasos con obras sociales',
      problem: 'Ordena turnos por especialidad, cobertura y horarios libres reales para dejar de coordinar agenda a mano todo el día.',
      packageId: 'tienda_3pasos',
      industry: 'Consultorio médico u odontológico',
      usdMin: 165,
      usdMax: 280,
      paletteLabel: 'Clínica limpia (#F3F7F7 / #0E6E74)',
    },
    gimnasio: {
      defaultBrand: 'Núcleo Entrenamiento',
      subtitle: 'Gimnasio y box funcional',
      structure: 'Sitio Completo con planes y horarios por sede',
      problem: 'Muestra sedes, valor mensual vs. trimestral con descuento y clases filtradas por turno para captar reservas de prueba.',
      packageId: 'sitio_completo',
      industry: 'Gimnasio y entrenamiento funcional',
      usdMin: 110,
      usdMax: 185,
      paletteLabel: 'Grafito y ámbar (#141619 / #D99B00)',
    },
    inmobiliaria: {
      defaultBrand: 'Cerro & Valle',
      subtitle: 'Inmobiliaria en Salta',
      structure: 'Catálogo filtrable con ARS/USD y favoritas',
      problem: 'Filtra alquiler o venta por barrio de Salta, convierte precios al dólar blue y deja guardar propiedades o pedir visita en un clic.',
      packageId: 'sitio_completo',
      industry: 'Inmobiliaria y desarrollos',
      usdMin: 110,
      usdMax: 185,
      paletteLabel: 'Arquitectura cálida (#F6F3EE / #7A421D)',
    },
    barberia: {
      defaultBrand: 'Oficio & Navaja',
      subtitle: 'Barbería y estética',
      structure: 'Landing Page con armador de turno y duración',
      problem: 'Suma servicios, calcula minutos y valor total automáticamente y bloquea horarios libres con el barbero elegido.',
      packageId: 'landing',
      industry: 'Barbería y estética masculina',
      usdMin: 55,
      usdMax: 95,
      paletteLabel: 'Espresso y bronce (#191411 / #C88A3B)',
    },
  };

  function cloneInitialClothStock() {
    const map = {};
    CLOTH_ITEMS_BASE.forEach((it) => {
      map[it.id] = { ...it.stock };
    });
    return map;
  }

  const state = {
    activeDemo: 'restaurante',
    viewport: 'desktop',
    customBrand: '',
    // Restaurante
    restFilter: 'todos',
    restCart: {},
    restDelivery: 'retiro',
    restPickup: 'Hoy 13:00',
    restNotes: '',
    // Ropa
    clothItemIdx: 0,
    clothColor: 'Crudo',
    clothSize: 'M',
    clothStock: cloneInitialClothStock(),
    clothBag: [],
    // Pastelería
    pastryBoxSize: 4,
    pastrySlots: ['Chocolate amargo', 'Pistacho'],
    pastryDate: 'Sábado 10:00 a 13:00',
    pastryNote: '',
    // Turismo
    tourTab: 'habitaciones',
    tourItemId: 'suite_cerro',
    tourNights: 2,
    tourGuests: 2,
    tourCurrency: 'ARS',
    tourConfirmed: null,
    // Consultorio
    clinicSpecialty: 'odontologia',
    clinicCoverage: 'ips',
    clinicDay: 'Hoy',
    clinicSlot: '11:15',
    clinicReserved: null,
    // Gimnasio
    gymBranch: 'Centro',
    gymPlan: 'pase_libre',
    gymBilling: 'mensual',
    gymShift: 'Mañana',
    gymTrialBooked: null,
    // Inmobiliaria
    reOp: 'alquiler',
    reNeighborhood: 'Todos',
    reCurrency: 'ARS',
    reFavorites: [],
    reVisitRequested: null,
    // Barbería
    barberSelected: ['corte'],
    barberPro: 'Mateo',
    barberSlot: '16:00',
    barberConfirmed: null,
  };

  let brandTrackTimer = null;
  let lastTrackedBrand = '';

  function sanitizeBrand(val) {
    return String(val || '')
      .replace(/[\u0000-\u001F\u007F<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 36);
  }

  function sanitizeInlineNote(val, maxLen) {
    return String(val || '')
      .replace(/[\u0000-\u001F\u007F<>]/g, '')
      .slice(0, maxLen);
  }

  function getActiveBrandName(meta) {
    return state.customBrand || meta.defaultBrand;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function createDemoImg(src, alt) {
    const imgWrap = el('div', 'demo-hero-photo');
    const picture = document.createElement('picture');
    if (/\.webp$/i.test(src)) {
      const source = document.createElement('source');
      source.type = 'image/avif';
      source.srcset = src.replace(/\.webp$/i, '.avif');
      picture.appendChild(source);
    }
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    img.loading = 'eager';
    img.width = 960;
    img.height = 720;
    picture.appendChild(img);
    imgWrap.appendChild(picture);
    return imgWrap;
  }

  function track(event, detail) {
    if (typeof window.cpTrackEvent === 'function') {
      window.cpTrackEvent(event, detail);
    }
  }

  function buildHead(tagText) {
    const meta = DEMOS_META[state.activeDemo];
    const head = el('div', 'demo-skin-head');
    head.appendChild(el('div', 'demo-brand-name', getActiveBrandName(meta)));
    head.appendChild(el('span', 'demo-mini-tag', tagText));
    return head;
  }

  function renderRestaurante(host) {
    const wrap = el('div', 'demo-skin skin-restaurant');
    wrap.appendChild(buildHead('Salta Centro'));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-restaurante.webp', 'Bife de chorizo, empanadas salteñas y chimichurri en mesa de madera'));

    const filters = el('div', 'demo-chip-row');
    [
      { id: 'todos', label: 'Todo el menú' },
      { id: 'almuerzo', label: 'Almuerzo' },
      { id: 'parrilla', label: 'Parrilla' },
      { id: 'llevar', label: 'Para llevar' },
    ].forEach((f) => {
      const b = el('button', 'demo-chip', f.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.restFilter === f.id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.restFilter = f.id;
        renderActiveDemo();
      });
      filters.appendChild(b);
    });
    left.appendChild(filters);

    const deliveryWrap = el('div', 'demo-inline-field');
    deliveryWrap.appendChild(el('span', 'demo-field-label', 'Entrega'));
    const delRow = el('div', 'demo-chip-row demo-chip-row-tight');
    REST_DELIVERY_OPTIONS.forEach((opt) => {
      const b = el('button', 'demo-chip', opt.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.restDelivery === opt.id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.restDelivery = opt.id;
        renderActiveDemo();
      });
      delRow.appendChild(b);
    });
    deliveryWrap.appendChild(delRow);
    left.appendChild(deliveryWrap);

    const right = el('div');
    const list = el('div', 'demo-menu-list');
    const visible = state.restFilter === 'todos'
      ? REST_MENU
      : REST_MENU.filter((m) => m.cat === state.restFilter);

    visible.forEach((item) => {
      const row = el('div', 'demo-menu-row');
      const info = el('div');
      info.appendChild(el('strong', '', item.name));
      info.appendChild(el('p', '', item.desc));
      const rightSide = el('div', 'demo-menu-action');
      rightSide.appendChild(el('span', 'mono', formatArs(item.price)));

      const qty = state.restCart[item.id] || 0;
      const qtyWrap = el('div', 'demo-qty-control');
      const minus = el('button', 'demo-qty-btn', '−');
      minus.type = 'button';
      minus.setAttribute('aria-label', `Quitar una unidad de ${item.name}`);
      minus.disabled = qty === 0;
      minus.addEventListener('click', () => {
        if ((state.restCart[item.id] || 0) > 0) {
          state.restCart[item.id] -= 1;
          renderActiveDemo();
        }
      });
      const countLbl = el('span', 'mono demo-qty-val', String(qty));
      const plus = el('button', 'demo-qty-btn is-plus', '+');
      plus.type = 'button';
      plus.setAttribute('aria-label', `Sumar una unidad de ${item.name}`);
      plus.addEventListener('click', () => {
        state.restCart[item.id] = (state.restCart[item.id] || 0) + 1;
        renderActiveDemo();
      });
      qtyWrap.appendChild(minus);
      qtyWrap.appendChild(countLbl);
      qtyWrap.appendChild(plus);
      rightSide.appendChild(qtyWrap);

      row.appendChild(info);
      row.appendChild(rightSide);
      list.appendChild(row);
    });
    right.appendChild(list);

    const notesWrap = el('div', 'demo-inline-field');
    const noteId = 'demo-rest-notes';
    const noteLbl = el('label', 'demo-field-label', 'Notas de cocción o pedido');
    noteLbl.htmlFor = noteId;
    const noteInput = el('input', 'demo-text-input');
    noteInput.type = 'text';
    noteInput.id = noteId;
    noteInput.maxLength = 120;
    noteInput.placeholder = 'Ej. Punto jugoso, sin cebolla, timbre B';
    noteInput.value = state.restNotes;
    notesWrap.appendChild(noteLbl);
    notesWrap.appendChild(noteInput);
    right.appendChild(notesWrap);

    const deliveryObj = REST_DELIVERY_OPTIONS.find((o) => o.id === state.restDelivery) || REST_DELIVERY_OPTIONS[0];
    const subtotal = REST_MENU.reduce((acc, m) => acc + (state.restCart[m.id] || 0) * m.price, 0);
    const count = Object.values(state.restCart).reduce((a, b) => a + b, 0);
    const finalTotal = count > 0 ? subtotal + deliveryObj.fee : 0;

    const foot = el('div', 'demo-cart-bar');
    const summary = el('div');
    const summaryTitle = el(
      'div',
      'demo-cart-title',
      count > 0
        ? `${count} plato(s) (${deliveryObj.label}) ${state.restPickup}`
        : 'Usá + para armar el pedido de prueba'
    );
    const summaryPrice = el(
      'strong',
      'mono',
      count > 0 ? `Total ${formatArs(finalTotal)}` : 'Sin pedido aún'
    );
    const notePreview = el('div', 'demo-note-preview', state.restNotes ? `Nota: ${state.restNotes}` : '');
    notePreview.hidden = !state.restNotes;
    summary.appendChild(summaryTitle);
    summary.appendChild(summaryPrice);
    summary.appendChild(notePreview);
    foot.appendChild(summary);

    noteInput.addEventListener('input', (e) => {
      state.restNotes = sanitizeInlineNote(e.target.value, 120);
      notePreview.textContent = state.restNotes ? `Nota: ${state.restNotes}` : '';
      notePreview.hidden = !state.restNotes;
    });

    const pickupSel = el('select', 'demo-select');
    pickupSel.setAttribute('aria-label', 'Horario de entrega o retiro');
    ['Hoy 13:00', 'Hoy 20:30', 'Mañana 12:45'].forEach((h) => {
      const opt = document.createElement('option');
      opt.value = h;
      opt.textContent = h;
      opt.selected = state.restPickup === h;
      pickupSel.appendChild(opt);
    });
    pickupSel.addEventListener('change', (e) => {
      state.restPickup = e.target.value;
      renderActiveDemo();
    });
    foot.appendChild(pickupSel);

    if (count > 0) {
      const clr = el('button', 'demo-chip', 'Vaciar');
      clr.type = 'button';
      clr.addEventListener('click', () => {
        state.restCart = {};
        state.restNotes = '';
        renderActiveDemo();
      });
      foot.appendChild(clr);
    }

    right.appendChild(foot);
    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderRopa(host) {
    const wrap = el('div', 'demo-skin skin-clothing');
    wrap.appendChild(buildHead(`Bolsa (${state.clothBag.length})`));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-ropa.webp', 'Prendas urbanas neutras en piedra marfil salvia'));

    const pickRow = el('div', 'demo-chip-row');
    CLOTH_ITEMS_BASE.forEach((p, idx) => {
      const b = el('button', 'demo-chip', p.name.split(' ')[0]);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.clothItemIdx === idx ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clothItemIdx = idx;
        renderActiveDemo();
      });
      pickRow.appendChild(b);
    });
    left.appendChild(pickRow);

    const right = el('div', 'demo-product-detail');
    const item = CLOTH_ITEMS_BASE[state.clothItemIdx];
    const liveStock = state.clothStock[item.id];
    right.appendChild(el('h4', '', item.name));
    right.appendChild(el('p', 'mono demo-price-lg', formatArs(item.price)));

    right.appendChild(el('span', 'demo-field-label', 'Color'));
    const colorRow = el('div', 'demo-chip-row demo-chip-row-tight');
    CLOTH_COLORS.forEach((clr) => {
      const b = el('button', 'demo-chip', clr);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.clothColor === clr ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clothColor = clr;
        renderActiveDemo();
      });
      colorRow.appendChild(b);
    });
    right.appendChild(colorRow);

    right.appendChild(el('span', 'demo-field-label', 'Talle con stock en vivo'));
    const sizeRow = el('div', 'demo-chip-row demo-chip-row-tight');
    ['S', 'M', 'L', 'XL'].forEach((sz) => {
      const qty = liveStock[sz];
      const b = el('button', `demo-size-btn${qty === 0 ? ' is-out' : ''}`, sz);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.clothSize === sz ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clothSize = sz;
        renderActiveDemo();
      });
      sizeRow.appendChild(b);
    });
    right.appendChild(sizeRow);

    const avail = liveStock[state.clothSize];
    right.appendChild(el('p', 'demo-stock-note', avail > 0
      ? `Disponible en ${state.clothColor}, talle ${state.clothSize}: ${avail} unidad(es).`
      : `Sin stock en talle ${state.clothSize}. Probá otro talle o quitá una prenda de la bolsa.`));

    const btnRow = el('div', 'demo-chip-row');
    const addBtn = el('button', 'demo-btn-solid', avail > 0 ? `Sumar ${state.clothSize} a la bolsa` : 'Talle agotado');
    addBtn.type = 'button';
    addBtn.disabled = avail === 0;
    addBtn.addEventListener('click', () => {
      if (state.clothStock[item.id][state.clothSize] > 0) {
        state.clothStock[item.id][state.clothSize] -= 1;
        state.clothBag.push({
          id: item.id,
          name: item.name,
          color: state.clothColor,
          size: state.clothSize,
          price: item.price,
        });
        renderActiveDemo();
      }
    });
    btnRow.appendChild(addBtn);

    if (state.clothBag.length > 0) {
      const clearBtn = el('button', 'demo-chip', 'Vaciar bolsa');
      clearBtn.type = 'button';
      clearBtn.addEventListener('click', () => {
        state.clothBag = [];
        state.clothStock = cloneInitialClothStock();
        renderActiveDemo();
      });
      btnRow.appendChild(clearBtn);
    }
    right.appendChild(btnRow);

    if (state.clothBag.length > 0) {
      const bagList = el('ul', 'demo-bag-list');
      state.clothBag.forEach((entry, idx) => {
        const li = el('li', 'demo-bag-item');
        li.appendChild(el('span', '', `${entry.name} (${entry.color}, ${entry.size})`));
        const actions = el('div', 'demo-bag-actions');
        actions.appendChild(el('span', 'mono', formatArs(entry.price)));
        const rm = el('button', 'demo-chip demo-chip-sm', 'Quitar');
        rm.type = 'button';
        rm.addEventListener('click', () => {
          const [removed] = state.clothBag.splice(idx, 1);
          if (removed && state.clothStock[removed.id]) {
            state.clothStock[removed.id][removed.size] += 1;
          }
          renderActiveDemo();
        });
        actions.appendChild(rm);
        li.appendChild(actions);
        bagList.appendChild(li);
      });
      right.appendChild(bagList);
    }

    const subtotal = state.clothBag.reduce((acc, x) => acc + x.price, 0);
    const transferTotal = Math.round(subtotal * 0.9);
    const summaryBar = el('div', 'demo-cart-bar');
    if (state.clothBag.length > 0) {
      const txtCol = el('div');
      txtCol.appendChild(el('div', 'demo-cart-title', `Subtotal ${formatArs(subtotal)} (10 % OFF transferencia)`));
      txtCol.appendChild(el('strong', 'mono', `Transferencia ${formatArs(transferTotal)}`));
      summaryBar.appendChild(txtCol);
    } else {
      summaryBar.textContent = 'Bolsa vacía. Elegí prenda, color y talle con stock.';
    }
    right.appendChild(summaryBar);

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderPasteleria(host) {
    const size = state.pastryBoxSize;
    const wrap = el('div', 'demo-skin skin-pastry');
    wrap.appendChild(buildHead(`Caja ${state.pastrySlots.length}/${size}`));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-pasteleria.webp', 'Caja artesanal de cookies de chocolate, pistacho, dulce de leche y avellana'));

    const sizeRow = el('div', 'demo-chip-row');
    [4, 6].forEach((sz) => {
      const unitPrice = PASTRY_BOX_PRICES[sz] / sz;
      const b = el('button', 'demo-chip', `Caja de ${sz} — ${formatArs(PASTRY_BOX_PRICES[sz])} (${formatUnitArs(unitPrice)} c/u)`);
      b.type = 'button';
      b.setAttribute('aria-pressed', size === sz ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.pastryBoxSize = sz;
        if (state.pastrySlots.length > sz) {
          state.pastrySlots = state.pastrySlots.slice(0, sz);
        }
        renderActiveDemo();
      });
      sizeRow.appendChild(b);
    });
    left.appendChild(sizeRow);

    const slotsBar = el('div', `demo-slots-bar${size === 6 ? ' is-six' : ''}`);
    for (let i = 0; i < size; i += 1) {
      const val = state.pastrySlots[i];
      if (val) {
        const btn = el('button', 'demo-slot is-filled', val.split(' ')[0]);
        btn.type = 'button';
        btn.title = `Quitar ${val}`;
        btn.setAttribute('aria-label', `Quitar ${val} de la posición ${i + 1}`);
        btn.addEventListener('click', () => {
          state.pastrySlots.splice(i, 1);
          renderActiveDemo();
        });
        slotsBar.appendChild(btn);
      } else {
        slotsBar.appendChild(el('div', 'demo-slot', 'Vacío'));
      }
    }
    left.appendChild(slotsBar);
    left.appendChild(el('p', 'demo-helper-note', 'Tocá un sabor lleno en la caja para quitarlo.'));

    const right = el('div');
    right.appendChild(el('h4', '', `Armá tu caja de ${size}`));
    const list = el('div', 'demo-menu-list');
    PASTRY_FLAVORS.forEach((flv) => {
      const row = el('div', 'demo-menu-row');
      const info = el('div');
      info.appendChild(el('strong', '', flv.name));
      info.appendChild(el('p', '', flv.desc));
      const add = el('button', 'demo-btn-solid', 'Sumar');
      add.type = 'button';
      add.disabled = state.pastrySlots.length >= size;
      add.addEventListener('click', () => {
        if (state.pastrySlots.length < size) {
          state.pastrySlots.push(flv.name);
          renderActiveDemo();
        }
      });
      row.appendChild(info);
      row.appendChild(add);
      list.appendChild(row);
    });
    right.appendChild(list);

    const actions = el('div', 'demo-chip-row');
    const surprise = el('button', 'demo-chip', 'Sorpréndeme');
    surprise.type = 'button';
    surprise.addEventListener('click', () => {
      const picks = [];
      for (let i = 0; i < size; i += 1) {
        picks.push(PASTRY_FLAVORS[Math.floor(Math.random() * PASTRY_FLAVORS.length)].name);
      }
      state.pastrySlots = picks;
      renderActiveDemo();
    });
    const clear = el('button', 'demo-chip', 'Vaciar caja');
    clear.type = 'button';
    clear.addEventListener('click', () => {
      state.pastrySlots = [];
      renderActiveDemo();
    });
    const dateSel = el('select', 'demo-select');
    dateSel.setAttribute('aria-label', 'Ventana de entrega');
    ['Sábado 10:00 a 13:00', 'Sábado 16:00 a 19:00', 'Domingo 11:00 a 14:00'].forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d;
      opt.selected = state.pastryDate === d;
      dateSel.appendChild(opt);
    });
    dateSel.addEventListener('change', (e) => {
      state.pastryDate = e.target.value;
      renderActiveDemo();
    });
    actions.appendChild(surprise);
    actions.appendChild(clear);
    actions.appendChild(dateSel);
    right.appendChild(actions);

    const noteWrap = el('div', 'demo-inline-field');
    const noteId = 'demo-pastry-note';
    const noteLbl = el('label', 'demo-field-label', 'Dedicatoria para la tarjeta');
    noteLbl.htmlFor = noteId;
    const noteInput = el('input', 'demo-text-input');
    noteInput.type = 'text';
    noteInput.id = noteId;
    noteInput.maxLength = 100;
    noteInput.placeholder = 'Ej. Feliz cumple, que lo disfrutes';
    noteInput.value = state.pastryNote;
    notesToPreview();
    noteWrap.appendChild(noteLbl);
    noteWrap.appendChild(noteInput);
    right.appendChild(noteWrap);

    const bar = el('div', 'demo-cart-bar');
    const textWrap = el('div');
    const remaining = size - state.pastrySlots.length;
    const boxTotal = PASTRY_BOX_PRICES[size];
    const boxUnit = boxTotal / size;
    textWrap.appendChild(el('div', '', remaining === 0
      ? `Caja completa (${state.pastryDate}) ${formatArs(boxTotal)}`
      : `Elegí ${remaining} sabor(es) más para completar la caja (${formatArs(boxTotal)})`));
    textWrap.appendChild(el('span', 'demo-unit-price', `Precio unitario: ${formatUnitArs(boxUnit)} c/u (${size}u)`));
    const dedPreview = el('div', 'demo-note-preview', state.pastryNote ? `Dedicatoria: ${state.pastryNote}` : '');
    dedPreview.hidden = !state.pastryNote;
    textWrap.appendChild(dedPreview);
    bar.appendChild(textWrap);
    right.appendChild(bar);

    function notesToPreview() {
      noteInput.addEventListener('input', (e) => {
        state.pastryNote = sanitizeInlineNote(e.target.value, 100);
        dedPreview.textContent = state.pastryNote ? `Dedicatoria: ${state.pastryNote}` : '';
        dedPreview.hidden = !state.pastryNote;
      });
    }

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderTurismo(host) {
    const isRooms = state.tourTab === 'habitaciones';
    const items = isRooms ? TOURISM_ROOMS : TOURISM_EXCURSIONS;
    const selected = items.find((it) => it.id === state.tourItemId) || items[0];
    const fmtPrice = (ars) => (state.tourCurrency === 'ARS' ? formatArs(ars) : formatUsd(ars / cfg.dolarBlueArs));

    const wrap = el('div', 'demo-skin skin-tourism');
    wrap.appendChild(buildHead('Valles Calchaquíes'));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-turismo.webp', 'Galería de piedra y madera de hotel boutique frente a los cerros al atardecer'));

    const tabsRow = el('div', 'demo-chip-row');
    [
      { id: 'habitaciones', label: 'Habitaciones', defaultId: 'suite_cerro' },
      { id: 'excursiones', label: 'Excursiones NOA', defaultId: 'cafayate' },
    ].forEach((tab) => {
      const b = el('button', 'demo-chip', tab.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.tourTab === tab.id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.tourTab = tab.id;
        state.tourItemId = tab.defaultId;
        state.tourConfirmed = null;
        renderActiveDemo();
      });
      tabsRow.appendChild(b);
    });
    const curBtn = el('button', 'demo-chip mono', state.tourCurrency === 'ARS' ? 'Ver en USD' : 'Ver en ARS');
    curBtn.type = 'button';
    curBtn.addEventListener('click', () => {
      state.tourCurrency = state.tourCurrency === 'ARS' ? 'USD' : 'ARS';
      state.tourConfirmed = null;
      renderActiveDemo();
    });
    tabsRow.appendChild(curBtn);
    left.appendChild(tabsRow);

    left.appendChild(el('p', 'demo-helper-note', isRooms
      ? 'Check-in desde las 14:00, desayuno regional incluido y tarifa referenciada al dólar blue.'
      : 'Salidas diarias en combi desde Salta Centro con guía local y regreso por la tarde.'));

    const right = el('div', 'demo-product-detail');
    right.appendChild(el('h4', '', isRooms ? 'Reservá tu estadía en el valle' : 'Elegí tu excursión por el NOA'));

    const list = el('div', 'demo-menu-list');
    items.forEach((it) => {
      const isSelected = it.id === selected.id;
      const row = el('div', `demo-menu-row${isSelected ? ' is-selected' : ''}`);
      const info = el('div');
      info.appendChild(el('strong', '', it.name));
      info.appendChild(el('p', '', it.desc));
      const action = el('div', 'demo-menu-action');
      action.appendChild(el('span', 'mono', `${fmtPrice(it.price)}${it.unit}`));
      const pickBtn = el('button', isSelected ? 'demo-btn-solid demo-chip-sm' : 'demo-chip demo-chip-sm', isSelected ? 'Elegida' : 'Elegir');
      pickBtn.type = 'button';
      pickBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      pickBtn.addEventListener('click', () => {
        state.tourItemId = it.id;
        state.tourConfirmed = null;
        renderActiveDemo();
      });
      action.appendChild(pickBtn);
      row.appendChild(info);
      row.appendChild(action);
      list.appendChild(row);
    });
    right.appendChild(list);

    if (isRooms) {
      right.appendChild(el('span', 'demo-field-label', 'Noches de estadía'));
      const nightsRow = el('div', 'demo-chip-row demo-chip-row-tight');
      [1, 2, 3, 4, 5].forEach((n) => {
        const b = el('button', 'demo-chip mono', String(n));
        b.type = 'button';
        b.setAttribute('aria-label', `${n} ${n === 1 ? 'noche' : 'noches'}`);
        b.setAttribute('aria-pressed', state.tourNights === n ? 'true' : 'false');
        b.addEventListener('click', () => {
          state.tourNights = n;
          state.tourConfirmed = null;
          renderActiveDemo();
        });
        nightsRow.appendChild(b);
      });
      right.appendChild(nightsRow);
    }

    right.appendChild(el('span', 'demo-field-label', 'Personas'));
    const guestsRow = el('div', 'demo-chip-row demo-chip-row-tight');
    [1, 2, 3, 4].forEach((g) => {
      const b = el('button', 'demo-chip mono', String(g));
      b.type = 'button';
      b.setAttribute('aria-label', `${g} ${g === 1 ? 'persona' : 'personas'}`);
      b.setAttribute('aria-pressed', state.tourGuests === g ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.tourGuests = g;
        state.tourConfirmed = null;
        renderActiveDemo();
      });
      guestsRow.appendChild(b);
    });
    right.appendChild(guestsRow);

    if (isRooms && selected.maxGuests && state.tourGuests > selected.maxGuests) {
      right.appendChild(el('p', 'demo-helper-note', `Capacidad sugerida para ${selected.name}: hasta ${selected.maxGuests} huéspedes. Podés pasar a Cabaña Familiar para 3 o 4.`));
    }

    const totalArs = isRooms ? selected.price * state.tourNights : selected.price * state.tourGuests;
    const depositArs = Math.round(totalArs * 0.3);
    const qtyDetail = isRooms
      ? `${state.tourNights} ${state.tourNights === 1 ? 'noche' : 'noches'}, ${state.tourGuests} ${state.tourGuests === 1 ? 'persona' : 'personas'}`
      : `${state.tourGuests} ${state.tourGuests === 1 ? 'persona' : 'personas'}`;

    const foot = el('div', 'demo-cart-bar');
    const summary = el('div');
    const perGuestArs = totalArs / Math.max(1, state.tourGuests);
    const unitBreakdown = isRooms
      ? `${fmtPrice(selected.price)}/noche · ${fmtPrice(perGuestArs)}/pers.`
      : `${fmtPrice(selected.price)}/pers.`;
    if (state.tourConfirmed) {
      summary.appendChild(el('div', 'demo-cart-title', state.tourConfirmed));
      summary.appendChild(el('strong', 'mono', `Seña 30 %: ${fmtPrice(depositArs)} (valle.calchaqui.salta)`));
      summary.appendChild(el('span', 'demo-unit-price', unitBreakdown));
    } else {
      summary.appendChild(el('div', 'demo-cart-title', `${selected.name} (${qtyDetail})`));
      summary.appendChild(el('strong', 'mono', `Total ${fmtPrice(totalArs)}`));
      summary.appendChild(el('span', 'demo-unit-price', unitBreakdown));
    }
    foot.appendChild(summary);

    const confirmBtn = el('button', 'demo-btn-solid', state.tourConfirmed ? 'Reserva simulada' : 'Confirmar reserva');
    confirmBtn.type = 'button';
    confirmBtn.addEventListener('click', () => {
      state.tourConfirmed = `Reserva simulada: ${selected.name} (${qtyDetail}) por ${fmtPrice(totalArs)}.`;
      renderActiveDemo();
    });
    foot.appendChild(confirmBtn);
    right.appendChild(foot);

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderConsultorio(host) {
    const wrap = el('div', 'demo-skin skin-clinic');
    const reservedLabel = state.clinicReserved ? 'Turno reservado' : 'Agenda en vivo';
    wrap.appendChild(buildHead(reservedLabel));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-consultorio.webp', 'Consultorio médico y odontológico luminoso y ordenado'));

    const right = el('div', 'demo-product-detail');
    const spec = CLINIC_SPECIALTIES[state.clinicSpecialty];
    const cov = CLINIC_COVERAGES[state.clinicCoverage];
    const copay = spec.baseFee * cov.copayFactor;

    right.appendChild(el('h4', '', 'Sacá tu turno sin esperar por teléfono'));
    right.appendChild(el('span', 'demo-field-label', 'Especialidad'));
    const specRow = el('div', 'demo-chip-row demo-chip-row-tight');
    Object.entries(CLINIC_SPECIALTIES).forEach(([id, info]) => {
      const b = el('button', 'demo-chip', info.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.clinicSpecialty === id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clinicSpecialty = id;
        state.clinicReserved = null;
        const occ = info.occupied[state.clinicDay] || [];
        if (occ.includes(state.clinicSlot)) {
          state.clinicSlot = CLINIC_SLOTS.find((s) => !occ.includes(s)) || '';
        }
        renderActiveDemo();
      });
      specRow.appendChild(b);
    });
    right.appendChild(specRow);

    right.appendChild(el('span', 'demo-field-label', 'Cobertura médica'));
    const covRow = el('div', 'demo-chip-row demo-chip-row-tight');
    Object.entries(CLINIC_COVERAGES).forEach(([id, info]) => {
      const b = el('button', 'demo-chip', info.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.clinicCoverage === id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clinicCoverage = id;
        state.clinicReserved = null;
        renderActiveDemo();
      });
      covRow.appendChild(b);
    });
    right.appendChild(covRow);

    right.appendChild(el('span', 'demo-field-label', 'Día y horarios disponibles'));
    const dayRow = el('div', 'demo-chip-row demo-chip-row-tight');
    CLINIC_DAYS.forEach((d) => {
      const b = el('button', 'demo-chip', d);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.clinicDay === d ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clinicDay = d;
        state.clinicReserved = null;
        const occ = spec.occupied[d] || [];
        if (occ.includes(state.clinicSlot)) {
          state.clinicSlot = CLINIC_SLOTS.find((s) => !occ.includes(s)) || '';
        }
        renderActiveDemo();
      });
      dayRow.appendChild(b);
    });
    right.appendChild(dayRow);

    const occupied = spec.occupied[state.clinicDay] || [];
    const slotsGrid = el('div', 'demo-time-grid');
    CLINIC_SLOTS.forEach((t) => {
      const isBusy = occupied.includes(t);
      const b = el('button', `demo-time-slot${isBusy ? ' is-busy' : ''}`, isBusy ? `${t} Ocupado` : t);
      b.type = 'button';
      b.disabled = isBusy;
      b.setAttribute('aria-pressed', !isBusy && state.clinicSlot === t ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.clinicSlot = t;
        state.clinicReserved = null;
        renderActiveDemo();
      });
      slotsGrid.appendChild(b);
    });
    right.appendChild(slotsGrid);

    right.appendChild(el('p', 'demo-stock-note mono', `Valor estimado (${cov.label}): ${formatArs(copay)}`));
    right.appendChild(el('p', 'demo-helper-note', `${spec.label} (${spec.duration}). ${cov.detail}`));

    const actions = el('div', 'demo-chip-row');
    const bookBtn = el('button', 'demo-btn-solid', state.clinicReserved ? 'Turno confirmado' : 'Reservar turno');
    bookBtn.type = 'button';
    bookBtn.disabled = !state.clinicSlot;
    bookBtn.addEventListener('click', () => {
      if (!state.clinicSlot) return;
      state.clinicReserved = {
        specialty: spec.label,
        coverage: cov.label,
        day: state.clinicDay,
        slot: state.clinicSlot,
        fee: formatArs(copay),
      };
      renderActiveDemo();
    });
    actions.appendChild(bookBtn);
    if (state.clinicReserved) {
      const change = el('button', 'demo-chip', 'Cambiar horario');
      change.type = 'button';
      change.addEventListener('click', () => {
        state.clinicReserved = null;
        renderActiveDemo();
      });
      actions.appendChild(change);
    }
    right.appendChild(actions);

    const bar = el('div', 'demo-cart-bar');
    if (state.clinicReserved) {
      const r = state.clinicReserved;
      bar.textContent = `Reserva simulada: ${r.specialty}, ${r.day} ${r.slot} (${r.coverage}, ${r.fee}). Recordatorio automático por WhatsApp.`;
    } else {
      bar.textContent = state.clinicSlot
        ? `Seleccionaste ${spec.label} el ${state.clinicDay} a las ${state.clinicSlot}. Tocá Reservar turno para probar.`
        : 'Elegí un horario disponible para continuar.';
    }
    right.appendChild(bar);

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderGimnasio(host) {
    const wrap = el('div', 'demo-skin skin-gym');
    wrap.appendChild(buildHead(`Sede ${state.gymBranch}`));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-gimnasio.webp', 'Box de entrenamiento funcional y gimnasio moderno'));

    const branchRow = el('div', 'demo-chip-row');
    ['Centro', 'Tres Cerritos'].forEach((br) => {
      const b = el('button', 'demo-chip', `Sede ${br}`);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.gymBranch === br ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.gymBranch = br;
        state.gymTrialBooked = null;
        renderActiveDemo();
      });
      branchRow.appendChild(b);
    });
    left.appendChild(branchRow);

    const shiftRow = el('div', 'demo-chip-row demo-chip-row-tight');
    ['Mañana', 'Tarde', 'Noche'].forEach((sh) => {
      const b = el('button', 'demo-chip', sh);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.gymShift === sh ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.gymShift = sh;
        renderActiveDemo();
      });
      shiftRow.appendChild(b);
    });
    left.appendChild(shiftRow);

    const classesList = el('div', 'demo-menu-list demo-gap-top');
    const matched = GYM_SCHEDULE.filter((c) => c.branch === state.gymBranch && c.shift === state.gymShift);
    if (matched.length === 0) {
      classesList.appendChild(el('p', 'demo-helper-note', 'Consultá horarios especiales para esta franja.'));
    } else {
      matched.forEach((c) => {
        const row = el('div', 'demo-menu-row');
        const info = el('div');
        info.appendChild(el('strong', '', `${c.time} ${c.name}`));
        info.appendChild(el('p', '', `${c.branch} (${c.shift})`));
        row.appendChild(info);
        row.appendChild(el('span', 'mono demo-mini-tag', c.spots));
        classesList.appendChild(row);
      });
    }
    left.appendChild(classesList);

    const right = el('div', 'demo-product-detail');
    right.appendChild(el('h4', '', 'Elegí plan y modalidad de pago'));
    const planRow = el('div', 'demo-chip-row demo-chip-row-tight');
    Object.entries(GYM_PLANS).forEach(([id, p]) => {
      const b = el('button', 'demo-chip', p.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.gymPlan === id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.gymPlan = id;
        state.gymTrialBooked = null;
        renderActiveDemo();
      });
      planRow.appendChild(b);
    });
    right.appendChild(planRow);

    const billRow = el('div', 'demo-chip-row');
    [
      { id: 'mensual', label: 'Mensual' },
      { id: 'trimestral', label: 'Trimestral -15%' },
    ].forEach((bl) => {
      const b = el('button', 'demo-chip', bl.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.gymBilling === bl.id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.gymBilling = bl.id;
        renderActiveDemo();
      });
      billRow.appendChild(b);
    });
    right.appendChild(billRow);

    const plan = GYM_PLANS[state.gymPlan];
    const isTrim = state.gymBilling === 'trimestral';
    const monthlyShown = isTrim ? plan.monthly * 0.85 : plan.monthly;
    const totalTrim = monthlyShown * 3;
    const savingsTrim = (plan.monthly * 3) - totalTrim;

    right.appendChild(el('p', 'mono demo-price-lg', `${formatUnitArs(monthlyShown)} / mes`));
    right.appendChild(el('span', 'demo-unit-price', isTrim
      ? `Equivalente mensual: ${formatUnitArs(monthlyShown)}/mes (vs. ${formatUnitArs(plan.monthly)}/mes regular)`
      : `Plan trimestral -15 %: ${formatUnitArs(plan.monthly * 0.85)}/mes`));
    right.appendChild(el('p', 'demo-stock-note', isTrim
      ? `Total trimestre: ${formatUnitArs(totalTrim)} (ahorrás ${formatUnitArs(savingsTrim)})`
      : 'Sin permanencia ni matrícula oculta.'));
    right.appendChild(el('p', 'demo-helper-note', plan.desc));

    const trialRow = el('div', 'demo-chip-row');
    const trialBtn = el('button', 'demo-btn-solid', 'Reservar clase de prueba');
    trialBtn.type = 'button';
    trialBtn.addEventListener('click', () => {
      const nextClass = matched[0] ? `${matched[0].name} (${matched[0].time})` : `turno ${state.gymShift}`;
      state.gymTrialBooked = `Clase de prueba reservada en Sede ${state.gymBranch}: ${nextClass}, plan ${plan.label}.`;
      renderActiveDemo();
    });
    trialRow.appendChild(trialBtn);
    right.appendChild(trialRow);

    right.appendChild(el('div', 'demo-cart-bar', state.gymTrialBooked || 'Probá el cambio de sede, plan y billing trimestral antes de pedir tu web.'));

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderInmobiliaria(host) {
    const wrap = el('div', 'demo-skin skin-realestate');
    wrap.appendChild(buildHead(`Favoritas (${state.reFavorites.length})`));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-inmobiliaria.webp', 'Propiedad residencial luminosa en Salta Capital'));

    const opRow = el('div', 'demo-chip-row');
    [
      { id: 'alquiler', label: 'Alquiler' },
      { id: 'venta', label: 'Venta' },
    ].forEach((op) => {
      const b = el('button', 'demo-chip', op.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.reOp === op.id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.reOp = op.id;
        state.reVisitRequested = null;
        renderActiveDemo();
      });
      opRow.appendChild(b);
    });
    const curBtn = el('button', 'demo-chip mono', state.reCurrency === 'ARS' ? 'Ver en USD' : 'Ver en ARS');
    curBtn.type = 'button';
    curBtn.addEventListener('click', () => {
      state.reCurrency = state.reCurrency === 'ARS' ? 'USD' : 'ARS';
      renderActiveDemo();
    });
    opRow.appendChild(curBtn);
    left.appendChild(opRow);

    const hoodRow = el('div', 'demo-chip-row demo-chip-row-tight');
    ['Todos', 'Tres Cerritos', 'Grand Bourg', 'Centro', 'San Lorenzo'].forEach((hood) => {
      const b = el('button', 'demo-chip', hood);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.reNeighborhood === hood ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.reNeighborhood = hood;
        renderActiveDemo();
      });
      hoodRow.appendChild(b);
    });
    left.appendChild(hoodRow);

    const right = el('div');
    right.appendChild(el('h4', '', `Propiedades en ${state.reOp === 'alquiler' ? 'alquiler' : 'venta'} (${state.reCurrency})`));
    const filtered = REAL_ESTATE_PROPERTIES.filter((p) => {
      if (p.op !== state.reOp) return false;
      if (state.reNeighborhood !== 'Todos' && p.neighborhood !== state.reNeighborhood) return false;
      return true;
    });

    const list = el('div', 'demo-menu-list');
    if (filtered.length === 0) {
      const emptyWrap = el('div', 'demo-cart-bar');
      emptyWrap.appendChild(el('span', '', `No hay avisos de ${state.reOp} en ${state.reNeighborhood} ahora mismo.`));
      const allBtn = el('button', 'demo-chip', 'Ver todos los barrios');
      allBtn.type = 'button';
      allBtn.addEventListener('click', () => {
        state.reNeighborhood = 'Todos';
        renderActiveDemo();
      });
      emptyWrap.appendChild(allBtn);
      list.appendChild(emptyWrap);
    } else {
      filtered.forEach((prop) => {
        const isFav = state.reFavorites.includes(prop.id);
        const priceText = state.reCurrency === 'ARS'
          ? `${formatArs(prop.priceUsd * cfg.dolarBlueArs)}${prop.periodLabel}`
          : `${formatUsd(prop.priceUsd)}${prop.periodLabel}`;
        const expText = prop.expensesArs > 0 ? `Expensas ${formatArs(prop.expensesArs)}` : 'Sin expensas';

        const row = el('div', 'demo-menu-row demo-prop-row');
        const info = el('div');
        info.appendChild(el('strong', '', prop.title));
        info.appendChild(el('p', '', `${prop.neighborhood} | ${prop.area} m2 | ${prop.rooms} amb. | ${expText}`));
        info.appendChild(el('div', 'mono demo-prop-price', priceText));

        const actions = el('div', 'demo-prop-actions');
        const favBtn = el('button', 'demo-chip demo-chip-sm', isFav ? 'Guardada' : 'Guardar');
        favBtn.type = 'button';
        favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
        favBtn.addEventListener('click', () => {
          if (state.reFavorites.includes(prop.id)) {
            state.reFavorites = state.reFavorites.filter((id) => id !== prop.id);
          } else {
            state.reFavorites.push(prop.id);
          }
          renderActiveDemo();
        });
        const visitBtn = el('button', 'demo-btn-solid demo-chip-sm', 'Pedir visita');
        visitBtn.type = 'button';
        visitBtn.addEventListener('click', () => {
          state.reVisitRequested = `Solicitud de visita preparada para "${prop.title}" (${prop.neighborhood}, ${priceText}).`;
          renderActiveDemo();
        });
        actions.appendChild(favBtn);
        actions.appendChild(visitBtn);
        row.appendChild(info);
        row.appendChild(actions);
        list.appendChild(row);
      });
    }
    right.appendChild(list);

    right.appendChild(el('div', 'demo-cart-bar', state.reVisitRequested || `Precios en ARS convertidos con dólar blue $${new Intl.NumberFormat('es-AR').format(cfg.dolarBlueArs)}.`));

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderBarberia(host) {
    const wrap = el('div', 'demo-skin skin-barber');
    wrap.appendChild(buildHead('Turnos hoy'));

    const grid = el('div', 'demo-split');
    const left = el('div');
    left.appendChild(createDemoImg('/assets/demo-barberia.webp', 'Sillón de barbería clásica en madera y cuero con luz cálida'));

    const right = el('div', 'demo-product-detail');
    right.appendChild(el('h4', '', 'Armá tu servicio y reservá hoy'));

    const svcList = el('div', 'demo-menu-list');
    BARBER_SERVICES.forEach((svc) => {
      const active = state.barberSelected.includes(svc.id);
      const row = el('div', 'demo-menu-row');
      const info = el('div');
      info.appendChild(el('strong', '', svc.name));
      info.appendChild(el('p', 'mono', `${svc.minutes} min | ${formatArs(svc.price)}`));
      const btn = el('button', active ? 'demo-btn-solid' : 'demo-chip', active ? 'Elegido' : 'Sumar');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.addEventListener('click', () => {
        if (active) {
          state.barberSelected = state.barberSelected.filter((id) => id !== svc.id);
        } else {
          state.barberSelected.push(svc.id);
        }
        state.barberConfirmed = null;
        renderActiveDemo();
      });
      row.appendChild(info);
      row.appendChild(btn);
      svcList.appendChild(row);
    });
    right.appendChild(svcList);

    right.appendChild(el('span', 'demo-field-label', 'Barbero'));
    const proRow = el('div', 'demo-chip-row demo-chip-row-tight');
    Object.keys(BARBER_PROS).forEach((name) => {
      const b = el('button', 'demo-chip', name);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.barberPro === name ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.barberPro = name;
        state.barberSlot = BARBER_PROS[name][0];
        state.barberConfirmed = null;
        renderActiveDemo();
      });
      proRow.appendChild(b);
    });
    right.appendChild(proRow);

    right.appendChild(el('span', 'demo-field-label', 'Horarios libres hoy'));
    const slotRow = el('div', 'demo-chip-row demo-chip-row-tight');
    (BARBER_PROS[state.barberPro] || []).forEach((s) => {
      const b = el('button', 'demo-chip mono', s);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.barberSlot === s ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.barberSlot = s;
        state.barberConfirmed = null;
        renderActiveDemo();
      });
      slotRow.appendChild(b);
    });
    right.appendChild(slotRow);

    const chosen = BARBER_SERVICES.filter((s) => state.barberSelected.includes(s.id));
    const totalMin = chosen.reduce((a, b) => a + b.minutes, 0);
    const totalPrice = chosen.reduce((a, b) => a + b.price, 0);

    const actions = el('div', 'demo-chip-row');
    const confirmBtn = el('button', 'demo-btn-solid', 'Confirmar turno');
    confirmBtn.type = 'button';
    confirmBtn.disabled = chosen.length === 0;
    confirmBtn.addEventListener('click', () => {
      const names = chosen.map((c) => c.name).join(' + ');
      state.barberConfirmed = `Turno confirmado con ${state.barberPro} hoy a las ${state.barberSlot}: ${names} (${totalMin} min, ${formatArs(totalPrice)}).`;
      renderActiveDemo();
    });
    actions.appendChild(confirmBtn);
    right.appendChild(actions);

    const bar = el('div', 'demo-cart-bar');
    bar.textContent = state.barberConfirmed || (chosen.length > 0
      ? `Duración: ${totalMin} min | Total: ${formatArs(totalPrice)} con ${state.barberPro} (${state.barberSlot}).`
      : 'Elegí al menos un servicio para calcular duración y total.');
    right.appendChild(bar);

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function toDomainSlug(brand) {
    const slug = String(brand || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/&/g, 'y')
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 28);
    return slug || 'tunegocio';
  }

  function updateUrlBar(label) {
    const urlEl = document.getElementById('demo-url-bar');
    if (urlEl) {
      urlEl.textContent = `https://${toDomainSlug(label)}.com.ar`;
    }
  }

  function renderMeta() {
    const meta = DEMOS_META[state.activeDemo];
    const label = getActiveBrandName(meta);
    const titleEl = document.getElementById('demo-meta-title');
    const structEl = document.getElementById('demo-meta-structure');
    const problemEl = document.getElementById('demo-meta-problem');
    const paletteEl = document.getElementById('demo-meta-palette');
    const priceEl = document.getElementById('demo-meta-price');
    const useBtn = document.getElementById('demo-use-quote');

    updateUrlBar(label);
    if (titleEl) titleEl.textContent = `${label} — ${meta.subtitle}`;
    if (structEl) structEl.textContent = meta.structure;
    if (problemEl) problemEl.textContent = meta.problem;
    if (paletteEl) paletteEl.textContent = meta.paletteLabel;
    if (priceEl) {
      priceEl.textContent = `Ref. ${formatArs(meta.usdMin * cfg.dolarBlueArs)} a ${formatArs(meta.usdMax * cfg.dolarBlueArs)} (USD ${meta.usdMin}–${meta.usdMax})`;
    }
    if (useBtn) {
      useBtn.onclick = () => {
        if (typeof window.cpApplyDemoPreset === 'function') {
          window.cpApplyDemoPreset(meta.packageId, meta.industry);
        }
        document.getElementById('cotizador')?.scrollIntoView({ behavior: 'smooth' });
      };
    }
  }

  function updateBrandNameInPlace() {
    const meta = DEMOS_META[state.activeDemo];
    const label = getActiveBrandName(meta);
    const brandNode = document.querySelector('#demo-canvas .demo-brand-name');
    if (brandNode) brandNode.textContent = label;
    const titleEl = document.getElementById('demo-meta-title');
    if (titleEl) titleEl.textContent = `${label} — ${meta.subtitle}`;
    updateUrlBar(label);
  }

  function renderActiveDemo() {
    const host = document.getElementById('demo-canvas');
    const shell = document.getElementById('demo-browser-shell');
    if (!host) return;
    host.replaceChildren();
    const isMobile = state.viewport === 'mobile';
    host.classList.toggle('is-mobile-view', isMobile);
    if (shell) shell.classList.toggle('is-mobile-view', isMobile);

    switch (state.activeDemo) {
      case 'restaurante': renderRestaurante(host); break;
      case 'ropa': renderRopa(host); break;
      case 'pasteleria': renderPasteleria(host); break;
      case 'turismo': renderTurismo(host); break;
      case 'consultorio': renderConsultorio(host); break;
      case 'gimnasio': renderGimnasio(host); break;
      case 'inmobiliaria': renderInmobiliaria(host); break;
      case 'barberia': renderBarberia(host); break;
      default: renderRestaurante(host); break;
    }

    renderMeta();
  }

  function scheduleBrandTrack(val) {
    clearTimeout(brandTrackTimer);
    if (!val || val.length < 2 || val === lastTrackedBrand) return;
    brandTrackTimer = setTimeout(() => {
      lastTrackedBrand = val;
      track('demo_brand_custom', state.activeDemo);
    }, 1000);
  }

  function init() {
    document.querySelectorAll('[data-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!DEMOS_META[btn.dataset.demo]) return;
        state.activeDemo = btn.dataset.demo;
        document.querySelectorAll('[data-demo]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.demo === state.activeDemo ? 'true' : 'false');
        });
        renderActiveDemo();
        track('demo_switch', state.activeDemo);
      });
    });

    document.querySelectorAll('[data-demo-viewport]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.viewport = btn.dataset.demoViewport;
        document.querySelectorAll('[data-demo-viewport]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.demoViewport === state.viewport ? 'true' : 'false');
        });
        renderActiveDemo();
        track('demo_viewport', state.viewport);
      });
    });

    const brandInput = document.getElementById('demo-custom-brand');
    const brandReset = document.getElementById('demo-custom-reset');
    brandInput?.addEventListener('input', (e) => {
      const cleaned = sanitizeBrand(e.target.value);
      state.customBrand = cleaned;
      updateBrandNameInPlace();
      scheduleBrandTrack(cleaned);
    });
    brandInput?.addEventListener('blur', () => {
      if (state.customBrand.length >= 2 && state.customBrand !== lastTrackedBrand) {
        clearTimeout(brandTrackTimer);
        lastTrackedBrand = state.customBrand;
        track('demo_brand_custom', state.activeDemo);
      }
    });
    brandReset?.addEventListener('click', () => {
      state.customBrand = '';
      if (brandInput) brandInput.value = '';
      clearTimeout(brandTrackTimer);
      updateBrandNameInPlace();
    });

    renderActiveDemo();
  }

  window.cpSelectDemo = (id) => {
    if (!DEMOS_META[id]) return;
    state.activeDemo = id;
    document.querySelectorAll('[data-demo]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.demo === id ? 'true' : 'false');
    });
    renderActiveDemo();
  };

  window.cpRefreshDemos = renderActiveDemo;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
