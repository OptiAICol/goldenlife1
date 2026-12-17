// Golden Life · plataforma de versiones.
//   /            portada con el acceso a la propuesta (si no hay versión elegida)
//   /v2          entra a la propuesta (cookie `version`); /v1 ya no se ofrece y lleva a /v2; /versiones vuelve a la portada
//   /entrar      acceso y registro de alumnas (para usar la V1)
//   /api/cuenta  sesión, registro, salida y progreso guardado en Postgres
//   /admin       panel de administración de la demo (editor de catálogo y rutas), solo cuentas de ADMIN_EMAILS;
//                edita la versión elegida (/admin?version=v2 cambia de versión)
//   /api/catalog, /api/trails  contenido de las rutas de la versión elegida, guardado en Postgres (tabla v1_rutas)
// La V1 es la demo de Vercel tal cual (carpeta v1/); la V2 es una propuesta sobre ella (carpeta v2/).
// Cada versión tiene su contenido y su progreso (columna `version`); la cuenta es la misma para todas.
// El progreso, que la demo guarda en localStorage, se sincroniza con la cuenta mediante cuenta.js.
// Variables: DATABASE_URL (obligatoria), PORT (3000 por defecto),
//            ADMIN_EMAILS (correos con acceso al panel, separados por comas; vacío = nadie).
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import pg from "pg";

const raiz = import.meta.dirname;
const dirV1 = join(raiz, "v1");
const VERSIONES = { v1: dirV1, v2: join(raiz, "v2") };
const NOMBRES = { v1: "Versión 1", v2: "Versión 2" };
// Versiones que se muestran al público. La V1 (demo original) sigue en el código como base del panel y del
// catálogo, pero ya no se ofrece: /v1 lleva a la propuesta. Para volver a mostrarla, añadir "v1" aquí.
const PUBLICAS = new Set(["v2"]);
const PREDETERMINADA = "v2";
// Versiones que se prueban sin cuenta: el avance queda en el navegador (quien inicia sesión lo guarda en su cuenta).
const SIN_CUENTA = new Set(["v2"]);
const dirPortada = join(raiz, "portada");
const puerto = Number(process.env.PORT || 3000);
const DIAS_SESION = 60;
const LIMITE_PROGRESO = 8 * 1024 * 1024; // la demo guarda las fotos de perfil dentro del estado
const LIMITE_RUTA = 4 * 1024 * 1024;
const ADMINS = new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/; // el mismo que usa el panel (admin-trails.js)

if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL");
  process.exit(1);
}
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

/* ---------- Base de datos ---------- */
async function prepararBase() {
  await db.query(`
    create table if not exists v1_usuarios (
      id bigserial primary key,
      email text not null unique,
      nombre text not null,
      clave text not null,
      creado timestamptz not null default now()
    );
    create table if not exists v1_sesiones (
      token text primary key,                -- sha256 del token de la cookie
      usuario_id bigint not null references v1_usuarios(id) on delete cascade,
      expira timestamptz not null
    );
    create table if not exists v1_progreso (
      usuario_id bigint primary key references v1_usuarios(id) on delete cascade,
      estado jsonb not null,
      actualizado timestamptz not null default now()
    );`);
  await db.query(`
    create table if not exists v1_rutas (
      slug text primary key,
      datos jsonb not null,                  -- la ruta completa, con el formato de /api/trails/<slug> de la demo
      revision integer not null default 1,   -- ETag para el editor (If-Match)
      layout_publicado text not null default 'none', -- huella de los módulos publicados la última vez
      actualizado timestamptz not null default now()
    );`);
  await porVersion("v1_progreso", "usuario_id");
  await porVersion("v1_rutas", "slug");
  await cargarRutasIniciales();
  await db.query("delete from v1_sesiones where expira < now()");
  // Cuenta de prueba: solo se crea si no existe; nunca cambia una cuenta que ya esté.
  const r = await db.query("insert into v1_usuarios (email, nombre, clave) values ($1,$2,$3) on conflict (email) do nothing", [
    "prueba@prueba.com",
    "Prueba",
    cifrar("123456"),
  ]);
  if (r.rowCount) console.log("[db] cuenta de prueba creada");
}

