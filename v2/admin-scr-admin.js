// Telas "admin" do painel Golden Life Academy: grupos RELATÓRIOS e CONFIGURAÇÕES.
// Tudo é demonstrativo: dados fictícios, estado apenas em memória, nada é enviado ao servidor.
import { el, nf, norm, avatar, head, badge, table, pager as uiPager } from './admin-ui.js';
import { CANON, APP_NOW, apiKeyState, metrics, webhooks } from './admin-data.js';
import { VITRINES, ALL_PRODUCTS, studentBase } from './admin-scr-catalog.js';

/* =====================================================================
   Utilidades
   ===================================================================== */
const pct = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function demo(msg = 'nenhuma alteração foi enviada ao servidor.') {
  const n = document.querySelector('#notice');
  if (!n) return;
  n.className = '';
  n.textContent = 'Modo demonstração — ' + msg;
  clearTimeout(demo.timer);
  demo.timer = setTimeout(() => { if (n.textContent.startsWith('Modo demonstração')) n.textContent = ''; }, 4500);
}

// PRNG determinístico: mesmos números para a mesma chave (estável entre renders).
function rng(seed) {
  let h = 1779033703;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

// Query na hash (#/rota?r=x): o roteador ignora o "?…", então serve para deep-link de sub-telas.
function getQ(name) {
  const q = location.hash.split('?')[1] || '';
  return new URLSearchParams(q).get(name);
}
// Lookup seguro por chave vinda da URL: ignora nomes herdados de Object.prototype (constructor, __proto__, toString…).
const own = (obj, key) => (key != null && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined);
function setQ(name, value) {
  const [base, q = ''] = location.hash.split('?');
  const p = new URLSearchParams(q);
  if (value == null) p.delete(name); else p.set(name, value);
  const s = p.toString();
  history.replaceState(null, '', base + (s ? '?' + s : ''));
}

// Estado em memória (sobrevive à navegação dentro da sessão, some ao recarregar).
const mem = {
  per: {},          // período escolhido por relatório (ranking / exams / support)
  custom: {},       // intervalo personalizado por relatório: { from: Date, to: Date }
  filters: {},      // filtros ativos por relatório: { [rep]: { [campo]: valor } }
  fopen: {},        // linha de filtros aberta por relatório
  uploads: {},
  settings: {},
  exportsList: null,
  hiddenBounces: new Set(),
};
const S = (key, def) => (key in mem.settings ? mem.settings[key] : def);
const setS = (key, v) => { mem.settings[key] = v; };
const F = (rep, k) => (mem.filters[rep] || {})[k] ?? null;
const setF = (rep, k, v) => { (mem.filters[rep] ||= {})[k] = v; };

/* =====================================================================
   Ícones e botões
   ===================================================================== */
const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  chevdown: '<path d="m6 9 6 6 6-6"/>',
  filter: '<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11M12 13v4M8.5 20h7M10 17h4"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  exam: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5h6v3H9zM8.5 13l2.5 2.5 4.5-4.5"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-1.5 2-4 2h-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  login: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H3"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M9 9h12"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  drop: '<path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"/>',
  frame: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18M6.5 6.2h.01M9.5 6.2h.01"/>',
  toggle: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="16.5" cy="12" r="3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M17 6l3 3M14.5 8.5l2 2"/>',
  zap: '<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  trash2: '<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>',
};
function ico(name, size = 16, cls = '') {
  const sp = el('span', { className: 'adm-ico' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
  sp.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
  return sp;
}
/** Botão com ícone SVG + rótulo (peso 500). opts: { primary, onclick, href, disabled, cls, label } */
function btn(label, icon, opts = {}) {
  const cls = ['adm-btn', opts.primary ? 'primary' : '', opts.cls || ''].filter(Boolean).join(' ');
  const kids = [icon ? ico(icon, 16) : null, label];
  if (opts.href) return el('a', { className: 'button ' + cls, href: opts.href, onclick: opts.onclick, 'aria-label': opts.label }, ...kids);
  return el('button', { type: 'button', className: cls, onclick: opts.onclick, disabled: !!opts.disabled, 'aria-label': opts.label, title: opts.title }, ...kids);
}
function glyph(cls, name) {
  return ico(name, 17, cls);
}
function trashBtn(label, onclick) {
  const b = el('button', { type: 'button', className: 'icon danger adm-icon-btn', 'aria-label': label, title: label, onclick });
  b.append(ico('trash', 15));
  return b;
}
const backLink = (href, label) => el('a', { className: 'adm-back', href }, ico('back', 15), label);

/* =====================================================================
   Componentes visuais
   ===================================================================== */
function svgBox(markup, cls = '') {
  const d = el('div', { className: 'adm-chart ' + cls });
  d.innerHTML = markup;
  return d;
}
// Topo do eixo com passos inteiros "redondos" (1, 2, 5 × 10ⁿ) para `ticks` divisões.
function niceMax(v, ticks = 4) {
  const raw = Math.max(1, v / ticks);
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return Math.max(1, (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p) * ticks;
}

/** Barras verticais (1 ou 2 séries). series: [{values, cls:'a'|'b'|'c', name}] */
function barChart({ labels, series, height = 190, labelEvery = 1, showValues = false, w = 520 }) {
  const W = w, H = height, padL = 40, padB = 24, padT = showValues ? 16 : 8;
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values)) * 1.05);
  const n = labels.length, slot = (W - padL - 6) / n, gap = series.length > 1 ? 2 : 0;
  const bw = Math.max(2, Math.min(26, (slot * 0.62 - gap) / series.length));
  const y = (v) => padT + (H - padT - padB) * (1 - v / max);
  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras">`;
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i, yy = y(v);
    out += `<line class="adm-grid" x1="${padL}" x2="${W}" y1="${yy}" y2="${yy}"/><text class="adm-axis" x="${padL - 6}" y="${yy + 3.5}" text-anchor="end">${nf.format(Math.round(v))}</text>`;
  }
  labels.forEach((lab, i) => {
    const cx = padL + slot * i + slot / 2, total = bw * series.length + gap * (series.length - 1);
    series.forEach((s, k) => {
      const v = s.values[i], x = cx - total / 2 + k * (bw + gap), yy = y(v);
      out += `<rect class="adm-bar-${s.cls || 'a'}" x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, H - padB - yy).toFixed(1)}" rx="2.5"><title>${esc(lab)} · ${esc(s.name || '')}: ${nf.format(v)}</title></rect>`;
      if (showValues && series.length === 1) out += `<text class="adm-val" x="${cx}" y="${yy - 4}" text-anchor="middle">${nf.format(v)}</text>`;
    });
    if (i % labelEvery === 0) out += `<text class="adm-axis" x="${cx}" y="${H - 7}" text-anchor="middle">${esc(lab)}</text>`;
  });
  return svgBox(out + '</svg>');
}

/** Barras que ocupam toda a área disponível do card (redesenha no tamanho real, sem distorcer o texto). */
function fillChart(opts) {
  const box = el('div', { className: 'adm-chart adm-chart-fill', style: `min-height:${opts.height || 190}px` });
  let lastW = 0, lastH = 0;
  const narrow = window.matchMedia('(max-width: 1100px)'); // coluna única: o gráfico volta à proporção natural
  const paint = () => {
    if (narrow.matches) { if (lastW) { lastW = lastH = 0; box.innerHTML = barChart(opts).innerHTML; } return; }
    const w = Math.round(box.clientWidth), h = Math.round(box.clientHeight);
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    box.innerHTML = barChart({ ...opts, w: Math.max(320, w), height: Math.max(opts.height || 190, h) }).innerHTML;
  };
  box.innerHTML = barChart(opts).innerHTML;
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => requestAnimationFrame(paint)).observe(box);
  return box;
}

/** Paginação PADRÃO do painel (admin-ui.js › pager): "Mostrando X de Y", "Carregar mais resultados", "Voltar ao topo".
 *  O botão some quando tudo já está visível; o rodapé some só quando a lista está vazia. */
function pager(foot, total, shown, page, onMore, noun = 'itens') {
  if (!total) { foot.hidden = true; foot.replaceChildren(); return; }
  foot.hidden = false;
  foot.replaceChildren(uiPager({ shown, total, unit: noun, onMore }));
}

/** Rosca. segs: [{label, value, tone:'a'|'b'|'c'|'d'}] */
function donut(segs, centerTop, centerSub) {
  const total = segs.reduce((a, s) => a + s.value, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let off = 0, arcs = '';
  for (const s of segs) {
    const len = (s.value / total) * c;
    arcs += `<circle class="adm-seg-${s.tone}" r="${r}" cx="70" cy="70" fill="none" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"><title>${esc(s.label)}: ${nf.format(s.value)}</title></circle>`;
    off += len;
  }
  return svgBox(`<svg viewBox="0 0 140 140" role="img" aria-label="Gráfico de rosca"><circle r="${r}" cx="70" cy="70" fill="none" stroke-width="18" class="adm-seg-track"/>${arcs}<text x="70" y="70" text-anchor="middle" class="adm-donut-v">${esc(centerTop)}</text><text x="70" y="86" text-anchor="middle" class="adm-donut-s">${esc(centerSub)}</text></svg>`, 'adm-donut');
}

function kpis(items) {
  return el('div', { className: 'adm-kpis' }, items.map(([label, value, sub, delta]) => el('div', { className: 'adm-kpi' },
    el('div', { className: 'adm-kpi-l' }, label),
    el('div', { className: 'adm-kpi-v' }, value),
    el('div', { className: 'adm-kpi-s' }, sub || '',
      delta != null ? el('span', { className: 'adm-delta ' + (delta >= 0 ? 'up' : 'down') }, (delta >= 0 ? '+' : '−') + Math.abs(delta) + '%') : null))));
}

function hbars(rows, { fmt = (v) => nf.format(v), max } = {}) {
  const m = max || Math.max(1, ...rows.map((r) => r.value));
  return el('div', { className: 'adm-hbars' }, rows.map((r) => el('div', { className: 'adm-hbar' },
    el('span', { className: 'adm-hb-l', title: r.label }, r.label),
    el('span', { className: 'adm-track' + (r.tone === 'b' ? ' gray' : r.tone === 'bad' ? ' bad' : '') }, el('span', { style: `width:${Math.max(1.5, (r.value / m) * 100).toFixed(1)}%` })),
    el('span', { className: 'adm-hb-v' }, fmt(r.value), r.sub ? el('small', {}, r.sub) : null))));
}
const track = (pctW) => el('span', { className: 'adm-track' }, el('span', { style: `width:${Math.max(0, Math.min(100, pctW)).toFixed(1)}%` }));

function panel(title, sub, ...body) {
  return el('section', { className: 'panel adm-panel' },
    el('div', { className: 'adm-panel-h' }, el('div', {}, el('h2', {}, title), sub ? el('p', { className: 'muted' }, sub) : null)),
    ...body);
}
function panelFill(title, sub, ...body) {
  const p = panel(title, sub, ...body);
  p.classList.add('adm-panel-fill');
  return p;
}
function emptyState(title, text, action) {
  return el('div', { className: 'adm-empty' }, el('strong', {}, title), el('p', { className: 'muted' }, text), action || null);
}

/** Segmentado (radio). options: [[valor, rótulo(texto ou nós)]] */
function seg(options, value, onpick, label = 'Opções') {
  const box = el('div', { className: 'adm-seg', role: 'radiogroup', 'aria-label': label });
  options.forEach(([val, text], i) => {
    box.append(el('button', {
      type: 'button', role: 'radio', 'aria-checked': String(val === value), className: val === value ? 'active' : '',
      onclick: () => {
        for (const b of box.children) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
        box.children[i].classList.add('active'); box.children[i].setAttribute('aria-checked', 'true');
        onpick(val);
      },
    }, text));
  });
  return box;
}

function toggle(on, onchange, label) {
  const b = el('button', { type: 'button', role: 'switch', 'aria-checked': String(!!on), 'aria-label': label, className: 'adm-switch' + (on ? ' on' : '') },
    el('span', { className: 'adm-knob' }));
  b.addEventListener('click', () => {
    const v = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(v));
    b.classList.toggle('on', v);
    onchange(v);
  });
  return b;
}
const switchRow = (key, def, title, desc, onchange) => el('div', { className: 'adm-switch-row' },
  el('div', {}, el('div', { className: 'adm-sr-t' }, title), desc ? el('div', { className: 'adm-sr-d' }, desc) : null),
  toggle(S(key, def), (v) => { setS(key, v); onchange && onchange(v); }, title));

function field(label, control, hint) {
  return el('label', { className: 'adm-field' }, el('span', { className: 'adm-fl' }, label), control, hint ? el('span', { className: 'adm-hint' }, hint) : null);
}
const input = (key, def, attrs = {}) => el('input', { value: S(key, def), ...attrs, oninput: (e) => { setS(key, e.target.value); attrs.oninput && attrs.oninput(e); } });
function select(key, def, options, onchange) {
  const cur = S(key, def);
  return el('select', { onchange: (e) => { setS(key, e.target.value); onchange && onchange(e.target.value); } },
    options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return el('option', { value: v, selected: v === cur }, t); }));
}
const segS = (key, def, options, onchange, label) => seg(options.map((o) => (Array.isArray(o) ? o : [o, o])), S(key, def), (v) => { setS(key, v); onchange && onchange(v); }, label);

function section(title, desc, ...body) {
  return el('section', { className: 'panel adm-sec' },
    el('div', { className: 'adm-sec-h' }, el('h3', {}, title), desc ? el('p', { className: 'muted' }, desc) : null),
    el('div', { className: 'adm-sec-b' }, ...body));
}

function upload(key, label, spec) {
  const wrap = el('div', { className: 'adm-upload' });
  const fileIn = el('input', { type: 'file', accept: 'image/png,image/jpeg', className: 'adm-file', 'aria-label': label });
  function draw() {
    const u = mem.uploads[key];
    wrap.replaceChildren(
      u ? el('img', { src: u.url, alt: 'Pré-visualização de ' + label }) : el('div', { className: 'adm-up-ph', 'aria-hidden': 'true' }, ico('download', 18, 'adm-up-arrow')),
      el('div', { className: 'adm-up-tx' },
        el('strong', {}, u ? u.name : label),
        el('span', { className: 'muted' }, u ? 'Pré-visualização local (não enviada)' : spec),
        el('div', { className: 'adm-up-act' },
          el('button', { type: 'button', onclick: () => fileIn.click() }, u ? 'Trocar' : 'Escolher arquivo'),
          u ? el('button', { type: 'button', className: 'danger', onclick: () => { URL.revokeObjectURL(u.url); delete mem.uploads[key]; draw(); wrap.dispatchEvent(new Event('change')); } }, 'Remover') : null)),
      fileIn);
  }
  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0];
    if (!f) return;
    if (mem.uploads[key]) URL.revokeObjectURL(mem.uploads[key].url);
    mem.uploads[key] = { url: URL.createObjectURL(f), name: f.name };
    draw();
  });
  wrap.addEventListener('dragover', (e) => { e.preventDefault(); wrap.classList.add('drag'); });
  wrap.addEventListener('dragleave', () => wrap.classList.remove('drag'));
  wrap.addEventListener('drop', (e) => {
    e.preventDefault(); wrap.classList.remove('drag');
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f || !/^image\//.test(f.type)) return;
    if (mem.uploads[key]) URL.revokeObjectURL(mem.uploads[key].url);
    mem.uploads[key] = { url: URL.createObjectURL(f), name: f.name };
    draw();
    wrap.dispatchEvent(new Event('change'));
  });
  draw();
  return wrap;
}

