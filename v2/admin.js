import { mountContent, contentCanLeave } from './admin-content.js';
import { renderDashboard } from './admin-dashboard.js';
// Namespace import: os renderers são resolvidos pelo nome do CONTRATO de rotas em runtime,
// então um renderer ainda ausente vira um aviso na tela em vez de quebrar o painel inteiro.
import * as sections from './admin-sections.js';
import { CANON } from './admin-data.js';
// Índice de conteúdo (produtos/módulos/aulas) da paleta ⌘K — namespace para tolerar a ausência do export.
import * as catalog from './admin-scr-catalog.js';

const root = document.documentElement;
const view = document.querySelector('#admin-view');
const nav = document.querySelector('#admin-nav');
const topnav = document.querySelector('#sh-topnav');
const crumbs = document.querySelector('#sh-crumbs');
const notice = document.querySelector('#notice');

/* ---------------- Ícones (traço, 24×24) ---------------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  content: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M17.5 3v7M14 6.5h7"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
  dollar: '<path d="M12 2v20"/><path d="M17 5.5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  headset: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2.5" y="13" width="4.5" height="7" rx="1.5"/><rect x="17" y="13" width="4.5" height="7" rx="1.5"/><path d="M19 20a3 3 0 0 1-3 2h-3"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  drip: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/><circle cx="12" cy="15" r="3"/><path d="M12 13.6V15l.9.9"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H17a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8.5"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5"/>',
  news: '<path d="M4 4h13v15a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v11a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  file: '<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5z"/><path d="M14 2.5v6h6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  play: '<circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  question: '<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  lifebuoy: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M9.2 14.8l-4.3 4.3"/>',
  book: '<path d="M4 19.5V5a2.5 2.5 0 0 1 2.5-2.5H20v17H6.5A2.5 2.5 0 0 0 4 22"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  graduation: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 2a10 10 0 0 0 0 20 1.7 1.7 0 0 0 1.7-1.7c0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.7 1.7 0 0 1 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-5-4.5-9-10-9z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  puzzle: '<path d="M19.4 14.6a2.4 2.4 0 1 0 0-4.6H18V6a2 2 0 0 0-2-2h-4V2.6a2.4 2.4 0 1 0-4.6 0V4H4a2 2 0 0 0-2 2v4h1.4a2.4 2.4 0 1 1 0 4.6H2V18a2 2 0 0 0 2 2h4v-1.4a2.4 2.4 0 1 1 4.6 0V20H16a2 2 0 0 0 2-2v-3.4z"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15.5 9.5 13 12l2.5 2.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/>',
  'layout-top': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
  'layout-side': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  'user-circle': '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3"/><path d="M6.2 18.7a7 7 0 0 1 11.6 0"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  whatsapp: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 7.7 19.4z"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.6 4.6 0 0 1-2.3-2.3l.8-1-1-2z"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  enter: '<path d="M9 10 4 15l5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
};
const svg = (name) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
function paintIcons(scope = document) {
  for (const el of scope.querySelectorAll('.sh-ico[data-icon]:not([data-painted])')) {
    el.innerHTML = svg(el.dataset.icon);
    el.dataset.painted = '';
    el.setAttribute('aria-hidden', 'true');
  }
}

/* ---------------- Navegação (CONTRATO de rotas) ---------------- */
// [rota, rótulo, ícone, nome do renderer em admin-sections.js | função]
const GROUPS = [
  { key: 'home', label: 'Início', icon: 'home', items: [['dashboard', 'Início', 'home', renderDashboard]] },
  { key: 'content', label: 'Conteúdo', icon: 'content', items: [
    ['content/products', 'Produtos', 'content', 'renderProducts'],
    ['content/drip', 'Conteúdo por Drip', 'drip', 'renderDrip'],
    ['content/banners', 'Banners', 'image', 'renderBanners'],
  ] },
  { key: 'students', label: 'Alunos', icon: 'users', items: [
    ['students', 'Alunos', 'users', 'renderStudents'],
    ['students/tags', 'Etiquetas', 'tag', 'renderTags'],
    ['students/imports', 'Importações', 'upload', 'renderImports'],
  ] },
  { key: 'sales', label: 'Vendas', icon: 'dollar', items: [
    ['sales', 'Vendas', 'dollar', 'renderSales'],
    ['sales/deliveries', 'Entregas', 'package', 'renderDeliveries'],
  ] },
  { key: 'support', label: 'Atenção', icon: 'headset', badge: CANON.attention, items: [
    ['support/comments', 'Comentários', 'message', 'renderComments'],
    ['support/questions', 'Perguntas', 'question', 'renderQuestions'],
    ['support/tickets', 'Suporte', 'lifebuoy', 'renderTickets'],
    ['support/faq', 'FAQ', 'book', 'renderFaq'],
  ] },
  { key: 'reports', label: 'Relatórios', icon: 'chart', items: [
    ['reports/interaction', 'Interação', 'activity', 'renderReportsInteraction'],
    ['reports/learning', 'Aprendizagem', 'graduation', 'renderReportsLearning'],
    ['reports/operation', 'Operação', 'gauge', 'renderReportsOperation'],
    ['reports/exports', 'Exportações', 'download', 'renderReportsExports'],
  ] },
  { key: 'settings', label: 'Configurações', icon: 'settings', items: [
    ['settings/customization', 'Personalização', 'palette', 'renderSettingsCustomization'],
    ['settings/security', 'Acesso e Segurança', 'shield', 'renderSettingsSecurity'],
    ['settings/resources', 'Recursos', 'puzzle', 'renderSettingsResources'],
    ['settings/integrations', 'Integrações', 'plug', 'renderIntegrations'],
  ] },
];
// Rotas fora da sidebar (acessadas pelo Início, pelo dropdown do avatar ou pela paleta).
const HIDDEN = [
  ['news', 'Novidades', 'news', 'renderNews'],
  ['certificates', 'Certificados', 'award', 'renderCertificates'],
  ['account', 'Conta', 'user-circle', 'renderAccount'],
];
// Contadores de pendência nos subitens de Atenção (mesmos números canônicos do Início).
const BADGES = { 'support/comments': CANON.comments, 'support/questions': CANON.questions, 'support/tickets': CANON.tickets };
// Subtítulos da paleta ⌘K (seção "IR A").
const DESC = {
  dashboard: 'Visão geral da sua escola',
  'content/products': 'Vitrines e produtos',
  'content/drip': 'Liberação programada de conteúdo',
  'content/banners': 'Banners da área de membros',
  students: 'Gerencie os alunos',
  'students/tags': 'Organize alunos por etiquetas',
  'students/imports': 'Importe alunos por planilha',
  sales: 'Vendas e processamento',
  'sales/deliveries': 'Produtos entregues por oferta',
  'support/comments': 'Comentários para aprovar',
  'support/questions': 'Dúvidas dos alunos',
  'support/tickets': 'Tickets de suporte',
  'support/faq': 'Perguntas frequentes',
  'reports/interaction': 'Engajamento dos alunos',
  'reports/learning': 'Progresso e conclusão',
  'reports/operation': 'Vendas, e-mails e operação',
  'reports/exports': 'Arquivos exportados',
  'settings/customization': 'Marca, cores e domínio',
  'settings/security': 'Login, acessos e papéis',
  'settings/resources': 'Recursos da plataforma',
  'settings/integrations': 'Webhooks, API e plataformas',
  news: 'Comunicados e lançamentos',
  certificates: 'Certificados emitidos',
  account: 'Perfil, faturamento e plano',
};
const DEFAULT_ROUTE = 'dashboard';
const EDITOR_ROUTE = 'content/editor';
const ROUTES = new Map();
for (const group of GROUPS) for (const [key, label, icon, fn] of group.items) ROUTES.set(key, { key, label, icon, fn, group });
for (const [key, label, icon, fn] of HIDDEN) {
  const group = { key: 'hidden:' + key, label, icon, hidden: true, items: [[key, label, icon, fn]] };
  ROUTES.set(key, { key, label, icon, fn, group, hidden: true });
}
// Editor de trilha: rota oculta dentro de Conteúdo (o original não tem esse item na sidebar).
// A entrada é Produtos, que fica marcado como ativo; breadcrumb Conteúdo › Produtos › <trilha>.
const PRODUCTS_ROUTE = 'content/products';
ROUTES.set(EDITOR_ROUTE, { key: EDITOR_ROUTE, label: 'Editor de trilha', icon: 'route', fn: mountContent, group: GROUPS.find((g) => g.key === 'content'), navKey: PRODUCTS_ROUTE, inPalette: false });
// Atalhos ⌥+N → primeiro item do grupo (⌥+4 é reservado para "Acessar como aluno", como no original).
const SHORTCUTS = { content: 1, students: 2, sales: 3, support: 5, reports: 6, settings: 7 };
const STUDENT_SHORTCUT = 4;

