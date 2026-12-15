// Telas dos grupos CONTEÚDO (Produtos, Conteúdo por Drip, Banners) e ALUNOS (Alunos, Etiquetas, Importações).
// Exceção AO VIVO: a vitrine "TRILHAS GOLDEN LIFE" em Produtos lê e grava as trilhas reais (content/trails)
// pela API do servidor (admin-trails.js). O resto funciona no cliente com dados FICTÍCIOS; nenhuma ação
// persiste (salvar → aviso "Modo demonstração").
import { el, nf, norm, initials, pager } from './admin-ui.js';
import { CANON, APP_NOW, metrics } from './admin-data.js';
import * as trails from './admin-trails.js';

const NOW = Math.floor(APP_NOW.getTime() / 60000) * 60000; // relógio único do painel, no minuto (igual a Vendas/Atenção)

/* =====================================================================
   Utilitários
   ===================================================================== */
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plusc: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevd: '<path d="m6 9 6 6 6-6"/>',
  chevr: '<path d="m9 6 6 6-6 6"/>',
  chevl: '<path d="m15 6-6 6 6 6"/>',
  updown: '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
  sort: '<path d="M7 20V4M3 8l4-4 4 4M17 4v16M21 16l-4 4-4-4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
  content: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M17.5 3v7M14 6.5h7"/>',
  drip: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/><circle cx="12" cy="15" r="3"/><path d="M12 13.6V15l.9.9"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.7 9.7 0 0 1 12 5c5 0 9 4.5 10 7a12.6 12.6 0 0 1-3 4.2M6.6 6.6C4.5 8 3 10.2 2 12c1 2.5 5 7 10 7a9.6 9.6 0 0 0 4.2-1"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M9 4v16M15 4v16"/>',
  grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  whatsapp: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 7.7 19.4z"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.6 4.6 0 0 1-2.3-2.3l.8-1-1-2z"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrowup: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  arrowdown: '<path d="M12 5v14M5 12l7 7 7-7"/>',
  truck: '<path d="M2 5h12v11H2zM14 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
};
const ico = (name, size = 16, cls = '') => {
  const s = el('span', { className: 'cat-ico' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
  return s;
};
const btn = (label, onclick, cls = '', icon = null, attrs = {}) =>
  el('button', { type: 'button', className: 'cat-btn' + (cls ? ' ' + cls : ''), onclick, ...attrs }, icon ? ico(icon, 15) : null, label);

let noticeTimer = 0;
function notify(text) {
  const n = document.querySelector('#notice');
  if (!n) return;
  n.className = '';
  n.textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { if (n.textContent === text) n.textContent = ''; }, 3600);
}
const demo = (what = 'Alteração') => notify(`Modo demonstração: ${what} não foi salva — nenhuma ação persiste neste painel.`);
const go = (route) => { location.hash = '#/' + route; };

/* ---------- Query da rota (location.hash após '?') ----------
   A URL é a fonte da verdade dos filtros/visões: o Shell re-renderiza a tela a cada hashchange
   (inclusive quando só a query muda). Mudanças locais de filtro usam replaceState (sem histórico). */
const hashBase = () => location.hash.split('?')[0] || '#/';
function getQuery() { return new URLSearchParams(location.hash.split('?')[1] || ''); }
const qList = (q, key) => (q.get(key) || '').split(',').map((x) => x.trim()).filter(Boolean);
function buildHash(base, params) {
  const parts = [];
  for (const [k, v] of Object.entries(params)) {
    const val = Array.isArray(v) ? v.join(',') : v;
    if (val == null || val === '') continue;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(val)).replace(/%2C/g, ','));
  }
  return base + (parts.length ? '?' + parts.join('&') : '');
}
function replaceQuery(params) {
  const h = buildHash(hashBase(), params);
  if (h !== location.hash) history.replaceState(history.state, '', h);
}
const paletteOpen = () => !!document.querySelector('#sh-palette:not([hidden])');

// PRNG determinístico para dados fictícios estáveis entre renders.
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const hashStr = (str) => { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// Avatar colorido (iniciais), cor estável derivada do nome.
const avatarC = (name, size = '') => el('span', { className: `cat-av cat-av-${hashStr(name) % 6}${size ? ' ' + size : ''}`, 'aria-hidden': 'true' }, initials(name));

const STATUS = {
  published: ['cat-pill-ok', 'Publicado', 'check'],
  draft: ['cat-pill-draft', 'Rascunho', 'pencil'],
  unlisted: ['cat-pill-info', 'Não listado', 'link'],
  hidden: ['cat-pill-muted', 'Oculto', 'eyeoff'],
};
const pill = (cls, label, icon) => el('span', { className: 'cat-pill ' + cls }, icon ? ico(icon, 13) : null, label);
const statusPill = (st) => pill(...STATUS[st]);

/* ---------- Popovers / menus (um listener global, registrado uma vez) ---------- */
let popListener = false;
function closePops(except) {
  for (const p of document.querySelectorAll('.cat-pop.open')) if (p !== except) { p.classList.remove('open'); p.previousElementSibling?.setAttribute('aria-expanded', 'false'); }
}
function ensurePopListener() {
  if (popListener) return;
  popListener = true;
  document.addEventListener('click', (e) => { if (!e.target.closest('.cat-popwrap')) closePops(); });
  // Captura em window: roda ANTES do keydown do Shell, que esconde a paleta no mesmo Esc.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || paletteOpen()) return; // Esc da paleta ⌘K pertence ao Shell
    if (activeModalClose) { activeModalClose(); return; }
    closePops();
  }, true);
}

/* ---------- Modal (único overlay do módulo; fecha em Esc, clique fora, troca de rota) ---------- */
let activeModalClose = null;
function openModal(title, bodyKids, footKids) {
  ensurePopListener();
  activeModalClose?.();
  const opener = document.activeElement;
  const bg = el('div', { className: 'cat-modal-bg', onclick: (e) => { if (e.target === bg) close(); } });
  function close() {
    if (activeModalClose !== close) return;
    activeModalClose = null;
    window.removeEventListener('hashchange', close);
    bg.remove();
    if (opener && opener.isConnected) opener.focus?.();
  }
  const dialog = el('div', { className: 'cat-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    el('div', { className: 'cat-modal-h' }, el('h2', {}, title), el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': 'Fechar', onclick: close }, ico('x', 16))),
    ...bodyKids,
    footKids ? el('div', { className: 'cat-ffoot' }, ...footKids(close)) : null);
  // Mantém o foco dentro do diálogo (Tab/Shift+Tab circulam).
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = [...dialog.querySelectorAll('button,a[href],input,select,textarea')].filter((x) => !x.disabled);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  bg.append(dialog);
  activeModalClose = close;
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(bg);
  dialog.querySelector('button').focus();
  return close;
}
// trigger + painel; retorna o wrapper. build(panel, close) monta o conteúdo a cada abertura.
function popover(trigger, build, align = 'left') {
  ensurePopListener();
  const panel = el('div', { className: 'cat-pop cat-pop-' + align, role: 'dialog' });
  const wrap = el('div', { className: 'cat-popwrap' }, trigger, panel);
  trigger.setAttribute('aria-haspopup', 'true');
  trigger.setAttribute('aria-expanded', 'false');
  const close = () => { panel.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); };
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !panel.classList.contains('open');
    closePops(panel);
    if (open) { panel.replaceChildren(); build(panel, close); panel.classList.add('open'); fitPop(wrap, panel); trigger.setAttribute('aria-expanded', 'true'); panel.querySelector('input,button')?.focus({ preventScroll: true }); }
    else close();
  });
  return wrap;
}
// Mantém o painel dentro da viewport (≥16px das bordas): mede ao abrir e desloca se ultrapassar.
function fitPop(wrap, panel) {
  panel.style.left = ''; panel.style.right = '';
  const vw = document.documentElement.clientWidth;
  const gut = 16;
  const r = panel.getBoundingClientRect();
  const wr = wrap.getBoundingClientRect();
  if (r.right > vw - gut) { panel.style.right = 'auto'; panel.style.left = Math.round(Math.max(gut, vw - gut - r.width) - wr.left) + 'px'; }
  else if (r.left < gut) { panel.style.right = 'auto'; panel.style.left = Math.round(gut - wr.left) + 'px'; }
}
function rowMenu(label, items) {
  const t = el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': label, title: 'Ações' }, ico('dots', 16));
  return popover(t, (panel, close) => {
    panel.classList.add('cat-menu');
    // Item: [texto, ícone, ação, aria-label opcional]; itens falsos são ignorados.
    for (const [text, icon, fn, aria] of items.filter(Boolean)) panel.append(el('button', { type: 'button', 'aria-label': aria || null, onclick: (e) => { e.stopPropagation(); close(); fn(); } }, ico(icon, 15), text));
  }, 'right');
}

/* ---------- Chip de filtro (pontilhado ⊕) com popover "Filtrado por" ----------
   def: { key, label, type:'multi'|'single'|'groups', options:[[value,label]] | groups:[{key,label,options}], search?:bool, grouped?:[{label, options}] } */
function filterChip(def, state, onChange) {
  const value = () => state[def.key];
  const isActive = () => {
    const v = value();
    if (def.type === 'groups') return Object.values(v || {}).some((x) => x && x !== 'all');
    return Array.isArray(v) ? v.length > 0 : !!v;
  };
  const summary = () => {
    const v = value();
    const allOpts = def.grouped ? def.grouped.flatMap((g) => g.options) : def.options || [];
    const lab = (x) => (allOpts.find((o) => o[0] === x) || [x, x])[1];
    if (def.type === 'groups') {
      const on = def.groups.filter((g) => v[g.key] && v[g.key] !== 'all');
      return on.map((g) => g.label + ': ' + lab2(g, v[g.key])).join(', ');
    }
    if (def.summary) { const sv = def.summary(v, lab); if (sv) return sv; }
    if (Array.isArray(v)) return v.length === 1 ? lab(v[0]) : v.length + ' selecionados';
    return lab(v);
  };
  const lab2 = (g, x) => (g.options.find((o) => o[0] === x) || [x, x])[1];
  const trigger = el('button', { type: 'button', className: 'cat-fchip' });
  const paint = () => {
    trigger.classList.toggle('on', isActive());
    trigger.replaceChildren(ico(isActive() ? 'check' : 'plusc', 14), el('span', {}, def.label));
    if (isActive()) {
      trigger.append(el('span', { className: 'cat-fsep' }), el('span', { className: 'cat-fval' }, summary()));
      const x = el('span', { className: 'cat-fx', role: 'button', tabindex: '0', 'aria-label': 'Remover filtro ' + def.label, title: 'Remover filtro' }, ico('x', 12));
      const clear = (e) => { e.stopPropagation(); state[def.key] = def.type === 'groups' ? {} : def.type === 'single' ? '' : []; paint(); onChange(); closePops(); };
      x.addEventListener('click', clear);
      x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') clear(e); });
      trigger.append(x);
    }
  };
  paint();
  const wrap = popover(trigger, (panel, close) => {
    panel.classList.add('cat-fpanel');
    panel.append(el('div', { className: 'cat-ftitle' }, 'Filtrado por: ', el('strong', {}, def.label)));
    let draft;
    const body = el('div', { className: 'cat-fbody' });
    if (def.type === 'groups') {
      draft = { ...(value() || {}) };
      for (const g of def.groups) {
        const seg = el('div', { className: 'cat-seg', role: 'radiogroup', 'aria-label': g.label });
        const paintSeg = () => { for (const b of seg.children) b.classList.toggle('on', b.dataset.v === (draft[g.key] || 'all')); };
        for (const [v, l] of g.options) seg.append(el('button', { type: 'button', 'data-v': v, onclick: () => { draft[g.key] = v; paintSeg(); } }, l));
        paintSeg();
        body.append(el('div', { className: 'cat-fgroup' }, el('div', { className: 'cat-flabel' }, g.label), seg));
      }
    } else {
      draft = def.type === 'single' ? value() : [...(value() || [])];
      const listBox = el('div', { className: 'cat-fopts' });
      const drawOpts = (q = '') => {
        const nq = norm(q);
        const groups = def.grouped || [{ label: null, options: def.options }];
        listBox.replaceChildren();
        let shown = 0;
        for (const g of groups) {
          const opts = g.options.filter((o) => !nq || norm(o[1]).includes(nq) || (g.label && norm(g.label).includes(nq)));
          if (!opts.length) continue;
          if (g.label) listBox.append(el('div', { className: 'cat-fghead' }, g.label));
          for (const [v, l] of opts) {
            shown++;
            const input = el('input', { type: def.type === 'single' ? 'radio' : 'checkbox', name: 'f-' + def.key, value: v });
            input.checked = def.type === 'single' ? draft === v : draft.includes(v);
            input.addEventListener('change', () => {
              if (def.type === 'single') draft = v;
              else if (input.checked) draft.push(v); else draft = draft.filter((x) => x !== v);
            });
            listBox.append(el('label', { className: 'cat-fopt' }, input, el('span', {}, l)));
          }
        }
        if (!shown) listBox.append(el('div', { className: 'cat-fnone' }, 'Nenhuma opção encontrada.'));
      };
      if (def.search) body.append(el('input', { type: 'search', className: 'cat-finput', placeholder: 'Buscar...', 'aria-label': 'Buscar opções de ' + def.label, oninput: (e) => drawOpts(e.target.value) }));
      drawOpts();
      body.append(listBox);
    }
    panel.append(body, el('div', { className: 'cat-ffoot' },
      el('button', { type: 'button', className: 'cat-btn cat-btn-ghost', onclick: () => { state[def.key] = def.type === 'groups' ? {} : def.type === 'single' ? '' : []; paint(); onChange(); close(); } }, 'Limpar'),
      el('button', { type: 'button', className: 'cat-btn cat-btn-primary', onclick: () => { state[def.key] = draft; paint(); onChange(); close(); } }, 'Aplicar')));
  });
  wrap.repaint = paint;
  return wrap;
}

/* ---------- Estrutura comum de página ---------- */
function pageHead(title, sub, right) {
  return el('div', { className: 'cat-head' },
    el('div', {}, el('h1', {}, title), sub ? el('p', {}, sub) : null),
    right ? el('div', { className: 'cat-head-right' }, right) : null);
}
const CONTENT_TABS = [['content/products', 'Produtos', 'content'], ['content/drip', 'Conteúdo por Drip', 'drip'], ['content/banners', 'Banners', 'image']];
const STUDENT_TABS = [['students', 'Alunos', 'users'], ['students/tags', 'Etiquetas', 'tag'], ['students/imports', 'Importações', 'upload']];
function tabsBar(tabs, active, withTrash = true) {
  const nav = el('nav', { className: 'cat-tabs', 'aria-label': 'Seções' });
  for (const [route, label, icon] of tabs) {
    nav.append(el('a', { href: '#/' + route, className: 'cat-tab' + (route === active ? ' active' : ''), 'aria-current': route === active ? 'page' : null }, ico(icon, 15), label));
  }
  nav.append(el('span', { className: 'cat-tabs-sp' }));
  if (withTrash) nav.append(el('a', { href: '#/' + active + '?view=trash', className: 'cat-tab cat-trash' }, ico('trash', 15), 'Lixeira'));
  return nav;
}
const searchBox = (placeholder, oninput, value = '') => el('label', { className: 'cat-search' }, ico('search', 15),
  el('input', { type: 'search', placeholder, 'aria-label': placeholder.replace(/…$/, ''), value, oninput: (e) => oninput(e.target.value) }));
const emptyState = (title, text, cta) => el('div', { className: 'cat-empty' }, el('div', { className: 'cat-empty-t' }, title), el('div', { className: 'cat-empty-d' }, text), cta || null);

// Visão "Lixeira" genérica (?view=trash) — vazia: nada é excluído no modo demonstração.
function trashView(container, title, route) {
  const back = () => { location.hash = '#/' + route; };
  container.replaceChildren(el('div', { className: 'cat-page' },
    el('button', { type: 'button', className: 'cat-back', onclick: back }, ico('chevl', 15), 'Voltar para ' + title),
    pageHead('Lixeira · ' + title, 'Itens excluídos ficam aqui por 30 dias antes da remoção definitiva.'),
    emptyState('A lixeira está vazia', 'Nenhum item foi excluído recentemente.', btn('Voltar para ' + title, back, '', 'chevl'))));
}
const notFound = (container, title, text, route, label) => container.replaceChildren(el('div', { className: 'cat-page' },
  emptyState(title, text, btn(label, () => { location.hash = '#/' + route; }, '', 'chevl'))));

/* =====================================================================
   Dados fictícios — catálogo
   ===================================================================== */
