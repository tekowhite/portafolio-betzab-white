const state = {
  settings: {},
  photos: [],
  naturalPhotos: [],
  nightPhotos: [],
  services: [],
  activeCategory: 'Todas',
  lightboxList: [],
  lightboxIndex: -1,
};

const NIGHT_CATEGORIES = new Set(['Danza y Escenario', 'Escena Nocturna', 'Eventos']);
const FRAME_TAGS = ['FRAME 01A · ISO 1600', 'FRAME 02A · 35MM', 'FRAME 03C · GALA', 'FRAME 04B · SODIO'];

const el = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeIgUrl(settings) {
  if (settings.instagram_url && /^https?:\/\//i.test(settings.instagram_url)) {
    return settings.instagram_url;
  }
  const handle = (settings.instagram_handle || 'photografy.bw').replace(/^@+/, '');
  return `https://www.instagram.com/${encodeURIComponent(handle)}/`;
}

function isNightPhoto(photo) {
  return NIGHT_CATEGORIES.has(photo.category);
}

function applySettings(settings) {
  state.settings = settings;
  const brand = settings.brand_name || 'Bett Fotografía';
  const handle = (settings.instagram_handle || 'photografy.bw').replace(/^@+/, '');
  const igUrl = normalizeIgUrl(settings);
  const status = settings.availability_status || 'esporadica';

  document.title = `${brand} · Calbuco & Valdivia`;

  const brandShort = brand.replace(/\s+Fotograf[íi]a$/i, '') || brand;
  el('brandName').textContent = brandShort;
  el('heroLocation').textContent = settings.location || 'Calbuco y Valdivia · Región de Los Lagos';
  if (settings.bio) el('heroBio').textContent = settings.bio;
  if (settings.availability_note) {
    el('heroAvailabilityNote').textContent = settings.availability_note;
    el('cardAvailabilityNote').textContent = settings.availability_note;
  }
  if (settings.availability_badge) {
    el('topStatusText').textContent = settings.availability_badge;
    el('cardStatusBadge').textContent = settings.availability_badge;
  }

  const dotClasses = ['status-dot'];
  const pillClasses = ['availability-pill'];
  if (status === 'disponible') {
    dotClasses.push('status-dot--disponible');
    pillClasses.push('availability-pill--disponible');
  } else if (status === 'pausada') {
    dotClasses.push('status-dot--pausada');
    pillClasses.push('availability-pill--pausada');
  }
  el('topStatusDot').className = dotClasses.join(' ');
  el('cardStatusDot').className = dotClasses.join(' ');
  el('availabilityPill').className = pillClasses.join(' ');

  el('headerIgLabel').textContent = `@${handle}`;
  el('igBannerHandle').textContent = `@${handle}`;
  el('contactIgHandle').textContent = `@${handle}`;
  el('heroIgBtn').textContent = `Seguir en Instagram @${handle}`;

  for (const id of ['headerIgBtn', 'heroIgBtn', 'igBannerBtn', 'contactIgCard', 'formIgFallback', 'footerIgLink']) {
    const anchor = el(id);
    if (anchor) anchor.href = igUrl;
  }

  const directLinks = el('directLinks');
  directLinks.querySelectorAll('[data-dynamic-link]').forEach((node) => node.remove());

  if (settings.contact_email) {
    const emailLink = document.createElement('a');
    emailLink.className = 'direct-link';
    emailLink.dataset.dynamicLink = 'email';
    emailLink.href = `mailto:${settings.contact_email}?subject=${encodeURIComponent('Consulta de disponibilidad fotográfica')}`;
    emailLink.innerHTML = `
      <div class="direct-link__meta">
        <span class="direct-link__label">Correo electrónico</span>
        <span class="direct-link__val">${escapeHtml(settings.contact_email)}</span>
      </div>
      <span aria-hidden="true">↗</span>
    `;
    directLinks.appendChild(emailLink);
  }

  if (settings.whatsapp_number) {
    const digits = settings.whatsapp_number.replace(/\D+/g, '');
    if (digits.length >= 8) {
      const waLink = document.createElement('a');
      waLink.className = 'direct-link';
      waLink.dataset.dynamicLink = 'whatsapp';
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.href = `https://wa.me/${digits}?text=${encodeURIComponent('Hola Bett, vi tu portafolio y quería consultar tu disponibilidad antes de contratar un servicio.')}`;
      waLink.innerHTML = `
        <div class="direct-link__meta">
          <span class="direct-link__label">WhatsApp</span>
          <span class="direct-link__val">${escapeHtml(settings.whatsapp_number)}</span>
        </div>
        <span aria-hidden="true">↗</span>
      `;
      directLinks.appendChild(waLink);
    }
  }

  el('footerCopy').textContent = `© ${new Date().getFullYear()} ${brand} · Calbuco & Valdivia, Chile`;
}