// Las tablas nacieron solo para la V1: se les añade la columna `version` (las filas existentes quedan en v1).
async function porVersion(tabla, clave) {
  const { rowCount } = await db.query("select 1 from information_schema.columns where table_name = $1 and column_name = 'version'", [tabla]);
  if (rowCount) return;
  await db.query(`begin;
    alter table ${tabla} add column version text not null default 'v1';
    alter table ${tabla} drop constraint ${tabla}_pkey;
    alter table ${tabla} add primary key (version, ${clave});
    commit;`);
  console.log(`[db] ${tabla}: separado por versión`);
}

function cifrar(clave) {
  const sal = randomBytes(16);
  return `scrypt$${sal.toString("hex")}$${scryptSync(clave, sal, 64).toString("hex")}`;
}
function comprobar(clave, guardada) {
  const [, sal, hash] = guardada.split("$");
  const calculado = scryptSync(clave, Buffer.from(sal, "hex"), 64);
  return timingSafeEqual(calculado, Buffer.from(hash, "hex"));
}
const huella = (token) => createHash("sha256").update(token).digest("hex");
// Versión elegida por la cookie; si no hay ninguna válida, la V1.
const versionDe = (req) => (PUBLICAS.has(cookies(req).version ?? "") ? cookies(req).version : PREDETERMINADA);

/* ---------- Utilidades HTTP ---------- */
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf", ".pdf": "application/pdf", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8" };

function cookies(req) {
  return Object.fromEntries((req.headers.cookie ?? "").split(";").map((c) => c.trim().split("=")).filter(([k]) => k).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));
}
function cookie(req, nombre, valor, maxAge) {
  const segura = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  return `${nombre}=${encodeURIComponent(valor)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${segura}`;
}
function json(res, estado, datos, cabeceras = {}) {
  res.writeHead(estado, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cabeceras }).end(JSON.stringify(datos));
}
function redirigir(res, destino, cabeceras = {}) {
  res.writeHead(302, { location: destino, "cache-control": "no-store", ...cabeceras }).end();
}
async function cuerpo(req, limite = 64 * 1024) {
  const partes = [];
  let total = 0;
  for await (const p of req) {
    total += p.length;
    if (total > limite) throw Object.assign(new Error("demasiado grande"), { estado: 413 });
    partes.push(p);
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString("utf8") || "{}");
  } catch {
    throw Object.assign(new Error("JSON no válido"), { estado: 400 });
  }
}
async function enviarArchivo(req, res, archivo, cache = "no-cache") {
  let info;
  try {
    info = await stat(archivo);
    if (!info.isFile()) return false;
  } catch {
    return false;
  }
  const tipo = tipos[extname(archivo).toLowerCase()] ?? "application/octet-stream";
  const rango = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
  if (rango && /^(video|audio)\//.test(tipo)) {
    const inicio = rango[1] ? Number(rango[1]) : 0;
    const fin = rango[2] ? Math.min(Number(rango[2]), info.size - 1) : info.size - 1;
    res.writeHead(206, { "content-type": tipo, "accept-ranges": "bytes", "content-range": `bytes ${inicio}-${fin}/${info.size}`, "content-length": fin - inicio + 1 });
    createReadStream(archivo, { start: inicio, end: fin }).pipe(res);
    return true;
  }
  res.writeHead(200, { "content-type": tipo, "content-length": info.size, "cache-control": cache });
  createReadStream(archivo).pipe(res);
  return true;
}
const dentro = (base, ruta) => {
  const p = normalize(join(base, ruta));
  return p.startsWith(base) ? p : null;
};

