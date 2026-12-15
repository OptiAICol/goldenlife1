// Puente entre la demo (que guarda todo en localStorage) y la cuenta de la alumna en el servidor.
// 1) Antes de arrancar la demo, trae el progreso guardado y lo deja en localStorage.
// 2) Cada vez que la demo guarda su estado, lo envía al servidor (agrupando cambios seguidos).
// 3) Si la demo cierra sesión, cierra también la sesión del servidor y vuelve a /entrar.
// Sin sesión (modo invitado), la V2 funciona igual y el avance queda solo en este navegador.
// Un enlace directo a una misión (/practice?trail=x&module=n) la deja desbloqueada.
// No cambia nada del código de la demo: solo se carga en lugar de app.js desde index.html.
const CLAVE_ESTADO = 'golden-life-academy-v1';
const CLAVE_SESION = 'golden-life-auth';

const guardarLocal = Storage.prototype.setItem;
const borrarLocal = Storage.prototype.removeItem;

let pendiente = null, temporizador = 0, invitado = false;
function enviar(urgente = false) {
  clearTimeout(temporizador);
  if (pendiente == null || invitado) return;
  const cuerpo = JSON.stringify({ estado: JSON.parse(pendiente) });
  pendiente = null;
  fetch('/api/cuenta/progreso', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: cuerpo, credentials: 'same-origin', keepalive: urgente && cuerpo.length < 60000 })
    .then((r) => { if (r.status === 401) location.replace('/entrar'); })
    .catch(() => {});
}

async function iniciar() {
  let datos;
  try {
    const r = await fetch('/api/cuenta/yo', { credentials: 'same-origin', cache: 'no-store' });
    if (r.status === 401) invitado = true;
    else datos = await r.json();
  } catch {
    datos = null; // sin conexión: la demo arranca con lo que tenga el navegador
  }
  if (datos) guardarLocal.call(localStorage, CLAVE_ESTADO, JSON.stringify(datos.estado ?? { name: datos.nombre, xp: 0 }));
  if (invitado) {
    let estado = {};
    try { estado = JSON.parse(localStorage.getItem(CLAVE_ESTADO)) ?? {}; } catch {}
    if (!estado.name) guardarLocal.call(localStorage, CLAVE_ESTADO, JSON.stringify({ ...estado, name: 'Visitante' }));
  }
  guardarLocal.call(localStorage, CLAVE_SESION, JSON.stringify({ version: 1, authenticated: true }));
  abrirMisionDelEnlace();

  Storage.prototype.setItem = function (clave, valor) {
    guardarLocal.call(this, clave, valor);
    if (this === localStorage && clave === CLAVE_ESTADO) {
      pendiente = String(valor);
      clearTimeout(temporizador);
      temporizador = setTimeout(enviar, 1200);
    }
  };
  Storage.prototype.removeItem = function (clave) {
    borrarLocal.call(this, clave);
    if (this === localStorage && clave === CLAVE_SESION) {
      if (invitado) { location.replace('/entrar'); return; }
      enviar(true);
      fetch('/api/cuenta/salir', { method: 'POST', credentials: 'same-origin' }).finally(() => location.replace('/entrar'));
    }
  };
  addEventListener('pagehide', () => enviar(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviar(true); });

  await import('/app.js');
}

// Enlace directo a una misión: deja disponibles la ruta hasta esa misión, para abrirla sin hacer las anteriores.
function abrirMisionDelEnlace() {
  const q = new URLSearchParams(location.search), ruta = q.get('trail'), mision = Number(q.get('module'));
  if (location.pathname.replace(/\/$/, '') !== '/practice' || !ruta || !(mision > 1)) return;
  let estado = {};
  try { estado = JSON.parse(localStorage.getItem(CLAVE_ESTADO)) ?? {}; } catch {}
  estado.progress ??= {};
  if ((estado.progress[ruta] ?? 0) >= mision - 1) return;
  estado.progress[ruta] = mision - 1;
  guardarLocal.call(localStorage, CLAVE_ESTADO, JSON.stringify(estado));
}

iniciar();
