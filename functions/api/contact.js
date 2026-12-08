import { cleanText, ensureDatabase, errorJson, json, readJsonBody } from '../_lib/http.js';

const ALLOWED_CHANNELS = new Set(['instagram', 'email', 'whatsapp']);

export async function onRequestPost(context) {
  const dbError = ensureDatabase(context.env);
  if (dbError) return dbError;

  const { data, error } = await readJsonBody(context.request);
  if (error) return error;

  // Honeypot simple anti-spam
  if (cleanText(data.website, 100) !== '') {
    return json({ ok: true, id: 0, message: 'Consulta recibida.' }, 201);
  }

  const clientName = cleanText(data.client_name, 120);
  const clientContact = cleanText(data.client_contact, 160);
  const preferredChannel = cleanText(data.preferred_channel, 32).toLowerCase() || 'instagram';
  const serviceType = cleanText(data.service_type, 120);
  const tentativeDate = cleanText(data.tentative_date, 80);
  const locationCity = cleanText(data.location_city, 120);
  const message = cleanText(data.message, 2000);
  const acknowledged = data.acknowledged_prior_contact === true || data.acknowledged_prior_contact === 1;

  if (clientName.length < 2) {
    return errorJson('Por favor ingresa tu nombre.', 400);
  }
  if (clientContact.length < 3) {
    return errorJson('Por favor indica un medio de contacto válido (Instagram, correo o teléfono).', 400);
  }
  if (!ALLOWED_CHANNELS.has(preferredChannel)) {
    return errorJson('Canal de respuesta no válido.', 400);
  }
  if (serviceType.length < 2) {
    return errorJson('Por favor selecciona el tipo de servicio que te interesa.', 400);
  }
  if (message.length < 10) {
    return errorJson('Cuéntanos un poco más sobre tu idea o evento (mínimo 10 caracteres).', 400);
  }
  if (!acknowledged) {
    return errorJson(
      'Debes confirmar que entiendes la obligación de contacto previo antes de contratar cualquier servicio.',
      400
    );
  }

  try {
    const result = await context.env.DB.prepare(
      `INSERT INTO contact_inquiries (
        client_name,
        client_contact,
        preferred_channel,
        service_type,
        tentative_date,
        location_city,
        message,
        acknowledged_prior_contact
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
    )
      .bind(
        clientName,
        clientContact,
        preferredChannel,
        serviceType,
        tentativeDate,
        locationCity,
        message
      )
      .run();

    return json(
      {
        ok: true,
        id: result.meta?.last_row_id ?? null,
        message:
          'Consulta guardada. Recuerda que esta solicitud no reserva fecha automáticamente; Bechi revisará su disponibilidad y te responderá pronto.',
      },
      201
    );
  } catch (err) {
    console.error('Error saving contact inquiry to D1:', err);
    return errorJson('No se pudo guardar la consulta en la base de datos.', 500);
  }
}
