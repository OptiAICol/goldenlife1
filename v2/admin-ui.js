// Helpers de UI compartilhados pelas telas do painel admin (somente leitura para os módulos de tela).
export function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') n.className = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) n.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return n;
}
export const nf = new Intl.NumberFormat('pt-BR');
export const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const norm = (v) => (v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Iniciais = 1ª e ÚLTIMA palavra ("Vitória Xavier Campos" → "VC"), coerente com o nome curto "Vitória C.".
export const initials = (name) => { const w = (name || '?').split(/\s+/).filter(Boolean); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
export const avatar = (name) => el('span', { className: 'av', 'aria-hidden': 'true' }, initials(name));
export const head = (title, sub, ...actions) => el('div', { className: 'page-head' },
  el('div', {}, el('h1', {}, title), sub ? el('p', {}, sub) : null),
  actions.filter(Boolean).length ? el('div', { className: 'actions' }, ...actions) : null);
export const badge = (cls, label) => el('span', { className: 'badge ' + cls }, label);
export const loadMore = (label = 'Carregar mais') => el('div', { className: 'loadmore' }, el('button', { type: 'button' }, label));
export function table(headers, rows) {
  return el('div', { className: 'table-wrap' },
    el('table', {},
      el('thead', {}, el('tr', {}, headers.map((h) => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: headers.length }, el('div', { className: 'empty' }, 'Nenhum registro.'))))));
}

// Paginação PADRÃO de todas as listas do painel (igual ao original):
// "Mostrando X de Y <unidade>" · [Carregar mais resultados] · "Voltar ao topo".
// O botão some quando tudo já está na tela. onMore() deve aumentar a amostra e redesenhar.
export function pager({ shown, total, unit = 'resultados', onMore } = {}) {
  const wrap = el('div', { className: 'ui-pager' });
  const fmt = (n) => nf.format(n);
  const vis = Math.min(shown, total); // linhas realmente visíveis (o chamador pode passar shown > total)
  wrap.append(el('span', { className: 'ui-pager-count' }, `Mostrando ${fmt(vis)} de ${fmt(total)} ${unit}`));
  if (shown < total && typeof onMore === 'function') {
    wrap.append(el('button', { type: 'button', className: 'ui-pager-more', onclick: onMore }, 'Carregar mais resultados'));
  }
  if (vis > 10) {
    wrap.append(el('button', { type: 'button', className: 'ui-pager-top', onclick: () => {
      const v = document.querySelector('#admin-view');
      if (v && v.scrollHeight > v.clientHeight) v.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } }, '↑ Voltar ao topo'));
  }
  return wrap;
}