/* ---------- Sesión ---------- */
async function usuarioDe(req) {
  const token = cookies(req).sesion;
  if (!token) return null;
  const r = await db.query("select u.id, u.email, u.nombre from v1_sesiones s join v1_usuarios u on u.id = s.usuario_id where s.token = $1 and s.expira > now()", [huella(token)]);
  return r.rows[0] ?? null;
}
async function abrirSesion(req, res, usuario) {
  const token = randomBytes(32).toString("base64url");
  await db.query("insert into v1_sesiones (token, usuario_id, expira) values ($1,$2, now() + make_interval(days => $3))", [huella(token), usuario.id, DIAS_SESION]);
  json(res, 200, { ok: true, nombre: usuario.nombre }, { "set-cookie": cookie(req, "sesion", token, DIAS_SESION * 86400) });
}

const emailValido = (e) => typeof e === "string" && e.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/* ---------- API de cuentas ---------- */
async function api(req, res, ruta) {
  if (ruta === "/api/cuenta/registro" && req.method === "POST") {
    const { nombre, email, clave } = await cuerpo(req);
    const correo = String(email ?? "").trim().toLowerCase();
    const n = String(nombre ?? "").trim();
    if (!n || n.length > 80) return json(res, 400, { error: "Escribe tu nombre." });
    if (!emailValido(correo)) return json(res, 400, { error: "Escribe un correo válido." });
    if (typeof clave !== "string" || clave.length < 6 || clave.length > 200) return json(res, 400, { error: "La contraseña necesita al menos 6 caracteres." });
    const r = await db.query("insert into v1_usuarios (email, nombre, clave) values ($1,$2,$3) on conflict (email) do nothing returning id, nombre", [correo, n, cifrar(clave)]);
    if (!r.rowCount) return json(res, 409, { error: "Ya existe una cuenta con ese correo. Entra con tu contraseña." });
    return abrirSesion(req, res, r.rows[0]);
  }
  if (ruta === "/api/cuenta/entrar" && req.method === "POST") {
    const { email, clave } = await cuerpo(req);
    const r = await db.query("select id, nombre, clave from v1_usuarios where email = $1", [String(email ?? "").trim().toLowerCase()]);
    const u = r.rows[0];
    if (!u || typeof clave !== "string" || !comprobar(clave, u.clave)) return json(res, 401, { error: "Correo o contraseña incorrectos." });
    return abrirSesion(req, res, u);
  }
  if (ruta === "/api/cuenta/salir" && req.method === "POST") {
    const token = cookies(req).sesion;
    if (token) await db.query("delete from v1_sesiones where token = $1", [huella(token)]);
    return json(res, 200, { ok: true }, { "set-cookie": cookie(req, "sesion", "", 0) });
  }
  const usuario = await usuarioDe(req);
  if (!usuario) return json(res, 401, { error: "Sesión no iniciada." });
  if (ruta === "/api/cuenta/yo" && req.method === "GET") {
    const r = await db.query("select estado from v1_progreso where usuario_id = $1 and version = $2", [usuario.id, versionDe(req)]);
    return json(res, 200, { nombre: usuario.nombre, email: usuario.email, estado: r.rows[0]?.estado ?? null });
  }
  if (ruta === "/api/cuenta/progreso" && (req.method === "PUT" || req.method === "POST")) {
    const { estado } = await cuerpo(req, LIMITE_PROGRESO);
    if (!estado || typeof estado !== "object" || Array.isArray(estado)) return json(res, 400, { error: "Estado no válido." });
    await db.query(
      "insert into v1_progreso (usuario_id, version, estado, actualizado) values ($1,$3,$2,now()) on conflict (version, usuario_id) do update set estado = excluded.estado, actualizado = now()",
      [usuario.id, estado, versionDe(req)],
    );
    return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: "No existe." });
}

/* ---------- Contenido (catálogo y rutas) ---------- */
let cabeceraCatalogo = { schemaVersion: 1, locales: ["pt-br", "en", "es"], defaultLocale: "es" };

// Versiones que siempre se cargan desde sus archivos (las ediciones del panel en ellas no se conservan al reiniciar).
const DESDE_ARCHIVOS = new Set(["v2"]);