const SWATCHES = ['#AF8C5A', '#6D4A1D', '#1F2937', '#2563EB', '#0E9F6E', '#7C3AED', '#DB2777', '#DC2626', '#EA580C', '#0891B2'];
function colorPicker(key, def, onchange) {
  const box = el('div', { className: 'adm-color' });
  const hex = el('input', { type: 'text', value: S(key, def), 'aria-label': 'Código hexadecimal', maxlength: '7', className: 'adm-hex' });
  const pick = el('input', { type: 'color', value: S(key, def), 'aria-label': 'Escolher cor' });
  const sw = el('div', { className: 'adm-swatches' });
  function apply(v, from) {
    if (!/^#[0-9a-f]{6}$/i.test(v)) return;
    setS(key, v.toUpperCase());
    if (from !== 'hex') hex.value = v.toUpperCase();
    if (from !== 'pick') pick.value = v;
    for (const b of sw.children) b.setAttribute('aria-pressed', String(b.dataset.c.toLowerCase() === v.toLowerCase()));
    onchange && onchange(v);
  }
  for (const c of SWATCHES) {
    const b = el('button', { type: 'button', className: 'adm-sw', style: `--sw:${c}`, 'aria-label': 'Cor ' + c, 'aria-pressed': String(c.toLowerCase() === S(key, def).toLowerCase()), onclick: () => apply(c) });
    b.dataset.c = c;
    sw.append(b);
  }
  hex.addEventListener('input', () => apply(hex.value.trim(), 'hex'));
  pick.addEventListener('input', () => apply(pick.value, 'pick'));
  box.append(el('div', { className: 'adm-color-in' }, pick, hex), sw);
  return box;
}

function stepper(value, onchange, disabled) {
  let v = value;
  const out = el('span', { className: 'adm-step-v' }, String(v));
  const set = (n) => { v = Math.max(0, Math.min(999, n)); out.textContent = String(v); onchange(v); };
  const box = el('div', { className: 'adm-stepper' + (disabled ? ' off' : '') },
    el('button', { type: 'button', 'aria-label': 'Diminuir', onclick: () => set(v - 1) }, '−'), out,
    el('button', { type: 'button', 'aria-label': 'Aumentar', onclick: () => set(v + 1) }, '+'));
  box.setValue = (n) => { v = n; out.textContent = String(n); };
  return box;
}

function saveBar(what) {
  return el('div', { className: 'adm-savebar' },
    el('span', { className: 'muted' }, 'As alterações ficam só nesta sessão (modo demonstração).'),
    btn('Salvar alterações', 'check', { primary: true, onclick: () => demo(`as configurações de “${what}” não foram salvas no servidor.`) }));
}

/** Abas internas sublinhadas (mesmo estilo das abas do painel). */
function innerTabs(tabs, active, onpick) {
  const box = el('div', { className: 'adm-tabs adm-inner-tabs', role: 'tablist' });
  for (const [k, t] of tabs) {
    const b = el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(k === active), className: 'adm-tab' + (k === active ? ' active' : ''),
      onclick: () => { for (const c of box.children) { c.classList.remove('active'); c.setAttribute('aria-selected', 'false'); } b.classList.add('active'); b.setAttribute('aria-selected', 'true'); onpick(k); },
    }, t);
    box.append(b);
  }
  return box;
}

/* ---------- Filtros em chips (padrão do painel: "Filtrado por: <campo>" + Aplicar; chip ativo com ×) ---------- */
let openPop = null;
function closePop() {
  if (!openPop) return;
  openPop.owner?.querySelector('.adm-fchip-b')?.setAttribute('aria-expanded', 'false');
  openPop.remove();
  openPop = null;
}
document.addEventListener('click', (e) => { if (openPop && !openPop.contains(e.target) && !openPop.owner.contains(e.target)) closePop(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
window.addEventListener('hashchange', closePop);

// Mantém o popover dentro da tela (margem de 16px): desloca para a esquerda se estourar a borda direita.
function placePop(pop) {
  pop.style.left = ''; pop.style.right = '';
  const vw = document.documentElement.clientWidth, M = 16;
  const r = pop.getBoundingClientRect();
  let dx = 0;
  if (r.right > vw - M) dx = vw - M - r.right;
  if (r.left + dx < M) dx = M - r.left;
  if (!dx) return;
  const base = (pop.offsetParent || pop.parentElement).getBoundingClientRect();
  pop.style.left = Math.round(r.left + dx - base.left) + 'px';
  pop.style.right = 'auto';
}
window.addEventListener('resize', () => { if (openPop) placePop(openPop); });
function filterChip(f, redraw) {
  const cur = f.value;
  const wrap = el('span', { className: 'adm-fchip' + (cur != null ? ' on' : '') });
  const curText = cur != null ? (f.options.find((o) => o[0] === cur) || [, cur])[1] : null;
  const main = el('button', {
    type: 'button', className: 'adm-fchip-b', 'aria-haspopup': 'dialog', 'aria-expanded': 'false',
    onclick: () => {
      if (openPop && openPop.owner === wrap) { closePop(); return; }
      closePop();
      let pick = cur ?? f.options[0][0];
      const name = 'adm-f-' + f.id + '-' + Math.random().toString(36).slice(2, 7);
      const pop = el('div', { className: 'adm-pop', role: 'dialog', 'aria-label': 'Filtrado por: ' + f.label },
        el('div', { className: 'adm-pop-t' }, 'Filtrado por: ' + f.label),
        el('div', { className: 'adm-pop-opts', role: 'radiogroup' }, f.options.map(([v, t]) => el('label', { className: 'adm-pop-o' },
          el('input', { type: 'radio', name, checked: v === pick, onchange: () => { pick = v; } }), el('span', {}, t)))),
        btn('Aplicar', null, { primary: true, onclick: () => { closePop(); f.set(pick); redraw(); } }));
      pop.owner = wrap;
      wrap.append(pop);
      placePop(pop);
      openPop = pop;
      main.setAttribute('aria-expanded', 'true');
      pop.querySelector('input:checked, input')?.focus();
    },
  }, cur != null ? [el('span', { className: 'adm-fchip-k' }, f.label), ' · ', curText] : [f.label, ico('chevdown', 14)]);
  wrap.append(main);
  if (cur != null) wrap.append(el('button', { type: 'button', className: 'adm-fchip-x', 'aria-label': 'Remover filtro ' + f.label, title: 'Remover filtro ' + f.label, onclick: () => { f.set(null); redraw(); } }, ico('x', 13)));
  return wrap;
}
/** Botão "Filtros" + linha de chips. filters: [{ id, label, options, value, set }] */
function filterBar(rep, filters, redraw) {
  const active = filters.filter((f) => f.value != null).length;
  const row = el('div', { className: 'adm-fchips' }, filters.map((f) => filterChip(f, redraw)));
  row.hidden = !(active || mem.fopen[rep]);
  const toggleBtn = btn('Filtros', 'filter', {
    cls: 'adm-fbtn' + (active ? ' has' : ''),
    onclick: () => { mem.fopen[rep] = row.hidden; row.hidden = !row.hidden; toggleBtn.setAttribute('aria-expanded', String(!row.hidden)); },
  });
  toggleBtn.setAttribute('aria-expanded', String(!row.hidden));
  if (active) toggleBtn.append(el('span', { className: 'adm-n' }, active));
  return { toggleBtn, row };
}

/* =====================================================================
   Períodos (fictícios, determinísticos)
   ===================================================================== */
// Relógio ÚNICO (admin-data.js › APP_NOW): "hoje", meses e horários dos relatórios partem do mesmo instante da saudação.
const TODAY = new Date(APP_NOW.getFullYear(), APP_NOW.getMonth(), APP_NOW.getDate());
// Instante N minutos antes do relógio único (para listas com data e hora).
const minsAgo = (m) => new Date(Math.floor(APP_NOW.getTime() / 60000) * 60000 - m * 60000);
const PLATFORM_START = new Date(2025, 0, 6);
const p2 = (n) => String(n).padStart(2, '0');
const dd = (d) => p2(d.getDate()) + '/' + p2(d.getMonth() + 1);
const fmtD = (d) => dd(d) + '/' + d.getFullYear();
const isoD = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parseIso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((b - a) / 86400000) + 1;
const LIFE_DAYS = dayDiff(PLATFORM_START, TODAY);
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const PERIODS = {
  ranking: { def: 'month', opts: [['month', 'Este mês'], ['last', 'Mês passado'], ['all', 'Tudo'], ['custom', 'Personalizado']] },
  exams: { def: 'all', opts: [['all', 'Tudo'], ['month', 'Este mês'], ['last', 'Mês passado'], ['custom', 'Personalizado']] },
  support: { def: '90', opts: [['30', '30 dias'], ['90', '90 dias'], ['365', '365 dias'], ['custom', 'Personalizado']] },
};
const perOf = (rep) => mem.per[rep] || PERIODS[rep].def;
function rangeOf(rep) {
  const v = perOf(rep);
  if (v === 'month') return { from: new Date(TODAY.getFullYear(), TODAY.getMonth(), 1), to: TODAY };
  if (v === 'last') return { from: new Date(TODAY.getFullYear(), TODAY.getMonth() - 1, 1), to: new Date(TODAY.getFullYear(), TODAY.getMonth(), 0) };
  if (v === 'all') return { from: PLATFORM_START, to: TODAY };
  if (v === 'custom') return mem.custom[rep] || { from: addDays(TODAY, -29), to: TODAY };
  return { from: addDays(TODAY, -(Number(v) - 1)), to: TODAY };
}
// Dias do intervalo que caem dentro da vida da plataforma (0 = nada a mostrar).
function effDays(r) {
  const a = r.from < PLATFORM_START ? PLATFORM_START : r.from;
  const b = r.to > TODAY ? TODAY : r.to;
  return b < a ? 0 : dayDiff(a, b);
}
const rangeLabel = (r) => fmtD(r.from) + ' a ' + fmtD(r.to);

function periodPicker(rep, redraw) {
  const cur = perOf(rep);
  const r = rangeOf(rep);
  const wrap = el('div', { className: 'adm-period' });
  wrap.append(seg(PERIODS[rep].opts, cur, (v) => { mem.per[rep] = v; redraw(); }, 'Período do relatório'));
  if (cur === 'custom') {
    const from = el('input', { type: 'date', value: isoD(r.from), min: isoD(PLATFORM_START), max: isoD(TODAY), 'aria-label': 'Data inicial' });
    const to = el('input', { type: 'date', value: isoD(r.to), min: isoD(PLATFORM_START), max: isoD(TODAY), 'aria-label': 'Data final' });
    const err = el('span', { className: 'adm-err', role: 'alert' });
    wrap.append(el('div', { className: 'adm-custom' }, from, el('span', { className: 'muted' }, 'até'), to,
      btn('Aplicar', null, { onclick: () => {
        const a = parseIso(from.value), b = parseIso(to.value);
        if (!a || !b || a > b) { err.textContent = 'Escolha uma data inicial anterior à final.'; return; }
        mem.custom[rep] = { from: a, to: b }; redraw();
      } }), err));
  }
  wrap.append(el('span', { className: 'muted adm-range' }, rangeLabel(r)));
  return wrap;
}

/** Barra de ferramentas do relatório: período (quando existe) + Filtros. */
function repToolbar(rep, { period = false, filters = [], redraw }) {
  const bar = el('div', { className: 'adm-rep-bar' });
  const left = el('div', { className: 'adm-rep-tools' });
  if (period) left.append(periodPicker(rep, redraw));
  let row = null;
  if (filters.length) {
    const fb = filterBar(rep, filters, redraw);
    left.append(fb.toggleBtn);
    row = fb.row;
  }
  bar.append(left);
  return row ? [bar, row] : [bar];
}

// Distribui `total` em `n` baldes com pesos determinísticos (soma exata).
function spread(total, weights, seed) {
  const r = rng(seed);
  const w = weights.map((x) => x * (0.6 + r() * 0.8));
  const s = w.reduce((a, b) => a + b, 0) || 1;
  const out = w.map((x) => Math.floor((x / s) * total));
  let rest = total - out.reduce((a, b) => a + b, 0);
  for (let i = 0; rest > 0; i = (i + 1) % out.length, rest--) out[(i * 7) % out.length]++;
  return out;
}
// Baldes do eixo X conforme o tamanho do intervalo: por dia, por semana ou por mês.
function bucketsFor(r) {
  const days = dayDiff(r.from, r.to);
  const list = [];
  if (days <= 31) {
    for (let i = 0; i < days; i++) { const d = addDays(r.from, i); list.push({ label: dd(d), w: d.getDay() === 0 || d.getDay() === 6 ? 0.55 : 1 }); }
    return { list, unit: 'dia', every: days > 14 ? 5 : 1 };
  }
  if (days <= 120) {
    for (let d = new Date(r.from); d <= r.to; d = addDays(d, 7)) list.push({ label: dd(d), w: 1 });
    return { list, unit: 'semana', every: 2 };
  }
  const span = (r.to.getFullYear() - r.from.getFullYear()) * 12 + r.to.getMonth() - r.from.getMonth();
  for (let i = 0; i <= span; i++) {
    const d = new Date(r.from.getFullYear(), r.from.getMonth() + i, 1);
    list.push({ label: MONTHS[d.getMonth()] + (span > 11 ? '/' + String(d.getFullYear()).slice(2) : ''), w: 1 });
  }
  return { list, unit: 'mês', every: span > 14 ? 3 : 1 };
}

/* =====================================================================
   RELATÓRIOS — hub (Interação · Aprendizagem · Operação) + páginas por ?r=
   ===================================================================== */
const REPORT_GROUPS = {
  interaction: {
    title: 'Interação', sub: 'Quem está ativo e quem se destaca',
    items: [
      { key: 'students', icon: 'users', title: 'Alunos', desc: 'Quem está ativo, quem deixou de participar e quem nunca acessou' },
      { key: 'ranking', icon: 'trophy', title: 'Ranking', desc: 'Os alunos com mais pontos no período' },
    ],
  },
  learning: {
    title: 'Aprendizagem', sub: 'Como o aluno avança dentro do conteúdo',
    items: [
      { key: 'products', icon: 'box', title: 'Produtos', desc: 'Quanto os alunos avançam em cada produto' },
      { key: 'exams', icon: 'exam', title: 'Exames', desc: 'Aprovação e distribuição de notas por exame' },
      { key: 'certificates', icon: 'award', title: 'Certificados', desc: 'Emissões por produto ao longo do tempo' },
    ],
  },
  operation: {
    title: 'Operação', sub: 'A saúde da operação: atendimento e base de e-mails',
    items: [
      { key: 'support', icon: 'headset', title: 'Atendimento', desc: 'Volume, tempo de resposta e carga da equipe' },
      { key: 'bounces', icon: 'mail', title: 'E-mails inválidos', desc: 'Endereços que não estão recebendo os e-mails da plataforma' },
    ],
  },
};
const REPORT_OWNER = new Map();
for (const [gk, g] of Object.entries(REPORT_GROUPS)) for (const it of g.items) REPORT_OWNER.set(it.key, gk);

function reportTabs(current) {
  const tabs = [['hub', 'Relatórios', 'chart', '#/reports/interaction'], ['exports', 'Exportações', 'download', '#/reports/exports']];
  return el('nav', { className: 'adm-tabs', 'aria-label': 'Relatórios' },
    tabs.map(([k, t, i, href]) => el('a', { className: 'adm-tab' + (k === current ? ' active' : ''), href, 'aria-current': k === current ? 'page' : null }, ico(i, 15), t)));
}

// Rola até a âncora do grupo depois que o Shell montar a view (ele zera o scroll ao trocar a tela).
function scrollToAnchor(id) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const t = document.getElementById(id);
    if (t) t.scrollIntoView({ block: 'start' });
  }));
}

