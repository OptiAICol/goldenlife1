// Telas avulsas fora do menu principal: Novidades (+ detalhe), Certificados e Conta (Perfil · Faturamento · Plano).
// Também exporta peças usadas pelo dashboard: ícones de linha, capas das novidades e o card de novidade.
import { CANON, APP_NOW, apiKeyState } from './admin-data.js';
import { el, nf, brl, head, badge } from './admin-ui.js';

// Datas fictícias derivadas do relógio único do painel (APP_NOW), para nunca destoarem da saudação.
const pad2 = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
const daysAgo = (n) => fmtDate(new Date(APP_NOW.getFullYear(), APP_NOW.getMonth(), APP_NOW.getDate() - n));

const NS = 'http://www.w3.org/2000/svg';
const ADMIN_EMAIL = document.documentElement.dataset.adminEmail || ''; // el servidor pone el correo de la cuenta (antes venía fijo)

/* ---------------- Ícones de linha (traço 1.75, 24×24) ---------------- */
const ICONS = {
  radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  'mail-x': '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m17 17 4 4"/><path d="m21 17-4 4"/>',
  blocks: '<rect width="7" height="7" x="14" y="3" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'message-text': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 8h8"/><path d="M8 12h5"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  lifebuoy: '<circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/>',
  webhook: '<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/><path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"/><path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"/>',
  'user-x': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5"/><path d="m22 8-5 5"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'trend-down': '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  'trend-up': '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
};
export function icon(name, size = 16) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'misc-ico');
  svg.innerHTML = ICONS[name] || ICONS.info;
  return svg;
}

/* ---------------- Novidades (fictícias) ---------------- */
export const NEWS = [
  { id: 'n-01', category: 'Integrações', title: 'Webhooks de venda com reentrega automática', excerpt: 'Novos eventos, histórico de entregas e reenvio automático quando o seu sistema não responder.', date: daysAgo(2), readMins: 8,
    body: ['Os webhooks de venda foram reescritos do zero. Agora cada evento traz um identificador único, o produto, a oferta e o status completo do pagamento, o que facilita conciliar vendas com o seu CRM ou planilha.',
      'Quando o endereço de destino falha (tempo esgotado ou resposta diferente de 2xx), a entrega é repetida automaticamente em intervalos crescentes por até 24 horas. Tudo fica registrado no histórico, com o corpo enviado e a resposta recebida.',
      'Para começar, acesse Configurações › Integrações › Webhooks, escolha os eventos e informe a URL. Você pode reenviar manualmente qualquer entrega com falha direto pelo histórico.'],
    points: ['Novos eventos: venda aprovada, reembolsada, cancelada e assinatura renovada', 'Reentrega automática por até 24 horas', 'Histórico com filtro por status e reenvio manual'] },
  { id: 'n-02', category: 'Segurança', title: 'Verificação em duas etapas para administradores', excerpt: 'Proteja o acesso ao painel com um código do aplicativo autenticador a cada novo dispositivo.', date: daysAgo(6), readMins: 5,
    body: ['A verificação em duas etapas (2FA) já está disponível para todas as contas de administrador. Depois de ativada, além da senha, o painel pede um código de 6 dígitos gerado no seu aplicativo autenticador.',
      'O código é solicitado apenas em dispositivos novos ou após 30 dias. Guarde os códigos de recuperação em local seguro: eles permitem entrar caso você perca o celular.'],
    points: ['Compatível com Google Authenticator, Authy e 1Password', 'Códigos de recuperação para emergências', 'Lista de dispositivos confiáveis com opção de revogar'] },
  { id: 'n-03', category: 'Lançamentos', title: 'Nova trilha: Gemini para negócios', excerpt: 'Trilha completa de Gemini voltada para aplicações corporativas, produtividade e análise de dados.', date: daysAgo(13), readMins: 4,
    body: ['Chegou a trilha Gemini para negócios, com 9 módulos práticos que vão da configuração da conta corporativa até automações com planilhas e documentos.',
      'A trilha já está disponível para quem tem o Pacote IA Completo e pode ser vendida separadamente com uma nova oferta.'],
    points: ['9 módulos e 46 aulas', 'Exercícios com dados reais de empresas fictícias', 'Certificado de conclusão habilitado'] },
  { id: 'n-04', category: 'Melhorias', title: 'Certificados com novo layout dourado', excerpt: 'Os certificados agora seguem a identidade Golden Life Academy, com QR code de validação.', date: daysAgo(20), readMins: 2,
    body: ['O modelo de certificado foi redesenhado com a identidade dourada da Golden Life Academy. Cada certificado traz um QR code que leva à página pública de validação.',
      'Os certificados passam a ser emitidos automaticamente quando o aluno conclui 100% das aulas de um curso com certificado habilitado.'],
    points: ['Novo layout em alta resolução', 'QR code de validação pública', 'Emissão automática ao concluir o curso'] },
  { id: 'n-05', category: 'Conteúdo', title: '12 novos módulos em ChatGPT na prática', excerpt: 'Ampliamos a trilha mais procurada com casos reais, novos prompts e exercícios guiados.', date: daysAgo(27), readMins: 3,
    body: ['A trilha ChatGPT na prática ganhou 12 novos módulos com casos reais de marketing, atendimento e vendas.',
      'Os alunos matriculados recebem o novo conteúdo automaticamente, sem perder o progresso já feito.'],
    points: ['Casos reais de marketing, atendimento e vendas', 'Biblioteca de prompts para copiar', 'Progresso preservado para quem já estava matriculado'] },
  { id: 'n-06', category: 'Comunidade', title: 'Ranking de pontos agora é mensal', excerpt: 'O ranking reinicia todo mês para dar chance a todos os alunos de chegar ao topo.', date: daysAgo(34), readMins: 2,
    body: ['A partir deste mês, o ranking de pontos reinicia no primeiro dia de cada mês. O histórico dos meses anteriores continua disponível nos relatórios.',
      'Você pode escolher entre ranking semanal, mensal ou acumulado em Configurações › Gamificação.'],
    points: ['Reinício automático no dia 1º', 'Histórico preservado nos relatórios', 'Período configurável'] },
];

