// Telas "ops" do painel admin: grupos VENDAS (Vendas, Entregas) e ATENÇÃO (Comentários, Perguntas, Suporte, FAQ).
// Tudo roda no cliente com dados FICTÍCIOS gerados aqui (nomes inventados, e-mails @exemplo.com, ids falsos).
// Nenhuma ação persiste: escritas mostram "Modo demonstração" no #notice ou alteram só o estado em memória.
import { el, nf, brl, norm, initials, pager } from './admin-ui.js';
import { CANON, APP_NOW } from './admin-data.js';
import { VITRINES, ALL_PRODUCTS, studentBase, studentDeliveries, setStudentSalesSource, setStudentCommentsSource } from './admin-scr-catalog.js';

/* =====================================================================
   Utilidades
   ===================================================================== */
const ICONS = {
  dollar: '<path d="M12 2v20"/><path d="M17 5.5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5L3 9"/><path d="M3 3v6h6"/><path d="M4 13a8 8 0 0 0 14.6 4.5L21 15"/><path d="M21 21v-6h-6"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevRight: '<path d="m9 6 6 6-6 6"/>',
  chevLeft: '<path d="m15 6-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  funnel: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7a12.6 12.6 0 0 1-3.2 4.3M6.6 6.6C4.4 8 2.9 10.1 2 12c1 2.5 5 7 10 7a9.6 9.6 0 0 0 4.4-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  paperclip: '<path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
  pin: '<path d="M9 4h6l-1 6 4 4H6l4-4z"/><path d="M12 14v6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
};
function ico(name, size = 16) {
  const s = el('span', { className: 'ops-ico', 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
  return s;
}

// Gerador pseudoaleatório determinístico (os dados ficam idênticos a cada render).
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const pad = (n) => String(n).padStart(2, '0');
// Relógio ÚNICO do painel (admin-data.js): horários e "há N min" partem do mesmo instante da saudação.
const NOW = Math.floor(APP_NOW.getTime() / 60000) * 60000;
const shortName = (name) => { const p = name.split(' '); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : name; };

// Paleta ⌘K aberta: popovers/modais do módulo não abrem e o Esc dela não fecha nada daqui.
const paletteOpen = () => !!document.querySelector('#sh-palette:not([hidden])');
let escForPalette = false;
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && paletteOpen()) { escForPalette = true; setTimeout(() => { escForPalette = false; }, 0); } }, true);

let noticeTimer;
function demo(action) {
  const n = document.querySelector('#notice');
  if (!n) return;
  n.className = '';
  n.textContent = `Modo demonstração — ${action}. Nada foi salvo de verdade.`;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { if (n.textContent.startsWith('Modo demonstração')) n.textContent = ''; }, 4200);
}

// Produtos reais do catálogo (Conteúdo › Produtos): publicados e com aulas — usados nas conversas de Atenção.
const LIVE_PRODUCTS = ALL_PRODUCTS.filter((p) => p.status === 'published' && p.lessons > 0 && p.modules.length);
// Pessoas de Vendas e Atenção = alunos REAIS da base fictícia de Alunos (mesmo nome/e-mail/id → "Ver perfil" sempre acha).
// Sorteio com gerador próprio (não consome o gerador do item → textos, datas e valores continuam os mesmos).
const BASE = studentBase();
const ACCESSED = BASE.filter((st) => st.mins != null);
// Comprador de venda RECENTE: aluno pagante, ativo e com acesso nos últimos 30 dias (perfil coerente com a compra de agora).
const RECENT_BUYERS = BASE.filter((st) => st.paid && st.active && st.mins != null && st.mins < 31 * 1440);
const asPerson = (st) => ({ name: st.name, email: st.email, studentId: st.id });
const BASE_BY_ID = new Map(BASE.map((st) => [st.id, st]));
// "?aluno=<id>" / "?user=<id>" válidos: só dígitos (até 12) e aluno existente na base; senão o filtro é ignorado.
const studentFromParam = (v) => (v && /^\d{1,12}$/.test(v) ? BASE_BY_ID.get(Number(v)) || null : null);
// Aluno de `pool` que já existia no instante `off` (minutos antes de agora) e ACESSOU depois dele: co ≥ off ≥ mins.
// Tudo em offsets estáveis (não depende do relógio). Filtra ANTES e sorteia do conjunto (repetir aluno é permitido).
// `allowNever`: ticket pode vir de quem nunca acessou. Conjunto vazio → quem já existia e acessou por último.
// `avoid`: alunos dos itens anteriores (k = 10) — evitados quando há alternativa (inclusive no fallback).
function personFrom(r, pool, off, { allowNever = false, avoid = null } = {}) {
  const ok = pool.filter((st) => st.co >= off && (st.mins == null ? allowNever : st.mins <= off));
  const fresh = avoid ? ok.filter((st) => !avoid.has(st.id)) : ok;
  if (fresh.length) return pick(r, fresh);
  // Sem candidato novo: quem acessou por último entre os que já existiam e não estão nos itens anteriores
  // (o item passa a ser de logo antes do último acesso dele — ajustado em makeItems).
  let best = null;
  for (const st of pool) {
    if (st.co < off || st.mins == null || (avoid && avoid.has(st.id))) continue;
    if (!best || st.mins < best.mins || (st.mins === best.mins && st.id < best.id)) best = st;
  }
  return best || pool[pool.length - 1];
}

/* ---------- Componentes ---------- */
// Cabeçalho de página: título + subtítulo à esquerda, ações à direita.
const pageHead = (title, sub, ...actions) => el('div', { className: 'ops-head' },
  el('div', {}, el('h1', {}, title), sub ? el('p', {}, sub) : null),
  el('div', { className: 'ops-head-actions' }, ...actions));

// Abas de seção com sublinhado (Vendas · Entregas).
const sectionTabs = (items, active) => el('nav', { className: 'ops-tabs', 'aria-label': 'Seções' },
  items.map(([key, label, icon, href]) => el('a', { href, className: key === active ? 'active' : '', 'aria-current': key === active ? 'page' : null }, ico(icon, 15), label)));

// Popover genérico ancorado em um botão; fecha com Esc/clique fora.
let openPop = null;
function closePop() { if (openPop) { openPop.pop.remove(); openPop.btn.setAttribute('aria-expanded', 'false'); openPop = null; } }
document.addEventListener('click', (e) => { if (openPop && !openPop.pop.contains(e.target) && !openPop.btn.contains(e.target)) closePop(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openPop && !escForPalette && !e.defaultPrevented) closePop(); });
window.addEventListener('hashchange', closePop);
// Mantém o popover dentro da tela (margem de 16px): desloca para a esquerda/direita se estourar.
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
window.addEventListener('resize', () => { if (openPop) placePop(openPop.pop); });
function togglePop(btn, build, align = 'left') {
  if (openPop && openPop.btn === btn) { closePop(); return; }
  closePop();
  if (paletteOpen()) return;
  const wrap = btn.closest('.ops-pop-anchor') || btn.parentElement;
  const pop = el('div', { className: 'ops-pop ' + align, role: 'dialog' });
  pop.append(...[build(closePop)].flat());
  wrap.append(pop);
  placePop(pop);
  btn.setAttribute('aria-expanded', 'true');
  openPop = { pop, btn };
  pop.querySelector('input,button')?.focus();
}
// Menu de ações (⋯ ou botão com ▾).
function menuButton(btn, items, align = 'right') {
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePop(btn, (close) => el('div', { className: 'ops-menu', role: 'menu' }, items.map((it) => it === '-' ? el('hr') :
      el('button', { type: 'button', role: 'menuitem', className: it.danger ? 'danger' : '', onclick: (ev) => { ev.stopPropagation(); close(); it.run(); } }, it.icon ? ico(it.icon, 15) : null, it.label))), align);
  });
  return el('span', { className: 'ops-pop-anchor' }, btn);
}

// Chip de filtro pontilhado: "⊕ Campo" → popover "Filtrado por: Campo" com opções + Aplicar.
function filterChip({ label, options, multi = true, get, set }) {
  const anchor = el('span', { className: 'ops-pop-anchor' });
  function paint() {
    const cur = get();
    const active = multi ? cur.length > 0 : cur != null;
    const valueText = active ? (multi ? cur.map((v) => options.find((o) => o[0] === v)?.[1]).join(', ') : options.find((o) => o[0] === cur)?.[1]) : '';
    const btn = el('button', { type: 'button', className: 'ops-fchip' + (active ? ' on hasx' : ''), 'aria-haspopup': 'dialog', 'aria-expanded': 'false' },
      active ? null : ico('plusCircle', 15), label, active ? el('span', { className: 'ops-fchip-v' }, valueText) : null);
    btn.addEventListener('click', (e) => { e.stopPropagation(); togglePop(btn, (close) => {
      const chosen = new Set(multi ? cur : (cur != null ? [cur] : []));
      const form = el('form', { className: 'ops-fpop', onsubmit: (ev) => { ev.preventDefault(); set(multi ? [...chosen] : ([...chosen][0] ?? null)); close(); paint(); } },
        el('div', { className: 'ops-fpop-t' }, 'Filtrado por: ', el('strong', {}, label)),
        el('div', { className: 'ops-fpop-opts' }, options.map(([v, l, n]) => el('label', {},
          el('input', { type: multi ? 'checkbox' : 'radio', name: 'f-' + label, checked: chosen.has(v), onchange: (ev) => { if (!multi) chosen.clear(); ev.target.checked ? chosen.add(v) : chosen.delete(v); } }),
          el('span', {}, l), n != null ? el('span', { className: 'ops-fpop-n' }, nf.format(n)) : null))),
        el('button', { type: 'submit', className: 'primary' }, 'Aplicar'));
      return form;
    }); });
    const kids = [btn];
    if (active) kids.push(el('button', { type: 'button', className: 'ops-fchip-x', 'aria-label': 'Remover filtro ' + label, onclick: () => { set(multi ? [] : null); paint(); } }, ico('x', 13)));
    anchor.replaceChildren(...kids);
  }
  paint();
  return anchor;
}

// Pill de estado.
const pill = (tone, label) => el('span', { className: 'ops-pill ' + tone }, label);

