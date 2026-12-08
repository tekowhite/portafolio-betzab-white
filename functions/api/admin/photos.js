import { cleanText, errorJson, json, readJsonBody, requireAdmin } from '../../_lib/http.js';

export async function onRequestGet(context) {
  const authError = requireAdmin(context);
  if (authError) return authError;

  try {
    const res = await context.env.DB.prepare(
      `SELECT id, slug, title, category, caption, thumb_path, full_path,
              width, height, featured, sort_order, visible
       FROM photos
       ORDER BY sort_order ASC, id ASC`
    ).all();
    return json({ ok: true, photos: res.results || [] });
  } catch (err) {
    console.error('Error loading admin photos:', err);
    return errorJson('No se pudieron cargar las fotografías.', 500);
  }
}

export async function onRequestPatch(context) {
  const authError = requireAdmin(context);
  if (authError) return authError;

  const { data, error } = await readJsonBody(context.request);
  if (error) return error;

  const id = Number(data.id);
  if (!Number.isInteger(id) || id <= 0) {
    return errorJson('ID de fotografía inválido.', 400);
  }

  const title = cleanText(data.title, 120);
  const category = cleanText(data.category, 80);
  const caption = cleanText(data.caption, 400);
  const featured = data.featured ? 1 : 0;
  const visible = data.visible ? 1 : 0;
  const sortOrder = Number.isFinite(Number(data.sort_order)) ? Number(data.sort_order) : 0;

  if (title.length < 2 || category.length < 2) {
    return errorJson('Título y categoría son obligatorios.', 400);
  }

  try {
    const result = await context.env.DB.prepare(
      `UPDATE photos
       SET title = ?, category = ?, caption = ?, featured = ?, visible = ?, sort_order = ?
       WHERE id = ?`
    )
      .bind(title, category, caption, featured, visible, sortOrder, id)
      .run();

    if (!result.meta || result.meta.changes === 0) {
      return errorJson('Fotografía no encontrada.', 404);
    }
    return json({ ok: true });
  } catch (err) {
    console.error('Error updating photo:', err);
    return errorJson('No se pudo actualizar la fotografía.', 500);
  }
}
