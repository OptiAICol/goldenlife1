// Cliente da API de trilhas e regras de estrutura COMPARTILHADOS entre o editor (admin-content.js)
// e Conteúdo › Produtos (admin-scr-catalog.js). Um único lugar para chamadas, ids, renumeração,
// confirmações de progresso e rótulos de erro — os dois fluxos se comportam igual.

export const LOCALES = ['pt-br', 'en', 'es'];
export const LANGUAGE_NAMES = { 'pt-br': 'Português', en: 'English', es: 'Español' };
export const TRAIL_STATUS = { draft: 'Rascunho', published: 'Publicada', archived: 'Arquivada' };
// Em Conteúdo › Produtos a trilha é um PRODUTO: rótulos no masculino, como no original.
export const PRODUCT_STATUS = { draft: 'Rascunho', published: 'Publicado', archived: 'Arquivado' };
export const KIND_NAMES = { specialization: 'Especialização', era: 'Era' };
// Mesmo padrão do servidor (server.mjs → slugPattern).
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const SLUG_PATTERN_SOURCE = '[a-z0-9][a-z0-9\\-]{0,63}';

export const unique = () => crypto.randomUUID();
export const trailName = (t) => (t?.i18n?.['pt-br']?.name || '').trim() || t?.slug || '';
export const productsHref = (slug, module) => '#/content/products' + (slug ? '?trail=' + encodeURIComponent(slug) + (module ? '&module=' + module : '') : '');
export const editorHref = (slug, module) => '#/content/editor?trail=' + encodeURIComponent(slug) + (module ? '&module=' + module : '');
export const studentMapHref = (slug) => '/paths?view=map&trail=' + encodeURIComponent(slug);

// Nome → slug sugerido: sem acentos, minúsculo, hífens, até 64 caracteres.
export function slugify(name) {
  return String(name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64).replace(/-+$/, '');
}

/* ---------------- HTTP ---------------- */
// Escrita: header X-Golden-Admin + JSON (authorizedWrite no servidor). revision → If-Match.
export async function api(path, method = 'GET', body, revision, includeRevision = false) {
  const headers = method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-Golden-Admin': '1' };
  if (revision) headers['If-Match'] = revision;
  let response;
  try { response = await fetch(path, { method, headers, ...(method === 'GET' ? {} : { body: JSON.stringify(body ?? {}) }) }); }
  catch { throw new Error('Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.'); }
  let data;
  try { data = await response.json(); }
  catch { throw Object.assign(new Error('Resposta inválida do servidor (HTTP ' + response.status + '). Tente novamente.'), { status: response.status, errors: [] }); }
  if (!response.ok) throw Object.assign(new Error(data?.message || 'Solicitação falhou (HTTP ' + response.status + ').'), { status: response.status, errors: Array.isArray(data) ? data : [], code: data?.error });
  return includeRevision ? { data, etag: response.headers.get('etag'), lastPublishedLayout: response.headers.get('x-golden-last-published-layout') } : data;
}
export const fetchCatalog = () => api('/api/catalog?drafts=1');
export const fetchTrail = (slug) => api('/api/trails/' + encodeURIComponent(slug) + '?drafts=1', 'GET', undefined, undefined, true);
export const createTrail = (slug, kind) => api('/api/trails', 'POST', { slug, kind }, undefined, true);
export const saveTrail = (trail, etag) => api('/api/trails/' + encodeURIComponent(trail.slug), 'PUT', trail, etag, true);
export const reorderTrails = (slugs) => api('/api/catalog/order', 'PUT', { slugs });
export const archiveTrail = (slug) => api('/api/trails/' + encodeURIComponent(slug), 'DELETE');
export const restoreTrail = (slug) => api('/api/trails/' + encodeURIComponent(slug) + '/restore', 'POST', undefined, undefined, true);
export const deleteTrailPermanently = (slug) => api('/api/trails/' + encodeURIComponent(slug) + '?permanent=1', 'DELETE');
export const isConflict = (error) => [409, 428].includes(error?.status) && ['revision_conflict', 'revision_required'].includes(error?.code);

/* ---------------- Estrutura (mesmas regras do editor) ---------------- */
const emptyLocale = () => ({ title: '', steps: [] });
// Nova aula: id estável <slug>-m-<uuid>, número = maior + 1 (não desloca as demais), sempre rascunho.
export function newModule(trail, title = '') {
  const module = { id: trail.slug + '-m-' + unique(), number: Math.max(0, ...trail.modules.map((m) => m.number)) + 1, status: 'draft', i18n: Object.fromEntries(LOCALES.map((l) => [l, emptyLocale()])) };
  if (title) module.i18n['pt-br'].title = title;
  trail.modules.push(module);
  return module;
}
export function duplicateModule(trail, index) {
  const clone = structuredClone(trail.modules[index]);
  clone.id = trail.slug + '-m-' + unique();
  clone.status = 'draft';
  for (const loc of Object.values(clone.i18n)) for (const s of loc.steps) s.id = clone.id + '-s-' + unique();
  trail.modules.splice(index + 1, 0, clone);
  renumber(trail);
  return clone;
}
export function renumber(trail) { trail.modules.forEach((m, i) => { m.number = i + 1; }); }
export function move(items, index, offset) { [items[index], items[index + offset]] = [items[index + offset], items[index]]; }
export function moveModule(trail, index, offset) { move(trail.modules, index, offset); renumber(trail); }
export function removeModule(trail, index) { trail.modules.splice(index, 1); renumber(trail); }

