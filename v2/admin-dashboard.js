import { CANON, metrics, APP_NOW } from './admin-data.js';
import { NEWS, newsCard, icon } from './admin-scr-misc.js';
import { studentBase, studentDeliveries } from './admin-scr-catalog.js'; // base fictícia de Alunos (import unidirecional)
import { latestComments } from './admin-scr-ops.js'; // fila real de Comentários (ops não importa o dashboard → sem ciclo)

const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') n.className = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return n;
}
function s(tag, attrs = {}, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  for (const kid of kids.flat(Infinity)) if (kid != null) n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return n;
}
const ADMIN_EMAIL = document.documentElement.dataset.adminEmail || ''; // el servidor pone el correo de la cuenta (antes venía fijo)
const nf = new Intl.NumberFormat('pt-BR');
const fmt = (n) => nf.format(n);
// Iniciais = 1ª e última palavra (coerente com o nome curto "Ana S.").
const initials = (name) => { const w = (name || '?').split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
// "Ana Souza" → "Ana S." (como o original exibe nomes no ranking/atividade)
const shortName = (name) => { const p = name.split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : p[0]; };
// Paleta de avatares de iniciais (pastel + texto forte), estável por nome.
const AV_TONES = ['amber', 'violet', 'green', 'rose', 'blue', 'teal'];
const tone = (name) => AV_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_TONES.length];