function hubGroup(id, title, sub, cards) {
  return el('section', { className: 'adm-hub-g', id, 'aria-labelledby': id + '-t' },
    el('div', { className: 'adm-hub-gh' }, el('h2', { id: id + '-t' }, title), el('p', { className: 'muted' }, sub)),
    el('div', { className: 'adm-hub-cards' }, cards.map((c) => el('a', { className: 'adm-hub-card', href: c.href },
      ico(c.icon, 18, 'adm-hub-ic'),
      el('span', { className: 'adm-hub-tx' },
        el('span', { className: 'adm-hub-t' }, c.title, c.badge || null),
        el('span', { className: 'adm-hub-d' }, c.desc)),
      ico('chev', 16, 'adm-hub-go')))));
}

function renderReportsHub(container, gk) {
  container.append(
    head('Relatórios', 'Escolha o relatório que você quer consultar.'),
    reportTabs('hub'),
    el('div', { className: 'adm-hub' }, Object.entries(REPORT_GROUPS).map(([k, g]) =>
      hubGroup('adm-g-' + k, g.title, g.sub, g.items.map((it) => ({ ...it, href: `#/reports/${k}?r=${it.key}` }))))));
  container.querySelector('#adm-g-' + gk)?.classList.add('is-target');
  if (gk !== 'interaction') scrollToAnchor('adm-g-' + gk);
}

function exportBtn(what) {
  return btn('Exportar', 'download', { onclick: () => {
    const list = exportsList();
    const code = Math.random().toString(36).slice(2, 10).toUpperCase();
    list.unshift({ id: 'e' + Date.now(), type: what, desc: 'Gerado a partir do relatório', file: code + '.xls', author: 'Você', date: stamp(new Date(Math.max(Date.now(), APP_NOW.getTime()))), status: 'processing', size: 'gerando…' });
    demo(`a exportação de “${what}” entrou em Relatórios › Exportações (arquivo fictício).`);
  } });
}

function renderReportRoute(container, gk) {
  const r = getQ('r');
  const owner = REPORT_OWNER.get(r);
  const it = owner && REPORT_GROUPS[owner].items.find((i) => i.key === r);
  const rep = it && own(REPORTS, r);
  if (!rep) { renderReportsHub(container, gk); return; }
  // Relatório de aulas de um produto: #/reports/learning?r=products&p=<id>
  const prodId = r === 'products' ? getQ('p') : null;
  const prod = prodId && PRODUCTS.find((x) => x.id === prodId);
  const body = el('div', { className: 'adm-report' });
  const draw = () => body.replaceChildren(...[].concat(prod ? repProductLessons(prod) : rep({ redraw: draw })));
  if (prod) {
    container.append(backLink(`#/reports/${owner}?r=products`, 'Produtos'), head(prod.name, 'Visualizações e avaliações por aula'), body);
  } else {
    container.append(backLink('#/reports/' + owner, 'Voltar a Relatórios'), head(it.title, it.desc, exportBtn(it.title)), body);
  }
  draw();
}

/* ---------- Interação › Alunos (sem seletor de período) ---------- */
function repStudents() {
  const total = CANON.students;
  // Faixas do dashboard (dia de calendário): Hoje · Ontem · 2–7 · 8–14 · 15–30 dias. A base de Alunos segue exatamente essas faixas,
  // então cada segmento abre #/students?access=<filtro> com a MESMA contagem.
  const bk = metrics.access30d.buckets.map((b) => b.count);
  const last7 = bk[0] + bk[1] + bk[2]; // acessaram nos últimos 7 dias (0–7)
  const d8to14 = bk[3]; // último acesso há 8–14 dias
  const never = CANON.neverAccessed;
  const over15 = total - last7 - d8to14 - never; // último acesso há 15 dias ou mais
  const segs = [
    { label: 'Acessaram nos últimos 7 dias', short: 'Últimos 7 dias', value: last7, tone: 'a', q: '7d' },
    { label: 'Sem acesso há 8–14 dias', short: 'Sem acesso 8–14d', value: d8to14, tone: 'c', q: '7to15' },
    { label: 'Sem acesso há 15 dias ou mais', short: 'Sem acesso 15d+', value: over15, tone: 'b', q: 'no15' },
    { label: 'Nunca acessaram', short: 'Nunca acessaram', value: never, tone: 'd', q: 'never' },
  ];
  const big = segs.reduce((a, b) => (b.value > a.value ? b : a));
  const reg = metrics.registrations12m;
  const regTotal = reg.newRegistrations.reduce((a, b) => a + b, 0);
  return [
    // "Ativos" (KPI do dashboard, como no original) = interagiram; "acessaram" = entraram na plataforma.
    kpis([
      ['Total de alunos', nf.format(total), 'na plataforma'],
      ['Novos nos últimos 30 dias', nf.format(CANON.new4w), 'vs. 30 dias anteriores', reg.last4wDeltaPct],
      ['Ativos nos últimos 7 dias', nf.format(CANON.active7d), `interagiram (aulas, comentários, quiz) · de ${nf.format(last7)} que acessaram`],
      ['Acessaram nos últimos 30 dias', nf.format(CANON.access30d), pct.format((CANON.access30d / total) * 100) + '% da base'],
    ]),
    el('div', { className: 'adm-2col adm-2col-r' },
      panel('Distribuição por nível de interação', 'Clique em um grupo para ver a lista de alunos',
        el('div', { className: 'adm-donut-wrap' },
          donut(segs, Math.round((big.value / total) * 100) + '%', big.short),
          el('ul', { className: 'adm-legend' }, segs.map((s) => el('li', {},
            el('a', { href: '#/students?access=' + s.q },
              el('span', { className: 'adm-dot adm-seg-bg-' + s.tone }), el('span', { className: 'adm-lg-l' }, s.label),
              el('strong', {}, nf.format(s.value)), el('small', {}, pct.format((s.value / total) * 100) + '%')))))),
        el('p', { className: 'adm-sr' }, segs.map((s) => `${s.label}: ${nf.format(s.value)} (${pct.format((s.value / total) * 100)}%)`).join('; ') + '. Total: ' + nf.format(total) + ' alunos.')),
      panelFill('Novos registros', `Registros realizados nos últimos 12 meses · +${nf.format(regTotal)} no período`,
        fillChart({ labels: reg.months, series: [{ values: reg.newRegistrations, cls: 'a', name: 'Registros' }], showValues: true, height: 240, w: 640 }))),
  ];
}

/* ---------- Interação › Ranking (Este mês · Mês passado · Tudo · Personalizado) ---------- */
// Catálogo ÚNICO (Conteúdo › Produtos): mesmos produtos, vitrines, aulas, exames e certificados.
const PRODUCTS = ALL_PRODUCTS.map((p) => ({
  id: p.id, name: p.name, shelf: p.vitrine, access: p.students, lessons: p.lessons, modules: p.modules,
  exam: !!p.exams, cert: !!p.cert, completion: p.completion, status: p.status,
}));
const SHELVES = VITRINES.map((v) => [v.name, v.name]);
const productOpts = (list = PRODUCTS) => list.map((p) => [p.id, p.name]);
const RANK_BASE = studentBase().filter((st) => st.points > 0).sort((a, b) => b.points - a.points || a.id - b.id);
const rankPool = (prod) => (prod ? RANK_BASE.filter((st) => st.products.includes(prod)) : RANK_BASE);
function repRanking({ redraw }) {
  const r = rangeOf('ranking');
  const days = effDays(r);
  const prod = F('ranking', 'product');
  const isAll = perOf('ranking') === 'all';
  const frac = Math.min(1, days / LIFE_DAYS);
  const tools = repToolbar('ranking', { period: true, redraw, filters: [{ id: 'product', label: 'Produto', options: productOpts(), value: prod, set: (v) => setF('ranking', 'product', v) }] });
  // Alunos DA BASE com pontos (com o produto, se filtrado). "Tudo" sem produto = st.points exatos; outros períodos = fração
  // determinística dos pontos. KPIs (participantes, total, média) somam a base inteira, não uma amostra.
  const per = perOf('ranking');
  // Só pontua no período quem já tinha conta antes do fim do período e acessou depois do início (offsets da base).
  const nowM = Math.floor(APP_NOW.getTime() / 60000);
  const sinceFrom = nowM - Math.floor(r.from.getTime() / 60000), sinceTo = nowM - Math.floor(addDays(r.to, 1).getTime() / 60000);
  const inPeriod = (s) => isAll || (s.mins != null && s.mins <= sinceFrom && s.co >= sinceTo);
  const rows = days ? rankPool(prod).filter(inPeriod).map((s) => {
    const base = isAll && !prod ? s.points : s.points * Math.pow(frac, 0.8) * (0.7 + rng(s.id + per + days + prod)() * 0.6) * (prod ? 0.45 : 1);
    return { id: s.id, name: s.name, pts: Math.round(base) };
  }).filter((s) => s.pts > 0).sort((a, b) => b.pts - a.pts || a.id - b.id) : [];
  if (!rows.length) {
    return [...tools, panel('Ranking do período', rangeLabel(r), emptyState('Ranking vazio', 'Nenhuma pontuação registrada no período selecionado.'))];
  }
  const participants = rows.length;
  const totalPts = rows.reduce((a, s) => a + s.pts, 0);
  const avg = Math.round(totalPts / participants);
  const max = rows[0].pts;
  return [
    ...tools,
    kpis([
      ['Participantes', nf.format(participants), 'alunos com pontuação'],
      ['Total de pontos', nf.format(totalPts), rangeLabel(r)],
      ['Média por aluno', nf.format(avg), 'pontos no período'],
    ]),
    panel('Ranking do período', 'Top alunos por pontos acumulados',
      el('ol', { className: 'adm-rank' }, rows.slice(0, 12).map((s, i) => el('li', {},
        el('span', { className: 'adm-rank-pos' + (i < 3 ? ' top' : '') }, i + 1),
        avatar(s.name),
        el('div', { className: 'adm-rank-n' }, el('a', { href: '#/students?aluno=' + s.id, className: 'adm-rank-link', style: 'color:inherit;font-weight:500' }, s.name), track((s.pts / max) * 100)),
        el('span', { className: 'adm-rank-pts' }, nf.format(s.pts), el('small', {}, ' pts')))))),
  ];
}

/* ---------- Aprendizagem › Produtos ---------- */
let productQuery = '';
function productStats(pr) {
  const r = rng(pr.id + 'stats');
  const withProgress = Math.round(pr.access * (0.32 + r() * 0.3));
  return { withProgress, avg: pr.completion };
}
function repProducts({ redraw }) {
  const shelf = F('products', 'shelf');
  const tools = repToolbar('products', { redraw, filters: [{ id: 'shelf', label: 'Vitrine', options: SHELVES, value: shelf, set: (v) => setF('products', 'shelf', v) }] });
  const list = el('div', { className: 'list adm-prod-list' });
  const foot = el('div', { className: 'adm-listfoot' });
  const PAGE = 15;
  let shown = PAGE;
  const drawList = () => {
    const q = norm(productQuery);
    const rows = PRODUCTS.filter((pr) => (!shelf || pr.shelf === shelf) && (!q || norm(pr.name).includes(q)));
    pager(foot, rows.length, shown, PAGE, () => { shown += PAGE; drawList(); }, 'produtos');
    list.replaceChildren(...(rows.length ? rows.slice(0, shown).map((pr) => {
      const st = productStats(pr);
      return el('div', { className: 'lrow adm-prod' },
        el('div', { className: 'lmain' },
          el('div', { className: 'adm-shelf' }, pr.shelf),
          el('a', { className: 'l1 adm-plink', href: '#/content/products?product=' + encodeURIComponent(pr.id) }, pr.name)),
        el('div', { className: 'adm-prod-c' }, el('span', { className: 'adm-num' }, nf.format(st.withProgress) + ' / ' + nf.format(pr.access)), el('span', { className: 'muted' }, 'Com progresso / acesso')),
        el('div', { className: 'adm-prod-p' }, track(st.avg), el('span', { className: 'adm-num' }, st.avg + '%')),
        el('a', { className: 'button adm-btn', href: `#/reports/learning?r=products&p=${pr.id}` }, pr.lessons + ' aulas', ico('chev', 14)));
    }) : [emptyState('Nenhum produto encontrado', 'Tente outro termo de busca ou remova o filtro.')]));
  };
  drawList();
  return [
    ...tools,
    kpis([
      ['Total de produtos', nf.format(PRODUCTS.length), `em ${nf.format(VITRINES.length)} vitrines`],
      ['Aulas no catálogo', nf.format(PRODUCTS.reduce((a, p) => a + p.lessons, 0)), 'somando todos os produtos'],
      ['Certificados emitidos', nf.format(CANON.certificates), CANON.certificates ? 'em todos os produtos' : `nenhum emitido · ${nf.format(PRODUCTS.filter((p) => p.cert).length)} produtos com certificado ativo`],
    ]),
    el('div', { className: 'searchbar' },
      el('input', { type: 'search', placeholder: 'Buscar produto...', value: productQuery, 'aria-label': 'Buscar produto', oninput: (e) => { productQuery = e.target.value; shown = PAGE; drawList(); } })),
    list, foot,
  ];
}
function repProductLessons(pr) {
  const st = productStats(pr);
  const r = rng(pr.id + 'lessons');
  let views = Math.round(pr.access * 2.4);
  const mods = pr.modules.map((m) => ({ m: m.name, ls: m.lessons.map((l) => { views = Math.round(views * (0.78 + r() * 0.18)); return { name: l.name.replace(/^\d+\.\s*/, ''), views, draft: l.status === 'draft' }; }) }));
  const flat = mods.flatMap((x) => x.ls);
  const max = Math.max(1, ...flat.map((l) => l.views));
  const likes = Math.round(pr.access * 0.11), dislikes = Math.round(likes * 0.06);
  let n = 0;
  return [
    kpis([
      ['Alunos com progresso', nf.format(st.withProgress), nf.format(pr.access) + ' alunos com acesso'],
      ['Acessos', nf.format(flat.reduce((a, l) => a + l.views, 0)), `em ${nf.format(pr.lessons)} aulas deste produto`],
      ['Progresso médio', st.avg + '%', nf.format(Math.round(st.withProgress * 3.4)) + ' aulas concluídas'],
      ['Curtidas / não curtidas', likes + dislikes ? Math.round((likes / (likes + dislikes)) * 100) + '%' : '—', nf.format(likes) + ' curtidas · ' + nf.format(dislikes) + ' não curtidas'],
    ]),
    ...(mods.length ? mods.map((mod, mi) => panel(`Módulo ${mi + 1} — ${mod.m}`, null,
      el('ol', { className: 'adm-lessons' }, mod.ls.map((l) => el('li', {},
        el('span', { className: 'adm-ls-i' }, ++n),
        el('span', { className: 'adm-ls-n' }, l.name, l.draft ? el('small', { className: 'muted' }, ' · rascunho') : null),
        track((l.views / max) * 100),
        el('span', { className: 'adm-ls-v' }, nf.format(l.views) + ' visualizações'))))))
      : [panel('Aulas', null, emptyState('Produto sem aulas', 'Adicione módulos e aulas em Conteúdo › Produtos.'))]),
  ];
}