// La primera vez, cada versión se llena con el contenido de su carpeta (v1/api, v2/api). Después manda la base.
// Para volver a cargar una versión desde sus archivos: delete from v1_rutas where version = 'v2'; y reiniciar.
async function cargarRutasIniciales() {
  for (const [version, dir] of Object.entries(VERSIONES)) {
    const catalogo = JSON.parse(await readFile(join(dir, "api", "catalog.json"), "utf8"));
    const { trails, ...cabecera } = catalogo;
    if (version === "v1") cabeceraCatalogo = cabecera;
    const { rows } = await db.query("select count(*)::int as n from v1_rutas where version = $1", [version]);
    if (DESDE_ARCHIVOS.has(version)) {
      // Las propuestas (V2) viven en sus archivos: al arrancar, la base se pone al día con ellos.
      let cambiadas = 0;
      for (const t of trails) {
        const datos = JSON.parse(await readFile(join(dir, "api", "trails", `${t.slug}.json`), "utf8"));
        const r = await db.query("insert into v1_rutas (version, slug, datos, layout_publicado) values ($1,$2,$3,$4) on conflict (version, slug) do update set datos = excluded.datos, layout_publicado = excluded.layout_publicado where v1_rutas.datos is distinct from excluded.datos", [version, t.slug, datos, layoutDe(datos)]);
        cambiadas += r.rowCount;
      }
      console.log(`[db] ${version}: ${cambiadas} rutas actualizadas desde ${version}/api`);
      continue;
    }
    if (rows[0].n) continue;
    for (const t of trails) {
      const datos = JSON.parse(await readFile(join(dir, "api", "trails", `${t.slug}.json`), "utf8"));
      await db.query("insert into v1_rutas (version, slug, datos, layout_publicado) values ($1,$2,$3,$4) on conflict do nothing", [version, t.slug, datos, layoutDe(datos)]);
    }
    console.log(`[db] ${version}: ${trails.length} rutas cargadas desde ${version}/api`);
  }
}

// Misma huella que calcula el panel (admin-trails.js → confirmRepublication).
const layoutDe = (ruta) =>
  ruta.status === "published"
    ? createHash("sha256").update(JSON.stringify(ruta.modules.filter((m) => m.status === "published").map((m) => [m.id, m.number]))).digest("hex")
    : "none";

const publicada = (ruta) => ({ ...ruta, modules: ruta.modules.filter((m) => m.status === "published") });

function resumen(ruta, borradores) {
  const modulos = borradores ? ruta.modules : ruta.modules.filter((m) => m.status === "published");
  const i18n = Object.fromEntries(Object.entries(ruta.i18n ?? {}).map(([l, v]) => [l, { name: v?.name ?? "", category: v?.category ?? "", signature: v?.signature ?? "" }]));
  return { slug: ruta.slug, kind: ruta.kind, status: ruta.status, order: ruta.order, accent: ruta.accent, image: ruta.image, moduleCount: modulos.length, i18n };
}

async function catalogo(version, borradores) {
  const { rows } = await db.query("select datos from v1_rutas where version = $1", [version]);
  const rutas = rows.map((r) => r.datos).filter((d) => borradores || d.status === "published");
  rutas.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.slug.localeCompare(b.slug));
  return { ...cabeceraCatalogo, trails: rutas.map((d) => resumen(d, borradores)) };
}

function enviarRuta(res, fila, estado = 200, borradores = true) {
  json(res, estado, borradores ? fila.datos : publicada(fila.datos), {
    etag: `"r${fila.revision}"`,
    "x-golden-last-published-layout": fila.layout_publicado,
    "cache-control": "no-store",
  });
}

// Una ruta vacía con la misma forma que las de la demo (textos en blanco).
async function rutaNueva(version, slug, kind) {
  const { rows } = await db.query("select datos from v1_rutas where version = $1 order by (datos->>'order')::int nulls last limit 1", [version]);
  const vaciar = (v) => (Array.isArray(v) ? [] : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, vaciar(x)])) : typeof v === "string" ? "" : v);
  const modelo = rows[0]?.datos.i18n?.es ?? { name: "", category: "", signature: "" };
  const { rows: o } = await db.query("select coalesce(max((datos->>'order')::int), 0) + 1 as n from v1_rutas where version = $1", [version]);
  return {
    schemaVersion: 1, slug, kind: kind === "era" ? "era" : "specialization", status: "draft", order: o[0].n, accent: "#b38653", image: null,
    i18n: Object.fromEntries(cabeceraCatalogo.locales.map((l) => [l, vaciar(modelo)])),
    modules: [],
  };
}