/* ---------------- Confirmações de progresso (diálogo #progress-confirmation do admin.html) ---------------- */
export const PROGRESS_RISK = 'O progresso dos alunos é contado pela posição (número) dos módulos. Ao alterar a estrutura publicada, módulos podem aparecer como concluídos sem que o aluno os tenha feito.';
export function progressConfirmation(title, message, actionLabel) {
  const dialog = document.querySelector('#progress-confirmation');
  if (!dialog) return Promise.resolve(confirm(title + '?\n\n' + message));
  document.querySelector('#progress-confirm-title').textContent = title + '?';
  document.querySelector('#progress-confirm-message').textContent = message;
  document.querySelector('#progress-confirm-action').textContent = actionLabel;
  dialog.returnValue = '';
  return new Promise((resolve) => {
    const form = dialog.querySelector('form');
    const finish = (confirmed) => {
      form.removeEventListener('submit', onSubmit);
      dialog.removeEventListener('cancel', onCancel);
      dialog.close(confirmed ? 'confirm' : 'cancel');
      resolve(confirmed);
    };
    const onSubmit = (event) => { event.preventDefault(); finish(event.submitter?.value === 'confirm'); };
    const onCancel = (event) => { event.preventDefault(); finish(false); };
    form.addEventListener('submit', onSubmit);
    dialog.addEventListener('cancel', onCancel);
    dialog.showModal();
  });
}
// published: a trilha está (ou estava, no último salvamento) publicada.
export async function confirmModuleChange(published, action, actionLabel, { destructive = false, append = false } = {}) {
  if (published) {
    const message = append
      ? 'O progresso dos alunos é contado pela posição (número) dos módulos. O novo módulo ficará no fim como rascunho, sem deslocar os demais. Ao publicá-lo, o total de módulos aumentará.'
      : PROGRESS_RISK;
    return progressConfirmation(action, 'Esta trilha está publicada. ' + message, actionLabel);
  }
  return !destructive || confirm(action + '?');
}
// Republicar com outra ordem/conjunto de módulos publicados pede confirmação (mesmo hash do servidor).
export async function confirmRepublication(trail, savedStatus, lastPublishedLayout) {
  if (trail.status !== 'published' || savedStatus === 'published' || lastPublishedLayout === 'none') return true;
  const layout = JSON.stringify(trail.modules.filter((m) => m.status === 'published').map((m) => [m.id, m.number]));
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(layout));
  const hash = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
  if (hash === lastPublishedLayout) return true;
  const known = lastPublishedLayout && lastPublishedLayout !== 'unknown';
  const reason = known ? 'A ordem ou o conjunto de módulos publicados mudou desde a última publicação.' : 'Não foi possível verificar a estrutura da última publicação.';
  return progressConfirmation('Republicar esta trilha', reason + ' ' + PROGRESS_RISK, 'Republicar mesmo assim');
}

/* ---------------- Erros 422 legíveis ---------------- */
const ERROR_LABELS = { name: 'Nome', category: 'Categoria', signature: 'Assinatura', title: 'Título', steps: 'Etapas', modules: 'Módulos', content: 'Conteúdo', question: 'Pergunta', sentence: 'Frase', answers: 'Respostas', options: 'Alternativas', correctIndex: 'Resposta correta', status: 'Status', order: 'Ordem', slug: 'Slug', image: 'Imagem', accent: 'Cor de destaque', quiz: 'Checkpoint' };
export function errorLabel(trail, path) {
  const parts = String(path || '').split('.').filter(Boolean), result = [];
  for (let i = 0; i < parts.length; i++) {
    const key = parts[i], next = parts[i + 1];
    if (key === 'modules' && /^\d+$/.test(next)) { result.push('Módulo ' + (trail?.modules?.[Number(next)]?.number ?? Number(next) + 1)); i++; }
    else if (key === 'i18n' && LANGUAGE_NAMES[next]) { result.push(next); i++; }
    else if (key === 'steps' && /^\d+$/.test(next)) { result.push('Etapa ' + (Number(next) + 1)); i++; }
    else if (['answers', 'options'].includes(key) && /^\d+$/.test(next)) { result.push((key === 'answers' ? 'Lacuna ' : 'Alternativa ') + (Number(next) + 1)); i++; }
    else result.push(ERROR_LABELS[key] || key);
  }
  return result.join(' · ') || 'Trilha';
}
// Primeiro módulo citado nos erros (para abrir o editor direto nele).
export function errorModuleNumber(trail, errors) {
  for (const e of errors || []) {
    const m = String(e.path).match(/^\.modules\.(\d+)/);
    if (m && trail?.modules?.[Number(m[1])]) return trail.modules[Number(m[1])].number;
  }
  return null;
}

/* ---------------- Recado entre telas (sobrevive à troca de rota, que limpa o #notice) ---------------- */
let flash = '';
export const setFlash = (text) => { flash = text; };
export const takeFlash = () => { const t = flash; flash = ''; return t; };
// Último pedaço do breadcrumb (nome da trilha) — o Shell escuta e atualiza.
export const announceCrumb = (label) => document.dispatchEvent(new CustomEvent('admin:crumb', { detail: { label } }));

/* ---------------- Edição pendente no editor (para Produtos não gravar por cima) ----------------
   O editor registra a trilha com alterações não salvas nesta sessão e uma função para descartá-las. */
let pending = null; // { slug, discard }
export function setPendingEdit(slug, discard) { pending = slug ? { slug, discard } : null; }
export const pendingEditFor = (slug) => pending?.slug === slug;
export function discardPendingEdit(slug) { if (pending?.slug === slug) { const fn = pending.discard; pending = null; fn?.(); } }