// Modal próprio (<dialog>): fecha com Esc, clique fora, botão ou troca de rota.
function openModal({ title, sub, body, footer, wide = false, side = false }) {
  if (paletteOpen()) return { dlg: null, close: () => {} };
  const dlg = el('dialog', { className: 'ops-modal' + (wide ? ' wide' : '') + (side ? ' side' : ''), 'aria-label': typeof title === 'string' ? title : 'Detalhes' });
  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { window.removeEventListener('hashchange', close); dlg.remove(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', (e) => { if (escForPalette || paletteOpen()) e.preventDefault(); });
  window.addEventListener('hashchange', close);
  dlg.append(el('div', { className: 'ops-modal-box' },
    el('header', { className: 'ops-modal-h' },
      el('div', { className: 'ops-modal-ht' }, el('h2', {}, title), sub ? el('div', { className: 'ops-modal-sub' }, sub) : null),
      el('button', { type: 'button', className: 'ops-iconbtn', 'aria-label': 'Fechar', onclick: close }, ico('x', 18))),
    el('div', { className: 'ops-modal-b' }, body),
    footer ? el('footer', { className: 'ops-modal-f' }, typeof footer === 'function' ? footer(close) : footer) : null));
  document.body.append(dlg);
  dlg.showModal();
  return { dlg, close };
}

const emptyState = (title, text, cta) => el('div', { className: 'ops-empty' }, el('strong', {}, title), el('p', {}, text), cta || null);

/* =====================================================================
   VENDAS — dados
   ===================================================================== */
const GATEWAYS = { hotmart: 'Hotmart', stripe: 'Stripe', whop: 'Whop', custom: 'Customizado' };
const SALE_STATUS = { approved: ['ok', 'Aprovada'], canceled: ['muted', 'Cancelada'], late: ['warn', 'Atrasada'], pending: ['info', 'Pendente de pagamento'], refunded: ['muted', 'Reembolsada'] };
const PROC_STATUS = { processed: ['ok', 'Processado'], queue: ['info', 'Em fila'], error: ['bad', 'Com erro'] };
const SALE_ERRORS = ['Nenhuma entrega encontrada para o produto do gateway.', 'Token do gateway inválido ou expirado.', 'E-mail do comprador ausente no payload.', 'Assinatura não encontrada para a recorrência informada.', 'Oferta pausada: entrega arquivada.'];
const PAY = ['Cartão de crédito', 'Pix', 'Boleto', 'PayPal'];
const ERROR_TOTAL = CANON.salesError;

/* ---------- Entregas (ofertas dos gateways) — fonte única para Vendas e Entregas ---------- */
const GW_DOT = { hotmart: '🔴', stripe: '🟣', whop: '🟠', custom: '🟢', commas: '🔵' };
const GW_LABEL = (gw) => (gw === 'custom' ? 'Manual' : gw === 'commas' ? 'Commas' : GATEWAYS[gw]);
// [gateway, oferta, modalidade, vitrines entregues ('*' = todas as vitrines publicadas), arquivada]
const ALL_LIVE = '*';
const DELIVERY_DEFS = [
  ['hotmart', 'Pacote IA Completo · Anual', 'sub', ALL_LIVE], ['hotmart', 'Pacote IA Completo · Mensal', 'sub', ALL_LIVE], ['stripe', 'Pacote IA Completo · Mensal', 'sub', ALL_LIVE],
  ['stripe', 'Pacote IA Completo · Anual', 'sub', ALL_LIVE], ['hotmart', 'ChatGPT na prática', 'one', ['CHATGPT NA PRÁTICA']], ['hotmart', 'Claude do zero', 'one', ['CLAUDE DO ZERO']],
  ['whop', 'Comunidade Golden · Mensal', 'sub', ['PRIMEIROS PASSOS', 'LIVES E ENCONTROS']], ['hotmart', 'Midjourney essencial', 'one', ['MIDJOURNEY ESSENCIAL']], ['custom', 'Bolsa integral (manual)', 'one', ['PRIMEIROS PASSOS', 'CHATGPT NA PRÁTICA', 'AGENTES DE IA']],
  ['commas', 'Mentoria 12 meses', 'sub', ['MENTORIA GOLDEN 12M', 'LIVES E ENCONTROS']], ['hotmart', 'Gemini para negócios', 'one', ['GEMINI E GOOGLE IA', 'IA PARA NEGÓCIOS']], ['stripe', 'Lovable para criadores', 'one', ['IA GENERATIVA PARA DESIGN']],
  ['hotmart', 'Black Friday 2025 · Vitalício', 'one', ALL_LIVE, true], ['whop', 'Teste 7 dias', 'sub', ['PRIMEIROS PASSOS'], true],
];
const OFFERS = DELIVERY_DEFS.map(([gw, plan, mode, vits, archived]) => {
  const [base, period] = plan.split(' · ');
  return { gw, mode, vits, archived: !!archived, base, label: `${GW_DOT[gw]} ${plan} – ${GW_LABEL(gw)}`,
    plan: mode === 'sub' ? (period || 'Mensal') : 'Venda única', planName: plan, free: /bolsa/i.test(plan) };
});
// Vendas só chegam por entregas ativas do próprio gateway.
const OFFERS_BY_GW = Object.fromEntries(Object.keys(GATEWAYS).map((gw) => [gw, OFFERS.filter((o) => o.gw === gw && !o.archived)]));

function fmtDate(d) { return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`; }

// Produtos liberados por uma oferta (mesma regra da tela Entregas): '*' = todas as vitrines publicadas.
const offerProducts = (o) => (o.vits === ALL_LIVE ? VITRINES.filter((v) => v.status === 'published') : VITRINES.filter((v) => o.vits.includes(v.name)))
  .flatMap((v) => v.products.filter((p) => p.status !== 'hidden').map((p) => p.id));
const SALES = (() => {
  const r = rng(20261204);
  const rp = rng(4407); // sorteio dos compradores (alunos pagantes da base)
  // TUDO em OFFSETS (minutos antes de agora) e em ordens estáveis da base → quem comprou o quê não depende do relógio.
  // Compradores das vendas RECENTES: fila pelo último acesso (mais recente primeiro; desempate pelo id), sem repetir aluno.
  // A venda é de pouco ANTES do último acesso do comprador e depois do cadastro (co ≥ venda ≥ mins).
  const queue = RECENT_BUYERS.filter((st) => st.co > st.mins + 1440).sort((a, b) => a.mins - b.mins || a.id - b.id);
  const usedBuyers = new Set();
  let qi = 0;
  // Entrega do aluno (catálogo) → oferta de Vendas com o MESMO rótulo (venda inicial / renovação da assinatura).
  const OFFER_OF_DELIVERY = new Map(studentDeliveries().map(([did, label]) => [did, OFFERS.find((o) => o.label === label && !o.archived)]).filter(([, o]) => o));
  const DELIVERY_OF_OFFER = new Map([...OFFER_OF_DELIVERY].map(([did, o]) => [o, did]));
  // Anual ← Mensal do MESMO gateway (migração de plano).
  const UPGRADE_FROM = {};
  for (const [did, o] of OFFER_OF_DELIVERY) if (o.plan === 'Anual') { const m = [...OFFER_OF_DELIVERY].find(([, x]) => x.gw === o.gw && x.plan === 'Mensal'); if (m) UPGRADE_FROM[did] = m[0]; }
  const out = [];
  let prevOff = 2;
  for (let i = 0; i < 260; i++) {
    const gwRoll = r();
    const gateway = gwRoll < 0.68 ? 'hotmart' : gwRoll < 0.9 ? 'stripe' : gwRoll < 0.97 ? 'whop' : 'custom';
    const sRoll = r();
    let status = sRoll < 0.58 ? 'approved' : sRoll < 0.74 ? 'late' : sRoll < 0.88 ? 'canceled' : sRoll < 0.96 ? 'pending' : 'refunded';
    r(); r(); r(); // posições do antigo sorteio de pessoa (mantém status/valores idênticos)
    // A oferta da venda é sempre uma entrega ativa do mesmo gateway (Vendas ⇄ Entregas coerentes).
    let offerDef = pick(r, OFFERS_BY_GW[gateway]);
    // Venda única que já é a entrega de todo aluno pago (ChatGPT) → outra venda única do mesmo gateway (ninguém recompra).
    if (offerDef.mode === 'one' && DELIVERY_OF_OFFER.has(offerDef)) offerDef = OFFERS_BY_GW[gateway].find((o) => o.mode === 'one' && !DELIVERY_OF_OFFER.has(o)) || offerDef;
    // Oferta de R$ 0 (bolsa concedida) não tem cobrança: nunca fica Atrasada, Pendente, Cancelada nem Reembolsada.
    if (offerDef.free) status = 'approved';
    while (qi < queue.length && usedBuyers.has(queue[qi])) qi++;
    // Assinatura MENSAL que é entrega → renovação de quem tem essa entrega; assinatura ANUAL que é entrega → migração de
    // quem tem a MENSAL do mesmo gateway (upgrade); demais ofertas → compra adicional de quem ainda não tem os produtos.
    const did = DELIVERY_OF_OFFER.get(offerDef);
    const from = did && (offerDef.plan === 'Anual' ? UPGRADE_FROM[did] : did);
    let buyer = null;
    // Recorrência só depois de 1 ciclo completo desde a compra anterior (a inicial, no cadastro): mensal/migração ≥ 28 dias.
    // Ninguém cumpre → segue como compra nova de outro aluno elegível (abaixo).
    const CYCLE = 28 * 1440;
    const offFor = (st) => Math.max(prevOff + 6, st.mins + 5); // limite superior do offset desta venda para o aluno
    if (from) { for (let k = qi; k < queue.length && !buyer; k++) { const st = queue[k]; if (!usedBuyers.has(st) && st.delivery === from && st.co - offFor(st) >= CYCLE) buyer = st; } }
    if (!buyer) {
      const has = new Set(offerProducts(offerDef));
      const win = [];
      for (let k = qi; k < queue.length && win.length < 3; k++) if (!usedBuyers.has(queue[k]) && !queue[k].products.some((p) => has.has(p))) win.push(queue[k]);
      for (let k = qi; k < queue.length && !win.length; k++) if (!usedBuyers.has(queue[k])) win.push(queue[k]);
      buyer = win[Math.floor(rp() * win.length)];
    }
    usedBuyers.add(buyer);
    const p = asPerson(buyer);
    // Offset da venda: depois da anterior na lista e antes do último acesso (≥ mins + 2), nunca antes do cadastro.
    const off = Math.min(buyer.co - 2, Math.max(prevOff + 1 + Math.floor(rp() * 6), buyer.mins + 2 + Math.floor(rp() * 4)));
    prevOff = off;
    const product = offerDef.base;
    r(); // mantém a sequência do gerador
    const plan = offerDef.plan;
    const isSub = offerDef.mode === 'sub';
    const received = new Date(NOW - off * 60000);
    // Vendas pendentes às vezes chegam com data de criação antiga (como no original) — nunca antes do cadastro.
    const created = status === 'pending' && r() < 0.6 ? new Date(NOW - Math.min(buyer.co, off + Math.floor(r() * 30 + 2) * 1440) * 60000) : received;
    out.push({
      id: '', off: off - 1, gateway, status, proc: 'processed', ...p,
      doc: (r() < 0.3 && r(), buyer.doc), // CPF do próprio aluno (consome o gerador como antes)
      created, processedAt: new Date(received.getTime() + 60000), product, plan,
      offer: offerDef.label, productIds: offerProducts(offerDef), deliveryId: did || null,
      gatewaySaleId: ({ hotmart: 'HP', stripe: 'pi_', whop: 'wh_', custom: 'CU' })[gateway] + Math.floor(r() * 9e9 + 1e9),
      recurrence: isSub ? 'RC' + Math.floor(r() * 9e8 + 1e8).toString(36).toUpperCase() : '',
      productGatewayId: String(Math.floor(r() * 9e6 + 1e6)),
      value: offerDef.free ? (r(), 0) : plan === 'Mensal' ? pick(r, [27, 37, 47, 97]) : plan === 'Anual' ? pick(r, [197, 297, 497]) : pick(r, [197, 247, 297]),
      method: pick(r, PAY),
      subscription: isSub ? ({ approved: 'Ativa', late: 'Atrasada', canceled: 'Cancelada', pending: 'Aguardando pagamento', refunded: 'Cancelada' })[status] : '—',
      error: '',
    });
    r(); r(); // (antigos intervalo/ID — mantém a sequência do gerador)
  }
  // Exatamente CANON.salesError vendas com erro e CANON.salesQueue em fila (mesmo contador do painel).
  const r2 = rng(79);
  [0, 1, 3, 2, 4, 5].slice(0, CANON.salesQueue).forEach((i) => { out[i].proc = 'queue'; });
  // Erros concentrados nas vendas mais antigas (as recentes, em geral, já foram processadas).
  const idx = out.map((_, i) => i).filter((i) => i > 6 && (i > 40 || r2() < 0.12)).sort(() => r2() - 0.5);
  idx.slice(0, ERROR_TOTAL).forEach((i, k) => { out[i].proc = 'error'; out[i].error = SALE_ERRORS[k % SALE_ERRORS.length]; });
  // Venda INICIAL de cada aluno pagante (a conta é criada pelo webhook no instante do processamento → processada = cadastro).
  // Plano ANUAL com mais de 1 ano: aluno ativo → renovação aprovada (1 ano depois); inativo → assinatura Expirada.
  // Tudo aprovado e processado → não altera "Com erro" (CANON.salesError) nem "Em fila" (CANON.salesQueue).
  const rh = rng(5150);
  const YEAR = 365 * 1440;
  const price = (o) => (o.free ? 0 : o.plan === 'Mensal' ? pick(rh, [27, 37, 47, 97]) : o.plan === 'Anual' ? pick(rh, [197, 297, 497]) : pick(rh, [197, 247, 297]));
  const hist = (st, o, off, subscription) => ({
    id: '', off, gateway: o.gw, status: 'approved', proc: 'processed', ...asPerson(st), doc: st.doc,
    created: new Date(NOW - (off + 1) * 60000), processedAt: new Date(NOW - off * 60000), product: o.base, plan: o.plan, offer: o.label,
    productIds: offerProducts(o), deliveryId: DELIVERY_OF_OFFER.get(o) || null,
    gatewaySaleId: ({ hotmart: 'HP', stripe: 'pi_', whop: 'wh_', custom: 'CU' })[o.gw] + Math.floor(rh() * 9e9 + 1e9),
    recurrence: o.mode === 'sub' ? 'RC' + Math.floor(rh() * 9e8 + 1e8).toString(36).toUpperCase() : '',
    productGatewayId: String(Math.floor(rh() * 9e6 + 1e6)), value: price(o), method: pick(rh, PAY), subscription, error: '',
  });
  for (const st of BASE) {
    const o = st.paid && OFFER_OF_DELIVERY.get(st.delivery);
    if (!o) continue;
    const isSub = o.mode === 'sub';
    if (isSub && o.plan === 'Anual' && st.co > YEAR) {
      if (st.active) {
        out.push(hist(st, o, st.co, 'Renovada'));
        out.push(hist(st, o, st.co - YEAR, 'Ativa')); // renovação automática: exatamente 1 ano após a compra
      } else out.push(hist(st, o, st.co, 'Expirada'));
    } else out.push(hist(st, o, st.co, isSub ? (st.active ? 'Ativa' : 'Cancelada') : '—'));
  }
  // Venda recente aprovada e processada de assinatura → a compra anterior do aluno deixa de ser a vigente:
  // mesma oferta = "Renovada"; anual que substitui a mensal (migração) = "Migrada".
  const byStudent = new Map();
  for (const x of out) { if (!byStudent.has(x.studentId)) byStudent.set(x.studentId, []); byStudent.get(x.studentId).push(x); }
  // Renovação recente cancelada/reembolsada → a assinatura anterior da mesma oferta fica "Cancelada" (estado vem da mais recente).
  for (const v of out.slice(0, 260)) { // as recentes
    if (v.proc !== 'processed' || !v.recurrence || (v.status !== 'approved' && v.status !== 'canceled' && v.status !== 'refunded')) continue;
    for (const h of byStudent.get(v.studentId)) {
      if (h === v || h.off <= v.off || h.subscription !== 'Ativa') continue;
      if (v.status !== 'approved') { if (h.offer === v.offer) h.subscription = 'Cancelada'; continue; }
      if (h.offer === v.offer) h.subscription = 'Renovada';
      else if (h.gateway === v.gateway && h.plan === 'Mensal' && v.plan === 'Anual' && h.product === v.product) h.subscription = 'Migrada';
    }
  }
  // Ordem estável (offset; desempate pelo aluno) e IDs numerados DEPOIS de ordenar → o ID decresce junto com a data.
  out.sort((a, b) => a.off - b.off || a.studentId - b.studentId);
  const ri = rng(218827702);
  let id = 218827702;
  for (const s of out) { s.id = String(id); id -= 7 + Math.floor(ri() * 40); }
  return out;
})();

// Vendas por aluno (mais recente primeiro) → aba Compras do perfil (catálogo) lê daqui.
const SALES_BY_STUDENT = new Map();
for (const sale of SALES) { if (!SALES_BY_STUDENT.has(sale.studentId)) SALES_BY_STUDENT.set(sale.studentId, []); SALES_BY_STUDENT.get(sale.studentId).push(sale); }
setStudentSalesSource((id) => SALES_BY_STUDENT.get(Number(id)) || []);

const SEARCH_COLS = [
  ['email', 'E-mail', 'nome@exemplo.com', (s) => s.email],
  ['name', 'Nome', 'Nome do cliente', (s) => s.name],
  ['doc', 'CPF ou CNPJ', '000.000.000-00', (s) => s.doc],
  ['id', 'ID da venda', '#218827702', (s) => s.id + ' ' + s.gatewaySaleId],
  ['recurrence', 'ID da recorrência', 'RC…', (s) => s.recurrence],
];

const IGNORED_PRODUCTS = [
  { gateway: 'Hotmart', id: '4821907', name: 'Order bump — Planilha de prompts' },
  { gateway: 'Stripe', id: 'prod_Qx81Lm', name: 'Doação voluntária' },
  { gateway: 'Hotmart', id: '3390015', name: 'Ingresso evento presencial 2025' },
];

/* ---------- Ícone do gateway ---------- */
function gwIcon(gw) {
  const box = el('span', { className: 'ops-gw ' + gw, 'aria-hidden': 'true' });
  if (gw === 'hotmart') box.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19"><path fill="currentColor" d="M12.6 2.2c.4 3-1.3 4.6-2.9 6.3C8 10.2 6.3 12 6.3 15a5.7 5.7 0 0 0 11.4 0c0-2.6-1.3-4.5-2.4-5.6.1 1.6-.5 2.9-1.6 3.4.5-3.6-.6-7.6-1.1-10.6zm-.3 11c1.4 1.2 2.4 2.4 2.4 3.9a2.7 2.7 0 0 1-5.4 0c0-1.6 1.2-2.6 3-3.9z"/></svg>';
  else box.textContent = { stripe: 'S', whop: 'W', custom: '</>' }[gw];
  return box;
}

/* =====================================================================
   Tela: Vendas (#/sales)
   ===================================================================== */
export function renderSales(container) {
  const PAGE = 15;
  // Query preset: '#/sales?show=error' (atalho do dashboard) ou '?show=queue' já abre na aba certa.
  const hq = new URLSearchParams(location.hash.split('?')[1] || '');
  const show = hq.get('show');
  // '#/sales?q=<termo>' (ex.: "Buscar vendas" do perfil do aluno): e-mail → coluna E-mail; só dígitos → ID da venda; senão Nome.
  const q0 = (hq.get('q') || '').trim();
  // Coluna da busca: ?campo=<col> (gravado ao trocar de aba / compartilhar); sem ela (links antigos ?q=), deduz pelo termo.
  const campo = hq.get('campo');
  const col0 = SEARCH_COLS.some((c) => c[0] === campo) ? campo : !q0 || q0.includes('@') ? 'email' : /^#?\d+$/.test(q0) ? 'id' : 'name';
  // '#/sales?aluno=<id>' ("Buscar vendas" do perfil): só as vendas daquele aluno (por id, nunca por trecho de e-mail).
  const student = studentFromParam(hq.get('aluno'));
  const state = { col: col0, q: q0, gw: [], tab: show === 'error' || show === 'queue' ? show : 'latest', shown: PAGE };
  const tabCount = (k) => SALES.filter((s) => (k === 'latest' || s.proc === k) && (!student || s.studentId === student.id)).length;

  // Busca com seletor de coluna
  const input = el('input', { type: 'search', placeholder: 'nome@exemplo.com', 'aria-label': 'Buscar vendas por e-mail' });
  const colBtn = el('button', { type: 'button', className: 'ops-colsel' }, el('span', {}, 'E-mail'), ico('chevDown', 14));
  const colMenu = menuButton(colBtn, SEARCH_COLS.map(([k, label, ph]) => ({ label, run: () => {
    state.col = k; colBtn.firstChild.textContent = label; input.placeholder = ph; input.setAttribute('aria-label', 'Buscar vendas por ' + label); input.focus(); state.shown = PAGE; draw();
  } })), 'left');
  if (q0) {
    const [, label, ph] = SEARCH_COLS.find((c) => c[0] === col0);
    input.value = q0; colBtn.firstChild.textContent = label; input.placeholder = ph; input.setAttribute('aria-label', 'Buscar vendas por ' + label);
  }
  input.addEventListener('input', () => { state.q = input.value; state.shown = PAGE; draw(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); draw(); } });
  const search = el('div', { className: 'ops-search' }, colMenu, input,
    el('button', { type: 'button', className: 'ops-search-go', 'aria-label': 'Buscar', onclick: () => { state.q = input.value; draw(); } }, ico('search', 16)));
  const reprocBtn = el('button', { type: 'button', className: 'ops-btn' }, ico('refresh', 15), 'Reprocessar', ico('chevDown', 14));
  const reproc = menuButton(reprocBtn, [
    { label: 'Reprocessar vendas com erro', icon: 'refresh', run: () => demo(`reprocessamento de ${ERROR_TOTAL} vendas com erro solicitado`) },
    { label: 'Reprocessar fila', icon: 'refresh', run: () => demo('reprocessamento da fila solicitado') },
    { label: 'Reprocessar por período…', icon: 'refresh', run: () => demo('reprocessamento por período') },
  ]);

  const gwChip = filterChip({ label: 'Gateway', options: Object.entries(GATEWAYS).map(([k, l]) => [k, l, SALES.filter((s) => s.gateway === k).length]),
    get: () => state.gw, set: (v) => { state.gw = v; state.shown = PAGE; draw(); } });
  const ignoredBtn = el('button', { type: 'button', className: 'ops-btn sm', onclick: openIgnored }, 'Lista de produtos ignorados');

  const stateTabs = el('div', { className: 'ops-seg', role: 'tablist', 'aria-label': 'Fila de vendas' });
  const TABS = [['latest', 'Últimas'], ['queue', 'Em fila'], ['error', 'Com erro']];
  function paintTabs() {
    stateTabs.replaceChildren(...TABS.map(([k, label]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(state.tab === k), className: state.tab === k ? 'active' : '',
      onclick: () => {
        state.tab = k; state.shown = PAGE; paintTabs(); draw();
        // URL compartilhável sem remontar a tela (replaceState não dispara hashchange → busca/filtros ficam).
        const qs = new URLSearchParams(); if (k !== 'latest') qs.set('show', k); if (student) qs.set('aluno', student.id); if (state.q.trim()) { qs.set('campo', state.col); qs.set('q', state.q.trim()); }
        history.replaceState(history.state, '', '#/sales' + (qs.toString() ? '?' + qs : ''));
      } }, label, k === 'error' && tabCount(k) ? el('span', { className: 'ops-n' }, nf.format(tabCount(k))) : null)));
    ignoredBtn.hidden = state.tab !== 'error';
  }

  const tbody = el('tbody');
  const foot = el('div');
  const tableEl = el('div', { className: 'ops-table' }, el('table', {},
    el('thead', {}, el('tr', {},
      el('th', { scope: 'col' }, el('span', { className: 'ops-th-f' }, 'Gateway', ico('funnel', 12))),
      el('th', { scope: 'col' }, 'Cliente'), el('th', { scope: 'col' }, 'Data'),
      el('th', { scope: 'col', className: 'c' }, 'Estado da venda'), el('th', { scope: 'col', className: 'c' }, 'Estado'),
      el('th', { scope: 'col' }, el('span', { className: 'ops-sr' }, 'Ações')), el('th', { scope: 'col' }, el('span', { className: 'ops-sr' }, 'Abrir')))),
    tbody));

  function filtered() {
    const q = norm(state.q.trim());
    const getter = SEARCH_COLS.find((c) => c[0] === state.col)[3];
    const key = '_q_' + state.col, qq = q.replace(/^#/, '');
    // Campo normalizado guardado na venda (busca sobre ~10 mil vendas sem normalizar tudo a cada tecla).
    return SALES.filter((s) => (state.tab === 'latest' || s.proc === state.tab)
      && (!student || s.studentId === student.id)
      && (!state.gw.length || state.gw.includes(s.gateway))
      && (!q || (s[key] ??= norm(getter(s)).replace(/^#/, '')).includes(qq))); // sempre por trecho (o perfil filtra por ?aluno=)
  }
  function row(s) {
    const [st, sl] = SALE_STATUS[s.status];
    const [pt, pl] = PROC_STATUS[s.proc];
    const moreBtn = el('button', { type: 'button', className: 'ops-iconbtn', 'aria-label': 'Ações para a venda #' + s.id }, ico('dots', 18));
    const tr = el('tr', { className: 'ops-click', tabindex: '0', onclick: () => openSale(s), onkeydown: (e) => { if (e.key === 'Enter') openSale(s); } },
      el('td', {}, el('div', { className: 'ops-gwcell' }, gwIcon(s.gateway), el('div', {}, el('div', { className: 'ops-strong' }, GATEWAYS[s.gateway]), el('div', { className: 'ops-sub' }, '#' + s.id)))),
      el('td', {}, el('div', { className: 'ops-strong' }, s.email), el('div', { className: 'ops-sub' }, s.name), s.doc ? el('div', { className: 'ops-sub' }, s.doc) : null),
      el('td', { className: 'ops-nowrap' }, el('div', {}, fmtDate(s.created)), el('div', { className: 'ops-sub' }, fmtDate(s.processedAt))),
      el('td', { className: 'c' }, pill(st, sl)),
      el('td', { className: 'c' }, pill(pt, pl)),
      el('td', { className: 'ops-cell-act', onclick: (e) => e.stopPropagation() }, menuButton(moreBtn, [
        { label: 'Ver detalhes', icon: 'info', run: () => openSale(s) },
        { label: 'Reprocessar', icon: 'refresh', run: () => demo(`venda #${s.id} enviada para reprocessamento`) },
      ])),
      el('td', { className: 'ops-cell-go' }, el('span', { className: 'ops-go', title: 'Ver detalhes' }, ico('chevRight', 16))));
    return tr;
  }
  function draw() {
    const rows = filtered();
    if (!rows.length) {
      tbody.replaceChildren(el('tr', {}, el('td', { colspan: '7' }, emptyState('Nenhuma venda', 'Tente ajustar os filtros ou o termo de busca.'))));
      foot.replaceChildren();
      return;
    }
    tbody.replaceChildren(...rows.slice(0, state.shown).map(row));
    paintFoot(rows);
  }
  // "Carregar mais": acrescenta SÓ as linhas novas e devolve o foco ao novo botão (ou à 1ª linha nova, no fim da lista).
  function paintFoot(rows) {
    foot.replaceChildren(pager({ shown: Math.min(state.shown, rows.length), total: rows.length, unit: 'vendas', onMore: () => {
      const fresh = rows.slice(state.shown, state.shown + PAGE).map(row);
      state.shown += PAGE;
      tbody.append(...fresh);
      paintFoot(rows);
      (foot.querySelector('.ui-pager-more') || fresh[0])?.focus();
    } }));
  }

  container.append(
    el('div', { className: 'ops-page' },
      pageHead('Vendas', 'Vendas recebidas dos gateways de pagamento', search, reproc),
      sectionTabs([['sales', 'Vendas', 'dollar', '#/sales'], ['deliveries', 'Entregas', 'box', '#/sales/deliveries']], 'sales'),
      el('div', { className: 'ops-filters' }, gwChip,
        student ? el('a', { href: '#/sales', className: 'ops-btn sm', title: 'Remover filtro de aluno' }, 'Aluno: ' + student.name, ico('x', 12)) : null),
      el('div', { className: 'ops-tabbar' }, stateTabs, ignoredBtn),
      tableEl, foot));
  paintTabs();
  draw();
}