// Paletas das capas por categoria: [fundo escuro, meio, brilho]
const COVER = {
  'Integrações': ['#1b0d07', '#6e2f12', '#e07a35'],
  'Segurança': ['#16040d', '#6a0d36', '#e0336f'],
  'Lançamentos': ['#1d0510', '#8c1442', '#f2557c'],
  'Melhorias': ['#120e07', '#5c4520', '#e0bd6a'],
  'Conteúdo': ['#0a0f1f', '#23346b', '#6d8cf0'],
  'Comunidade': ['#06170f', '#1d5a45', '#4cc39a'],
};
let coverSeq = 0;
// Capa ilustrada em SVG (sem imagem externa): gradiente + arco de luz + notebook com interface.
export function newsCover(n) {
  const [c0, c1, c2] = COVER[n.category] || COVER['Melhorias'];
  const id = 'mc' + (++coverSeq);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 200');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'misc-cover-art');
  svg.innerHTML = `
    <defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <radialGradient id="${id}r" cx=".7" cy=".95" r=".6"><stop offset="0" stop-color="${c2}" stop-opacity=".95"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a22"/><stop offset="1" stop-color="#0b0a0f"/></linearGradient>
    </defs>
    <rect width="400" height="200" fill="url(#${id}g)"/>
    <rect width="400" height="200" fill="url(#${id}r)"/>
    <circle cx="300" cy="250" r="190" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>
    <circle cx="300" cy="250" r="140" fill="${c0}" fill-opacity=".35"/>
    <circle cx="70" cy="40" r="60" fill="#fff" fill-opacity=".04"/>
    <g transform="translate(118 92)">
      <rect x="0" y="0" width="190" height="118" rx="9" fill="url(#${id}s)" stroke="#fff" stroke-opacity=".18"/>
      <rect x="12" y="13" width="40" height="6" rx="3" fill="#fff" fill-opacity=".35"/>
      <rect x="12" y="28" width="166" height="1" fill="#fff" fill-opacity=".12"/>
      <rect x="12" y="38" width="70" height="40" rx="5" fill="${c2}" fill-opacity=".55"/>
      <rect x="90" y="38" width="88" height="6" rx="3" fill="#fff" fill-opacity=".28"/>
      <rect x="90" y="50" width="70" height="6" rx="3" fill="#fff" fill-opacity=".18"/>
      <rect x="90" y="62" width="80" height="6" rx="3" fill="#fff" fill-opacity=".18"/>
      <rect x="12" y="88" width="50" height="6" rx="3" fill="#fff" fill-opacity=".2"/>
      <rect x="70" y="88" width="50" height="6" rx="3" fill="#fff" fill-opacity=".14"/>
    </g>
    <path d="M100 210 L326 210 L338 222 L88 222 Z" fill="#0b0a0f" fill-opacity=".9"/>`;
  return svg;
}