function renderFilterBar() {
  const categories = ['Todas', ...new Set(state.naturalPhotos.map((p) => p.category))];
  const bar = el('filterBar');
  bar.innerHTML = categories
    .map((cat) => {
      const count = cat === 'Todas'
        ? state.naturalPhotos.length
        : state.naturalPhotos.filter((p) => p.category === cat).length;
      const active = cat === state.activeCategory ? 'is-active' : '';
      return `<button class="filter-pill ${active}" type="button" data-category="${escapeHtml(cat)}">${escapeHtml(cat)} (${count})</button>`;
    })
    .join('');

  bar.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      renderFilterBar();
      renderNaturalGallery();
    });
  });
}

function renderNaturalGallery() {
  const list =
    state.activeCategory === 'Todas'
      ? state.naturalPhotos
      : state.naturalPhotos.filter((p) => p.category === state.activeCategory);

  const grid = el('naturalGalleryGrid');
  grid.innerHTML = list
    .map(
      (photo, idx) => `
      <figure class="photo-card">
        <button class="photo-card__btn" type="button" data-index="${idx}" aria-label="Ampliar ${escapeHtml(photo.title)}">
          <div class="photo-card__media">
            <img
              src="${escapeHtml(photo.thumb_path)}"
              alt="${escapeHtml(photo.title)} — ${escapeHtml(photo.caption)}"
              width="${Number(photo.width)}"
              height="${Number(photo.height)}"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption class="photo-card__meta">
            <h3 class="photo-card__title">${escapeHtml(photo.title)}</h3>
            <span class="photo-card__cat">${escapeHtml(photo.category)}</span>
          </figcaption>
        </button>
      </figure>
    `
    )
    .join('');

  grid.querySelectorAll('.photo-card__btn').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(list, Number(btn.dataset.index)));
  });
}

function renderNightGallery() {
  const grid = el('nightGalleryGrid');
  grid.innerHTML = state.nightPhotos
    .map(
      (photo, idx) => `
      <figure class="night-card">
        <button class="photo-card__btn" type="button" data-index="${idx}" aria-label="Ampliar ${escapeHtml(photo.title)}">
          <div class="night-card__media">
            <img
              src="${escapeHtml(photo.thumb_path)}"
              alt="${escapeHtml(photo.title)} — ${escapeHtml(photo.caption)}"
              width="${Number(photo.width)}"
              height="${Number(photo.height)}"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption class="night-card__meta">
            <h3 class="night-card__title">${escapeHtml(photo.title)}</h3>
            <span class="night-card__frame">${escapeHtml(FRAME_TAGS[idx % FRAME_TAGS.length])}</span>
          </figcaption>
        </button>
      </figure>
    `
    )
    .join('');

  grid.querySelectorAll('.photo-card__btn').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(state.nightPhotos, Number(btn.dataset.index)));
  });
}

function renderServices(services) {
  state.services = services;
  const grid = el('servicesGrid');
  const select = el('serviceType');

  grid.innerHTML = services
    .map(
      (srv, idx) => `
      <article class="service-card">
        <div>
          <div class="service-card__sub">Servicio 0${idx + 1} · ${escapeHtml(srv.subtitle)}</div>
          <h3 class="service-card__title">${escapeHtml(srv.title)}</h3>
          <p class="service-card__desc">${escapeHtml(srv.description)}</p>
          <p class="service-card__deliv">${escapeHtml(srv.deliverables)}</p>
        </div>
        <div>
          <div class="service-card__rule">${escapeHtml(srv.prior_contact_note)}</div>
          <button class="btn btn--outline btn--sm" type="button" data-select-service="${escapeHtml(srv.title)}">
            Consultar disponibilidad
          </button>
        </div>
      </article>
    `
    )
    .join('');

  if (services.length > 0) {
    select.innerHTML = services
      .map((s) => `<option value="${escapeHtml(s.title)}">${escapeHtml(s.title)}</option>`)
      .join('');
  }

  grid.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      select.value = btn.dataset.selectService;
      el('contacto').scrollIntoView({ behavior: 'smooth' });
      el('clientName').focus({ preventScroll: true });
    });
  });
}

