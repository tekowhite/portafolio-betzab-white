/**
 * Utilidades compartidas para las Cloudflare Pages Functions.
 */

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function errorJson(message, status = 400) {
  return json({ ok: false, error: message }, status);
}

export async function readJsonBody(request) {
  try {
    const data = await request.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { error: errorJson('El cuerpo de la solicitud debe ser un objeto JSON válido.', 400) };
    }
    return { data };
  } catch {
    return { error: errorJson('JSON inválido en el cuerpo de la solicitud.', 400) };
  }
}

export function ensureDatabase(env) {
  if (!env || !env.DB) {
    return errorJson(
      'La base de datos Cloudflare D1 (binding "DB") no está configurada en este entorno.',
      503
    );
  }
  return null;
}

function constantTimeEqual(a, b) {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(String(a));
  const bufB = encoder.encode(String(b));
  if (bufA.length !== bufB.length) return false;
  let diff = 0;
  for (let i = 0; i < bufA.length; i += 1) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

export function requireAdmin(context) {
  const dbError = ensureDatabase(context.env);
  if (dbError) return dbError;

  const expected = context.env?.ADMIN_TOKEN;
  if (!expected || String(expected).trim().length < 6) {
    return errorJson(
      'ADMIN_TOKEN no está configurado en Cloudflare Pages. Configúralo con "wrangler pages secret put ADMIN_TOKEN".',
      503
    );
  }

  const authHeader = context.request.headers.get('Authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !constantTimeEqual(match[1].trim(), String(expected).trim())) {
    return errorJson('No autorizado. Token de administración inválido o ausente.', 401);
  }

  return null;
}

export function cleanText(value, maxLen = 500) {
  return String(value ?? '')
    .trim()
    .slice(0, maxLen);
}
