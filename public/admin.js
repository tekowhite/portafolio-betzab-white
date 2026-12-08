const el = (id) => document.getElementById(id);

function getToken() {
  return sessionStorage.getItem('bechi_admin_token') || '';
}

function setToken(token) {
  if (token) {
    sessionStorage.setItem('bechi_admin_token', token);
  } else {
    sessionStorage.removeItem('bechi_admin_token');
  }
}

async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showFeedback(node, ok, text) {
  node.className = `form-feedback is-visible ${ok ? 'form-feedback--ok' : 'form-feedback--err'}`;
  node.textContent = text;
}

async function loadInquiries() {
  const status = el('statusFilter').value;
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  const data = await apiFetch(`/api/admin/inquiries${qs}`);
  const list = el('inquiriesList');

  if (!data.inquiries.length) {
    list.innerHTML = '<p style="color:var(--ink-muted);">No hay consultas en este filtro.</p>';
    return;
  }

  list.innerHTML = data.inquiries
    .map(
      (item) => `
      <article class="inquiry-item" data-id="${item.id}">
        <div class="inquiry-head">
          <strong>#${item.id} · ${escapeHtml(item.client_name)}</strong>
          <span style="font-size:0.8rem;color:var(--ink-muted);">${escapeHtml(item.created_at)}</span>
        </div>
        <div class="inquiry-meta">
          Canal: <strong>${escapeHtml(item.preferred_channel)}</strong> (${escapeHtml(item.client_contact)}) ·
          Servicio: <strong>${escapeHtml(item.service_type)}</strong>
          ${item.tentative_date ? ` · Fecha: ${escapeHtml(item.tentative_date)}` : ''}
          ${item.location_city ? ` · Ciudad: ${escapeHtml(item.location_city)}` : ''}
        </div>
        <p style="margin:0;">${escapeHtml(item.message)}</p>
        <div class="inquiry-controls">
          <select class="inq-status" style="padding:0.5rem;border-radius:8px;border:1px solid var(--border-strong);">
            <option value="nueva" ${item.status === 'nueva' ? 'selected' : ''}>Nueva</option>
            <option value="respondida" ${item.status === 'respondida' ? 'selected' : ''}>Respondida</option>
            <option value="confirmada" ${item.status === 'confirmada' ? 'selected' : ''}>Confirmada</option>
            <option value="declinada" ${item.status === 'declinada' ? 'selected' : ''}>Declinada</option>
          </select>
          <input
            class="inq-notes"
            type="text"
            value="${escapeHtml(item.admin_notes || '')}"
            placeholder="Notas privadas (ej. acordado sábado 16:00)"
            style="padding:0.5rem 0.7rem;border-radius:8px;border:1px solid var(--border-strong);"
          />
          <button class="btn btn--outline btn--sm inq-save" type="button">Guardar</button>
        </div>
      </article>
    `
    )
    .join('');

  list.querySelectorAll('.inq-save').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.inquiry-item');
      const id = Number(card.dataset.id);
      const nextStatus = card.querySelector('.inq-status').value;
      const adminNotes = card.querySelector('.inq-notes').value;
      btn.disabled = true;
      btn.textContent = 'Guardando...';
      try {
        await apiFetch('/api/admin/inquiries', {
          method: 'PATCH',
          body: JSON.stringify({ id, status: nextStatus, admin_notes: adminNotes }),
        });
        btn.textContent = 'Guardado ✓';
        setTimeout(() => {
          btn.textContent = 'Guardar';
          btn.disabled = false;
        }, 1200);
      } catch (err) {
        alert(err.message);
        btn.textContent = 'Guardar';
        btn.disabled = false;
      }
    });
  });
}

async function loadSettings() {
  const data = await apiFetch('/api/admin/settings');
  const s = data.settings || {};
  el('setBrand').value = s.brand_name || '';
  el('setLocation').value = s.location || '';
  el('setIgHandle').value = s.instagram_handle || '';
  el('setIgUrl').value = s.instagram_url || '';
  el('setEmail').value = s.contact_email || '';
  el('setWa').value = s.whatsapp_number || '';
  el('setStatus').value = s.availability_status || 'esporadica';
  el('setBadge').value = s.availability_badge || '';
  el('setAvailNote').value = s.availability_note || '';
  el('setBio').value = s.bio || '';
}

