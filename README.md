# Golden Life Academy · plataforma de versiones

Portada con las versiones para comparar propuestas. Hoy solo la **V2** es pública: `/v1` lleva a `/v2`.

| Versión | Estado | Qué es |
|---|---|---|
| **Versión 1** | referencia (no pública) | La demo de Vercel (`golden-life-academy.vercel.app`) copiada tal cual, con cuentas de alumna y progreso guardado en Postgres. |
| **Versión 2** | pública (propuesta Ingenia) | Rutas MidJourney (6 misiones) y ChatGPT (8 misiones) rediseñadas, con Nia, ejercicios visuales y desafíos. Se prueba **sin cuenta**. Detalle en `v2/LEEME.md`. |

## Cómo funciona
- `servidor.mjs` (Node, solo depende de `pg`):
  - `/` → portada (`portada/index.html`) mientras no se haya elegido versión.
  - `/v2` → guarda la cookie `version` y entra a esa versión (mapa `VERSIONES`; las públicas en `PUBLICAS`); `/versiones` vuelve a la portada.
  - **Enlaces directos:** `/v2/<ruta>` abre el mapa de la ruta y `/v2/<ruta>/<n>` abre la misión n (p. ej. `/v2/chatgpt/3`).
  - **Sin cuenta (`SIN_CUENTA`, hoy la V2):** las páginas se abren sin sesión; el avance queda en el navegador de quien prueba (nombre «Visitante»). Con sesión, se guarda en la cuenta. Las demás versiones exigen sesión.
  - `/entrar` → acceso y registro, común a todas las versiones.
  - `/api/cuenta/{registro,entrar,salir,yo,progreso}` → cuentas (contraseña con scrypt, sesión en cookie HttpOnly de 60 días) y progreso.
  - `/api/catalog` y `/api/trails/<slug>` → contenido de las rutas, guardado en Postgres (`v1_rutas`), **separado por versión** (columna `version`). La V1 se carga desde `v1/api/` solo la primera vez. Las versiones de `DESDE_ARCHIVOS` (la V2) se ponen al día con sus archivos (`v2/api/trails/*.json`) **cada vez que arranca el servidor**: un despliegue basta para publicar contenido nuevo (lo editado en `/admin` se pisa al arrancar). La alumna solo ve las rutas y los módulos publicados.
  - `/admin` → panel de administración de la demo. Entran solo las cuentas de `ADMIN_EMAILS`, con la misma sesión de `/entrar`. Funciona de verdad el editor de **Contenido › Produtos**: crear, editar, publicar, ordenar, archivar y borrar rutas y módulos, en pt-br/en/es. Las demás secciones (alumnos, ventas, informes) muestran los datos de ejemplo del original. Edita la versión elegida; un aviso abajo a la derecha dice cuál y deja cambiar (`/admin?version=v2`).
  - Todo lo demás: archivos de la carpeta de la versión elegida.
- `v1/` es la demo sin cambios, salvo:
  - `index.html` carga `cuenta.js` en vez de `app.js`. `cuenta.js` trae el progreso de la cuenta, lo deja en `localStorage` (donde lo guarda la demo), carga `app.js` y envía al servidor cada cambio. Al cerrar sesión en la demo, cierra también la del servidor.
  - Los vídeos (`premium.js` → `mediaBase`, `i18n/*.js` → `videoSrc`) se sirven desde Cloudflare R2: bucket `goldenlife`, `https://pub-4ba7c79474e14e48a4ad97a8829b453a.r2.dev/demo/videos/...`.
- Tablas (se crean al arrancar): `v1_usuarios`, `v1_sesiones`, `v1_progreso` (el estado de la demo en JSON, una fila por cuenta y versión), `v1_rutas` (contenido por versión; `revision` = ETag del editor). Al arrancar, `porVersion()` añade la columna `version` a las bases antiguas (lo que había queda en `v1`).
- Cuenta de prueba creada al arrancar si no existe: `prueba@prueba.com` / `123456`.

## Local
```
docker compose up -d                # Postgres en 127.0.0.1:5435 (contenedor goldenlife-db-local)
cp .env.example .env.local          # la primera vez
npm install
npm run dev                         # http://localhost:3300
```

## Producción (Easypanel)
Proyecto `formulariogolden`, servicio `app`, se construye con el `Dockerfile` (puerto 3000) y despliega `fgl.optiai.com.co`.
Variables: `DATABASE_URL` (obligatoria, ya configurada) y `ADMIN_EMAILS` (correos con acceso a `/admin`, separados por comas; sin ella nadie entra al panel). El deploy se lanza a mano en Easypanel.

## Herramientas
- `herramientas/espejo-assets.mjs v1` → vuelve a buscar en la demo publicada las imágenes, sonidos y fuentes que falten.
- `herramientas/subir-r2.mjs [--probar]` → sube `v1/videos-reales/` (no va a git) al bucket R2. Lee `R2_*` de `.env.local`.

## Añadir una versión nueva (V3…)
1. Copiar `v1/` a `v3/` sin `videos-reales/` y hacer allí la propuesta. La V1 no se toca.
2. En `servidor.mjs`, añadir `v3` a `VERSIONES` y a `NOMBRES`. El contenido y el progreso se separan solos por la columna `version`.
3. Activar la tarjeta en `portada/index.html`: pasar de `<div aria-disabled="true">` a `<a href="/v3">`.
4. Probar en local junto a la V1, commit + push y avisar para el deploy.
