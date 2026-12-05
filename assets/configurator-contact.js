(() => {
  const draftKey = 'artbar_contact_draft';
  const configurator = document.getElementById('configurator-iframe');

  if (configurator) {
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin ||
          event.source !== configurator.contentWindow ||
          event.data?.type !== 'ARTBAR_QUOTE_SUBMITTED') return;

      const { client, spec } = event.data.payload || {};
      if (!client || !spec) return;

      const draft = {
        name: client.name,
        company: client.company,
        email: client.email,
        phone: client.phone,
        eventLocation: [client.date, client.location].filter(Boolean).join(', '),
        eventType: [client.eventType, client.guests && `${client.guests} gości`].filter(Boolean).join(', '),
        notes: `[Układ 3D: długość ${spec.totalFrontMeters || '0'} m, moduły: ${spec.modulesCount || '0'}]\n${client.notes || ''}`
      };

      try {
        sessionStorage.setItem(draftKey, JSON.stringify(draft));
      } catch {
        // The configurator can still prepare the enquiry email when storage is disabled.
      }
    });
    return;
  }

  const form = document.getElementById('contact-form');
  if (!form) return;

  function restoreDraft() {
    if (location.hash !== '#kontakt' && !/kontakt\.html$/.test(location.pathname)) return;

    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey));
      if (!draft) return;

      for (const [name, value] of Object.entries(draft)) {
        const field = form.elements.namedItem(name);
        if (field && !field.value && typeof value === 'string') field.value = value;
      }
      sessionStorage.removeItem(draftKey);
    } catch {
      // The form remains available when storage is disabled.
    }
  }

  restoreDraft();
  window.addEventListener('hashchange', restoreDraft);
  window.addEventListener('pageshow', restoreDraft);

  const ready = document.getElementById('contact-draft-ready');
  const email = document.getElementById('contact-draft-link');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const fields = {
      name: 'Imię i nazwisko',
      company: 'Firma lub organizator',
      email: 'E-mail',
      phone: 'Telefon',
      eventLocation: 'Data i miejsce wydarzenia',
      eventType: 'Rodzaj wydarzenia i liczba gości',
      notes: 'Wiadomość'
    };
    const body = Object.entries(fields)
      .map(([name, label]) => [label, String(data.get(name) || '').trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`)
      .join('\r\n\r\n');

    email.href = `mailto:eventy@artbar.com.pl?subject=${encodeURIComponent('Zapytanie o wydarzenie')}&body=${encodeURIComponent(body)}`;
    ready.hidden = false;
    email.focus();
  });
  form.addEventListener('input', () => {
    ready.hidden = true;
    email.removeAttribute('href');
  });
  form.querySelector('button[type="submit"]').disabled = false;
})();