const esAdmin = (u) => !!u && ADMINS.has(u.email);

async function contenido(req, res, ruta, url) {
  const version = versionDe(req);
  const borradores = url.searchParams.get("drafts") === "1";
  const lectura = req.method === "GET";
  let admin = null;
  if (borradores || !lectura) {
    admin = await usuarioDe(req);
    if (!esAdmin(admin)) return json(res, 401, { error: "unauthorized", message: "Entra con una cuenta de administración." });
    if (!lectura && req.headers["x-golden-admin"] !== "1") return json(res, 403, { error: "forbidden", message: "Petición no permitida." });
  }

  if (ruta === "/api/catalog" && lectura) return json(res, 200, await catalogo(version, borradores), { "cache-control": "no-store" });

  if (ruta === "/api/catalog/order" && req.method === "PUT") {
    const { slugs } = await cuerpo(req);
    if (!Array.isArray(slugs) || slugs.some((s) => typeof s !== "string")) return json(res, 422, [{ path: "order", message: "Lista inválida." }]);
    const cli = await db.connect();
    try {
      await cli.query("begin");
      for (const [i, s] of slugs.entries())
        await cli.query("update v1_rutas set datos = jsonb_set(datos, '{order}', to_jsonb($2::int)), revision = revision + 1, actualizado = now() where slug = $1 and version = $3", [s, i + 1, version]);
      await cli.query("commit");
    } catch (e) {
      await cli.query("rollback");
      throw e;
    } finally {
      cli.release();
    }
    return json(res, 200, await catalogo(version, true));
  }

  if (ruta === "/api/trails" && req.method === "POST") {
    const { slug, kind } = await cuerpo(req);
    if (!SLUG.test(String(slug ?? ""))) return json(res, 422, [{ path: "slug", message: "Use letras minúsculas, números e hífens." }]);
    const datos = await rutaNueva(version, slug, kind);
    const { rows } = await db.query("insert into v1_rutas (version, slug, datos) values ($3,$1,$2) on conflict do nothing returning *", [slug, datos, version]);
    if (!rows[0]) return json(res, 409, { error: "slug_taken", message: "Já existe uma trilha com esse slug." });
    return enviarRuta(res, rows[0], 201);
  }

  const m = /^\/api\/trails\/([a-z0-9-]+)(\/restore)?$/.exec(ruta);
  if (!m) return json(res, 404, { error: "not_found", message: "No existe." });
  const [, slug, restaurar] = m;
  const { rows } = await db.query("select * from v1_rutas where slug = $1 and version = $2", [slug, version]);
  const fila = rows[0];
  if (!fila || (!borradores && lectura && fila.datos.status !== "published")) return json(res, 404, { error: "not_found", message: "No existe." });

  if (lectura && !restaurar) return enviarRuta(res, fila, 200, borradores);

  if (req.method === "PUT" && !restaurar) {
    const pedida = req.headers["if-match"];
    if (!pedida) return json(res, 428, { error: "revision_required", message: "Falta a revisão (If-Match)." });
    if (pedida !== `"r${fila.revision}"`) return json(res, 409, { error: "revision_conflict", message: "Esta trilha foi alterada por outra pessoa. Recarregue para continuar." });
    const datos = await cuerpo(req, LIMITE_RUTA);
    const errores = [];
    if (!datos || typeof datos !== "object" || !Array.isArray(datos.modules)) errores.push({ path: "modules", message: "Formato inválido." });
    if (!["draft", "published", "archived"].includes(datos?.status)) errores.push({ path: "status", message: "Estado inválido." });
    if (errores.length) return json(res, 422, errores);
    datos.slug = slug;
    const layout = datos.status === "published" ? layoutDe(datos) : fila.layout_publicado;
    const { rows: r } = await db.query("update v1_rutas set datos = $2, revision = revision + 1, layout_publicado = $3, actualizado = now() where slug = $1 and version = $4 returning *", [slug, datos, layout, version]);
    return enviarRuta(res, r[0]);
  }

  if (req.method === "POST" && restaurar) {
    const { rows: r } = await db.query("update v1_rutas set datos = jsonb_set(datos, '{status}', '\"draft\"'), revision = revision + 1, actualizado = now() where slug = $1 and version = $2 returning *", [slug, version]);
    return enviarRuta(res, r[0]);
  }

  if (req.method === "DELETE") {
    if (url.searchParams.get("permanent") === "1") {
      if (fila.datos.status !== "archived") return json(res, 409, { error: "not_archived", message: "Arquive a trilha antes de excluí-la." });
      await db.query("delete from v1_rutas where slug = $1 and version = $2", [slug, version]);
      return json(res, 200, { ok: true });
    }
    const { rows: r } = await db.query("update v1_rutas set datos = jsonb_set(datos, '{status}', '\"archived\"'), revision = revision + 1, actualizado = now() where slug = $1 and version = $2 returning *", [slug, version]);
    return json(res, 200, r[0].datos);
  }
  return json(res, 405, { error: "method_not_allowed", message: "Método no permitido." });
}