function resolveHandler(fn) {
  if (typeof fn === 'function') return fn;
  const found = sections[fn];
  if (typeof found === 'function') return found;
  return (container) => {
    container.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty', textContent: 'Esta seção ainda está sendo preparada.' }));
  };
}

/* ---------------- Persistência ---------------- */
const KEYS = { theme: 'golden-life-theme', menu: 'golden-life-admin-menu', collapsed: 'golden-life-admin-collapsed', zoom: 'golden-life-admin-zoom' };
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
// Acordeão: só um grupo aberto por vez — o da rota ativa ao navegar, ou o último aberto pelo cabeçalho.
const openGroups = new Set();
try { localStorage.removeItem('golden-life-admin-nav-open'); } catch {} // persistência antiga (acumulativa)

/* ---------------- Sidebar ---------------- */
const el = (tag, cls, attrs = {}) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, attrs);
function navLink(route, cls) {
  const a = el('a', cls, { href: '#/' + route.key });
  a.dataset.route = route.key;
  a.title = route.label;
  const ico = el('span', 'sh-ico');
  ico.dataset.icon = route.icon;
  a.append(ico);
  a.append(el('span', 'sh-label', { textContent: route.label }));
  const count = BADGES[route.key];
  if (count) {
    a.classList.add('has-badge');
    a.append(el('span', 'sh-badge', { textContent: String(count), title: `${count} pendentes` }));
  }
  return a;
}
function buildSidebar() {
  for (const group of GROUPS) {
    const wrap = el('div', 'sh-group');
    wrap.dataset.group = group.key;
    if (group.items.length === 1) {
      const a = navLink(ROUTES.get(group.items[0][0]), 'sh-item');
      a.querySelector('.sh-label').textContent = group.label;
      a.title = group.label;
      a.querySelector('.sh-ico').dataset.icon = group.icon;
      wrap.append(a);
      nav.append(wrap);
      continue;
    }
    const subId = 'sh-sub-' + group.key;
    const head = el('button', 'sh-item sh-group-head', { type: 'button', title: group.label });
    head.setAttribute('aria-controls', subId);
    head.innerHTML = `<span class="sh-ico" data-icon="${group.icon}"></span><span class="sh-label"></span>`
      + (group.badge ? `<span class="sh-badge" aria-label="${group.badge} pendentes">${group.badge}</span>` : '')
      + '<span class="sh-ico sh-caret" data-icon="chevron-down"></span>';
    head.querySelector('.sh-label').textContent = group.label;
    head.addEventListener('click', () => {
      // No modo só-ícone, o ícone do grupo leva direto ao primeiro item.
      if (root.dataset.collapsed === 'true' && root.dataset.menu !== 'top') { location.hash = '#/' + group.items[0][0]; return; }
      // Acordeão: abrir um grupo pelo cabeçalho fecha os demais (um aberto por vez, como no original).
      if (openGroups.has(group.key)) setGroupOpen(group.key, false); else openOnly(group.key);
    });
    const sub = el('div', 'sh-sub', { id: subId });
    sub.setAttribute('role', 'group');
    sub.setAttribute('aria-label', group.label);
    const flyTitle = el('div', 'sh-fly-title', { textContent: group.label });
    sub.append(flyTitle);
    group.items.forEach(([key], i) => {
      const a = navLink(ROUTES.get(key), 'sh-subitem');
      if (i === 0 && SHORTCUTS[group.key]) a.append(el('kbd', 'sh-kbd', { textContent: `⌥+${SHORTCUTS[group.key]}` }));
      sub.append(a);
    });
    wrap.append(head, sub);
    nav.append(wrap);
    applyGroupState(group.key);
  }
}
function applyGroupState(key) {
  const wrap = nav.querySelector(`.sh-group[data-group="${key}"]`);
  if (!wrap) return;
  const open = openGroups.has(key);
  wrap.classList.toggle('open', open);
  wrap.querySelector('.sh-group-head')?.setAttribute('aria-expanded', String(open));
}
function setGroupOpen(key, open) {
  if (open) openGroups.add(key); else openGroups.delete(key);
  applyGroupState(key);
}
function openOnly(key) {
  openGroups.clear();
  if (key) openGroups.add(key);
  for (const g of GROUPS) applyGroupState(g.key);
}

