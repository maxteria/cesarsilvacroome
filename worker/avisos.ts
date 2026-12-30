import { enviarCorreo, type Env } from './comun';

/** Un solo correo por tanda, sin nada de lo que escribieron los vecinos. */
export async function avisarNuevos(env: Env) {
  const nuevos = await env.DB.prepare(
    "SELECT COUNT(*) AS total, MAX(id) AS ultimo FROM mensajes WHERE avisado = 0 AND estado = 'nuevo'",
  ).first<{ total: number; ultimo: number }>();
  if (!nuevos?.total) return;

  const { results } = await env.DB.prepare('SELECT email FROM accesos WHERE avisos = 1').all<{ email: string }>();
  const asunto = nuevos.total === 1 ? 'Hay un mensaje nuevo de un vecino' : `Hay ${nuevos.total} mensajes nuevos de vecinos`;
  const envios = await Promise.allSettled(
    results.map(({ email }) =>
      enviarCorreo(env, email, asunto, `${asunto} en Te escuchamos.\n\nPara leer y responder: https://cesarsilvacroome.ar/panel/`),
    ),
  );
  for (const e of envios) if (e.status === 'rejected') console.error('No se pudo avisar', e.reason?.code ?? e.reason?.message);
  // Si no salió ninguno, quedan pendientes para la próxima tanda.
  if (envios.some((e) => e.status === 'fulfilled')) {
    await env.DB.prepare('UPDATE mensajes SET avisado = 1 WHERE id <= ?').bind(nuevos.ultimo).run();
  }
}