/* ---------- Panel de administración ---------- */
const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function panel(req, res) {
  const u = await usuarioDe(req);
  if (!u) return redirigir(res, "/entrar?next=/admin");
  if (!esAdmin(u)) return res.writeHead(403, { "content-type": "text/html; charset=utf-8" }).end(
    `<!doctype html><meta charset="utf-8"><title>Sin acceso</title><body style="font-family:system-ui;background:#0d0d0d;color:#eee;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h1>Esta cuenta no tiene acceso al panel</h1><p>${escapar(u.email)} no es administradora.</p><p><a style="color:#f2d387" href="/">Volver</a></p></div>`,
  );
  // El HTML del panel trae escrito el correo de quien lo descargó: se cambia por el de la cuenta.
  const version = versionDe(req);
  const otras = [...PUBLICAS].filter((v) => v !== version).map((v) => `<a href="/admin?version=${v}" style="color:#7FE0E2">${NOMBRES[v]}</a>`).join(" · ");
  const aviso = `<div style="position:fixed;right:16px;bottom:16px;z-index:9999;background:#0E1D22;border:1px solid #2CC8CD66;color:#EAF6F7;font:13px system-ui;padding:8px 12px;border-radius:10px">Editando: <strong>${NOMBRES[version]}</strong>${otras ? ` · Cambiar a ${otras}` : ""}</div>`;
  // Cada versión tiene su admin.html (la V2 añade la paleta Nia); los estilos ya se sirven de la versión elegida.
  const html = (await readFile(join(VERSIONES[version], "admin.html"), "utf8")).replaceAll("__ADMIN_EMAIL__", escapar(u.email)).replaceAll("__ADMIN_INICIAL__", escapar(u.email[0].toUpperCase())).replace("</body>", `${aviso}</body>`);
  res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }).end(html);
}

