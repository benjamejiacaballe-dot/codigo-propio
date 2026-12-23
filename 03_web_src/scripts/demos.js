/**
 * Galería interactiva de ejemplos reales de sitios web por rubro para Código Propio.
 * Permite probar cada experiencia como cliente real y alternar Escritorio / Celular (390px).
 */
(() => {
  'use strict';

  const cfg = window.CP_CONFIG || { dolarBlueArs: 1705 };
  const formatArs = (v) => new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Math.round(v / 1000) * 1000);

  const state = {
    activeDemo: 'restaurante',
    viewport: 'desktop',
    // Restaurante
    restFilter: 'todos',
    restCart: {},
    restPickup: 'Hoy 13:00',
    // Ropa
    clothItemIdx: 0,
    clothSize: 'M',
    clothBag: [],
    // Pastelería 3 pasos (Video 3)
    pastrySlots: ['Chocolate amargo', 'Pistacho'],
    pastryDate: 'Sábado 10:00 a 13:00',
    // Carpintería
    carpMode: 'madera_metal',
  };

  const REST_MENU = [
    { id: 'bife', cat: 'parrilla', name: 'Bife de chorizo con papas', desc: '400 g a las brasas con chimichurri casero.', price: 18500 },
    { id: 'empanadas', cat: 'almuerzo', name: 'Docena de empanadas salteñas', desc: 'Carne cortada a cuchillo, papa y verdeo.', price: 16200 },
    { id: 'vacio', cat: 'parrilla', name: 'Vacío braseado para dos', desc: 'Con ensalada criolla y pan de campo.', price: 29800 },
    { id: 'milanesa', cat: 'llevar', name: 'Sándwich de milanesa completo', desc: 'Bandeja lista para retirar en 15 min.', price: 9600 },
  ];

  const CLOTH_ITEMS = [
    { id: 'denim', name: 'Campera denim crudo', price: 78500, stock: { S: 2, M: 4, L: 0, XL: 1 } },
    { id: 'sobrecamisa', name: 'Sobrecamisa algodón pesado', price: 62000, stock: { S: 3, M: 5, L: 2, XL: 0 } },
    { id: 'remera', name: 'Remera corte box pesada', price: 28500, stock: { S: 6, M: 8, L: 5, XL: 3 } },
  ];

  const PASTRY_FLAVORS = [
    { name: 'Chocolate amargo', desc: 'Masa húmeda y escamas de sal.' },
    { name: 'Dulce de leche', desc: 'Centro tibio de dulce repostero.' },
    { name: 'Pistacho', desc: 'Chocolate blanco y pistacho tostado.' },
    { name: 'Avellana', desc: 'Trozos enteros y cacao tostado.' },
  ];
  const PASTRY_BOX_PRICE = 24000;

  const DEMOS_META = {
    restaurante: {
      title: 'Brasa Norte — Restaurante y rotisería',
      structure: 'Tienda / Pedidos rápidos desde el celular',
      problem: 'Evita perder clientes a las 12:30 respondiendo por chat qué platos hay hoy, cuánto salen y si hacen retiro en el local.',
      packageId: 'tienda_3pasos',
      industry: 'Restaurante y gastronomía',
      usdMin: 1100,
      usdMax: 1900,
      paletteLabel: 'Borgoña y crema (#790B13 / #FFF0DC)',
    },
    ropa: {
      title: 'Norte Crudo — Local de ropa urbana',
      structure: 'Sitio Completo con stock real por talle',
      problem: 'Muestra prendas limpias con disponibilidad por talle en vivo para que nadie consulte por una prenda agotada.',
      packageId: 'sitio_completo',
      industry: 'Local de indumentaria y ropa',
      usdMin: 750,
      usdMax: 1250,
      paletteLabel: 'Salvia y marfil (#E5E8CE / #789575)',
    },
    pasteleria: {
      title: 'Masa & Cacao — Pastelería en 3 pasos',
      structure: 'Constructor interactivo de caja (mobile-first)',
      problem: 'El cliente arma su caja de 4 unidades solo, ve el progreso real (0/4 a 4/4), elige fecha de entrega y no satura el chat.',
      packageId: 'tienda_3pasos',
      industry: 'Pastelería y alimentos artesanales',
      usdMin: 1100,
      usdMax: 1900,
      paletteLabel: 'Lujo cálido (#E8D2B5 / #590907)',
    },
    carpinteria: {
      title: 'Forja y Veta — Carpintería a medida',
      structure: 'Landing Page + cotizador técnico de materiales',
      problem: 'Compara resistencia y beneficios de madera + metal en un toque antes de pedir presupuesto en pesos.',
      packageId: 'landing',
      industry: 'Carpintería, herrería y oficios a medida',
      usdMin: 350,
      usdMax: 550,
      paletteLabel: 'Sofisticación industrial (#17191C / #FF4832)',
    },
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

  function renderRestaurante(host) {
    const wrap = el('div', 'demo-skin skin-restaurant');
    const head = el('div', 'demo-skin-head');
    head.appendChild(el('div', 'demo-brand-name', 'Brasa Norte'));
    head.appendChild(el('span', 'demo-mini-tag', 'Salta Centro'));
    wrap.appendChild(head);

    const grid = el('div', 'demo-split');
    const left = el('div');

    const imgWrap = el('div', 'demo-hero-photo');
    const img = document.createElement('img');
    img.src = '/assets/demo-restaurante.webp';
    img.alt = 'Bife de chorizo, empanadas salteñas y chimichurri en mesa de madera';
    img.width = 960;
    img.height = 720;
    imgWrap.appendChild(img);
    left.appendChild(imgWrap);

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
      const addBtn = el('button', 'demo-btn-solid', qty > 0 ? `+ Agregar (${qty})` : '+ Agregar');
      addBtn.type = 'button';
      addBtn.addEventListener('click', () => {
        state.restCart[item.id] = (state.restCart[item.id] || 0) + 1;
        renderActiveDemo();
      });
      rightSide.appendChild(addBtn);
      row.appendChild(info);
      row.appendChild(rightSide);
      list.appendChild(row);
    });
    right.appendChild(list);

    const total = REST_MENU.reduce((acc, m) => acc + (state.restCart[m.id] || 0) * m.price, 0);
    const count = Object.values(state.restCart).reduce((a, b) => a + b, 0);
    const foot = el('div', 'demo-cart-bar');
    const summary = el('div');
    summary.appendChild(el('div', 'demo-cart-title', count > 0 ? `${count} plato(s) listo(s) — ${state.restPickup}` : 'Tocá + Agregar para probar el pedido'));
    summary.appendChild(el('strong', 'mono', count > 0 ? `Total ${formatArs(total)}` : 'Sin pedido aún'));
    foot.appendChild(summary);

    const pickupSel = el('select', 'demo-select');
    pickupSel.setAttribute('aria-label', 'Horario de retiro');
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
    const head = el('div', 'demo-skin-head');
    head.appendChild(el('div', 'demo-brand-name', 'Norte Crudo'));
    head.appendChild(el('span', 'demo-mini-tag', `Bolsa (${state.clothBag.length})`));
    wrap.appendChild(head);

    const grid = el('div', 'demo-split');
    const left = el('div');
    const imgWrap = el('div', 'demo-hero-photo');
    const img = document.createElement('img');
    img.src = '/assets/demo-ropa.webp';
    img.alt = 'Prendas urbanas neutras en piedra marfil salvia';
    img.width = 960;
    img.height = 720;
    imgWrap.appendChild(img);
    left.appendChild(imgWrap);

    const pickRow = el('div', 'demo-chip-row');
    CLOTH_ITEMS.forEach((p, idx) => {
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
    const item = CLOTH_ITEMS[state.clothItemIdx];
    right.appendChild(el('h4', '', item.name));
    right.appendChild(el('p', 'mono demo-price-lg', formatArs(item.price)));
    right.appendChild(el('p', '', 'Elegí el talle para comprobar disponibilidad real antes de escribir al local:'));

    const sizeRow = el('div', 'demo-chip-row');
    ['S', 'M', 'L', 'XL'].forEach((sz) => {
      const qty = item.stock[sz];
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

    const avail = item.stock[state.clothSize];
    const stockNote = el('p', 'demo-stock-note', avail > 0
      ? `Disponible en talle ${state.clothSize}: ${avail} unidad(es) en stock.`
      : `Sin stock en talle ${state.clothSize}. Probá otro talle para agregar.`);
    right.appendChild(stockNote);

    const btnRow = el('div', 'demo-chip-row');
    const addBtn = el('button', 'demo-btn-solid', avail > 0 ? `Sumar ${state.clothSize} a la bolsa` : 'Talle agotado');
    addBtn.type = 'button';
    addBtn.disabled = avail === 0;
    addBtn.addEventListener('click', () => {
      state.clothBag.push({ name: item.name, size: state.clothSize, price: item.price });
      renderActiveDemo();
    });
    btnRow.appendChild(addBtn);

    if (state.clothBag.length > 0) {
      const clearBtn = el('button', 'demo-chip', 'Vaciar bolsa');
      clearBtn.type = 'button';
      clearBtn.addEventListener('click', () => {
        state.clothBag = [];
        renderActiveDemo();
      });
      btnRow.appendChild(clearBtn);
    }
    right.appendChild(btnRow);

    const bagTotal = state.clothBag.reduce((acc, x) => acc + x.price, 0);
    right.appendChild(el('div', 'demo-cart-bar', state.clothBag.length > 0
      ? `Bolsa lista: ${state.clothBag.length} prenda(s) — Subtotal ${formatArs(bagTotal)}`
      : 'Bolsa vacía. Elegí una prenda y talle con stock.'));

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderPasteleria(host) {
    const wrap = el('div', 'demo-skin skin-pastry');
    const head = el('div', 'demo-skin-head');
    head.appendChild(el('div', 'demo-brand-name', 'Masa & Cacao'));
    head.appendChild(el('span', 'demo-mini-tag', `Caja ${state.pastrySlots.length}/4`));
    wrap.appendChild(head);

    const grid = el('div', 'demo-split');
    const left = el('div');
    const imgWrap = el('div', 'demo-hero-photo');
    const img = document.createElement('img');
    img.src = '/assets/demo-pasteleria.webp';
    img.alt = 'Caja artesanal de cuatro cookies de chocolate, pistacho, dulce de leche y avellana';
    img.width = 960;
    img.height = 720;
    imgWrap.appendChild(img);
    left.appendChild(imgWrap);

    const slotsBar = el('div', 'demo-slots-bar');
    for (let i = 0; i < 4; i += 1) {
      const val = state.pastrySlots[i];
      const slot = el('div', `demo-slot${val ? ' is-filled' : ''}`, val ? val.split(' ')[0] : 'Vacío');
      slotsBar.appendChild(slot);
    }
    left.appendChild(slotsBar);

    const right = el('div');
    right.appendChild(el('h4', '', 'Armá tu propia caja de 4'));
    const list = el('div', 'demo-menu-list');
    PASTRY_FLAVORS.forEach((flv) => {
      const row = el('div', 'demo-menu-row');
      const info = el('div');
      info.appendChild(el('strong', '', flv.name));
      info.appendChild(el('p', '', flv.desc));
      const add = el('button', 'demo-btn-solid', 'Sumar');
      add.type = 'button';
      add.disabled = state.pastrySlots.length >= 4;
      add.addEventListener('click', () => {
        if (state.pastrySlots.length < 4) {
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
      for (let i = 0; i < 4; i += 1) {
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
    dateSel.setAttribute('aria-label', 'Fecha de entrega');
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

    const subtotal = state.pastrySlots.length === 4
      ? `Caja completa (${state.pastryDate}) — ${formatArs(PASTRY_BOX_PRICE)}`
      : `Elegí ${4 - state.pastrySlots.length} sabor(es) más para completar la caja`;
    right.appendChild(el('div', 'demo-cart-bar', subtotal));

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderCarpinteria(host) {
    const wrap = el('div', 'demo-skin skin-carpentry');
    const head = el('div', 'demo-skin-head');
    head.appendChild(el('div', 'demo-brand-name', 'Forja y Veta'));
    head.appendChild(el('span', 'demo-mini-tag', 'Salta Capital'));
    wrap.appendChild(head);

    const grid = el('div', 'demo-split');
    const left = el('div');
    const imgWrap = el('div', 'demo-hero-photo');
    const img = document.createElement('img');
    img.src = '/assets/demo-carpinteria.webp';
    img.alt = 'Mesa artesanal de madera maciza con base de acero negro mate';
    img.width = 1344;
    img.height = 756;
    imgWrap.appendChild(img);
    left.appendChild(imgWrap);

    const right = el('div', 'demo-product-detail');
    right.appendChild(el('h4', '', 'Compará estructura en un toque'));
    const row = el('div', 'demo-chip-row');
    [
      { id: 'madera_metal', label: 'Madera + Metal' },
      { id: 'solo_madera', label: 'Solo Madera' },
      { id: 'solo_metal', label: 'Solo Metal' },
    ].forEach((m) => {
      const b = el('button', 'demo-chip', m.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', state.carpMode === m.id ? 'true' : 'false');
      b.addEventListener('click', () => {
        state.carpMode = m.id;
        renderActiveDemo();
      });
      row.appendChild(b);
    });
    right.appendChild(row);

    const stats = {
      madera_metal: {
        load: 'Hasta 160 kg distribuidos',
        benefit: 'La madera aporta calidez al tacto y el caño estructural evita pandeo y movimiento con el tiempo.',
        price: 320 * cfg.dolarBlueArs,
      },
      solo_madera: {
        load: 'Hasta 105 kg distribuidos',
        benefit: 'Estética clásica y lijable para renovar después de años. Requiere mayor espesor de pata.',
        price: 290 * cfg.dolarBlueArs,
      },
      solo_metal: {
        load: 'Hasta 210 kg distribuidos',
        benefit: 'Resistencia máxima al impacto y humedad cuando lleva pintura anticorrosiva. No se deforma.',
        price: 274 * cfg.dolarBlueArs,
      },
    }[state.carpMode];

    right.appendChild(el('p', 'mono demo-price-lg', `Ref. desde ${formatArs(stats.price)}`));
    right.appendChild(el('p', 'demo-stock-note', stats.load));
    right.appendChild(el('p', '', stats.benefit));
    right.appendChild(el('div', 'demo-cart-bar', 'Ejemplo basado en una web real de oficios a medida (sin puertas ni portones).'));

    grid.appendChild(left);
    grid.appendChild(right);
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  function renderMeta() {
    const meta = DEMOS_META[state.activeDemo];
    const titleEl = document.getElementById('demo-meta-title');
    const structEl = document.getElementById('demo-meta-structure');
    const problemEl = document.getElementById('demo-meta-problem');
    const paletteEl = document.getElementById('demo-meta-palette');
    const priceEl = document.getElementById('demo-meta-price');
    const useBtn = document.getElementById('demo-use-quote');

    if (titleEl) titleEl.textContent = meta.title;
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

  function renderActiveDemo() {
    const host = document.getElementById('demo-canvas');
    if (!host) return;
    host.innerHTML = '';
    host.classList.toggle('is-mobile-view', state.viewport === 'mobile');

    if (state.activeDemo === 'restaurante') renderRestaurante(host);
    else if (state.activeDemo === 'ropa') renderRopa(host);
    else if (state.activeDemo === 'pasteleria') renderPasteleria(host);
    else renderCarpinteria(host);

    renderMeta();
  }

  function init() {
    document.querySelectorAll('[data-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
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