/* ---------- Aprendizagem › Exames (Tudo · Este mês · Mês passado · Personalizado) ---------- */
let examQuery = '';
function repExams({ redraw }) {
  const r = rangeOf('exams');
  const days = effDays(r);
  const frac = Math.min(1, days / LIFE_DAYS);
  const prod = F('exams', 'product');
  const withExam = PRODUCTS.filter((x) => x.exam);
  const tools = repToolbar('exams', { period: true, redraw, filters: [{ id: 'product', label: 'Produto', options: productOpts(withExam), value: prod, set: (v) => setF('exams', 'product', v) }] });
  const exams = withExam.filter((pr) => !prod || pr.id === prod).map((pr) => {
    const g = rng('exam' + pr.id);
    const allDone = Math.round(pr.access * (0.22 + g() * 0.18));
    const j = rng('exam' + pr.id + perOf('exams') + days)();
    const done = perOf('exams') === 'all' ? allDone : Math.round(allDone * Math.pow(frac, 0.9) * (0.8 + j * 0.4));
    const rate = Math.round(62 + g() * 32);
    return { name: 'Prova final — ' + pr.name, done, pass: Math.round((done * rate) / 100), rate, grade: 6.2 + g() * 3.1 };
  });
  const search = el('div', { className: 'searchbar' }, el('input', { type: 'search', placeholder: 'Buscar exame...', value: examQuery, 'aria-label': 'Buscar exame', oninput: (e) => { examQuery = e.target.value; eShown = EPAGE; drawTable(); } }));
  const tableBox = el('div');
  const examFoot = el('div', { className: 'adm-listfoot' });
  const EPAGE = 15;
  let eShown = EPAGE;
  const drawTable = () => {
    const q = norm(examQuery);
    const rows = exams.filter((e) => !q || norm(e.name).includes(q));
    pager(examFoot, rows.length, eShown, EPAGE, () => { eShown += EPAGE; drawTable(); }, 'exames');
    tableBox.replaceChildren(rows.length ? table(['Exame', 'Conclusões', 'Aprovados', 'Aprovação', 'Nota média'], rows.slice(0, eShown).map((e) => el('tr', {},
      el('td', {}, e.name), el('td', { className: 'num' }, nf.format(e.done)), el('td', { className: 'num' }, nf.format(e.pass)),
      el('td', {}, el('div', { className: 'adm-cell-bar' }, track(e.rate), e.done ? e.rate + '%' : '—')),
      el('td', { className: 'num' }, e.done ? e.grade.toFixed(1).replace('.', ',') : '—'))))
      : emptyState('Nenhum exame encontrado', 'Crie exames nos seus cursos para acompanhar aqui o desempenho.'));
  };
  drawTable();
  const done = exams.reduce((a, e) => a + e.done, 0), pass = exams.reduce((a, e) => a + e.pass, 0);
  if (!done) {
    return [...tools,
      kpis([['Exames', nf.format(exams.length), 'produtos com exame ativo'], ['Conclusões', '0', rangeLabel(r)], ['Taxa de aprovação', '—', 'sem conclusões'], ['Nota média', '—', 'de 0 a 10']]),
      panel('Aprovação', 'Aprovados vs. reprovados', emptyState('Nenhum exame finalizado', 'Ainda não há exames finalizados para mostrar.')),
      search, tableBox, examFoot];
  }
  const avg = exams.reduce((a, e) => a + e.grade * e.done, 0) / done;
  const ranges = ['0–2', '2–4', '4–6', '6–7', '7–8', '8–9', '9–10'];
  const dist = spread(done, [0.03, 0.06, 0.13, 0.17, 0.24, 0.22, 0.15], 'dist' + perOf('exams') + days + prod);
  return [
    ...tools,
    kpis([
      ['Exames', nf.format(exams.length), 'produtos com exame ativo'],
      ['Conclusões', nf.format(done), rangeLabel(r)],
      ['Taxa de aprovação', Math.round((pass / done) * 100) + '%', nf.format(pass) + ' aprovados'],
      ['Nota média', avg.toFixed(1).replace('.', ','), 'de 0 a 10'],
    ]),
    el('div', { className: 'adm-2col adm-2col-r' },
      panel('Aprovação', 'Aprovados vs. reprovados',
        el('div', { className: 'adm-donut-wrap' },
          donut([{ label: 'Aprovados', value: pass, tone: 'a' }, { label: 'Reprovados', value: done - pass, tone: 'b' }], Math.round((pass / done) * 100) + '%', 'aprovação'),
          el('ul', { className: 'adm-legend' },
            el('li', {}, el('span', {}, el('span', { className: 'adm-dot adm-seg-bg-a' }), el('span', { className: 'adm-lg-l' }, 'Aprovados'), el('strong', {}, nf.format(pass)))),
            el('li', {}, el('span', {}, el('span', { className: 'adm-dot adm-seg-bg-b' }), el('span', { className: 'adm-lg-l' }, 'Reprovados'), el('strong', {}, nf.format(done - pass))))))),
      panel('Distribuição de notas', 'Finalizações por faixa de nota',
        barChart({ labels: ranges, series: [{ values: dist, cls: 'a', name: 'Finalizações' }], showValues: true, height: 200 }))),
    search, tableBox, examFoot,
  ];
}

/* ---------- Aprendizagem › Certificados (CANON.certificates = 0 → estados vazios) ---------- */
function repCertificates({ redraw }) {
  const shelf = F('certificates', 'shelf');
  const withCert = PRODUCTS.filter((p) => p.cert);
  const shelves = SHELVES.filter(([v]) => withCert.some((p) => p.shelf === v));
  const tools = repToolbar('certificates', { redraw, filters: [{ id: 'shelf', label: 'Vitrine', options: shelves, value: shelf, set: (v) => setF('certificates', 'shelf', v) }] });
  const issued = CANON.certificates;
  const months = Array.from({ length: 12 }, (_, i) => MONTHS[(TODAY.getMonth() + 1 + i) % 12]);
  const rows = withCert.filter((p) => !shelf || p.shelf === shelf);
  const list = el('div', { className: 'list' });
  const foot = el('div', { className: 'adm-listfoot' });
  const PAGE = 10;
  let shown = PAGE;
  const draw = () => {
    pager(foot, rows.length, shown, PAGE, () => { shown += PAGE; draw(); }, 'produtos');
    list.replaceChildren(...rows.slice(0, shown).map((p) => el('div', { className: 'lrow' },
      glyph('adm-ic-award', 'award'),
      el('div', { className: 'lmain' }, el('div', { className: 'adm-shelf' }, p.shelf), el('div', { className: 'l1' }, p.name)),
      el('div', { className: 'lmeta' }, el('span', {}, '0 emitidos'), badge('ok', 'Certificado ativo')))));
  };
  draw();
  return [
    ...tools,
    kpis([
      ['Certificados emitidos', nf.format(issued), 'desde o início da plataforma'],
      ['Produtos com certificado', nf.format(withCert.length), 'de ' + nf.format(PRODUCTS.length) + ' produtos'],
      ['Emitidos a alunos excluídos', '0', 'mantidos para validação'],
    ]),
    panel('Emissões nos últimos 12 meses', 'Certificados emitidos por mês',
      issued ? barChart({ labels: months, series: [{ values: months.map(() => 0), cls: 'a', name: 'Emissões' }], height: 190, w: 900 })
        : emptyState('Sem emissões no período', 'Nenhum certificado foi emitido nos últimos 12 meses.')),
    panel('Por produto', `${nf.format(rows.length)} ${rows.length === 1 ? 'produto' : 'produtos'} com certificado ativo · nenhuma emissão até agora`,
      rows.length ? list : emptyState('Nenhum certificado ativo', 'Ative o certificado nos seus cursos para acompanhar aqui as emissões.', btn('Ir para Produtos', 'box', { href: '#/content/products' })),
      foot),
  ];
}

/* ---------- Operação › Atendimento (30 · 90 (padrão) · 365 dias · Personalizado) ---------- */
const ADMINS = [
  { name: 'Marcos Vieira', email: 'marcos.vieira@exemplo.com', role: 'Super Admin', last: 'há 3 horas', created: '12/03/2025', twofa: true },
  { name: 'Patrícia Lopes', email: 'patricia.lopes@exemplo.com', role: 'Admin', last: 'há 1 dia', created: '02/06/2025', twofa: true },
  { name: 'Rodrigo Sales', email: 'rodrigo.sales@exemplo.com', role: 'Suporte', last: 'há 20 minutos', created: '18/08/2025', twofa: false },
  { name: 'Juliana Prates', email: 'juliana.prates@exemplo.com', role: 'Suporte', last: 'há 2 dias', created: '05/10/2025', twofa: false },
  { name: 'Fernanda Abreu', email: 'fernanda.abreu@exemplo.com', role: 'Admin', last: 'há 5 dias', created: '21/01/2026', twofa: true },
];
// Respostas em 90 dias (base) e fila atual (CANON) por canal.
const CHANNELS = [
  { k: 'tickets', t: 'Suporte', cls: 'a', base90: 640, open: CANON.tickets, openTxt: 'abertos', median: '2 h 10 min', href: '#/support/tickets' },
  { k: 'questions', t: 'Perguntas', cls: 'b', base90: 410, open: CANON.questions, openTxt: 'sem resposta', median: '9 h 45 min', href: '#/support/questions' },
  { k: 'comments', t: 'Comentários', cls: 'c', base90: 110, open: CANON.comments, openTxt: 'sem réplica', median: '3 h 20 min', href: '#/support/comments' },
];
const MEDIAN_ALL = { 30: '4 h 05 min', 90: '4 h 40 min', 365: '5 h 15 min' };
function repSupport({ redraw }) {
  const r = rangeOf('support');
  const days = effDays(r);
  const chF = F('support', 'channel');
  const agF = F('support', 'agent');
  const tools = repToolbar('support', { period: true, redraw, filters: [
    { id: 'channel', label: 'Canal', options: CHANNELS.map((c) => [c.k, c.t]), value: chF, set: (v) => setF('support', 'channel', v) },
    { id: 'agent', label: 'Agente', options: ADMINS.slice(0, 4).map((a) => [a.email, a.name]), value: agF, set: (v) => setF('support', 'agent', v) },
  ] });
  const kWaiting = ['Aguardando resposta', nf.format(CANON.attention), `${nf.format(CANON.tickets)} tickets · ${nf.format(CANON.questions)} perguntas · ${nf.format(CANON.comments)} comentários`];
  if (!days) {
    return [...tools,
      kpis([['Respostas no período', '0', rangeLabel(r)], ['Agentes ativos', '0', 'no período'], ['Mediana da 1ª resposta', '—', 'todos os canais'], kWaiting]),
      panel('Volume por canal', rangeLabel(r), emptyState('Nenhum atendimento no período', 'Quando a equipe responder comentários, dúvidas ou tickets, os números aparecerão aqui.'))];
  }
  const agentShare = agF ? [0.38, 0.27, 0.21, 0.14][ADMINS.findIndex((a) => a.email === agF)] : 1;
  const chans = CHANNELS.filter((c) => !chF || c.k === chF).map((c) => {
    const j = days === 90 ? 1 : 0.92 + rng(c.k + days)() * 0.16;
    return { ...c, answered: Math.round(c.base90 * (days / 90) * j * agentShare) };
  });
  const all = chans.reduce((a, c) => a + c.answered, 0);
  const bk = bucketsFor(r);
  const series = chans.map((c) => ({ values: spread(c.answered, bk.list.map((b) => b.w), 'sup' + c.k + days), cls: c.cls, name: c.t }));
  const heat = el('div', { className: 'adm-heat', role: 'img', 'aria-label': 'Mapa de calor de atendimentos por dia da semana e hora' });
  const hours = Array.from({ length: 12 }, (_, i) => 8 + i);
  heat.append(el('span'), ...hours.map((h) => el('span', { className: 'adm-heat-h' }, h + 'h')));
  const rh = rng('heat' + days);
  for (const [di, d] of ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].entries()) {
    heat.append(el('span', { className: 'adm-heat-d' }, d));
    for (const h of hours) {
      const base = (di < 5 ? 1 : 0.25) * (h >= 9 && h <= 17 ? 1 : 0.35) * (h === 12 || h === 13 ? 0.6 : 1);
      const v = Math.min(1, base * (0.4 + rh() * 0.7));
      heat.append(el('span', { className: 'adm-heat-c', style: `--o:${v.toFixed(2)}`, title: `${d} ${h}h: ${Math.round(v * all / 60)} respostas` }));
    }
  }
  const agents = ADMINS.slice(0, 4).map((a, i) => {
    const g = rng(a.email + days);
    const sp = [0.5 + g() * 0.3, 0.1 + g() * 0.2]; sp.push(Math.max(0.05, 1 - sp[0] - sp[1]));
    return { ...a, share: [0.38, 0.27, 0.21, 0.14][i], sp };
  }).filter((a) => !agF || a.email === agF);
  const shareSum = agents.reduce((s, a) => s + a.share, 0);
  const per = perOf('support');
  return [
    ...tools,
    kpis([
      ['Respostas no período', nf.format(all), rangeLabel(r)],
      ['Agentes ativos', nf.format(agents.length), 'responderam no período'],
      ['Mediana da 1ª resposta', chF ? chans[0].median : (MEDIAN_ALL[per] || MEDIAN_ALL[90]), chF ? chans[0].t : 'todos os canais'],
      kWaiting,
    ]),
    panel('Volume por canal', `Respostas de agentes de ${rangeLabel(r)} · por ${bk.unit}`,
      el('div', { className: 'adm-legend-row' }, chans.map((c) => el('span', { className: 'adm-lg-i' }, el('span', { className: 'adm-dot adm-seg-bg-' + c.cls }), c.t, el('strong', {}, nf.format(c.answered))))),
      barChart({ labels: bk.list.map((b) => b.label), series, labelEvery: bk.every, height: 220, w: 900 })),
    el('div', { className: 'adm-2col' },
      panel('Tempo até a primeira resposta', 'Mediana por canal · fila atual',
        el('div', { className: 'adm-frt' }, chans.map((c) => el('a', { className: 'adm-frt-r', href: c.href },
          el('span', { className: 'adm-frt-c' }, el('span', { className: 'adm-dot adm-seg-bg-' + c.cls }), c.t),
          el('span', { className: 'muted' }, `${nf.format(c.answered)} respondidas · `, el('span', { className: 'adm-open' }, `${nf.format(c.open)} ${c.openTxt}`)),
          el('span', { className: 'adm-frt-t' }, el('small', {}, 'mediana '), c.median))))),
      panel('Quando a equipe atende', 'Use para planejar turnos', heat)),
    panel('Carga por agente', 'Volume e distribuição entre canais',
      table(['Agente', 'Respostas', 'Distribuição (Suporte · Perguntas · Comentários)'], agents.map((a) => el('tr', {},
        el('td', {}, el('div', { className: 'trail-name' }, avatar(a.name), el('div', {}, el('span', {}, a.name), el('span', { className: 'sub' }, a.role)))),
        el('td', { className: 'num' }, nf.format(Math.round(all * (a.share / shareSum)))),
        el('td', {}, el('div', { className: 'adm-stack', title: a.sp.map((x) => Math.round(x * 100) + '%').join(' · ') },
          a.sp.map((x, i) => el('span', { className: 'adm-seg-bg-' + ['a', 'b', 'c'][i], style: `width:${(x * 100).toFixed(1)}%` })))))))),
  ];
}