/* ---------- Rutas ---------- */
async function atender(req, res) {
  const url = new URL(req.url, "http://x");
  let ruta;
  try {
    ruta = decodeURIComponent(url.pathname);
  } catch {
    return res.writeHead(400).end();
  }
  const version = PUBLICAS.has(cookies(req).version ?? "") ? cookies(req).version : null;

  if (ruta === "/salud") return json(res, 200, { ok: true });
  if (ruta.startsWith("/api/cuenta/")) return api(req, res, ruta);

  // Panel de administración (usa la misma cuenta y sesión que las alumnas)
  if (ruta === "/admin" || ruta === "/admin/") {
    const pedida = url.searchParams.get("version");
    if (pedida && PUBLICAS.has(pedida)) return redirigir(res, "/admin", { "set-cookie": cookie(req, "version", pedida, 365 * 86400) });
    return panel(req, res);
  }
  if (ruta === "/admin/login" || ruta === "/auth") return redirigir(res, "/entrar?next=/admin");
  if (ruta === "/admin.html") return res.writeHead(404).end();
  if (ruta === "/api/admin/login" && req.method === "POST") {
    const { email, password } = await cuerpo(req);
    const r = await db.query("select id, email, clave from v1_usuarios where email = $1", [String(email ?? "").trim().toLowerCase()]);
    const u = r.rows[0];
    if (!u || !comprobar(String(password ?? ""), u.clave) || !esAdmin(u)) return json(res, 401, { error: "invalid_credentials" });
    return abrirSesion(req, res, u);
  }
  if (ruta === "/api/admin/logout" && req.method === "POST") return api(req, res, "/api/cuenta/salir");

  // Elegir versión / volver a la portada
  const elegida = /^\/(v\d+)\/?$/.exec(ruta)?.[1];
  if (elegida && PUBLICAS.has(elegida)) return redirigir(res, "/", { "set-cookie": cookie(req, "version", elegida, 365 * 86400) });
  if (elegida && Object.hasOwn(VERSIONES, elegida)) return redirigir(res, `/${PREDETERMINADA}`);
  // Enlace directo a una misión: /v2/chatgpt/3 elige la versión y abre la misión 3 de la ruta.
  const directo = /^\/(v\d+)\/([a-z0-9-]+)(?:\/(\d+))?\/?$/.exec(ruta);
  if (directo && PUBLICAS.has(directo[1])) {
    const destino = directo[3] ? `/practice?trail=${directo[2]}&module=${directo[3]}` : `/paths?view=map&trail=${directo[2]}`;
    return redirigir(res, destino, { "set-cookie": cookie(req, "version", directo[1], 365 * 86400) });
  }
  if (ruta === "/versiones") return redirigir(res, "/", { "set-cookie": cookie(req, "version", "", 0) });

  // Archivos de la portada
  if (ruta.startsWith("/portada/")) {
    const f = dentro(dirPortada, ruta.slice("/portada/".length));
    if (f && (await enviarArchivo(req, res, f, "public, max-age=300"))) return;
    return res.writeHead(404).end();
  }
  if (ruta === "/entrar") return enviarArchivo(req, res, join(dirPortada, "entrar.html"));

  // Contenido que la demo pide a su servidor (y que el panel edita)
  if (ruta === "/api/catalog" || ruta === "/api/catalog/order" || ruta === "/api/trails" || ruta.startsWith("/api/trails/")) return contenido(req, res, ruta, url);
  if (ruta.startsWith("/api/")) return json(res, 404, { error: "No disponible en esta versión." });

  // Archivos estáticos de la versión elegida (código, imágenes, fuentes, sonidos)
  if (extname(ruta)) {
    if (ruta.startsWith("/videos-reales/") || ruta.startsWith("/api/")) return res.writeHead(404).end();
    const f = dentro(VERSIONES[version ?? PREDETERMINADA], ruta);
    if (f && (await enviarArchivo(req, res, f, ruta.startsWith("/assets/") || ruta.startsWith("/fonts/") ? "public, max-age=86400" : "no-cache"))) return;
    return res.writeHead(404).end();
  }

  // Páginas: portada o la versión elegida
  if (!version) return enviarArchivo(req, res, join(dirPortada, "index.html"));
  if (!SIN_CUENTA.has(version) && !(await usuarioDe(req))) return redirigir(res, "/entrar");
  return enviarArchivo(req, res, join(VERSIONES[version], "index.html"));
}

await prepararBase();
createServer((req, res) =>
  atender(req, res).catch((e) => {
    if (!e.estado) console.error(e);
    if (!res.headersSent) json(res, e.estado ?? 500, { error: e.estado ? e.message : "Error del servidor." });
    else res.end();
  }),
).listen(puerto, "0.0.0.0", () => console.log(`Golden Life en http://localhost:${puerto}`));