export function newsCard(n) {
  return el('a', { className: 'misc-news-card', href: '#/news?id=' + n.id },
    el('div', { className: 'misc-cover' }, newsCover(n), el('span', { className: 'misc-chip' }, n.category)),
    el('div', { className: 'misc-news-body' },
      el('h3', {}, n.title),
      el('p', { className: 'misc-excerpt' }, n.excerpt),
      el('p', { className: 'misc-meta' }, n.date + ' · ' + n.readMins + ' min')));
}

const query = () => new URLSearchParams(location.hash.split('?')[1] || '');

export function renderNews(container) {
  const id = query().get('id');
  const item = id && NEWS.find((n) => n.id === id);
  if (item) return renderNewsDetail(container, item);
  container.append(
    head('Novidades', 'Atualizações e lançamentos da plataforma'),
    el('div', { className: 'misc-news-grid' }, NEWS.map(newsCard)));
}

function renderNewsDetail(container, n) {
  const others = NEWS.filter((x) => x.id !== n.id).slice(0, 3);
  container.append(
    el('article', { className: 'misc-article' },
      el('a', { className: 'misc-back', href: '#/news' }, icon('arrow-left', 15), 'Voltar a Novidades'),
      el('div', { className: 'misc-cover misc-cover-lg' }, newsCover(n), el('span', { className: 'misc-chip' }, n.category)),
      el('h1', {}, n.title),
      el('p', { className: 'misc-meta' }, n.date + ' · ' + n.readMins + ' min de leitura'),
      el('p', { className: 'misc-lead' }, n.excerpt),
      n.body.map((p) => el('p', {}, p)),
      n.points?.length ? el('ul', { className: 'misc-points' }, n.points.map((p) => el('li', {}, p))) : null),
    el('section', { className: 'misc-more' },
      el('div', { className: 'misc-more-head' }, el('h2', {}, 'Outras novidades'), el('a', { className: 'dash-link', href: '#/news' }, 'Ver todas', icon('arrow-right', 14))),
      el('div', { className: 'misc-news-grid' }, others.map(newsCard))));
}

/* ---------------- Certificados ---------------- */
export function renderCertificates(container) {
  const total = CANON.certificates;
  container.append(
    head('Certificados', nf.format(total) + ' certificados emitidos', el('span', { className: 'count' }, nf.format(total))),
    el('section', { className: 'panel misc-empty' },
      el('span', { className: 'misc-empty-ic' }, icon('award', 26)),
      el('h2', {}, 'Nenhum certificado emitido ainda'),
      el('p', {}, 'Os certificados aparecem aqui assim que um aluno conclui um curso com certificado habilitado.'),
      el('a', { className: 'button', href: '#/reports/learning?r=certificates' }, 'Ver relatório de certificados')));
}

/* ---------------- Conta: Perfil · Faturamento · Plano ---------------- */
function demoNotice(text = 'Modo demonstração: nenhuma alteração foi salva.') {
  const n = document.querySelector('#notice');
  if (!n) return;
  n.className = '';
  n.textContent = text;
  clearTimeout(demoNotice.t);
  demoNotice.t = setTimeout(() => { if (n.textContent === text) n.textContent = ''; }, 4000);
}

const ACCOUNT_TABS = [['profile', 'Perfil'], ['billing', 'Faturamento'], ['plan', 'Plano']];
const ACCOUNT_TITLES = { profile: ['Perfil', 'Seus dados de acesso ao painel'], billing: ['Faturamento', 'Plano contratado, pagamento e faturas'], plan: ['Limites do plano', 'Uso atual dos recursos da sua plataforma'] };

