/**
 * Mapa personalizado gratuito para Salta Capital usando MapLibre GL JS + OpenFreeMap
 * recoloreado en la paleta Obsidian Black / Chrome Silver / Laser Crimson de Código Propio.
 */
(function initCpMap() {
  const container = document.getElementById('cp-map');
  if (!container) return;

  const cfg = window.CP_CONFIG || {};
  const center = Array.isArray(cfg.mapCenter) ? cfg.mapCenter : [-65.4117, -24.7859];
  const zoom = typeof cfg.mapZoom === 'number' ? cfg.mapZoom : 12.1;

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
            map.setPaintProperty(layer.id, 'text-color', '#CDCBCA');
            map.setPaintProperty(layer.id, 'text-halo-color', '#080808');
            map.setPaintProperty(layer.id, 'text-halo-width', 1.2);
          } catch (_err) {}
        }
      }
    } catch (_err) {}
  }

  function start() {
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
        const pts = [];
        for (let i = 0; i <= 48; i += 1) {
          const a = (i / 48) * Math.PI * 2;
          pts.push([lng + Math.cos(a) * 0.052, lat + Math.sin(a) * 0.044]);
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
          paint: { 'line-color': '#D41514', 'line-width': 1.5, 'line-dasharray': [3, 3], 'line-opacity': 0.65 },
        });
      } catch (_err) {}
    });

    const markerBtn = document.createElement('button');
    markerBtn.type = 'button';
    markerBtn.className = 'map-marker-btn';
    markerBtn.setAttribute('aria-label', 'Base de Código Propio en Salta Capital');

    const img = document.createElement('img');
    img.src = '/assets/map-marker.jpg';
    img.alt = 'Código Propio Salta Capital';
    markerBtn.appendChild(img);

    const popup = new window.maplibregl.Popup({ offset: 34, closeButton: false }).setHTML(
      '<div style="color:#080808;font-family:Archivo,sans-serif;font-size:13px;line-height:1.4;padding:2px 4px;">' +
      '<strong>Código Propio</strong><br>Base en Salta Capital<br>Proyectos remotos para toda Argentina' +
      '</div>'
    );

    new window.maplibregl.Marker({ element: markerBtn, anchor: 'center' })
      .setLngLat(center)
      .setPopup(popup)
      .addTo(map);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