function openSale(s) {
  const [st, sl] = SALE_STATUS[s.status];
  const [pt, pl] = PROC_STATUS[s.proc];
  const fullDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const field = (k, v) => el('div', { className: 'ops-field' }, el('dt', {}, k), el('dd', {}, v || '—'));
  const dados = el('div', {},
    s.proc === 'error' ? el('div', { className: 'ops-alert bad' }, ico('info', 16), el('div', {}, el('strong', {}, 'Falha no processamento'), el('div', {}, s.error))) : null,
    s.proc === 'queue' ? el('div', { className: 'ops-alert info' }, ico('info', 16), el('div', {}, el('strong', {}, 'Aguardando processamento'), el('div', {}, 'O webhook foi recebido e está na fila.'))) : null,
    el('dl', { className: 'ops-fields' },
      field('Recebido em', fullDate(s.processedAt)),
      field('Estado da venda', pill(st, sl)),
      field('Estado da assinatura', s.subscription),
      field('ID da recorrência', s.recurrence ? el('code', {}, s.recurrence) : '—'),
      field('Oferta', s.offer),
      field('Gateway', el('span', { className: 'ops-gwcell sm' }, gwIcon(s.gateway), GATEWAYS[s.gateway])),
      field('ID da venda', el('code', {}, s.gatewaySaleId)),
      field('Produto', s.product),
      field('ID do produto no gateway', el('code', {}, s.productGatewayId)),
      field('Valor', brl.format(s.value)),
      field('Método de pagamento', s.method),
      field('Documento', s.doc),
      field('Cliente', s.name),
      field('E-mail', s.email),
      field('Aluno', el('a', { href: '#/students?aluno=' + s.studentId, className: 'ops-link' }, 'Ver perfil do aluno'))));
  const payload = el('pre', { className: 'ops-json' }, JSON.stringify({
    event: s.status === 'approved' ? 'PURCHASE_APPROVED' : s.status === 'canceled' ? 'PURCHASE_CANCELED' : s.status === 'late' ? 'PURCHASE_DELAYED' : s.status === 'refunded' ? 'PURCHASE_REFUNDED' : 'PURCHASE_BILLET_PRINTED',
    version: '2.0.0', creation_date: s.processedAt.getTime(),
    data: {
      product: { id: Number(s.productGatewayId), name: s.product },
      buyer: { name: s.name, email: s.email, document: s.doc || null },
      purchase: { transaction: s.gatewaySaleId, status: s.status.toUpperCase(), price: { value: s.value, currency_value: 'BRL' }, payment: { type: s.method } },
      subscription: s.recurrence ? { subscriber: { code: s.recurrence }, plan: { name: s.plan } } : null,
    },
    _demo: 'payload fictício gerado para demonstração',
  }, null, 2));
  const body = el('div', {});
  const tabs = el('div', { className: 'ops-tabs sm', role: 'tablist' });
  const show = (k) => {
    tabs.replaceChildren(...[['data', 'Dados'], ['payload', 'Payload']].map(([key, l]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(key === k), className: key === k ? 'active' : '', onclick: () => show(key) }, l)));
    body.replaceChildren(tabs, k === 'data' ? dados : payload);
  };
  show('data');
  openModal({
    title: 'Detalhes da venda',
    sub: [el('span', { className: 'ops-gwcell sm' }, gwIcon(s.gateway), `${GATEWAYS[s.gateway]} · #${s.id}`), pill(pt, pl)],
    body,
    footer: (close) => [
      el('button', { type: 'button', className: 'ops-btn', onclick: close }, 'Fechar'),
      el('button', { type: 'button', className: 'primary', onclick: () => { demo(`reprocessamento forçado da venda #${s.id}`); close(); } }, ico('refresh', 15), 'Forçar reprocessamento')],
  });
}

