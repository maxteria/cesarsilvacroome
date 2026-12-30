import type { D1Database, Fetcher, RateLimit, SendEmail } from '@cloudflare/workers-types';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  LIMITE: RateLimit;
  CORREO: SendEmail;
  TURNSTILE_SITE_KEY: string;
  TURNSTILE_SECRET?: string;
}

/** Un error que se le puede mostrar a la persona. */
export class ErrorPublico extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const json = (datos: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(datos, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  });

export type Cuerpo = Record<string, unknown>;

export async function leerCuerpo(request: Request): Promise<Cuerpo> {
  // Exigir JSON y mismo origen impide que otra página envíe acciones con la sesión del panel.
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
    throw new ErrorPublico(415, 'Formato no válido.');
  }
  const crudo = await request.text();
  if (crudo.length > 20_000) throw new ErrorPublico(413, 'El mensaje es demasiado largo.');
  try {
    const datos: unknown = JSON.parse(crudo);
    if (datos && typeof datos === 'object' && !Array.isArray(datos)) return datos as Cuerpo;
  } catch {}
  throw new ErrorPublico(400, 'Formato no válido.');
}

export function exigirMismoOrigen(request: Request) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) throw new ErrorPublico(403, 'Origen no permitido.');
}

/** La IP solo cuenta los envíos por minuto: no se guarda ni queda junto al mensaje. */
export async function limitar(request: Request, env: Env, accion: string) {
  const { success } = await env.LIMITE.limit({ key: `${accion}:${request.headers.get('CF-Connecting-IP') ?? 'local'}` });
  if (!success) throw new ErrorPublico(429, 'Hubo muchos envíos juntos. Esperá un minuto y probá de nuevo.');
}

export async function verificarTurnstile(token: unknown, env: Env) {
  if (!env.TURNSTILE_SECRET) throw new ErrorPublico(503, 'El formulario todavía no está habilitado.');
  if (typeof token === 'string' && token) {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }),
    });
    if (((await r.json()) as { success?: boolean }).success) return;
  }
  throw new ErrorPublico(400, 'No pudimos verificar el envío. Probá de nuevo.');
}

export const enviarCorreo = (env: Env, to: string, subject: string, text: string) =>
  env.CORREO.send({ to, from: { email: 'panel@cesarsilvacroome.ar', name: 'Te escuchamos' }, subject, text });