export function renderAccount(container) {
  const q = query().get('tab');
  const tab = ACCOUNT_TABS.some(([k]) => k === q) ? q : 'profile';
  const [title, sub] = ACCOUNT_TITLES[tab];
  container.append(
    head(title, sub),
    el('nav', { className: 'misc-tabs', 'aria-label': 'Seções da conta' },
      ACCOUNT_TABS.map(([k, label]) => el('a', { href: '#/account?tab=' + k, className: k === tab ? 'active' : '', 'aria-current': k === tab ? 'page' : null }, label))),
    tab === 'plan' ? planTab() : tab === 'billing' ? billingTab() : profileTab());
}

function field(label, control, hint) {
  return el('label', { className: 'misc-field' }, el('span', {}, label), control, hint ? el('small', {}, hint) : null);
}

function profileTab() {
  const form = el('form', { className: 'panel misc-form', onsubmit: (e) => { e.preventDefault(); demoNotice(); } },
    el('div', { className: 'misc-profile-head' },
      el('span', { className: 'misc-profile-av' }, 'W'),
      el('div', {}, el('strong', {}, ADMIN_EMAIL), el('span', {}, 'Administrador · conta principal'))),
    el('div', { className: 'misc-form-grid' },
      field('Nome', el('input', { name: 'name', value: 'Walisson Henrique', autocomplete: 'name' })),
      field('E-mail', el('input', { name: 'email', type: 'email', value: ADMIN_EMAIL, autocomplete: 'email' }), 'Usado para entrar no painel e receber avisos.'),
      field('Idioma', el('select', { name: 'lang' },
        el('option', { selected: true }, 'Português (Brasil)'), el('option', {}, 'Español'), el('option', {}, 'English'))),
      field('Fuso horário', el('select', { name: 'tz' },
        el('option', { selected: true }, '(GMT-03:00) São Paulo'), el('option', {}, '(GMT-05:00) Bogotá'), el('option', {}, '(GMT-03:00) Buenos Aires'), el('option', {}, '(GMT+00:00) Lisboa')))),
    el('div', { className: 'misc-form-foot' }, el('button', { type: 'submit', className: 'primary' }, 'Salvar alterações')));
  return form;
}

// Cobrança todo dia 4: a última fatura é a do dia 4 mais recente em relação a APP_NOW.
const BILL_DAY = 4;
const MONTHS_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const lastBillMonth = APP_NOW.getDate() >= BILL_DAY ? 0 : -1;
const billDate = (offset) => new Date(APP_NOW.getFullYear(), APP_NOW.getMonth() + lastBillMonth + offset, BILL_DAY);
const INVOICES = [0, 1, 2, 3, 4].map((i) => {
  const d = billDate(-i), essencial = i === 4;
  return [fmtDate(d), (essencial ? 'Plano Essencial' : 'Plano Pro') + ' — ' + MONTHS_PT[d.getMonth()] + '/' + d.getFullYear(), essencial ? 297 : 497, 'paid', 'Pago'];
});

