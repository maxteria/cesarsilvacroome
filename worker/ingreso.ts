import { enviarCorreo, ErrorPublico, exigirMismoOrigen, json, leerCuerpo, limitar, verificarTurnstile, type Env } from './comun';

const MINUTO = 60_000;
const VIDA_CODIGO = 10 * MINUTO;
const VIDA_SESION = 14 * 24 * 60 * MINUTO;
const MAX_INTENTOS = 5;
const MAX_CODIGOS_POR_HORA = 6;

const COOKIE_NAVEGADOR = '__Host-navegador';
const COOKIE_SESION = '__Host-sesion';

const cookie = (nombre: string, valor: string, vida: number) =>
  `${nombre}=${valor}; Path=/; Max-Age=${vida / 1000}; HttpOnly; Secure; SameSite=Lax`;

/** Solo se aceptan valores con la forma exacta que generamos nosotros. */
const leerCookie = (request: Request, nombre: string) =>
  request.headers.get('Cookie')?.match(new RegExp(`(?:^|;\\s*)${nombre}=([0-9a-f]{64})(?:;|$)`))?.[1];

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const aleatorio = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const hash = async (s: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));

/** Ocho dígitos sin sesgo: se descarta lo que no entra en un múltiplo exacto de 10^8. */
function codigoNuevo() {
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n);
  while (n[0] >= 4_200_000_000);
  return String(n[0] % 100_000_000).padStart(8, '0');
}

export async function tieneSesion(request: Request, env: Env): Promise<boolean> {
  const token = leerCookie(request, COOKIE_SESION);
  if (!token) return false;
  // El cruce con accesos hace que quitar un email cierre también sus sesiones.
  return !!(await env.DB.prepare(
    'SELECT 1 FROM sesiones JOIN accesos USING (email) WHERE token = ? AND vence_en > ?',
  )
    .bind(await hash(token), Date.now())
    .first());
}

async function pedirCodigo(request: Request, env: Env, despues: (p: Promise<unknown>) => void) {
  await limitar(request, env, 'codigo');
  const c = await leerCuerpo(request);
  const email = typeof c.email === 'string' ? c.email.trim().toLowerCase() : '';
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}$/.test(email)) throw new ErrorPublico(400, 'Revisá el email.');
  await verificarTurnstile(c.turnstile, env);

  const navegador = leerCookie(request, COOKIE_NAVEGADOR) ?? aleatorio();
  const codigo = codigoNuevo();
  const ahora = Date.now();
  // Una sola sentencia: que el email esté autorizado y los topes se comprueban al insertar.
  const { meta } = await env.DB.prepare(
    `INSERT INTO codigos (email, navegador, codigo, creado_en)
     SELECT email, ?1, ?2, ?3 FROM accesos WHERE email = ?4
       AND NOT EXISTS (SELECT 1 FROM codigos WHERE email = ?4 AND creado_en > ?3 - ${MINUTO})
       AND (SELECT COUNT(*) FROM codigos WHERE email = ?4 AND creado_en > ?3 - ${60 * MINUTO}) < ${MAX_CODIGOS_POR_HORA}`,
  )
    .bind(await hash(navegador), await hash(navegador + codigo), ahora, email)
    .run();

  if (meta.changes) {
    // Se envía después de responder: el tiempo de respuesta no revela si el email está autorizado.
    despues(
      enviarCorreo(
        env,
        email,
        `${codigo} es tu código para entrar al panel`,
        `Tu código para entrar al panel de Te escuchamos es:\n\n${codigo}\n\nVence en 10 minutos y sirve solo en el dispositivo donde lo pediste. No se lo pases a nadie.\n\nSi no lo pediste, ignorá este mensaje.`,
      ).catch((e) => console.error('No se pudo enviar el código', e?.code ?? e?.message)),
    );
  }
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(COOKIE_NAVEGADOR, navegador, VIDA_CODIGO) });
}

async function entrar(request: Request, env: Env) {
  await limitar(request, env, 'entrar');
  const c = await leerCuerpo(request);
  const codigo = typeof c.codigo === 'string' ? c.codigo.replace(/\D/g, '') : '';
  const navegador = leerCookie(request, COOKIE_NAVEGADOR);
  const fallo = new ErrorPublico(400, 'El código no es correcto o ya venció. Revisalo o pedí uno nuevo.');
  if (!navegador || codigo.length !== 8) throw fallo;

  // El intento se descuenta antes de comparar, para que varios pedidos a la vez no esquiven el tope.
  const fila = await env.DB.prepare(
    `UPDATE codigos SET intentos = intentos + 1
     WHERE id = (SELECT MAX(id) FROM codigos WHERE navegador = ?1) AND intentos < ${MAX_INTENTOS} AND creado_en > ?2
     RETURNING id, email, codigo`,
  )
    .bind(await hash(navegador), Date.now() - VIDA_CODIGO)
    .first<{ id: number; email: string; codigo: string }>();
  if (!fila || fila.codigo !== (await hash(navegador + codigo))) throw fallo;

  // Inutilizar el código decide quién entra: si dos pedidos lo usan a la vez, pasa uno solo.
  const { meta } = await env.DB.prepare(`UPDATE codigos SET codigo = '', intentos = ${MAX_INTENTOS} WHERE id = ? AND codigo <> ''`)
    .bind(fila.id)
    .run();
  if (!meta.changes) throw fallo;

  const token = aleatorio();
  await env.DB.prepare('INSERT INTO sesiones (token, email, vence_en) VALUES (?, ?, ?)')
    .bind(await hash(token), fila.email, Date.now() + VIDA_SESION)
    .run();
  const r = json({ ok: true }, 200, { 'Set-Cookie': cookie(COOKIE_SESION, token, VIDA_SESION) });
  r.headers.append('Set-Cookie', cookie(COOKIE_NAVEGADOR, '', 0));
  return r;
}

async function salir(request: Request, env: Env) {
  const token = leerCookie(request, COOKIE_SESION);
  if (token) await env.DB.prepare('DELETE FROM sesiones WHERE token = ?').bind(await hash(token)).run();
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(COOKIE_SESION, '', 0) });
}

export async function ingreso(request: Request, env: Env, accion: string, despues: (p: Promise<unknown>) => void) {
  exigirMismoOrigen(request);
  if (accion === 'codigo') return pedirCodigo(request, env, despues);
  if (accion === 'entrar') return entrar(request, env);
  if (accion === 'salir') return salir(request, env);
  throw new ErrorPublico(404, 'No encontrado.');
}

export const limpiarVencidos = (env: Env) =>
  env.DB.batch([
    env.DB.prepare('DELETE FROM codigos WHERE creado_en < ?').bind(Date.now() - 24 * 60 * MINUTO),
    env.DB.prepare('DELETE FROM sesiones WHERE vence_en < ?').bind(Date.now()),
  ]);