/* ---------------- Menu no topo ---------------- */
function closeTopMenus(except) {
  for (const g of topnav.querySelectorAll('.sh-tgroup.open')) if (g !== except) {
    g.classList.remove('open');
    g.querySelector('.sh-titem')?.setAttribute('aria-expanded', 'false');
  }
}
function buildTopnav() {
  for (const group of GROUPS) {
    const wrap = el('div', 'sh-tgroup');
    wrap.dataset.group = group.key;
    if (group.items.length === 1) {
      const a = el('a', 'sh-titem', { href: '#/' + group.items[0][0], textContent: group.label });
      a.dataset.route = group.items[0][0];
      wrap.append(a);
      topnav.append(wrap);
      continue;
    }
    const btn = el('button', 'sh-titem', { type: 'button' });
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.append(el('span', '', { textContent: group.label }));
    if (group.badge) btn.append(el('span', 'sh-badge', { textContent: String(group.badge) }));
    btn.insertAdjacentHTML('beforeend', '<span class="sh-ico sh-caret" data-icon="chevron-down"></span>');
    const panel = el('div', 'sh-tpanel');
    for (const [key] of group.items) panel.append(navLink(ROUTES.get(key), 'sh-tlink'));
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !wrap.classList.contains('open');
      closeTopMenus(wrap);
      if (open) wrap.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      wrap.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    panel.addEventListener('click', () => closeTopMenus());
    wrap.append(btn, panel);
    topnav.append(wrap);
  }
}