function openIgnored() {
  const list = [...IGNORED_PRODUCTS];
  const box = el('div', { className: 'ops-ignored' });
  const draw = () => box.replaceChildren(...(list.length ? list.map((p, i) => el('div', { className: 'ops-ig-row' },
    el('div', {}, el('div', { className: 'ops-strong' }, p.name), el('div', { className: 'ops-sub' }, `${p.gateway} · ${p.id}`)),
    el('button', { type: 'button', className: 'ops-btn sm', onclick: () => { list.splice(i, 1); draw(); demo('produto removido da lista (apenas nesta sessão)'); } }, 'Remover'))) : [emptyState('Nenhum produto ignorado', 'Vendas de todos os produtos serão processadas.')]));
  draw();
  openModal({ title: 'Produtos ignorados', sub: 'Vendas destes produtos do gateway não geram erro nem entrega.', body: box,
    footer: (close) => [el('button', { type: 'button', className: 'ops-btn', onclick: close }, 'Fechar'), el('button', { type: 'button', className: 'primary', onclick: () => demo('adicionar produto ignorado') }, ico('plus', 15), 'Adicionar produto')] });
}

/* =====================================================================
   Tela: Entregas (#/sales/deliveries)
   ===================================================================== */
const DELIVERIES = (() => {
  const r = rng(4242);
  const liveVits = VITRINES.filter((v) => v.status === 'published');
  return OFFERS.map((o, i) => {
    const vits = o.vits === ALL_LIVE ? liveVits : VITRINES.filter((v) => o.vits.includes(v.name));
    return {
      id: 'en-' + (310 + i), gateway: o.gw, name: o.label, gwLabel: GW_LABEL(o.gw), mode: o.mode, archived: o.archived,
      ids: Array.from({ length: Math.floor(r() * 3) + 1 }, () => String(Math.floor(r() * 9e6 + 1e6))),
      // Alunos = distintos da base com compra APROVADA e PROCESSADA desta oferta (= #/students?entrega=<id> no catálogo).
      students: (r(), new Set(SALES.filter((x) => x.offer === o.label && x.status === 'approved' && x.proc === 'processed').map((x) => x.studentId)).size), lastSaleH: Math.floor(r() * 30) + 1,
      tags: [o.base, o.mode === 'sub' ? 'Assinante' : 'Compra única'],
      // Conteúdo entregue = produtos reais (não ocultos) das vitrines do catálogo.
      vitrines: vits.map((v) => v.name),
      products: vits.flatMap((v) => v.products.filter((p) => p.status !== 'hidden').map((p) => p.id)),
    };
  });
})();