/* ---------- Operação › E-mails inválidos (CANON.bounces) ---------- */
const BOUNCE_DOMAINS = ['gmai.com', 'hotmial.com', 'exemplo.con', 'yaho.com.br', 'outlok.com', 'gmail.co', 'exemplo.com'];
const BOUNCE_REASONS = [['returned', 'Devolvido/Rejeitado'], ['cancelled', 'Cancelado pelo servidor']];
// E-mails inválidos = endereços de alunos DA BASE (sorteio determinístico entre quem já existia na data do retorno);
// 1 em cada 4 é um contato sem aluno vinculado (lead/importação incompleta).
const BOUNCE_BASE = studentBase();
const bounceUsed = new Set();
const BOUNCES = Array.from({ length: CANON.bounces }, (_, i) => {
  const k = 1 + Math.floor(i / 3); // retorno há k dias
  const d = addDays(TODAY, -k);
  let st = null;
  if (i % 4 !== 3) {
    // Sorteio estável (semente + índice; cadastro em offset co ≥ (k+1) dias → já existia no dia do retorno, a qualquer hora).
    const r = rng('bounce' + i);
    for (let t = 0; t < 200 && !st; t++) {
      const c = BOUNCE_BASE[Math.floor(r() * BOUNCE_BASE.length)];
      if (c.co >= (k + 1) * 1440 && !bounceUsed.has(c)) st = c;
    }
    if (st) bounceUsed.add(st);
  }
  return {
    id: 'b' + i, studentId: st ? st.id : null,
    email: st ? st.email : `contato+${String(31 + i * 3).padStart(3, '0')}@${BOUNCE_DOMAINS[i % BOUNCE_DOMAINS.length]}`,
    name: st ? st.name : '—',
    date: p2(d.getDate()) + ' ' + MONTHS[d.getMonth()] + '. ' + d.getFullYear(),
    reason: i % 3 === 2 ? 'cancelled' : 'returned',
  };
});
let bounceQuery = '';
function repBounces({ redraw }) {
  const base = CANON.students;
  const invalid = CANON.bounces;
  const affected = new Set(BOUNCES.filter((b) => b.studentId).map((b) => b.studentId)).size; // alunos distintos (os demais são contatos sem aluno)
  const rate = (invalid / base) * 100;
  const reasonF = F('bounces', 'reason');
  const tools = repToolbar('bounces', { redraw, filters: [{ id: 'reason', label: 'Motivo', options: BOUNCE_REASONS, value: reasonF, set: (v) => setF('bounces', 'reason', v) }] });
  const byReason = BOUNCE_REASONS.map(([k, t]) => ({ label: t, value: BOUNCES.filter((b) => b.reason === k).length, k }));
  const list = el('div', { className: 'list' });
  const foot = el('div', { className: 'adm-listfoot' });
  let shown = 12;
  const draw = () => {
    const q = norm(bounceQuery);
    const rows = BOUNCES.filter((b) => !mem.hiddenBounces.has(b.id) && (!reasonF || b.reason === reasonF) && (!q || norm(b.email + ' ' + b.name).includes(q)));
    list.replaceChildren(...(rows.length ? rows.slice(0, shown).map((b) => el('div', { className: 'lrow' },
      glyph('adm-ic-mail', 'mail'),
      el('div', { className: 'lmain' }, el('div', { className: 'l1' }, b.email), el('div', { className: 'l2' }, b.name)),
      el('div', { className: 'lmeta' }, el('span', {}, b.date), badge(b.reason === 'returned' ? 'failed' : 'pending', BOUNCE_REASONS.find((x) => x[0] === b.reason)[1])),
      el('div', { className: 'lact' },
        el('button', { type: 'button', onclick: () => { mem.hiddenBounces.add(b.id); draw(); demo('o e-mail foi ocultado apenas nesta sessão.'); } }, 'Ocultar da lista'),
        b.studentId ? el('a', { className: 'button', href: '#/students?aluno=' + b.studentId }, 'Ver aluno') : el('button', { type: 'button', disabled: true, title: 'Sem aluno vinculado' }, 'Ver aluno')))) : [emptyState('Nenhum e-mail inválido encontrado', 'Tente outro termo de busca ou remova o filtro.')]));
    pager(foot, rows.length, shown, 12, () => { shown += 12; draw(); }, 'e-mails');
  };
  draw();
  const marker = Math.min(100, (rate / 20) * 100);
  return [
    el('section', { className: 'panel adm-health' },
      el('div', { className: 'adm-health-h' },
        el('div', {}, el('h2', {}, 'Saúde da base de e-mails'),
          el('p', { className: 'muted' }, 'Lista de e-mails que não foram entregues e o motivo. Corrija o endereço do aluno e reenvie o acesso. Referência de mercado: de 2% a 14% da base.')),
        badge('ok', 'Base saudável')),
      el('div', { className: 'adm-gauge' },
        el('div', { className: 'adm-gauge-track' }, el('span', { className: 'adm-gauge-mark', style: `left:${marker}%` }, el('em', {}, 'Sua base ' + pct.format(rate) + '%'))),
        el('div', { className: 'adm-gauge-scale' }, ['0%', '5%', '10%', '15%', '20%+'].map((t) => el('span', {}, t))))),
    kpis([
      ['E-mails inválidos', nf.format(invalid), 'endereços com falha de entrega'],
      ['Alunos afetados', nf.format(affected), 'não recebem comunicações'],
      ['% da base', pct.format(rate) + '%', 'de ' + nf.format(base) + ' alunos'],
    ]),
    panel('Distribuição por motivo', null, hbars(byReason.map((r) => ({ ...r, sub: Math.round((r.value / invalid) * 100) + '%', tone: r.k === 'returned' ? 'bad' : 'b' })))),
    ...tools,
    el('div', { className: 'searchbar' }, el('input', { type: 'search', placeholder: 'Buscar por aluno ou e-mail...', value: bounceQuery, 'aria-label': 'Buscar e-mail inválido', oninput: (e) => { bounceQuery = e.target.value; shown = 12; draw(); } })),
    list, foot,
  ];
}

const REPORTS = { students: repStudents, ranking: repRanking, products: repProducts, exams: repExams, certificates: repCertificates, support: repSupport, bounces: repBounces };

export function renderReportsInteraction(container) { renderReportRoute(container, 'interaction'); }
export function renderReportsLearning(container) { renderReportRoute(container, 'learning'); }
export function renderReportsOperation(container) { renderReportRoute(container, 'operation'); }

/* ---------- Exportações ---------- */
const EXPORT_STATUS = { done: ['ok', 'Concluída'], processing: ['pending', 'Processando'], error: ['failed', 'Com erro'] };
// Nomes reais do catálogo (Conteúdo › Produtos) para as descrições das exportações.
const EXP_PROD = ['ChatGPT do Zero', 'Claude para Iniciantes', 'Fundamentos do Midjourney'].map((n) => (ALL_PRODUCTS.find((p) => p.name === n) || ALL_PRODUCTS[0]).name);
const stamp = (d) => fmtD(d) + ', ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
const prevMonth = () => { const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - 1, 1); return ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][d.getMonth()] + '/' + d.getFullYear(); };
function exportsList() {
  if (!mem.exportsList) {
    mem.exportsList = [
      { id: 'e1', type: 'Alunos', desc: 'Todos os alunos', file: 'A7K2Q9XM.xls', author: 'Marcos Vieira', date: stamp(minsAgo(148)), status: 'processing', size: 'gerando…' },
      { id: 'e2', type: 'Vendas', desc: 'Produto: ' + EXP_PROD[0] + ', ' + EXP_PROD[1], file: 'V3HD81PL.xls', author: 'Patrícia Lopes', date: stamp(minsAgo(1040)), status: 'done', size: '412 KB' },
      { id: 'e3', type: 'Alunos', desc: 'Etiqueta: MENTORIA GOLDEN 12M', file: 'K90QZ2TA.xls', author: 'Marcos Vieira', date: stamp(minsAgo(1433)), status: 'done', size: '88 KB' },
      { id: 'e4', type: 'Matrículas', desc: 'Emitidas em ' + prevMonth(), file: 'C4M7RW0E.xls', author: 'Fernanda Abreu', date: stamp(minsAgo(4655)), status: 'done', size: '57 KB' },
      { id: 'e5', type: 'Progresso', desc: 'Produto: ' + EXP_PROD[2], file: 'P1XB66NS.xls', author: 'Patrícia Lopes', date: stamp(minsAgo(8829)), status: 'error', size: 'falhou' },
      { id: 'e6', type: 'Matrículas', desc: 'Etiqueta: BÔNUS PROGRESSIVOS', file: 'M2TT5KQ8.xls', author: 'Marcos Vieira', date: stamp(minsAgo(13538)), status: 'done', size: '1,2 MB' },
      { id: 'e7', type: 'E-mails inválidos', desc: 'Todos os motivos', file: 'B8NE3ZJV.xls', author: 'Rodrigo Sales', date: stamp(minsAgo(20456)), status: 'done', size: '9 KB' },
      { id: 'e8', type: 'Vendas', desc: 'Status: Com erro', file: 'V7Y0LQ4C.xls', author: 'Patrícia Lopes', date: stamp(minsAgo(23650)), status: 'done', size: '33 KB' },
    ];
  }
  return mem.exportsList;
}
export function renderReportsExports(container) {
  let filter = 'all';
  const PAGE = 10;
  let shown = PAGE;
  const list = el('div', { className: 'list' });
  const foot = el('div', { className: 'adm-listfoot' });
  const statusTabs = el('div');
  const draw = () => {
    const all = exportsList();
    const counts = { all: all.length, done: 0, processing: 0, error: 0 };
    for (const e of all) counts[e.status]++;
    statusTabs.replaceChildren(seg([['all', 'Todas'], ['done', 'Concluídas'], ['processing', 'Processando'], ['error', 'Com erro']].map(([k, t]) => [k, [t, el('span', { className: 'adm-n' + (k === 'error' && counts.error ? ' bad' : '') }, counts[k])]]), filter, (v) => { filter = v; shown = PAGE; draw(); }, 'Status das exportações'));
    const rows = all.filter((e) => filter === 'all' || e.status === filter);
    pager(foot, rows.length, shown, PAGE, () => { shown += PAGE; draw(); }, 'exportações');
    list.replaceChildren(...(rows.length ? rows.slice(0, shown).map((e) => el('div', { className: 'lrow' },
      el('span', { className: 'adm-ic-file', 'aria-hidden': 'true' }, 'XLS'),
      el('div', { className: 'lmain' },
        el('div', { className: 'l1' }, e.type, el('span', { className: 'adm-l1-sub' }, ' · ' + e.desc)),
        el('div', { className: 'l2' }, e.file + ' · ' + e.size + ' · por ' + e.author)),
      el('div', { className: 'lmeta' }, el('span', {}, e.date), badge(...EXPORT_STATUS[e.status])),
      el('div', { className: 'lact' },
        btn('Baixar', 'download', { disabled: e.status !== 'done', onclick: () => demo(`o arquivo ${e.file} é fictício e não foi baixado.`) }),
        trashBtn('Excluir exportação ' + e.file, () => { mem.exportsList = all.filter((x) => x !== e); draw(); demo('exportação removida apenas desta sessão.'); })))) :
      [emptyState('Nenhuma exportação', 'Use “Nova exportação” ou o botão Exportar nas listas e relatórios.')]));
  };
  const types = [['Alunos', 'Cadastro, etiquetas e último acesso'], ['Vendas', 'Transações, status e gateway'], ['Matrículas', 'Acessos por produto e validade'], ['Progresso', 'Avanço por aluno e por aula'], ['E-mails inválidos', 'Endereços e motivo da falha']];
  container.append(
    head('Exportações', 'Exporte dados da plataforma', btn('Nova exportação', 'plus', { primary: true, onclick: () => demo('a nova exportação não foi gerada.') })),
    reportTabs('exports'),
    el('div', { className: 'adm-exp' },
      el('div', {}, statusTabs, list, foot),
      panel('Exportação rápida', 'Gere um arquivo .xls com os dados atuais',
        el('div', { className: 'adm-qexp' }, types.map(([t, d]) => el('div', { className: 'adm-qexp-r' },
          el('div', {}, el('span', { className: 'adm-qexp-t' }, t), el('span', { className: 'muted' }, d)),
          btn('Exportar', 'download', { onclick: () => demo(`a exportação de ${t.toLowerCase()} não foi gerada.`) })))),
        el('p', { className: 'muted adm-note' }, 'Os arquivos ficam disponíveis por 7 dias e são gerados em segundo plano.'))));
  draw();
}

