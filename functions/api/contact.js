import { cleanText, ensureDatabase, errorJson, json, readJsonBody } from '../_lib/http.js';

const DEFAULT_NOTIFY_EMAIL = 'betzabewhite0@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatTentativeDate(raw) {
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})$/);
  if (!m) return raw;
  return `${m[3]}/${m[2]}/${m[1]} · ${m[4]} hrs`;
}

async function forwardInquiryByEmail(env, request, inquiry) {
  const toEmail = cleanText(env.NOTIFY_EMAIL, 160) || DEFAULT_NOTIFY_EMAIL;
  const origin = request.headers.get('Origin') || new URL(request.url).origin;
  const subject = `Nueva consulta fotográfica (${inquiry.serviceType}) — ${inquiry.clientName}`;

  const textBody = [
    `Nueva consulta recibida desde el portafolio de Bechi Fotografía (#${inquiry.id ?? 'web'})`,
    '',
    `Nombre: ${inquiry.clientName}`,
    `Correo del cliente: ${inquiry.clientContact}`,
    `Servicio: ${inquiry.serviceType}`,
    `Ciudad / Locación: ${inquiry.locationCity || 'No especificada'}`,
    `Fecha y hora aproximada: ${inquiry.tentativeDate || 'Por definir'}`,
    '',
    'Mensaje:',
    inquiry.message,
    '',
    'Nota: El cliente confirmó que entiende que la disponibilidad es de acuerdo a contacto previo.',
  ].join('\n');

  // Opción 1: Resend API si el proyecto tiene RESEND_API_KEY configurada
  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.RESEND_FROM || 'Portafolio Bechi <onboarding@resend.dev>',
          to: [toEmail],
          reply_to: inquiry.clientContact,
          subject,
          text: textBody,
        }),
      });
      if (res.ok) return { forwarded: true, provider: 'resend' };
      console.error('Resend forward failed:', res.status, await res.text());
    } catch (err) {
      console.error('Resend forward error:', err);
    }
  }

  // Opción 2: FormSubmit (sin dominio propio ni API key; requiere 1 activación inicial en Gmail)
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: origin,
        Referer: `${origin}/`,
      },
      body: JSON.stringify({
        _subject: subject,
        _replyto: inquiry.clientContact,
        _template: 'table',
        _captcha: 'false',
        Nombre: inquiry.clientName,
        'Correo del cliente': inquiry.clientContact,
        Servicio: inquiry.serviceType,
        'Ciudad / Locación': inquiry.locationCity || 'No especificada',
        'Fecha y hora aproximada': inquiry.tentativeDate || 'Por definir',
        Mensaje: inquiry.message,
      }),
    });
    if (res.ok) return { forwarded: true, provider: 'formsubmit' };
    console.error('FormSubmit forward failed:', res.status, await res.text());
  } catch (err) {
    console.error('FormSubmit forward error:', err);
  }

  return { forwarded: false, provider: 'none' };
}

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
  const preferredChannel = 'email';
  const serviceType = cleanText(data.service_type, 120);
  const tentativeDate = formatTentativeDate(cleanText(data.tentative_date, 80));
  const locationCity = cleanText(data.location_city, 120);
  const message = cleanText(data.message, 2000);
  const acknowledged = data.acknowledged_prior_contact === true || data.acknowledged_prior_contact === 1;

  if (clientName.length < 2) {
    return errorJson('Por favor ingresa tu nombre.', 400);
  }
  if (!EMAIL_REGEX.test(clientContact)) {
    return errorJson('Por favor ingresa un correo electrónico válido.', 400);
  }
  if (serviceType.length < 2) {
    return errorJson('Por favor selecciona el tipo de servicio que te interesa.', 400);
  }
  if (message.length < 10) {
    return errorJson('Cuéntanos un poco más sobre tu idea o evento (mínimo 10 caracteres).', 400);
  }
  if (!acknowledged) {
    return errorJson(
      'Debes confirmar que entiendes que la disponibilidad es de acuerdo a contacto previo.',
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

    const inquiryId = result.meta?.last_row_id ?? null;

    const emailResult = await forwardInquiryByEmail(context.env, context.request, {
      id: inquiryId,
      clientName,
      clientContact,
      serviceType,
      tentativeDate,
      locationCity,
      message,
    });

    return json(
      {
        ok: true,
        id: inquiryId,
        email_forwarded: emailResult.forwarded,
        message:
          'Consulta enviada correctamente. Recuerda que esta solicitud no reserva fecha automáticamente; Bechi revisará su disponibilidad y te responderá a tu correo pronto.',
      },
      201
    );
  } catch (err) {
    console.error('Error saving contact inquiry to D1:', err);
    return errorJson('No se pudo guardar la consulta.', 500);
  }
}
