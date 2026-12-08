import { cleanText, errorJson, json, readJsonBody, requireAdmin } from '../../_lib/http.js';

const ALLOWED_STATUSES = new Set(['nueva', 'respondida', 'confirmada', 'declinada']);

export async function onRequestGet(context) {
  const authError = requireAdmin(context);
  if (authError) return authError;

  const url = new URL(context.request.url);
  const statusFilter = cleanText(url.searchParams.get('status'), 32);

  try {
    let stmt;
    if (statusFilter && ALLOWED_STATUSES.has(statusFilter)) {
      stmt = context.env.DB.prepare(
        `SELECT id, client_name, client_contact, preferred_channel, service_type,
                tentative_date, location_city, message, acknowledged_prior_contact,
                status, admin_notes, created_at
         FROM contact_inquiries
         WHERE status = ?
         ORDER BY created_at DESC, id DESC`
      ).bind(statusFilter);
    } else {
      stmt = context.env.DB.prepare(
        `SELECT id, client_name, client_contact, preferred_channel, service_type,
                tentative_date, location_city, message, acknowledged_prior_contact,
                status, admin_notes, created_at
         FROM contact_inquiries
         ORDER BY created_at DESC, id DESC`
      );
    }

    const res = await stmt.all();
    return json({ ok: true, inquiries: res.results || [] });
  } catch (err) {
    console.error('Error listing inquiries:', err);
    return errorJson('No se pudieron obtener las consultas.', 500);
  }
}

export async function onRequestPatch(context) {
  const authError = requireAdmin(context);
  if (authError) return authError;

  const { data, error } = await readJsonBody(context.request);
  if (error) return error;

  const id = Number(data.id);
  const status = cleanText(data.status, 32);
  const adminNotes = cleanText(data.admin_notes, 1000);

  if (!Number.isInteger(id) || id <= 0) {
    return errorJson('ID de consulta inválido.', 400);
  }
  if (!ALLOWED_STATUSES.has(status)) {
    return errorJson('Estado de consulta inválido.', 400);
  }

  try {
    const result = await context.env.DB.prepare(
      `UPDATE contact_inquiries
       SET status = ?, admin_notes = ?
       WHERE id = ?`
    )
      .bind(status, adminNotes, id)
      .run();

    if (!result.meta || result.meta.changes === 0) {
      return errorJson('Consulta no encontrada.', 404);
    }

    return json({ ok: true });
  } catch (err) {
    console.error('Error updating inquiry:', err);
    return errorJson('No se pudo actualizar la consulta.', 500);
  }
}