function billingTab() {
  return el('div', { className: 'misc-stack' },
    el('div', { className: 'misc-cards-2' },
      el('section', { className: 'panel misc-usage' },
        el('div', { className: 'misc-usage-head' }, el('span', { className: 'misc-usage-ic' }, icon('award', 18)), el('h2', {}, 'Plano atual')),
        el('p', { className: 'misc-big' }, 'Pro ', el('small', {}, brl.format(497) + '/mês')),
        el('p', { className: 'misc-note' }, 'Próxima cobrança em ' + fmtDate(billDate(1)) + ' · renovação automática'),
        el('div', { className: 'misc-actions' }, el('a', { className: 'button', href: '#/account?tab=plan' }, 'Ver limites do plano'))),
      el('section', { className: 'panel misc-usage' },
        el('div', { className: 'misc-usage-head' }, el('span', { className: 'misc-usage-ic' }, icon('card', 18)), el('h2', {}, 'Método de pagamento')),
        el('div', { className: 'misc-paycard' }, el('span', { className: 'misc-brand' }, 'VISA'), el('div', {}, el('strong', {}, 'Visa •••• 4242'), el('span', {}, 'Expira em 08/2028'))),
        el('div', { className: 'misc-actions' }, el('button', { type: 'button', onclick: () => demoNotice() }, 'Alterar cartão')))),
    el('section', { className: 'panel misc-invoices' },
      el('h2', {}, 'Histórico de faturas'),
      el('div', { className: 'table-wrap' },
        el('table', {},
          el('thead', {}, el('tr', {}, ['Data', 'Descrição', 'Valor', 'Status', ''].map((h) => el('th', { scope: 'col' }, h)))),
          el('tbody', {}, INVOICES.map(([d, desc, v, st, stl]) => el('tr', {},
            el('td', {}, d), el('td', {}, desc), el('td', { className: 'num' }, brl.format(v)), el('td', {}, badge(st, stl)),
            el('td', { className: 'num' }, el('button', { type: 'button', className: 'icon', 'aria-label': 'Baixar fatura de ' + d, onclick: () => demoNotice() }, icon('download', 15), 'PDF')))))))));
}

const API_FILES = [
  ['Imagem', 'image', 'jpg, jpeg, png, gif, webp', '10 MB'],
  ['PDF', 'pdf', 'pdf', '100 MB'],
  ['Importação', 'import', 'xls, xlsx', '20 MB'],
  ['Editor / documento', 'editor, document', 'doc, docx, ppt, pptx, xls, xlsx, txt, csv, md, epub, jpg, png, mp3, zip…', '100 MB'],
];

function usageCard(ic, title, ...body) {
  return el('section', { className: 'panel misc-usage' },
    el('div', { className: 'misc-usage-head' }, el('span', { className: 'misc-usage-ic' }, icon(ic, 18)), el('h2', {}, title)),
    ...body);
}

function planTab() {
  const usedGb = 1, totalGb = 50;
  return el('div', { className: 'misc-stack' },
    el('div', { className: 'misc-cards-2' },
      usageCard('users', 'Alunos',
        el('p', { className: 'misc-big' }, nf.format(CANON.students)),
        el('p', { className: 'misc-note' }, 'Em uso ' + nf.format(CANON.students) + ' • Sem limite')),
      usageCard('database', 'Armazenamento',
        el('p', { className: 'misc-big' }, usedGb + ' GB ', el('small', {}, 'de ' + totalGb + ' GB')),
        el('div', { className: 'misc-bar', role: 'progressbar', 'aria-valuenow': usedGb, 'aria-valuemin': 0, 'aria-valuemax': totalGb, 'aria-label': 'Armazenamento usado' },
          el('span', { style: `width:${Math.max(2, (usedGb / totalGb) * 100)}%` })),
        el('p', { className: 'misc-note' }, 'Anexos do centro de dúvidas não contam no limite.'))),
    usageCard('code', 'API',
      el('div', { className: 'misc-kv' },
        el('div', {}, el('span', {}, 'Chamadas da plataforma'), el('strong', {}, '1.000/min')),
        el('div', {}, el('span', {}, 'Chamadas de cada chave'), el('strong', {}, '300/min')),
        el('div', {}, el('span', {}, 'Chaves ativas'), el('strong', {}, nf.format(apiKeyState.active) + ' de ' + nf.format(apiKeyState.total)))),
      el('p', { className: 'misc-note' }, 'Ao exceder o limite, a API responde 429 até o minuto seguinte.')),
    usageCard('upload', 'Envio de arquivos pela API',
      el('div', { className: 'table-wrap' },
        el('table', {},
          el('thead', {}, el('tr', {}, ['Finalidade', 'Extensões', 'Tamanho máx.'].map((h) => el('th', { scope: 'col' }, h)))),
          el('tbody', {}, API_FILES.map(([name, code, ext, max]) => el('tr', {},
            el('td', {}, el('strong', {}, name), el('span', { className: 'sub' }, el('code', {}, code))),
            el('td', {}, ext),
            el('td', { className: 'num' }, max)))))),
      el('p', { className: 'misc-note' }, 'Vídeos não são enviados pela API — use o upload de vídeos do editor de conteúdo.')));
}