/* ---------------- Ativo + breadcrumb ---------------- */
function markActive(route) {
  for (const a of document.querySelectorAll('#admin-nav a[data-route], #sh-topnav a[data-route]')) {
    const active = a.dataset.route === (route.navKey || route.key);
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  for (const g of document.querySelectorAll('#admin-nav .sh-group, #sh-topnav .sh-tgroup')) {
    g.classList.toggle('has-active', g.dataset.group === route.group.key);
  }
  // Acordeão: abre só o grupo ativo (rotas ocultas fecham todos).
  openOnly(!route.hidden && route.group.items.length > 1 ? route.group.key : null);
}
// Trilha aberta (Produtos ?trail= ou editor): Conteúdo › Produtos › <trilha>. O nome chega depois do
// carregamento pelo evento admin:crumb; até lá mostra o slug.
const trailParam = () => new URLSearchParams(location.hash.split('?')[1] || '').get('trail') || '';
let crumbTail = '';
function renderCrumbs(route) {
  const parts = [{ label: 'Painel de controle', href: route.key === DEFAULT_ROUTE ? null : '#/' + DEFAULT_ROUTE }];
  const trail = (route.key === PRODUCTS_ROUTE || route.key === EDITOR_ROUTE) ? trailParam() : '';
  if (trail) {
    const tail = crumbTail || trail;
    parts.push({ label: route.group.label, href: '#/' + PRODUCTS_ROUTE }, { label: 'Produtos', href: '#/' + PRODUCTS_ROUTE }, { label: tail, href: null });
    document.title = tail + ' · Produtos · Admin Golden Life Academy';
  } else if (route.key !== DEFAULT_ROUTE) {
    const g = route.group;
    if (g.label !== route.label) parts.push({ label: g.label, href: '#/' + g.items[0][0] });
    parts.push({ label: route.label, href: null });
  }
  const ol = el('ol');
  parts.forEach((p, i) => {
    const li = el('li');
    const last = i === parts.length - 1;
    if (p.href && !last) li.append(el('a', '', { href: p.href, textContent: p.label }));
    else {
      const span = el('span', '', { textContent: p.label });
      if (last) span.setAttribute('aria-current', 'page');
      li.append(span);
    }
    ol.append(li);
  });
  crumbs.replaceChildren(ol);
  if (!trail) document.title = (route.key === DEFAULT_ROUTE ? 'Painel de controle' : route.label) + ' · Admin Golden Life Academy';
}
document.addEventListener('admin:crumb', (e) => {
  const route = ROUTES.get(activeKey);
  if (!route || !trailParam()) return;
  crumbTail = String(e.detail?.label || '');
  renderCrumbs(route);
});

/* ---------------- Tema ---------------- */
function currentTheme() { return root.dataset.theme === 'dark' ? 'dark' : 'light'; }
function applyTheme(theme, persist) {
  if (theme === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme;
  if (persist) store.set(KEYS.theme, theme);
  const dark = theme === 'dark';
  document.querySelector('#sh-theme-label').textContent = dark ? 'Modo escuro' : 'Modo claro';
  const ico = document.querySelector('#sh-theme-ico');
  ico.dataset.icon = dark ? 'moon' : 'sun';
  ico.innerHTML = svg(ico.dataset.icon);
  for (const b of document.querySelectorAll('[data-theme-set]')) b.setAttribute('aria-checked', String(b.dataset.themeSet === theme));
}

/* ---------------- Modo do menu (lateral ↔ topo) ---------------- */
// Abaixo de 560px o menu no topo não cabe (só um grupo visível): cai para o modo lateral só-ícone,
// mantendo a preferência salva para quando a janela voltar a ser larga.
const narrowSide = window.matchMedia('(max-width: 900px)');
const narrowTop = window.matchMedia('(max-width: 560px)');
let menuPref = 'side';
function applyMenu(mode, persist) {
  menuPref = mode === 'top' ? 'top' : 'side';
  root.dataset.menu = menuPref === 'top' && !narrowTop.matches ? 'top' : 'side';
  if (persist) store.set(KEYS.menu, menuPref);
  document.querySelector('#sh-menu-label').textContent = menuPref === 'top' ? 'Menu no topo' : 'Menu lateral';
  for (const b of document.querySelectorAll('[data-menu-set]')) b.setAttribute('aria-checked', String(b.dataset.menuSet === menuPref));
  closeTopMenus();
  updateTopFade();
}
narrowTop.addEventListener('change', () => applyMenu(menuPref, false));
// Menu no topo com rolagem horizontal: esmaece a borda que tem mais itens escondidos.
function updateTopFade() {
  const scrollable = root.dataset.menu === 'top' && topnav.scrollWidth > topnav.clientWidth + 1;
  topnav.classList.toggle('fade-l', scrollable && topnav.scrollLeft > 2);
  topnav.classList.toggle('fade-r', scrollable && topnav.scrollLeft + topnav.clientWidth < topnav.scrollWidth - 2);
}
topnav.addEventListener('scroll', updateTopFade, { passive: true });
window.addEventListener('resize', updateTopFade, { passive: true });

/* ---------------- Colapso da sidebar ---------------- */
function applyCollapsed(collapsed, persist) {
  if (collapsed) root.dataset.collapsed = 'true'; else delete root.dataset.collapsed;
  if (persist) store.set(KEYS.collapsed, collapsed ? '1' : '0');
  const label = collapsed ? 'Expandir menu' : 'Contrair menu';
  const top = document.querySelector('#sh-collapse');
  top.setAttribute('aria-label', label); top.title = label;
  top.setAttribute('aria-pressed', String(collapsed));
  const foot = document.querySelector('#sh-collapse-foot');
  foot.querySelector('.sh-foot-label').textContent = label;
  foot.title = label;
  foot.setAttribute('aria-pressed', String(collapsed));
}
const toggleCollapsed = () => applyCollapsed(root.dataset.collapsed !== 'true', true);

/* ---------------- Zoom ---------------- */
const ZOOM_MIN = 70, ZOOM_MAX = 130, ZOOM_STEP = 10;
let zoom = 100;
function applyZoom(value, persist) {
  zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value / 5) * 5));
  root.style.zoom = zoom === 100 ? '' : String(zoom / 100);
  if (persist) store.set(KEYS.zoom, String(zoom));
  document.querySelector('#sh-zoom-val').textContent = zoom + '%';
  document.querySelector('#sh-zoom-out').disabled = zoom <= ZOOM_MIN;
  document.querySelector('#sh-zoom-in').disabled = zoom >= ZOOM_MAX;
}