async function loadPhotos() {
  const data = await apiFetch('/api/admin/photos');
  const list = el('photosList');
  list.innerHTML = data.photos
    .map(
      (p) => `
      <div class="photo-admin-row" data-id="${p.id}">
        <img src="${escapeHtml(p.thumb_path)}" alt="${escapeHtml(p.title)}" />
        <div>
          <input class="ph-title" type="text" value="${escapeHtml(p.title)}" style="width:100%;padding:0.45rem 0.6rem;border:1px solid var(--border-strong);border-radius:6px;margin-bottom:0.35rem;" />
          <input class="ph-caption" type="text" value="${escapeHtml(p.caption)}" style="width:100%;padding:0.4rem 0.6rem;border:1px solid var(--border);border-radius:6px;font-size:0.84rem;" />
        </div>
        <select class="ph-cat" style="padding:0.45rem;border:1px solid var(--border-strong);border-radius:6px;">
          <option value="Aves y Fauna" ${p.category === 'Aves y Fauna' ? 'selected' : ''}>Aves y Fauna</option>
          <option value="Macro" ${p.category === 'Macro' ? 'selected' : ''}>Macro</option>
          <option value="Danza y Escenario" ${p.category === 'Danza y Escenario' ? 'selected' : ''}>Danza y Escenario</option>
        </select>
        <label style="font-size:0.84rem;display:flex;align-items:center;gap:0.35rem;">
          <input class="ph-visible" type="checkbox" ${p.visible ? 'checked' : ''} /> Visible
        </label>
        <button class="btn btn--outline btn--sm ph-save" type="button">Actualizar</button>
      </div>
    `
    )
    .join('');

  list.querySelectorAll('.ph-save').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const row = btn.closest('.photo-admin-row');
      const id = Number(row.dataset.id);
      const orig = data.photos.find((x) => x.id === id);
      btn.disabled = true;
      btn.textContent = '...';
      try {
        await apiFetch('/api/admin/photos', {
          method: 'PATCH',
          body: JSON.stringify({
            id,
            title: row.querySelector('.ph-title').value,
            caption: row.querySelector('.ph-caption').value,
            category: row.querySelector('.ph-cat').value,
            visible: row.querySelector('.ph-visible').checked,
            featured: Boolean(orig?.featured),
            sort_order: orig?.sort_order ?? 0,
          }),
        });
        btn.textContent = 'Listo ✓';
        setTimeout(() => {
          btn.textContent = 'Actualizar';
          btn.disabled = false;
        }, 1200);
      } catch (err) {
        alert(err.message);
        btn.textContent = 'Actualizar';
        btn.disabled = false;
      }
    });
  });
}

async function openDashboard() {
  await Promise.all([loadInquiries(), loadSettings(), loadPhotos()]);
  el('loginCard').classList.add('hidden');
  el('dashboard').classList.remove('hidden');
  el('logoutBtn').classList.remove('hidden');
}

el('loginForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const feedback = el('loginFeedback');
  setToken(el('tokenInput').value.trim());
  try {
    await openDashboard();
  } catch (err) {
    setToken('');
    showFeedback(feedback, false, err.message);
  }
});

el('logoutBtn').addEventListener('click', () => {
  setToken('');
  location.reload();
});

el('statusFilter').addEventListener('change', () => {
  loadInquiries().catch((err) => alert(err.message));
});

el('settingsForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const feedback = el('settingsFeedback');
  const form = ev.target;
  const payload = Object.fromEntries(new FormData(form).entries());
  try {
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    showFeedback(feedback, true, 'Ajustes actualizados correctamente en Cloudflare D1.');
  } catch (err) {
    showFeedback(feedback, false, err.message);
  }
});

document.querySelectorAll('[data-tab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    const targetId = tab.dataset.tab;
    for (const id of ['inquiriesPanel', 'settingsPanel', 'photosPanel']) {
      el(id).classList.toggle('hidden', id !== targetId);
    }
  });
});

if (getToken()) {
  openDashboard().catch(() => setToken(''));
}