function openLightbox(list, index) {
  if (!list || index < 0 || index >= list.length) return;
  state.lightboxList = list;
  state.lightboxIndex = index;
  const photo = list[index];
  el('lbImg').src = photo.full_path;
  el('lbImg').alt = `${photo.title} — ${photo.caption}`;
  el('lbTitle').textContent = photo.title;
  el('lbCaption').textContent = `${photo.category} · ${photo.caption}`;
  el('lightbox').classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  el('lightbox').classList.remove('is-open');
  document.body.style.overflow = '';
  state.lightboxIndex = -1;
}

function stepLightbox(delta) {
  if (state.lightboxList.length === 0) return;
  const next = (state.lightboxIndex + delta + state.lightboxList.length) % state.lightboxList.length;
  openLightbox(state.lightboxList, next);
}

function setupHeroFrames() {
  document.querySelectorAll('#heroFrames [data-photo-slug]').forEach((frame) => {
    frame.addEventListener('click', () => {
      const slug = frame.dataset.photoSlug;
      const idx = state.photos.findIndex((p) => p.slug === slug);
      if (idx >= 0) openLightbox(state.photos, idx);
    });
  });
}

function setupLightboxEvents() {
  el('lbClose').addEventListener('click', closeLightbox);
  el('lbPrev').addEventListener('click', () => stepLightbox(-1));
  el('lbNext').addEventListener('click', () => stepLightbox(1));
  el('lbConsultBtn').addEventListener('click', () => {
    const photo = state.lightboxList[state.lightboxIndex];
    if (photo) {
      el('message').value = `Hola Bett, me gustó la fotografía "${photo.title}" (${photo.category}) y quisiera consultar tu disponibilidad para un trabajo similar.`;
    }
    closeLightbox();
  });

  el('lightbox').addEventListener('click', (ev) => {
    if (ev.target === el('lightbox')) closeLightbox();
  });

  document.addEventListener('keydown', (ev) => {
    if (!el('lightbox').classList.contains('is-open')) return;
    if (ev.key === 'Escape') closeLightbox();
    if (ev.key === 'ArrowLeft') stepLightbox(-1);
    if (ev.key === 'ArrowRight') stepLightbox(1);
  });
}

function setupMobileNav() {
  const toggle = el('navToggle');
  const nav = el('mainNav');
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function setupLocationMaps() {
  const section = el('contacto');
  const btnValdivia = el('mapBtnValdivia');
  const btnCalbuco = el('mapBtnCalbuco');
  const statusValdivia = el('mapStatusValdivia');
  const statusCalbuco = el('mapStatusCalbuco');
  const readout = el('selectedCityReadout');
  const cityInput = el('locationCity');

  if (!section || !btnValdivia || !btnCalbuco) return;

  function selectCity(city) {
    const isValdivia = city === 'Valdivia';
    section.dataset.selectedCity = city;

    btnValdivia.classList.toggle('is-active', isValdivia);
    btnCalbuco.classList.toggle('is-active', !isValdivia);
    btnValdivia.setAttribute('aria-pressed', String(isValdivia));
    btnCalbuco.setAttribute('aria-pressed', String(!isValdivia));

    if (statusValdivia) {
      statusValdivia.textContent = isValdivia ? '✓ Valdivia seleccionada' : 'Elegir Valdivia';
    }
    if (statusCalbuco) {
      statusCalbuco.textContent = !isValdivia ? '✓ Calbuco seleccionado' : 'Elegir Calbuco';
    }
    if (readout) {
      readout.textContent = `Ubicación seleccionada: ${city}`;
    }
    if (cityInput) {
      cityInput.value = city;
      cityInput.placeholder = isValdivia
        ? 'Ej. Valdivia — Isla Teja, costanera o teatro'
        : 'Ej. Calbuco — Costanera, isla o recinto';
    }
  }

  btnValdivia.addEventListener('click', () => selectCity('Valdivia'));
  btnCalbuco.addEventListener('click', () => selectCity('Calbuco'));
  selectCity('Valdivia');
}

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/betzabewhite0@gmail.com';

async function relayEmailFromBrowser(payload, formattedDate, inquiryId) {
  try {
    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `Nueva consulta fotográfica (${payload.service_type}) — ${payload.client_name}`,
        _replyto: payload.client_contact,
        _template: 'table',
        _captcha: 'false',
        'Consulta N°': inquiryId ?? 'web',
        Nombre: payload.client_name,
        'Correo del cliente': payload.client_contact,
        Servicio: payload.service_type,
        'Ciudad / Locación': payload.location_city || 'No especificada',
        'Fecha y hora aproximada': formattedDate || payload.tentative_date || 'Por definir',
        Mensaje: payload.message,
      }),
    });
    const result = await res.json().catch(() => ({}));
    return result.success === true || result.success === 'true';
  } catch {
    return false;
  }
}

