import type { ExecutionContext } from '@cloudflare/workers-types';
import { MAX, TEMAS, TIPOS, type Estado, type Mensaje } from '../src/data/escucha';
import { avisarNuevos } from './avisos';
import { ErrorPublico, exigirMismoOrigen, json, leerCuerpo, limitar, verificarTurnstile, type Cuerpo, type Env } from './comun';
import { ingreso, limpiarVencidos, tieneSesion } from './ingreso';

const ESTADOS: Estado[] = ['nuevo', 'leido', 'respondido', 'archivado'];

function texto(valor: unknown, max: number, nombre: string): string {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (limpio.length > max) throw new ErrorPublico(400, `${nombre}: el máximo es ${max} caracteres.`);
  return limpio;
}

const temaValido = (valor: unknown) => (typeof valor === 'string' && TEMAS.includes(valor) ? valor : null);

async function recibirMensaje(request: Request, env: Env) {
  exigirMismoOrigen(request);
  await limitar(request, env, 'mensaje');
  const c = await leerCuerpo(request);
  const mensaje = texto(c.texto, MAX.texto, 'Mensaje');
  if (mensaje.length < 5) throw new ErrorPublico(400, 'Contanos un poco más.');
  if (typeof c.tipo !== 'string' || !Object.hasOwn(TIPOS, c.tipo)) throw new ErrorPublico(400, 'Elegí qué nos querés contar.');
  const nombre = texto(c.nombre, MAX.nombre, 'Nombre');
  const telefono = texto(c.telefono, MAX.telefono, 'Teléfono');
  if ((nombre || telefono) && c.acepta !== true) {
    throw new ErrorPublico(400, 'Para dejar tus datos, necesitamos que aceptes que los guardemos.');
  }
  await verificarTurnstile(c.turnstile, env);

  await env.DB.prepare('INSERT INTO mensajes (creado_en, tipo, tema, texto, nombre, telefono) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), c.tipo, temaValido(c.tema), mensaje, nombre || null, telefono || null)
    .run();
  return json({ ok: true }, 201);
}

function datosRespuesta(c: Cuerpo) {
  const planteo = texto(c.planteo, MAX.planteo, 'Planteo');
  const respuesta = texto(c.respuesta, MAX.respuesta, 'Respuesta');
  if (!planteo || !respuesta) throw new ErrorPublico(400, 'Completá el planteo y la respuesta.');
  return [temaValido(c.tema), planteo, respuesta, c.sumada === true ? 1 : 0] as const;
}

/** Comillas dobles, y un apóstrofo delante de lo que una planilla leería como fórmula. */
const celda = (v: unknown) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
};

async function exportar(env: Env) {
  const { results } = await env.DB.prepare('SELECT * FROM mensajes ORDER BY id').all<Mensaje>();
  const columnas = ['id', 'creado_en', 'tipo', 'tema', 'texto', 'nombre', 'telefono', 'estado', 'respuesta_privada'] as const;
  const filas = [columnas.map(celda), ...results.map((m) => columnas.map((c) => celda(m[c])))];
  return new Response('\uFEFF' + filas.map((f) => f.join(';')).join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="te-escuchamos.csv"',
      'Cache-Control': 'no-store',
    },
  });
}

