import { cleanText, errorJson, json, readJsonBody, requireAdmin } from '../../_lib/http.js';

const EDITABLE_KEYS = new Set([
  'brand_name',
  'tagline',
  'bio',
  'location',
  'instagram_handle',
  'instagram_url',
  'contact_email',
  'whatsapp_number',
  'availability_status',
  'availability_badge',
  'availability_note',
]);

const ALLOWED_AVAILABILITY = new Set(['esporadica', 'disponible', 'pausada']);

export async function onRequestGet(context) {
  const authError = requireAdmin(context);
  if (authError) return authError;

  try {
    const res = await context.env.DB.prepare('SELECT key, value FROM site_settings').all();
    const settings = {};
    for (const row of res.results || []) {
      settings[row.key] = row.value;
    }
    return json({ ok: true, settings });
  } catch (err) {
    console.error('Error loading admin settings:', err);
    return errorJson('No se pudieron cargar los ajustes.', 500);
  }
}

export async function onRequestPut(context) {
  const authError = requireAdmin(context);
  if (authError) return authError;

  const { data, error } = await readJsonBody(context.request);
  if (error) return error;

  const statements = [];
  for (const [key, rawVal] of Object.entries(data)) {
    if (!EDITABLE_KEYS.has(key)) continue;
    let value = cleanText(rawVal, 600);
    if (key === 'availability_status' && !ALLOWED_AVAILABILITY.has(value)) {
      return errorJson('Estado de disponibilidad inválido.', 400);
    }
    if (key === 'instagram_handle') {
      value = value.replace(/^@+/, '');
    }
    statements.push(
      context.env.DB.prepare(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES (?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
      ).bind(key, value)
    );
  }

  if (statements.length === 0) {
    return errorJson('No se enviaron campos válidos para actualizar.', 400);
  }

  try {
    await context.env.DB.batch(statements);
    return json({ ok: true });
  } catch (err) {
    console.error('Error saving admin settings:', err);
    return errorJson('No se pudieron guardar los ajustes en D1.', 500);
  }
}
