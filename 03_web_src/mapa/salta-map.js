/**
 * Mapa personalizado gratuito para Salta Capital usando MapLibre GL JS v5.24.2 auto-alojado + OpenFreeMap
 * recoloreado en la paleta Obsidian Black / Chrome Silver / Laser Crimson de Código Propio.
 * Carga diferida con IntersectionObserver y popup DOM seguro (setDOMContent).
 */
(function initCpMap() {
  'use strict';

  const container = document.getElementById('cp-map');
  if (!container) return;

  const cfg = window.CP_CONFIG || {};
  const center = Array.isArray(cfg.mapCenter) ? cfg.mapCenter : [-65.4200, -24.7980];
  const zoom = typeof cfg.mapZoom === 'number' ? cfg.mapZoom : 10.8;
  const bounds = Array.isArray(cfg.mapBounds) && cfg.mapBounds.length === 2
    ? cfg.mapBounds
    : [[-65.520, -24.910], [-65.320, -24.690]];
  const MAPLIBRE_CSS = '/vendor/maplibre/maplibre-gl.css';
  const MAPLIBRE_JS = '/vendor/maplibre/maplibre-gl.js';

  let started = false;

  function renderFallback() {
    container.replaceChildren();
    const box = document.createElement('div');
    box.className = 'map-fallback';

    const title = document.createElement('strong');
    title.textContent = 'Salta Capital, Argentina (alcance remoto)';
    title.style.color = '#F5F5F4';
    title.style.fontSize = '1.15rem';

    const sub = document.createElement('p');
    sub.textContent = 'Trabajamos desde Salta Capital para toda Argentina y Latinoamérica. El mapa interactivo se carga cuando hay acceso a los mosaicos de OpenStreetMap.';
    sub.style.maxWidth = '50ch';

    box.appendChild(title);
    box.appendChild(sub);
    container.appendChild(box);
  }

  function loadMapLibreAssets() {
    return new Promise((resolve, reject) => {
      if (window.maplibregl) {
        resolve();
        return;
      }

      if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = MAPLIBRE_CSS;
        document.head.appendChild(link);
      }

      const existing = document.querySelector(`script[src="${MAPLIBRE_JS}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('maplibre_load_failed')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = MAPLIBRE_JS;
      script.async = true;
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', () => reject(new Error('maplibre_load_failed')), { once: true });
      document.head.appendChild(script);
    });
  }

  function applyPalette(map) {
    try {
      const style = map.getStyle();
      if (!style || !Array.isArray(style.layers)) return;
      for (const layer of style.layers) {
        const id = (layer.id || '').toLowerCase();
        if (layer.type === 'background') {
          map.setPaintProperty(layer.id, 'background-color', '#0A0A0C');
        } else if (layer.type === 'fill') {
          if (id.includes('water')) map.setPaintProperty(layer.id, 'fill-color', '#14171D');
          else if (id.includes('park') || id.includes('wood') || id.includes('grass') || id.includes('green')) {
            map.setPaintProperty(layer.id, 'fill-color', '#121514');
          } else if (id.includes('building')) map.setPaintProperty(layer.id, 'fill-color', '#151519');
          else if (id.includes('landuse') || id.includes('residential')) map.setPaintProperty(layer.id, 'fill-color', '#0D0D10');
        } else if (layer.type === 'line') {
          if (id.includes('motorway') || id.includes('trunk') || id.includes('primary')) {
            map.setPaintProperty(layer.id, 'line-color', '#47474C');
          } else if (id.includes('secondary') || id.includes('tertiary')) {
            map.setPaintProperty(layer.id, 'line-color', '#2E2E34');
          } else if (id.includes('road') || id.includes('street') || id.includes('highway')) {
            map.setPaintProperty(layer.id, 'line-color', '#1F1F24');
          } else if (id.includes('boundary')) {
            map.setPaintProperty(layer.id, 'line-color', '#D41514');
            map.setPaintProperty(layer.id, 'line-opacity', 0.45);
          }
        } else if (layer.type === 'symbol') {
          try {
            map.setPaintProperty(layer.id, 'text-color', '#D4D2D0');
            map.setPaintProperty(layer.id, 'text-halo-color', '#080808');
            map.setPaintProperty(layer.id, 'text-halo-width', 1.2);
          } catch (_err) {}
        }
      }
    } catch (_err) {}
  }

  function buildPopupNode() {
    const node = document.createElement('div');
    node.className = 'map-popup-card';

    const strong = document.createElement('strong');
    strong.textContent = 'Código Propio';
    node.appendChild(strong);

    const line1 = document.createElement('span');
    line1.textContent = 'Toda Salta Capital (Zona Sur, Centro y Zona Norte)';
    node.appendChild(line1);
    node.appendChild(document.createElement('br'));

    const line2 = document.createElement('span');
    line2.textContent = 'Proyectos remotos para toda Argentina';
    node.appendChild(line2);

    return node;
  }

  async function start() {
    if (started) return;
    started = true;

    try {
      await loadMapLibreAssets();
    } catch (_err) {
      renderFallback();
      return;
    }

    if (!window.maplibregl) {
      renderFallback();
      return;
    }

    let map;
    try {
      map = new window.maplibregl.Map({
        container: 'cp-map',
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center,
        zoom,
        attributionControl: true,
        cooperativeGestures: true,
      });
    } catch (_err) {
      renderFallback();
      return;
    }

    map.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.on('error', () => {
      if (!map.loaded()) renderFallback();
    });
    map.on('style.load', () => {
      applyPalette(map);
      try {
        const [lng, lat] = center;
        const radiusLat = 0.108;
        const radiusLng = 0.095;
        const pts = [];
        for (let i = 0; i <= 64; i += 1) {
          const a = (i / 64) * Math.PI * 2;
          pts.push([lng + Math.cos(a) * radiusLng, lat + Math.sin(a) * radiusLat]);
        }
        map.addSource('cp-zone', {
          type: 'geojson',
          data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } },
        });
        map.addLayer({
          id: 'cp-zone-fill',
          type: 'fill',
          source: 'cp-zone',
          paint: { 'fill-color': '#D41514', 'fill-opacity': 0.09 },
        });
        map.addLayer({
          id: 'cp-zone-line',
          type: 'line',
          source: 'cp-zone',
          paint: { 'line-color': '#D41514', 'line-width': 1.5, 'line-dasharray': [3, 3], 'line-opacity': 0.68 },
        });

        const hubs = [
          { name: 'Zona Sur — Limache / Santa Ana', coords: [-65.4320, -24.8490] },
          { name: 'Zona Sur — El Tribuno / Intersindical / San Remo', coords: [-65.4480, -24.8350] },
          { name: 'Zona Norte — Castañares / Ciudad del Milagro / Huaico', coords: [-65.4080, -24.7320] },
          { name: 'Centro', coords: [-65.4117, -24.7859] },
          { name: 'Tres Cerritos', coords: [-65.3940, -24.7730] },
          { name: 'Grand Bourg', coords: [-65.4440, -24.7720] },
          { name: 'San Lorenzo', coords: [-65.4920, -24.7320] },
          { name: 'Vaqueros', coords: [-65.4130, -24.6960] },
          { name: 'Cerrillos', coords: [-65.4850, -24.8960] },
        ];
        map.addSource('cp-zone-points', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: hubs.map((h) => ({
              type: 'Feature',
              properties: { name: h.name },
              geometry: { type: 'Point', coordinates: h.coords },
            })),
          },
        });
        map.addLayer({
          id: 'cp-zone-dots',
          type: 'circle',
          source: 'cp-zone-points',
          paint: {
            'circle-radius': 4.5,
            'circle-color': '#D41514',
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#080808',
          },
        });

        map.fitBounds(bounds, {
          padding: {
            top: 28,
            right: 28,
            bottom: 28,
            left: window.innerWidth > 768 ? 330 : 24,
          },
          duration: 0,
          maxZoom: 11.4,
        });
      } catch (_err) {}
    });

    const markerBtn = document.createElement('button');
    markerBtn.type = 'button';
    markerBtn.className = 'map-marker-btn';
    markerBtn.setAttribute('aria-label', 'Cobertura Código Propio en toda Salta Capital');

    const img = document.createElement('img');
    img.src = '/assets/map-marker.jpg';
    img.alt = 'Código Propio Salta Capital';
    img.width = 44;
    img.height = 44;
    markerBtn.appendChild(img);

    const popup = new window.maplibregl.Popup({ offset: 34, closeButton: false })
      .setDOMContent(buildPopupNode());

    new window.maplibregl.Marker({ element: markerBtn, anchor: 'center' })
      .setLngLat(center)
      .setPopup(popup)
      .addTo(map);
  }

  if (typeof window.IntersectionObserver === 'function') {
    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { rootMargin: '320px' }
    );
    observer.observe(container);
  } else if (document.readyState === 'complete') {
    start();
  } else {
    window.addEventListener('load', start, { once: true });
  }
})();