function greeting() {
  const h = APP_NOW.getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
function longDate() {
  try { const d = APP_NOW.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return d.charAt(0).toUpperCase() + d.slice(1); }
  catch { return ''; }
}

/* ---------------- Dados exclusivos do dashboard (fictícios) ---------------- */
// Filas de ERRO (vermelho) × filas de trabalho (âmbar), como no original.
const ATTN_ERROR = new Set(['sales-error', 'bounces', 'no-offer', 'webhooks']);
const ATTN_ICON = { 'sales-error': 'radio', bounces: 'mail-x', 'no-offer': 'blocks', comments: 'message', questions: 'help', tickets: 'lifebuoy', webhooks: 'webhook', never: 'user-x' };
// Ranking = alunos DA BASE com mais pontos (st.points); "Classes" = aulas concluídas (~60 pts por aula, como no perfil).
const BASE = studentBase();
const RANK_TOP = (() => {
  const top = [];
  for (const st of BASE) {
    if (!st.points) continue;
    top.push(st); top.sort((a, b) => b.points - a.points || a.id - b.id); if (top.length > 5) top.pop();
  }
  return top;
})();
const profileHref = (st) => '#/students?aluno=' + st.id;
// Atividade recente: só comentários e inscrições (certificados emitidos = 0).
// Instantes derivados do relógio único (APP_NOW); o texto relativo é calculado na renderização.
const minsAgo = (m) => new Date(APP_NOW.getTime() - m * 60000);
function relTime(at) {
  const m = Math.max(0, Math.round((APP_NOW - at) / 60000));
  if (m < 1) return 'Agora mesmo';
  if (m < 60) return 'Há ' + m + (m === 1 ? ' minuto' : ' minutos');
  const h = Math.floor(m / 60);
  if (h < 24) return 'Há ' + h + (h === 1 ? ' hora' : ' horas');
  const d = Math.floor(h / 24);
  return 'Há ' + d + (d === 1 ? ' dia' : ' dias');
}
// Atividade recente com alunos DA BASE: inscrições = os 2 cadastros mais recentes (com a entrega do aluno);
// comentários = os 3 mais recentes da fila REAL de Comentários (mesmo aluno, mesma aula, mesmo horário).
const ACTIVITY = (() => {
  const DLV = new Map(studentDeliveries());
  const byId = new Map(BASE.map((st) => [st.id, st]));
  const enroll = BASE.slice(0, 2).map((st) => ({ st, type: 'enroll', target: DLV.get(st.delivery), at: new Date(st.createdAt) }));
  const comment = latestComments(3).map((c) => ({ st: byId.get(c.studentId), type: 'comment', target: c.lesson, at: c.at }));
  return [...enroll, ...comment].filter((a) => a.st).sort((a, b) => b.at - a.at).map((a) => ({ ...a, who: a.st.name }));
})();

/* ---------------- Peças ---------------- */
function sparkline(values) {
  const w = 96, h = 30, pad = 2;
  const max = Math.max(...values), min = Math.min(...values), span = (max - min) || 1;
  const pts = values.map((v, i) => [pad + (i / (values.length - 1)) * (w - pad * 2), (h - pad) - ((v - min) / span) * (h - pad * 2)]);
  const line = 'M ' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
  const area = line + ` L ${w - pad} ${h} L ${pad} ${h} Z`;
  return s('svg', { viewBox: `0 0 ${w} ${h}`, class: 'kpi-spark', 'aria-hidden': 'true', preserveAspectRatio: 'none' },
    s('path', { d: area, class: 'spark-area' }),
    s('path', { d: line, class: 'spark-line' }));
}

// Gráfico de barras desenhado no tamanho real do contêiner (ocupa a altura do card, texto sem distorção).
function chart(data) {
  const wrap = el('div', { className: 'chart dash-chart', role: 'img', 'aria-label': 'Registros e matrículas nos últimos 12 meses' });
  let lastW = 0, lastH = 0;
  const draw = (W, H) => {
    W = Math.max(280, Math.round(W)); H = Math.max(200, Math.round(H));
    if (W === lastW && H === lastH) return;
    lastW = W; lastH = H;
    const padL = 46, padB = 26, padT = 8, padR = 4;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const max = Math.max(...data.newRegistrations, ...data.enrollments, 1);
    const step = max >= 1500 ? 1000 : max >= 300 ? 100 : 20;
    const niceMax = Math.ceil(max / (step * 3)) * (step * 3);
    const n = data.months.length, slot = plotW / n, barW = Math.max(5, Math.min(16, slot * 0.24));
    const y = (v) => padT + plotH - (v / niceMax) * plotH;
    const kids = [];
    for (let i = 0; i <= 3; i++) {
      const val = (niceMax / 3) * i, yy = Math.round(y(val)) + 0.5;
      kids.push(s('line', { class: 'grid-line' + (i ? ' dashed' : ''), x1: padL, y1: yy, x2: W - padR, y2: yy }));
      kids.push(s('text', { class: 'axis-label', x: padL - 10, y: yy + 4, 'text-anchor': 'end' }, fmt(Math.round(val))));
    }
    data.months.forEach((mm, i) => {
      const cx = padL + slot * i + slot / 2;
      const n1 = data.newRegistrations[i], n2 = data.enrollments[i];
      kids.push(s('rect', { class: 'bar-new', x: cx - barW - 1.5, y: y(n1), width: barW, height: padT + plotH - y(n1), rx: 2 },
        s('title', {}, `${mm}: ${fmt(n1)} novos registros`)));
      kids.push(s('rect', { class: 'bar-enr', x: cx + 1.5, y: y(n2), width: barW, height: padT + plotH - y(n2), rx: 2 },
        s('title', {}, `${mm}: ${fmt(n2)} matrículas por venda`)));
      if (slot >= 26 || i % 2 === 0) kids.push(s('text', { class: 'axis-label', x: cx, y: H - 6, 'text-anchor': 'middle' }, mm));
    });
    wrap.replaceChildren(s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }, ...kids));
  };
  draw(760, 280);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(([entry]) => {
      if (!wrap.isConnected) { if (lastW) ro.disconnect(); return; }
      const r = entry.contentRect;
      if (r.width) draw(r.width, r.height);
    });
    ro.observe(wrap);
  }
  return wrap;
}

const info = (tip) => el('span', { className: 'k-info', title: tip, 'aria-hidden': 'true' }, icon('info', 13));
const delta = (pct) => el('span', { className: 'kpi-delta ' + (pct >= 0 ? 'up' : 'down') }, icon(pct >= 0 ? 'trend-up' : 'trend-down', 12), (pct > 0 ? '+' : '') + pct + '%');
const headerLink = (href, label, arrow) => el('a', { className: 'dash-link', href }, label, arrow ? icon('arrow-right', 14) : null);

function kpiRow(href, label, tip, value, extra, sub) {
  return el('a', { className: 'kpi-row', href },
    el('div', { className: 'k-label' }, label, tip ? info(tip) : null),
    el('div', { className: 'k-line' }, el('span', { className: 'k-value' }, value), extra),
    sub ? el('div', { className: 'k-sub' }, sub) : null,
    el('span', { className: 'kpi-link', 'aria-hidden': 'true' }, icon('arrow-up-right', 14)));
}