/* ---------------- Dropdown do avatar ---------------- */
const avatarBtn = document.querySelector('#sh-avatar');
const menu = document.querySelector('#sh-menu');
function setMenuOpen(open) {
  menu.hidden = !open;
  avatarBtn.setAttribute('aria-expanded', String(open));
  if (open) closeTopMenus();
}
function tell(text, error = false) {
  if (!notice) return;
  notice.textContent = text;
  notice.className = error ? 'error' : '';
}

/* ---------------- Paleta de comandos (⌘K) ---------------- */
const palette = document.querySelector('#sh-palette');
const paletteInput = document.querySelector('#sh-palette-q');
const paletteList = document.querySelector('#sh-palette-list');
let paletteItems = [];
let paletteIndex = 0;
let paletteReturnFocus = null;
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const TYPE_ICON = { PRODUTO: 'content', 'MÓDULO': 'layers', AULA: 'play' };
const goRoute = (route) => {
  const target = String(route || '').startsWith('#') ? String(route) : '#/' + String(route || '').replace(/^\/+/, '');
  if (location.hash === target) navigate(); else location.hash = target;
};
function pageCommands() {
  return [...ROUTES.values()].filter((r) => r.inPalette !== false).map((r) => ({
    icon: r.key === DEFAULT_ROUTE ? 'home' : r.icon,
    label: r.key === DEFAULT_ROUTE ? 'Início' : r.label,
    sub: DESC[r.key] || '',
    hint: r.hidden || r.key === DEFAULT_ROUTE || r.group.label === r.label ? '' : r.group.label,
    run: () => goRoute('#/' + r.key),
  }));
}
// Seção "IR A" (paleta sem termo): os 7 atalhos do original; as demais telas aparecem ao digitar (PÁGINAS).
const GOTO = [
  ['dashboard', 'Início', 'home', 'Visão geral da sua escola', ''],
  ['content/products', 'Produtos', 'content', 'Vitrines e produtos', 'Conteúdo'],
  ['students', 'Alunos', 'users', 'Gerencie os alunos', ''],
  ['sales', 'Vendas', 'dollar', 'Vendas e processamento', ''],
  ['sales/deliveries', 'Entregas', 'package', 'Produtos entregues por oferta', 'Vendas'],
  ['reports/interaction', 'Relatórios', 'chart', 'Interação, aprendizagem e operação', ''],
  ['settings/customization', 'Configurações', 'settings', 'Marca, acesso, recursos e integrações', ''],
];
function gotoCommands() {
  return GOTO.map(([key, label, icon, sub, hint]) => ({ icon, label, sub, hint, run: () => goRoute('#/' + key) }));
}
function actionCommands() {
  const dark = currentTheme() === 'dark';
  const top = menuPref === 'top';
  return [
    { icon: dark ? 'sun' : 'moon', label: dark ? 'Ativar modo claro' : 'Ativar modo escuro', hint: 'Ação', run: () => applyTheme(dark ? 'light' : 'dark', true) },
    { icon: top ? 'layout-side' : 'layout-top', label: top ? 'Usar menu lateral' : 'Usar menu no topo', hint: 'Ação', run: () => applyMenu(top ? 'side' : 'top', true) },
    { icon: 'external', label: 'Acessar como aluno', hint: 'Ação', run: () => window.open('/paths', '_blank', 'noopener') },
  ];
}
// Resultados de CONTEÚDO: produtos primeiro, depois módulos, depois aulas — com limite por tipo,
// para que um termo como "chat" mostre todos os produtos relevantes antes dos módulos/aulas do 1º produto.
const CONTENT_LIMITS = [['PRODUTO', 6], ['MÓDULO', 4], ['AULA', 4]];
function contentCommands(q) {
  // catalogIndex é uma ligação viva: inclui as trilhas reais (e as aulas delas) assim que carregadas.
  const index = Array.isArray(catalog.catalogIndex) ? catalog.catalogIndex : [];
  const buckets = new Map(CONTENT_LIMITS.map(([type]) => [type, []]));
  for (const item of index) {
    if (!item || !item.title) continue;
    const bucket = buckets.get(item.type);
    const limit = CONTENT_LIMITS.find(([type]) => type === item.type)?.[1] || 0;
    if (!bucket || bucket.length >= limit) continue;
    if (!fold(item.title + ' ' + (item.parent || '')).includes(q)) continue;
    bucket.push({ icon: TYPE_ICON[item.type] || 'file', label: item.title, sub: item.parent || '', tag: item.type || '', run: () => goRoute(item.route) });
  }
  return [...buckets.values()].flat();
}
function paletteSections() {
  const q = fold(paletteInput.value.trim());
  if (!q) return [{ title: 'Ir a', items: gotoCommands() }];
  const match = (c) => fold(`${c.label} ${c.sub || ''} ${c.hint || ''}`).includes(q);
  return [
    { title: 'Páginas', items: pageCommands().filter(match) },
    { title: 'Conteúdo', items: contentCommands(q) },
    { title: 'Ações', items: actionCommands().filter(match) },
  ].filter((sec) => sec.items.length);
}
function renderPalette() {
  const sections = paletteSections();
  paletteItems = sections.flatMap((sec) => sec.items);
  paletteIndex = Math.min(paletteIndex, Math.max(0, paletteItems.length - 1));
  const nodes = [];
  let i = 0;
  for (const sec of sections) {
    const head = el('li', 'sh-pal-group', { textContent: sec.title });
    head.setAttribute('role', 'presentation');
    nodes.push(head);
    for (const c of sec.items) {
      const idx = i++;
      const li = el('li', 'sh-palette-item', { id: 'sh-pal-' + idx });
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(idx === paletteIndex));
      li.innerHTML = `<span class="sh-ico" data-icon="${c.icon}"></span><span class="sh-pal-text"><span class="sh-pal-label"></span><span class="sh-pal-sub"></span></span>`
        + (c.tag ? '<span class="sh-pal-tag"></span>' : '<span class="sh-pal-hint"></span>')
        + '<span class="sh-ico sh-pal-enter" data-icon="enter"></span>';
      li.querySelector('.sh-pal-label').textContent = c.label;
      const sub = li.querySelector('.sh-pal-sub');
      if (c.sub) sub.textContent = c.sub; else sub.remove();
      if (c.tag) li.querySelector('.sh-pal-tag').textContent = c.tag;
      else li.querySelector('.sh-pal-hint').textContent = c.hint || '';
      li.addEventListener('mousemove', () => { if (paletteIndex !== idx) { paletteIndex = idx; syncPaletteSelection(); } });
      li.addEventListener('click', () => runPalette(idx));
      nodes.push(li);
    }
  }
  paletteList.replaceChildren(...nodes);
  if (!paletteItems.length) paletteList.append(el('li', 'sh-palette-empty', { textContent: 'Nenhum resultado.' }));
  paintIcons(paletteList);
  syncPaletteSelection();
}
function syncPaletteSelection() {
  paletteList.querySelectorAll('.sh-palette-item').forEach((li, i) => li.setAttribute('aria-selected', String(i === paletteIndex)));
  const current = paletteList.querySelector(`#sh-pal-${paletteIndex}`);
  if (current) { paletteInput.setAttribute('aria-activedescendant', current.id); current.scrollIntoView({ block: 'nearest' }); }
  else paletteInput.removeAttribute('aria-activedescendant');
}
const appRoot = document.querySelector('.sh-app');
// Há outro modal aberto (dialog nativo ou overlays das telas)? Então ⌘K não abre a paleta por cima.
const MODAL_SEL = 'dialog[open], .cat-modal-bg, .cat-modal, .ops-modal, [aria-modal="true"]';
function otherModalOpen() {
  for (const m of document.querySelectorAll(MODAL_SEL)) {
    if (palette.contains(m) || m.hidden) continue;
    if (m.matches('dialog[open]') || m.getClientRects().length) return true;
  }
  return false;
}
function openPalette() {
  if (!palette.hidden || otherModalOpen()) return;
  setMenuOpen(false);
  closeTopMenus();
  paletteReturnFocus = document.activeElement;
  palette.hidden = false;
  appRoot.inert = true;
  paletteInput.value = '';
  paletteIndex = 0;
  renderPalette();
  paletteInput.focus();
  // Atualiza o índice das trilhas reais (PRODUTO → AULA) e redesenha se a paleta ainda estiver aberta.
  if (typeof catalog.loadTrailIndex === 'function') catalog.loadTrailIndex().then((changed) => { if (changed && !palette.hidden) renderPalette(); }).catch(() => {});
}
function closePalette() {
  if (palette.hidden) return;
  palette.hidden = true;
  appRoot.inert = false;
  if (paletteReturnFocus && document.contains(paletteReturnFocus)) paletteReturnFocus.focus({ preventScroll: true });
}
function runPalette(i) {
  const cmd = paletteItems[i];
  if (!cmd) return;
  closePalette();
  cmd.run();
}
paletteInput.addEventListener('input', () => { paletteIndex = 0; renderPalette(); });
paletteInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); paletteIndex = (paletteIndex + 1) % Math.max(1, paletteItems.length); syncPaletteSelection(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); paletteIndex = (paletteIndex - 1 + paletteItems.length) % Math.max(1, paletteItems.length); syncPaletteSelection(); }
  else if (e.key === 'Enter') { e.preventDefault(); runPalette(paletteIndex); }
});
// Esc fecha só a paleta (não vaza para outros modais) e Tab/Shift+Tab ficam presos dentro da caixa.
palette.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePalette(); return; }
  if (e.key === 'Tab') {
    const focusables = [...palette.querySelectorAll('input, button, [href], [tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled && n.getClientRects().length);
    if (!focusables.length) { e.preventDefault(); return; }
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!palette.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  }
});
palette.addEventListener('mousedown', (e) => { if (e.target === palette) closePalette(); });