export function renderDeliveries(container) {
  const PAGE = 15;
  const state = { q: '', archived: false, gw: [], mode: null, shown: PAGE };
  const listEl = el('div', { className: 'ops-list' });
  const foot = el('div');
  const reset = () => { state.shown = PAGE; draw(); };
  const input = el('input', { type: 'search', placeholder: 'Buscar entregas', 'aria-label': 'Buscar entregas', oninput: (e) => { state.q = e.target.value; reset(); } });
  const archToggle = el('label', { className: 'ops-switch' }, el('input', { type: 'checkbox', onchange: (e) => { state.archived = e.target.checked; reset(); } }), el('span', { className: 'ops-switch-ui' }), 'Arquivadas');
  const gwOpts = ['hotmart', 'stripe', 'whop', 'commas', 'custom'].map((k) => [k, k === 'custom' ? 'Manual' : k === 'commas' ? 'Commas' : GATEWAYS[k]]);
  const filters = el('div', { className: 'ops-filters' },
    filterChip({ label: 'Gateway', options: gwOpts, get: () => state.gw, set: (v) => { state.gw = v; reset(); } }),
    filterChip({ label: 'Modalidade', multi: false, options: [['one', 'Venda única'], ['sub', 'Assinatura']], get: () => state.mode, set: (v) => { state.mode = v; reset(); } }));
  function draw() {
    const q = norm(state.q.trim());
    const rows = DELIVERIES.filter((d) => d.archived === state.archived && (!state.gw.length || state.gw.includes(d.gateway)) && (!state.mode || d.mode === state.mode)
      && (!q || norm(d.name + ' ' + d.ids.join(' ')).includes(q)));
    const paintFoot = () => foot.replaceChildren(rows.length ? pager({ shown: Math.min(state.shown, rows.length), total: rows.length, unit: 'entregas', onMore: () => {
      // "Carregar mais": acrescenta só as linhas novas.
      const fresh = rows.slice(state.shown, state.shown + PAGE).map(rowOf);
      state.shown += PAGE; listEl.append(...fresh); paintFoot();
      (foot.querySelector('.ui-pager-more') || fresh[0])?.focus();
    } }) : '');
    paintFoot();
    listEl.replaceChildren(...(rows.length ? rows.slice(0, state.shown).map(rowOf) : [emptyState(state.archived ? 'Nenhuma entrega arquivada' : 'Nenhuma entrega', 'Tente ajustar os filtros ou o termo de busca.')]));
  }
  function rowOf(d) {
    const more = el('button', { type: 'button', className: 'ops-iconbtn', 'aria-label': 'Ações para ' + d.name }, ico('dots', 18));
    return el('div', { className: 'ops-lrow ops-click', tabindex: '0', onclick: () => openDelivery(d), onkeydown: (e) => { if (e.key === 'Enter') openDelivery(d); } },
      el('div', { className: 'ops-lmain' },
        el('div', { className: 'ops-strong' }, d.name),
        el('div', { className: 'ops-sub' }, `${d.gwLabel} · ${d.ids[0]}`, d.ids.length > 1 ? el('span', { className: 'ops-more' }, ` (+${d.ids.length - 1} ${d.ids.length > 2 ? 'outros ids' : 'outro id'})`) : null)),
      el('span', { className: 'ops-sub ops-hide-sm' }, nf.format(d.students) + ' alunos'),
      pill(d.mode === 'sub' ? 'info' : 'muted', d.mode === 'sub' ? 'Assinatura' : 'Venda única'),
      el('span', { onclick: (e) => e.stopPropagation() }, menuButton(more, [
        { label: 'Editar', icon: 'edit', run: () => openDelivery(d) },
        { label: 'Duplicar', icon: 'copy', run: () => demo('entrega duplicada') },
        { label: d.archived ? 'Desarquivar' : 'Arquivar', icon: 'box', run: () => { d.archived = !d.archived; draw(); demo(d.archived ? 'entrega arquivada só nesta sessão' : 'entrega desarquivada só nesta sessão'); } },
      ])),
      el('a', { href: '#/sales/deliveries', className: 'ops-link', onclick: (e) => { e.preventDefault(); e.stopPropagation(); openDelivery(d); } }, 'Abrir', ico('chevRight', 14)));
  }
  const howBtn = el('button', { type: 'button', className: 'ops-link' }, ico('info', 14), 'Como funciona?');
  howBtn.addEventListener('click', () => openModal({ title: 'Como funcionam as entregas', body: el('div', { className: 'ops-prose' },
    el('p', {}, 'Uma entrega liga um produto do gateway (Hotmart, Stripe, Whop…) ao conteúdo da Golden Life Academy.'),
    el('ol', {}, el('li', {}, 'O gateway envia um webhook quando a venda muda de estado.'), el('li', {}, 'A plataforma procura a entrega pelo ID do produto.'), el('li', {}, 'O aluno é criado/atualizado, recebe as etiquetas e o acesso aos produtos marcados.')),
    el('p', { className: 'ops-sub' }, 'Vendas sem entrega correspondente aparecem em Vendas › Com erro.')),
    footer: (close) => el('button', { type: 'button', className: 'ops-btn', onclick: close }, 'Entendi') }));
  container.append(el('div', { className: 'ops-page' },
    el('div', { className: 'ops-head' },
      el('div', {}, el('h1', {}, 'Entregas'), el('p', {}, 'Distribua seu conteúdo a partir das vendas nos gateways · ', howBtn)),
      el('div', { className: 'ops-head-actions' }, el('button', { type: 'button', className: 'primary', onclick: () => demo('criar nova entrega') }, ico('plus', 15), 'Nova entrega'))),
    sectionTabs([['sales', 'Vendas', 'dollar', '#/sales'], ['deliveries', 'Entregas', 'box', '#/sales/deliveries']], 'deliveries'),
    el('div', { className: 'ops-toolbar' }, el('div', { className: 'ops-search solo' }, ico('search', 16), input), filters, archToggle),
    listEl, foot));
  draw();
}

// "Última venda recebida": a venda mais recente desta oferta em Vendas (mesmo relógio); sem venda na amostra, usa o valor fictício.
function lastSaleAgo(d) {
  const last = SALES.find((s) => s.offer === d.name);
  const min = last ? Math.max(1, Math.round((NOW - last.processedAt.getTime()) / 60000)) : d.lastSaleH * 60;
  return agoFor(min);
}
function openDelivery(d) {
  const tags = [...d.tags];
  const ids = [...d.ids];
  const tagBox = el('div', { className: 'ops-tagbox' });
  const idBox = el('div', { className: 'ops-tagbox' });
  const paintTags = () => tagBox.replaceChildren(...tags.map((t, i) => el('span', { className: 'ops-tag' }, t, el('button', { type: 'button', 'aria-label': 'Remover etiqueta ' + t, onclick: () => { tags.splice(i, 1); paintTags(); } }, ico('x', 11)))),
    el('button', { type: 'button', className: 'ops-btn sm', onclick: () => { const n = prompt('Nome da etiqueta'); if (n && n.trim()) { tags.push(n.trim()); paintTags(); } } }, ico('plus', 14), 'Adicionar etiqueta'));
  const idInput = el('input', { type: 'text', placeholder: 'Adicionar identificador…', 'aria-label': 'Adicionar ID do produto', onkeydown: (e) => { if (e.key === 'Enter' && e.target.value.trim()) { e.preventDefault(); ids.push(e.target.value.trim()); e.target.value = ''; paintIds(); } } });
  const paintIds = () => { idBox.replaceChildren(...ids.map((t, i) => el('span', { className: 'ops-tag mono' }, t, el('button', { type: 'button', 'aria-label': 'Remover id ' + t, onclick: () => { ids.splice(i, 1); paintIds(); } }, ico('x', 11)))), idInput); };
  paintTags(); paintIds();
  const postback = `https://webhooks.exemplo.com/gl/${d.gateway}/${d.id}`;
  const sec = (title, ...kids) => el('section', { className: 'ops-sec' }, el('h3', {}, title), ...kids);
  const body = el('form', { className: 'ops-form', onsubmit: (e) => e.preventDefault() },
    sec('Identificação',
      el('label', { className: 'ops-lbl' }, 'Nome', el('input', { type: 'text', value: d.name })),
      el('div', { className: 'ops-lbl' }, 'Modalidade de venda', el('div', { className: 'ops-radios' },
        [['one', 'Venda única'], ['sub', 'Assinatura']].map(([v, l]) => el('label', {}, el('input', { type: 'radio', name: 'mode', checked: d.mode === v }), l))))),
    sec('Etiquetas', el('p', { className: 'ops-sub' }, 'Aplicadas aos alunos que chegam por esta entrega.'), tagBox),
    sec('Conexão com o gateway',
      el('div', { className: 'ops-conn' }, el('strong', {}, d.gwLabel), pill('ok', `Última venda recebida ${lastSaleAgo(d)}`)),
      el('div', { className: 'ops-lbl' }, 'ID do produto *', idBox),
      el('label', { className: 'ops-lbl' }, 'Token *', el('select', {}, el('option', {}, `Token ${d.gwLabel} principal`), el('option', {}, 'Token secundário (teste)'))),
      el('div', { className: 'ops-lbl' }, 'URL de postback', el('div', { className: 'ops-copy' }, el('input', { type: 'text', readonly: true, value: postback }),
        el('button', { type: 'button', className: 'ops-btn sm', onclick: () => { navigator.clipboard?.writeText(postback).catch(() => {}); demo('URL copiada para a área de transferência'); } }, ico('copy', 14), 'Copiar')))),
    sec('Conteúdo entregue',
      el('p', { className: 'ops-sub' }, `Entregando ${nf.format(d.products.length)} ${d.products.length === 1 ? 'produto' : 'produtos'} em ${nf.format(d.vitrines.length)} ${d.vitrines.length === 1 ? 'vitrine' : 'vitrines'}`),
      el('div', { className: 'ops-tree' }, VITRINES.filter((v) => d.vitrines.includes(v.name)).map((v) => el('div', { className: 'ops-tree-g' },
        el('div', { className: 'ops-tree-v' }, v.name),
        v.products.filter((p) => p.status !== 'hidden').map((p) => el('label', { className: 'ops-tree-row' },
          el('input', { type: 'checkbox', checked: d.products.includes(p.id) }), el('span', {}, p.name),
          el('select', { 'aria-label': 'Liberação de ' + p.name }, el('option', {}, 'Liberação imediata'), el('option', {}, 'Drip semanal'), el('option', {}, 'Mentoria 12M')))))))));
  openModal({ title: d.name, sub: `${d.gwLabel} · ${nf.format(d.students)} alunos`, body, wide: true,
    footer: (close) => [el('button', { type: 'button', className: 'ops-btn', onclick: close }, 'Cancelar'),
      el('button', { type: 'button', className: 'primary', onclick: () => { demo('alterações da entrega'); close(); } }, ico('check', 15), 'Salvar alterações')] });
}

/* =====================================================================
   ATENÇÃO — dados
   ===================================================================== */