/* =====================================================================
   CONFIGURAÇÕES — hub (4 grupos) + páginas por ?s=
   ===================================================================== */
function renderSettingsHub(container, gk) {
  container.append(
    head('Configurações', 'Tudo o que define como sua plataforma funciona e qual é a aparência dela.',
      btn('Limites do plano', 'gauge', { href: '#/account?tab=plan' })),
    el('div', { className: 'adm-hub' }, Object.entries(SETTINGS_GROUPS()).map(([k, g]) =>
      hubGroup('adm-g-' + k, g.title, g.sub, g.items.map((it) => ({ ...it, href: `#/settings/${k}?s=${it.key}` }))))));
  container.querySelector('#adm-g-' + gk)?.classList.add('is-target');
  if (gk !== 'customization') scrollToAnchor('adm-g-' + gk);
}
function renderSettingsRoute(container, gk) {
  const s = getQ('s');
  const groups = SETTINGS_GROUPS();
  const owner = s && Object.keys(groups).find((k) => groups[k].items.some((i) => i.key === s));
  const g = owner && groups[owner];
  const it = g && g.items.find((i) => i.key === s);
  const page = it && own(g.pages, s);
  if (!page) { renderSettingsHub(container, gk); return; }
  const body = el('div', { className: 'adm-settings-body' });
  const draw = () => body.replaceChildren(...[].concat(page({ redraw: draw })));
  container.append(backLink('#/settings/' + owner, 'Voltar a Configurações'), head(it.title, it.long || it.desc), body);
  draw();
}

/* ---------- Personalização ---------- */
const LOGIN_MODELS = [
  ['classic', 'Clássico', 'O design atual, com um painel de imagem ao lado do formulário.'],
  ['aurora', 'Aurora', 'Fundo em gradiente suave com o formulário centralizado.'],
  ['stage', 'Cenário', 'Imagem em tela cheia com o formulário em destaque.'],
  ['editorial', 'Editorial', 'Tipografia grande e layout de revista.'],
];
function pageAccessScreens() {
  const prev = el('div', { className: 'adm-login-prev' });
  const drawPrev = () => {
    const color = S('login.color', '#AF8C5A');
    const side = S('login.side', 'Direita');
    const mode = S('login.mode', 'Seguir a área do aluno');
    const logo = mem.uploads['login.logo'];
    const panelImg = mem.uploads['login.panel'];
    prev.className = 'adm-login-prev adm-m-' + S('login.model', 'classic') + (side === 'Esquerda' ? ' left' : '') + (mode === 'Escuro' ? ' dark' : '');
    prev.style.setProperty('--lp', color);
    prev.replaceChildren(
      el('div', { className: 'adm-lp-visual', style: panelImg ? `background-image:url("${panelImg.url}")` : '' }),
      el('div', { className: 'adm-lp-form', style: `text-align:${{ Esquerda: 'left', Centro: 'center', Direita: 'right' }[S('login.align', 'Centro')]}` },
        logo ? el('img', { src: logo.url, alt: '', style: `height:${Math.min(40, +S('login.h', 32) || 32)}px` }) : el('div', { className: 'adm-lp-logo' }, 'Golden Life'),
        el('span', { className: 'adm-lp-in' }), el('span', { className: 'adm-lp-in' }),
        el('span', { className: 'adm-lp-btn' }, 'Acessar'),
        el('span', { className: 'adm-lp-link' }, 'Esqueci minha senha')));
  };
  const models = el('div', { className: 'adm-radio-cards' });
  for (const [k, t, d] of LOGIN_MODELS) {
    const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(S('login.model', 'classic') === k), className: 'adm-rc' + (S('login.model', 'classic') === k ? ' active' : ''),
      onclick: () => { setS('login.model', k); for (const c of models.children) { c.classList.toggle('active', c === b); c.setAttribute('aria-checked', String(c === b)); } drawPrev(); } },
    el('span', { className: 'adm-rc-thumb adm-t-' + k, 'aria-hidden': 'true' }, el('i'), el('b')), el('strong', {}, t), el('span', { className: 'muted' }, d));
    models.append(b);
  }
  models.setAttribute('role', 'radiogroup');
  models.setAttribute('aria-label', 'Modelo das telas de acesso');
  drawPrev();
  const logoUp = upload('login.logo', 'Logo', 'JPG ou PNG até 200 KB');
  logoUp.addEventListener('change', () => setTimeout(drawPrev));
  const panelUp = upload('login.panel', 'Imagem do painel', 'JPG 1280×1024 até 850 KB');
  panelUp.addEventListener('change', () => setTimeout(drawPrev));
  return [
    section('Modelo', 'Qual modelo esta plataforma usa? *', models,
      el('div', { className: 'adm-row-end' }, btn('Pré-visualizar', 'external', { onclick: () => demo('a pré-visualização em nova aba não está disponível.') }))),
    el('div', { className: 'adm-2col adm-2col-l adm-top' },
      el('div', {},
        section('Logo', null, logoUp,
          el('div', { className: 'grid' },
            field('Alinhamento', segS('login.align', 'Centro', ['Esquerda', 'Centro', 'Direita'], drawPrev, 'Alinhamento do logo')),
            field('Altura (px)', input('login.h', '32', { type: 'number', min: '16', max: '120', oninput: drawPrev })))),
        section('Formulário e botões', null,
          el('div', { className: 'grid' },
            field('Lado do formulário', segS('login.side', 'Direita', ['Esquerda', 'Direita'], drawPrev, 'Lado do formulário')),
            field('Modo', select('login.mode', 'Seguir a área do aluno', ['Seguir a área do aluno', 'Claro', 'Escuro'], drawPrev))),
          field('Cor de destaque', colorPicker('login.color', '#AF8C5A', drawPrev), 'Padrão: seguindo a cor de destaque da área do aluno.')),
        section('Painel visual', null, panelUp,
          el('div', { className: 'grid' },
            field('Posição', segS('login.pos', 'Centro', ['Esquerda', 'Centro', 'Direita'], null, 'Posição da imagem')),
            field('Largura do painel', select('login.w', 'Padrão', ['Estreita', 'Padrão', 'Média', 'Larga', 'Muito larga']))))),
      el('div', { className: 'adm-sticky' }, section('Pré-visualização', 'Atualiza enquanto você edita', prev))),
    saveBar('Telas de acesso'),
  ];
}
function pageAdminArea() {
  const prev = el('div', { className: 'adm-admin-prev' });
  const drawPrev = () => {
    prev.style.setProperty('--lp', S('admin.accent', '#AF8C5A'));
    const logo = mem.uploads['admin.logo'];
    prev.replaceChildren(
      el('div', { className: 'adm-ap-side' }, logo ? el('img', { src: logo.url, alt: '' }) : el('strong', {}, 'Golden Life'),
        ['Início', 'Conteúdo', 'Alunos', 'Vendas'].map((t, i) => el('span', { className: i === 0 ? 'on' : '' }, t))),
      el('div', { className: 'adm-ap-main' }, el('span', { className: 'adm-ap-h' }), el('span', { className: 'adm-ap-card' }), el('span', { className: 'adm-ap-btn' }, 'Salvar')));
  };
  drawPrev();
  return [
    el('div', { className: 'adm-callout' }, 'O painel será atualizado depois de salvar para aplicar a nova identidade visual.'),
    el('div', { className: 'adm-2col adm-2col-l adm-top' },
      section('Identidade do painel', null,
        field('Cor de acento', colorPicker('admin.accent', '#AF8C5A', drawPrev)),
        field('Logo do painel', upload('admin.logo', 'Logo do painel', 'PNG 350×100 até 600 KB')),
        field('Ícone do menu recolhido', upload('admin.icon', 'Ícone', 'PNG 64×64 até 300 KB'))),
      el('div', { className: 'adm-sticky' }, section('Pré-visualização', null, prev))),
    saveBar('Painel administrativo'),
  ];
}
function pageSharing() {
  const card = el('div', { className: 'adm-og' });
  const cTitle = el('span', { className: 'adm-count' });
  const cDesc = el('span', { className: 'adm-count' });
  const drawPrev = () => {
    const t = S('og.title', 'Golden Life Academy — Aprenda IA na prática');
    const d = S('og.desc', 'Trilhas de inteligência artificial com aulas curtas, projetos reais e certificado.');
    cTitle.textContent = `${t.length} caracteres · Recomendado: até 60`;
    cTitle.classList.toggle('over', t.length > 60);
    cDesc.textContent = `${d.length} caracteres · Recomendado: até 160`;
    cDesc.classList.toggle('over', d.length > 160);
    const img = mem.uploads['og.img'];
    card.replaceChildren(
      el('div', { className: 'adm-og-img', style: img ? `background-image:url("${img.url}")` : '' }, img ? null : el('span', {}, '1200 × 630')),
      el('div', { className: 'adm-og-tx' }, el('small', {}, 'academia.exemplo.com'), el('strong', {}, t || 'Sem título'), el('span', {}, d)));
  };
  const up = upload('og.img', 'Imagem', 'JPG ou PNG 1200×630 até 600 KB');
  up.addEventListener('change', () => setTimeout(drawPrev));
  const r = [
    el('div', { className: 'adm-2col adm-2col-l adm-top' },
      section('Informações do link', 'Como seus links aparecem ao serem compartilhados',
        field('Título', input('og.title', 'Golden Life Academy — Aprenda IA na prática', { oninput: drawPrev }), cTitle),
        field('Descrição', (() => { const t = el('textarea', { rows: '3', oninput: (e) => { setS('og.desc', e.target.value); drawPrev(); } }); t.value = S('og.desc', 'Trilhas de inteligência artificial com aulas curtas, projetos reais e certificado.'); return t; })(), cDesc),
        field('Imagem', up)),
      el('div', { className: 'adm-sticky' }, section('Pré-visualização', 'Depois de salvar, a atualização pode demorar um pouco para aparecer nas redes sociais.', card))),
    saveBar('Compartilhar'),
  ];
  drawPrev();
  return r;
}
function pageApp({ redraw }) {
  const tab = S('app.tab', 'identity');
  const tabs = innerTabs([['identity', 'Identidade do aplicativo'], ['install', 'Instalação'], ['android', 'Vínculo Android']], tab, (k) => { setS('app.tab', k); redraw(); });
  const content = {
    identity: () => section('Identidade', null,
      el('div', { className: 'grid' },
        field('Título do aplicativo', input('app.title', 'Golden Life'), 'Aparece abaixo do ícone na tela inicial.'),
        field('ID do aplicativo', input('app.id', '', { placeholder: 'minha-escola' }), 'Somente letras minúsculas, números e hífen.')),
      field('Ícone', upload('app.icon', 'Ícone do aplicativo', 'PNG 1024×1024 até 350 KB'))),
    install: () => section('Instalação', 'Como os alunos instalam o aplicativo',
      switchRow('app.prompt', true, 'Sugerir instalação na área do aluno', 'Mostra um aviso discreto para instalar o app em celulares compatíveis.'),
      switchRow('app.offline', false, 'Página offline', 'Exibe uma página amigável quando o aluno estiver sem conexão.'),
      field('Cor da barra de status', colorPicker('app.bar', '#1F2937'))),
    android: () => section('Vínculo Android', 'Associe o PWA a um aplicativo publicado na Play Store (Digital Asset Links)',
      field('Nome do pacote', input('app.pkg', '', { placeholder: 'com.exemplo.escola' })),
      field('Impressão digital SHA-256', input('app.sha', '', { placeholder: 'AB:CD:EF:…' }), 'Copie do console da Play Store.')),
  };
  return [
    el('div', { className: 'adm-status ok' }, el('strong', {}, ico('check', 15), 'Aplicativo configurado'), el('span', {}, 'O ícone está definido e o aplicativo pode ser instalado em dispositivos compatíveis.')),
    tabs, content[tab](), saveBar('Aplicativo'),
  ];
}