/* ---------------- Ligações de eventos ---------------- */
document.querySelector('#sh-collapse').addEventListener('click', toggleCollapsed);
document.querySelector('#sh-collapse-foot').addEventListener('click', toggleCollapsed);
document.querySelector('#sh-search').addEventListener('click', openPalette);
avatarBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenuOpen(menu.hidden); });
avatarBtn.addEventListener('blur', () => { delete avatarBtn.dataset.quiet; });
menu.addEventListener('click', (e) => e.stopPropagation());
for (const b of menu.querySelectorAll('[data-theme-set]')) b.addEventListener('click', () => applyTheme(b.dataset.themeSet, true));
for (const b of menu.querySelectorAll('[data-menu-set]')) b.addEventListener('click', () => applyMenu(b.dataset.menuSet, true));
document.querySelector('#sh-zoom-out').addEventListener('click', () => applyZoom(zoom - ZOOM_STEP, true));
document.querySelector('#sh-zoom-in').addEventListener('click', () => applyZoom(zoom + ZOOM_STEP, true));
document.querySelector('#sh-student').addEventListener('click', () => setMenuOpen(false));
// Perfil / Faturamento / Plano → #/account?tab=… (fecha o menu mesmo se o hash não mudar).
for (const a of menu.querySelectorAll('a[href^="#/account"]')) a.addEventListener('click', (e) => {
  setMenuOpen(false);
  if (location.hash === a.getAttribute('href')) { e.preventDefault(); navigate(); }
});
// Clicar no link já ativo (ex.: tela em sub-visão, como o perfil do aluno) volta para a lista.
for (const navRoot of [nav, topnav]) navRoot.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-route]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  if (location.hash === a.getAttribute('href')) { e.preventDefault(); navigate(); }
});
document.querySelector('#sh-logout').addEventListener('click', () => {
  setMenuOpen(false);
  if (activeKey === EDITOR_ROUTE && !contentCanLeave()) return;
  if (!confirm('Encerrar a sessão do painel administrativo?')) return;
  // Encerra a sessão no servidor (cookie gl_admin) e volta à tela de login (/auth).
  const leave = () => { location.href = '/auth'; };
  fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).then(leave, leave);
});
document.addEventListener('click', () => { setMenuOpen(false); closeTopMenus(); });
document.addEventListener('keydown', (e) => {
  const mod = e.metaKey || e.ctrlKey;
  if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    if (palette.hidden && otherModalOpen()) return; // outro modal aberto: não empilha a paleta
    e.preventDefault(); palette.hidden ? openPalette() : closePalette(); return;
  }
  if (e.key === 'Escape') {
    if (!palette.hidden) { e.preventDefault(); closePalette(); return; }
    if (!menu.hidden) {
      // Devolve o foco ao avatar sem deixar o anel dourado fixo (data-quiet some no blur).
      setMenuOpen(false);
      avatarBtn.dataset.quiet = '';
      avatarBtn.focus();
      return;
    }
    closeTopMenus();
    return;
  }
  // ⌥+N: atalhos de navegação (e.code, pois no macOS ⌥ altera e.key) — nunca durante digitação.
  const t = e.target;
  if (t instanceof Element && t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
  if (!palette.hidden) return;
  if (e.altKey && !mod && !e.shiftKey && /^Digit[1-9]$/.test(e.code)) {
    const n = Number(e.code.slice(5));
    if (n === STUDENT_SHORTCUT) { e.preventDefault(); window.open('/paths', '_blank', 'noopener'); return; }
    const group = GROUPS.find((g) => SHORTCUTS[g.key] === n);
    if (group) { e.preventDefault(); location.hash = '#/' + group.items[0][0]; }
  }
});