const COMMENT_TXT = ['Essa aula mudou meu jeito de trabalhar, obrigado!', 'Daria para incluir um exemplo com planilhas?', 'Não entendi a parte dos parâmetros, poderiam explicar de novo?', 'Consegui aplicar no meu negócio já no primeiro dia.', 'O áudio fica baixo a partir do minuto 6.', 'Excelente didática, conteúdo muito claro.', 'Alguém mais teve problema ao exportar o arquivo?', 'Quando sai o próximo módulo?', 'Fiz o exercício e o resultado ficou diferente do vídeo.', 'Sugestão: um resumo em PDF ao final de cada aula.'];
const QUESTION_TXT = ['Como integro isso com a API da minha empresa?', 'O certificado vale como horas complementares?', 'Existe material em PDF para baixar?', 'Qual a diferença entre o plano mensal e o anual?', 'Posso usar a versão gratuita para acompanhar o curso?', 'Como faço para salvar os prompts que criei?', 'O conteúdo é atualizado quando sai uma versão nova?', 'Tem grupo de alunos para tirar dúvidas?'];
const TICKET_PAIRS = [
  ['Não consigo acessar o módulo 2', 'Olá! Desde ontem aparece uma tela em branco quando tento abrir as aulas do módulo 2. Já limpei o cache.'],
  ['Erro ao emitir certificado', 'Concluí todas as aulas mas o botão de certificado continua bloqueado.'],
  ['Troca de e-mail de cadastro', 'Preciso trocar meu e-mail de acesso porque não uso mais o antigo.'],
  ['Reembolso não processado', 'Solicitei o reembolso há 10 dias e ainda não recebi o estorno.'],
  ['Vídeo não carrega no celular', 'No celular o vídeo fica carregando sem parar; no computador funciona normalmente.'],
  ['Cobrança duplicada no cartão', 'Fui cobrado duas vezes neste mês, segue o print da fatura em anexo.'],
  ['Esqueci minha senha', 'Pedi a recuperação de senha mas o e-mail não chega, nem no spam.'],
  ['Acesso expirou antes do prazo', 'Comprei o plano anual em março e o acesso já aparece como expirado.'],
];
// Tempo relativo crescente e variado por posição na fila (relativo ao relógio único NOW).
const MON = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const minutesFor = (i, n) => Math.round(3 + Math.pow(i / Math.max(1, n - 1), 2.2) * 260000 + i * 7);
function agoFor(min) {
  if (min < 60) return `há ${min} min`;
  if (min < 1440) return `há ${Math.floor(min / 60)} h`;
  if (min < 43200) return `há ${Math.floor(min / 1440)} d`;
  const m = Math.floor(min / 43200);
  return m === 1 ? 'há 1 mês' : `há ${m} meses`;
}

const LIVE_BY_ID = new Map(LIVE_PRODUCTS.map((pr) => [pr.id, pr]));
const liveOf = (st) => st.products.map((id) => LIVE_BY_ID.get(id)).filter(Boolean);
// Só quem TEM ao menos um produto publicado pode comentar/perguntar/abrir ticket sobre ele.
const WITH_LIVE = BASE.filter((st) => liveOf(st).length);
function makeItems(seed, n, extra, allowNever = false) {
  const r = rng(seed);
  const rp = rng(seed + 7);
  let prevMin = 0;
  const lastIds = []; // alunos dos 10 itens anteriores
  return Array.from({ length: n }, (_, i) => {
    r(); r(); r(); // posições do antigo sorteio de pessoa (mantém textos/estados idênticos)
    let min = Math.max(minutesFor(i, n), prevMin + 1);
    // 1º o aluno (já existia e acessou depois do item; ticket pode vir de quem nunca acessou), 2º o produto ENTRE OS DELE.
    // Tudo em offsets estáveis (min = minutos antes de agora) → o autor de cada item não depende do relógio.
    const st = personFrom(rp, WITH_LIVE, min, { allowNever, avoid: new Set(lastIds) });
    lastIds.push(st.id); if (lastIds.length > 10) lastIds.shift();
    // Ninguém acessou depois deste instante (itens de poucos minutos atrás) → o item passa a ser de logo antes do último acesso do aluno.
    if (st.mins != null && st.mins > min) min = st.mins + 1;
    prevMin = min;
    const d = new Date(NOW - min * 60000);
    const p = asPerson(st);
    const mine = liveOf(st);
    const prod = mine[Math.floor(r() * mine.length)];
    const mi = Math.floor(r() * prod.modules.length);
    const mod = prod.modules[mi];
    const lesson = pick(r, mod.lessons);
    return { id: String(seed % 1000 * 100 + 5000 + i), ...p, product: prod.name, productId: prod.id, module: `Módulo ${mi + 1} · ${mod.name}`, lesson: lesson.name.replace(/^\d+\.\s*/, ''), ago: agoFor(min),
      openedAt: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
      msgDate: `${d.getDate()} ${MON[d.getMonth()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`, at: d, off: min, replies: [], ...extra(r, i, min) };
  });
}
const STATE_N = (arr, s) => arr.filter((x) => x.state === s).length;
// Perfil do aluno (catálogo) → "Comentários N" = itens da fila de Comentários com ?user=<id> (todos os estados).
// Registrado logo abaixo de COMMENTS (função lida só na renderização).
// Pendentes = números canônicos do painel (CANON); os demais estados são amostra. Listas paginam de 15 em 15.
const NC = CANON.comments, NQ = CANON.questions, NT = CANON.tickets;
const COMMENTS = makeItems(29101, NC + 12, (r, i) => ({ text: pick(r, COMMENT_TXT), state: i < NC ? 'pending' : i < NC + 8 ? 'approved' : 'hidden', pinned: false }));
// Leitura para a "Atividade recente" do dashboard: os comentários mais recentes da fila real (somente leitura).
export const latestComments = (n) => COMMENTS.slice(0, n);
setStudentCommentsSource((id) => COMMENTS.filter((c) => c.studentId === Number(id)).length);
const QUESTIONS = makeItems(16402, NQ + 18, (r, i) => ({ text: pick(r, QUESTION_TXT), state: i < NQ ? 'pending' : i < NQ + 12 ? 'public' : 'private' }));
const TICKETS = makeItems(8903, NT + 23, (r, i, min) => {
  const [subject, msg] = pick(r, TICKET_PAIRS);
  return { subject, text: msg, state: i < NT ? 'open' : i < NT + 12 ? 'answered' : 'closed', attach: /anexo|print/.test(msg) || r() < 0.25 ? `captura-${Math.floor(r() * 900 + 100)}.png` : null,
    lastReply: i < NT ? '—' : agoFor(Math.max(2, Math.round(min * 0.6))) };
}, true);
let questionsEnabled = false;

/* ---------- Inbox master-detail compartilhado ---------- */
function inbox(container, cfg) {
  const PAGE = 15;
  // ?user=<id> (link "Comentários N" do perfil): só os itens daquele aluno, em TODOS os estados (status null = todos).
  const userSt = cfg.user || null; // aluno da base (id inválido/inexistente já chega como null → fila normal)
  const userId = userSt ? userSt.id : null;
  const state = { status: userId != null ? null : cfg.defaultStatus, product: [], q: '', selected: null, shown: PAGE, details: true, searchOpen: false };
  const root = el('div', { className: 'ops-inbox' + (cfg.noDetail ? ' no-detail' : '') });
  const listCol = el('div', { className: 'ops-ib-list' });
  const detailCol = el('div', { className: 'ops-ib-detail' });
  const listBody = el('div', { className: 'ops-ib-rows', role: 'listbox', 'aria-label': cfg.title });
  const searchInput = el('input', { type: 'search', placeholder: cfg.searchPh, 'aria-label': cfg.searchPh, oninput: (e) => { state.q = e.target.value; state.shown = PAGE; drawList(); } });
  const searchWrap = el('div', { className: 'ops-ib-search', hidden: true }, ico('search', 15), searchInput,
    el('button', { type: 'button', className: 'ops-iconbtn', 'aria-label': 'Fechar busca', onclick: () => { state.searchOpen = false; state.q = ''; searchInput.value = ''; searchWrap.hidden = true; drawList(); } }, ico('x', 14)));
  const chips = el('div', { className: 'ops-filters tight' },
    el('button', { type: 'button', className: 'ops-iconbtn bordered', 'aria-label': cfg.searchPh, onclick: () => { state.searchOpen = !state.searchOpen; searchWrap.hidden = !state.searchOpen; if (state.searchOpen) searchInput.focus(); } }, ico('search', 15)),
    filterChip({ label: 'Estado', multi: false, options: cfg.statuses.map(([k, l]) => [k, l, STATE_N(cfg.items, k)]), get: () => state.status, set: (v) => { state.status = v ?? (userId != null ? null : cfg.defaultStatus); state.shown = PAGE; state.selected = null; drawList(); drawDetail(); } }),
    userId != null ? el('a', { href: location.hash.split('?')[0], className: 'ops-btn sm', title: 'Remover filtro de aluno' }, 'Aluno: ' + userSt.name, ico('x', 12)) : null,
    cfg.productFilter ? filterChip({ label: 'Produto', options: [...new Set(cfg.items.map((it) => it.product))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map((p) => [p, p, cfg.items.filter((it) => it.product === p).length]), get: () => state.product, set: (v) => { state.product = v; state.shown = PAGE; drawList(); } }) : null);
  const tip = cfg.tip ? el('div', { className: 'ops-tip' }, ico('info', 15), el('div', {}, el('strong', {}, cfg.tip[0]), ' ', cfg.tip[1]),
    el('button', { type: 'button', className: 'ops-iconbtn', title: 'Descartar dica', 'aria-label': 'Descartar dica', onclick: () => tip.remove() }, ico('x', 13))) : null;
  listCol.append(...[chips, searchWrap, tip, listBody].filter(Boolean));

  function rows() {
    const q = norm(state.q.trim());
    return cfg.items.filter((it) => (state.status == null || it.state === state.status) && (userId == null || it.studentId === userId) && (!state.product.length || state.product.includes(it.product))
      && (!q || norm(`${it.name} ${it.email} ${it.text} ${it.subject || ''}`).includes(q)));
  }
  function drawList() {
    const all = rows();
    const view = all.slice(0, state.shown);
    listBody.replaceChildren(...(view.length ? view.map(rowEl) : [emptyState(cfg.emptyTitle, cfg.emptyText)]), ...(all.length ? [listPager(all)] : []));
    const lbl = (cfg.statuses.find((s) => s[0] === state.status)?.[1] || '').toLowerCase();
    countEl.textContent = state.status == null ? `${nf.format(all.length)} ${all.length === 1 ? cfg.unit.replace(/s$/, '') : cfg.unit}`
      : nf.format(all.length) + ' ' + (all.length !== 1 && !/\s|s$/.test(lbl) ? lbl + 's' : lbl);
  }
  function rowEl(it) {
    const r = el('div', { className: 'ops-ib-row' + (state.selected === it ? ' sel' : ''), role: 'option', tabindex: '0', 'aria-selected': String(state.selected === it),
      onclick: () => select(it), onkeydown: (e) => { if (e.key === 'Enter') select(it); } },
      el('span', { className: 'ops-av' }, initials(it.name)),
      el('div', { className: 'ops-ib-main' },
        el('div', { className: 'ops-ib-top' }, el('span', { className: 'ops-strong' }, shortName(it.name)), it.pinned ? ico('pin', 12) : null, el('span', { className: 'ops-sub' }, it.ago)),
        it.subject ? el('div', { className: 'ops-ib-subj' }, it.subject) : null,
        el('div', { className: 'ops-ib-prev' }, it.text)));
    if (cfg.quick) r.append(el('div', { className: 'ops-quick', onclick: (e) => e.stopPropagation() }, cfg.quick(it, refresh)));
    return r;
  }
  // Paginação padrão; "Carregar mais" acrescenta só os itens novos (antes do pager) e foca o novo botão.
  // "Voltar ao topo" também rola a lista interna do inbox.
  function listPager(all) {
    const pg = pager({ shown: Math.min(state.shown, all.length), total: all.length, unit: cfg.unit, onMore: () => {
      const fresh = all.slice(state.shown, state.shown + PAGE).map(rowEl);
      state.shown += PAGE;
      const next = listPager(all);
      pg.replaceWith(next);
      next.before(...fresh);
      (next.querySelector('.ui-pager-more') || fresh[0])?.focus();
    } });
    pg.querySelector('.ui-pager-top')?.addEventListener('click', () => listBody.scrollTo({ top: 0, behavior: 'smooth' }));
    pg.classList.add('ops-ib-pager');
    return pg;
  }
  const wide = () => window.matchMedia('(min-width: 821px)').matches;
  function select(it) { state.selected = it; state.selIdx = rows().indexOf(it); root.classList.add('has-sel'); drawList(); drawDetail(); }
  // Após moderar/fechar, o item sai da fila atual: no desktop segue para o próximo da lista.
  function refresh() {
    const it = state.selected;
    if (it && ((state.status != null && it.state !== state.status) || !cfg.items.includes(it))) {
      const r = rows();
      state.selected = wide() && r.length ? r[Math.min(state.selIdx || 0, r.length - 1)] : null;
    }
    if (!state.selected) root.classList.remove('has-sel');
    drawList(); drawDetail();
  }
  function drawDetail() {
    const it = state.selected;
    if (!it) { detailCol.replaceChildren(el('div', { className: 'ops-ib-none' }, ico('message', 30), el('strong', {}, cfg.noneTitle), el('p', {}, 'Selecione um item da lista para ver a conversa.'))); return; }
    const back = el('button', { type: 'button', className: 'ops-link ops-back', onclick: () => { state.selected = null; root.classList.remove('has-sel'); drawList(); drawDetail(); } }, ico('chevLeft', 14), 'Voltar para a lista');
    const toggle = el('button', { type: 'button', className: 'ops-iconbtn bordered', 'aria-label': 'Alternar detalhes', 'aria-pressed': String(state.details), onclick: () => { state.details = !state.details; drawDetail(); } }, ico('sidebar', 16));
    const { header, banner, thread, composer, details } = cfg.detail(it, refresh);
    detailCol.replaceChildren(el('div', { className: 'ops-conv' + (state.details ? '' : ' nodet') },
      el('div', { className: 'ops-conv-main' },
        el('div', { className: 'ops-conv-h' }, back, el('div', { className: 'ops-conv-ht' }, header), toggle),
        banner || null,
        el('div', { className: 'ops-conv-thread' }, thread),
        composer),
      state.details ? el('aside', { className: 'ops-det', 'aria-label': 'Detalhes' }, el('div', { className: 'ops-det-h' }, 'Detalhes'), details) : null));
  }
  const countEl = el('span', { className: 'count' });
  container.append(el('div', { className: 'ops-page' },
    pageHead(cfg.title, cfg.sub, countEl),
    root));
  root.append(listCol, detailCol);
  // Em telas largas já abre o primeiro item (layout inbox); no celular mostra só a lista.
  if (wide()) { state.selected = rows()[0] || null; state.selIdx = 0; }
  drawList();
  drawDetail();
}

// Compositor de resposta (anexo opcional). onSend(texto, arquivo).
function composer({ placeholder = 'Escreva uma resposta…', attach = false, disabled = false, onSend }) {
  const ta = el('textarea', { rows: '3', placeholder, 'aria-label': placeholder, disabled });
  let file = null;
  const fileLbl = el('span', { className: 'ops-sub' });
  const fileIn = el('input', { type: 'file', hidden: true, onchange: (e) => { file = e.target.files[0] || null; fileLbl.textContent = file ? '📎 ' + file.name : ''; } });
  const send = el('button', { type: 'submit', className: 'primary', disabled }, ico('send', 14), 'Responder');
  return el('form', { className: 'ops-composer', onsubmit: (e) => { e.preventDefault(); const t = ta.value.trim(); if (!t && !file) { ta.focus(); return; } onSend(t, file && file.name); ta.value = ''; file = null; fileLbl.textContent = ''; } },
    ta, el('div', { className: 'ops-composer-f' },
      attach ? el('label', { className: 'ops-btn sm ops-attach' }, ico('paperclip', 14), 'Anexar arquivo', fileIn) : el('span', { className: 'ops-sub' }, 'Ctrl + Enter envia'),
      fileLbl, send));
}
const bubble = (who, text, when, mine = false, attach = null) => el('div', { className: 'ops-msg' + (mine ? ' mine' : '') },
  el('span', { className: 'ops-av sm' }, initials(who)),
  el('div', { className: 'ops-msg-b' }, el('div', { className: 'ops-msg-meta' }, el('strong', {}, who), el('span', {}, when)), el('div', { className: 'ops-msg-t' }, text),
    attach ? el('button', { type: 'button', className: 'ops-attach-card', title: 'Ver imagem em tamanho maior', onclick: () => demo('pré-visualização do anexo ' + attach) }, el('span', { className: 'ops-thumb' }, ico('image', 22)), el('span', {}, attach)) : null));
const detSec = (title, ...rows) => el('div', { className: 'ops-det-sec' }, el('div', { className: 'ops-det-t' }, title), ...rows);
const kv = (k, v) => el('div', { className: 'ops-kv' }, el('span', {}, k), el('span', {}, v));
// Perfil do aluno: busca por e-mail (sem colisão com ?aluno=<id>, reservado ao perfil do catálogo).
const profileHref = (it) => '#/students?aluno=' + it.studentId; // abre direto o perfil do aluno (pessoa vem da base)
const studentCard = (it) => el('div', { className: 'ops-det-st' }, el('span', { className: 'ops-av' }, initials(it.name)), el('div', {}, el('div', { className: 'ops-strong' }, it.name), el('div', { className: 'ops-sub' }, it.email)));
const ctrlEnter = (form) => { form.querySelector('textarea')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit(); }); return form; };