/* ---------- Acesso e segurança ---------- */
const ROLE_CLS = { 'Super Admin': 'adm-role-super', Admin: 'adm-role-admin', Suporte: 'adm-role-sup' };
function pageAdmins() {
  let q = '';
  let role = 'all';
  const list = el('div', { className: 'list' });
  const roleChipBox = el('span', { className: 'adm-fchips adm-fchips-inline' });
  const paintRole = () => roleChipBox.replaceChildren(filterChip({
    id: 'role', label: 'Papel', options: ['Super Admin', 'Admin', 'Suporte'].map((r) => [r, r]), value: role === 'all' ? null : role,
    set: (v) => { role = v ?? 'all'; },
  }, () => { paintRole(); draw(); }));
  const draw = () => {
    const nq = norm(q);
    const rows = ADMINS.filter((a) => (role === 'all' || a.role === role) && (!nq || norm(a.name + ' ' + a.email).includes(nq)));
    list.replaceChildren(...(rows.length ? rows.map((a) => el('div', { className: 'lrow' },
      avatar(a.name),
      el('div', { className: 'lmain' }, el('div', { className: 'l1' }, a.name), el('div', { className: 'l2' }, a.email)),
      el('div', { className: 'lmeta' }, el('span', {}, 'Último acesso ' + a.last), el('span', { className: 'adm-meta-row' }, a.twofa ? badge('ok', '2FA ativo') : badge('pending', 'Sem 2FA'), badge(ROLE_CLS[a.role], a.role))),
      el('div', { className: 'lact' }, el('button', { type: 'button', className: 'icon adm-icon-btn', 'aria-label': 'Ações para ' + a.name, onclick: () => demo('a edição de administradores não está disponível.') }, ico('more', 16))))) :
      [el('div', { className: 'empty adm-empty-in' }, 'Nenhum administrador encontrado.')]));
  };
  draw();
  paintRole();
  return [
    el('div', { className: 'searchbar' },
      el('input', { type: 'search', placeholder: 'Buscar por nome ou e-mail…', 'aria-label': 'Buscar administradores', oninput: (e) => { q = e.target.value; draw(); } }),
      roleChipBox,
      el('button', { type: 'button', onclick: () => demo('a lixeira está vazia nesta demonstração.') }, 'Lixeira'),
      btn('Novo administrador', 'plus', { primary: true, onclick: () => demo('o convite de administrador não foi enviado.') })),
    list,
    section('Papéis e permissões', 'O que cada papel pode fazer no painel',
      table(['Permissão', 'Super Admin', 'Admin', 'Suporte'], [
        ['Gerenciar conteúdo e produtos', 1, 1, 0], ['Ver e reprocessar vendas', 1, 1, 0], ['Responder comentários, perguntas e tickets', 1, 1, 1],
        ['Gerenciar administradores', 1, 0, 0], ['Chaves de API e webhooks', 1, 0, 0], ['Exportar dados', 1, 1, 0],
      ].map(([t, ...v]) => el('tr', {}, el('td', {}, t), ...v.map((x) => el('td', {}, x ? el('span', { className: 'adm-yes' }, '✓') : el('span', { className: 'muted' }, '—'))))))),
  ];
}
function pageAuth({ redraw }) {
  const tab = S('auth.tab', 'passwords');
  const sample = el('code', { className: 'adm-pass' });
  const gen = () => {
    const strong = S('auth.strong', true);
    const chars = strong ? 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%' : 'abcdefghijkmnpqrstuvwxyz23456789';
    let s = ''; for (let i = 0; i < (strong ? 12 : 8); i++) s += chars[Math.floor(Math.random() * chars.length)];
    sample.textContent = s;
  };
  gen();
  const warn = el('div', { className: 'adm-callout warn' }, 'Não recomendado: o e-mail e o CPF/documento podem ser fáceis de descobrir.');
  const syncWarn = (v) => { warn.hidden = !/e-mail|cpf/i.test(v); };
  const content = {
    passwords: () => [
      section('Regras de senha', null,
        switchRow('auth.strong', true, 'Exigir senha forte', 'Mínimo de 8 caracteres com letras maiúsculas, minúsculas, números e símbolos.', gen),
        field('Senha inicial do aluno', select('auth.initial', 'Gerar senha aleatória', ['Gerar senha aleatória', 'Usar e-mail como senha inicial', 'Usar CPF/documento como senha inicial'], syncWarn)),
        warn),
      section('Pré-visualização', 'Exemplo de senha gerada com as regras atuais',
        el('div', { className: 'adm-pass-row' }, sample, el('button', { type: 'button', onclick: gen }, 'Gerar outro exemplo'))),
    ],
    bots: () => [section('Proteção contra bots', 'Desafio invisível no login, cadastro e recuperação de senha',
      switchRow('auth.captcha', true, 'Ativar captcha', 'Bloqueia tentativas automatizadas sem atrapalhar o aluno.'),
      field('Sensibilidade', segS('auth.captchaLvl', 'Equilibrada', ['Baixa', 'Equilibrada', 'Alta'], null, 'Sensibilidade do captcha')),
      field('Bloquear após tentativas falhas', select('auth.lock', '5 tentativas', ['3 tentativas', '5 tentativas', '10 tentativas', 'Nunca'])))],
    google: () => [section('Login com Google', 'Permite que alunos entrem com a conta Google',
      switchRow('auth.google', false, 'Ativar “Entrar com Google”', 'O e-mail da conta Google precisa coincidir com o cadastro do aluno.'),
      field('ID do cliente OAuth', input('auth.gid', '', { placeholder: '000000000000-xxxx.apps.googleusercontent.com' }), 'Crie as credenciais no Google Cloud Console.'))],
    devices: () => [section('Dispositivos', 'Limite de sessões simultâneas por aluno',
      switchRow('auth.limit', true, 'Limitar dispositivos por aluno', 'Ao exceder o limite, a sessão mais antiga é encerrada.'),
      field('Máximo de dispositivos', select('auth.max', '3', ['1', '2', '3', '5', '10'])),
      switchRow('auth.notify', true, 'Avisar o aluno sobre novo dispositivo', 'Envia um e-mail quando houver login em um aparelho novo.'))],
  };
  const r = [innerTabs([['passwords', 'Senhas'], ['bots', 'Proteção contra bots'], ['google', 'Google'], ['devices', 'Dispositivos']], tab, (k) => { setS('auth.tab', k); redraw(); }), ...content[tab](), saveBar('Autenticação')];
  syncWarn(S('auth.initial', 'Gerar senha aleatória'));
  return r;
}
function pageProtection({ redraw }) {
  const tab = S('prot.tab', 'docs');
  const k = (x) => `prot.${tab}.${x}`;
  const prev = el('div', { className: 'adm-wm-prev' });
  const drawPrev = () => {
    const on = S(k('on'), true);
    const pos = S(k('pos'), 'Rodapé');
    prev.replaceChildren(
      el('div', { className: 'adm-wm-doc' + (tab === 'videos' ? ' video' : '') },
        tab === 'videos' ? el('span', { className: 'adm-wm-play', 'aria-hidden': 'true' }, '▶') : [el('i'), el('i'), el('i'), el('i'), el('i')],
        on ? el('span', { className: 'adm-wm-mark p-' + norm(pos).replace(/\s+/g, '-'), style: `color:${S(k('fg'), '#FFFFFF')};background:${S(k('bg'), '#1F2937')};opacity:${parseInt(S(k('op'), '60%'), 10) / 100}` }, 'aluno+01@exemplo.com · 000.000.000-00') : null));
  };
  drawPrev();
  return [
    innerTabs([['docs', 'Proteção de documentos'], ['videos', 'Proteção de vídeos']], tab, (x) => { setS('prot.tab', x); redraw(); }),
    el('div', { className: 'adm-2col adm-2col-l adm-top' },
      el('div', {},
        section(tab === 'docs' ? 'Marca d’água em documentos' : 'Marca d’água em vídeos', 'Exibe os dados do aluno sobre o conteúdo para desencorajar compartilhamento',
          switchRow(k('on'), true, tab === 'docs' ? 'Mostrar marca d’água em documentos' : 'Mostrar marca d’água em vídeos', null, drawPrev)),
        section('Personalização', null,
          el('div', { className: 'grid' },
            field('Cor do texto', colorPicker(k('fg'), '#FFFFFF', drawPrev)),
            field('Cor de fundo', colorPicker(k('bg'), '#1F2937', drawPrev)),
            field('Opacidade', select(k('op'), '60%', ['20%', '40%', '60%', '80%', '100%'], drawPrev)),
            field('Posição', select(k('pos'), 'Rodapé', ['Topo', 'Centro', 'Rodapé', tab === 'videos' ? 'Aleatória (move a cada 30 s)' : 'Diagonal'], drawPrev))))),
      el('div', { className: 'adm-sticky' }, section('Pré-visualização', null, prev))),
    saveBar('Proteção de conteúdo'),
  ];
}

/* ---------- Recursos ---------- */
const SCORE_GROUPS = [
  ['Interação', [['comment', 'Comentário enviado', 5], ['question', 'Dúvida enviada', 5]]],
  ['Progresso', [['start', 'Curso iniciado', 10], ['lesson', 'Aula concluída', 10], ['p50', '50% do curso concluído', 25], ['p75', '75% do curso concluído', 35], ['p90', '90% do curso concluído', 45]]],
  ['Conquista', [['exam', 'Exame aprovado', 50], ['course', 'Curso concluído', 100], ['cert', 'Certificado emitido', 40]]],
];
const PROFILES = {
  balanced: ['Equilibrado', 'Pontuação distribuída entre interação e progresso', (k, d) => d],
  interaction: ['Incentivar interação', 'Comentários e dúvidas valem mais', (k, d) => (['comment', 'question'].includes(k) ? d * 4 : Math.round(d * 0.6))],
  completion: ['Incentivar conclusão', 'Conquistas e marcos de progresso valem mais', (k, d) => (['exam', 'course', 'cert', 'p75', 'p90'].includes(k) ? d * 2 : Math.round(d * 0.5))],
  custom: ['Personalizado', 'Defina manualmente cada valor', null],
};
function pageGamification({ redraw }) {
  const tab = S('gam.tab', 'ranking');
  const tabs = innerTabs([['ranking', 'Ranking'], ['triggers', 'Pontuação']], tab, (k) => { setS('gam.tab', k); redraw(); });
  if (tab === 'ranking') {
    return [tabs,
      section('Exibição do ranking', 'Controle o ranking na área do aluno',
        switchRow('gam.show', true, 'Mostrar ranking', 'Os alunos veem a própria posição e o top 10 do período.'),
        field('Período do ranking', segS('gam.period', 'Mensal', ['Semanal', 'Mensal', 'Sempre'], null, 'Período do ranking')),
        switchRow('gam.anon', false, 'Abreviar sobrenomes', 'Exibe “Ana S.” em vez do nome completo.')),
      saveBar('Gamificação')];
  }
  const profile = S('gam.profile', 'balanced');
  const steppers = {};
  const profBox = el('div', { className: 'adm-radio-cards adm-rc-sm', role: 'radiogroup', 'aria-label': 'Perfil de pontuação' });
  for (const [k, [t, d]] of Object.entries(PROFILES)) {
    const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(k === profile), className: 'adm-rc' + (k === profile ? ' active' : ''),
      onclick: () => {
        setS('gam.profile', k);
        for (const c of profBox.children) { c.classList.toggle('active', c === b); c.setAttribute('aria-checked', String(c === b)); }
        const fn = PROFILES[k][2];
        if (fn) for (const [, acts] of SCORE_GROUPS) for (const [ak, , def] of acts) { const v = fn(ak, def); setS('gam.v.' + ak, v); steppers[ak].setValue(v); }
      } }, el('strong', {}, t), el('span', { className: 'muted' }, d));
    profBox.append(b);
  }
  return [tabs,
    section('Ações que pontuam', 'Escolher um perfil substitui todos os valores abaixo.', profBox),
    section('Pontuação por ação', null, SCORE_GROUPS.map(([g, acts]) => el('div', { className: 'adm-score-g' },
      el('div', { className: 'adm-score-gt' }, g.toUpperCase()),
      acts.map(([ak, label, def]) => {
        const st = stepper(S('gam.v.' + ak, def), (v) => { setS('gam.v.' + ak, v); setS('gam.profile', 'custom'); for (const c of profBox.children) { const on = c === profBox.lastChild; c.classList.toggle('active', on); c.setAttribute('aria-checked', String(on)); } }, !S('gam.on.' + ak, true));
        steppers[ak] = st;
        return el('div', { className: 'adm-score-r' },
          el('span', { className: 'adm-score-l' }, label, ak === 'comment' ? el('select', { className: 'adm-select adm-mini', 'aria-label': 'Regra do comentário' }, el('option', {}, 'Só o primeiro de cada aula'), el('option', {}, 'Todos os comentários')) : null),
          st,
          toggle(S('gam.on.' + ak, true), (v) => { setS('gam.on.' + ak, v); st.classList.toggle('off', !v); }, 'Ativar pontuação: ' + label));
      })))),
    saveBar('Gamificação')];
}
function pageEmbedded() {
  return [
    el('div', { className: 'adm-callout' }, el('strong', {}, 'Configuração avançada. '), 'Use páginas próprias (HTTPS) que permitam ser incorporadas. ', el('a', { href: '#/settings/resources?s=embedded', onclick: (e) => { e.preventDefault(); demo('o guia não está disponível offline.'); } }, 'Ver guia')),
    section('Área do aluno', null,
      field('Página inicial da área do aluno', input('emb.home', '', { type: 'url', placeholder: 'https://seusite.com/pagina' })),
      field('Página de boas-vindas', input('emb.welcome', '', { type: 'url', placeholder: 'https://seusite.com/pagina' }), 'Mostrada apenas no primeiro acesso.')),
    section('Conteúdo nas aulas', null,
      switchRow('emb.lessons', false, 'Permitir páginas incorporadas nas aulas', 'Habilita o bloco “Página incorporada” no editor de aulas.')),
    saveBar('Páginas incorporadas'),
  ];
}
const STUDENT_FEATURES = [
  ['questions', 'Perguntas e dúvidas', 'Alunos enviam dúvidas para a equipe dentro das aulas', false],
  ['comments', 'Comentários nas aulas', 'Comentários públicos com moderação', true],
  ['moderation', 'Aprovar comentários antes de publicar', 'Comentários ficam em “Aguardando aprovação”', true],
  ['support', 'Tickets de suporte', 'Abertura de chamados pela área do aluno', true],
  ['faq', 'FAQ', 'Perguntas frequentes visíveis para o aluno', true],
  ['certs', 'Certificados', 'Emissão automática ao concluir o curso', true],
  ['ratings', 'Avaliação de aulas', 'Botões de curtir/não curtir em cada aula', true],
  ['notes', 'Anotações', 'Bloco de notas pessoal em cada aula', false],
  ['downloads', 'Materiais para download', 'Exibe anexos das aulas para baixar', true],
];
function pageFeatures() {
  const countEl = el('span', { className: 'count' });
  const sync = () => { countEl.textContent = STUDENT_FEATURES.filter(([k, , , d]) => S('feat.' + k, d)).length + ' de ' + STUDENT_FEATURES.length + ' ativos'; };
  sync();
  return [
    el('section', { className: 'panel adm-sec' },
      el('div', { className: 'adm-sec-h adm-sec-h-row' }, el('div', {}, el('h3', {}, 'Recursos da área do aluno'), el('p', { className: 'muted' }, 'Ligue ou desligue o que o aluno encontra além do conteúdo')), countEl),
      el('div', { className: 'adm-feat' }, STUDENT_FEATURES.map(([k, t, d, def]) => switchRow('feat.' + k, def, t, d, sync)))),
    saveBar('Recursos'),
  ];
}

