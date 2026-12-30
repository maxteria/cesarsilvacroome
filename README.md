# César Silva Croome

Sitio de campaña de César Silva Croome, candidato a intendente de Caviahue-Copahue por La Libertad Avanza. Elecciones: 14 de febrero de 2027.

Astro 7 + Tailwind CSS 4 + TypeScript, con Montserrat servida desde el propio sitio. Sitio estático en Cloudflare Workers.

## Comandos

```bash
npm install       # instalar dependencias
npm run dev       # http://localhost:4321
npm run build     # generar dist/
npm run preview   # servir dist/
npm run check     # chequear tipos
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

## Deploy en Cloudflare

- Dirección: <https://cesarsilvacroome.ar> (DNS en Cloudflare, dominio registrado en NIC Argentina).
- La dirección `cesarsilvacroome.cesarsilvacroome.workers.dev` sigue activa, con `noindex` desde `public/_headers`.
- Worker `cesarsilvacroome`, en la cuenta de Cloudflare `cesarsilvacroome`.
- Workers Builds está conectado a este repo: cada push a `main` publica. Requiere que la app «Cloudflare Workers and Pages» de GitHub tenga acceso a `cesarsilvacroome`.
- Deploy manual: `npx wrangler deploy` (corre el build y publica `dist/`).