/* =====================================================================
   Tela: Comentários (#/support/comments)
   ===================================================================== */
const C_STATES = [['pending', 'Esperando aprovação'], ['approved', 'Aprovado'], ['hidden', 'Oculto']];
const C_PILL = { pending: ['warn', 'Pendente'], approved: ['ok', 'Aprovado'], hidden: ['muted', 'Oculto'] };
function moderate(it, to, refresh) {
  if (to === 'delete') {
    if (!confirm(`Excluir o comentário de ${it.name}? (modo demonstração: remove só nesta sessão)`)) return;
    COMMENTS.splice(COMMENTS.indexOf(it), 1);
    demo('comentário excluído só nesta sessão');
  } else { it.state = to; demo(to === 'approved' ? 'comentário aprovado só nesta sessão' : 'comentário ocultado só nesta sessão'); }
  refresh();
}
export function renderComments(container) {
  const user = new URLSearchParams(location.hash.split('?')[1] || '').get('user');
  inbox(container, {
    user: studentFromParam(user),
    title: 'Comentários', unit: 'comentários', sub: 'Modere os comentários deixados pelos alunos nas aulas', items: COMMENTS, statuses: C_STATES, defaultStatus: 'pending', productFilter: true,
    searchPh: 'Buscar comentário', emptyTitle: 'Nenhum comentário', emptyText: 'Nada por aqui com estes filtros.', noneTitle: 'Nenhum comentário selecionado',
    tip: ['Passe o mouse na linha para moderar:', 'Aprovar · Ocultar · Excluir (pede confirmação).'],
    quick: (it, refresh) => [
      el('button', { type: 'button', className: 'ops-q del', title: 'Excluir', 'aria-label': 'Excluir comentário', onclick: () => moderate(it, 'delete', refresh) }, ico('trash', 14)),
      it.state !== 'hidden' ? el('button', { type: 'button', className: 'ops-q', title: 'Ocultar', 'aria-label': 'Ocultar comentário', onclick: () => moderate(it, 'hidden', refresh) }, ico('eyeOff', 14)) : null,
      it.state !== 'approved' ? el('button', { type: 'button', className: 'ops-q ok', title: 'Aprovar', 'aria-label': 'Aprovar comentário', onclick: () => moderate(it, 'approved', refresh) }, ico('check', 14)) : null],
    detail: (it, refresh) => {
      const actBtn = el('button', { type: 'button', className: 'ops-btn sm' }, 'Ações', ico('chevDown', 13));
      const header = [el('div', { className: 'ops-ctx' }, `${it.lesson} · ${it.product}`), menuButton(actBtn, [
        { label: 'Aprovar comentário', icon: 'check', run: () => moderate(it, 'approved', refresh) },
        { label: 'Ocultar comentário', icon: 'eyeOff', run: () => moderate(it, 'hidden', refresh) },
        { label: 'Ver perfil', icon: 'info', run: () => { location.hash = profileHref(it); } },
        { label: 'Ver comentários do aluno', icon: 'message', run: () => demo('filtro por aluno') }, '-',
        { label: 'Excluir', icon: 'trash', danger: true, run: () => moderate(it, 'delete', refresh) }])];
      const thread = el('div', {},
        el('div', { className: 'ops-focus' }, bubble(it.name, it.text, it.ago), el('div', { className: 'ops-focus-m' }, pill(...C_PILL[it.state]), el('span', { className: 'ops-sub' }, 'Em foco'))),
        it.replies.map((rp) => bubble('Equipe Golden Life', rp.text, rp.when, true)),
        el('div', { className: 'ops-sub ops-center' }, `Respondendo na conversa de ${shortName(it.name)}`));
      const comp = ctrlEnter(composer({ onSend: (t) => { it.replies.push({ text: t, when: 'agora' }); demo('resposta adicionada só nesta sessão'); refresh(); } }));
      const details = [
        detSec('Aluno', studentCard(it), el('a', { href: profileHref(it), className: 'ops-link' }, 'Ver perfil')),
        detSec('Comentário', kv('Estado', pill(...C_PILL[it.state])), kv('Aberto em', it.openedAt), kv('Produto', it.product), kv('Módulo', it.module), kv('Aula', el('a', { href: '#/support/comments', className: 'ops-link', onclick: (e) => { e.preventDefault(); demo('abrir aula como aluno'); } }, it.lesson))),
        detSec('Ações',
          el('button', { type: 'button', className: 'ops-btn sm block', onclick: () => { location.hash = profileHref(it); } }, 'Ver perfil do aluno'),
          el('button', { type: 'button', className: 'ops-btn sm block', onclick: () => { it.pinned = !it.pinned; demo(it.pinned ? 'comentário fixado só nesta sessão' : 'comentário desafixado'); refresh(); } }, ico('pin', 14), it.pinned ? 'Desafixar' : 'Fixar'),
          it.state !== 'approved' ? el('button', { type: 'button', className: 'ops-btn sm block ok', onclick: () => moderate(it, 'approved', refresh) }, ico('check', 14), 'Aprovar comentário') : null,
          it.state !== 'hidden' ? el('button', { type: 'button', className: 'ops-btn sm block', onclick: () => moderate(it, 'hidden', refresh) }, ico('eyeOff', 14), 'Ocultar comentário') : null,
          el('button', { type: 'button', className: 'ops-btn sm block danger', onclick: () => moderate(it, 'delete', refresh) }, ico('trash', 14), 'Excluir'),
          el('p', { className: 'ops-sub' }, 'Responder não aprova nem oculta o comentário.'))];
      return { header, thread, composer: comp, details };
    },
  });
}

/* =====================================================================
   Tela: Perguntas (#/support/questions)
   ===================================================================== */
