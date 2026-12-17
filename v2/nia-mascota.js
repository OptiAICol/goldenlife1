// ─── Mascota de Nia · PROVISIONAL (2026-12-14) ──────────────────────────────
// Maqueta visual para elegir cómo aparece la mascota. No toca el motor: observa
// el DOM de journey.js y decora los mensajes de Nia. El equipo de desarrollo
// la implementará de verdad cuando se elija una versión.
// Versión elegida: B. Las otras quedan para comparar (el selector solo sale con ?nia=).
//   ?nia=a  Nia al pie: el mensaje sale donde siempre, con la mascota y en lila.
//   ?nia=b  Ventana emergente: al comprobar una respuesta, Nia aparece delante.
//   ?nia=c  Nia acompañante: la mascota vive en una esquina, reacciona a cada
//           momento y habla con un bocadillo.
// Poses: /mascota/<pose>.png (recortadas de la hoja de Golden Life con
// contenido/mascota/recortar.py).
(() => {
  const MODOS = { a: 'Al pie', b: 'Emergente', c: 'Acompañante' };
  const pedido = new URLSearchParams(location.search).get('nia');
  if (pedido && MODOS[pedido]) localStorage.setItem('ingNia', pedido);
  // Elegida el 2026-12-14: B (ventana emergente). A y C siguen disponibles con ?nia=a|c para comparar.
  const modo = MODOS[localStorage.getItem('ingNia')] ? localStorage.getItem('ingNia') : 'b';
  const comparar = !!pedido;
  document.documentElement.dataset.nia = modo;

  const src = pose => `/mascota/${pose}.png`;
  const img = (pose, cls = '') => `<img class="nia-masc ${cls}" src="${src(pose)}" alt="" aria-hidden="true" draggable="false">`;
  const SECRETO = /^\s*¡?\s*Nia te cuenta un secreto\s*!?\s*/i;
  const CONSEJO = /^\s*(Un|El)\s+consejo de Nia\s*[:.!]?\s*/i;

  // Pose según lo que dice Nia.
  function pose(texto, tipo) {
    const t = (texto || '').toLowerCase();
    if (tipo === 'correct' || tipo === 'closing') return 'celebra';
    if (tipo === 'incorrect') return /equipo|paso a paso|ayuda/.test(t) ? 'guia' : /casi|poquito|fíjate|fijate/.test(t) ? 'pensativa' : 'confundida';
    // Datos privados: Nia hace «shhh» (pose nueva, 2026-12-17).
    if (tipo !== 'correct' && /contraseña|datos privados|datos personales|tus datos|privad|no compartas|no compartir|protege/.test(t)) return 'secreto';
    if (tipo === 'intro') return 'bienvenida';
    if (tipo === 'challenge') return 'senala';
    if (tipo === 'secreto') return 'secreto';
    if (/formato|historia|redes|celular|instagram|vertical/.test(t)) return 'celular';
    if (/observa|fíjate|fijate|encuentra|busca/.test(t)) return 'buscando';
    if (tipo === 'consejo') return 'bombillo';
    if (/muy buen camino|excelente|lo lograste|perfecto/.test(t)) return 'celebra';
    return 'guia';
  }

  // ── Bloques de lectura: «¡Nia te cuenta un secreto!» y «Un consejo de Nia» ──
  function lecturas(raiz) {
    raiz.querySelectorAll('.journey-lesson p:not([data-nia])').forEach(p => {
      p.dataset.nia = '1';
      if (p.closest('.nia-say, .journey-feedback, .ing-nia, .journey-tutor-bubble, .ing-nia-message')) return;
      const texto = p.textContent;
      const tipo = SECRETO.test(texto) ? 'secreto' : CONSEJO.test(texto) ? 'consejo' : null;
      if (!tipo) return;
      const titulo = tipo === 'secreto' ? 'Nia te cuenta un secreto' : 'Un consejo de Nia';
      // El título ya lo dice: se quita del texto aunque venga en negrita («**¡Nia te cuenta un secreto!**»).
      const html = p.innerHTML.replace(tipo === 'secreto' ? /^\s*(<strong>)?\s*¡?\s*Nia te cuenta un secreto\s*!?\s*(<\/strong>)?\s*/i : /^\s*(<strong>)?\s*(Un|El)\s+consejo de Nia\s*[:.!]?\s*(<\/strong>)?\s*/i, '');
      const caja = document.createElement('div');
      caja.className = `nia-say is-${tipo}`;
      caja.dataset.pose = pose(texto, tipo);
      caja.innerHTML = `${modo === 'c' ? '' : img(caja.dataset.pose)}<b>${titulo}</b><p data-nia="1">${html.replace(/^./, c => c.toUpperCase())}</p>`;
      const nota = p.closest('.journey-reading-note');
      if (nota) {
        nota.after(caja);
        p.remove();
        if (!nota.querySelector('p')) nota.remove();
      } else p.replaceWith(caja);
    });
  }

  // ── Avatares que ya existían (apertura, desafío, cierre) ──
  function avatares(raiz) {
    // Apertura: la mascota da la bienvenida junto al objetivo de aprendizaje (pedido de Mayra)
    raiz.querySelectorAll('.ing-objective:not([data-nia])').forEach(o => {
      o.dataset.nia = '1';
      if (modo !== 'c' && !o.parentElement.querySelector('.ing-nia.is-intro')) { o.classList.add('nia-objetivo'); o.insertAdjacentHTML('afterbegin', img('bienvenida')); }
    });
    raiz.querySelectorAll('.ing-avatar:not([data-nia])').forEach(a => {
      a.dataset.nia = '1';
      const tipo = a.closest('.ing-closing') ? 'closing' : a.closest('.ing-challenge') ? 'challenge' : 'intro';
      a.innerHTML = img(pose('', tipo));
      a.classList.add('nia-avatar');
    });
    raiz.querySelectorAll('.ing-nia-message:not([data-nia])').forEach(m => {
      m.dataset.nia = '1';
      if (modo !== 'c') m.insertAdjacentHTML('afterbegin', img('celebra'));
    });
    raiz.querySelectorAll('.journey-tutor-bubble.is-nia:not(.journey-tutor-typing):not([data-nia])').forEach(b => {
      b.dataset.nia = '1';
      b.dataset.pose = pose(b.textContent, 'tutor');
      if (modo !== 'c') b.insertAdjacentHTML('afterbegin', img(b.dataset.pose, 'is-side'));
    });
    raiz.querySelectorAll('.ing-swipe-toast:not([data-nia])').forEach(t => {
      t.dataset.nia = '1';
      t.dataset.pose = t.classList.contains('is-ok') ? 'celebra' : 'pensativa';
      if (modo !== 'c') t.insertAdjacentHTML('afterbegin', img(t.dataset.pose, 'is-mini'));
    });
  }

  // ── Mensaje tras comprobar una respuesta ──
  let ultimo = '';
  function respuestas(raiz) {
    const fb = raiz.querySelector('.journey-feedback');
    if (!fb) { ultimo = ''; return; }
    const tipo = fb.classList.contains('is-correct') ? 'correct' : 'incorrect';
    const p = pose(fb.textContent, tipo);
    fb.dataset.pose = p;
    if (!fb.dataset.nia) {
      fb.dataset.nia = '1';
      fb.classList.add('nia-fb');
      const icono = fb.querySelector('.journey-feedback-icon');
      if (icono && modo === 'a') icono.outerHTML = img(p);
    }
    const clave = `${location.search}|${tipo}|${fb.textContent.trim()}`;
    if (clave === ultimo) return;
    ultimo = clave;
    if (modo === 'b') ventana({
      tipo, pose: p,
      titulo: fb.querySelector('strong')?.textContent ?? 'Nia',
      // Arma tu prompt de MidJourney: la imagen de la combinación elegida va dentro de la ventana (si no, la tapa).
      html: (raiz.querySelector('.ing-combo')?.outerHTML.replace(/<button[\s\S]*?<\/button>/g, '') ?? '') + [...fb.querySelectorAll('p')].map(x => `<p>${x.innerHTML}</p>`).join(''),
      otra: raiz.querySelector('.ing-combo-again') ? () => document.querySelector('.ing-combo-again')?.click() : null,
      etiqueta: tipo === 'correct' ? 'Continuar' : 'Intentar de nuevo',
      accion: () => document.querySelector(tipo === 'correct' ? '[data-journey-action="advance"]' : '[data-journey-action^="retry"]')?.click(),
    });
    if (modo === 'c') bocadillo(fb, p);
  }

  // B · Ventana emergente (respuestas, desafío y misión cumplida)
  function ventana({ tipo, pose: p, titulo, html, etiqueta, accion, otra }) {
    document.querySelector('.nia-pop')?.remove();
    const pop = document.createElement('div');
    pop.className = `nia-pop is-${tipo}${html.includes('ing-combo') ? ' has-combo' : ''}`;
    pop.innerHTML = `<div class="nia-pop-card" role="dialog" aria-modal="true" aria-label="${titulo}">
      ${img(p, 'is-big')}<b>${titulo}</b><div class="nia-pop-body">${html}</div>
      ${otra ? '<button type="button" class="nia-pop-btn is-alt">Probar otra combinación</button>' : ''}<button type="button" class="nia-pop-btn">${etiqueta}</button>
      <button type="button" class="nia-pop-close" aria-label="Cerrar">×</button></div>`;
    const cerrar = () => { pop.classList.add('is-out'); setTimeout(() => pop.remove(), 180); };
    pop.querySelector('.nia-pop-close').onclick = cerrar;
    pop.onclick = e => { if (e.target === pop) cerrar(); };
    pop.querySelector('.nia-pop-btn:not(.is-alt)').onclick = () => { cerrar(); accion?.(); };
    if (otra) pop.querySelector('.nia-pop-btn.is-alt').onclick = () => { cerrar(); otra(); };
    document.body.append(pop);
    pop.querySelector('.nia-pop-btn:not(.is-alt)').focus({ preventScroll: true });
  }

  // B · Respuesta de Nia al desafío: solo las nuevas (no las que ya estaban al abrir el paso)
  const vistas = new Map();
  function desafioB(raiz) {
    const log = raiz.querySelector('.ing-challenge-log');
    if (!log) return;
    const clave = `${location.search}|${raiz.querySelector('.journey-lesson h1')?.textContent ?? ''}`;
    const burbujas = log.querySelectorAll('.journey-tutor-bubble.is-nia:not(.journey-tutor-typing)');
    const antes = vistas.get(clave);
    vistas.set(clave, burbujas.length);
    if (antes == null || burbujas.length <= antes) return;
    const b = burbujas[burbujas.length - 1];
    // Solo es «superado» si Nia aprobó el prompt (clase is-complete); «Vamos a construirlo en equipo» no lo es.
    const falta = !b.classList.contains('is-complete');
    const copia = b.cloneNode(true);
    copia.querySelectorAll('.nia-masc').forEach(x => x.remove());
    copia.querySelector(':scope > b')?.remove();
    ventana({
      tipo: falta ? 'incorrect' : 'correct',
      pose: falta ? 'pensativa' : 'celebra',
      titulo: falta ? 'Nia revisa tu prompt' : '¡Desafío superado!',
      html: copia.innerHTML,
      etiqueta: falta ? 'Mejorar mi prompt' : 'Continuar',
      accion: falta ? () => document.querySelector('#ing-challenge-prompt')?.focus()
        : () => document.querySelector('[data-journey-action="advance"]:not([disabled])')?.click(),
    });
  }

  // B · Misión cumplida: Nia celebra con la insignia antes de ver el resumen
  const celebradas = new Set();
  function cierreB(raiz) {
    const c = raiz.querySelector('.ing-closing');
    if (!c) return;
    const clave = `${location.search}|${raiz.querySelector('.journey-lesson h1')?.textContent ?? ''}`;
    if (celebradas.has(clave)) return;
    celebradas.add(clave);
    const insignia = c.querySelector('.ing-badge b')?.textContent;
    const insigniaImg = c.querySelector('.ing-badge-img')?.getAttribute('src');
    const lead = c.querySelector('.ing-closing-lead')?.innerHTML ?? '';
    ventana({
      tipo: 'correct', pose: 'celebra', titulo: '¡Misión cumplida!',
      html: `<p>${lead}</p>${insignia ? `<p class="nia-pop-badge">${insigniaImg ? `<img src="${insigniaImg}" alt="">` : '🏅 '}Insignia desbloqueada<br><strong>${insignia}</strong></p>` : ''}`,
      etiqueta: 'Ver mi resumen',
    });
  }

  // C · Nia acompañante
  let compa;
  function acompanante(raiz) {
    const enMision = raiz.querySelector('.journey-lesson, .journey-practice-panel, .journey-quiz-panel, .ing-closing, .journey-plan');
    if (!enMision) { compa?.remove(); compa = null; return; }
    if (!compa) {
      compa = document.createElement('div');
      compa.className = 'nia-compa';
      compa.innerHTML = `<div class="nia-compa-bubble" hidden></div>${img('bienvenida')}`;
      compa.querySelector('img').onclick = () => compa.querySelector('.nia-compa-bubble').toggleAttribute('hidden');
      compa.querySelector('.nia-compa-bubble').onclick = e => e.currentTarget.setAttribute('hidden', '');
      document.body.append(compa);
    }
    const fb = raiz.querySelector('.journey-feedback, .ing-swipe-toast');
    const tutor = [...raiz.querySelectorAll('.journey-tutor-bubble.is-nia[data-pose]')].at(-1);
    const decir = raiz.querySelector('.nia-say');
    const p = fb?.dataset.pose
      ?? tutor?.dataset.pose
      ?? (raiz.querySelector('.ing-closing') ? 'celebra'
        : raiz.querySelector('.ing-challenge') ? 'senala'
        : raiz.querySelector('.journey-plan') ? 'bienvenida'
        : decir?.dataset.pose
        ?? (raiz.querySelector('.journey-options, .journey-quiz-options, .ing-swipe, .ing-connect') ? 'buscando' : 'estudiando'));
    const im = compa.querySelector('img');
    if (!im.src.endsWith(src(p))) { im.src = src(p); compa.classList.remove('is-hop'); void compa.offsetWidth; compa.classList.add('is-hop'); }
    if (!fb) compa.querySelector('.nia-compa-bubble').setAttribute('hidden', '');
  }
  function bocadillo(fb, p) {
    if (!compa) return;
    const b = compa.querySelector('.nia-compa-bubble');
    b.className = `nia-compa-bubble is-${fb.classList.contains('is-correct') ? 'correct' : 'incorrect'}`;
    b.innerHTML = `<b>${fb.querySelector('strong')?.textContent ?? 'Nia'}</b>${[...fb.querySelectorAll('p')].map(x => `<p>${x.innerHTML}</p>`).join('')}<small>Toca para cerrar</small>`;
    b.removeAttribute('hidden');
  }

  // ── Selector de versión (solo para comparar) ──
  function selector() {
    if (document.querySelector('.nia-switch')) return;
    const s = document.createElement('div');
    s.className = 'nia-switch';
    s.innerHTML = `<span>Nia</span>${Object.entries(MODOS).map(([k, v]) => `<button type="button" data-k="${k}" class="${k === modo ? 'is-on' : ''}" title="${v}">${k.toUpperCase()}</button>`).join('')}`;
    s.onclick = e => {
      const k = e.target.closest('button')?.dataset.k;
      if (!k || k === modo) return;
      localStorage.setItem('ingNia', k);
      const u = new URL(location.href); u.searchParams.set('nia', k); location.replace(u);
    };
    document.body.append(s);
  }

  // Orden visual: la entrada larga (más de 3 líneas) va a la izquierda, y la pista de las tarjetas
  // no se repite si el texto ya dice «toca cada tarjeta».
  function orden() {
    document.querySelectorAll('.journey-lesson > .journey-reading-lead').forEach(p => {
      if (innerWidth > 640) return p.classList.remove('is-largo');
      const lineas = p.getBoundingClientRect().height / (parseFloat(getComputedStyle(p).lineHeight) || 30);
      if (!p.classList.contains('is-largo') && lineas > 3.5) p.classList.add('is-largo');
    });
    document.querySelectorAll('.journey-lesson:has(.ing-cards-hint)').forEach(l => {
      const texto = [...l.querySelectorAll(':scope > p, .journey-reading-note p')].map(p => p.textContent).join(' ');
      l.classList.toggle('sin-pista-tarjetas', /toca cada tarjeta/i.test(texto));
    });
  }

  // Ayuda paso a paso («¡Vamos a resolverlo en equipo!»): Nia guía la ayuda.
  function ayuda() {
    document.querySelectorAll('.journey-practice-guide > header:not(:has(.nia-masc))').forEach(h => h.insertAdjacentHTML('afterbegin', img('guia', 'is-ayuda')));
  }

  function decorar() {
    const raiz = document.querySelector('.journey') ?? document.body;
    lecturas(raiz);
    avatares(raiz);
    respuestas(raiz);
    ayuda();
    orden();
    if (modo === 'b') { desafioB(raiz); cierreB(raiz); }
    if (modo === 'c') acompanante(raiz);
    if (comparar && document.querySelector('.journey')) selector();
    else document.querySelector('.nia-switch')?.remove();
  }

  let pendiente = false;
  new MutationObserver(() => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; decorar(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('DOMContentLoaded', decorar);
})();