async function panel(request: Request, env: Env, ruta: string) {
  const metodo = request.method;
  if (metodo !== 'GET') exigirMismoOrigen(request);
  const [, recurso, idCrudo] = ruta.match(/^\/(mensajes|respuestas|exportar)(?:\/(\d+))?$/) ?? [];
  const id = idCrudo ? Number(idCrudo) : undefined;
  let cambios: number | undefined;

  if (metodo === 'GET' && recurso === 'exportar') return exportar(env);

  if (metodo === 'GET' && recurso === 'mensajes' && !id) {
    const estado = new URL(request.url).searchParams.get('estado');
    const lista = ESTADOS.includes(estado as Estado)
      ? env.DB.prepare('SELECT * FROM mensajes WHERE estado = ? ORDER BY id DESC LIMIT 200').bind(estado)
      : env.DB.prepare('SELECT * FROM mensajes ORDER BY id DESC LIMIT 200');
    const [mensajes, totales] = await env.DB.batch([
      lista,
      env.DB.prepare('SELECT estado, COUNT(*) AS total FROM mensajes GROUP BY estado'),
    ]);
    return json({ mensajes: mensajes.results, totales: totales.results });
  }

  if (metodo === 'GET' && recurso === 'respuestas' && !id) {
    return json((await env.DB.prepare('SELECT * FROM respuestas ORDER BY id DESC').all()).results);
  }

  if (metodo === 'PATCH' && recurso === 'mensajes' && id) {
    const c = await leerCuerpo(request);
    if (c.estado !== undefined && !ESTADOS.includes(c.estado as Estado)) throw new ErrorPublico(400, 'Estado no válido.');
    const privada = c.respuesta_privada === undefined ? null : texto(c.respuesta_privada, MAX.respuesta, 'Respuesta');
    cambios = (
      await env.DB.prepare(
        'UPDATE mensajes SET estado = COALESCE(?, estado), respuesta_privada = COALESCE(?, respuesta_privada) WHERE id = ?',
      )
        .bind(c.estado ?? null, privada, id)
        .run()
    ).meta.changes;
  }

  if (metodo === 'POST' && recurso === 'respuestas' && !id) {
    const c = await leerCuerpo(request);
    const datos = datosRespuesta(c);
    const mensajeId = Number.isInteger(c.mensaje_id) ? (c.mensaje_id as number) : null;
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO respuestas (creado_en, mensaje_id, tema, planteo, respuesta, sumada) VALUES (?, ?, ?, ?, ?, ?)',
      ).bind(new Date().toISOString(), mensajeId, ...datos),
      env.DB.prepare("UPDATE mensajes SET estado = 'respondido' WHERE id = ?").bind(mensajeId),
    ]);
    return json({ ok: true }, 201);
  }

  if (metodo === 'PUT' && recurso === 'respuestas' && id) {
    const c = await leerCuerpo(request);
    cambios = (
      await env.DB.prepare('UPDATE respuestas SET tema = ?, planteo = ?, respuesta = ?, sumada = ?, publicada = ? WHERE id = ?')
        .bind(...datosRespuesta(c), c.publicada === true ? 1 : 0, id)
        .run()
    ).meta.changes;
  }

  if (metodo === 'DELETE' && id && (recurso === 'mensajes' || recurso === 'respuestas')) {
    cambios = (await env.DB.prepare(`DELETE FROM ${recurso} WHERE id = ?`).bind(id).run()).meta.changes;
  }

  return cambios ? json({ ok: true }) : json({ error: 'No encontrado.' }, 404);
}

async function atender(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (pathname === '/panel' || pathname.startsWith('/panel/') || pathname.startsWith('/api/panel/')) {
    if (!(await tieneSesion(request, env))) {
      if (pathname.startsWith('/api/')) return json({ error: 'Tu sesión venció. Volvé a entrar.' }, 401);
      return new Response(null, { status: 302, headers: { Location: '/ingresar/', 'Cache-Control': 'no-store' } });
    }
    if (pathname.startsWith('/api/panel/')) return panel(request, env, pathname.slice('/api/panel'.length));
    const pagina = (await env.ASSETS.fetch(request.url)) as unknown as Response;
    const headers = new Headers(pagina.headers);
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Robots-Tag', 'noindex');
    headers.set('X-Frame-Options', 'DENY');
    return new Response(pagina.body, { status: pagina.status, headers });
  }

  if (pathname.startsWith('/api/ingreso/') && request.method === 'POST') {
    return ingreso(request, env, pathname.slice('/api/ingreso/'.length), (p) => ctx.waitUntil(p));
  }
  if (pathname === '/api/mensajes' && request.method === 'POST') return recibirMensaje(request, env);
  if (pathname === '/api/config' && request.method === 'GET') return json({ turnstile: env.TURNSTILE_SITE_KEY });
  if (pathname === '/api/respuestas' && request.method === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT id, tema, planteo, respuesta, sumada FROM respuestas WHERE publicada = 1 ORDER BY id DESC LIMIT 30',
    ).all();
    return json(results);
  }
  return json({ error: 'No encontrado.' }, 404);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    try {
      return await atender(request, env, ctx);
    } catch (e) {
      if (e instanceof ErrorPublico) return json({ error: e.message }, e.status);
      // Sin el contenido del mensaje: los registros no deben guardar lo que escribió un vecino.
      console.error('Error interno', e instanceof Error ? e.message : 'desconocido');
      return json({ error: 'Algo falló de nuestro lado. Probá de nuevo en un rato.' }, 500);
    }
  },

  async scheduled(_evento: unknown, env: Env) {
    await Promise.all([avisarNuevos(env), limpiarVencidos(env)]);
  },
};
