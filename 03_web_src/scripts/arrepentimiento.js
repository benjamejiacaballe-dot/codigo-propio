/**
 * Formulario público de Botón de Arrepentimiento (Ley 24.240 Art. 34, Res. 424/2020 y Disp. 3/2026).
 * Sin login obligatorio. 4 estados de interfaz: listo, enviando, error y comprobante AR-CP-...
 */
(() => {
  'use strict';

  const CONSENT_KEY = 'codigopropio_consent_v2';

  function canTrack() {
    if (navigator.globalPrivacyControl === true) return false;
    try {
      const parsed = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
      return Boolean(parsed && parsed.analytics === true);
    } catch (_err) {
      return false;
    }
  }

  function trackSubmit(codePrefix) {
    if (!canTrack()) return;
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'arrepentimiento_submit', detail: codePrefix }),
      keepalive: true,
    }).catch(() => {});
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderStatus(host, kind, contentBuilder) {
    if (!host) return;
    host.hidden = false;
    host.className = `arrep-status${kind === 'error' ? ' is-error' : (kind === 'success' ? ' is-success' : '')}`;
    host.replaceChildren();
    contentBuilder(host);
  }

  function init() {
    const form = document.getElementById('arrep-form');
    const submitBtn = document.getElementById('arrep-submit');
    const statusBox = document.getElementById('arrep-status');
    if (!form || !submitBtn || !statusBox) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = String(document.getElementById('arrep-name')?.value || '').trim();
      const contact = String(document.getElementById('arrep-contact')?.value || '').trim();
      const orderRef = String(document.getElementById('arrep-order')?.value || '').trim();
      const serviceDate = String(document.getElementById('arrep-date')?.value || '').trim();
      const reason = String(document.getElementById('arrep-reason')?.value || '').trim();
      const companyWebsite = String(document.getElementById('arrep-hp')?.value || '');

      if (fullName.length < 2 || contact.length < 5 || orderRef.length < 2) {
        renderStatus(statusBox, 'error', (box) => {
          box.appendChild(el('strong', '', 'Revisá los campos obligatorios'));
          box.appendChild(el('p', '', 'Completá tu nombre completo (mín. 2 caracteres), tu correo o WhatsApp (mín. 5 caracteres) y el número o referencia de la contratación.'));
        });
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Registrando solicitud...';
      renderStatus(statusBox, 'pending', (box) => {
        box.appendChild(el('strong', '', 'Enviando tu solicitud'));
        box.appendChild(el('p', '', 'Estamos generando tu código de trámite oficial. No cierres esta ventana.'));
      });

      try {
        const resp = await fetch('/api/arrepentimiento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName,
            contact,
            orderRef,
            serviceDate,
            reason,
            company_website: companyWebsite,
          }),
        });

        let data = null;
        try {
          data = await resp.json();
        } catch (_parseErr) {
          data = null;
        }

        if (!resp.ok || !data || !data.tramiteCode) {
          renderStatus(statusBox, 'error', (box) => {
            box.appendChild(el('strong', '', 'No pudimos registrar la solicitud'));
            box.appendChild(el('p', '', data?.error || 'Ocurrió un error al procesar tu trámite. Intentá nuevamente en unos minutos.'));
          });
          return;
        }

        const formattedDate = new Intl.DateTimeFormat('es-AR', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(new Date(data.receivedAt));

        renderStatus(statusBox, 'success', (box) => {
          box.appendChild(el('strong', '', 'Solicitud de arrepentimiento registrada'));
          box.appendChild(el('p', 'arrep-code', data.tramiteCode));
          box.appendChild(el('p', '', data.message));
          const dl = el('dl', 'wa-receipt-dl');
          [
            ['Fecha y hora', formattedDate],
            ['Plazo respuesta', `Hasta ${data.responseDeadlineHours} h hábiles`],
            ['Base legal', data.legalBasis],
          ].forEach(([k, v]) => {
            dl.appendChild(el('dt', '', k));
            dl.appendChild(el('dd', 'mono', v));
          });
          box.appendChild(dl);
        });

        trackSubmit(String(data.tramiteCode).slice(0, 14));
        form.reset();
      } catch (_err) {
        renderStatus(statusBox, 'error', (box) => {
          box.appendChild(el('strong', '', 'Sin conexión con el servidor'));
          box.appendChild(el('p', '', 'No pudimos conectarnos para emitir tu código de trámite. Revisá tu conexión e intentá nuevamente.'));
        });
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar solicitud de arrepentimiento';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