function avatarChip(name, cls = '') {
  return el('span', { className: 'dash-av tone-' + tone(name) + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, initials(name));
}

/* ---------------- Tela ---------------- */
export function renderDashboard(container) {
  const m = metrics;
  const reg = m.registrations12m;

  const head = el('div', { className: 'page-head dash-head' },
    el('div', {}, el('h1', {}, greeting() + ', ' + ADMIN_EMAIL), el('p', { className: 'dash-date' }, longDate())),
    el('span', { className: 'dash-updated' }, icon('clock', 14), 'Atualizado diariamente'));

  // Linha 1: um único card — KPIs (esquerda) | gráfico (direita)
  const kpis = el('div', { className: 'dash-kpis' },
    kpiRow('#/reports/interaction?r=students', 'Alunos', 'Total de alunos cadastrados', fmt(CANON.students), null, fmt(CANON.active7d) + ' ativos nos últimos 7 dias'),
    kpiRow('#/reports/interaction?r=students', 'Novos no mês', 'Alunos cadastrados neste mês, comparado ao mês anterior', fmt(CANON.newThisMonth), delta(m.students.newDeltaPct), null),
    kpiRow('#/reports/interaction?r=students', 'Acessos hoje', 'Alunos que acessaram a plataforma hoje', fmt(CANON.accessToday), null, null),
    kpiRow('#/reports/learning?r=certificates', 'Certificados emitidos', null, fmt(CANON.certificates), null, null));
  kpis.children[1].append(sparkline(reg.newRegistrations.slice(-8)));

  const chartBox = el('div', { className: 'dash-chartbox' },
    el('div', { className: 'dash-chart-head' },
      el('h2', {}, 'Registros e matrículas nos últimos 12 meses'),
      el('div', { className: 'legend' },
        el('span', { className: 'legend-item' }, el('span', { className: 'swatch new' }), 'Novos registros'),
        el('span', { className: 'legend-item' }, el('span', { className: 'swatch enr' }), 'Matrículas por venda'))),
    el('p', { className: 'dash-sub' }, fmt(reg.last4wNew) + ' novos registros nas últimas 4 semanas, ',
      el('strong', { className: reg.last4wDeltaPct < 0 ? 'neg' : 'pos' }, (reg.last4wDeltaPct > 0 ? '+' : '') + reg.last4wDeltaPct + '%'), ' que no período anterior'),
    chart(reg));

  const top = el('section', { className: 'panel dash-top' }, kpis, chartBox);

  // Linha 2: Precisa de atenção | Acessos 30 dias
  const attention = el('section', { className: 'panel dash-attn' },
    el('div', { className: 'dash-card-head' },
      el('h2', {}, 'Precisa de atenção ', el('span', { className: 'pill' }, m.attention.length)),
      el('span', { className: 'dash-hint' }, 'Filas esperando por você')),
    el('div', { className: 'attn-grid' },
      m.attention.map((a) => {
        const err = ATTN_ERROR.has(a.key);
        return el('a', { className: 'attn-item ' + (err ? 'is-error' : 'is-warn'), href: a.route },
          el('span', { className: 'attn-ic', 'aria-hidden': 'true' }, icon(ATTN_ICON[a.key] || 'help', 17)),
          el('span', { className: 'attn-tx' }, el('span', { className: 't' }, a.label), el('span', { className: 's' }, a.group)),
          el('span', { className: 'attn-n' }, fmt(a.count)),
          el('span', { className: 'attn-chev', 'aria-hidden': 'true' }, icon('chevron-right', 15)));
      })));

  const access = el('section', { className: 'panel dash-access' },
    el('div', { className: 'dash-access-head' },
      el('div', {}, el('h2', {}, 'Acessos nos últimos 30 dias'), el('p', { className: 'dash-sub' }, 'Alunos agrupados pelo último acesso')),
      el('div', { className: 'access-total-wrap' }, el('div', { className: 'access-total' }, fmt(CANON.access30d)), el('div', { className: 'access-total-sub' }, 'alunos em 30 dias'))),
    el('div', { className: 'access-list' },
      // Escala relativa à maior faixa (como no original): a maior enche o trilho e as demais são proporcionais a ela.
      m.access30d.buckets.map((b, _i, all) => el('div', { className: 'access-row' },
        el('span', { className: 'alabel' }, b.label.replace('–', ' a ')),
        el('span', { className: 'access-bar' }, el('span', { style: 'width:' + Math.max(2, (b.count / Math.max(1, ...all.map((x) => x.count))) * 100).toFixed(1) + '%' })),
        el('span', { className: 'aval' }, fmt(b.count)),
        el('span', { className: 'apct' }, b.pct + '%')))));

  // Linha 3: Classificação de pontos (40%) | Atividade recente (60%)
  const rankBody = el('div', { className: 'rank-body' });
  let rankMode = 'points';
  const seg = el('div', { className: 'dash-seg', role: 'tablist', 'aria-label': 'Critério do ranking' });
  const drawRank = () => {
    const rows = RANK_TOP.map((st) => ({ name: st.name, href: profileHref(st), val: rankMode === 'points' ? st.points : Math.floor(st.points / 60) }))
      .sort((a, b) => b.val - a.val);
    const [first, ...rest] = rows;
    const unit = rankMode === 'points' ? 'pontos' : 'aulas';
    rankBody.replaceChildren(
      el('div', { className: 'rank-first' },
        el('span', { className: 'rank-first-av' }, el('span', { className: 'rank-first-in' }, initials(first.name)), el('span', { className: 'rank-medal' }, '1')),
        el('div', { className: 'rank-first-tx' }, el('a', { href: first.href, style: 'color:inherit;text-decoration:none' }, el('strong', {}, shortName(first.name))), el('span', {}, 'Lidera o ranking')),
        el('div', { className: 'rank-first-n' }, el('strong', {}, fmt(first.val)), el('span', {}, unit))),
      el('ol', { className: 'rank-rows', start: 2 },
        rest.map((r, i) => el('li', {},
          el('span', { className: 'rank-n' }, i + 2),
          avatarChip(r.name),
          el('a', { className: 'rank-name', href: r.href, style: 'color:inherit;text-decoration:none' }, shortName(r.name)),
          el('span', { className: 'rank-val' }, fmt(r.val))))));
    for (const b of seg.children) b.setAttribute('aria-selected', String(b.dataset.mode === rankMode));
  };
  for (const [mode, label] of [['points', 'Pontos'], ['classes', 'Classes']]) {
    seg.append(el('button', { type: 'button', role: 'tab', 'data-mode': mode, onclick: () => { rankMode = mode; drawRank(); } }, label));
  }
  drawRank();

  const ranking = el('section', { className: 'panel dash-rank' },
    el('div', { className: 'dash-card-head wrap' },
      el('h2', {}, 'Classificação de pontos'),
      el('div', { className: 'dash-card-tools' }, seg, headerLink('#/reports/interaction?r=ranking', 'Ver tudo'))),
    rankBody);

  const activity = el('section', { className: 'panel dash-activity' },
    el('div', { className: 'dash-card-head' }, el('h2', {}, 'Atividade recente'), headerLink('#/support/comments', 'Ver tudo')),
    el('ul', { className: 'act-list' },
      ACTIVITY.map((a) => {
        const c = a.type === 'comment';
        return el('li', { className: 'act-item ' + (c ? 'is-comment' : 'is-enroll') },
          el('span', { className: 'act-ic', 'aria-hidden': 'true' }, icon(c ? 'message-text' : 'user-plus', 15)),
          el('div', { className: 'act-tx' },
            el('p', {}, el('a', { href: profileHref(a.st), style: 'color:inherit;text-decoration:none' }, el('strong', {}, shortName(a.who))), c ? ' comentou sobre ' : ' se inscreveu em ', el('strong', {}, a.target)),
            el('p', { className: 'act-meta' }, avatarChip(a.who, 'xs'), el('span', {}, c ? 'Comentário' : 'Inscrição'), el('span', { className: 'dot' }, '·'), el('span', {}, relTime(a.at)))));
      })));

  // Novidades — largura total, 3 cards com capa
  const newsSec = el('section', { className: 'dash-news' },
    el('div', { className: 'dash-news-head' }, el('h2', {}, 'Novidades'), headerLink('#/news', 'Ver todas', true)),
    el('div', { className: 'misc-news-grid' }, NEWS.slice(0, 3).map((n) => newsCard(n))));

  container.append(head, top,
    el('div', { className: 'dash-mid' }, attention, access),
    el('div', { className: 'dash-bot' }, ranking, activity),
    newsSec);
}

