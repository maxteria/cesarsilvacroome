# César Silva Croome

Sitio de campaña de César Silva Croome, candidato a intendente de Caviahue-Copahue por La Libertad Avanza. Elecciones: 14 de febrero de 2027.

Astro 7 + Tailwind CSS 4 + TypeScript, con Montserrat servida desde el propio sitio. Sitio estático en Cloudflare Workers, con un Worker y una base D1 para «Te escuchamos».

## Comandos

```bash
npm install       # instalar dependencias
npm run dev       # http://localhost:4321
npm run build     # generar dist/
npm run preview   # servir dist/
npm run check     # chequear tipos
npm test          # probar el formato de teléfonos
npm run dev:completo  # sitio + API + base local, en http://localhost:4328
```

## Qué editar

| Qué | Dónde |
| --- | --- |
| Propuestas | `src/data/propuestas.ts` |
| Contacto y redes (vacío = no se muestra) | `src/data/site.ts` |
| Texto «Mi compromiso» | `src/components/Compromiso.astro` |
| Colores | `src/styles/global.css` |
| Dominio | `astro.config.mjs` y `public/robots.txt` |

El `id` de cada propuesta es parte del enlace que se comparte por WhatsApp (`/#verano`): no conviene cambiarlo después de publicar.

El retrato y el logo se recortaron del flyer de campaña. Si aparecen los originales en alta, se reemplazan en `src/assets/` con el mismo nombre.

## Te escuchamos

El formulario guarda en D1; César y el equipo leen y responden en `/panel/`. Se entra con un código de un solo uso que llega por email, y solo con los emails de la tabla `accesos`. Un aviso programado (cada 30 minutos, de 8 a 23) informa cuántos mensajes nuevos hay, sin su contenido.

En local: copiar `.dev.vars.example` como `.dev.vars` y correr `npm run dev:completo`. Se entra con `prueba@example.com`; el código queda en el archivo que informa la terminal, dentro de `.wrangler/tmp/email/`.

| Qué | Dónde |
| --- | --- |
| Formulario y respuestas públicas | `src/components/Escucha.astro` |
| Panel | `src/pages/panel.astro` |
| Tipos, temas y límites | `src/data/escucha.ts` |
| API y permisos | `worker/` |
| Tablas | `migrations/` |

Puesta en marcha, en la cuenta de Cloudflare `cesarsilvacroome`:

1. Aplicar `migrations/` en la base D1 `cesarsilvacroome`.
2. Habilitar el envío de correo para `cesarsilvacroome.ar` y verificar las casillas de destino: el plan gratuito solo envía a casillas verificadas.
3. Autorizar cada casilla desde la consola de D1: `INSERT INTO accesos (email) VALUES ('...')`, en minúsculas. Los emails no van en el repositorio. Borrar la fila cierra también sus sesiones.
4. Cargar la clave secreta de Turnstile como secreto `TURNSTILE_SECRET` del Worker.

Mientras falte alguno, el formulario no recibe mensajes o el panel no abre.

## Deploy en Cloudflare

- Dirección: <https://cesarsilvacroome.ar> (DNS en Cloudflare, dominio registrado en NIC Argentina).
- La dirección `cesarsilvacroome.cesarsilvacroome.workers.dev` sigue activa, con `noindex` desde `public/_headers`.
- Worker `cesarsilvacroome`, en la cuenta de Cloudflare `cesarsilvacroome`.
- Workers Builds está conectado a este repo: cada push a `main` publica. Requiere que la app «Cloudflare Workers and Pages» de GitHub tenga acceso a `cesarsilvacroome`.
- Deploy manual: `npx wrangler deploy` (corre el build y publica `dist/`).