/* ---------------- Roteador ---------------- */
// Grupos sem rota própria → primeira subtela (ex.: #/reports → #/reports/interaction, #/settings → #/settings/customization).
const GROUP_ALIAS = { reports: 'reports/interaction', settings: 'settings/customization', support: 'support/comments' };
function routeKey() {
  const key = location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '');
  // Editor sem trilha (links antigos) não tem o que mostrar: vai para Produtos.
  if (key === EDITOR_ROUTE) return trailParam() ? EDITOR_ROUTE : PRODUCTS_ROUTE;
  if (ROUTES.has(key)) return key;
  if (key === 'content') return PRODUCTS_ROUTE; // compatibilidade com links antigos (#/content)
  if (GROUP_ALIAS[key]) return GROUP_ALIAS[key];
  return DEFAULT_ROUTE;
}
/* Posição no histórico, para o guard do editor desfazer uma saída recusada sem criar entradas novas.
   Preferência: Navigation API (a chave da entrada sobrevive a replaceState). Fallback: índice em history.state. */
const navApi = typeof window.navigation === 'object' && window.navigation?.currentEntry ? window.navigation : null;
let entryKey = null; // chave (Navigation API) da entrada aceita atual
let entryIdx = Number.isInteger(history.state?.glIdx) ? history.state.glIdx : -1; // fallback
function stampEntry() {
  if (navApi) { entryKey = navApi.currentEntry.key; return; }
  const st = history.state && typeof history.state === 'object' ? history.state : {};
  if (Number.isInteger(st.glIdx)) entryIdx = st.glIdx;
  else { entryIdx += 1; history.replaceState({ ...st, glIdx: entryIdx }, '', location.href); }
}
// Volta para a entrada do editor: push recusado (link, sidebar, ⌥+N, paleta) → um passo atrás;
// Voltar/Avançar recusado → o passo inverso, preservando o Avançar/Voltar do usuário.
function returnToEditorEntry() {
  if (navApi) {
    if (navApi.currentEntry.key === entryKey) return false;
    const target = navApi.entries().find((e) => e.key === entryKey);
    if (!target) return false;
    const r = navApi.traverseTo(entryKey);
    r?.finished?.catch(() => {});
    r?.committed?.catch(() => {});
    return true;
  }
  const st = history.state && typeof history.state === 'object' ? history.state : {};
  let landed = st.glIdx;
  if (!Number.isInteger(landed)) { landed = entryIdx + 1; history.replaceState({ ...st, glIdx: landed }, '', location.href); }
  if (landed === entryIdx) return false;
  history.go(entryIdx - landed);
  return true;
}
let navToken = 0;
let activeKey = null;
let returningToEditor = false;
let acceptedHash = ''; // hash da última rota aceita (inclui ?trail= do editor)
const rawKey = () => location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '');
async function navigate() {
  const key = routeKey();
  // Normaliza rotas desconhecidas/antigas (ex.: #/content → #/content/editor) sem criar entrada no histórico.
  if (rawKey() !== key) history.replaceState(history.state, '', '#/' + key);
  // Guarda edições não salvas ao sair do editor de trilha.
  if (activeKey === EDITOR_ROUTE && key !== EDITOR_ROUTE && !contentCanLeave()) {
    // Volta à entrada do editor sem remontá-lo e sem criar histórico (o hashchange resultante é ignorado abaixo).
    returningToEditor = true;
    if (!returnToEditorEntry()) { history.replaceState(history.state, '', acceptedHash || '#/' + EDITOR_ROUTE); returningToEditor = false; }
    return;
  }
  if (returningToEditor) {
    returningToEditor = false;
    if (key === EDITOR_ROUTE && activeKey === EDITOR_ROUTE) return;
  }
  stampEntry();
  acceptedHash = location.hash;
  const route = ROUTES.get(key);
  const token = ++navToken;
  activeKey = key;
  crumbTail = '';
  markActive(route);
  renderCrumbs(route);
  closeTopMenus();
  setMenuOpen(false);
  if (notice) { notice.textContent = ''; notice.className = ''; }
  const mount = document.createElement('div');
  try {
    await resolveHandler(route.fn)(mount);
  } catch (error) {
    console.error(error);
    mount.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty', textContent: 'Não foi possível carregar esta seção.' }));
  }
  // Uma navegação mais nova começou enquanto esta aguardava: descarta este render.
  if (token !== navToken) return;
  view.replaceChildren(mount);
  view.scrollTop = 0;
  window.scrollTo(0, 0);
  // Sidebar só-ícone: o flyout abre por :focus-within — tira o foco do menu para ele fechar após navegar.
  const active = document.activeElement;
  if (active && nav.contains(active) && (narrowSide.matches || root.dataset.collapsed === 'true')) active.blur();
}

/* ---------------- Boot ---------------- */
buildSidebar();
buildTopnav();
paintIcons();
if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
  document.querySelector('#sh-search-kbd').textContent = 'Ctrl+K';
  document.querySelector('#sh-search').setAttribute('aria-label', 'Buscar (Ctrl+K)');
  for (const k of document.querySelectorAll('.sh-kbd')) k.textContent = k.textContent.replace('⌥', 'Alt');
}
applyTheme(store.get(KEYS.theme) === 'dark' ? 'dark' : 'light', false);
applyMenu(store.get(KEYS.menu) === 'top' ? 'top' : 'side', false);
applyCollapsed(store.get(KEYS.collapsed) === '1', false);
applyZoom(Number(store.get(KEYS.zoom)) || 100, false);

window.addEventListener('hashchange', navigate);
navigate();