const Q_STATES = [['pending', 'Pendente'], ['public', 'Pública'], ['private', 'Privada']];
const Q_PILL = { pending: ['warn', 'Pendente'], public: ['ok', 'Pública'], private: ['info', 'Privada'] };
export function renderQuestions(container) {
  inbox(container, {
    title: 'Perguntas', unit: 'perguntas', sub: 'Dúvidas enviadas pelos alunos dentro das aulas', items: QUESTIONS, statuses: Q_STATES, defaultStatus: 'pending', productFilter: true,
    searchPh: 'Buscar pergunta', emptyTitle: 'Nenhuma pergunta', emptyText: 'Nada por aqui com estes filtros.', noneTitle: 'Nenhuma pergunta selecionada',
    detail: (it, refresh) => {
      const setState = (s) => { it.state = s; demo(`pergunta marcada como ${s === 'public' ? 'pública' : 'privada'} só nesta sessão`); refresh(); };
      const header = [el('div', { className: 'ops-ctx' }, `${it.lesson} · ${it.product}`)];
      const banner = questionsEnabled ? null : el('div', { className: 'ops-qbanner', role: 'status' },
        el('span', { className: 'ops-qbanner-i' }, ico('lock', 16)),
        el('div', { className: 'ops-qbanner-t' }, el('strong', {}, 'Perguntas desativadas'), el('span', {}, 'Ative-as nas configurações para começar a responder.')),
        el('div', { className: 'ops-qbanner-act' },
          el('a', { href: '#/settings/resources', className: 'ops-btn sm' }, 'Abrir Recursos'),
          el('button', { type: 'button', className: 'primary ops-psm', onclick: () => { questionsEnabled = true; demo('perguntas ativadas só nesta sessão'); refresh(); } }, 'Ativar perguntas')));
      const thread = el('div', {}, bubble(it.name, it.text, it.ago), it.replies.map((rp) => bubble('Equipe Golden Life', rp.text, rp.when, true)));
      const comp = ctrlEnter(composer({ disabled: !questionsEnabled, placeholder: questionsEnabled ? 'Escreva uma resposta…' : 'Perguntas desativadas', onSend: (t) => { it.replies.push({ text: t, when: 'agora' }); if (it.state === 'pending') it.state = 'public'; demo('resposta publicada só nesta sessão'); refresh(); } }));
      const details = [
        detSec('Aluno', studentCard(it), el('a', { href: profileHref(it), className: 'ops-link' }, 'Ver perfil')),
        detSec('Pergunta', kv('Estado', pill(...Q_PILL[it.state])), kv('Enviada em', it.openedAt), kv('Produto', it.product), kv('Módulo', it.module), kv('Aula', it.lesson)),
        detSec('Ações',
          it.state !== 'public' ? el('button', { type: 'button', className: 'ops-btn sm block', onclick: () => setState('public') }, 'Tornar pública') : null,
          it.state !== 'private' ? el('button', { type: 'button', className: 'ops-btn sm block', onclick: () => setState('private') }, ico('lock', 14), 'Tornar privada') : null)];
      return { header, banner, thread, composer: comp, details };
    },
  });
}

/* =====================================================================
   Tela: Suporte — tickets (#/support/tickets)
   ===================================================================== */
const T_STATES = [['open', 'Abertos'], ['answered', 'Respondidos'], ['closed', 'Fechados']];
const T_PILL = { open: ['warn', 'Aberto'], answered: ['info', 'Respondido'], closed: ['muted', 'Fechado'] };
export function renderTickets(container) {
  inbox(container, {
    title: 'Tickets', unit: 'tickets', sub: 'Chamados de suporte abertos pelos alunos', items: TICKETS, statuses: T_STATES, defaultStatus: 'open', productFilter: false,
    searchPh: 'Buscar ticket', emptyTitle: 'Nenhum ticket', emptyText: 'Nenhum ticket com este estado.', noneTitle: 'Nenhum ticket selecionado',
    detail: (it, refresh) => {
      const header = [el('div', { className: 'ops-ticket-h' }, el('span', { className: 'ops-sub' }, '#' + it.id), el('strong', {}, it.subject), pill(...T_PILL[it.state]))];
      const thread = el('div', {}, bubble(it.name, it.text, it.msgDate, false, it.attach), it.replies.map((rp) => bubble('Equipe Golden Life', rp.text, rp.when, true, rp.file)));
      const comp = it.state === 'closed'
        ? el('div', { className: 'ops-closed' }, 'Este ticket foi finalizado. ', el('button', { type: 'button', className: 'ops-link', onclick: () => { it.state = 'open'; demo('ticket reaberto só nesta sessão'); refresh(); } }, 'Reabrir'))
        : ctrlEnter(composer({ attach: true, onSend: (t, f) => { it.replies.push({ text: t || '(anexo)', when: 'agora', file: f }); it.state = 'answered'; it.lastReply = 'agora'; demo('resposta enviada só nesta sessão'); refresh(); } }));
      const details = [
        detSec('Aluno', studentCard(it)),
        detSec('Ticket', kv('ID', '#' + it.id), kv('Estado', pill(...T_PILL[it.state])), kv('Produto', it.product), kv('Aberto em', it.openedAt), kv('Última resposta', it.lastReply)),
        detSec('Ações',
          el('button', { type: 'button', className: 'ops-btn sm block', onclick: () => { location.hash = profileHref(it); } }, 'Ver perfil do aluno'),
          it.state !== 'closed' ? el('button', { type: 'button', className: 'ops-btn sm block danger', onclick: () => { it.state = 'closed'; demo('ticket finalizado só nesta sessão'); refresh(); } }, ico('check', 14), 'Finalizar ticket') : null)];
      return { header, thread, composer: comp, details };
    },
  });
}

/* =====================================================================
   Tela: FAQ (#/support/faq)
   ===================================================================== */
const FAQ = [
  { cat: 'Acesso', q: 'Como acesso os cursos depois da compra?', a: 'Você recebe um e-mail com o link de acesso em até 10 minutos após a aprovação do pagamento. Use o mesmo e-mail da compra para entrar.' },
  { cat: 'Acesso', q: 'Esqueci minha senha. O que faço?', a: 'Na tela de login, clique em “Esqueci minha senha” e siga as instruções enviadas para o seu e-mail.' },
  { cat: 'Certificados', q: 'Quando recebo meu certificado?', a: 'O certificado é liberado automaticamente quando você conclui 100% das aulas do curso e é aprovado no exame final, quando houver.' },
  { cat: 'Certificados', q: 'O certificado vale como horas complementares?', a: 'O certificado informa a carga horária do curso. A aceitação como horas complementares depende da sua instituição.' },
  { cat: 'Pagamentos', q: 'Posso trocar do plano mensal para o anual?', a: 'Sim. Abra um ticket de suporte e nossa equipe faz a migração aproveitando o valor já pago no mês corrente.' },
  { cat: 'Pagamentos', q: 'Como solicito reembolso?', a: 'Dentro do prazo de garantia, peça o reembolso diretamente na plataforma onde fez a compra (Hotmart, Stripe ou Whop).' },
  { cat: 'Conteúdo', q: 'As aulas são atualizadas quando sai uma nova versão da IA?', a: 'Sim. Atualizamos os módulos sempre que há mudanças relevantes nas ferramentas e avisamos em Novidades.' },
  { cat: 'Conteúdo', q: 'Consigo assistir pelo celular?', a: 'Sim, a área do aluno funciona no navegador do celular e você pode continuar de onde parou em qualquer dispositivo.' },
];
export function renderFaq(container) {
  const state = { q: '', cat: null };
  const listEl = el('div', { className: 'ops-faq' });
  const input = el('input', { type: 'search', placeholder: 'Buscar perguntas', 'aria-label': 'Buscar perguntas frequentes', oninput: (e) => { state.q = e.target.value; draw(); } });
  const cats = () => [...new Set(FAQ.map((f) => f.cat))];
  const catChips = el('div', { className: 'ops-cats' });
  function paintCats() {
    catChips.replaceChildren(...[[null, 'Todas', FAQ.length], ...cats().map((c) => [c, c, FAQ.filter((f) => f.cat === c).length])].map(([k, l, n]) =>
      el('button', { type: 'button', className: 'ops-cat' + (state.cat === k ? ' active' : ''), 'aria-pressed': String(state.cat === k), onclick: () => { state.cat = k; paintCats(); draw(); } }, l, el('span', {}, n))));
  }
  function edit(item) {
    const isNew = !item;
    const qIn = el('input', { type: 'text', value: item?.q || '', required: true, placeholder: 'Ex.: Como emito meu certificado?' });
    const cIn = el('input', { type: 'text', value: item?.cat || 'Geral', list: 'ops-faq-cats' });
    const aIn = el('textarea', { rows: '5', required: true, placeholder: 'Resposta exibida para os alunos' }, item?.a || '');
    const form = el('form', { className: 'ops-form', id: 'ops-faq-form' },
      el('label', { className: 'ops-lbl' }, 'Pergunta *', qIn),
      el('label', { className: 'ops-lbl' }, 'Categoria', cIn, el('datalist', { id: 'ops-faq-cats' }, cats().map((c) => el('option', { value: c })))),
      el('label', { className: 'ops-lbl' }, 'Resposta *', aIn));
    const m = openModal({ title: isNew ? 'Nova pergunta' : 'Editar pergunta', body: form,
      footer: (close) => [el('button', { type: 'button', className: 'ops-btn', onclick: close }, 'Cancelar'), el('button', { type: 'submit', form: 'ops-faq-form', className: 'primary' }, ico('check', 15), 'Salvar')] });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const rec = { q: qIn.value.trim(), a: aIn.value.trim(), cat: cIn.value.trim() || 'Geral' };
      if (!rec.q || !rec.a) return;
      if (isNew) FAQ.unshift(rec); else Object.assign(item, rec);
      demo(isNew ? 'pergunta criada só nesta sessão' : 'pergunta atualizada só nesta sessão');
      m.close(); paintCats(); draw();
    });
    setTimeout(() => qIn.focus(), 0);
  }
  function draw() {
    const q = norm(state.q.trim());
    const rows = FAQ.filter((f) => (!state.cat || f.cat === state.cat) && (!q || norm(f.q + ' ' + f.a).includes(q)));
    if (!FAQ.length) { listEl.replaceChildren(emptyState('Nenhuma pergunta', 'Crie perguntas frequentes para ajudar os alunos.', el('button', { type: 'button', className: 'primary', onclick: () => edit() }, ico('plus', 15), 'Nova pergunta'))); return; }
    listEl.replaceChildren(...(rows.length ? rows.map((f) => {
      const i = FAQ.indexOf(f);
      return el('details', { className: 'ops-faq-item' },
        el('summary', {}, el('span', { className: 'ops-grip', title: 'Reordenar' }, ico('grip', 14)), el('span', { className: 'ops-faq-q' }, f.q), el('span', { className: 'ops-faq-cat' }, f.cat), ico('chevDown', 16)),
        el('div', { className: 'ops-faq-a' }, el('p', {}, f.a), el('div', { className: 'ops-faq-act' },
          el('button', { type: 'button', className: 'ops-btn sm', onclick: () => edit(f) }, ico('edit', 13), 'Editar'),
          el('button', { type: 'button', className: 'ops-btn sm', disabled: i === 0, onclick: () => { FAQ.splice(i - 1, 0, FAQ.splice(i, 1)[0]); draw(); } }, ico('up', 13), 'Subir'),
          el('button', { type: 'button', className: 'ops-btn sm danger', onclick: () => { if (confirm('Excluir esta pergunta? (só nesta sessão)')) { FAQ.splice(i, 1); demo('pergunta excluída só nesta sessão'); paintCats(); draw(); } } }, ico('trash', 13), 'Excluir'))));
    }) : [emptyState('Nenhum resultado', 'Nenhuma pergunta corresponde à busca.')]));
  }
  container.append(el('div', { className: 'ops-page' },
    pageHead('FAQ', 'Gerencie as perguntas frequentes exibidas para os alunos', el('button', { type: 'button', className: 'primary', onclick: () => edit() }, ico('plus', 15), 'Nova pergunta')),
    el('div', { className: 'ops-toolbar' }, el('div', { className: 'ops-search solo' }, ico('search', 16), input)),
    catChips, listEl));
  paintCats();
  draw();
}