const VITRINE_DEFS = [
  ['PRIMEIROS PASSOS', 'published', ['Comece Aqui', 'Tour pela plataforma', 'Mentorias ao vivo', 'Comunidade Golden Life', 'Glossário de IA']],
  ['CHATGPT NA PRÁTICA', 'published', ['ChatGPT do Zero', 'Prompts que Vendem', 'GPTs Personalizados', 'ChatGPT para Atendimento', 'Automação com ChatGPT', 'Análise de Dados com IA', 'Workshop: 30 prompts', 'Desafio 7 dias']],
  ['CLAUDE DO ZERO', 'published', ['Claude para Iniciantes', 'Projetos e Artefatos', 'Escrita com Claude', 'Claude para Negócios', 'Claude Code na prática', 'Pesquisa profunda com IA']],
  ['MIDJOURNEY ESSENCIAL', 'published', ['Fundamentos do Midjourney', 'Estilos e Referências', 'Imagens para Anúncios', 'Fotografia de Produto com IA', 'Portfólio Visual']],
  ['AGENTES DE IA', 'published', ['O que são agentes', 'Agentes sem código', 'Integrações com n8n', 'Agentes de atendimento', 'Agentes de vendas', 'Laboratório de agentes', 'Monitoramento e custos']],
  ['IA PARA CRIADORES DE CONTEÚDO', 'draft', ['Roteiros com IA', 'Vídeos curtos com IA', 'Voz e locução sintética', 'Calendário editorial', 'Edição assistida']],
  ['AUTOMAÇÃO COM IA', 'published', ['Automação para Iniciantes', 'Zapier + IA', 'Planilhas Inteligentes', 'E-mail marketing com IA', 'Relatórios automáticos', 'CRM com IA', 'Fluxos avançados', 'Projetos guiados', 'Certificação final']],
  ['IA PARA NEGÓCIOS', 'published', ['Estratégia de IA', 'IA no Marketing', 'IA nas Vendas', 'IA no Financeiro']],
  ['PROMPT ENGINEERING AVANÇADO', 'unlisted', ['Estruturas de prompt', 'Raciocínio em cadeia', 'Avaliação de respostas', 'Prompts para código']],
  ['IA GENERATIVA PARA DESIGN', 'published', ['Design com IA', 'Identidade visual com IA', 'Mockups e apresentações', 'Ilustrações autorais', 'Tipografia e layout', 'Banco de assets']],
  ['MENTORIA GOLDEN 12M', 'published', ['Encontros mensais', 'Gravações das mentorias', 'Materiais extras', 'Plano de ação']],
  ['GEMINI E GOOGLE IA', 'published', ['Gemini do Zero', 'Gemini no Google Workspace', 'NotebookLM na prática', 'Gems personalizados', 'Pesquisa com Gemini', 'Gemini para planilhas', 'Projetos com IA do Google']],
  ['IA PARA ADVOGADOS', 'published', ['IA no Direito', 'Petições com IA', 'Pesquisa jurisprudencial', 'Contratos assistidos', 'Ética e LGPD', 'Atendimento jurídico com IA']],
  ['IA PARA PROFESSORES', 'published', ['Planos de aula com IA', 'Avaliações e rubricas', 'Materiais didáticos', 'Correção assistida', 'Sala de aula invertida', 'IA na educação infantil', 'Projetos interdisciplinares', 'Comunidade de professores']],
  ['IA PARA SAÚDE', 'published', ['IA na clínica', 'Prontuário e documentação', 'Marketing para saúde', 'Atendimento com IA', 'Pesquisa científica com IA']],
  ['VENDAS COM IA NO WHATSAPP', 'published', ['WhatsApp Business do zero', 'Scripts de venda com IA', 'Chatbots no WhatsApp', 'Funil de conversa', 'Recuperação de carrinho', 'Atendimento 24 horas', 'Métricas de conversa', 'Listas de transmissão', 'Projeto final']],
  ['TRÁFEGO PAGO COM IA', 'published', ['Fundamentos de tráfego', 'Criativos com IA', 'Copy para anúncios', 'Meta Ads com IA', 'Google Ads com IA', 'Análise de campanhas', 'Escala de campanhas', 'Remarketing inteligente']],
  ['COPYWRITING COM IA', 'published', ['Copy do zero', 'Headlines que convertem', 'Páginas de vendas', 'E-mails persuasivos', 'Roteiros de VSL', 'Copy para redes sociais', 'Revisão de copy com IA']],
  ['PRODUTIVIDADE COM IA', 'published', ['Rotina com IA', 'Notion com IA', 'Gestão de tarefas', 'Reuniões e atas automáticas', 'Segundo cérebro', 'Foco e organização']],
  ['VÍDEOS COM IA', 'published', ['Roteiro para vídeos', 'Avatares com IA', 'Edição com IA', 'Legendas automáticas', 'Vídeos para Reels', 'Vídeos para YouTube', 'Thumbnails com IA', 'Narração sintética', 'Projeto: canal sem rosto', 'Monetização']],
  ['IA NO ATENDIMENTO AO CLIENTE', 'published', ['Atendimento com IA', 'Base de conhecimento', 'Respostas automáticas', 'Triagem de tickets', 'Pesquisas de satisfação', 'Agentes multicanal']],
  ['LIVES E ENCONTROS', 'published', ['Live de lançamento', 'Perguntas e respostas', 'Encontro de alunos', 'Masterclass ChatGPT', 'Masterclass Claude', 'Masterclass Agentes', 'Bate-papo com especialistas', 'Retrospectiva 2026']],
  ['TRILHA CARREIRA EM IA', 'draft', ['Mercado de IA', 'Portfólio em IA', 'Freelancer de IA', 'Consultoria em IA', 'Precificação de serviços', 'Prospecção de clientes', 'Entrevistas e vagas']],
  ['BÔNUS', 'draft', ['Templates de prompts', 'Biblioteca de ferramentas', 'Aulas extras', 'Lives antigas', 'Planner de estudos', 'Checklists']],
  ['teste interno', 'hidden', ['Produto de teste']],
];
const PRODUCT_STATES = ['published', 'published', 'published', 'published', 'draft', 'published', 'unlisted', 'published'];
const MODULE_NAMES = ['Boas-vindas', 'Fundamentos', 'Mão na massa', 'Projetos práticos', 'Estudos de caso', 'Encerramento'];
const LESSON_NAMES = ['Introdução', 'Visão geral', 'Configurando o ambiente', 'Primeiro exercício', 'Erros comuns', 'Boas práticas', 'Exemplo guiado', 'Exercício prático', 'Revisão', 'Materiais complementares'];
const VITRINES = (() => {
  const r = rng(2026);
  let pid = 4100;
  return VITRINE_DEFS.map(([name, status, prods], vi) => ({
    id: 'v' + (vi + 1), name, status,
    products: prods.map((p, pi) => {
      const st = status === 'hidden' ? 'hidden' : status === 'draft' ? (pi % 3 === 0 ? 'published' : 'draft') : PRODUCT_STATES[(vi + pi) % PRODUCT_STATES.length];
      const nMods = 2 + Math.floor(r() * 4);
      const modules = Array.from({ length: nMods }, (_, mi) => ({
        name: MODULE_NAMES[mi % MODULE_NAMES.length],
        status: mi === nMods - 1 && r() < .3 ? 'draft' : 'published',
        lessons: Array.from({ length: 2 + Math.floor(r() * 4) }, (_, li) => ({ name: `${li + 1}. ${LESSON_NAMES[(mi + li) % LESSON_NAMES.length]}`, status: r() < .12 ? 'draft' : 'published', min: 4 + Math.floor(r() * 24) })),
      }));
      const lessons = (name === 'teste interno') ? 0 : modules.reduce((a, m) => a + m.lessons.length, 0);
      return {
        id: 'p' + (pid++), name: p, vitrine: name, status: st, type: 'Cursos', modules, lessons,
        cert: r() < .55, exams: r() < .35, drip: r() < .4, free: vi === 0 || r() < .1,
        cover: r() < .85, offer: true, offerScore: (/^(PRIMEIROS PASSOS|BÔNUS|LIVES|MENTORIA)/.test(name) ? -1 : 0) + r(),
        students: Math.floor(80 + r() * 2400), completion: Math.floor(20 + r() * 70),
      };
    }),
  }));
})();
const ALL_PRODUCTS = VITRINES.flatMap((v) => v.products);
// Exatamente CANON.noOffer produtos ficam sem oferta (coerente com o atalho do dashboard).
[...ALL_PRODUCTS].sort((a, b) => a.offerScore - b.offerScore).slice(0, CANON.noOffer).forEach((p) => { p.offer = false; });
const findProduct = (id) => ALL_PRODUCTS.find((p) => p.id === id);

/* ---------- Índice de busca para a paleta ⌘K do Shell ---------- */
const DEMO_INDEX = ALL_PRODUCTS.flatMap((p) => {
  const base = '#/content/products?product=' + p.id;
  return [
    { type: 'PRODUTO', title: p.name, parent: 'Vitrine ' + p.vitrine.toUpperCase(), route: base },
    ...(p.lessons ? p.modules : []).flatMap((m, mi) => [
      { type: 'MÓDULO', title: `Módulo ${mi + 1} · ${m.name}`, parent: p.name, route: `${base}&module=${mi + 1}` },
      ...m.lessons.map((l) => ({ type: 'AULA', title: l.name.replace(/^\d+\.\s*/, ''), parent: `${p.name} › Módulo ${mi + 1} · ${m.name}`, route: `${base}&module=${mi + 1}` })),
    ]),
  ];
});
// Ligação viva lida pelo Shell: trilhas reais (PRODUTO → AULA) primeiro, depois o catálogo fictício.
export let catalogIndex = DEMO_INDEX;
let trailIndexAt = 0, trailIndexJob = null;
// Recarrega no máximo a cada 5 s; resolve true quando o índice mudou.
export function loadTrailIndex() {
  if (trailIndexJob) return trailIndexJob;
  if (Date.now() - trailIndexAt < 5000) return Promise.resolve(false);
  trailIndexJob = (async () => {
    try {
      const cat = await trails.fetchCatalog();
      const details = await Promise.all(cat.trails.map((t) => trails.fetchTrail(t.slug).then((r) => r.data).catch(() => null)));
      const live = cat.trails.flatMap((t, i) => {
        const name = trails.trailName(t);
        return [
          { type: 'PRODUTO', title: name, parent: 'Vitrine TRILHAS GOLDEN LIFE · ' + trails.PRODUCT_STATUS[t.status], route: trails.productsHref(t.slug) },
          ...(details[i]?.modules || []).map((m) => ({ type: 'AULA', title: `Aula ${m.number} · ${(m.i18n['pt-br'].title || '').trim() || 'Sem título'}`, parent: name, route: trails.productsHref(t.slug, m.number) })),
        ];
      });
      catalogIndex = [...live, ...DEMO_INDEX];
      trailIndexAt = Date.now();
      return true;
    } finally { trailIndexJob = null; }
  })();
  return trailIndexJob;
}

/* =====================================================================
   PRODUTOS (#/content/products)
   ===================================================================== */
const productsState = { q: '', estado: [], recursos: {}, pendentes: [], open: new Set(), liveOpen: true };
const PROD_FILTERS = [
  { key: 'estado', label: 'Estado', type: 'multi', options: [['published', 'Publicado'], ['draft', 'Rascunho'], ['unlisted', 'Não listado'], ['hidden', 'Oculto'], ['archived', 'Arquivado']] },
  { key: 'recursos', label: 'Recursos', type: 'groups', groups: [
    { key: 'cert', label: 'Certificado', options: [['all', 'Todos'], ['with', 'Com'], ['without', 'Sem']] },
    { key: 'exams', label: 'Exames', options: [['all', 'Todos'], ['with', 'Com'], ['without', 'Sem']] },
    { key: 'drip', label: 'Conteúdo por drip', options: [['all', 'Todos'], ['with', 'Com'], ['without', 'Sem']] },
    { key: 'access', label: 'Acesso', options: [['all', 'Todos'], ['free', 'Grátis']] },
  ] },
  { key: 'pendentes', label: 'Pendentes', type: 'multi', options: [['no_lessons', 'Sem aulas'], ['no_cover', 'Sem capa'], ['no_offer', 'Sem oferta']],
    // Com um único pendente, o próprio chip mostra quantos produtos há (ex.: "Sem oferta (107)").
    summary: (v, lab) => (v.length === 1 ? `${lab(v[0])} (${nf.format(ALL_PRODUCTS.filter((p) => pendingOf(p, v[0])).length)})` : '') },
];
const pendingOf = (p, k) => (k === 'no_lessons' ? !p.lessons : k === 'no_cover' ? !p.cover : !p.offer);
function productMatches(p, s) {
  if (s.estado.length && !s.estado.includes(p.status)) return false;
  const rc = s.recursos || {};
  for (const k of ['cert', 'exams', 'drip']) {
    if (rc[k] === 'with' && !p[k]) return false;
    if (rc[k] === 'without' && p[k]) return false;
  }
  if (rc.access === 'free' && !p.free) return false;
  for (const pend of s.pendentes) {
    if (pend === 'no_lessons' && p.lessons > 0) return false;
    if (pend === 'no_cover' && p.cover) return false;
    if (pend === 'no_offer' && p.offer) return false;
  }
  return true;
}
// Lê a query: pending=no_offer · estado=published,draft · res=cert:with,drip:without · q=… · open=<vitrineId>
function productsFromQuery(s, q) {
  const valid = (list, opts) => list.filter((v) => opts.some((o) => o[0] === v));
  s.q = q.get('q') || '';
  s.estado = valid(qList(q, 'estado'), PROD_FILTERS[0].options);
  s.pendentes = valid([...qList(q, 'pending'), ...q.getAll('pending[0]')], PROD_FILTERS[2].options);
  s.recursos = {};
  for (const pair of qList(q, 'res')) { const [k, v] = pair.split(':'); if (PROD_FILTERS[1].groups.some((g) => g.key === k && g.options.some((o) => o[0] === v))) s.recursos[k] = v; }
  const open = q.get('open');
  if (open && VITRINES.some((v) => v.id === open)) s.open.add(open);
  return open;
}
let productsListHash = '#/content/products'; // última lista (com filtros) — destino do "Voltar" do detalhe
const productsQuery = (s) => ({ q: s.q.trim(), estado: s.estado, pending: s.pendentes, res: Object.entries(s.recursos).filter(([, v]) => v && v !== 'all').map(([k, v]) => k + ':' + v) });