function setupContactForm() {
  const form = el('contactForm');
  const feedback = el('formFeedback');
  const submitBtn = el('submitBtn');

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    feedback.className = 'form-feedback';
    feedback.textContent = '';

    const payload = {
      website: form.website.value.trim(),
      client_name: form.client_name.value.trim(),
      preferred_channel: 'email',
      client_contact: form.client_contact.value.trim(),
      service_type: form.service_type.value,
      tentative_date: form.tentative_date.value.trim(),
      location_city: form.location_city.value.trim(),
      message: form.message.value.trim(),
      acknowledged_prior_contact: form.acknowledged_prior_contact.checked,
    };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.client_contact)) {
      feedback.className = 'form-feedback form-feedback--err is-visible';
      feedback.textContent = 'Por favor ingresa un correo electrónico válido para poder responderte.';
      return;
    }

    if (!payload.acknowledged_prior_contact) {
      feedback.className = 'form-feedback form-feedback--err is-visible';
      feedback.textContent =
        'Debes confirmar la casilla de contacto previo obligatorio antes de enviar tu consulta.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando consulta...';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo enviar la consulta.');
      }

      if (data.needs_client_relay) {
        await relayEmailFromBrowser(payload, data.formatted_date, data.id);
      }

      const igUrl = normalizeIgUrl(state.settings);
      feedback.className = 'form-feedback form-feedback--ok is-visible';
      feedback.innerHTML = `
        <strong>¡Consulta #${escapeHtml(data.id ?? '')} enviada!</strong>
        ${escapeHtml(data.message)}
        <div style="margin-top:0.65rem;display:flex;flex-wrap:wrap;gap:0.5rem;">
          <a class="btn btn--outline btn--sm" href="${escapeHtml(igUrl)}" target="_blank" rel="noopener noreferrer">
            Continuar en Instagram ↗
          </a>
        </div>
      `;
      form.reset();
    } catch (err) {
      const igUrl = normalizeIgUrl(state.settings);
      feedback.className = 'form-feedback form-feedback--err is-visible';
      feedback.innerHTML = `
        <strong>No se pudo guardar automáticamente:</strong> ${escapeHtml(err.message)}
        <div style="margin-top:0.45rem;">
          Puedes escribir directamente por
          <a href="${escapeHtml(igUrl)}" target="_blank" rel="noopener noreferrer"><strong>Instagram</strong></a>.
        </div>
      `;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar consulta previa';
    }
  });
}

async function init() {
  setupMobileNav();
  setupHeroFrames();
  setupLightboxEvents();
  setupLocationMaps();
  setupContactForm();

  let data = null;
  try {
    const res = await fetch('/api/portfolio');
    if (res.ok) {
      const json = await res.json();
      if (json && json.ok) data = json;
    }
  } catch {
    // Fallback estático abajo si aún no corre Pages Functions / D1
  }

  if (!data) {
    const fallbackRes = await fetch('/assets/data/portfolio-fallback.json');
    data = await fallbackRes.json();
  }

  applySettings(data.settings || {});
  state.photos = data.photos || [];
  state.naturalPhotos = state.photos.filter((p) => !isNightPhoto(p));
  state.nightPhotos = state.photos.filter((p) => isNightPhoto(p));

  renderFilterBar();
  renderNaturalGallery();
  renderNightGallery();
  renderServices(data.services || []);
}

init();
