import { ensureDatabase, errorJson, json } from '../_lib/http.js';

export async function onRequestGet(context) {
  const dbError = ensureDatabase(context.env);
  if (dbError) return dbError;

  try {
    const db = context.env.DB;
    const [settingsRes, photosRes, servicesRes] = await db.batch([
      db.prepare('SELECT key, value FROM site_settings'),
      db.prepare(
        `SELECT id, slug, title, category, caption, thumb_path, full_path, width, height, featured, sort_order
         FROM photos
         WHERE visible = 1
         ORDER BY sort_order ASC, id ASC`
      ),
      db.prepare(
        `SELECT id, slug, title, subtitle, description, deliverables, prior_contact_note, sort_order
         FROM services
         WHERE visible = 1
         ORDER BY sort_order ASC, id ASC`
      ),
    ]);

    const settings = {};
    for (const row of settingsRes.results || []) {
      settings[row.key] = row.value;
    }

    return json(
      {
        ok: true,
        source: 'cloudflare-d1',
        settings,
        photos: photosRes.results || [],
        services: servicesRes.results || [],
      },
      200,
      { 'Cache-Control': 'public, max-age=60, s-maxage=120' }
    );
  } catch (err) {
    console.error('Error reading portfolio from D1:', err);
    return errorJson('No se pudo cargar el portafolio desde D1.', 500);
  }
}