/* ---------- Integrações ---------- */
const API_KEYS_ALL = [
  { name: 'Integração CRM', suffix: 'a1f3', desc: 'Sincroniza alunos e etiquetas com o CRM', scopes: ['Alunos', 'Matrículas', 'Etiquetas', 'Produtos', 'Webhooks', 'Relatórios'], last: 'há 39 segundos', active: true },
  { name: 'Automação de e-mail', suffix: '7c0e', desc: 'Envia eventos de progresso para a ferramenta de e-mail', scopes: ['Alunos', 'Progresso', 'Certificados'], last: 'há 12 minutos', active: true },
  { name: 'BI interno (somente leitura)', suffix: '52bd', desc: '', scopes: ['Relatórios', 'Vendas', 'Produtos', 'Módulos', 'Aulas', 'Exames', 'Certificados'], last: 'há 2 dias', active: true },
  { name: 'Teste de checkout', suffix: '9e44', desc: 'Chave usada na homologação', scopes: ['Vendas', 'Matrículas'], last: 'há 3 meses', active: false },
];
// Quantidade e estado vêm do número canônico do painel (CANON.apiKeys / CANON.apiKeysActive).
const API_KEYS = API_KEYS_ALL.slice(0, CANON.apiKeys).map((k, i) => ({ ...k, active: i < CANON.apiKeysActive }));
const activeKeys = () => API_KEYS.filter((k) => S('key.' + k.suffix, k.active)).length;
// Estado compartilhado (admin-data.js › apiKeyState): o toggle daqui atualiza; hub e Conta › Plano leem no render.
const syncKeys = () => { apiKeyState.total = API_KEYS.length; apiKeyState.active = activeKeys(); };
const EVENT_LABEL = { 'venda.aprovada': 'Venda aprovada', 'aluno.matriculado': 'Aluno matriculado', 'certificado.emitido': 'Certificado emitido', 'venda.reembolsada': 'Venda reembolsada', 'aluno.concluiu': 'Curso concluído', 'comentario.novo': 'Novo comentário', 'ticket.aberto': 'Ticket aberto', 'carrinho.abandonado': 'Carrinho abandonado' };
const TECH = ['user.first_accessed', 'enrollment.updated', 'enrollment.created', 'sale.approved', 'certificate.issued', 'user.created', 'sale.refunded', 'lesson.completed'];
// Totais dos últimos 60 dias (o contador "Com erro" = CANON.webhooksFailed); a lista é uma AMOSTRA paginada.
const WH_TOTALS = { all: 1284, ok: 1284 - 12 - CANON.webhooksFailed, pending: 12, failed: CANON.webhooksFailed };
const HISTORY = (() => {
  const statuses = [...Array(CANON.webhooksFailed).fill('failed'), ...Array(12).fill('pending'), ...Array(30).fill('ok')];
  const r = rng('wh-hist');
  for (let i = statuses.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [statuses[i], statuses[k]] = [statuses[k], statuses[i]]; }
  const d = minsAgo(2);
  return statuses.map((status, i) => {
    d.setMinutes(d.getMinutes() - (37 + Math.round(r() * 160)));
    return { id: 'dl-' + (9120 - i), event: TECH[i % TECH.length], status, when: fmtD(d) + ', ' + p2(d.getHours()) + ':' + p2(d.getMinutes()), code: status === 'ok' ? 200 : status === 'failed' ? [500, 404, 408][i % 3] : null };
  });
})();
const WH_PRODUCT = ALL_PRODUCTS.find((p) => p.status === 'published' && p.lessons > 0) || ALL_PRODUCTS[0];
function pageApiKeys() {
  const list = el('div', { className: 'list' });
  const draw = () => list.replaceChildren(...API_KEYS.map((k) => {
    const on = S('key.' + k.suffix, k.active);
    return el('div', { className: 'lrow adm-key' },
      glyph('adm-ic-key', 'key'),
      el('div', { className: 'lmain' },
        el('div', { className: 'l1' }, k.name, el('code', { className: 'adm-mask' }, '•••• ' + k.suffix)),
        k.desc ? el('div', { className: 'l2' }, k.desc) : null,
        el('div', { className: 'adm-scopes' }, k.scopes.slice(0, 4).map((s) => el('span', { className: 'adm-scope' }, s)), k.scopes.length > 4 ? el('span', { className: 'adm-scope more' }, '+' + (k.scopes.length - 4)) : null)),
      el('div', { className: 'lmeta' }, el('span', {}, 'Último uso ' + k.last), on ? badge('ok', 'Ativa') : badge('low', 'Inativa')),
      el('div', { className: 'lact' },
        toggle(on, (v) => { setS('key.' + k.suffix, v); syncKeys(); draw(); demo(`a chave “${k.name}” foi ${v ? 'ativada' : 'desativada'} apenas nesta sessão.`); }, 'Ativar chave ' + k.name),
        el('button', { type: 'button', className: 'icon adm-icon-btn', 'aria-label': 'Ações da chave ' + k.name, onclick: () => demo('a chave não pode ser exibida nem regenerada nesta demonstração.') }, ico('more', 16))));
  }));
  draw();
  const summary = el('p', { className: 'muted adm-note adm-keys-sum' });
  const paintSum = () => { summary.textContent = `${nf.format(API_KEYS.length)} chaves cadastradas · ${nf.format(activeKeys())} ativas`; };
  paintSum();
  list.addEventListener('click', () => requestAnimationFrame(paintSum));
  return [
    el('div', { className: 'searchbar' },
      innerTabs([['keys', 'Chaves'], ['legacy', 'API antiga']], 'keys', (x) => { if (x === 'legacy') demo('a API antiga está desativada nesta plataforma.'); }),
      el('span', { className: 'adm-grow' }),
      btn('Documentação', 'external', { href: '#/settings/integrations?s=api', onclick: (e) => { e.preventDefault(); demo('a documentação da API não está disponível offline.'); } }),
      btn('Criar chave', 'plus', { primary: true, onclick: () => demo('nenhuma chave foi criada.') })),
    summary, list,
    el('p', { className: 'muted adm-note' }, 'Limites: 1.000 chamadas/min por plataforma · 300 chamadas/min por chave.'),
  ];
}
const STATUS_FROM_Q = { error: 'failed', failed: 'failed', success: 'ok', ok: 'ok', pending: 'pending' };
function pageWebhooks({ redraw }) {
  if (own(STATUS_FROM_Q, getQ('status'))) setS('wh.tab', 'history');
  const tab = S('wh.tab', 'endpoints');
  const tabs = innerTabs([['endpoints', 'Endpoints'], ['history', 'Histórico']], tab, (k) => { setS('wh.tab', k); if (k === 'endpoints') setQ('status', null); redraw(); });
  if (tab === 'endpoints') {
    let q = '';
    const list = el('div', { className: 'list' });
    const draw = () => {
      const nq = norm(q);
      const rows = webhooks.filter((w) => !nq || norm(w.url + ' ' + w.event + ' ' + (EVENT_LABEL[w.event] || '')).includes(nq));
      list.replaceChildren(...(rows.length ? rows.map((w, i) => {
        const on = S('wh.on.' + w.id, true);
        return el('div', { className: 'lrow' },
          ico(w.status === 'ok' ? 'check' : 'zap', 17, 'adm-ic-hook ' + (w.status === 'ok' ? 'ok' : 'bad')),
          el('div', { className: 'lmain' },
            el('div', { className: 'l1' }, EVENT_LABEL[w.event] || w.event, el('span', { className: 'adm-ver' + (i % 3 === 2 ? ' old' : '') }, i % 3 === 2 ? 'Legado v2' : 'Golden v3')),
            el('div', { className: 'l2' }, w.url)),
          el('div', { className: 'lmeta' }, el('span', {}, 'Última entrega ' + w.lastAttempt), w.status === 'ok' ? badge('ok', 'Entregue') : badge('failed', 'Falhou')),
          el('div', { className: 'lact' },
            el('span', { className: 'adm-state ' + (on ? 'on' : '') }, on ? 'Ativo' : 'Inativo'),
            toggle(on, (v) => { setS('wh.on.' + w.id, v); draw(); }, 'Ativar webhook ' + w.event)));
      }) : [el('div', { className: 'empty adm-empty-in' }, 'Nenhum endpoint encontrado.')]));
    };
    draw();
    return [tabs,
      el('div', { className: 'searchbar' },
        el('input', { type: 'search', placeholder: 'Buscar por endpoint…', 'aria-label': 'Buscar endpoint', oninput: (e) => { q = e.target.value; draw(); } }),
        btn('Novo endpoint', 'plus', { primary: true, onclick: () => demo('nenhum endpoint foi criado.') })),
      list];
  }
  const STATUS_Q = { failed: 'error', ok: 'success', pending: 'pending' };
  const fromQ = own(STATUS_FROM_Q, getQ('status')) || 'all';
  let st = fromQ;
  let shown = 10;
  const evF = F('wh', 'event');
  const list = el('div', { className: 'list' });
  const foot = el('div', { className: 'adm-listfoot' });
  const draw = () => {
    const rows = HISTORY.filter((h) => (st === 'all' || h.status === st) && (!evF || h.event === evF));
    list.replaceChildren(...(rows.length ? rows.slice(0, shown).map((h) => {
      const pre = el('pre', { className: 'adm-payload', hidden: true }, JSON.stringify({ id: h.id, event: h.event, created_at: h.when, data: { user: { id: 'usr_000' + h.id.slice(-3), email: 'aluno+01@exemplo.com' }, product: { id: 'prd_' + WH_PRODUCT.id.slice(1), name: WH_PRODUCT.name } } }, null, 2));
      return el('div', { className: 'adm-hist' },
        el('div', { className: 'lrow' },
          el('div', { className: 'lmain' }, el('div', { className: 'l1' }, el('code', {}, h.event)), el('div', { className: 'l2' }, h.when + ' · ' + h.id + (h.code ? ' · HTTP ' + h.code : ''))),
          el('div', { className: 'lmeta' }, badge(...{ ok: ['ok', 'Sucesso'], pending: ['pending', 'Pendente'], failed: ['failed', 'Erro'] }[h.status])),
          el('div', { className: 'lact' },
            el('button', { type: 'button', onclick: () => demo('a entrega não foi reenviada.') }, 'Reenviar'),
            el('button', { type: 'button', 'aria-expanded': 'false', onclick: (e) => { pre.hidden = !pre.hidden; e.currentTarget.setAttribute('aria-expanded', String(!pre.hidden)); e.currentTarget.textContent = pre.hidden ? 'Ver payload' : 'Ocultar payload'; } }, 'Ver payload'))),
        pre);
    }) : [emptyState('Nenhuma entrega encontrada', 'Nenhuma entrega com este status nos últimos 60 dias.')]));
    pager(foot, rows.length, shown, 10, () => { shown += 10; draw(); }, 'entregas recentes');
  };
  draw();
  const n = (k) => el('span', { className: 'adm-n' + (k === 'failed' ? ' bad' : '') }, nf.format(WH_TOTALS[k]));
  const evOpts = [...new Set(HISTORY.map((h) => h.event))].map((e) => [e, e]);
  const fb = filterBar('wh', [{ id: 'event', label: 'Evento', options: evOpts, value: evF, set: (v) => setF('wh', 'event', v) }], redraw);
  return [tabs,
    el('p', { className: 'muted adm-note' }, 'Entregas dos últimos 60 dias.'),
    el('div', { className: 'adm-rep-tools adm-mb' },
      seg([['all', ['Todos ', n('all')]], ['ok', ['Sucesso ', n('ok')]], ['pending', ['Pendentes ', n('pending')]], ['failed', ['Com erro ', n('failed')]]], st,
        (v) => { st = v; shown = 10; setQ('status', STATUS_Q[v] || null); draw(); }, 'Status das entregas'),
      fb.toggleBtn),
    fb.row,
    list, foot];
}
function pageCustomCode() {
  const blocks = [
    ['cc1', 'Pixel de conversão', 'Depois do login', true],
    ['cc2', 'Widget de chat', 'Rodapé de todas as páginas', false],
    ['cc3', 'Aviso de manutenção', 'Antes do conteúdo', false],
  ];
  return [
    el('div', { className: 'searchbar' }, el('span', { className: 'adm-grow' }),
      el('button', { type: 'button', onclick: () => demo('a lixeira está vazia nesta demonstração.') }, 'Lixeira'),
      btn('Novo bloco', 'plus', { primary: true, onclick: () => demo('nenhum bloco foi criado.') })),
    el('div', { className: 'list' }, blocks.map(([id, n, when, pub]) => el('div', { className: 'lrow' },
      ico('code', 17, 'adm-ic-code'),
      el('div', { className: 'lmain' }, el('div', { className: 'l1' }, n), el('div', { className: 'l2' }, 'Custom · ' + when)),
      el('div', { className: 'lmeta' }, S('cc.' + id, pub) ? badge('published', 'Publicado') : badge('draft', 'Rascunho')),
      el('div', { className: 'lact' }, el('button', { type: 'button', onclick: () => demo('o editor de código não está disponível.') }, 'Editar'))))),
    el('div', { className: 'adm-callout warn' }, 'Códigos personalizados rodam na área do aluno. Use apenas scripts de fontes confiáveis.'),
  ];
}

/* ---------- Grupos do hub de Configurações ---------- */
function SETTINGS_GROUPS() {
  return {
    customization: {
      title: 'Personalização', sub: 'Como a plataforma aparece para alunos e administradores',
      items: [
        { key: 'access-screens', icon: 'login', title: 'Telas de acesso', desc: 'Aparência das telas de login e cadastro' },
        { key: 'admin-area', icon: 'layout', title: 'Painel administrativo', desc: 'Aparência do painel administrativo' },
        { key: 'sharing', icon: 'share', title: 'Compartilhar', desc: 'Como seus links aparecem nas redes sociais' },
        { key: 'app', icon: 'phone', title: 'Aplicativo (PWA)', desc: 'O app instalado no celular do aluno' },
      ],
      pages: { 'access-screens': pageAccessScreens, 'admin-area': pageAdminArea, sharing: pageSharing, app: pageApp },
    },
    security: {
      title: 'Acesso e Segurança', sub: 'Quem entra na plataforma e com quais regras',
      items: [
        { key: 'admins', icon: 'users', title: 'Administradores', desc: 'Quem entra no painel e o que pode fazer', badge: el('span', { className: 'adm-pill' }, ADMINS.length) },
        { key: 'auth', icon: 'lock', title: 'Autenticação', desc: 'Senhas, proteção contra bots e login', long: 'Defina como alunos e administradores acessam a plataforma, com regras de senha e proteções de login.' },
        { key: 'protection', icon: 'drop', title: 'Proteção de conteúdo', desc: 'Marca d’água (DRM) em vídeos e documentos' },
      ],
      pages: { admins: pageAdmins, auth: pageAuth, protection: pageProtection },
    },
    resources: {
      title: 'Recursos', sub: 'O que a plataforma oferece ao aluno além do conteúdo',
      items: [
        { key: 'gamification', icon: 'trophy', title: 'Gamificação', desc: 'Ranking de pontos e ações que pontuam' },
        { key: 'embedded', icon: 'frame', title: 'Páginas incorporadas', desc: 'Páginas externas na área do aluno e nas aulas', long: 'Mostre páginas incorporadas na área do aluno e em aulas específicas.' },
        { key: 'features', icon: 'toggle', title: 'Recursos do aluno', desc: 'Perguntas, comentários, certificados e mais' },
      ],
      pages: { gamification: pageGamification, embedded: pageEmbedded, features: pageFeatures },
    },
    integrations: {
      title: 'Integrações', sub: 'Como a plataforma se comunica com outros sistemas',
      items: [
        { key: 'api', icon: 'key', title: 'Chaves de API', desc: 'Credenciais para sistemas externos', long: 'Credenciais para que sistemas externos leiam e modifiquem os dados da sua plataforma pela API.', badge: el('span', { className: 'adm-pill', title: `${nf.format(apiKeyState.total)} chaves cadastradas, ${nf.format(apiKeyState.active)} ativas` }, `${nf.format(apiKeyState.active)} de ${nf.format(apiKeyState.total)} ativas`) },
        { key: 'webhooks', icon: 'zap', title: 'Webhooks', desc: 'Notificações de eventos para sistemas externos', long: 'Notificações de eventos para sistemas externos.', badge: el('span', { className: 'adm-pill warn', title: 'Webhooks com falha' }, nf.format(CANON.webhooksFailed) + ' com falha') },
        { key: 'custom-code', icon: 'code', title: 'Código personalizado', desc: 'Blocos de código na área do aluno', long: 'Adicione blocos de código personalizado à plataforma.' },
      ],
      pages: { api: pageApiKeys, webhooks: pageWebhooks, 'custom-code': pageCustomCode },
    },
  };
}

export function renderSettingsCustomization(container) { renderSettingsRoute(container, 'customization'); }
export function renderSettingsSecurity(container) { renderSettingsRoute(container, 'security'); }
export function renderSettingsResources(container) { renderSettingsRoute(container, 'resources'); }
export function renderIntegrations(container) { renderSettingsRoute(container, 'integrations'); }