export function renderProducts(container) {
  const q = getQuery();
  if (q.get('view') === 'trash') return trashView(container, 'Produtos', 'content/products');
  const slug = q.get('trail');
  if (slug) return openTrailPage(container, slug, q);
  const pid = q.get('product');
  if (pid) {
    const p = findProduct(pid);
    if (!p) return notFound(container, 'Produto não encontrado', 'O produto pode ter sido excluído ou o link está incorreto.', 'content/products', 'Voltar para Produtos');
    return openProduct(container, p, q);
  }
  const focusVitrine = productsFromQuery(productsState, q);
  renderProductList(container, focusVitrine);
}
function renderProductList(container, focusVitrine) {
  const s = productsState;
  const listEl = el('div', { className: 'cat-vlist' });
  const expandBtn = btn('Expandir tudo', null, '', 'updown');
  const filtersActive = () => s.estado.length || s.pendentes.length || Object.values(s.recursos).some((v) => v && v !== 'all');

  // Trilhas reais que passam na busca/filtros (busca por nome, slug ou categoria; Estado e Pendentes).
  function liveVisible() {
    const list = live.catalog?.trails || [];
    const q = norm(s.q.trim());
    const vitrineHit = !q || norm('TRILHAS GOLDEN LIFE').includes(q);
    return list.filter((t) => {
      if (s.estado.length && !s.estado.includes(t.status)) return false;
      // Recursos (certificado, exames, drip, acesso) e "Sem oferta" não se aplicam às trilhas.
      if (Object.values(s.recursos).some((v) => v && v !== 'all') || s.pendentes.includes('no_offer')) return false;
      if (s.pendentes.includes('no_lessons') && (t.totalModuleCount ?? t.moduleCount) > 0) return false;
      if (s.pendentes.includes('no_cover') && t.image) return false;
      return vitrineHit || norm([trails.trailName(t), t.slug, t.i18n?.['pt-br']?.category].join(' ')).includes(q);
    });
  }
  function visible() {
    const q = norm(s.q.trim());
    const fa = filtersActive();
    const out = [];
    for (const v of VITRINES) {
      const vMatchQ = !q || norm(v.name).includes(q);
      let prods = v.products.filter((p) => productMatches(p, s));
      if (q && !vMatchQ) prods = prods.filter((p) => norm(p.name).includes(q));
      if ((q || fa) && !prods.length) continue;
      out.push({ v, prods, hit: (q && !vMatchQ) || fa });
    }
    return out;
  }
  // Busca/filtro por produto abre automaticamente as vitrines com resultado (o usuário ainda pode recolher).
  const refresh = () => { replaceQuery(productsQuery(s)); productsListHash = location.hash; if (s.q.trim() || filtersActive()) s.open = new Set(visible().filter((x) => x.hit).map((x) => x.v.id)); draw(); };
  function draw() {
    const rows = visible();
    const allOpen = rows.length && rows.every(({ v }) => s.open.has(v.id));
    expandBtn.replaceChildren(ico('updown', 15), allOpen ? 'Recolher tudo' : 'Expandir tudo');
    expandBtn.onclick = () => { for (const { v } of rows) allOpen ? s.open.delete(v.id) : s.open.add(v.id); draw(); };
    drawLive();
    const liveShown = live.status !== 'ready' || liveVisible().length > 0;
    if (!rows.length) {
      listEl.replaceChildren(liveShown ? emptyState('Nenhum produto de demonstração encontrado', 'Ajuste os filtros ou o termo de busca para ver as vitrines de demonstração.') : emptyState('Nenhum produto encontrado', 'Tente ajustar os filtros ou o termo de busca.',
        btn('Limpar busca e filtros', () => { s.open.clear(); location.hash = '#/content/products'; }, '', 'x')));
      return;
    }
    listEl.replaceChildren(...rows.map(({ v, prods }) => vitrineCard(v, prods, s.open.has(v.id))));
  }
  // Vitrine AO VIVO no topo (carregada de forma assíncrona).
  const liveEl = el('div', { className: 'cat-live-wrap' });
  function drawLive() {
    const q = s.q.trim(), fa = filtersActive();
    if (live.status === 'ready' && (q || fa) && !liveVisible().length) { liveEl.replaceChildren(); return; }
    const body = el('div', { className: 'cat-vbody', id: 'cat-vb-live' });
    const open = s.liveOpen || !!q || !!fa;
    const total = live.catalog?.trails.length ?? 0;
    const toggle = () => { s.liveOpen = !s.liveOpen; drawLive(); };
    const head = el('div', { className: 'cat-vhead', onclick: toggle },
      el('span', { className: 'cat-vthumb cat-live-thumb' }, ico('columns', 18)),
      el('div', { className: 'cat-vmain' },
        el('div', { className: 'cat-vname' }, 'TRILHAS GOLDEN LIFE', el('span', { className: 'cat-live', title: 'Dados reais: as alterações desta vitrine são salvas e aparecem no painel do aluno' }, el('span', { className: 'cat-live-dot', 'aria-hidden': 'true' }), 'Ao vivo')),
        el('div', { className: 'cat-vmeta' }, 'Vitrine', el('span', { className: 'cat-dot' }, '·'), live.status === 'ready' ? `${total} ${total === 1 ? 'produto' : 'produtos'}` : live.status === 'error' ? 'Indisponível' : 'Carregando…')),
      live.status === 'ready' && vitrineStatus(live.catalog.trails) ? trailPill(vitrineStatus(live.catalog.trails)) : null,
      el('button', { type: 'button', className: 'cat-iconbtn cat-chev' + (open ? ' open' : ''), 'aria-expanded': String(open), 'aria-controls': body.id, 'aria-label': (open ? 'Recolher ' : 'Expandir ') + 'TRILHAS GOLDEN LIFE', onclick: (e) => { e.stopPropagation(); toggle(); } }, ico('chevd', 17)));
    const card = el('section', { className: 'cat-vcard cat-vcard-live' + (open ? ' open' : ''), id: 'cat-v-live', 'aria-busy': live.status === 'loading' ? 'true' : null }, head);
    if (open) {
      if (live.status === 'loading' || live.status === 'idle') {
        body.append(...[0, 1, 2].map(() => el('div', { className: 'cat-prow cat-skel', 'aria-hidden': 'true' }, el('span', { className: 'cat-pthumb cat-skel-b' }), el('div', { className: 'cat-vmain' }, el('span', { className: 'cat-skel-b cat-skel-l' }), el('span', { className: 'cat-skel-b cat-skel-s' })))),
          el('p', { className: 'cat-sr', role: 'status' }, 'Carregando trilhas…'));
      } else if (live.status === 'error') {
        body.append(el('div', { className: 'cat-live-err', role: 'alert' }, el('div', {}, el('strong', {}, 'Não foi possível carregar as trilhas.'), el('div', { className: 'cat-vmeta' }, live.error)),
          btn('Tentar novamente', () => { loadLive(true).then(draw); draw(); }, '', 'updown')));
      } else {
        const list = liveVisible();
        body.append(...(list.length ? list.map(trailRow) : [el('div', { className: 'cat-prow cat-live-none' }, el('div', { className: 'cat-vmain cat-vmeta' }, 'Nenhuma trilha cadastrada. Use “Novo produto” para criar a primeira.'))]));
        if (live.catalog.invalidFiles?.length) body.append(el('div', { className: 'cat-prow cat-live-invalid', role: 'note' }, ico('help', 15, 'cat-muted'),
          el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-pname' }, `${live.catalog.invalidFiles.length} arquivo(s) de trilha com erro foram ignorados`), el('div', { className: 'cat-vmeta' }, live.catalog.invalidFiles.map((f) => f.file + ' — ' + f.message).join(' · ')))));
      }
      card.append(body);
    }
    liveEl.replaceChildren(card);
  }
  function trailRow(t) {
    const href = trails.productsHref(t.slug);
    const total = t.totalModuleCount ?? t.moduleCount;
    const name = trails.trailName(t);
    return el('div', { className: 'cat-prow', onclick: (e) => { if (!e.target.closest('.cat-popwrap,a')) location.hash = href; } },
      trailThumb(t),
      el('div', { className: 'cat-vmain' },
        el('a', { href, className: 'cat-pname' }, name),
        el('div', { className: 'cat-vmeta' }, el('span', { className: 'cat-kind' }, trails.KIND_NAMES[t.kind] || 'Trilha', el('span', { className: 'cat-dot' }, '·')), total ? `${total} ${total === 1 ? 'aula' : 'aulas'}` : 'Sem aulas',
          total ? [el('span', { className: 'cat-dot' }, '·'), `${t.moduleCount} ${t.moduleCount === 1 ? 'publicada' : 'publicadas'}`] : null)),
      trailPill(t.status),
      rowMenu('Ações da trilha ' + name, [
        ['Abrir', 'external', () => { location.hash = href; }],
        ['Editar trilha', 'pencil', () => { location.hash = trails.editorHref(t.slug); }],
        position(t) > 0 ? ['Mover para cima', 'arrowup', () => moveTrail(t, -1), 'Mover ' + name + ' para cima'] : null,
        position(t) < live.catalog.trails.length - 1 ? ['Mover para baixo', 'arrowdown', () => moveTrail(t, 1), 'Mover ' + name + ' para baixo'] : null,
        ...(t.status === 'archived' ? [['Restaurar', 'arrowup', () => trails.pendingEditFor(t.slug) ? notifyError('Há alterações não salvas desta trilha no editor. Salve ou descarte antes.') : liveAction(() => trails.restoreTrail(t.slug), 'Trilha restaurada como rascunho.', 'Restaurar esta trilha como rascunho? Ela continuará oculta até ser publicada.')]]
          : [['Arquivar', 'trash', () => trails.pendingEditFor(t.slug) ? notifyError('Há alterações não salvas desta trilha no editor. Salve ou descarte antes.') : liveAction(() => trails.archiveTrail(t.slug), 'Trilha arquivada.', 'Arquivar esta trilha? Ela deixará de aparecer na plataforma.')]]),
      ]),
      el('a', { href, className: 'cat-iconbtn', 'aria-label': 'Abrir trilha ' + name, title: 'Abrir trilha' }, ico('chevr', 16)));
  }
  // Ordem do catálogo: posição na lista COMPLETA (inclui arquivadas), independente de busca/filtros.
  const position = (t) => live.catalog.trails.findIndex((x) => x.slug === t.slug);
  async function moveTrail(t, offset) {
    const slugs = live.catalog.trails.map((x) => x.slug);
    const i = slugs.indexOf(t.slug), j = i + offset;
    if (i < 0 || j < 0 || j >= slugs.length) return;
    [slugs[i], slugs[j]] = [slugs[j], slugs[i]];
    try {
      // O servidor devolve o catálogo admin já reordenado: redesenha na hora.
      live.catalog = await trails.reorderTrails(slugs);
      live.status = 'ready';
      trailIndexAt = 0;
      draw();
      notify(`“${trails.trailName(t)}” agora é o ${j + 1}º produto da vitrine.`);
    } catch (error) {
      // 422 (lista de slugs desatualizada, ex.: trilha criada em outra aba) → recarrega a lista atual.
      notifyError('Ordem não alterada: ' + (error.errors?.[0]?.message || error.message) + ' A lista foi recarregada.');
      await loadLive(true); draw();
    }
  }
  async function liveAction(run, done, question) {
    if (!confirm(question)) return;
    try { await run(); notify(done); } catch (error) { notifyError(error.message); }
    await loadLive(true); draw();
  }
  const productHref = (p) => '#/content/products?product=' + p.id;
  function vitrineCard(v, prods, open) {
    const body = el('div', { className: 'cat-vbody', id: 'cat-vb-' + v.id });
    const toggle = () => { s.open.has(v.id) ? s.open.delete(v.id) : s.open.add(v.id); draw(); };
    const chev = el('button', { type: 'button', className: 'cat-iconbtn cat-chev' + (open ? ' open' : ''), 'aria-expanded': String(open), 'aria-controls': body.id, 'aria-label': (open ? 'Recolher ' : 'Expandir ') + v.name, onclick: (e) => { e.stopPropagation(); toggle(); } }, ico('chevd', 17));
    const headRow = el('div', { className: 'cat-vhead', onclick: toggle },
      el('span', { className: 'cat-vthumb' }, ico('columns', 18)),
      el('div', { className: 'cat-vmain' },
        el('div', { className: 'cat-vname' }, v.name.toUpperCase()),
        el('div', { className: 'cat-vmeta' }, 'Vitrine', el('span', { className: 'cat-dot' }, '·'), `${v.products.length} ${v.products.length === 1 ? 'produto' : 'produtos'}`)),
      statusPill(v.status), chev);
    const card = el('section', { className: 'cat-vcard' + (open ? ' open' : ''), id: 'cat-v-' + v.id }, headRow);
    if (open) {
      body.append(...prods.map((p) => el('div', { className: 'cat-prow', onclick: (e) => { if (!e.target.closest('.cat-popwrap,a')) location.hash = productHref(p); } },
        el('span', { className: 'cat-pthumb cat-g-' + (hashStr(p.name) % 5) }, ico('play', 15)),
        el('div', { className: 'cat-vmain' },
          el('a', { href: productHref(p), className: 'cat-pname' }, p.name),
          el('div', { className: 'cat-vmeta' }, p.type, el('span', { className: 'cat-dot' }, '·'), p.lessons ? `${p.lessons} aulas` : 'Sem aulas',
            // Marcadores só quando o filtro correspondente está ativo (no original a linha mostra só "Cursos · N aulas").
            s.pendentes.includes('no_offer') && !p.offer ? el('span', { className: 'cat-tagmini' }, 'Sem oferta') : null,
            s.pendentes.includes('no_cover') && !p.cover ? el('span', { className: 'cat-tagmini' }, 'Sem capa') : null,
            s.recursos.access === 'free' && p.free ? el('span', { className: 'cat-tagmini' }, 'Grátis') : null)),
        statusPill(p.status),
        rowMenu('Ações do produto ' + p.name, [['Abrir', 'external', () => { location.hash = productHref(p); }], ['Duplicar', 'copy', () => demo('a duplicação')], ['Mover para a lixeira', 'trash', () => demo('a exclusão')]]),
        el('a', { href: productHref(p), className: 'cat-iconbtn', 'aria-label': 'Abrir produto ' + p.name, title: 'Abrir produto' }, ico('chevr', 16)))));
      card.append(body);
    }
    return card;
  }
  const chips = el('div', { className: 'cat-fchips' }, ...PROD_FILTERS.map((d) => filterChip(d, s, refresh)));
  container.replaceChildren(
    el('div', { className: 'cat-page' },
      pageHead('Produtos', 'Gerencie seus produtos e conteúdos', [searchBox('Filtrar vitrines e produtos…', (v) => { s.q = v; refresh(); }, s.q), btn('Novo produto', openCreateTrail, 'cat-btn-primary', 'plus')]),
      tabsBar(CONTENT_TABS, 'content/products'),
      el('div', { className: 'cat-toolbar' }, chips, el('div', { className: 'cat-toolbar-r' }, expandBtn)),
      liveEl,
      el('div', { className: 'cat-demo-label' }, el('span', {}, 'Vitrines de demonstração'), el('span', { className: 'cat-vmeta' }, 'Dados fictícios usados em Alunos e Vendas · ações de escrita em modo demonstração')),
      listEl));
  productsListHash = location.hash;
  if (s.q.trim() || filtersActive()) s.open = new Set([...visible().filter((x) => x.hit).map((x) => x.v.id), ...(focusVitrine ? [focusVitrine] : [])]);
  draw();
  const flash = trails.takeFlash();
  if (flash) notify(flash);
  // Sempre busca a versão atual ao montar a tela; mostra o cache (se houver) enquanto carrega.
  loadLive(true).then(() => { if (container.isConnected) draw(); });
  if (focusVitrine) requestAnimationFrame(() => container.querySelector('#cat-v-' + focusVitrine)?.scrollIntoView({ block: 'start' }));
}

/* ---------- Detalhe do produto (§2.1.1) ---------- */
function openProduct(container, p, q) {
  const TABS = [['lessons', 'Aulas', 'play'], ['exams', 'Exames', 'award'], ['drip', 'Conteúdo por Drip', 'drip'], ['reports', 'Relatórios', 'columns']];
  let tab = TABS.some((t) => t[0] === q.get('tab')) ? q.get('tab') : 'lessons';
  const focusMod = Number(q.get('module')) - 1;
  const hasFocus = focusMod >= 0 && focusMod < p.modules.length;
  const open = new Set(hasFocus ? [focusMod] : p.modules.map((_, i) => i));
  const body = el('div');
  const tabs = el('nav', { className: 'cat-tabs', 'aria-label': 'Abas do produto' });
  function paintTabs() {
    tabs.replaceChildren(...TABS.map(([k, l, i]) => el('button', { type: 'button', className: 'cat-tab' + (k === tab ? ' active' : ''), 'aria-pressed': String(k === tab), onclick: () => { tab = k; replaceQuery({ product: p.id, tab: k === 'lessons' ? '' : k }); paintTabs(); draw(); } }, ico(i, 15), l)));
  }
  function draw() {
    if (tab === 'lessons') {
      const allOpen = open.size === p.modules.length;
      const mods = el('div', { className: 'cat-vlist' }, ...p.modules.map((m, i) => {
        const isOpen = open.has(i);
        const card = el('section', { className: 'cat-vcard' + (isOpen ? ' open' : '') + (hasFocus && i === focusMod ? ' cat-focus' : ''), id: 'cat-m-' + (i + 1) },
          el('div', { className: 'cat-vhead', onclick: () => { isOpen ? open.delete(i) : open.add(i); draw(); } },
            el('span', { className: 'cat-grip', title: 'Arrastar para reordenar' }, ico('grip', 15)),
            el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname cat-normal' }, `Módulo ${i + 1} · ${m.name}`), el('div', { className: 'cat-vmeta' }, `${m.lessons.length} aulas`)),
            statusPill(m.status),
            el('button', { type: 'button', className: 'cat-iconbtn cat-chev' + (isOpen ? ' open' : ''), 'aria-expanded': String(isOpen), 'aria-label': (isOpen ? 'Recolher ' : 'Expandir ') + m.name }, ico('chevd', 17))));
        if (isOpen) card.append(el('div', { className: 'cat-vbody' }, ...m.lessons.map((l) => el('div', { className: 'cat-prow cat-lesson' },
          el('span', { className: 'cat-grip' }, ico('grip', 14)), ico('play', 15, 'cat-muted'),
          el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-pname' }, l.name), el('div', { className: 'cat-vmeta' }, `Vídeo · ${l.min} min`)),
          statusPill(l.status),
          rowMenu('Ações da aula ' + l.name, [['Editar aula', 'pencil', () => demo('a edição da aula')], ['Mover para a lixeira', 'trash', () => demo('a exclusão')]])))));
        return card;
      }));
      body.replaceChildren(
        el('div', { className: 'cat-sechead' }, el('h2', {}, 'Módulos'), el('div', { className: 'cat-toolbar-r' },
          btn(allOpen ? 'Recolher tudo' : 'Expandir tudo', () => { if (allOpen) open.clear(); else p.modules.forEach((_, i) => open.add(i)); draw(); }, '', 'updown'),
          btn('Lixeira', () => notify('A lixeira de módulos está vazia.'), '', 'trash'),
          btn('Novo módulo', () => demo('a criação do módulo'), 'cat-btn-primary', 'plus'))),
        mods);
    } else if (tab === 'exams') {
      body.replaceChildren(p.exams
        ? el('div', { className: 'cat-vlist' }, el('section', { className: 'cat-vcard' }, el('div', { className: 'cat-vhead' }, ico('award', 18, 'cat-muted'),
          el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname cat-normal' }, 'Avaliação final — ' + p.name), el('div', { className: 'cat-vmeta' }, '10 questões · nota mínima 70%')), statusPill('published'))))
        : emptyState('Nenhum exame', 'Crie exames para avaliar o conhecimento dos seus alunos.', btn('Criar exame', () => demo('a criação do exame'), 'cat-btn-primary', 'plus')));
    } else if (tab === 'drip') {
      const used = SCHEDULES.filter((sc) => sc.products.includes(p.id));
      body.replaceChildren(used.length
        ? el('div', { className: 'cat-vlist' }, ...used.map((sc) => el('section', { className: 'cat-vcard' }, el('div', { className: 'cat-vhead', onclick: () => go('content/drip') },
          ico('drip', 18, 'cat-muted'), el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname cat-normal' }, sc.name), el('div', { className: 'cat-vmeta' }, 'Programação · criada em ' + sc.date)),
          pill(...(sc.inUse ? ['cat-pill-ok', 'Em uso'] : ['cat-pill-muted', 'Não utilizada'])), ico('chevr', 16, 'cat-muted')))))
        : emptyState('Sem programação de drip', 'Este produto libera todo o conteúdo imediatamente após a matrícula.', btn('Ir para Conteúdo por Drip', () => go('content/drip'))));
    } else {
      body.replaceChildren(el('div', { className: 'cat-kpis' },
        kpi('Alunos matriculados', nf.format(p.students)), kpi('Conclusão média', p.completion + '%'), kpi('Aulas', p.lessons), kpi('Certificados emitidos', nf.format(Math.round(p.students * p.completion / 300)))),
        el('p', { className: 'cat-note' }, 'Números fictícios para demonstração.'));
    }
  }
  paintTabs();
  draw();
  container.replaceChildren(el('div', { className: 'cat-page' },
    el('button', { type: 'button', className: 'cat-back', onclick: () => { location.hash = productsListHash; } }, ico('chevl', 15), 'Voltar para Produtos'),
    el('div', { className: 'cat-head' },
      el('div', {}, el('h1', {}, p.name), el('p', {}, `${p.type} · Vitrine ${p.vitrine.toUpperCase()}`, !p.offer ? el('span', { className: 'cat-tagmini' }, 'Sem oferta') : null)),
      el('div', { className: 'cat-head-right' }, statusPill(p.status), btn('Salvar', () => demo('a alteração do produto'), 'cat-btn-primary', 'save'))),
    tabs, body));
  if (hasFocus && tab === 'lessons') requestAnimationFrame(() => container.querySelector('#cat-m-' + (focusMod + 1))?.scrollIntoView({ block: 'center' }));
}
const kpi = (k, v) => el('div', { className: 'cat-kpi' }, el('div', { className: 'cat-kpi-v' }, String(v)), el('div', { className: 'cat-kpi-k' }, k));

/* =====================================================================
   TRILHAS GOLDEN LIFE — vitrine AO VIVO (dados reais de content/trails via API)
   ===================================================================== */
const live = { status: 'idle', catalog: null, error: '', job: null };
// Busca /api/catalog?drafts=1. force → ignora o cache (sempre ao montar a lista).
function loadLive(force = false) {
  if (live.job) return live.job;
  if (!force && live.status === 'ready') return Promise.resolve();
  if (!live.catalog) live.status = 'loading';
  live.job = trails.fetchCatalog()
    .then((cat) => { live.catalog = cat; live.status = 'ready'; live.error = ''; })
    .catch((error) => { if (!live.catalog) live.status = 'error'; live.error = error.message; notifyError('Trilhas: ' + error.message); })
    .finally(() => { live.job = null; trailIndexAt = 0; });
  return live.job;
}
const TRAIL_PILL = { published: ['cat-pill-ok', 'check'], draft: ['cat-pill-draft', 'pencil'], archived: ['cat-pill-muted', 'trash'] };
const trailPill = (st) => pill(TRAIL_PILL[st]?.[0] || 'cat-pill-muted', trails.PRODUCT_STATUS[st] || st, TRAIL_PILL[st]?.[1]);
const modulePill = (st) => pill(...(st === 'published' ? ['cat-pill-ok', 'Publicado', 'check'] : ['cat-pill-draft', 'Rascunho', 'pencil']));
// Selo da vitrine derivado das trilhas: publicado se houver alguma publicada; senão rascunho; senão arquivado.
const vitrineStatus = (list) => list.some((t) => t.status === 'published') ? 'published' : list.some((t) => t.status === 'draft') ? 'draft' : list.length ? 'archived' : null;
const liveTag = () => el('span', { className: 'cat-live', title: 'Dados reais: as alterações são salvas e aparecem no painel do aluno' }, el('span', { className: 'cat-live-dot', 'aria-hidden': 'true' }), 'Ao vivo');
function trailThumb(t) {
  const box = el('span', { className: 'cat-pthumb cat-trail-thumb cat-g-' + (hashStr(t.slug) % 5) });
  if (/^#[0-9a-f]{6}$/i.test(t.accent || '')) box.style.background = t.accent;
  if (t.image && /^[a-z0-9-]+\.(?:webp|png|svg)$/.test(t.image)) {
    const img = el('img', { src: '/assets/' + t.image, alt: '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', () => { img.remove(); box.append(ico('play', 15)); }, { once: true });
    box.append(img);
  } else box.append(ico('play', 15));
  return box;
}
function notifyError(text) {
  const n = document.querySelector('#notice');
  if (!n) return;
  clearTimeout(noticeTimer);
  n.className = 'error';
  n.textContent = text;
  noticeTimer = setTimeout(() => { if (n.textContent === text) { n.textContent = ''; n.className = ''; } }, 7000);
}
const fieldError = (id) => el('span', { id, className: 'cat-ferr', role: 'alert', hidden: true });
function showFieldError(input, node, message) {
  node.textContent = message || '';
  node.hidden = !message;
  if (message) { input.setAttribute('aria-invalid', 'true'); input.focus(); } else input.removeAttribute('aria-invalid');
}

/* ---------- "Novo produto" → cria uma trilha real (POST + PUT do nome) ---------- */
function openCreateTrail() {
  let slugTouched = false, busy = false;
  const name = el('input', { className: 'cat-input', name: 'name', required: true, maxlength: 120, autocomplete: 'off', 'aria-describedby': 'cat-new-name-err', placeholder: 'ex.: Notion com IA' });
  const slug = el('input', { className: 'cat-input cat-mono-in', name: 'slug', required: true, maxlength: 64, pattern: trails.SLUG_PATTERN_SOURCE, autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'cat-new-slug-hint cat-new-slug-err', placeholder: 'notion-com-ia' });
  const kind = el('select', { className: 'cat-select', name: 'kind' }, ...Object.entries(trails.KIND_NAMES).map(([v, l]) => el('option', { value: v }, l)));
  const nameErr = fieldError('cat-new-name-err'), slugErr = fieldError('cat-new-slug-err'), formErr = el('p', { className: 'cat-ferr', role: 'alert', hidden: true });
  name.addEventListener('input', () => { showFieldError(name, nameErr, ''); if (!slugTouched) { slug.value = trails.slugify(name.value); showFieldError(slug, slugErr, ''); } });
  slug.addEventListener('input', () => { slugTouched = slug.value !== ''; showFieldError(slug, slugErr, ''); });
  const submit = el('button', { type: 'submit', className: 'cat-btn cat-btn-primary' }, ico('plus', 15), 'Criar produto');
  let close = () => {};
  const form = el('form', { className: 'cat-mform', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    if (busy) return;
    formErr.hidden = true;
    const title = name.value.trim(), id = slug.value.trim();
    if (!title) return showFieldError(name, nameErr, 'Informe o nome do produto.');
    if (!trails.SLUG_PATTERN.test(id)) return showFieldError(slug, slugErr, 'Use só letras minúsculas, números e hífens (até 64), começando por letra ou número.');
    busy = true; submit.disabled = true; submit.lastChild.textContent = 'Criando…';
    let created;
    try { created = await trails.createTrail(id, kind.value); }
    catch (error) {
      busy = false; submit.disabled = false; submit.lastChild.textContent = 'Criar produto';
      const slugError = error.errors?.find((x) => x.path === '.slug');
      if (slugError) return showFieldError(slug, slugErr, slugError.message);
      formErr.textContent = error.errors?.length ? error.errors.map((x) => trails.errorLabel(null, x.path) + ' — ' + x.message).join(' · ') : error.message;
      formErr.hidden = false;
      return;
    }
    // Criada como rascunho; agora grava o nome pt-br com If-Match. Se algo impedir, abre o editor.
    const trail = structuredClone(created.data);
    trail.i18n['pt-br'].name = title;
    try {
      await trails.saveTrail(trail, created.etag);
      trails.setFlash('Produto criado como rascunho. Adicione as aulas e publique quando estiver pronto.');
      close();
      location.hash = trails.productsHref(id);
    } catch (error) {
      trails.setFlash('Trilha criada, mas o nome não foi salvo (' + error.message + '). Complete os dados no editor.');
      close();
      location.hash = trails.editorHref(id);
    }
  } },
    el('div', { className: 'cat-mbody' },
      el('p', { className: 'cat-mintro' }, 'O produto é criado como uma trilha real em rascunho, na vitrine TRILHAS GOLDEN LIFE. Ele só aparece para os alunos depois de publicado.'),
      el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Nome (pt-br)'), name, nameErr),
      el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Slug'), slug,
        el('span', { id: 'cat-new-slug-hint', className: 'cat-fhint' }, 'Identificador na URL do aluno (/paths?trail=…). Não pode ser alterado depois.'), slugErr),
      el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Tipo'), kind),
      formErr),
    el('div', { className: 'cat-ffoot' }, el('button', { type: 'button', className: 'cat-btn', onclick: () => close() }, 'Cancelar'), submit));
  close = openModal('Novo produto', [form]);
  name.focus();
}

/* ---------- Página da trilha (#/content/products?trail=<slug>) ---------- */
function openTrailPage(container, slug, q) {
  const st = { trail: null, etag: null, layout: null, busy: false, errors: [], conflict: '' };
  const focusNumber = Number(q.get('module')) || null;
  let focused = false;
  const back = () => { location.hash = productsListHash.includes('trail=') ? '#/content/products' : productsListHash; };
  const page = el('div', { className: 'cat-page cat-trailpage' });
  container.replaceChildren(page);
  page.append(el('button', { type: 'button', className: 'cat-back', onclick: back }, ico('chevl', 15), 'Voltar para Produtos'),
    el('div', { className: 'cat-head', 'aria-busy': 'true' }, el('div', {}, el('h1', {}, slug), el('p', {}, 'Carregando trilha…'))));

  const accept = (r) => { st.trail = r.data; st.etag = r.etag; st.layout = r.lastPublishedLayout; trailIndexAt = 0; };
  async function reload() {
    try { accept(await trails.fetchTrail(slug)); return true; }
    catch (error) {
      if (error.status === 404) { notFound(container, 'Trilha não encontrada', 'A trilha pode ter sido excluída ou o link está incorreto.', 'content/products', 'Voltar para Produtos'); trails.announceCrumb(slug); return false; }
      throw error;
    }
  }
  // Toda alteração: PUT da trilha inteira com If-Match. 409 → recarrega e avisa; 422 → lista legível.
  async function commit(change, done, { before } = {}) {
    if (st.busy || !st.trail || !guard()) return;
    const draft = structuredClone(st.trail);
    change(draft);
    if (before && !(await before(draft))) return;
    st.busy = true; paint();
    try {
      accept(await trails.saveTrail(draft, st.etag));
      st.errors = []; st.conflict = '';
      notify(done);
    } catch (error) {
      if (trails.isConflict(error)) {
        st.errors = [];
        st.conflict = 'Esta trilha foi alterada em outra aba ou no editor. Carregamos a versão atual — confira e refaça a alteração.';
        notifyError('Conflito de versão: a trilha foi recarregada.');
        await reload().catch((e) => notifyError(e.message));
      } else if (error.status === 422 && error.errors.length) {
        st.errors = error.errors.map((x) => ({ ...x, draft }));
        notifyError('A alteração não foi salva. Veja os itens indicados.');
      } else notifyError(error.message);
    } finally { st.busy = false; if (container.isConnected && st.trail) paint(); }
  }
  async function simple(run, done) {
    if (st.busy || !guard()) return;
    st.busy = true; paint();
    try { await run(); st.errors = []; st.conflict = ''; notify(done); await reload(); }
    catch (error) { notifyError(error.message); await reload().catch(() => {}); }
    finally { st.busy = false; if (container.isConnected && st.trail) paint(); }
  }
  const published = () => st.trail.status === 'published';
  // Edição pendente desta trilha no editor: as ações rápidas gravariam por cima (e o editor ficaria com versão velha).
  const PENDING_MSG = 'Há alterações não salvas desta trilha no editor. Salve ou descarte essa edição antes de usar as ações rápidas.';
  const guard = () => { if (!trails.pendingEditFor(slug)) return true; notifyError(PENDING_MSG); paint(); return false; };

  /* Ações da trilha */
  const publish = () => guard() && commit((t) => { t.status = 'published'; }, 'Trilha publicada. Ela já aparece no painel do aluno.',
    { before: (t) => trails.confirmRepublication(t, st.trail.status, st.layout) });
  const unpublish = () => { if (guard() && confirm('Voltar esta trilha para rascunho? Ela deixará de aparecer no painel do aluno.')) commit((t) => { t.status = 'draft'; }, 'Trilha de volta para rascunho.'); };
  const archive = () => { if (guard() && confirm('Arquivar esta trilha? Ela deixará de aparecer na plataforma.')) simple(() => trails.archiveTrail(slug), 'Trilha arquivada.'); };
  const restore = () => { if (guard() && confirm('Restaurar esta trilha como rascunho? Ela continuará oculta até ser publicada.')) simple(() => trails.restoreTrail(slug), 'Trilha restaurada como rascunho.'); };
  function destroy() {
    if (!guard()) return;
    const input = el('input', { className: 'cat-input cat-mono-in', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'cat-del-hint cat-del-err', placeholder: slug });
    const err = fieldError('cat-del-err');
    const go = el('button', { type: 'submit', className: 'cat-btn cat-btn-danger', disabled: true }, ico('trash', 15), 'Excluir definitivamente');
    input.addEventListener('input', () => { go.disabled = input.value.trim() !== slug; showFieldError(input, err, ''); });
    let close = () => {};
    const form = el('form', { className: 'cat-mform', onsubmit: async (e) => {
      e.preventDefault();
      if (input.value.trim() !== slug || go.disabled) return;
      go.disabled = true;
      try {
        await trails.deleteTrailPermanently(slug);
        trailIndexAt = 0; live.catalog = null; live.status = 'idle';
        trails.setFlash(`Trilha “${trails.trailName(st.trail)}” excluída definitivamente. Um backup ficou em content/.history/${slug}/.`);
        close();
        location.hash = '#/content/products';
      } catch (error) { go.disabled = false; showFieldError(input, err, error.message); }
    } },
      el('div', { className: 'cat-mbody' },
        el('p', { className: 'cat-mintro' }, 'A trilha ', el('strong', {}, trails.trailName(st.trail)), ' e todas as aulas serão removidas do catálogo. O arquivo é guardado como backup em content/.history, mas a ação não pode ser desfeita pelo painel.'),
        el('p', { className: 'cat-alert cat-alert-warn cat-alert-in' }, 'O identificador ', el('code', {}, slug), ' ficará bloqueado e não poderá ser usado por uma nova trilha — o progresso e os certificados dos alunos são ligados a ele.'),
        el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Digite o slug para confirmar'), input,
          el('span', { id: 'cat-del-hint', className: 'cat-fhint' }, 'Slug: ', el('code', {}, slug)), err)),
      el('div', { className: 'cat-ffoot' }, el('button', { type: 'button', className: 'cat-btn', onclick: () => close() }, 'Cancelar'), go));
    close = openModal('Excluir trilha definitivamente', [form]);
    input.focus();
  }

  /* Ações das aulas (módulos) — mesmas regras do editor (admin-trails.js) */
  const indexOf = (id) => st.trail.modules.findIndex((m) => m.id === id);
  const lessonTitle = (m) => (m.i18n['pt-br'].title || '').trim() || 'Sem título';
  async function toggleModule(m) {
    if (!guard()) return;
    const publishing = m.status !== 'published';
    if (!(await trails.confirmModuleChange(published(), publishing ? 'Publicar este módulo' : 'Despublicar este módulo', publishing ? 'Publicar módulo mesmo assim' : 'Despublicar módulo mesmo assim'))) return;
    commit((t) => { t.modules[indexOf(m.id)].status = publishing ? 'published' : 'draft'; }, publishing ? `Aula ${m.number} publicada.` : `Aula ${m.number} voltou para rascunho.`);
  }
  async function moveLesson(m, offset) {
    if (!guard()) return;
    if (!(await trails.confirmModuleChange(published(), 'Reordenar os módulos', 'Reordenar mesmo assim'))) return;
    commit((t) => trails.moveModule(t, indexOf(m.id), offset), 'Ordem das aulas atualizada.');
  }
  async function removeLesson(m) {
    if (!guard()) return;
    if (!(await trails.confirmModuleChange(published(), `Excluir a aula ${m.number} (“${lessonTitle(m)}”) e todas as etapas em todos os idiomas`, 'Excluir mesmo assim', { destructive: true }))) return;
    commit((t) => trails.removeModule(t, indexOf(m.id)), `Aula “${lessonTitle(m)}” excluída.`);
  }
  function addLesson() {
    if (!guard()) return;
    const title = el('input', { className: 'cat-input', maxlength: 160, autocomplete: 'off', placeholder: 'ex.: Primeiros passos' });
    let close = () => {};
    const form = el('form', { className: 'cat-mform', onsubmit: async (e) => {
      e.preventDefault();
      const value = title.value.trim();
      close();
      if (!(await trails.confirmModuleChange(published(), 'Adicionar um módulo', 'Adicionar mesmo assim', { append: true }))) return;
      commit((t) => { trails.newModule(t, value); }, 'Aula adicionada como rascunho. Abra o editor para criar as etapas.');
    } },
      el('div', { className: 'cat-mbody' },
        el('p', { className: 'cat-mintro' }, 'A aula entra no fim da trilha, como rascunho. Etapas, prática, quiz e traduções são preenchidos no editor.'),
        el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Título da aula (pt-br)'), title, el('span', { className: 'cat-fhint' }, 'Opcional — pode ser definido depois no editor.'))),
      el('div', { className: 'cat-ffoot' }, el('button', { type: 'button', className: 'cat-btn', onclick: () => close() }, 'Cancelar'), el('button', { type: 'submit', className: 'cat-btn cat-btn-primary' }, ico('plus', 15), 'Adicionar aula')));
    close = openModal('Adicionar aula', [form]);
    title.focus();
  }

  function errorsPanel() {
    if (trails.pendingEditFor(slug)) return el('section', { className: 'cat-alert cat-alert-warn', role: 'alert' },
      el('strong', {}, 'Edição pendente no editor'), el('p', {}, PENDING_MSG),
      el('div', { className: 'cat-alert-acts' },
        el('a', { href: trails.editorHref(slug), className: 'cat-btn' }, ico('pencil', 15), 'Voltar ao editor'),
        btn('Descartar edição pendente', () => { if (confirm('Descartar as alterações não salvas desta trilha no editor?')) { trails.discardPendingEdit(slug); notify('Edição pendente descartada.'); paint(); } }, 'cat-btn-ghost')));
    if (st.conflict) return el('section', { className: 'cat-alert cat-alert-warn', role: 'alert' }, el('strong', {}, 'Conflito de versão'), el('p', {}, st.conflict));
    if (!st.errors.length) return null;
    const draft = st.errors[0].draft;
    const number = trails.errorModuleNumber(draft, st.errors);
    return el('section', { className: 'cat-alert', role: 'alert' },
      el('strong', {}, `A alteração não foi salva — ${st.errors.length} ${st.errors.length === 1 ? 'problema' : 'problemas'} de validação`),
      el('ul', {}, ...st.errors.map((x) => el('li', {}, el('b', {}, trails.errorLabel(draft, x.path)), ' — ', x.message))),
      el('div', { className: 'cat-alert-acts' },
        el('a', { href: trails.editorHref(slug, number && st.trail.modules.some((m) => m.number === number) ? number : null), className: 'cat-btn' }, ico('pencil', 15), 'Corrigir no editor'),
        btn('Dispensar', () => { st.errors = []; paint(); }, 'cat-btn-ghost')));
  }

  function paint() {
    const t = st.trail, name = trails.trailName(t), b = st.busy;
    const total = t.modules.length, pub = t.modules.filter((m) => m.status === 'published').length;
    // Igual à página de produto: selo + botão principal + menu ⋯ com as demais ações.
    const locked = b || trails.pendingEditFor(slug);
    const primary = t.status === 'draft' ? btn('Publicar', publish, 'cat-btn-primary', 'check', { disabled: locked })
      : t.status === 'published' ? btn('Voltar para rascunho', unpublish, '', 'eyeoff', { disabled: locked })
      : btn('Restaurar', restore, 'cat-btn-primary', 'arrowup', { disabled: locked });
    const trailMenu = rowMenu('Ações da trilha ' + name, [
      ['Editar trilha', 'pencil', () => { location.hash = trails.editorHref(slug); }],
      t.status === 'published' ? ['Ver no painel do aluno ↗', 'external', () => window.open(trails.studentMapHref(slug), '_blank', 'noopener'), 'Ver no painel do aluno (abre em nova aba)'] : null,
      t.status === 'archived' ? null : ['Arquivar', 'trash', archive],
      t.status === 'archived' ? ['Excluir definitivamente', 'trash', destroy] : null,
    ]);
    const rows = t.modules.map((m, i) => {
      const steps = m.i18n['pt-br'].steps.length;
      const focus = focusNumber && m.number === focusNumber;
      const n = m.number, publishedLesson = m.status === 'published';
      return el('div', { className: 'cat-prow cat-lessonrow' + (focus ? ' cat-rowfocus' : ''), id: 'cat-aula-' + n },
        el('span', { className: 'cat-lnum', 'aria-hidden': 'true' }, String(n)),
        el('div', { className: 'cat-vmain' },
          el('a', { href: trails.editorHref(slug, n), className: 'cat-pname' }, el('span', { className: 'cat-sr' }, `Aula ${n}: `), lessonTitle(m)),
          el('div', { className: 'cat-vmeta' }, `Aula ${n}`, el('span', { className: 'cat-dot' }, '·'), `${steps} ${steps === 1 ? 'etapa' : 'etapas'}`)),
        modulePill(m.status),
        rowMenu(`Ações da aula ${n}`, [
          ['Editar', 'pencil', () => { location.hash = trails.editorHref(slug, n); }, `Editar aula ${n}`],
          [publishedLesson ? 'Despublicar' : 'Publicar', publishedLesson ? 'eyeoff' : 'check', () => toggleModule(m), `${publishedLesson ? 'Despublicar' : 'Publicar'} aula ${n}`],
          i > 0 ? ['Mover para cima', 'arrowup', () => moveLesson(m, -1), `Mover aula ${n} para cima`] : null,
          i < total - 1 ? ['Mover para baixo', 'arrowdown', () => moveLesson(m, 1), `Mover aula ${n} para baixo`] : null,
          ['Excluir', 'trash', () => removeLesson(m), `Excluir aula ${n}`],
        ]));
    });
    const summary = [trails.KIND_NAMES[t.kind] || 'Trilha', total ? `${total} ${total === 1 ? 'aula' : 'aulas'}` : 'Sem aulas', total ? `${pub} ${pub === 1 ? 'publicada' : 'publicadas'}` : null].filter(Boolean).join(' · ');
    page.replaceChildren(...[
      el('button', { type: 'button', className: 'cat-back', onclick: back }, ico('chevl', 15), 'Voltar para Produtos'),
      el('div', { className: 'cat-head' },
        el('div', { className: 'cat-trailtitle' }, trailThumb(t), el('div', {}, el('h1', {}, name),
          el('p', {}, summary, el('span', { className: 'cat-mono cat-trailslug' }, slug), t.status === 'archived' ? null : liveTag()))),
        el('div', { className: 'cat-head-right' }, trailPill(t.status), primary, trailMenu)),
      errorsPanel(),
      el('div', { className: 'cat-sechead' }, el('h2', {}, 'Aulas'), el('div', { className: 'cat-toolbar-r' },
        btn('Adicionar aula', addLesson, 'cat-btn-primary', 'plus', { disabled: locked }))),
      el('section', { className: 'cat-vcard open', 'aria-busy': b ? 'true' : null }, total
        ? el('div', { className: 'cat-vbody' }, ...rows)
        : el('div', { className: 'cat-empty cat-empty-in' }, el('div', { className: 'cat-empty-t' }, 'Nenhuma aula ainda'), el('div', { className: 'cat-empty-d' }, 'Adicione a primeira aula para começar a montar a trilha.'), btn('Adicionar aula', addLesson, 'cat-btn-primary', 'plus', { disabled: b }))),
      el('p', { className: 'cat-note' }, 'Cada alteração é salva na hora e reflete no painel do aluno somente para o que estiver publicado. O progresso dos alunos é contado pela posição das aulas publicadas.'),
    ].filter(Boolean));
    trails.announceCrumb(name);
    if (focusNumber && !focused) { focused = true; requestAnimationFrame(() => container.querySelector('#cat-aula-' + focusNumber)?.scrollIntoView({ block: 'center' })); }
  }

  reload().then((ok) => {
    if (!ok || !container.isConnected) return;
    paint();
    const flash = trails.takeFlash();
    const rawModule = q.get('module');
    if (rawModule && !st.trail.modules.some((m) => String(m.number) === rawModule)) notifyError(`Aula ${rawModule.slice(0, 24)} não existe nesta trilha.`);
    else if (flash) notify(flash);
  }).catch((error) => {
    page.replaceChildren(el('button', { type: 'button', className: 'cat-back', onclick: back }, ico('chevl', 15), 'Voltar para Produtos'),
      emptyState('Não foi possível carregar a trilha', error.message, btn('Tentar novamente', () => openTrailPage(container, slug, q), '', 'updown')));
  });
}

/* =====================================================================
   CONTEÚDO POR DRIP (#/content/drip)
   ===================================================================== */
const SCHEDULES = (() => {
  const r = rng(77);
  const names = ['MENTORIA GOLDEN 12M', 'TURMA CHATGPT · JANEIRO', 'TURMA CLAUDE · MARÇO', 'AGENTES DE IA · TURMA 3', 'LIBERAÇÃO SEMANAL · AUTOMAÇÃO', 'PLANO ANUAL — TRILHA COMPLETA', 'BÔNUS PROGRESSIVOS', 'DESAFIO 7 DIAS'];
  return names.map((name, i) => {
    const pool = ALL_PRODUCTS.filter((p) => p.lessons);
    const n = 1 + Math.floor(r() * 4);
    const products = Array.from(new Set(Array.from({ length: n }, () => pick(r, pool).id)));
    // Data coerente com o nome (TURMA … JANEIRO → janeiro; … MARÇO → março) e sempre no passado.
    const rm = Math.floor(r() * 11); const rd = 1 + Math.floor(r() * 27);
    const month = /JANEIRO/.test(name) ? 0 : /MARÇO/.test(name) ? 2 : Math.min(rm, APP_NOW.getMonth());
    const d = new Date(APP_NOW.getFullYear() - (month > APP_NOW.getMonth() ? 1 : 0), month, Math.min(rd, month === APP_NOW.getMonth() ? Math.max(1, APP_NOW.getDate() - 1) : rd), 9 + (i * 3) % 9, (i * 17) % 60);
    return { id: 's' + (i + 1), name, products, inUse: i < 6 ? r() < .85 : false, date: d.toLocaleDateString('pt-BR'), ts: +d };
  });
})();
const dripState = { q: '', uso: '', open: new Set() };
export function renderDrip(container) {
  if (getQuery().get('view') === 'trash') return trashView(container, 'Conteúdo por Drip', 'content/drip');
  const s = dripState;
  const listEl = el('div', { className: 'cat-vlist' });
  let draftQ = s.q;
  function draw() {
    const q = norm(s.q.trim());
    const rows = SCHEDULES.filter((sc) => (!q || norm(sc.name).includes(q) || sc.products.some((id) => norm(ALL_PRODUCTS.find((p) => p.id === id).name).includes(q))) &&
      (!s.uso || (s.uso === 'in_use') === sc.inUse));
    if (!rows.length) { listEl.replaceChildren(emptyState('Nenhuma programação encontrada', 'Tente outro termo de busca ou remova o filtro.')); return; }
    listEl.replaceChildren(...rows.map((sc) => {
      const open = s.open.has(sc.id);
      const toggle = () => { open ? s.open.delete(sc.id) : s.open.add(sc.id); draw(); };
      const card = el('section', { className: 'cat-vcard' + (open ? ' open' : '') },
        el('div', { className: 'cat-vhead', onclick: toggle },
          el('span', { className: 'cat-vthumb' }, ico('drip', 18)),
          el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname' }, sc.name), el('div', { className: 'cat-vmeta' }, `${sc.products.length} ${sc.products.length === 1 ? 'produto' : 'produtos'}`, el('span', { className: 'cat-dot' }, '·'), sc.date)),
          pill(...(sc.inUse ? ['cat-pill-ok', 'Em uso', 'check'] : ['cat-pill-muted', 'Não utilizada'])),
          el('button', { type: 'button', className: 'cat-iconbtn cat-chev' + (open ? ' open' : ''), 'aria-expanded': String(open), 'aria-label': (open ? 'Ocultar produtos de ' : 'Mostrar produtos de ') + sc.name, onclick: (e) => { e.stopPropagation(); toggle(); } }, ico('chevd', 17))));
      if (open) {
        card.append(el('div', { className: 'cat-vbody' }, ...sc.products.map((id) => {
          const p = ALL_PRODUCTS.find((x) => x.id === id);
          const cfg = el('div', { className: 'cat-dripcfg', hidden: true });
          const row = el('div', { className: 'cat-prow' },
            el('span', { className: 'cat-pthumb cat-g-' + (hashStr(p.name) % 5) }, ico('play', 15)),
            el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-pname' }, p.name), el('div', { className: 'cat-vmeta' }, p.vitrine.toUpperCase(), el('span', { className: 'cat-dot' }, '·'), `${p.modules.length} módulos`)),
            btn('Configurar conteúdos', (e) => { e.stopPropagation(); cfg.hidden = !cfg.hidden; if (!cfg.hidden && !cfg.firstChild) buildDripCfg(cfg, p); }, '', 'clock', { 'aria-label': 'Configurar conteúdos de ' + p.name }));
          return el('div', { className: 'cat-dripitem' }, row, cfg);
        })));
      }
      return card;
    }));
  }
  const usoChip = filterChip({ key: 'uso', label: 'Uso', type: 'single', options: [['in_use', 'Em uso'], ['unused', 'Não utilizada']] }, s, draw);
  const input = el('input', { type: 'search', placeholder: 'Buscar programações', 'aria-label': 'Buscar programações', value: s.q, oninput: (e) => { draftQ = e.target.value; if (!draftQ) { s.q = ''; draw(); } }, onkeydown: (e) => { if (e.key === 'Enter') { s.q = draftQ; draw(); } } });
  container.replaceChildren(el('div', { className: 'cat-page' },
    pageHead('Conteúdo por Drip', 'Crie programações e defina quando os conteúdos ficam disponíveis para cada grupo de alunos.', btn('Nova programação', () => demo('a nova programação'), 'cat-btn-primary', 'plus')),
    tabsBar(CONTENT_TABS, 'content/drip'),
    el('div', { className: 'cat-toolbar' },
      el('div', { className: 'cat-inline' }, el('label', { className: 'cat-search' }, ico('search', 15), input), btn('Buscar', () => { s.q = draftQ; draw(); }), usoChip)),
    listEl));
  draw();
}
function buildDripCfg(box, p) {
  const opts = [['now', 'Imediatamente'], ['days', 'Dias após a matrícula'], ['date', 'Em data fixa']];
  box.append(el('div', { className: 'cat-ftitle' }, 'Liberação dos módulos de ', el('strong', {}, p.name)));
  p.modules.forEach((m, i) => {
    const days = el('input', { type: 'number', min: '0', value: String(i * 7), className: 'cat-numin', 'aria-label': 'Dias para ' + m.name });
    const date = el('input', { type: 'date', value: '2027-01-0' + Math.min(9, i + 1), className: 'cat-numin', hidden: true, 'aria-label': 'Data para ' + m.name });
    const sel = el('select', { className: 'cat-select', 'aria-label': 'Regra de liberação de ' + m.name, onchange: () => { days.hidden = sel.value !== 'days'; date.hidden = sel.value !== 'date'; } },
      ...opts.map(([v, l]) => el('option', { value: v, selected: (i === 0 ? v === 'now' : v === 'days') || null }, l)));
    if (i === 0) days.hidden = true;
    box.append(el('div', { className: 'cat-cfgrow' }, el('span', { className: 'cat-cfgname' }, `Módulo ${i + 1} · ${m.name}`), sel, days, date));
  });
  box.append(el('div', { className: 'cat-ffoot' }, btn('Salvar liberação', () => demo('a programação de liberação'), 'cat-btn-primary')));
}

/* =====================================================================
   BANNERS (#/content/banners)
   ===================================================================== */
const BANNERS = [
  { id: 'b1', name: 'Boas-vindas — Golden Life Academy', type: 'Banner completo', status: 'published', g: 0 },
  { id: 'b2', name: 'Lançamento: Agentes de IA', type: 'Banner completo', status: 'published', g: 1 },
  { id: 'b3', name: 'Mentoria Golden 12M — inscrições', type: 'Banner completo', status: 'draft', g: 2 },
  { id: 'b4', name: 'Desafio 7 dias com ChatGPT', type: 'Banner completo', status: 'published', g: 3 },
  { id: 'b5', name: 'Black Friday (rascunho)', type: 'Banner completo', status: 'draft', g: 4 },
];
const bannersState = { q: '', estado: [] };
export function renderBanners(container) {
  const q = getQuery();
  if (q.get('view') === 'trash') return trashView(container, 'Banners', 'content/banners');
  const bid = q.get('id');
  if (bid === 'novo') return openBanner(container, { id: 'novo', name: '', type: 'Banner completo', status: 'draft', g: 0 });
  if (bid) {
    const b = BANNERS.find((x) => x.id === bid);
    return b ? openBanner(container, b) : notFound(container, 'Banner não encontrado', 'O banner pode ter sido excluído ou o link está incorreto.', 'content/banners', 'Voltar para Banners');
  }
  const s = bannersState;
  const listEl = el('div', { className: 'cat-blist' });
  let dragId = null;
  function draw() {
    const q = norm(s.q.trim());
    const rows = BANNERS.filter((b) => (!q || norm(b.name).includes(q)) && (!s.estado.length || s.estado.includes(b.status)));
    if (!rows.length) { listEl.replaceChildren(emptyState('Nenhum banner encontrado', 'Ajuste a busca ou os filtros.')); return; }
    const canDrag = !q && !s.estado.length;
    listEl.replaceChildren(...rows.map((b, i) => {
      const row = el('div', { className: 'cat-brow', draggable: canDrag ? 'true' : null, 'data-id': b.id },
        el('span', { className: 'cat-grip' + (canDrag ? '' : ' off'), title: canDrag ? 'Arrastar para reordenar' : 'Limpe a busca/filtros para reordenar', 'aria-label': 'Arrastar banner ' + b.name }, ico('grip', 16)),
        el('span', { className: 'cat-border' }, String(i + 1)),
        el('span', { className: 'cat-bthumb cat-g-' + b.g }, el('span', {}, b.name.split(/[—:(]/)[0].trim())),
        el('div', { className: 'cat-vmain' }, el('a', { href: '#/content/banners?id=' + b.id, className: 'cat-pname' }, b.name), el('div', { className: 'cat-vmeta' }, b.type)),
        statusPill(b.status),
        canDrag ? el('span', { className: 'cat-movebtns' },
          el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': 'Mover ' + b.name + ' para cima', disabled: i === 0 || null, onclick: () => move(b.id, -1) }, ico('arrowup', 14)),
          el('button', { type: 'button', className: 'cat-iconbtn cat-rot', 'aria-label': 'Mover ' + b.name + ' para baixo', disabled: i === rows.length - 1 || null, onclick: () => move(b.id, 1) }, ico('arrowup', 14))) : null,
        el('a', { href: '#/content/banners?id=' + b.id, className: 'cat-iconbtn', 'aria-label': 'Abrir banner ' + b.name, title: 'Abrir banner' }, ico('chevr', 16)));
      if (canDrag) {
        row.addEventListener('dragstart', (e) => { dragId = b.id; row.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.id); });
        row.addEventListener('dragend', () => { dragId = null; row.classList.remove('dragging'); });
        row.addEventListener('dragover', (e) => { if (dragId && dragId !== b.id) { e.preventDefault(); row.classList.add('over'); } });
        row.addEventListener('dragleave', () => row.classList.remove('over'));
        row.addEventListener('drop', (e) => {
          e.preventDefault(); row.classList.remove('over');
          const from = BANNERS.findIndex((x) => x.id === dragId); const to = BANNERS.findIndex((x) => x.id === b.id);
          if (from < 0 || to < 0) return;
          BANNERS.splice(to, 0, BANNERS.splice(from, 1)[0]);
          draw(); notify('Ordem dos banners atualizada (modo demonstração — não será salva).');
        });
      }
      return row;
    }));
  }
  function move(id, d) {
    const i = BANNERS.findIndex((x) => x.id === id); const j = i + d;
    if (j < 0 || j >= BANNERS.length) return;
    [BANNERS[i], BANNERS[j]] = [BANNERS[j], BANNERS[i]];
    draw(); notify('Ordem dos banners atualizada (modo demonstração — não será salva).');
  }
  container.replaceChildren(el('div', { className: 'cat-page' },
    pageHead('Banners', 'Gerencie os banners da plataforma', btn('Novo banner', () => { location.hash = '#/content/banners?id=novo'; }, 'cat-btn-primary', 'plus')),
    tabsBar(CONTENT_TABS, 'content/banners'),
    el('div', { className: 'cat-toolbar' },
      el('div', { className: 'cat-inline' }, searchBox('Buscar banners…', (v) => { s.q = v; draw(); }, s.q),
        filterChip({ key: 'estado', label: 'Estado', type: 'multi', options: [['published', 'Publicado'], ['draft', 'Rascunho']] }, s, draw)),
      el('div', { className: 'cat-toolbar-r cat-muted' }, 'Arraste para definir a ordem de exibição')),
    listEl));
  draw();
}

/* ---------- Editar banner (§2.3.1) ---------- */
function openBanner(container, b) {
  const isNew = b.id === 'novo';
  const field = (label, control, hint) => el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, label), control, hint ? el('span', { className: 'cat-hint' }, hint) : null);
  const radios = (name, opts, val) => el('div', { className: 'cat-seg', role: 'radiogroup', 'aria-label': name }, ...opts.map(([v, l]) => {
    const b2 = el('button', { type: 'button', 'data-v': v, className: v === val ? 'on' : '', onclick: (e) => { for (const x of e.currentTarget.parentElement.children) x.classList.toggle('on', x === e.currentTarget); e.currentTarget.parentElement.dispatchEvent(new CustomEvent('seg', { detail: v })); } }, l);
    return b2;
  }));
  const color = (label, val) => el('label', { className: 'cat-color' }, el('input', { type: 'color', value: val, 'aria-label': label, oninput: (e) => { e.target.nextElementSibling.textContent = e.target.value.toUpperCase(); paintPreview(); } }), el('code', {}, val.toUpperCase()), el('span', {}, label));
  const toggle = (label, on = false) => el('label', { className: 'cat-switch' }, el('input', { type: 'checkbox', checked: on || null }), el('span', { className: 'cat-sw' }), label);
  const upload = (label, hint) => {
    const name = el('span', { className: 'cat-upname' }, 'Arraste um arquivo ou clique para enviar');
    const input = el('input', { type: 'file', accept: 'image/*', className: 'cat-hidden-file', onchange: (e) => { name.textContent = e.target.files[0] ? e.target.files[0].name + ' (não será enviado)' : 'Arraste um arquivo ou clique para enviar'; } });
    return field(label, el('span', { className: 'cat-drop' }, ico('upload', 18), name, input), hint);
  };
  const section = (n, title, ...kids) => el('section', { className: 'cat-formsec' }, el('div', { className: 'cat-formsec-h' }, el('span', { className: 'cat-step' }, String(n)), el('h2', {}, title)), el('div', { className: 'cat-formsec-b' }, ...kids));

  const nameIn = el('input', { type: 'text', className: 'cat-input', value: b.name, placeholder: 'Ex.: Lançamento de novo curso' });
  const titleIn = el('input', { type: 'text', className: 'cat-input', value: isNew ? '' : b.name.split(/[—:(]/)[0].trim(), oninput: () => paintPreview() });
  const textIn = el('textarea', { className: 'cat-input', rows: '3', oninput: () => paintPreview() }, isNew ? '' : 'Aprenda a usar inteligência artificial no seu dia a dia com aulas práticas.');
  const btnTextIn = el('input', { type: 'text', className: 'cat-input', value: 'Quero começar', oninput: () => paintPreview() });
  const colors = [color('Texto', '#0D0D0D'), color('Fundo', '#F2D387'), color('Texto ao passar o cursor', '#FFFFFF'), color('Fundo ao passar o cursor', '#B38653')];
  const urlField = field('Endereço de destino', el('input', { type: 'url', className: 'cat-input', placeholder: 'https://exemplo.com/pagina' }));
  const prodField = field('Produto', el('select', { className: 'cat-select' }, ...ALL_PRODUCTS.filter((p) => p.lessons).map((p) => el('option', {}, `${p.vitrine.toUpperCase()} — ${p.name}`))));
  const targetField = field('Abrir link em', radios('Abrir link em', [['same', 'Mesma janela'], ['new', 'Nova aba']], 'new'));
  const actionSeg = radios('Ao clicar no banner', [['none', 'Não fazer nada'], ['product', 'Abrir um produto'], ['url', 'Abrir uma página externa']], 'product');
  const syncAction = (v) => { prodField.hidden = v !== 'product'; urlField.hidden = v !== 'url'; targetField.hidden = v !== 'url'; };
  actionSeg.addEventListener('seg', (e) => syncAction(e.detail));
  syncAction('product');

  const preview = el('div', { className: 'cat-bprev cat-g-' + b.g });
  function paintPreview() {
    const [ct, cb, cht, chb] = colors.map((c) => c.querySelector('input').value);
    const pb = el('span', { className: 'cat-prevbtn', style: `color:${ct};background:${cb}` }, btnTextIn.value || 'Botão');
    pb.addEventListener('mouseenter', () => { pb.style.color = cht; pb.style.background = chb; });
    pb.addEventListener('mouseleave', () => { pb.style.color = ct; pb.style.background = cb; });
    preview.replaceChildren(el('div', { className: 'cat-prevtxt' }, el('strong', {}, titleIn.value || 'Título do banner'), el('p', {}, textIn.value || 'Texto de apoio do banner.'), pb));
  }
  const status = statusPill(b.status);
  container.replaceChildren(el('div', { className: 'cat-page cat-form' },
    el('button', { type: 'button', className: 'cat-back', onclick: () => { location.hash = '#/content/banners'; } }, ico('chevl', 15), 'Voltar para Banners'),
    el('div', { className: 'cat-head' }, el('div', {}, el('h1', {}, isNew ? 'Novo banner' : 'Editar banner'), el('p', {}, isNew ? 'Preencha os campos e publique quando estiver pronto.' : b.name)),
      el('div', { className: 'cat-head-right' }, status, btn('Salvar rascunho', () => demo('o rascunho do banner'), '', 'save'), btn('Publicar', () => demo('a publicação do banner'), 'cat-btn-primary', 'upload'))),
    el('div', { className: 'cat-formgrid' },
      el('div', {},
        section(1, 'Identificação e formato', field('Nome', nameIn, 'Uso interno — não aparece para os alunos.')),
        section(2, 'Ação ao clicar', field('Ao clicar no banner', actionSeg), prodField, urlField, targetField),
        section(3, 'Conteúdo do banner',
          upload('Logo', 'PNG de até 300 KB, formato horizontal.'),
          field('Título', titleIn), field('Texto', textIn), toggle('Mostrar sombra nos textos', true),
          field('Texto do botão', btnTextIn),
          el('div', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Cores do botão'), el('div', { className: 'cat-colors' }, ...colors))),
        section(4, 'Imagens de fundo',
          el('div', { className: 'cat-two' }, upload('Imagem para desktop', 'JPG até 800 KB · 1920×1080 (16:9)'), upload('Imagem para celular', 'JPG até 800 KB · 600×1050 (4:7)'))),
        section(5, 'Vídeo de fundo (opcional)',
          field('URL do vídeo', el('input', { type: 'url', className: 'cat-input', placeholder: 'https://vimeo.com/…' })),
          field('URL do vídeo para celular', el('input', { type: 'url', className: 'cat-input', placeholder: 'https://vimeo.com/…' })),
          toggle('Mostrar sobreposição do vídeo'),
          el('div', { className: 'cat-two' }, field('Som', radios('Som', [['off', 'Sem som'], ['on', 'Com som']], 'off')), field('Ao terminar', radios('Ao terminar', [['stop', 'Parar'], ['loop', 'Repetir']], 'loop')))),
        section(6, 'Aparência',
          el('div', { className: 'cat-two' }, field('Altura do banner (%)', el('input', { type: 'number', className: 'cat-input', value: '70', min: '30', max: '100' })),
            field('Cor do menu sobre o banner', el('select', { className: 'cat-select' }, el('option', {}, 'Claro'), el('option', {}, 'Escuro')))),
          toggle('Mostrar degradê inferior', true),
          field('Reduzir conteúdo durante o vídeo', radios('Reduzir conteúdo durante o vídeo', [['off', 'Desativado'], ['on', 'Ativado']], 'off')))),
      el('aside', { className: 'cat-prevcol' }, el('div', { className: 'cat-sticky' }, el('div', { className: 'cat-flabel' }, 'Pré-visualização'), preview, el('p', { className: 'cat-note' }, 'Passe o mouse no botão para ver as cores de hover.'))))));
  paintPreview();
  window.scrollTo(0, 0);
}

/* =====================================================================
   Dados fictícios — alunos
   ===================================================================== */
const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Giovana', 'Heitor', 'Iara', 'Júlio', 'Larissa', 'Mateus', 'Natália', 'Otávio', 'Paula', 'Renato', 'Sabrina', 'Tomás', 'Valéria', 'Wesley', 'Yasmin', 'Zeca', 'Bianca', 'Caio', 'Débora', 'Emanuel', 'Flávia', 'Gustavo', 'Helena', 'Igor', 'Joana', 'Kléber', 'Lívia', 'Murilo', 'Nara', 'Pietra', 'Raul', 'Simone', 'Tainá', 'Vinícius',
  'Alice', 'Arthur', 'Beatriz', 'Benício', 'Cecília', 'Davi', 'Eduarda', 'Enzo', 'Fernanda', 'Gabriel', 'Isabela', 'Lorenzo', 'Laura', 'Miguel', 'Manuela', 'Nicolas', 'Olívia', 'Pedro', 'Rafaela', 'Samuel', 'Sofia', 'Theo', 'Vitória', 'Bernardo', 'Lara', 'Heloísa', 'Rodrigo', 'Camila', 'Leonardo', 'Mariana', 'Felipe', 'Juliana', 'Henrique', 'Luana', 'Daniel', 'Priscila', 'André', 'Talita', 'Marcelo', 'Renata'];
const LAST = ['Andrade', 'Barbosa', 'Cardoso', 'Duarte', 'Esteves', 'Fontes', 'Guimarães', 'Holanda', 'Leme', 'Macedo', 'Nogueira', 'Oliveira', 'Paiva', 'Quintana', 'Rezende', 'Sampaio', 'Toledo', 'Valente', 'Xavier', 'Zanetti', 'Bastos', 'Coutinho', 'Moura', 'Siqueira',
  'Albuquerque', 'Araújo', 'Batista', 'Campos', 'Castro', 'Correia', 'Dias', 'Farias', 'Freitas', 'Gomes', 'Lacerda', 'Lima', 'Lopes', 'Martins', 'Medeiros', 'Monteiro', 'Pereira', 'Peixoto', 'Pinheiro', 'Ramos', 'Ribeiro', 'Rocha', 'Teixeira', 'Vasconcelos', 'Vieira', 'Brandão'];
const TAGS = [
  { id: 't1', name: 'MENTORIA GOLDEN 12M' }, { id: 't2', name: 'TURMA CHATGPT · JANEIRO' }, { id: 't3', name: 'TURMA CLAUDE · MARÇO' },
  { id: 't4', name: 'AGENTES DE IA · TURMA 3' }, { id: 't5', name: 'LIBERAÇÃO SEMANAL · AUTOMAÇÃO' }, { id: 't6', name: 'PLANO ANUAL — TRILHA COMPLETA' },
  { id: 't7', name: 'BÔNUS PROGRESSIVOS' }, { id: 't8', name: 'DESAFIO 7 DIAS' }, { id: 't9', name: 'VIP' }, { id: 't10', name: 'REEMBOLSO SOLICITADO' },
];
// Entregas dos alunos = MESMOS rótulos das ofertas de Vendas › Entregas (ops casa por rótulo → a venda inicial de cada aluno pago).
const DELIVERIES = [['d1', '🔴 Pacote IA Completo · Anual – Hotmart'], ['d2', '🟣 Pacote IA Completo · Mensal – Stripe'], ['d3', '🔴 Pacote IA Completo · Mensal – Hotmart'], ['d4', '🟣 Pacote IA Completo · Anual – Stripe'], ['d5', '🔴 ChatGPT na prática – Hotmart'], ['d6', '🟢 Acesso cortesia']];
// Entrega → etiqueta aplicada automaticamente (etiquetas espelham as programações de drip).
const DELIVERY_TAG = { d1: 't6', d2: 't5', d3: 't5', d4: 't6', d5: 't2', d6: 't7' };
// BASE INTEIRA (CANON.students alunos), 100% determinística: identidade, faixa de acesso e pontos dependem SÓ da semente
// e do índice — nunca do relógio. Cada aluno guarda OFFSETS em minutos (co = cadastro, mins = último acesso, "há N min");
// o relógio (APP_NOW) só converte offsets em horários exibidos. Robusto a qualquer instante (inclusive 00:00 do dia 1).
const DAY_MIN = 1440;
// Faixas de último acesso em janelas MÓVEIS de 24h (dia d = há d×24h … (d+1)×24h), as mesmas do "há N dias" da lista:
// Hoje · Ontem · 2–7 · 8–14 · 15–30 dias = metrics.access30d.buckets; acesso há mais de 30 dias = o resto; nunca = CANON.neverAccessed.
const daysAgo = (mins) => (mins == null ? null : Math.floor(mins / DAY_MIN));
const ACCESS_BUCKETS = (() => {
  const b = metrics.access30d.buckets.map((x) => x.count);
  const ranges = [[1, DAY_MIN - 1], [DAY_MIN, 2 * DAY_MIN - 1], [2 * DAY_MIN, 8 * DAY_MIN - 1], [8 * DAY_MIN, 15 * DAY_MIN - 1], [15 * DAY_MIN, 31 * DAY_MIN - 1]];
  const out = ranges.map(([lo, hi], i) => ({ lo, hi, n: b[i] }));
  out.push({ lo: 31 * DAY_MIN, hi: Infinity, n: CANON.students - CANON.neverAccessed - b.reduce((a, c) => a + c, 0) });
  return out;
})();
// Calendário de referência da base (data do retrato do CANON). Os cadastros por mês batem com o gráfico do dashboard
// durante todo esse dia (há 1 dia de folga em cada virada de mês); as janelas de 30 dias batem a qualquer momento.
const SNAP = new Date(2026, 11, 5);
const BASE_START = new Date(2025, 0, 6); // = PLATFORM_START (admin-scr-admin.js): nenhum cadastro antes do início da plataforma
const PRODUCT_VITRINE = new Map(ALL_PRODUCTS.map((p) => [p.id, p.vitrine]));
// Produtos liberados por entrega (mesma regra de Vendas › Entregas): Pacote = todas as vitrines publicadas; ChatGPT = a vitrine dele.
const LIVE_VITRINES = VITRINES.filter((v) => v.status === 'published');
const vitProducts = (vits) => vits.flatMap((v) => v.products.filter((p) => p.status !== 'hidden').map((p) => p.id));
const PACK_PRODUCTS = vitProducts(LIVE_VITRINES);
const DELIVERY_PRODUCTS = { d1: PACK_PRODUCTS, d2: PACK_PRODUCTS, d3: PACK_PRODUCTS, d4: PACK_PRODUCTS, d5: vitProducts(VITRINES.filter((v) => v.name === 'CHATGPT NA PRÁTICA')) };
const STUDENTS = (() => {
  const N = CANON.students;
  const r = rng(13028);
  const visible = ALL_PRODUCTS.filter((p) => p.status !== 'hidden');
  const FN = FIRST.map(norm), LN = LAST.map(norm);
  const slug = (s) => s.replace(/[^a-z]/g, '');

  // 1) Cadastro (offset em minutos, crescente com o índice). Mês do retrato = CANON.newThisMonth; 11 meses anteriores =
  //    registrations12m.newRegistrations; últimos 30 dias = CANON.new4w; 30 dias anteriores = new4w / (1 + last4wDeltaPct);
  //    o resto entre BASE_START e o 12º mês.
  const reg = metrics.registrations12m;
  const offOf = (t) => (SNAP.getTime() - t) / 60000;
  const mStart = (k) => new Date(SNAP.getFullYear(), SNAP.getMonth() - k, 1).getTime();
  const c1 = 30 * DAY_MIN, c2 = 60 * DAY_MIN;
  const need = { 1: reg.last4wNew, 2: Math.round(reg.last4wNew / (1 + reg.last4wDeltaPct / 100)), 0: Infinity };
  const winOf = (a) => (a < c1 ? 1 : a < c2 ? 2 : 0);
  const pieces = [];
  for (let k = 0; k < 12; k++) {
    const a0 = k === 0 ? 20 : offOf(mStart(k - 1)) + DAY_MIN, b0 = offOf(mStart(k));
    const n = k === 0 ? CANON.newThisMonth : reg.newRegistrations[(SNAP.getMonth() - k + 12) % 12];
    const cuts = [a0, ...[c1, c2].filter((c) => c > a0 && c < b0), b0];
    const parts = [];
    for (let j = 0; j < cuts.length - 1; j++) parts.push({ a: cuts[j], b: cuts[j + 1], w: winOf(cuts[j]) });
    let left = n;
    parts.forEach((pc, j) => { const take = j === parts.length - 1 ? left : Math.max(0, Math.min(left, need[pc.w])); pc.n = take; left -= take; need[pc.w] -= take; });
    pieces.push(...parts);
  }
  pieces.push({ a: offOf(mStart(11)) + DAY_MIN, b: offOf(BASE_START.getTime()) - 8 * DAY_MIN, n: Math.max(0, N - pieces.reduce((s, pc) => s + pc.n, 0)), curve: 1.1 });
  const co = new Float64Array(N);
  let at = 0;
  for (const pc of pieces) for (let k = 0; k < pc.n && at < N; k++) co[at++] = Math.round(pc.a + (pc.b - pc.a) * Math.pow((k + 0.15 + 0.7 * r()) / pc.n, pc.curve || 1));
  while (at < N) { co[at] = co[at - 1] + 60; at++; }

  // 2) Faixa de acesso: cotas EXATAS. Nunca = sorteio de CANON.neverAccessed alunos; os demais (do mais novo ao mais
  //    antigo) recebem uma faixa compatível com a idade da conta (lo ≤ co − 1), com peso = cota restante.
  const order = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const never = new Uint8Array(N);
  for (let k = 0; k < CANON.neverAccessed; k++) never[order[k]] = 1;
  const left = ACCESS_BUCKETS.map((b) => b.n);
  const minsOf = new Array(N).fill(null);
  const OLD = ACCESS_BUCKETS.length - 1, oldIdx = [];
  for (let i = 0; i < N; i++) {
    if (never[i]) continue;
    const age = Math.floor(co[i]) - 1; // último acesso SEMPRE depois do cadastro
    const ok = (b) => left[b] > 0 && ACCESS_BUCKETS[b].lo <= age;
    let tot = 0;
    for (let b = 0; b < left.length; b++) if (ok(b)) tot += left[b];
    let x = r() * tot, b = 0;
    for (; b < left.length; b++) { if (ok(b)) { x -= left[b]; if (x < 0) break; } }
    if (b === left.length) b = left.findLastIndex((n, k) => ok(k));
    if (b < 0) { never[i] = 1; continue; } // (inalcançável: a cota de "Hoje" cobre os recém-cadastrados)
    left[b]--;
    if (b === OLD) { oldIdx.push(i); continue; }
    const { lo, hi } = ACCESS_BUCKETS[b];
    minsOf[i] = lo + Math.floor(r() * (Math.min(hi, age) - lo + 1));
  }
  // Faixa "há mais de 30 dias": a distribuição do último acesso decai suavemente a partir do dia 31 (exponencial
  // truncada, quantis com jitter) — sem pico no dia 31 nem degraus por mês. M = a maior média em que dá para dar o k-ésimo
  // menor valor à k-ésima conta mais nova sem passar da idade dela (busca binária); depois trocas locais aleatórias que
  // continuam válidas embaralham quem fica com cada valor.
  {
    const lo = ACCESS_BUCKETS[OLD].lo, n = oldIdx.length;
    oldIdx.sort((a, b) => co[a] - co[b] || a - b);
    const ages = oldIdx.map((i) => Math.floor(co[i]) - 1);
    const span = ages[n - 1] - lo;
    const jit = Array.from({ length: n }, () => r());
    const valsFor = (M) => { const tail = 1 - Math.exp(-span / M); return jit.map((u, j) => lo + Math.floor(-M * Math.log(1 - ((j + u) / n) * tail))); };
    const fits = (v) => v.every((x, k) => x <= ages[k]);
    let a = DAY_MIN, z = 2000 * DAY_MIN;
    for (let it = 0; it < 24; it++) { const m = (a + z) / 2; if (fits(valsFor(m))) a = m; else z = m; }
    const vals = valsFor(a);
    for (let k = 0; k < n; k++) { // vals já vêm em ordem crescente; ages também
      const j = Math.min(n - 1, k + Math.floor(r() * 60));
      if (vals[j] <= ages[k]) { const t = vals[k]; vals[k] = vals[j]; vals[j] = t; }
    }
    oldIdx.forEach((i, k) => { minsOf[i] = Math.min(vals[k], ages[k]); });
  }



  // 3) Identidade: nome e e-mail ÚNICOS em toda a base.
  const usedName = new Set(), usedMail = new Set();
  const list = new Array(N);
  let id = 38313813;
  for (let i = 0; i < N; i++) {
    let fi, l1, l2, name;
    for (let tries = 0; ; tries++) {
      fi = Math.floor(r() * FIRST.length); l1 = Math.floor(r() * LAST.length);
      l2 = tries > 0 || r() < .45 ? Math.floor(r() * LAST.length) : -1;
      if (l2 === l1) l2 = -1;
      name = `${FIRST[fi]}${l2 >= 0 ? ' ' + LAST[l2] : ''} ${LAST[l1]}`;
      if (!usedName.has(name)) break;
    }
    usedName.add(name);
    const f = slug(FN[fi]), l = slug(LN[l1]), m = l2 >= 0 ? slug(LN[l2]) : '';
    const fmt = r();
    let base = fmt < .45 ? `${f}.${l}` : fmt < .65 ? `${f}${l}` : fmt < .8 ? `${f}_${l}` : fmt < .9 && m ? `${f}.${m}.${l}` : `${f[0]}${l}`;
    if (r() < .45) base += Math.floor(r() * 90 + 10);
    let email = `${base}@exemplo.com`;
    for (let n = 2; usedMail.has(email); n++) email = `${base}${n}@exemplo.com`;
    usedMail.add(email);

    const mins = minsOf[i];
    const isNever = mins == null;
    const doc = r() < .25 ? `000.${String(Math.floor(r() * 1000)).padStart(3, '0')}.${String(Math.floor(r() * 1000)).padStart(3, '0')}-${String(Math.floor(r() * 100)).padStart(2, '0')}` : '';
    const paid = r() < .78;
    const delivery = paid ? pick(r, DELIVERIES.slice(0, 5))[0] : 'd6';
    // Pagos: produtos = os liberados pela entrega. Cortesia: 1–4 produtos avulsos.
    const nProd = isNever ? 1 : 1 + Math.floor(r() * 4);
    const loose = Array.from(new Set(Array.from({ length: nProd }, () => pick(r, visible).id)));
    const products = DELIVERY_PRODUCTS[delivery] || loose;
    const tags = Array.from(new Set([DELIVERY_TAG[delivery], ...(r() < .35 ? [pick(r, TAGS).id] : [])]));
    if (!paid && r() < .5) tags.shift(); // parte dos acessos cortesia fica sem etiqueta
    const roll = r();
    list[i] = {
      id, name, email, doc, phone: `+55 ${11 + Math.floor(r() * 80)} 9${String(Math.floor(r() * 1e8)).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1-$2')}`,
      co: co[i], mins, day: daysAgo(mins),
      createdAt: NOW - co[i] * 60000, lastAccess: isNever ? null : NOW - mins * 60000,
      // Quem acessou nos últimos 30 dias (ou se cadastrou/comprou nesse período) está Ativo; os demais podem estar
      // inativos (assinatura cancelada/expirada).
      active: (!isNever && mins < 31 * DAY_MIN) || co[i] < 31 * DAY_MIN ? true : roll < (isNever ? .6 : .4),
      paid, products, tags, delivery, imported: r() < .08,
      // Pontos coerentes com o tempo de atividade (cadastro → último acesso, em offsets estáveis): ~60 pts por aula.
      points: isNever ? 0 : studentPoints(r(), (co[i] - mins) / DAY_MIN, paid),
      _n: `${FN[fi]}${l2 >= 0 ? ' ' + LN[l2] : ''} ${LN[l1]}`, _d: doc.replace(/\D/g, ''), _i: String(id),
    };
    id -= 1 + Math.floor(r() * 30);
  }
  // Desempate determinístico do topo: os 5 maiores ficam separados por ≥ 60 pts (≥ 1 aula → pontos E Classes distintos)
  // e ninguém fora do top 5 alcança o 5º (no máximo 5º − 60).
  const ranked = list.filter((st) => st.points > 0).sort((a, b) => b.points - a.points || b.id - a.id);
  for (let k = 1; k < 5 && k < ranked.length; k++) if (ranked[k].points > ranked[k - 1].points - 60) ranked[k].points = ranked[k - 1].points - 60;
  // Do 6º em diante, só quem passava do teto (5º − 60) desce: teto, teto − 10, teto − 20… (sem empate em massa;
  // o resto da base mantém os próprios pontos).
  const cap = ranked.length > 4 ? ranked[4].points - 60 : Infinity;
  for (let k = 5, j = 0; k < ranked.length && ranked[k].points > cap; k++, j++) ranked[k].points = cap - 10 * j;
  return list;
})();
function studentPoints(u, activeDays, paid) {
  const ceiling = (120 + Math.max(0, activeDays) * 24) * (paid ? 1 : 0.6); // grátis/cortesia pontua menos
  return Math.round(6000 * (1 - Math.exp(-(u * ceiling) / 4000)) / 10) * 10; // saturação suave (sem teto duro)
}
const STUDENT_BY_ID = new Map(STUDENTS.map((st) => [st._i, st]));
const findStudent = (id) => STUDENT_BY_ID.get(String(id).replace(/^#/, ''));
// Acessor SOMENTE LEITURA da base (Vendas e Atenção sorteiam pessoas daqui → "Ver perfil" sempre acha o aluno).
export const studentBase = () => STUDENTS;
export const studentDeliveries = () => DELIVERIES;
// Fontes registradas por admin-scr-ops.js (que importa este módulo) — evita import circular; usadas só na renderização.
let salesOfStudent = () => [];
let commentsOfStudent = () => 0;
export function setStudentSalesSource(fn) { salesOfStudent = fn; }
export function setStudentCommentsSource(fn) { commentsOfStudent = fn; }
// Produtos/entregas EFETIVOS do aluno = os da base + os de compras APROVADAS em Vendas (ex.: compra adicional de
// "Claude do zero"). Calculado sob demanda (as vendas só existem depois que ops registra a fonte) e guardado.
const EFF = new Map();
const PRODUCT_BY_ID = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));
function effOf(st) {
  let e = EFF.get(st.id);
  if (e) return e;
  let products = st.products, deliveries = null;
  for (const v of salesOfStudent(st.id)) {
    if (v.status !== 'approved' || v.proc !== 'processed') continue; // com erro / em fila não libera produto
    const extra = (v.productIds || []).filter((pid) => !products.includes(pid));
    if (extra.length) products = [...products, ...extra];
    if (v.deliveryId && v.deliveryId !== st.delivery) (deliveries ||= new Set()).add(v.deliveryId);
  }
  e = { products, deliveries };
  EFF.set(st.id, e);
  return e;
}
function relTime(mins) {
  if (mins == null) return 'Nunca acessou';
  if (mins < 60) return `há ${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `há ${h} ${h === 1 ? 'hora' : 'horas'}`;
  const d = Math.floor(h / 24);
  if (d < 30) return `há ${d} ${d === 1 ? 'dia' : 'dias'}`;
  const m = Math.floor(d / 30);
  return `há ${m} ${m === 1 ? 'mês' : 'meses'}`;
}
const fmtDate = (ts) => new Date(ts).toLocaleDateString('pt-BR');
const fmtDT = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });

/* =====================================================================
   ALUNOS (#/students)
   ===================================================================== */
const SEARCH_FIELDS = [['email', 'E-mail', 'nome@exemplo.com'], ['name', 'Nome', 'Nome do aluno'], ['doc', 'CPF ou CNPJ', '000.000.000-00'], ['id', 'ID', '38313813']];
const studentsState = { field: 'email', q: '', estado: '', tipo: '', acesso: '', produtos: [], vitrine: [], entrega: [], etiquetas: [], sort: 'recent', limit: 25 };
const SORTS = [['recent', 'Últimos'], ['oldest', 'Mais antigos'], ['az', 'Nome (A–Z)'], ['za', 'Nome (Z–A)'], ['access', 'Último acesso']];
function studentFilterDefs() {
  return [
    { key: 'estado', label: 'Estado', type: 'single', options: [['active', 'Ativo'], ['inactive', 'Inativo']] },
    { key: 'tipo', label: 'Tipo', type: 'single', options: [['paid', 'Pago'], ['free', 'Grátis']] },
    { key: 'acesso', label: 'Acesso', type: 'single', options: [['7d', 'Acessou nos últimos 7 dias'], ['no7', 'Sem acesso há 7 dias'], ['7to15', 'Sem acesso entre 7 e 15 dias'], ['no15', 'Sem acesso há 15 dias'], ['never', 'Nunca acessou'], ['imported', 'Acesso avulso ou importação']] },
    { key: 'produtos', label: 'Produtos', type: 'multi', search: true, grouped: VITRINES.filter((v) => v.status !== 'hidden').map((v) => ({ label: v.name.toUpperCase(), options: v.products.map((p) => [p.id, p.name]) })) },
    { key: 'vitrine', label: 'Vitrine', type: 'multi', search: true, options: VITRINES.filter((v) => v.status !== 'hidden').map((v) => [v.id, v.name.toUpperCase()]) },
    { key: 'entrega', label: 'Entrega', type: 'multi', search: true, options: DELIVERIES },
    { key: 'etiquetas', label: 'Etiquetas', type: 'multi', search: true, options: TAGS.map((t) => [t.id, t.name]) },
  ];
}
// Monta o predicado UMA vez por desenho (termo normalizado fora do laço; campos do aluno já vêm normalizados).
// Faixas de acesso em dias de calendário (st.day): 7d = 0–7 (Hoje+Ontem+2–7 do dashboard) · no7 = 8+ · 7to15 = 8–14 · no15 = 15+.
// "Sem acesso há…" conta só quem JÁ acessou (quem nunca acessou fica no filtro próprio).
const ACCESS_TEST = {
  '7d': (st) => st.day != null && st.day <= 7, no7: (st) => st.day != null && st.day > 7,
  '7to15': (st) => st.day != null && st.day >= 8 && st.day <= 14, no15: (st) => st.day != null && st.day >= 15,
  never: (st) => st.day == null, imported: (st) => st.imported,
};
function studentFilter(s) {
  const tests = [];
  const q = norm(s.q.trim());
  if (q) {
    const f = s.field;
    const qq = f === 'doc' ? q.replace(/\D/g, '') : q.replace(/^#/, '');
    if (!qq) return () => false;
    const key = { email: 'email', name: '_n', doc: '_d', id: '_i' }[f] || 'email';
    tests.push((st) => st[key].includes(qq));
  }
  if (s.estado) { const want = s.estado === 'active'; tests.push((st) => st.active === want); }
  if (s.tipo) { const want = s.tipo === 'paid'; tests.push((st) => st.paid === want); }
  if (s.acesso && ACCESS_TEST[s.acesso]) tests.push(ACCESS_TEST[s.acesso]);
  if (s.produtos.length) { const set = new Set(s.produtos); tests.push((st) => effOf(st).products.some((p) => set.has(p))); }
  if (s.vitrine.length) {
    const names = new Set(s.vitrine.map((vid) => VITRINES.find((v) => v.id === vid)?.name));
    tests.push((st) => effOf(st).products.some((pid) => names.has(PRODUCT_VITRINE.get(pid))));
  }
  if (s.entrega.length) { const set = new Set(s.entrega); tests.push((st) => set.has(st.delivery) || [...(effOf(st).deliveries || [])].some((d) => set.has(d))); }
  if (s.etiquetas.length) { const set = new Set(s.etiquetas); tests.push((st) => st.tags.some((t) => set.has(t))); }
  return (st) => tests.every((t) => t(st));
}
// Ordens pré-calculadas (uma vez, sob demanda): filtrar preserva a ordem → nada de ordenar 13 mil linhas a cada tecla.
const STUDENT_ORDERS = {};
const COLL = new Intl.Collator('pt-BR');
function studentsSorted(key) {
  if (STUDENT_ORDERS[key]) return STUDENT_ORDERS[key];
  const base = STUDENTS; // já vem do cadastro mais recente ao mais antigo
  const out = key === 'recent' ? base : key === 'oldest' ? [...base].reverse()
    : key === 'az' ? [...base].sort((a, b) => COLL.compare(a.name, b.name)) : key === 'za' ? [...base].sort((a, b) => COLL.compare(b.name, a.name))
      : [...base].sort((a, b) => (a.mins ?? Infinity) - (b.mins ?? Infinity));
  return (STUDENT_ORDERS[key] = out);
}
// Query ⇄ estado: campo=<email|name|doc|id> & q=<termo> (legado: email|name|doc=<termo>) · estado · tipo · access (never | never-accessed) · prod · vitrine · entrega · tag (ou tag[0]) · sort
const STUDENT_DEFAULTS = { field: 'email', q: '', estado: '', tipo: '', acesso: '', produtos: [], vitrine: [], entrega: [], etiquetas: [], sort: 'recent' };
function studentsFromQuery(s, q) {
  const defs = studentFilterDefs();
  const opts = (key) => { const d = defs.find((x) => x.key === key); return d.grouped ? d.grouped.flatMap((g) => g.options) : d.options; };
  const one = (key, v) => (opts(key).some((o) => o[0] === v) ? v : '');
  const many = (key, list) => list.filter((v) => opts(key).some((o) => o[0] === v));
  Object.assign(s, STUDENT_DEFAULTS, { produtos: [], vitrine: [], entrega: [], etiquetas: [] });
  // Busca usa ?campo=&q= — NUNCA ?id= (reservado ao legado do perfil; perfil = ?aluno=).
  if (q.get('q')) {
    s.field = SEARCH_FIELDS.some(([k]) => k === q.get('campo')) ? q.get('campo') : 'email';
    s.q = q.get('q');
  } else {
    const sf = SEARCH_FIELDS.find(([k]) => k !== 'id' && q.get(k));
    if (sf) { s.field = sf[0]; s.q = q.get(sf[0]); }
  }
  s.estado = one('estado', q.get('estado') || '');
  s.tipo = one('tipo', q.get('tipo') || '');
  s.acesso = one('acesso', (q.get('access') || '').replace(/^never-accessed$/, 'never'));
  s.produtos = many('produtos', qList(q, 'prod'));
  s.vitrine = many('vitrine', qList(q, 'vitrine'));
  s.entrega = many('entrega', qList(q, 'entrega'));
  s.etiquetas = many('etiquetas', [...qList(q, 'tag'), ...q.getAll('tag[0]')]);
  if (SORTS.some((x) => x[0] === q.get('sort'))) s.sort = q.get('sort');
}
const studentsQuery = (s) => ({ campo: s.q.trim() ? s.field : '', q: s.q.trim(), estado: s.estado, tipo: s.tipo, access: s.acesso, prod: s.produtos, vitrine: s.vitrine, entrega: s.entrega, tag: s.etiquetas, sort: s.sort === 'recent' ? '' : s.sort });
let studentsListHash = '#/students'; // última lista (com filtros) — destino do "Voltar" do perfil
const studentHref = (st) => '#/students?aluno=' + st.id; // perfil: ?aluno= (não colide com a busca ?campo=id&q=)

export function renderStudents(container) {
  const q = getQuery();
  if (q.get('view') === 'trash') return trashView(container, 'Alunos', 'students');
  let sid = q.get('aluno');
  // Legado: #/students?id=<id> (sem busca) → redireciona para ?aluno=<id>.
  if (!sid && q.get('id') && !q.get('q')) {
    sid = q.get('id');
    history.replaceState(history.state, '', buildHash(hashBase(), { aluno: sid, tab: q.get('tab') || '' }));
  }
  if (sid) {
    const st = findStudent(sid);
    if (!st) return notFound(container, 'Aluno não encontrado', 'O aluno pode ter sido excluído ou o link está incorreto.', 'students', 'Voltar para Alunos');
    return openStudent(container, st, q);
  }
  studentsFromQuery(studentsState, q);
  renderStudentList(container);
}
function renderStudentList(container) {
  const s = studentsState;
  s.limit = 25;
  studentsListHash = location.hash;
  const countEl = el('div', { className: 'cat-countinfo', role: 'status' });
  const tableBox = el('div');
  const more = el('div');
  const sync = () => { replaceQuery(studentsQuery(s)); studentsListHash = location.hash; };
  const update = () => { s.limit = 25; sync(); draw(); };

  // Busca com seletor de coluna (filtra ao digitar; Enter/lupa confirmam; limpar volta tudo)
  const fieldSel = el('select', { className: 'cat-fieldsel', 'aria-label': 'Coluna de busca', onchange: () => { s.field = fieldSel.value; qIn.placeholder = SEARCH_FIELDS.find((f) => f[0] === s.field)[2]; if (s.q) update(); } },
    ...SEARCH_FIELDS.map(([v, l]) => el('option', { value: v, selected: v === s.field || null }, l)));
  const qIn = el('input', { type: 'search', className: 'cat-qin', value: s.q, placeholder: SEARCH_FIELDS.find((f) => f[0] === s.field)[2], 'aria-label': 'Buscar alunos',
    oninput: () => { s.q = qIn.value; update(); } });
  const searchGroup = el('form', { className: 'cat-sgroup', role: 'search', onsubmit: (e) => { e.preventDefault(); s.q = qIn.value; update(); } },
    el('span', { className: 'cat-selwrap' }, fieldSel, ico('chevd', 14)), qIn, el('button', { type: 'submit', className: 'cat-sbtn', 'aria-label': 'Buscar' }, ico('search', 15)));

  const sortBtn = el('button', { type: 'button', className: 'cat-btn' });
  const paintSort = () => sortBtn.replaceChildren(ico('sort', 15), 'Ordenar por: ', el('strong', {}, SORTS.find((x) => x[0] === s.sort)[1]), ico('chevd', 14));
  paintSort();
  const sortWrap = popover(sortBtn, (panel, close) => {
    panel.classList.add('cat-menu');
    for (const [k, l] of SORTS) panel.append(el('button', { type: 'button', className: k === s.sort ? 'on' : '', onclick: () => { s.sort = k; paintSort(); close(); update(); } }, ico(k === s.sort ? 'check' : 'sort', 15), l));
  }, 'right');

  function rows() {
    const ok = studentFilter(s);
    return studentsSorted(s.sort).filter(ok);
  }
  const hasFilter = () => !!(s.q.trim() || s.estado || s.tipo || s.acesso || s.produtos.length || s.vitrine.length || s.entrega.length || s.etiquetas.length);
  function draw() {
    const list = rows();
    const total = list.length; // base inteira: contagem exata
    countEl.replaceChildren(el('span', { className: 'cat-countic' }, ico('users', 16)),
      el('span', {}, hasFilter() ? `${nf.format(total)} de ${nf.format(CANON.students)} alunos` : `${nf.format(CANON.students)} alunos`),
      ...(hasFilter() ? [el('a', { href: '#/students', className: 'cat-link' }, ico('x', 13), 'Limpar busca e filtros')] : []));
    if (!list.length) {
      tableBox.replaceChildren(emptyState('Nenhum aluno encontrado', 'Tente ajustar os filtros ou o termo de busca.'));
      more.replaceChildren();
      return;
    }
    const shown = list.slice(0, s.limit);
    const rowEl = (st) => el('tr', { className: 'cat-trow', onclick: (e) => { if (!e.target.closest('.cat-popwrap,a,button')) location.hash = studentHref(st); } },
      el('td', { className: 'cat-col-id' }, el('span', { className: 'cat-mono' }, '#' + st.id)),
      el('td', {}, el('div', { className: 'cat-who' }, avatarC(st.name), el('div', { className: 'cat-whotxt' }, el('a', { href: studentHref(st), className: 'cat-wname', title: st.name }, st.name), st.doc ? el('div', { className: 'cat-wdoc' }, st.doc) : null))),
      el('td', { className: 'cat-col-mail cat-email', title: st.email }, st.email),
      el('td', { className: 'cat-col-last cat-access' + (st.mins == null ? ' never' : '') }, relTime(st.mins)),
      el('td', { className: 'cat-col-act' }, el('div', { className: 'cat-acts' },
        rowMenu('Ações para ' + st.name, [['Ver perfil', 'users', () => { location.hash = studentHref(st); }], ['Reenviar e-mail de boas-vindas', 'mail', () => demo('o reenvio do e-mail de boas-vindas')]]),
        el('a', { href: studentHref(st), className: 'cat-iconbtn', 'aria-label': 'Ver perfil de ' + st.name, title: 'Ver perfil' }, ico('chevr', 16)))));
    const tbody = el('tbody', {}, ...shown.map(rowEl));
    // Proporção: ID estreito (mono) · Aluno = coluna mais larga · E-mail média (reticências) · Último acesso estreita · Ações compacta.
    tableBox.replaceChildren(el('div', { className: 'cat-table cat-sttable' },
      el('table', {},
        el('thead', {}, el('tr', {}, el('th', { scope: 'col', className: 'cat-col-id' }, 'ID'), el('th', { scope: 'col' }, 'Aluno'), el('th', { scope: 'col', className: 'cat-col-mail' }, 'E-mail'), el('th', { scope: 'col', className: 'cat-col-last' }, 'Último acesso'), el('th', { scope: 'col', className: 'cat-col-act' }, el('span', { className: 'cat-sr' }, 'Ações')))),
        tbody)));
    // Paginação PADRÃO do painel: de 25 em 25 até o fim da lista filtrada.
    // "Carregar mais" só ACRESCENTA as próximas 25 linhas ao tbody (não refaz a tabela).
    const paintPager = () => more.replaceChildren(pager({ shown: Math.min(s.limit, total), total, unit: total === 1 ? 'aluno' : 'alunos',
      onMore: list.length > s.limit ? () => {
        const next = list.slice(s.limit, s.limit + 25).map(rowEl); s.limit += 25; tbody.append(...next); paintPager();
        // Foco: no novo "Carregar mais" ou, no fim da lista, no 1º aluno acrescentado.
        (more.querySelector('.ui-pager-more') || next[0]?.querySelector('.cat-wname'))?.focus();
      } : null }));
    paintPager();
  }
  const chips = el('div', { className: 'cat-fchips' }, ...studentFilterDefs().map((d) => filterChip(d, s, update)));
  container.replaceChildren(el('div', { className: 'cat-page' },
    pageHead('Alunos', 'Gerencie os alunos da plataforma', searchGroup),
    tabsBar(STUDENT_TABS, 'students'),
    // Igual ao original: chips à esquerda e Ordenar/Exportar à direita NA MESMA LINHA.
    // Sem espaço (chip ativo), os CHIPS quebram linha — os botões ficam fixos à direita.
    el('div', { className: 'cat-toolbar cat-toolbar-st' }, chips, el('div', { className: 'cat-toolbar-r' }, sortWrap, btn('Exportar', () => demo('a exportação (lista filtrada)'), '', 'download'))),
    el('div', { className: 'cat-countcard' }, countEl),
    tableBox, more));
  draw();
}

/* ---------- Perfil do aluno (§3.1.1) ---------- */
const NOTES = new Map(); // notas só da sessão (não persistem)
function openStudent(container, st, q) {
  const TABS = [['summary', 'Resumo'], ['purchases', 'Compras'], ['products', 'Produtos'], ['exams', 'Exames'], ['certs', 'Certificados'], ['scores', 'Pontuações']];
  let tab = TABS.some((t) => t[0] === q.get('tab')) ? q.get('tab') : 'summary';
  const tags = st.tags.map((id) => TAGS.find((t) => t.id === id)).filter(Boolean);
  const nComments = commentsOfStudent(st.id); // = itens da fila de Comentários com ?user=<id>
  const loginLink = `https://academy.exemplo.com/login?crstk=${(st.id * 7919).toString(36)}${hashStr(st.email).toString(36)}`;
  const linkIn = el('input', { type: 'text', readonly: true, className: 'cat-input cat-mono', value: loginLink, 'aria-label': 'Link de login automático' });
  const action = (label, icon, fn) => el('button', { type: 'button', className: 'cat-sideact', onclick: fn }, ico(icon, 15), label);
  const side = el('aside', { className: 'cat-side' },
    el('div', { className: 'cat-sidetop' }, btn('Editar perfil', () => demo('a edição do perfil'), '', 'pencil')),
    el('div', { className: 'cat-sideid' },
      el('button', { type: 'button', className: 'cat-avbtn', title: 'Alterar foto', onclick: () => demo('a nova foto') }, avatarC(st.name, 'cat-av-xl')),
      el('div', { className: 'cat-sname' }, st.name), el('div', { className: 'cat-smail' }, st.email),
      el('a', { className: 'cat-wa', href: '#/students', onclick: (e) => { e.preventDefault(); notify('Demonstração: o link do WhatsApp abriria uma conversa com ' + st.phone + ' (número fictício).'); } }, ico('whatsapp', 14), st.phone),
      el('div', { className: 'cat-stags', 'aria-label': 'Etiquetas do aluno' },
        ...tags.map((t) => el('a', { href: '#/students?tag=' + t.id, className: 'cat-tagchip', title: 'Ver alunos com a etiqueta ' + t.name }, ico('tag', 12), t.name)),
        el('button', { type: 'button', className: 'cat-tagadd', onclick: () => demo('a nova etiqueta do aluno') }, ico('plus', 12), tags.length ? 'Etiqueta' : 'Adicionar etiqueta'))),
    el('div', { className: 'cat-sidesec' }, el('div', { className: 'cat-cap' }, 'Link de login automático'),
      el('div', { className: 'cat-linkrow' }, linkIn,
        el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': 'Expandir link', title: 'Expandir', onclick: () => linkIn.classList.toggle('cat-wrap') }, ico('expand', 14)),
        el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': 'Copiar link', title: 'Copiar', onclick: async () => { try { await navigator.clipboard.writeText(loginLink); notify('Link fictício copiado para a área de transferência.'); } catch { linkIn.select(); notify('Selecione e copie o link (Ctrl/⌘+C).'); } } }, ico('copy', 14)))),
    el('div', { className: 'cat-sidesec' }, el('div', { className: 'cat-cap' }, 'Ações'),
      action('Entrar como o aluno', 'login', () => demo('o acesso como aluno')),
      action('Reenviar e-mail de boas-vindas', 'mail', () => demo('o reenvio do e-mail de boas-vindas')),
      action('Alterar senha', 'key', () => demo('a alteração de senha'))),
    el('div', { className: 'cat-sidesec' }, el('div', { className: 'cat-cap' }, 'Atenção'),
      nComments ? el('a', { href: '#/support/comments?user=' + st.id, className: 'cat-sideact' }, ico('message', 15), 'Comentários', el('span', { className: 'cat-cnt' }, String(nComments)))
        : el('span', { className: 'cat-sideact cat-sideact-off' }, ico('message', 15), 'Comentários', el('span', { className: 'cat-cnt' }, '0'))));

  const tabs = el('nav', { className: 'cat-tabs', 'aria-label': 'Abas do aluno' });
  const body = el('div', { className: 'cat-ptab' });
  function paintTabs() { tabs.replaceChildren(...TABS.map(([k, l]) => el('button', { type: 'button', className: 'cat-tab' + (k === tab ? ' active' : ''), 'aria-pressed': String(k === tab), onclick: () => { tab = k; replaceQuery({ aluno: st.id, tab: k === 'summary' ? '' : k }); paintTabs(); draw(); } }, l))); }
  const prods = effOf(st).products.map((id) => PRODUCT_BY_ID.get(id)).filter(Boolean);
  let prodShown = 10;
  // "Liberado até" a partir da compra APROVADA mais recente que libera o produto: anual = +1 ano (ou Expirado),
  // mensal = enquanto a assinatura estiver ativa, venda única/cortesia = Vitalício.
  // O estado em Produtos DERIVA das compras que liberam o produto: para CADA entrega (oferta) vale a compra processada
  // mais recente (pendente não conta) — renovação cancelada/reembolsada encerra aquela entrega. O produto segue liberado
  // se alguma entrega estiver vigente (ex.: migração anual cancelada → a mensal continua ativa).
  const myProcessed = salesOfStudent(st.id).filter((v) => v.proc === 'processed' && v.status !== 'pending');
  const stateOfSale = (v) => {
    if (v.status === 'refunded') return [0, 'Reembolsado'];
    if (v.status === 'canceled') return [0, 'Cancelado'];
    if (v.status === 'late') return [1, 'Pagamento atrasado'];
    if (v.plan === 'Venda única') return [3, 'Vitalício'];
    if (v.subscription === 'Cancelada') return [0, 'Cancelado'];
    if (v.subscription === 'Expirada') return [0, 'Expirado'];
    if (v.subscription === 'Migrada') return [0, 'Migrado'];
    if (v.plan === 'Anual') { const until = v.processedAt.getTime() + 365 * 86400000; return until < NOW ? [0, 'Expirado'] : [2, fmtDate(until)]; }
    return v.subscription === 'Ativa' ? [2, 'Assinatura ativa'] : [0, 'Expirado'];
  };
  const releaseOf = (p) => {
    const latest = new Map(); // oferta → compra mais recente (myProcessed já vem da mais recente para a mais antiga)
    for (const v of myProcessed) if ((v.productIds || []).includes(p.id) && !latest.has(v.offer)) latest.set(v.offer, v);
    if (!latest.size) return 'Vitalício'; // cortesia / avulso sem compra
    let best = null;
    for (const v of latest.values()) { const s = stateOfSale(v); if (!best || s[0] > best[0]) best = s; }
    return best[1];
  };
  function draw() {
    if (tab === 'summary') {
      const notes = NOTES.get(st.id) || [];
      const noteIn = el('input', { type: 'text', className: 'cat-input', placeholder: 'Escreva uma nota...', 'aria-label': 'Nova nota' });
      const add = (e) => { e.preventDefault(); const t = noteIn.value.trim(); if (!t) return; NOTES.set(st.id, [{ t, at: Date.now() }, ...notes]); notify('Nota adicionada só nesta sessão (modo demonstração — não será salva).'); draw(); };
      body.replaceChildren(
        el('div', { className: 'cat-kpis' }, kpi(prods.length === 1 ? 'Produto liberado' : 'Produtos liberados', prods.length), kpi('Último acesso', relTime(st.mins)), kpi('Pontos', nf.format(st.points)), kpi('Cadastro', fmtDate(st.createdAt))),
        el('section', { className: 'cat-card' }, el('h2', {}, 'Notas'),
          notes.length ? el('ul', { className: 'cat-notes' }, ...notes.map((n) => el('li', {}, el('p', {}, n.t), el('span', { className: 'cat-muted' }, 'Você · ' + fmtDT(n.at)))))
            : emptyState('Nenhuma nota registrada', 'Adicione notas internas sobre este aluno.'),
          el('form', { className: 'cat-noteform', onsubmit: add }, noteIn, el('button', { type: 'submit', className: 'cat-btn cat-btn-primary' }, ico('plus', 15), 'Adicionar nota'))));
    } else if (tab === 'purchases') {
      // Compras = as MESMAS vendas de Vendas (#/sales) deste aluno, da mais recente à mais antiga.
      const purchases = salesOfStudent(st.id);
      const stateOf = (v) => (v.proc === 'error' ? ['cat-pill-warn', 'Com erro'] : v.proc === 'queue' ? ['cat-pill-info', 'Em fila'] : v.status === 'refunded' ? ['cat-pill-muted', 'Reembolsada'] : v.status === 'canceled' || v.subscription === 'Cancelada' ? ['cat-pill-muted', 'Cancelada']
        : v.subscription === 'Expirada' ? ['cat-pill-muted', 'Expirada'] : v.subscription === 'Renovada' ? ['cat-pill-muted', 'Renovada'] : v.subscription === 'Migrada' ? ['cat-pill-muted', 'Migrada']
        : v.status === 'late' ? ['cat-pill-warn', 'Atrasada'] : v.status === 'pending' ? ['cat-pill-info', 'Pendente'] : ['cat-pill-ok', 'Ativo']);
      body.replaceChildren(el('div', { className: 'cat-sechead' }, el('span', { className: 'cat-muted' }, `${purchases.length} ${purchases.length === 1 ? 'compra' : 'compras'}`), el('a', { href: '#/sales?aluno=' + st.id, className: 'cat-link' }, 'Buscar vendas')),
        purchases.length ? el('div', { className: 'cat-vlist' }, ...purchases.map((v) => el('div', { className: 'cat-vcard' }, el('div', { className: 'cat-vhead' },
          ico('truck', 17, 'cat-muted'),
          el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname cat-normal' }, v.offer), el('div', { className: 'cat-vmeta' }, fmtDT(v.processedAt.getTime()), el('span', { className: 'cat-dot' }, '·'), el('a', { href: '#/sales?q=' + v.id, className: 'cat-link' }, 'ID Venda …' + v.id.slice(-6)))),
          el('div', { className: 'cat-kv' }, el('span', { className: 'cat-cap' }, 'Estado'), pill(...stateOf(v))),
          rowMenu('Ações da compra', [['Ver venda', 'external', () => go('sales?q=' + v.id)], ['Cancelar acesso', 'x', () => demo('o cancelamento')]])))))
          : emptyState('Nenhuma compra', 'Este aluno recebeu acesso gratuito, avulso ou por importação.'));
    } else if (tab === 'products') {
      // Produtos = os liberados pelas compras aprovadas (Compras) + os avulsos; paginação de 10 em 10 (só acrescenta).
      const card = (p) => el('div', { className: 'cat-vcard' }, el('div', { className: 'cat-vhead' },
        el('span', { className: 'cat-pthumb cat-g-' + (hashStr(p.name) % 5) }, ico('play', 15)),
        el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname cat-normal' }, p.name), el('div', { className: 'cat-vmeta' }, p.vitrine.toUpperCase())),
        el('div', { className: 'cat-kv' }, el('span', { className: 'cat-cap' }, 'Liberado até'), el('span', {}, releaseOf(p))),
        el('div', { className: 'cat-kv' }, el('span', { className: 'cat-cap' }, 'Liberação'), el('span', {}, p.drip ? 'Programada' : 'Imediata')),
        rowMenu('Ações do curso ' + p.vitrine + ' - ' + p.name, [['Abrir produto', 'external', () => go('content/products?product=' + p.id)], ['Remover acesso', 'x', () => demo('a remoção do acesso')]])));
      const listP = el('div', { className: 'cat-vlist' }, ...prods.slice(0, prodShown).map(card));
      const moreP = el('div');
      const paintMoreP = () => moreP.replaceChildren(prods.length > 10 ? pager({ shown: Math.min(prodShown, prods.length), total: prods.length, unit: 'produtos', onMore: prods.length > prodShown ? () => {
        const fresh = prods.slice(prodShown, prodShown + 10).map(card); prodShown += 10; listP.append(...fresh); paintMoreP();
        (moreP.querySelector('.ui-pager-more') || fresh[0]?.querySelector('button,a'))?.focus();
      } : null }) : '');
      paintMoreP();
      body.replaceChildren(el('div', { className: 'cat-sechead' }, el('span', { className: 'cat-muted' }, `${prods.length} ${prods.length === 1 ? 'produto' : 'produtos'}`), btn('Liberar produto', () => demo('a liberação do produto'), '', 'plus')), listP, moreP);
    } else if (tab === 'exams') {
      body.replaceChildren(emptyState('Nenhum exame realizado', 'Os resultados de exames do aluno aparecem aqui.'));
    } else if (tab === 'certs') {
      const done = !CANON.certificates || st.mins == null ? [] : prods.filter((p) => p.cert).slice(0, 2); // CANON: 0 certificados emitidos
      body.replaceChildren(done.length ? el('div', { className: 'cat-vlist' }, ...done.map((p) => el('div', { className: 'cat-vcard' }, el('div', { className: 'cat-vhead' },
        ico('award', 18, 'cat-gold'), el('div', { className: 'cat-vmain' }, el('div', { className: 'cat-vname cat-normal' }, 'Certificado — ' + p.name), el('div', { className: 'cat-vmeta' }, 'Emitido em ' + fmtDate(Math.min(st.createdAt + 20 * 86400000, st.lastAccess)), el('span', { className: 'cat-dot' }, '·'), 'Código GL-' + (st.id % 100000))),
        btn('Ver certificado', () => notify('Demonstração: o certificado abriria em nova aba.'))))))
        : emptyState('Nenhum certificado emitido', 'O aluno ainda não concluiu cursos com certificado.'));
    } else {
      const lv = Math.floor(st.points / 1000) + 1;
      body.replaceChildren(el('div', { className: 'cat-kpis' }, kpi('Pontos totais', nf.format(st.points)), kpi('Nível', lv), kpi('Aulas concluídas', Math.floor(st.points / 60)), kpi('Comentários', nComments)),
        el('section', { className: 'cat-card' }, el('h2', {}, 'Progresso até o próximo nível'),
          el('div', { className: 'cat-bar' }, el('span', { style: `width:${(st.points % 1000) / 10}%` })),
          el('p', { className: 'cat-muted' }, `${nf.format(st.points % 1000)} de 1.000 pontos para o nível ${lv + 1}`)));
    }
  }
  paintTabs();
  draw();
  container.replaceChildren(el('div', { className: 'cat-page' },
    el('button', { type: 'button', className: 'cat-back', onclick: () => { location.hash = studentsListHash; } }, ico('chevl', 15), 'Voltar para Alunos'),
    el('div', { className: 'cat-profile' }, side,
      el('div', { className: 'cat-pmain' },
        el('div', { className: 'cat-pmeta' }, el('span', { className: 'cat-mono' }, '#' + st.id),
          pill(...(st.active ? ['cat-pill-ok', 'Ativo'] : ['cat-pill-muted', 'Inativo'])), pill(...(st.paid ? ['cat-pill-info', 'Pago'] : ['cat-pill-muted', 'Grátis'])),
          el('span', { className: 'cat-muted' }, 'Cadastro em ' + fmtDate(st.createdAt)), el('span', { className: 'cat-dot' }, '·'),
          el('span', { className: 'cat-muted' }, 'Último acesso: ' + (st.mins == null ? 'Nunca acessou' : relTime(st.mins)))),
        tabs, body))));
  window.scrollTo(0, 0);
}

/* =====================================================================
   ETIQUETAS (#/students/tags)
   ===================================================================== */
const tagsState = { q: '' };
export function renderTags(container) {
  const s = tagsState;
  // Contagem EXATA na base inteira (= total da lista de Alunos filtrada pela etiqueta).
  const counts = new Map(TAGS.map((t) => [t.id, 0]));
  for (const st of STUDENTS) for (const t of st.tags) counts.set(t, (counts.get(t) || 0) + 1);
  const listEl = el('div', { className: 'cat-list' });
  let draftQ = s.q;
  function draw() {
    const q = norm(s.q.trim());
    const rows = TAGS.filter((t) => !q || norm(t.name).includes(q));
    if (!rows.length) { listEl.replaceChildren(emptyState('Nenhuma etiqueta encontrada', 'Tente outro nome.')); return; }
    listEl.replaceChildren(...rows.map((t) => {
      const n = counts.get(t.id);
      const nameEl = el('button', { type: 'button', className: 'cat-tagname', title: 'Renomear etiqueta', onclick: () => edit() }, t.name);
      const row = el('div', { className: 'cat-lrow' }, el('span', { className: 'cat-tagic' }, ico('tag', 15)), nameEl,
        el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': 'Editar etiqueta ' + t.name, title: 'Editar etiqueta', onclick: () => edit() }, ico('pencil', 14)),
        el('span', { className: 'cat-sp' }),
        n ? el('a', { href: '#/students?tag=' + t.id, className: 'cat-countlink' }, ico('users', 14), `${nf.format(n)} ${n === 1 ? 'aluno' : 'alunos'}`) : el('span', { className: 'cat-muted' }, '—'));
      function edit() {
        const input = el('input', { type: 'text', className: 'cat-input cat-inline-in', value: t.name, 'aria-label': 'Novo nome da etiqueta' });
        const done = (save) => {
          const v = input.value.trim();
          if (save && v && v !== t.name) { t.name = v.toUpperCase(); notify('Etiqueta renomeada só nesta sessão (modo demonstração — não será salva).'); }
          draw();
        };
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') { e.stopPropagation(); done(false); } });
        input.addEventListener('blur', () => done(true));
        nameEl.replaceWith(input);
        input.focus(); input.select();
      }
      return row;
    }));
  }
  const input = el('input', { type: 'search', placeholder: 'Buscar por nome…', 'aria-label': 'Buscar etiquetas por nome', value: s.q, oninput: (e) => { draftQ = e.target.value; s.q = draftQ; draw(); }, onkeydown: (e) => { if (e.key === 'Enter') { s.q = draftQ; draw(); } } });
  container.replaceChildren(el('div', { className: 'cat-page' },
    pageHead('Etiquetas', el('span', {}, 'Organize seus alunos com etiquetas ', el('button', { type: 'button', className: 'cat-link', onclick: howItWorks }, ico('help', 13), 'Como funciona?')),
      btn('Nova etiqueta', () => demo('a nova etiqueta'), 'cat-btn-primary', 'plus')),
    tabsBar(STUDENT_TABS, 'students/tags', false),
    el('div', { className: 'cat-toolbar' }, el('div', { className: 'cat-inline' }, el('label', { className: 'cat-search' }, ico('search', 15), input), btn('Buscar', () => { s.q = draftQ; draw(); })),
      el('div', { className: 'cat-toolbar-r cat-muted' }, `${TAGS.length} etiquetas`)),
    listEl));
  draw();
}
function howItWorks() {
  const block = (icon, title, text) => el('div', { className: 'cat-hblock' }, el('span', { className: 'cat-hic' }, ico(icon, 18)), el('strong', {}, title), el('p', {}, text));
  openModal('Como funcionam as Etiquetas?', [el('div', { className: 'cat-hgrid' },
    block('tag', 'Etiquetas', 'Conectam suas programações de liberação às entregas e aos alunos.'),
    block('drip', 'Conteúdo por Drip', 'Você define quando cada conteúdo fica disponível para os alunos desta etiqueta.'),
    block('truck', 'Entregas', 'Você escolhe quais etiquetas são aplicadas aos alunos de cada entrega.'),
    block('users', 'Alunos', 'Ao receber uma etiqueta, o aluno passa a seguir a programação associada a ela.'))],
  (close) => [btn('Entendi', close, 'cat-btn-primary', 'check')]);
}

/* =====================================================================
   IMPORTAÇÕES (#/students/imports)
   ===================================================================== */
const MIN = 60000, HOUR = 3600000, DAY = 86400000;
// Horários distintos, todos derivados do relógio único (APP_NOW).
const IMPORTS = [
  { file: 'turma-claude-marco.xlsx', at: NOW - 3 * HOUR - 17 * MIN, status: 'processing', total: 312, ok: 140, err: 0, by: 'Equipe Golden Life' },
  { file: 'mentoria-12m-lote-2.xlsx', at: NOW - 2 * DAY - 5 * HOUR - 41 * MIN, status: 'done', total: 86, ok: 86, err: 0, by: 'Equipe Golden Life' },
  { file: 'alunos-evento-presencial.xlsx', at: NOW - 9 * DAY + 2 * HOUR + 26 * MIN, status: 'error', total: 154, ok: 149, err: 5, by: 'Suporte' },
  { file: 'desafio-7-dias-cortesia.xlsx', at: NOW - 23 * DAY - 7 * HOUR - 8 * MIN, status: 'done', total: 420, ok: 420, err: 0, by: 'Equipe Golden Life' },
  { file: 'migracao-plataforma-antiga.xlsx', at: NOW - 64 * DAY + 4 * HOUR + 52 * MIN, status: 'done', total: 2318, ok: 2301, err: 17, by: 'Suporte' },
];
const IMPORT_ST = { done: ['cat-pill-ok', 'Processada', 'check'], error: ['cat-pill-warn', 'Com erros'], processing: ['cat-pill-info', 'Processando', 'clock'] };
const importsState = { status: '', form: false };
export function renderImports(container) {
  if (getQuery().get('view') === 'trash') return trashView(container, 'Importações', 'students/imports');
  const s = importsState;
  const listEl = el('div');
  const formBox = el('div');
  function drawForm() {
    if (!s.form) { formBox.replaceChildren(); return; }
    const fname = el('span', { className: 'cat-upname' }, 'Arraste o arquivo .xlsx aqui ou clique para selecionar');
    const file = el('input', { type: 'file', accept: '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', className: 'cat-hidden-file', 'aria-label': 'Arquivo XLSX',
      onchange: (e) => { const f = e.target.files[0]; fname.textContent = f ? `${f.name} · ${Math.max(1, Math.round(f.size / 1024))} KB (não será enviado)` : 'Arraste o arquivo .xlsx aqui ou clique para selecionar'; } });
    formBox.replaceChildren(el('section', { className: 'cat-card cat-importform' },
      el('div', { className: 'cat-modal-h' }, el('h2', {}, 'Nova importação'), el('button', { type: 'button', className: 'cat-iconbtn', 'aria-label': 'Fechar formulário', onclick: () => { s.form = false; drawForm(); } }, ico('x', 16))),
      el('ol', { className: 'cat-steps' },
        el('li', {}, 'Baixe o ', el('button', { type: 'button', className: 'cat-link', onclick: () => notify('Demonstração: o modelo XLSX seria baixado (colunas: nome, e-mail, CPF, telefone).') }, ico('download', 13), 'modelo de planilha'), ' e preencha uma linha por aluno.'),
        el('li', {}, 'Escolha o que será liberado para os alunos importados.'),
        el('li', {}, 'Envie o arquivo — você acompanha o progresso nesta lista.')),
      el('label', { className: 'cat-drop cat-drop-lg' }, ico('upload', 22), fname, el('span', { className: 'cat-hint' }, 'Somente .xlsx · até 5.000 linhas'), file),
      el('div', { className: 'cat-two' },
        el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Produto a liberar'), el('select', { className: 'cat-select' }, el('option', {}, 'Nenhum'), ...ALL_PRODUCTS.filter((p) => p.status === 'published').map((p) => el('option', {}, `${p.vitrine.toUpperCase()} — ${p.name}`)))),
        el('label', { className: 'cat-field' }, el('span', { className: 'cat-flabel' }, 'Etiqueta'), el('select', { className: 'cat-select' }, el('option', {}, 'Nenhuma'), ...TAGS.map((t) => el('option', {}, t.name))))),
      el('label', { className: 'cat-switch' }, el('input', { type: 'checkbox', checked: true }), el('span', { className: 'cat-sw' }), 'Enviar e-mail de boas-vindas aos novos alunos'),
      el('div', { className: 'cat-ffoot' }, btn('Cancelar', () => { s.form = false; drawForm(); }, 'cat-btn-ghost'), btn('Enviar importação', () => demo('a importação'), 'cat-btn-primary', 'upload'))));
  }
  function draw() {
    const rows = IMPORTS.filter((i) => !s.status || i.status === s.status);
    if (!rows.length) {
      listEl.replaceChildren(emptyState('Nenhuma importação encontrada', s.status ? 'Nenhuma importação com este estado.' : 'Envie um arquivo XLSX para importar alunos em massa.', btn('Nova importação', () => { s.form = true; drawForm(); }, 'cat-btn-primary', 'plus')));
      return;
    }
    listEl.replaceChildren(el('div', { className: 'cat-table' }, el('table', {},
      el('thead', {}, el('tr', {}, ...['Arquivo', 'Enviada em', 'Estado', 'Alunos', 'Enviada por', ''].map((h) => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, ...rows.map((i) => el('tr', {},
        el('td', {}, el('div', { className: 'cat-who' }, el('span', { className: 'cat-fileic' }, ico('file', 16)), el('div', {}, el('div', { className: 'cat-wname' }, i.file), el('div', { className: 'cat-wdoc' }, relTime(Math.round((NOW - i.at) / 60000)))))),
        el('td', { className: 'cat-email' }, fmtDT(i.at)),
        el('td', {}, pill(...IMPORT_ST[i.status])),
        el('td', {}, i.status === 'processing'
          ? el('div', { className: 'cat-prog' }, el('div', { className: 'cat-bar' }, el('span', { style: `width:${Math.round(i.ok / i.total * 100)}%` })), el('span', { className: 'cat-muted' }, `${nf.format(i.ok)} de ${nf.format(i.total)}`))
          : el('span', {}, `${nf.format(i.ok)} importados`, i.err ? el('span', { className: 'cat-errtxt' }, ` · ${i.err} com erro`) : null)),
        el('td', { className: 'cat-email' }, i.by),
        el('td', { className: 'cat-col-act' }, rowMenu('Ações da importação ' + i.file, [['Baixar relatório', 'download', () => notify('Demonstração: o relatório da importação seria baixado.')], ['Mover para a lixeira', 'trash', () => demo('a exclusão')]]))))))));
  }
  container.replaceChildren(el('div', { className: 'cat-page' },
    pageHead('Importações', 'Importe alunos em massa por meio de arquivo XLSX', btn('Nova importação', () => { s.form = true; drawForm(); formBox.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); }, 'cat-btn-primary', 'plus')),
    tabsBar(STUDENT_TABS, 'students/imports'),
    el('div', { className: 'cat-toolbar' }, el('div', { className: 'cat-fchips' },
      filterChip({ key: 'status', label: 'Estado', type: 'single', options: [['done', 'Processada'], ['error', 'Com erros'], ['processing', 'Processando']] }, s, draw))),
    formBox, listEl));
  drawForm();
  draw();
}

// Catálogo compartilhado (somente leitura) para relatórios/atenção usarem os MESMOS produtos.
export { VITRINES, ALL_PRODUCTS };
