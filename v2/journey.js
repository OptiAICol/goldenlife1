import { sound } from './sound.js';

const asset = (file) => `/assets/${file}`;
const sail = (css = '') => `<img class="${css}" src="${asset('journey-sail.svg')}" alt="">`;
const artwork = {
  // El vuelo de Nia (2026-12-17): las 4 etapas de Nia en lugar de las eras de la demo.
  fire: 'vuelo-nivel1.png', agriculture: 'vuelo-nivel2.png', steam: 'vuelo-nivel3.png', future: 'vuelo-nivel4.png',
};
const eraOrder = ['fire', 'agriculture', 'steam', 'future'];
// Keep the public-player reservation aligned with server.mjs, including
// internal course IDs, route/static namespaces and the legacy visual alias.
const reservedTrailSlugs = new Set([
  ...eraOrder,'visual','ai','ascension','freelance',
  'store','profile','paths','certificates','medals','practice','assistentes','freelancer',
  'meus-desafios','auth','ajuda-acesso','404','login','admin','api','assets','fonts','i18n','constructor',
]);
export const isPublicTrailSlug = slug => typeof slug==='string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(slug) && !reservedTrailSlugs.has(slug);
const earlyXP = { fire: 95, agriculture: 110, steam: 155, future: 200 };
const featured = 'midjourney';
const reward = 15; // AI_TRAIL_COMPLETE in the reference bundle, awarded once per trail.
const era1Marks = [
  [52.07, 12.05, 53.91, 10.63, 'play'],
  [54.63, 26.04, 58.94, 25.16, 'star'],
  [44.24, 37.28, 38.83, 36.88, 'star'],
  [50.05, 50.37, 50, 50.3, 'book'],
  [55.88, 63.67, 61.45, 64.4, 'star'],
  [45.48, 74.9, 41.06, 76.1, 'star'],
  [47.98, 88.76, 46.1, 90.8, 'star'],
];
const era1Road = 'M84.9995 72 C137.823 106.783 211.776 197.277 84.9995 281 C31.4212 315.783 -43.5883 406.277 84.9995 490 C137.823 524.783 211.776 615.277 84.9995 699 C31.4212 733.783 -43.5883 824.277 84.9995 908';
const era1Scenes = [
  [1, 30, 16, 16, 42], [2, 67, 15, 13, 54], [4, 8, 32, 22, 92],
  [6, 64, 36, 11, 46], [8, 75, 39, 12, 50], [7, 67, 58, 20, 84],
  [6, 20, 60, 20, 46], [8, 56, 80, 14, 58], [5, 14, 85, 10, 42],
];
const markIcons = {
  play: '<path d="M7 4.8c0-1.4 1.4-2.3 2.7-1.7l12 6.1a2 2 0 0 1 0 3.6l-12 6.1A1.9 1.9 0 0 1 7 17.2z"/>',
  book: '<path d="M12 5c-3.5-2.4-7.7-2.5-11 0v14c3.3-2.5 7.5-2.4 11 0 3.5-2.4 7.7-2.5 11 0V5c-3.3-2.5-7.5-2.4-11 0Zm-.5.2h1v12.3h-1z" fill-rule="evenodd"/>',
  star: '<path d="m12 2 3 6.1 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z"/>',
  trophy: '<path d="M5 3h14v2h4v4a6 6 0 0 1-5.6 6 7 7 0 0 1-4.2 2.8V20h3.4v2H7.4v-2h3.4v-2.2A7 7 0 0 1 6.6 15 6 6 0 0 1 1 9V5h4zm0 4H3v2c0 1.7 1 3 2.5 3.6A7 7 0 0 1 5 10zm14 0v3c0 .9-.2 1.8-.5 2.6A4 4 0 0 0 21 9V7z"/>',
  check: '<path d="m9.5 16.5-4-4 1.7-1.7 2.3 2.3 7.4-7.4 1.7 1.7z"/>',
};
const extraIcons = {
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>',
  mountain: '<path d="m2.5 20 6-16 4.3 7.4 4.4-4.8L22 20z"/>',
  book: '<path d="M12 6c-3-2.5-6.5-3-10-1.5v14c3.5-1.5 7-1 10 1.5 3-2.5 6.5-3 10-1.5v-14c-3.5-1.5-7-1-10 1.5zm0 0v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bulb: '<path d="M9 18h6m-5 3h4M9 15v-1a6 6 0 1 1 6 0v1"/>',
  quote: '<path d="M9 5H5a2 2 0 0 0-2 2v5h4c0 3-1 4-3 5l1 3c4-1 6-4 6-9V7a2 2 0 0 0-2-2Zm11 0h-4a2 2 0 0 0-2 2v5h4c0 3-1 4-3 5l1 3c4-1 6-4 6-9V7a2 2 0 0 0-2-2Z"/>',
  send: '<path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14"/>',
  star: '<path d="m12 2 3 6.1 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
};
const brand = `<span class="journey-brand-mark" role="img" aria-label="Ingenia"></span>`;
const promptFeatures = [
  /(?:^|\s)\/imagine\b/,
  /\b(?:estilo|style|aquarela|acuarela|watercolou?r|fotorrealist[ao]|photorealistic|pintura|painting|arte digital|digital art|anime)\b/,
  /\b(?:luz|iluminacao|iluminacion|light(?:ing)?|golden hour|soft box|chiaroscuro|claroscuro|neon|contraluz)\b/,
  /(?:^|\s)--ar\s+[1-9]\d*\s*:\s*[1-9]\d*\b/,
];
// V2: elementos que Nia revisa en el desafío final (además del sujeto), sobre el texto sin tildes y en minúsculas.
const challengeFeatures = [
  /\b(?:estilo|style|fotograf\w*|photo\w*|ilustra\w*|illustration|cinematogr\w*|cinematic|realist\w*|caricatura|cartoon|pintura|painting|oleo|oil|acuarela|aquarela|watercolou?r|arte digital|digital art|anime|3d|editorial|minimalist\w*)\b/,
  /\b(?:luz|luces|iluminac\w*|light\w*|hora dorada|hora dourada|golden hour|atardecer|amanecer|por do sol|sunset|sunrise|soft box|caja de luz|caixa de luz|claroscuro|claro-escuro|chiaroscuro|neon|contraluz|backlight)\b/,
  /\b(?:composic\w*|composition|plano|plan[ao] geral|angulo|angle|vista|view|encuadre|enquadramento|framing|close.?up|primer plano|panoram\w*|cenital|top.?down|tercios|tercos|thirds|shot|simetric\w*|symmetric\w*)\b/,
  /\b(?:colou?rs?|colores|cores|paleta|palette|tonos|tons|tones|dorad[oa]s?|azul|blue|roj[oa]s?|red|vermelh[oa]|verde|green|vibrant\w*|pastel|calid[oa]s|quentes|warm colou?rs)\b/,
  /(?:--ar\s*\d+\s*:\s*\d+|\b\d{1,2}:\d{1,2}\b|\bhorizontal\b|\bvertical\b|\bcuadrad[oa]\b|\bquadrad[oa]\b|\bsquare\b)/,
];
const pad = (number) => String(number).padStart(2, '0');
const picture = (file, css = '') => `<img class="${css}" src="${asset(file)}" alt="">`;
const visualScene = (instance) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270" class="ai-trail-scene" aria-hidden="true">
  <defs><radialGradient id="halo-${instance}" cx=".51" cy=".45" r=".51"><stop stop-color="#bab7b6"/><stop offset=".67" stop-color="#e7e4df"/><stop offset="1" stop-color="#f8f5ef" stop-opacity="0"/></radialGradient></defs>
  <ellipse class="ait-aura" cx="183" cy="123" rx="134" ry="128" fill="url(#halo-${instance})" opacity=".78"/>
  <ellipse cx="180" cy="239" rx="137" ry="15" fill="#ede7db"/>
  <path d="M51 239h258M70 252h40m16 0h43m16 0h36m17 0h46" stroke="#e2dacb" stroke-width="3" stroke-linecap="round"/>
  <g class="ait-tilt-l"><rect x="34" y="88" width="83" height="70" rx="10" fill="var(--gold-wash)" stroke="#b6b6b6" stroke-width="3"/>
  <rect x="42" y="96" width="67" height="54" rx="5" fill="#e5e5e4"/>
  <circle class="ait-pop" cx="61" cy="112" r="7" fill="#919293"/>
  <path d="m44 145 22-21 14 13 12-11 17 19Z" fill="#a3a4a4"/>
  </g><g class="ait-tilt-r"><g transform="rotate(-7 96 170)">
    <rect x="66" y="145" width="59" height="50" rx="9" fill="var(--gold-wash)" stroke="#c1c0be" stroke-width="3"/>
    <path d="M77 182c11-18 26-19 38-2" fill="none" stroke="#404247" stroke-width="5" stroke-linecap="round"/>
  </g></g>
  <g fill="none" stroke="#151515" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(135 97) scale(.88 .86)">
    <path d="M16 4c16 26 12 47 0 64 15-10 32-11 50-3C62 42 46 19 16 4Z"/>
    <path d="M44 14c25 14 37 34 43 51-5-2-9-3-13-2-5-20-15-34-30-49Z"/>
    <path d="m10 74 82-6c-8 8-19 14-29 17M10 74l5 6M3 85c6 0 9-7 15-7s8 7 15 7 9-7 15-7 9 7 15 7 9-7 15-7 9 7 17 7"/>
  </g>
  <g class="ait-float"><path d="M239 150c3-28 24-44 47-38 19 5 33 24 28 40-5 17-24 15-29 23-5 9 7 12 0 19-7 7-22 2-32-8-10-11-15-24-14-36Z" fill="var(--gold-wash)" stroke="#b9b9ba" stroke-width="3"/>
  <circle cx="261" cy="135" r="7" fill="#757678"/><circle cx="285" cy="128" r="6" fill="#a0a0a2"/><circle cx="298" cy="149" r="5.5" fill="#b0b0b2"/><circle cx="259" cy="162" r="5.5" fill="#c4c4c4"/>
  </g><g class="ait-swing"><path d="M252 185 241 222" stroke="#9d9d9f" stroke-width="11" stroke-linecap="round"/><path d="m241 218-1 4" stroke="#68696d" stroke-width="14" stroke-linecap="round"/>
  </g><path d="m45 50 4 10 10 4-10 4-4 10-4-10-10-4 10-4Zm272 20 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#a6a4a5"/>
  <circle cx="283" cy="45" r="4" fill="#b5b4b4"/><circle cx="79" cy="221" r="3.5" fill="#d8d4cf"/>
</svg>`;
const fit = (number, min, max) => Math.min(max, Math.max(min, number));

export function createJourney({ app, dict, state, save, icon, escapeHTML, format, name, initials, avatarPhoto, level, dayInfo, setRoute, animateDialogClose, viewTrailCertificate, issueTrailCertificate, hasTrailCertificate, reconcileTrailCertificates }) {
  const copy = () => dict().journey;
  const query = () => new URLSearchParams(location.search);
  const locationRoute = () => location.pathname.replace(/\/$/, '');
  let catalogData = null;
  const trailCache = new Map();
  let requestVersion = 0;
  let catalogSelectionVersion = 0;
  let trail = null;
  let moduleIndex = 0;
  let steps = [];
  let marks = [];
  let road = '';
  let roadProgress = 0;
  const normalizeSlug = (id) => id === 'visual' ? featured : id;
  const courseOrder = () => [...eraOrder, ...(catalogData?.map(item => item.slug) ?? [])];
  const catalogRecord = (id) => catalogData?.find(item => item.slug === id);
  const fetchTrailData = async (id, language = state.lang) => {
    if (!isPublicTrailSlug(id)) throw Object.assign(new Error('Invalid trail slug'),{status:404});
    const response = await fetch(`/api/trails/${encodeURIComponent(id)}`, {cache:'no-store'});
    if (!response.ok) throw Object.assign(new Error(String(response.status)), {status:response.status});
    const data = await response.json();
    if (data.slug!==id || !Array.isArray(data.modules) || !data.i18n?.[language] || data.modules.some(module=>!module.i18n?.[language])) throw new Error('Invalid trail');
    reconcileTrailCertificates([data]);
    return data;
  };
  const fetchCatalog = async () => {
    const response = await fetch('/api/catalog', {cache:'no-store'});
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    if (!Array.isArray(data.trails)) throw new Error('Invalid catalog');
    const records = data.trails.filter(item => item.kind === 'specialization' && item.status === 'published' && isPublicTrailSlug(item.slug)).sort((a,b)=>a.order-b.order);
    // A progressed course may have had modules published or removed since the
    // catalog metadata was read. Reconcile before displaying its progress or
    // certificate eligibility. Do not download every full lesson pack for a
    // new learner: the public catalog is authoritative for untouched courses.
    const language = state.lang;
    const selected = normalizeSlug(query().get('course'));
    await Promise.allSettled(records.filter(item=>(state.progress[item.slug]??0)>0 || item.slug===selected).map(async item=>{
      const detail = await fetchTrailData(item.slug,language);
      trailCache.set(item.slug,detail);
    }));
    for (const item of records) if (trailCache.has(item.slug)) item.moduleCount = trailCache.get(item.slug).modules.length;
    reconcileTrailCertificates(records);
    return catalogData = records;
  };
  const available = (id) => Boolean(catalogRecord(id));
  const slug = () => normalizeSlug(query().get('trail') || featured);
  const completed = (id = slug()) => Math.max(0, Math.min(state.progress[id] ?? 0, (id === trail?.slug ? trail.modules.length : catalogRecord(id)?.moduleCount) ?? Infinity));
  const moduleData = () => trail.modules[moduleIndex].i18n[state.lang];
  const trailLocale = () => trail?.i18n[state.lang];
  const moduleNumber = () => trail.modules[moduleIndex].number;
  const moduleCompleted = () => moduleIndex < completed();
  // 2026-12-14: la misión 1 de MidJourney ya no usa el diseño antiguo (documento de Mayra): misma interfaz que el resto.
  const approvedMJ = () => false;
  const moduleLabel = () => trailLocale()?.labels?.module ?? copy().module.split(' ')[0];
  const progress = () => {
    const modules = (state.trailJourney ??= Object.create(null))[slug()] ??= Object.create(null);
    const entry = modules[moduleNumber()] ??= Object.create(null);
    return entry[state.lang] ??= { stage: Object.keys(entry).length && Object.values(trail.modules[moduleIndex].i18n).some(locale => locale.steps.length + Number(locale.steps[0]?.type === 'text' && locale.steps[0].content.split(/\n{2,}/).filter(Boolean).length > 1) !== total()) ? 1 : Math.min(total(), Math.max(1, ...Object.values(entry).map(locale => locale.stage ?? 1))), activities: Object.create(null), tutorPrompts: [] };
  };
  const safeAccent = () => 'var(--accent)';
  const progressAccent = () => 'var(--accent)';
  const trailArt = (item, css = '') => item.slug === featured ? sail(css) : item.image ? picture(encodeURIComponent(item.image), css) : `<span class="${css} journey-trail-initials" aria-hidden="true">${escapeHTML(Array.from(item.i18n[state.lang].name)[0] ?? '')}</span>`;
  const mapGeometry = (count) => {
    // Reference: TrailModulePageTemplate, 169 x 980 curve; markers equally
    // spaced by arc length with 28 units of end padding.
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', era1Road);
    const length = path.getTotalLength();
    const padding = Math.min(28, length * .25);
    const scaleX = 760 / 980 * .94;
    const scaleY = 760 / 980 * .934;
    const offsetY = 24.5;
    const done = completed();
    roadProgress = done === 0 ? 0 : done >= count || count === 1 ? 1 : (padding + (length - 2 * padding) * done / (count - 1)) / length;
    marks = Array.from({length: count}, (_, index) => {
      const point = path.getPointAtLength(count === 1 ? length / 2 : padding + (length - 2 * padding) * index / (count - 1));
      return [398 + (point.x - 84.5) * scaleX, offsetY + point.y * scaleY, index === count - 1 ? 'trophy' : index === 0 ? 'play' : index % 2 ? 'book' : 'star'];
    });
    // Same curve, transformed into the board's coordinate system.
    road = era1Road.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${398 + (Number(x) - 84.5) * scaleX} ${offsetY + Number(y) * scaleY}`);
  };
  const url = (path, params = {}) => {
    const target = new URLSearchParams(params);
    if (query().has('lang')) target.set('lang', query().get('lang'));
    return path + (target.size ? `?${target.toString()}` : '');
  };
  const catalogUrl = (id = featured) => url('/paths', id === 'fire' ? {} : { course: id });
  const mapUrl = (id = slug()) => url('/paths', { view: 'map', trail: id });
  const era1MapUrl = () => url('/paths', { view: 'map', trail: 'ascension-m1' }); // V2: Ascensión IA · Módulo 1 nuevo
  // V2 (2026-12-14): cada etapa de Ascensión IA abre su ruta propia (7 días cada una).
  const eraTrail = { fire: 'ascension-m1', agriculture: 'ascension-m2', steam: 'ascension-m3', future: 'ascension-m4' };
  const isEra = (id) => Object.hasOwn(eraTrail, id);
  const eraMapUrl = (id) => url('/paths', { view: 'map', trail: eraTrail[id] });
  const era1LessonUrl = (day = 1) => url('/practice', { course: 'fire', day });
  const era1Completed = () => fit(state.progress['ascension-m1'] ?? 0, 0, 7);
  const eraDone = id => fit(state.progress[eraTrail[id]] ?? 0, 0, 7);
  const era1Copy = () => dict().era1;
  const libraryUrl = () => url('/paths', { view: 'library' });
  const playerUrl = (module = 1, step) => url('/practice', step === undefined ? { trail: slug(), module } : { trail: slug(), module, step });
  const glyph = (name) => name === 'refresh' ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 8a8 8 0 1 0 0 8 M20 3v5h-5"/></svg>' : extraIcons[name]
    ? `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${extraIcons[name]}</svg>`
    : icon(name);
  const control = (label, action, value = '', css = '', inner = label) => `<button type="button" class="${css}" data-journey-action="${action}" data-value="${value}"${label ? ` aria-label="${escapeHTML(label)}"` : ''}>${inner}</button>`;
  const routeLink = (label, href, css, inner = label) => `<a data-route href="${escapeHTML(href)}" class="${css}"${label ? ` aria-label="${escapeHTML(label)}"` : ''}>${inner}</a>`;
  const total = () => steps.length;
  const stage = () => {
    const requested = Number(query().get('step') || (moduleCompleted() ? 1 : progress().stage));
    return Number.isInteger(requested) ? fit(requested, 1, Math.min(total(), moduleCompleted() ? total() : progress().stage)) : 1;
  };
  const meter = (done, max, label = copy().progress) => `<span class="journey-meter"><progress class="sr-only" aria-label="${label}" value="${done}" max="${Math.max(1,max)}"></progress><i aria-hidden="true" style="width:${done / Math.max(1,max) * 100}%"></i></span>`;
  let lastStage;
  let playerLanguage;
  let playerIdentity;
  let expandedMark = null;
  let expandedEraMark = null;
  let eraSidebarOpen = true;
  let progressOpen = true;
  let practiceOrder = [];
  let tutorTimer;
  let tutorTyping = false;
  let pendingLevelUp = null;

  function header(view, step) {
    const d = copy();
    const eraMap = view === 'era1';
    const eraLesson = view === 'era1-lesson';
    const era = era1Copy();
    const section = eraMap || eraLesson ? '' : view === 'map' ? `${escapeHTML(trailLocale().name)} · ${completed()}/${marks.length} ${escapeHTML(moduleLabel().toLowerCase())}` : view === 'library' ? d.library : escapeHTML(trailLocale()?.name ?? '');
    const catalog = view === 'catalog';
    const previousUrl = eraMap ? catalogUrl('fire') : eraLesson ? era1MapUrl() : catalog ? url('/') : view === 'map' || view === 'library' ? catalogUrl(view === 'map' ? slug() : featured) : mapUrl();
    const player = view === 'player';
    const dayLabel = player && !approvedMJ() ? `<span class="journey-player-module-label">${escapeHTML(moduleLabel())} ${moduleNumber()}/${trail.modules.length}</span>` : '';
    const progressValue = step;
    const progressPosition = (number) => player && total()===1 ? 100 : (number - 1) / Math.max(1,total()-1) * 100;
    const label = step === 1 ? d.opening : format(d.step, { step, total: total() });
    const firstStrip = lastStage === undefined;
    const from = lastStage === undefined ? progressPosition(progressValue) : progressPosition(lastStage);
    if (player) lastStage = progressValue;
    else lastStage = undefined;
    return `<header class="journey-header ${catalog ? 'journey-header-wide' : ''}">
      <div class="journey-header-row">
        ${routeLink(catalog || view === 'library' ? d.home : dict().back, previousUrl, 'journey-round journey-header-back', glyph(catalog || view === 'library' ? 'home' : 'left'))}
        <span class="journey-brand">${brand}<b>${dict().reference.brand}</b></span>
        ${catalog ? routeLink(d.library,libraryUrl(),'journey-library-button',`${glyph('book')} <span>${d.library}</span>`) : `<span class="journey-header-context">${section}</span>`}
        ${eraLesson ? control(era.glossary,'era-glossary','','journey-round era1-glossary','<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h8l4 4v14H6z M14 3v5h4 M9 11h6 M9 15h3"/></svg>') : ''}
        ${eraLesson && era.lesson.listen && 'speechSynthesis' in window ? control(era.lesson.listen,'era-listen','','era1-listen',`${glyph('volume')} <span>${era.lesson.listen}</span>`) : ''}
        <button type="button" class="journey-round journey-theme" data-action="theme" title="${escapeHTML(dict().theme)}" aria-label="${escapeHTML(dict().theme)}" aria-pressed="${state.theme==='dark'}">${icon(state.theme==='dark'?'moon':'sun')}</button>
        ${routeLink('', url('/profile'), 'journey-user', `<span class="journey-avatar" aria-hidden="true">${avatarPhoto() || initials()}</span><span class="journey-user-details"><b>${name()}</b><small>${state.lang==='pt-br'?'Nível':dict().level} ${level()} ${meter(state.xp % 80, 80, 'XP')}</small></span>`)}
      </div>
      ${eraLesson ? `<div class="journey-player-progress"><b>${era.lesson.label}</b><div class="journey-player-track" style="--position:0%;--previous:0%"><progress class="sr-only" aria-label="${era.lesson.label}" value="0" max="1"></progress><span class="journey-player-fill"><i></i></span></div></div>` : player ? `<div class="journey-player-progress ${firstStrip ? 'motion-first' : ''}">${dayLabel}<b>${label}</b><div class="journey-player-track" style="--position:${progressPosition(progressValue)}%;--previous:${from}%"><progress class="sr-only" aria-label="${label}" value="${total()===1?1:progressValue-1}" max="${Math.max(1,total() - 1)}"></progress><span class="journey-player-fill"><i></i></span></div></div>` : ''}
    </header>`;
  }

  function catalogEntry(id) {
    const item = catalogRecord(id);
    if (item) {
      const { name, category, signature } = item.i18n[state.lang];
      return { title: escapeHTML(name), initial: escapeHTML(Array.from(name)[0] ?? ''), category: escapeHTML(category), detail: escapeHTML(signature), goal: trailCache.get(id)?.modules.length ?? item.moduleCount,
        spec: true, soon: false, image: item.image ? encodeURIComponent(item.image) : null, accent: safeAccent(item.accent) };
    }
    const era = eraOrder.indexOf(id);
    const [category, title, detail, goal] = dict().reference.eras[era];
    return { category, title, detail, goal, soon: false, spec: false, image: artwork[id] };
  }

  function catalogTag(id, inHero = false) {
    const d = copy();
    const { soon, spec } = catalogEntry(id);
    if(spec) return `<span class="journey-tag journey-tag-special">${glyph('layers')} ${dict().reference.specialization}</span>`;
    if(isEra(id)) { const n = eraDone(id); return `<span class="journey-tag journey-tag-current">${n >= 7 ? '✓ Completado' : n > 0 ? dict().reference.inProgress : (dict().reference.certificateAvailable ?? 'Disponible')}</span>`; }
    return `<span class="journey-tag">${glyph('lock')} ${soon ? d.soon : d.locked}</span>`;
  }

  function catalogBadge(id, index, css = 'journey-catalog-badge') {
    if (id === featured) return `<span class="${css}">${sail()}</span>`;
    if (id === 'gemini' && catalogRecord(id)?.image === 'r6-gemini-scene.webp') return `<span class="${css} journey-gemini-mark" aria-hidden="true">${picture('pack-gemini.webp')}</span>`;
    if(available(id)) return `<span class="${css}">${trailArt(catalogRecord(id))}</span>`;
    return `<span class="${css} journey-number ${id==='fire'?'journey-number-current':''}" aria-hidden="true">${index + 1}</span>`;
  }

  const catalogLock = (label) => `<span class="journey-card-lock"><i>${glyph('lock')}</i>${label}</span>`;

  const heroGo = id => (isEra(id) ? eraDone(id) : completed(id)) > 0 ? copy().continue : 'Empezar';
  function catalogHero(id) {
    const d = copy();
    const item = catalogEntry(id);
    const isAvailable = available(id) || isEra(id);
    return `<section class="journey-hero" data-course="${escapeHTML(id)}" ${item.spec ? `style="--trail-accent:${item.accent}"` : ''} aria-labelledby="journey-feature-title">
      <div class="journey-hero-art">
        <div class="journey-hero-media${isAvailable || item.spec ? '' : ' is-locked'}">${!item.image?`<span class="journey-gamma-art" aria-hidden="true">${item.initial ?? escapeHTML(Array.from(item.title)[0] ?? '')}</span>`:(id===featured&&item.image==='journey-midjourney.svg'?visualScene('hero'):picture(item.image))}${isAvailable||item.spec?'':catalogLock(d.locked)}</div>
        ${catalogBadge(id, courseOrder().indexOf(id), 'journey-hero-badge')}
      </div>
      <div class="journey-hero-text">${catalogTag(id, true)}
        <h2 id="journey-feature-title">${item.title}</h2><p class="journey-category">${item.category}</p>
        ${item.detail ? `<p class="journey-hero-description">${item.detail}</p>` : ''}
        ${isAvailable || item.spec ? `<div class="journey-hero-meta">${isEra(id)?`<span>${glyph('layers')} 7 misiones</span><span>${glyph('compass')} ${dict().reference.pace ?? 'A tu ritmo'}</span>`:`<span>${glyph('layers')} ${format(d.modules, { count: item.goal ?? 7 })}</span><span>${glyph('compass')} ${dict().reference.pace}</span>`}</div>
          <div class="journey-hero-progress">${meter(item.spec?completed(id):eraDone(id), item.goal??7)} <b>${item.spec?completed(id):eraDone(id)}/${item.goal??7}</b></div>` : ''}
      </div>
      ${isAvailable ? `${id===featured?sail('journey-hero-watermark'):''}${routeLink(heroGo(id), isEra(id)?eraMapUrl(id):mapUrl(id), 'journey-3d journey-feature-continue', `${heroGo(id)} ${glyph('right')}<i class="ai-pixel" aria-hidden="true"></i><i class="ai-pixel" aria-hidden="true"></i><i class="ai-pixel" aria-hidden="true"></i><i class="ai-pixel" aria-hidden="true"></i>`)}` : `<button type="button" class="journey-feature-locked" data-journey-action="blocked-course" aria-disabled="true">${glyph('lock')} ${d.soon}</button>`}
    </section>`;
  }

  function catalogCard(id, current, index) {
    const d = copy();
    const item = catalogEntry(id);
    const specialization = item.spec || isEra(id);
    return `<li class="journey-catalog-item ${id === featured ? 'journey-catalog-divider' : ''}">
      <button type="button" data-journey-action="select-course" data-value="${escapeHTML(id)}" ${item.spec ? `style="--trail-accent:${item.accent}"` : ''} class="journey-course-card ${current === id ? 'is-selected' : ''}" aria-pressed="${current === id}">
        <span class="journey-card-art ${specialization ? 'is-special' : 'is-locked'}">${!item.image?`<span class="journey-gamma-art" aria-hidden="true">${item.initial ?? escapeHTML(Array.from(item.title)[0] ?? '')}</span>`:(id===featured&&item.image==='journey-midjourney.svg'?visualScene('card'):picture(item.image))}
          ${specialization ? '' : catalogLock(d.locked)}
        </span>
        ${catalogBadge(id, index)}
        <span class="journey-card-copy"><span class="journey-category journey-category-${escapeHTML(id)}">${item.category}</span>
          <strong>${item.title}</strong>${item.detail ? `<span class="journey-card-detail">${item.detail}</span>` : ''}
          <span class="journey-card-meta">${catalogTag(id, specialization)}
            ${item.spec ? `<span>${glyph('layers')} ${completed(id)}/${item.goal}</span>` : isEra(id) ? `<span>${glyph('layers')} ${eraDone(id)}/7</span>` : ''}
          </span>
        </span>
      </button>
    </li>`;
  }

  // «Continúa donde lo dejaste»: el primer nivel sin terminar, con su imagen de Nia y su avance real.
  function resumeCard() {
    const h = dict().reference.hero, eras = dict().reference.eras;
    const i = Math.max(0, eraOrder.findIndex(e => eraDone(e) < 7)), id = eraOrder[i < 0 ? 3 : i], n = eraDone(id);
    const level = (eras[eraOrder.indexOf(id)]?.[0] ?? '').split('·');
    const text = n === 0 ? (i === 0 ? 'Empieza por la primera misión. Son pocos minutos y a tu ritmo.' : '¡Ya terminaste el nivel anterior! Te espera el siguiente.') : n >= 7 ? '¡Completaste los cuatro niveles!' : `Llevas ${n} de 7 misiones. ¡Sigue así!`;
    return `<article class="ascension-resume"><header><span>${glyph('spark')} ${h.resumeLabel}</span><span>${escapeHTML((level[0] ?? '').trim())}</span></header>${picture(artwork[id])}<div class="ascension-resume-body"><h2>${escapeHTML((level[1] ?? '').trim().toLowerCase().replace(/^./, c => c.toUpperCase()))} <small>${n}<span>/7</span></small></h2><span>${h.progress}</span><div class="ascension-segments" role="progressbar" aria-label="${h.progress}" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${n}">${Array.from({length:7},(_,k)=>`<i class="${k<n?'done':k===n?'current':''}"></i>`).join('')}</div><p>${text}</p>${routeLink(n ? h.resume : 'EMPEZAR', eraMapUrl(id),'ascension-resume-button',`${glyph(n ? 'refresh' : 'right')} ${n ? h.resume : 'EMPEZAR'}`)}</div></article>`;
  }

  function catalog(id) {
    const d = copy();
    const r = dict().reference, h=r.hero;
    return `<div class="ascensao-navbar-wrap"><div class="ascensao-navbar-inner">${header('catalog')}</div></div>
      <main id="main" class="journey-wrap journey-catalog" tabindex="-1">
        <section class="ascension-hero"><div class="ascension-copy"><span class="ascension-kicker">● ${h.eyebrow}</span><h1>${h.title}</h1><div class="ascension-accent"></div><p>${h.description}</p><div class="ascension-stats">${h.stats.map(([value,label],i)=>`<div>${glyph(['calendar','layers','compass'][i])}<span><b>${value}</b><small>${label}</small></span></div>`).join('')}</div>${routeLink(h.continue,eraMapUrl(eraOrder.find(e => eraDone(e) < 7) ?? 'future'),'journey-3d ascension-cta',`${glyph('spark')} ${h.continue} →<i class="ai-pixel" aria-hidden="true"></i><i class="ai-pixel" aria-hidden="true"></i><i class="ai-pixel" aria-hidden="true"></i><i class="ai-pixel" aria-hidden="true"></i>`)}</div><div class="ascension-resume-stack">${resumeCard()}</div></section>
        <div class="journey-divider ascension-divider" aria-hidden="true"><span>🪶</span></div>
        <div class="journey-heading"><span aria-hidden="true">🗺️</span><div><p>${r.heading}</p><h1>${r.modules}</h1></div></div>
        <div id="journey-feature">${catalogHero(id)}</div>
        <section class="journey-carousel" aria-label="${d.title}">
          <ul class="journey-track" id="journey-track">${courseOrder().map((course, i) => catalogCard(course, id, i)).join('')}</ul>
          ${control(d.previous, 'scroll', '-1', 'journey-round journey-arrow journey-arrow-prev', glyph('collapse'))}
          ${control(d.next, 'scroll', '1', 'journey-round journey-arrow journey-arrow-next', glyph('collapse'))}
        </section>
      </main>`;
  }

  function libraryPage() {
    const r=dict().reference, d=copy();
    const c=r.library;
    const done=state.progress.ai??0;
    const libraryEras=r.libraryEras;
    return `${header('library')}<main class="journey-wrap journey-library-page" id="main" tabindex="-1"><span class="ascension-kicker">${glyph('book')} ${c[0]}</span><h1>${c[1]}</h1><p>${c[2]}</p><div class="library-actions"><span>${glyph('sparkles')} ${format(c[3],{count:done})}${meter(done,28)}</span><button disabled>${glyph('download')} ${c[4]}</button></div><div class="library-empty">${c[5]}</div>${libraryEras.map(([era,title],idx)=>`<section class="library-module"><header><div><small>${era}</small><h2>${c[6]} ${idx+1} · ${title}</h2></div><button disabled>${glyph('download')} ${c[7]}</button></header>${Array.from({length:7},(_,i)=>`<article class="library-day"><strong><i class="library-lock">${glyph('lock')}</i> ${c[8]} ${pad(idx*7+i+1)}</strong><p>${c[9]}</p></article>`).join('')}</section>`).join('')}</main>`;
  }

  function eraLessonDay() {
    const requested = Number(query().get('day') || 1);
    return Number.isInteger(requested) ? fit(requested, 1, 7) : 1;
  }

  function era1Status(index) {
    const d = era1Copy();
    const done = era1Completed();
    return index < done ? d.completed : index === done ? d.next : index === 6 ? 'Elite' : d.locked;
  }

  function era1ProgressCard() {
    const d = era1Copy();
    const item = catalogEntry('fire');
    const done = era1Completed();
    const percent = Math.round(done / 7 * 100);
    return `<section class="era1-module-card"><div class="era1-module-copy">
      <div class="era1-module-kicker"><span>${d.module.toUpperCase()}</span><i>•</i>${item.category}</div>
      <h1>${item.title}</h1><p>${item.detail}</p></div>
      <div class="era1-module-progress"><div><span>${d.progress}</span><b>${done}<small>/7</small></b></div>
      <div class="era1-dotted-meter" role="progressbar" aria-label="${d.progress}" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${done}">
      <i style="width:${percent}%"></i>${Array.from({length:6},()=>'<b></b>').join('')}</div>
      <div><strong>${percent}%</strong>${glyph('trophy')}</div></div></section>`;
  }

  function era1Board() {
    const d = era1Copy();
    const done = era1Completed();
    return `<section class="journey-board era1-board" aria-label="${catalogEntry('fire').title}">
      ${era1Scenes.map(([id,x,y,width,min])=>`<img class="era1-scene" src="${asset(`era1-scene-${id}.webp`)}" alt="" style="--left:${x}%;--top:${y}%;--width:${width}%;--min:${min}px">`).join('')}
      <svg class="era1-road" viewBox="0 0 169 980" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true">
        <path d="${era1Road}" stroke="#0003" stroke-width="38" stroke-linecap="round"/>
        <path d="${era1Road}" stroke="#27472a" stroke-opacity=".55" stroke-width="31" stroke-linecap="round"/>
        <path d="${era1Road}" stroke="var(--map-road)" stroke-width="26" stroke-linecap="round"/>
        <path d="${era1Road}" stroke="var(--map-road-light)" stroke-width="5.72" stroke-linecap="round"/>
        ${done ? `<path d="${era1Road}" stroke="var(--accent)" stroke-width="26" pathLength="7" stroke-dasharray="${done} 7" stroke-linecap="round"/>` : ''}
      </svg>
      ${era1Marks.map(([x,y,mx,my,symbol],index)=>{
        const current=index===done, finished=index<done;
        const title=`${d.milestone} ${pad(index+1)} · ${d.days[index][0]} · ${era1Status(index)}`;
        return `<div class="journey-waypoint era1-waypoint ${current?'is-current':''} ${finished?'is-done':''}" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%;--index:${index}">
          <button type="button" class="journey-disc" data-journey-action="era-mark" data-value="${index}" aria-label="${d.step} ${index+1}" aria-expanded="false" title="${escapeHTML(title)}"><svg viewBox="0 0 24 24" aria-hidden="true">${markIcons[finished?'check':symbol]}</svg></button>
          ${current ? routeLink(d.start,era1LessonUrl(index+1),'journey-start-tip',`${d.start.toUpperCase()} ›`) : ''}
        </div>`;
      }).join('')}
      <div id="era1-popover-slot"></div></section>`;
  }

  function era1Sidebar() {
    const d=era1Copy();
    const daily=Math.min(dayInfo().practice,1);
    const done=era1Completed();
    return `<aside class="journey-map-sidebar era1-sidebar ${eraSidebarOpen?'':'is-collapsed'}">
      <button class="journey-map-toggle" type="button" data-journey-action="era-sidebar" aria-label="${eraSidebarOpen?copy().collapse:copy().expand}" aria-expanded="${eraSidebarOpen}">${glyph('collapse')}</button>
      <div id="era1-sidebar-content" ${eraSidebarOpen?'':'hidden'}>
        <section class="journey-map-summary era1-missions"><h2><span>${glyph('brain')}</span>${d.missions}<button type="button" data-action="missions">${d.viewAll}</button></h2>
          <p><strong>${d.daily}</strong></p><div class="journey-goal">${meter(daily,1,d.daily)} <b>${daily}/1</b></div>
          <hr><h2><span>${glyph('bulb')}</span>${d.nextMission}</h2><p><strong>${d.nextTitle}</strong></p><p>${d.nextDescription}</p>
        </section>
        <div class="era1-info-cards">${d.info.map((item,i)=>`<details class="era1-info era1-info-${i}"><summary>${glyph(['target','star','award'][i])}<b>${item[0]}</b>${glyph('right')}</summary><div class="era1-info-popover"><header><b>${item[0].toUpperCase()}</b><button type="button" data-journey-action="era-close-info" aria-label="${dict().close}">×</button></header>${i===0?`<h3>${catalogEntry('fire').detail}</h3>`:''}${Array.isArray(item[1])?item[1].map((line,index)=>`<p class="${line===line.toUpperCase()&&!line.startsWith('+')?'era1-info-label':''}">${escapeHTML(line)}</p>`).join(''):`<p>${d.unobserved}</p>`}</div></details>`).join('')}</div>
        <button class="era1-certificate" type="button" ${done===7?'data-journey-action="era-certificate"':'disabled'}><span>${glyph(done===7?'award':'lock')}</span><div><b>${d.certificate}</b><small>${done===7?d.completed:d.certificateLocked}</small></div></button>
      </div></aside>`;
  }

  function era1Map() {
    return `${header('era1')}<main id="main" tabindex="-1" class="journey-wrap journey-era1"><div class="era1-map-grid">
      <div class="era1-map-column">${era1ProgressCard()}${era1Board()}</div>${era1Sidebar()}
      </div></main>`;
  }

  function closeEraMark(focus=false) {
    if(expandedEraMark===null)return;
    const trigger=app.querySelector(`[data-journey-action="era-mark"][data-value="${expandedEraMark}"]`);
    trigger?.setAttribute('aria-expanded','false');
    trigger?.closest('.era1-waypoint')?.classList.remove('is-open');
    const bubble=app.querySelector('#era1-popover-slot')?.firstElementChild;
    if(bubble && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bubble.classList.add('motion-bubble-closing');bubble.inert=true;
      setTimeout(()=>bubble.remove(),220);
    } else bubble?.remove();
    expandedEraMark=null;
    if(focus)trigger?.focus({preventScroll:true});
  }

  function toggleEraMark(index) {
    const previous=expandedEraMark;
    closeEraMark();
    if(previous===index)return;
    const d=era1Copy(), done=era1Completed();
    const [title,description,xp]=d.days[index];
    const [x,y,mx,my]=era1Marks[index];
    const trigger=app.querySelector(`[data-journey-action="era-mark"][data-value="${index}"]`);
    trigger.setAttribute('aria-expanded','true');
    trigger.closest('.era1-waypoint').classList.add('is-open');
    const slot=app.querySelector('#era1-popover-slot');
    slot.innerHTML=`<section class="era1-popover ${index>=5?'is-above':''}" role="dialog" aria-label="${escapeHTML(title)}" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%">
      <header><span>${glyph('award')} +${xp} XP</span><b>${pad(index+1)}</b></header><h2>${escapeHTML(title)}</h2>
      <p>${escapeHTML(description || d.unobserved)}</p>
      ${index<=done?routeLink(index<done?copy().review:d.start,era1LessonUrl(index+1),'journey-3d era1-popover-button',(index<done?copy().review:d.start).toUpperCase()):`<button type="button" disabled class="era1-popover-button">${d.locked.toUpperCase()}</button>`}
      </section>`;
    expandedEraMark=index;
    if(index>done)sound.playBlocked();
  }

  function era1Lesson() {
    const d=era1Copy(), lesson=d.lesson, day=eraLessonDay();
    const observed=day===1;
    if(!observed)return `${header('era1-lesson')}<main class="journey-wrap era1-lesson-page" id="main" tabindex="-1"><section class="era1-onboarding"><h1>${escapeHTML(d.days[day-1][0])}</h1><p>${escapeHTML(d.days[day-1][1]||d.unobserved)}</p><p role="status">${d.unobserved}</p>${routeLink(dict().back,era1MapUrl(),'journey-step-back')}</section></main>`;
    return `${header('era1-lesson')}<main class="journey-wrap era1-lesson-page" id="main" tabindex="-1">
      <section class="era1-onboarding">
        <span class="era1-lesson-eyebrow">${lesson.label.toUpperCase()}</span>
        <div class="era1-onboarding-grid"><h1>${lesson.title}</h1>
          <article class="era1-video-card"><header><div><span>${lesson.videoLabel}</span><h2>${lesson.videoTitle}</h2><p>${lesson.description}</p></div><b class="era1-video-language">${lesson.videoLang}</b></header>
          <div class="era1-video-frame">
            ${lesson.videoSrc ? `<video autoplay muted controls playsinline preload="metadata" src="${escapeHTML(lesson.videoSrc)}" aria-label="${lesson.videoTitle}"></video>` : '<div class="era1-video-unavailable"></div>'}
            <span class="era1-video-tag">${glyph('play')} ${lesson.realVideo}</span>
            ${lesson.videoSrc ? control(lesson.unmute,'era-unmute','','era1-unmute',`${glyph('volume')} ${lesson.unmute}`) : ''}
            <div class="era1-video-error" ${lesson.videoSrc?'hidden':''}><p role="alert">${d.videoError}</p>${lesson.videoSrc?control(d.retry,'era-retry','','journey-step-back'):''}</div>
          </div><p class="era1-video-note">${lesson.note}</p>${lesson.fallback?`<p class="era1-video-note">${lesson.fallback}</p>`:''}</article>
        </div>
        <footer class="era1-lesson-footer">${control(lesson.start ?? copy().continue,'era-unobserved','','era1-lesson-continue',`${lesson.start ?? copy().continue} ${glyph('right')}`)}<p class="era1-lesson-notice" role="status" hidden>${d.unobserved}</p></footer>
      </section></main>${era1Glossary()}`;
  }

  function era1Glossary() {
    const g = era1Copy().glossaryContent;
    const language = state.lang === 'pt-br' ? 'pt' : state.lang;
    return `<dialog class="era1-glossary-dialog" aria-labelledby="era1-glossary-heading">
      <button class="era1-glossary-close" data-journey-action="era-close-glossary" aria-label="${dict().close}">×</button>
      <h2 id="era1-glossary-heading">${escapeHTML(g.title)}</h2><p>${escapeHTML(g.description)}</p>
      <h3>${escapeHTML(g.heading)}</h3>
      <dl>${g.terms.map(([term,definition])=>`<div><dt>${escapeHTML(term)}</dt><dd>${escapeHTML(definition)}</dd></div>`).join('')}</dl>
      <section class="era1-summary-pdf"><h3>${escapeHTML(g.pdfTitle)}</h3><p>${escapeHTML(g.pdfDescription)}</p>
      <a href="${asset(`era1-day1-summary-${language}.pdf`)}" download>${glyph('download')} ${escapeHTML(g.download)}</a></section>
    </dialog>`;
  }

  const mapTopic = (index) => { const item = trail.modules[index]?.i18n[state.lang]; return [escapeHTML(item?.title ?? ''), escapeHTML(item?.summary || item?.outcome || item?.intro || '')]; };

  function markLabel(index) {
    const d = copy();
    const status = index < completed() ? d.completed : index === completed() && trail.modules[index].i18n[state.lang].steps?.length ? d.nextStatus : d.locked;
    return `${format(d.milestone, { number: pad(trail.modules[index].number) })} · ${trail.modules[index].i18n[state.lang].title} · ${status}`;
  }

  function markPopup(index) {
    const d = copy();
    const [title, detail] = mapTopic(index);
    const locked = index > completed() || !trail.modules[index].i18n[state.lang].steps?.length;
    const done = index < completed();
    const label = locked ? d.locked : done ? d.review : d.start;
    const action = locked ? `<button type="button" class="journey-3d journey-popover-start is-locked" disabled>${label}</button>`
      : done ? control(label,'redo-module',index,'journey-3d journey-popover-start is-redo')
      : routeLink(label, playerUrl(trail.modules[index].number), 'journey-3d journey-popover-start');
    return `<aside class="journey-mark-popover ${locked||done?'journey-popover-adjusted':''}" id="journey-mark-popover" aria-labelledby="journey-popover-title">
      <span class="journey-popover-index">${pad(trail.modules[index].number)}</span><h2 id="journey-popover-title">${title}</h2><p>${detail}</p>
      ${action}
    </aside>`;
  }

  function mapPanel() {
    const d = copy();
    const done = completed();
    const [title, detail] = mapTopic(done);
    const finished = marks.length > 0 && done === marks.length;
    const generated = hasTrailCertificate(slug());
    const moduleTitle = !marks.length ? d.emptyModules : finished ? d.trailDone : `${escapeHTML(moduleLabel())} ${trail.modules[done]?.number ?? 1}: ${title}`;
    return `<aside style="--trail-accent:${safeAccent(trail.accent)};--trail-progress:${progressAccent(trail.accent)}" data-trail="${escapeHTML(trail.slug)}" class="journey-map-sidebar ${progressOpen ? '' : 'is-collapsed'}">
      <button type="button" class="journey-map-toggle" data-journey-action="toggle-progress" aria-label="${progressOpen ? d.collapse : d.expand}" aria-expanded="${progressOpen}" aria-controls="journey-map-progress">${glyph('collapse')}</button>
      <div id="journey-map-progress" ${progressOpen ? '' : 'hidden'}>
        <section class="journey-map-summary">
          <h2><span>${glyph('brain')}</span>${d.progress}</h2>
          <p><strong>${finished?d.trailDoneBadge:format(d.doneCount, { done, total: marks.length })}</strong></p>
          <div class="journey-goal">${meter(done, marks.length)} <b>${done}/${marks.length}</b></div>
          <hr>
          <h2><span>${glyph('bulb')}</span>${d.nextModule}</h2>
          <p><strong>${moduleTitle}</strong></p><p class="journey-next-description">${finished?d.certificateDescription:trail.modules[done]?.i18n[state.lang].steps?.length===0?d.emptyLesson:detail}</p>
        </section>
        <section class="journey-map-certificate ${finished?'is-unlocked':''}"><span class="journey-cert-icon">${glyph(finished?'award':'lock')}</span><div>
          <span class="journey-tag">${finished?d.certificateUnlocked:d.locked}</span><h2>${d.certificate}</h2><p>${finished?control(generated?d.viewCertificate:d.generateCertificate,'trail-certificate','','journey-certificate-link',`${generated?d.viewCertificate:d.generateCertificate} ${glyph('right')}`):!marks.length ? d.emptyModules : marks.length - done === 1 ? d.certificateLockedOne : format(d.certificateLocked, { count: marks.length - done })}</p>
          <div class="journey-goal">${meter(done, marks.length)} <b>${done}/${marks.length}</b></div>
        </div></section>
      </div>
    </aside>`;
  }

  // Mapa de «El vuelo de Nia» (2026-12-17): camino curvo vertical, Nia crece con tu avance.
  // Se activa con trail.vuelo = { nivel, nombre, siguiente, etapas:[{desde, img}], final }.
  // Las especialidades usan el mismo mapa: Nia las acompaña y la meta es su insignia.
  const RUTA_INSIGNIA = { chatgpt: 1, gemini: 1, grok: 1, claude: 1, deepseek: 1, midjourney: 1, gamma: 1, lovable: 1 };
  function vueloConfig() {
    if (trail.vuelo) return { ...trail.vuelo, medalla: `/insignias/nivel-${trail.vuelo.nivel}.png`, meta: `Insignia «${['Saliendo del cascarón', 'Nido completo', 'Primer aleteo', 'Alas propias'][trail.vuelo.nivel - 1] ?? ''}»` };
    const n = trail.modules.length, name = trailLocale().name;
    return { especialidad: true, nombre: name, categoria: trailLocale().category,
      etapas: [{ desde: 1, img: '/mascota/bienvenida.png' }, { desde: Math.max(2, Math.ceil(n / 2)), img: '/mascota/estudiando.png' }, { desde: n, img: '/mascota/senala.png' }].filter((e, i, all) => all.findIndex(x => x.desde === e.desde) === i),
      final: '/mascota/celebra.png', logro: `¡Terminaste ${name}!`,
      medalla: RUTA_INSIGNIA[trail.slug] ? `/insignias/ruta-${trail.slug}.png` : null, meta: `Insignia de ${name}` };
  }

  function vueloMap() {
    const v = vueloConfig(), d = copy(), done = completed(), total = trail.modules.length;
    const img = name => name.startsWith('/') ? name : `/mascota/vuelo/${name}.png`;
    // En el celular el camino se compacta para que todas las misiones quepan en una pantalla, como en una app.
    const compact = matchMedia('(max-width:700px)').matches;
    const ROW = compact ? Math.max(64, Math.min(132, Math.floor((innerHeight - 300) / trail.modules.length))) : 132;
    const PAD = compact ? Math.round(ROW * .5) + 6 : 70;
    const W = 360, xs = i => (i % 2 ? 238 : 122), ys = i => PAD + i * ROW;
    const pts = trail.modules.map((_, i) => [xs(i), ys(i)]);
    const curve = pts.map(([x, y], i) => i ? `C ${pts[i-1][0]} ${pts[i-1][1] + ROW * .55}, ${x} ${y - ROW * .55}, ${x} ${y}` : `M ${x} ${y}`).join(' ');
    const H = ys(total - 1) + PAD, prog = total > 1 ? Math.min(1, done / (total - 1)) : 0;
    const etapa = [...(v.etapas ?? [])].reverse().find(e => done + 1 >= e.desde) ?? v.etapas?.[0];
    const titleOf = m => m.i18n[state.lang]?.title?.replace(/^(Misión|Módulo) \d+\s*[·:]\s*/, '') ?? '';
    const nodes = trail.modules.map((m, i) => {
      const t = titleOf(m);
      const isDone = i < done, cur = i === done, locked = i > done;
      const st = isDone ? 'is-done' : cur ? 'is-current' : 'is-locked';
      const disc = `<span class="vuelo-disc">${isDone ? glyph('check') : m.number}</span>`;
      const link = locked ? `<span class="vuelo-node-btn" aria-disabled="true">${disc}</span>`
        : `<a class="vuelo-node-btn" href="${playerUrl(m.number)}" data-route aria-label="${escapeHTML(`${d.milestone ? format(d.milestone, { number: m.number }) : m.number} · ${t}`)}">${disc}</a>`;
      const stageHere = (v.etapas ?? []).find(e => e.desde === i + 1);
      const stage = stageHere ? `<img class="vuelo-stage ${stageHere === etapa ? 'is-now' : (stageHere.desde < (etapa?.desde ?? 1) ? 'is-past' : 'is-future')}" src="${img(stageHere.img)}" alt="">` : '';
      return `<li class="vuelo-node ${st} ${i % 2 ? 'is-right' : 'is-left'}" style="--y:${ys(i)}px">
        <span class="vuelo-egg">${stage}</span>${link}<div class="vuelo-node-text"><b>${escapeHTML(t)}</b>${cur ? `<a class="vuelo-start" href="${playerUrl(m.number)}" data-route>${d.start} ›</a>` : isDone ? '<small>✓ Completada</small>' : ''}</div></li>`;
    }).join('');
    const finished = done >= total, next = trail.modules[done];
    const certificate = finished && v.especialidad ? control(hasTrailCertificate(slug()) ? d.viewCertificate : d.generateCertificate, 'trail-certificate', '', 'vuelo-start', `${hasTrailCertificate(slug()) ? d.viewCertificate : d.generateCertificate} ›`) : '';
    const unit = v.especialidad ? 'módulos' : 'misiones';
    const nia = finished ? '¡Lo lograste! Estoy muy orgullosa de ti.' : done === 0 ? '¡Hola! Empieza por la primera: son pocos minutos.' : `¡Vas muy bien! Te ${total - done === 1 ? 'falta solo una' : `faltan ${total - done}`} para la meta.`;
    return `${header('map')}<main class="journey-wrap vuelo-map ${compact ? 'is-compact' : ''}" id="main" tabindex="-1" style="--row:${ROW}px">
      <div class="vuelo-layout">
      <aside class="vuelo-side vuelo-side-left" aria-hidden="true">
        <div class="vuelo-card vuelo-nia-card"><img src="${img(finished ? v.final : (etapa?.img ?? v.final))}" alt=""><p>${nia}</p></div>
      </aside>
      <div class="vuelo-col">
      <img class="vuelo-deco" src="/mascota/vuelo/decoracion-mapa.png" alt="" aria-hidden="true">
      <header class="vuelo-head"><p class="vuelo-brand">${v.especialidad ? 'Especialidad' : 'El vuelo de Nia'}</p><p class="vuelo-level">${v.especialidad ? escapeHTML(v.categoria ?? '') : `Nivel ${v.nivel}`}</p><h1>${escapeHTML(v.nombre)}</h1>
        <div class="vuelo-progress"><i style="width:${Math.round(done / total * 100)}%"></i><span>${done} de ${total} ${unit}</span></div></header>
      <div class="vuelo-board" style="--h:${H}px">
        <svg class="vuelo-road" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
          <path d="${curve}" class="vuelo-road-base"/><path d="${curve}" class="vuelo-road-done" pathLength="1" stroke-dasharray="${prog} 1"/></svg>
        <ol class="vuelo-nodes">${nodes}</ol>
      </div>
      <footer class="vuelo-foot ${finished ? 'is-finished' : ''}"><img src="${v.medalla && !v.siguiente ? v.medalla : img(v.final)}" alt="">
        <div>${finished ? `<p class="vuelo-level">${v.especialidad ? '¡Ruta completada!' : '¡Nivel completado!'}</p><h2>${escapeHTML(v.logro ?? '¡Lo lograste!')}</h2>` : `<p class="vuelo-level">${v.siguiente ? 'Próximo nivel' : 'Tu meta'}</p><h2>${escapeHTML(v.siguiente ?? v.meta ?? '')}</h2>`}
        ${finished && v.siguienteSlug ? `<a class="vuelo-start" href="${mapUrl(v.siguienteSlug)}" data-route>Ir a ${escapeHTML(v.siguiente)} ›</a>` : certificate}</div></footer>
      </div>
      <aside class="vuelo-side vuelo-side-right">
        ${next ? `<div class="vuelo-card vuelo-next"><p class="vuelo-level">Tu siguiente ${v.especialidad ? 'módulo' : 'misión'}</p><span class="vuelo-next-num">${next.number}</span><h2>${escapeHTML(titleOf(next))}</h2><a class="vuelo-start" href="${playerUrl(next.number)}" data-route>${done ? 'Continuar' : 'Empezar'} ›</a></div>` : ''}
        ${v.medalla ? `<div class="vuelo-card vuelo-goal ${finished ? 'is-won' : ''}"><p class="vuelo-level">${finished ? 'Insignia ganada' : 'Tu meta'}</p><img src="${v.medalla}" alt=""><h2>${escapeHTML(v.meta)}</h2><small>${finished ? '¡Ya es tuya! Mírala en Mis Medallas.' : `Termina ${total === 1 ? 'la misión' : `las ${total} ${unit}`} para ganarla.`}</small></div>` : ''}
      </aside>
      </div>
    </main>`;
  }

  function map() {
    const d = copy();
    if (trail) return vueloMap();
    return `${header('map')}<main class="journey-wrap journey-map" id="main" tabindex="-1">
      <h1 class="sr-only">${escapeHTML(trailLocale().name)}</h1>
      <div class="journey-map-grid">
        <div class="journey-board ${marks.length>8?'is-long-trail':''}" data-trail="${escapeHTML(trail.slug)}" style="--trail-accent:${safeAccent(trail.accent)};--module-count:${marks.length}">
          ${trail.image ? trailArt(trail,'journey-map-watermark') : ''}
          <svg class="journey-road" viewBox="0 0 796 760" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <defs><mask id="journey-road-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="796" height="760"><path d="${road}" stroke="white" stroke-width="44" pathLength="1"/></mask></defs>
            <g mask="url(#journey-road-mask)">
              <path d="${road}" stroke="#777777" stroke-opacity=".45" stroke-width="27" transform="translate(0 3)"/>
              <path d="${road}" stroke="var(--map-road)" stroke-width="24"/><path d="${road}" stroke="var(--trail-road,var(--map-road))" stroke-width="20"/>
              <path d="${road}" stroke="var(--trail-road-light,var(--map-road-light))" stroke-width="16"/><path d="${road}" stroke="var(--map-road-light)" stroke-width="4"/>
              ${roadProgress ? `<path d="${road}" pathLength="1" stroke="${trail.slug===featured?safeAccent(trail.accent):progressAccent(trail.accent)}" stroke-width="15" stroke-dasharray="${roadProgress} 1"/>` : ''}
            </g>
          </svg>
          ${marks.map(([x, y, symbol], index) => {
            const active = index === completed() && trail.modules[index].i18n[state.lang].steps?.length > 0;
            const done = index < completed();
            const label = markLabel(index);
            return `<div class="journey-waypoint ${active ? 'is-current' : ''} ${done ? 'is-done' : ''} ${symbol === 'trophy' ? 'is-trophy' : ''}" style="--x:${x / 796 * 100}%;--y:${y / 760 * 100}%;--index:${index}">
              <button type="button" class="journey-disc" data-journey-action="mark" data-value="${index}" aria-label="${escapeHTML(label)}" aria-expanded="false" title="${escapeHTML(label)}" data-locked="${index > completed()}">
                <svg viewBox="0 0 24 24" aria-hidden="true">${markIcons[done ? 'check' : symbol]}</svg>
              </button>
              ${active ? control(d.start, 'mark', index, 'journey-start-tip', `${d.start} ›`) : ''}
            </div>`;
          }).join('')}
          <div id="journey-popover-slot"></div>
        </div>
        ${mapPanel()}
      </div>
    </main>`;
  }

  function opening() {
    const d = copy();
    const first = steps[0];
    const words = first.title.trim().split(/\s+/);
    let suffix = !approvedMJ() && words.length <= 3 ? words.length : words.length >= 8 ? 3 : 2;
    const stopWords = /^(e|o|a|os|as|de|da|do|das|dos|em|no|na|com|que|para|por|um|uma|and|the|of|to|in|on|with|for|your|you|y|el|la|los|las|del|con)$/i;
    while (suffix > 1 && (approvedMJ() ? /^(de|da|do|the|with|con|la|el|a|com|of|and|e|y)$/i.test(words[words.length - suffix]) : words.length > 3 && stopWords.test(words[words.length - suffix]))) suffix--;
    const introLead = words.slice(0,-suffix).join(' '), introHighlight = words.slice(-suffix).join(' ');
    const remaining = steps.slice(1).filter((step,index) => !(index === 0 && step.title === first.title));
    const plan = [];
    for (let index = 0; index < remaining.length;) {
      const item = remaining[index++];
      if (item.type === 'text') plan.push({ title: item.title, time: 1 });
      else {
        let count = 1;
        while (index < remaining.length && remaining[index].type !== 'text') { count++; index++; }
        plan.push({ title: count === 1 ? item.title : format(d.planPractice,{count}), time: count * 2 });
      }
    }
    // INGENIA V2: «Tu mapa de aprendizaje» con la nomenclatura propia de la misión (first.plan).
    if (Array.isArray(first.plan) && first.plan.length) {
      const minutes = plan.reduce((sum,item)=>sum+item.time,0);
      plan.splice(0, plan.length, ...first.plan.map((title, index, list) => ({ title, time: Math.max(1, Math.round(minutes * (index + 1) / list.length) - Math.round(minutes * index / list.length)) })));
    }
    // Se muestran todas las partes de la misión (sin «+N pasos») y el total real de pasos.
    return `<section class="journey-opening">
      <div class="dintro-particles" aria-hidden="true">${Array.from({length:6},()=>'<i class="dintro-particle"></i>').join('')}</div>
      <div class="journey-opening-copy">
        <div class="journey-module-banner"><span>${trail.vuelo ? `<img src="/assets/vuelo-nivel${trail.vuelo.nivel}.png" alt="">` : trailArt(trail)}</span><div><b>${escapeHTML(trailLocale().name)}</b><small><i class="dintro-daymark-label-dot" aria-hidden="true"></i>${escapeHTML(trailLocale().category)}</small><i class="dintro-daymark-rule" aria-hidden="true"></i></div>
          ${slug() === featured ? `<svg class="dintro-flame" viewBox="0 0 48 64" aria-hidden="true"><ellipse class="dintro-flame-glow" cx="24" cy="40" rx="20" ry="22" fill="rgb(var(--gold-rgb) / 0.333)"/>
          <ellipse class="dintro-flame-base" cx="24" cy="57" rx="12" ry="4" fill="rgb(var(--gold-rgb) / 0.400)"/>
          <path class="dintro-flame-outer" d="M24 4c-3 19-16 24-16 38a16 16 0 0 0 32 0c0-11-8-17-10-29-2 8-4 10-6 11 2-7 2-14 0-20z" fill="var(--bronze)"/>
          <path class="dintro-flame-mid" d="M25 23c-3 10-11 14-11 23a10 10 0 0 0 20 0c0-9-6-12-9-23z" fill="var(--bronze)"/>
          <path class="dintro-flame-inner" d="M24 35c-1 9-7 11-7 17a7 7 0 0 0 14 0c0-6-4-11-7-17z" fill="var(--bronze)"/>
          <ellipse class="dintro-flame-core" cx="24" cy="52" rx="3" ry="6" fill="var(--gold-wash)"/>
          ${Array.from({length:12},(_,i)=>`<circle class="dintro-flame-ember dintro-flame-ember-${i+1}" cx="${10+(i*7)%29}" cy="${42+i%6}" r="1.4" fill="var(--bronze)" style="--drift:${i%2===0?-5:5}px"/>`).join('')}</svg>` : ''}</div>
        <h1>${escapeHTML(introLead)} <em>${escapeHTML(introHighlight)}</em></h1><p>${lessonText(first.content ?? "")}</p>${openingExtras(first)}
      </div>
      <section class="journey-plan"><h2>${d.plan}</h2>
        <ol>${plan.map(({title,time}, index) => `<li style="--motion-delay:${1450+index*130}ms"><span>${pad(index + 1)}</span><div><strong>${escapeHTML(title)}</strong><small>${glyph('clock')} ~ ${time} ${d.min}</small></div></li>`).join('')}</ol>
        <div class="journey-plan-total"><span>${d.totalTime}</span><b>${steps.length} ${d.stepsWord ?? 'pasos'} · ~ ${plan.reduce((sum,item)=>sum+item.time,0)} ${d.min}</b></div>
      </section>
    </section>`;
  }

  function practiceData(step) {
    const { sentence, answers, options, explanation } = steps[step - 1];
    return { fragments: (sentence ?? '').split(/(_{3,}|\[BLANK\])/), bank: options, count: answers.length, answers, explanation };
  }

  function shuffleBank(size) {
    const order = Array.from({ length: size }, (_, index) => index);
    for (let index = size - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [order[index], order[other]] = [order[other], order[index]];
    }
    return order;
  }

  const normalizeAnswer = value => String(value ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
  const answerMatches = (word, answer) => word != null && normalizeAnswer(word) === normalizeAnswer(answer);

  function activity(step) {
    const entries = progress().activities ??= Object.create(null);
    const item = steps[step - 1];
    const attempt = Object.hasOwn(entries,item.id) ? entries[item.id] : (entries[item.id] = {selected:[],result:null});
    const max = item.options?.length ?? 0;
    const signature = JSON.stringify(item.options ?? []);
    if (attempt.optionSignature && attempt.optionSignature !== signature) {
      attempt.selected = [];
      attempt.result = null;
      attempt.active = 0;
      attempt.attempts = 0;
    }
    attempt.optionSignature = signature;
    const slots = isBlanks(item) ? item.answers.length : 1;
    if(Number.isInteger(attempt.active)&&attempt.active>=slots)attempt.active=null;
    attempt.selected = attempt.selected.slice(0, slots).map(index => Number.isInteger(index) && index >= 0 && index < max ? index : null);
    if (attempt.result === 'correct' && !item.free && (item.type === 'quiz' ? attempt.selected[0] !== item.correctIndex : !item.answers.every((answer,index)=>answerMatches(item.options[attempt.selected[index]], answer)))) attempt.result = null;
    return attempt;
  }

  function feedback(title, message, result, hint = '') {
    return `<div class="journey-feedback is-${result}" tabindex="-1" role="status">
      <span class="journey-feedback-icon">${glyph(result === 'correct' ? 'check' : 'bulb')}</span>
      <div><strong>${escapeHTML(title)}</strong><p>${escapeHTML(message)}</p>
        ${hint ? `<p class="journey-feedback-hint">${escapeHTML(hint)}</p>` : ''}</div>
    </div>`;
  }

  function practice(step) {
    const d = copy();
    const { fragments, bank, explanation, answers, count } = practiceData(step);
    const attempt = activity(step);
    const { selected, result } = attempt;
    const legacy = approvedMJ();
    const active = attempt.active ?? Array.from({length:count},(_,i)=>i).find(i=>selected[i]==null);
    const solved = result === 'correct';
    const sentence = fragments.map((fragment, index) => {
      if (index % 2 === 0) return attachChips(escapeHTML(fragment));
      const slot = (index - 1) / 2;
      const word = bank[selected[slot]];
      const label = format(d.gap, { number: slot + 1 });
      const status = result && !legacy ? answerMatches(word,answers[slot]) ? 'is-correct' : 'is-wrong' : '';
      return `<button type="button" class="journey-gap ${word ? 'is-filled' : ''} ${!legacy && !result && slot===active?'is-active':''} ${status}" data-journey-action="remove-word" data-value="${slot}"
        aria-label="${escapeHTML(word ? `${word} · ${label}` : label)}" ${result ? 'disabled' : ''}>${escapeHTML(word ?? '__________')}</button>`;
    }).join('');
    const availableWords = legacy ? practiceOrder.filter(word=>!selected.includes(word)) : practiceOrder;
    const filled = selected.filter(Number.isInteger).length === count;
    const bankHtml = availableWords.length && !result ? `<div class="journey-options" role="group" aria-label="${d.bank}">${availableWords.map(word=>
      `<button type="button" class="journey-word" data-journey-action="add-word" data-value="${word}" ${selected.includes(word)?'disabled':''}>${escapeHTML(bank[word])}</button>`).join('')}</div>` : '';
    const message = solved ? feedback(d.excellent, explanation, result) : result === 'incorrect' ? feedback(d.practiceWrong, attempt.attempts>=3?d.guideSummary:hintFor(step,d.practiceError), result) : '';
    const action = result === 'incorrect' ? control(d.practiceRetry,'retry-practice','','journey-step-next',d.practiceRetry)
      : solved ? control(d.continue,'advance',step,'journey-step-next',`${glyph('check')} ${d.continue}`)
      : `<button type="button" class="journey-step-next" data-journey-action="verify" ${filled?'':'disabled'}>${glyph('check')} ${d.verify}</button>`;
    return `<div class="journey-practice-panel ${legacy?'':'journey-practice-original'}">
      <h2 id="journey-gaps" class="journey-activity-label">${d.gaps}</h2>
      <div class="journey-prompt" role="group" aria-labelledby="journey-gaps">${sentence}</div>
      ${bankHtml}${legacy?'':message+'<div class="journey-practice-action">'+action+'</div>'}
    </div>${legacy?message:''}`;
  }

  function quiz(step, question, options, explanation) {
    const d = copy();
    const { selected, result } = activity(step);
    return `<div class="journey-quiz-panel ${approvedMJ()?'':'is-original'}">
      <h2 class="journey-activity-label">${d.question}</h2>
      <p id="journey-question">${lessonText(question)}</p><p id="journey-choose">${d.choose}</p>
      <div class="journey-quiz-options" role="group" aria-labelledby="journey-question" aria-describedby="journey-choose">${options.map((option, index) =>
        `<button type="button" class="journey-quiz-option ${!approvedMJ() && result && selected[0]===index ? result==='correct'?'is-correct':'is-wrong' : ''}" data-journey-action="choose-option" data-value="${index}"
          aria-pressed="${selected[0] === index}" ${result ? 'disabled' : ''}><span>${index<26?String.fromCharCode(65+index):index+1}</span><span class="journey-quiz-text">${lessonText(option)}</span>${!approvedMJ() && result && selected[0]===index?`<i class="journey-quiz-result" aria-hidden="true">${result==='correct'?glyph('check'):'×'}</i>` : ''}</button>`).join('')}</div>
    </div>
    ${result === 'correct' ? feedback(d.feedbackCorrect[(step-1)%4], explanation, result) : result === 'incorrect' ? feedback(d.feedbackWrong[(step-1)%4], d.quizError, result, hintFor(step,d.quizHint)) : ''}`;
  }

  function interaction(step) {
    const item = steps[step - 1];
    if (item.type === 'image_match') return imageMatch(step);
    if (item.type === 'builder') return item.sort ? sortRows(step) : builder(step);
    if (item.type === 'fill_blanks') return item.order ? orderCards(step) : practice(step);
    if (item.type === 'quiz' && item.spot) return spotQuiz(step);
    if (item.type === 'quiz') {
      return quiz(step,item.question,item.options,item.explanation);
    }
    if (item.type === 'challenge') return challenge(step);
    return '';
  }

  // ─── INGENIA V2 · piezas nuevas sobre el motor (detalle en LEEME.md) ───────
  // Tipos de paso nuevos: image_match («Elige según la imagen»), builder
  // («Constructor») y challenge (desafío con Nia dentro de la misión). Bloques
  // nuevos en las lecturas: flow, cards, gallery, compare y closing.
  // image_match y builder usan el mismo modelo que fill_blanks (answers/options),
  // así que reutilizan selección, comprobación, reintento y la ayuda de Nia.
  function isBlanks(item) { return ['fill_blanks','image_match','builder'].includes(item?.type); }
  function ing() { return copy().ing; }
  // La pista de Nia aparece desde el error número hintAfter de la misión (1 por defecto).
  function hintFor(step, fallback) {
    // 2026-12-14 (revisión de MidJourney): la corrección es siempre un mensaje de Nia, desde el primer fallo.
    // optionHints: por qué falla cada opción incorrecta (se muestra la de la opción elegida).
    const item = steps[step - 1], chosen = item.optionHints ? activity(step).selected?.[0] : null;
    return (chosen != null && item.optionHints[chosen]) || item.niaHint || fallback;
  }
  // Imágenes de la propuesta en Cloudflare R2 (bucket goldenlife, carpeta v2/ingenia/; se suben con herramientas/subir-r2.mjs --imagenes).
  // Imagen con marcador provisional: si la imagen <id>.jpg no está en R2 se ve «Aquí va: …».
  const INGENIA_IMAGES = 'https://pub-4ba7c79474e14e48a4ad97a8829b453a.r2.dev/v2/ingenia/';
  function ingImage(spec, css = '') {
    if (!spec) return '';
    const s = typeof spec === 'string' ? { id: spec } : spec;
    const label = s.label ?? s.id ?? '';
    return `<figure class="ing-figure ${css}"><div class="ing-frame" style="aspect-ratio:${escapeHTML(s.ratio ?? '4/3')}">
      <span class="ing-ph">${glyph('sparkles')}<b>${escapeHTML(ing().imageHere)}</b>${escapeHTML(label)}</span>
      ${s.id ? `<img src="${INGENIA_IMAGES}${encodeURIComponent(s.id)}.jpg" alt="${escapeHTML(label)}" loading="lazy" data-ing-img>` : ''}</div>
      ${s.caption ? `<figcaption>${lessonMarkup(s.caption)}</figcaption>` : ''}</figure>`;
  }
  // Variables de la misión (p. ej. el negocio elegido en la misión 6): {clave} en los textos.
  // Sin crear el progreso: se llama antes de cargar los pasos de la misión.
  // Valores por defecto (defaults del primer paso de cada misión) y, encima, lo elegido en esta misión
  // y en las anteriores: así un proyecto propio (p. ej. la página de Lovable) crece de misión en misión.
  function ingVars() {
    const journey = state.trailJourney?.[slug()] ?? {}, out = {};
    for (const m of trail?.modules ?? []) Object.assign(out, m.i18n[state.lang]?.steps?.[0]?.defaults ?? {});
    for (const m of trail?.modules ?? []) if (m.number <= moduleNumber()) Object.assign(out, journey[m.number]?.[state.lang]?.vars ?? {});
    return out;
  }
  function fillVars(value, vars) {
    if (typeof value === 'string') return value.replace(/\{(\w+)\}/g, (all, key) => vars[key] ?? all);
    if (Array.isArray(value)) return value.map(v => fillVars(v, vars));
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillVars(v, vars)]));
    return value;
  }
  function prepareStep(item, vars) {
    const next = Object.keys(vars).length ? fillVars(item, vars) : item;
    if (next.type === 'builder') return { ...next, options: next.groups.flatMap(g => g.options) };
    return next;
  }
  function groupOffset(item, slot) { return item.groups.slice(0, slot).reduce((n, g) => n + g.options.length, 0); }

  // Pie común de los ejercicios de completar: mensaje de Nia y botón.
  function blanksFeedback(step) {
    const d = copy(), item = steps[step - 1], attempt = activity(step), { result } = attempt;
    const count = item.answers.length;
    const filled = attempt.selected.filter(Number.isInteger).length === count;
    // Al fallar, Nia dice dónde: el grupo (arma tu prompt), la imagen o la palabra que no encaja.
    const wrong = result === 'incorrect' && !item.free ? item.answers.map((answer, i) => answerMatches(item.options[attempt.selected[i]], answer) ? null : i).filter(i => i !== null) : [];
    const names = wrong.map(i => item.type === 'builder' ? item.groups[i].label : item.type === 'image_match' ? format(ing().imageN, { number: pad(i + 1) }) : `«${item.options[attempt.selected[i]] ?? '—'}»`);
    const where = names.length ? ` ${names.length === 1 ? 'Revisa esto:' : 'Revisa estas partes:'} ${new Intl.ListFormat(state.lang).format(names)}.` : '';
    const message = result === 'correct' ? feedback(d.excellent, item.explanation, result)
      : result === 'incorrect' ? feedback(d.practiceWrong, (attempt.attempts >= 3 ? d.guideSummary : hintFor(step, item.free ? ing().chooseAll : item.type === 'fill_blanks' ? d.practiceError : ing().tryAgain)) + where, result) : '';
    const action = result === 'incorrect' ? control(d.practiceRetry, 'retry-practice', '', 'journey-step-next', d.practiceRetry)
      : result === 'correct' ? control(d.continue, 'advance', step, 'journey-step-next', `${glyph('check')} ${d.continue}`)
      : `<button type="button" class="journey-step-next" data-journey-action="verify" ${filled ? '' : 'disabled'}>${glyph('check')} ${d.verify}</button>`;
    return approvedMJ() ? { inside: '', after: message } : { inside: message + `<div class="journey-practice-action">${action}</div>`, after: '' };
  }
  function gapButton(step, slot, empty = '__________') {
    const d = copy(), item = steps[step - 1], attempt = activity(step), { selected, result } = attempt;
    const count = item.answers.length;
    const active = attempt.active ?? Array.from({ length: count }, (_, i) => i).find(i => selected[i] == null);
    const word = item.options[selected[slot]];
    const status = result && !item.free ? answerMatches(word, item.answers[slot]) ? 'is-correct' : 'is-wrong' : '';
    return `<button type="button" class="journey-gap ${word ? 'is-filled' : ''} ${!result && slot === active ? 'is-active' : ''} ${status}" data-journey-action="remove-word" data-value="${slot}"
      aria-label="${escapeHTML(word ? `${word} · ${format(d.gap, { number: slot + 1 })}` : format(d.gap, { number: slot + 1 }))}" ${result ? 'disabled' : ''}>${escapeHTML(word ?? empty)}</button>`;
  }

  // D · Elige según la imagen (pasos 13, 14 y 17 de Mayra).
  function imageMatch(step) {
    const d = copy(), item = steps[step - 1], attempt = activity(step), { selected, result } = attempt;
    // El marcador no dice qué hay en la imagen: sería la respuesta.
    const cards = item.items.map((entry, slot) => `<article class="ing-match-card">${ingImage({ ...entry.image, label: format(ing().imageN, { number: pad(slot + 1) }) })}
      <div><small>${escapeHTML(entry.tag ?? format(ing().imageN, { number: pad(slot + 1) }))}</small>${entry.text ? `<p>${lessonMarkup(entry.text)}</p>` : ''}${gapButton(step, slot, ing().choose)}</div></article>`).join('');
    const bank = !result ? `<div class="journey-options" role="group" aria-label="${d.bank}">${practiceOrder.map(word =>
      `<button type="button" class="journey-word" data-journey-action="add-word" data-value="${word}" ${selected.includes(word) ? 'disabled' : ''}>${escapeHTML(item.options[word])}</button>`).join('')}</div>` : '';
    const { inside, after } = blanksFeedback(step);
    return `<div class="journey-practice-panel journey-practice-original ing-match">
      <h2 class="journey-activity-label">${escapeHTML(item.label ?? ing().matchLabel)}</h2>
      <div class="ing-match-grid ${item.items.length === 3 ? 'is-three' : ''}">${cards}</div>
      ${bank ? `<h3 class="ing-bank-label">${escapeHTML(item.bankLabel ?? ing().available)}</h3>${bank}` : ''}${inside}</div>${after}`;
  }

  // E · Constructor: cada lista llena un espacio y el prompt se arma en vivo (pasos 10 y 18 de Mayra).
  function builder(step) {
    const item = steps[step - 1], attempt = activity(step), { selected, result } = attempt;
    const parts = (item.sentence ?? '').split(/(_{3,})/);
    let slotIndex = 0;
    const live = parts.map((part, index) => {
      if (index % 2 === 0) return attachChips(escapeHTML(part));
      const slot = slotIndex++, word = item.options[selected[slot]];
      const status = result && !item.free ? answerMatches(word, item.answers[slot]) ? 'is-correct' : 'is-wrong' : '';
      return `<mark class="ing-live-gap ${word ? 'is-filled' : ''} ${status}">${escapeHTML(word ?? '______')}</mark>`;
    }).join('');
    const groups = item.groups.map((group, slot) => {
      const offset = groupOffset(item, slot);
      return `<fieldset class="ing-group"><legend><span>${slot + 1}</span>${escapeHTML(group.label)}</legend><div>${group.options.map((option, i) =>
        `<button type="button" class="ing-pick" data-journey-action="pick" data-value="${slot}:${offset + i}" aria-pressed="${selected[slot] === offset + i}" ${result ? 'disabled' : ''}>${escapeHTML(option)}</button>`).join('')}</div></fieldset>`;
    }).join('');
    const finalPrompt = item.copy && result === 'correct' ? `<div class="journey-terminal"><div class="journey-terminal-head"><span class="journey-terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="journey-terminal-tag">${glyph('code')} ${escapeHTML(ing().result)}</span>${control(copy().copyPrompt, 'copy-prompt', '', 'journey-terminal-copy', `${glyph('copy')} ${copy().copyPrompt}`)}</div><pre class="journey-prompt-box">${escapeHTML(parts.map((part, index) => index % 2 === 0 ? part : item.options[selected[(index - 1) / 2]] ?? '').join(''))}</pre><p class="journey-terminal-copy-status" role="status" aria-live="polite" hidden></p></div>` : '';
    const { inside, after } = blanksFeedback(step);
    // MidJourney: al comprobar, la imagen que daría la combinación elegida (archivo <prefix>-<dígitos>.jpg en R2).
    // combo.groups: grupos que cambian la imagen; combo.vars: elecciones de pasos anteriores (p. ej. el negocio).
    const comboImage = () => {
      const c = item.combo;
      if (!c || result !== 'correct') return ''; // al fallar, solo la alerta (decisión del usuario, 2026-12-14)
      const digits = [...(c.vars ?? []).map(v => Math.max(0, v.options.indexOf({ ...ingVars(), ...(progress().vars ?? {}) }[v.key]))),
        ...c.groups.map(slot => selected[slot] - groupOffset(item, slot))];
      if (digits.some(n => !Number.isInteger(n) || n < 0)) return '';
      const fmt = c.format != null ? /--ar\s+(\d+):(\d+)/.exec(item.options[selected[c.format]] ?? '') : null;
      // Exploración libre: probar otra combinación sin salir del paso.
      const again = item.free ? control(ing().comboAgain ?? 'Probar otra combinación', 'retry-practice', '', 'ing-combo-again', `${glyph('right')} ${ing().comboAgain ?? 'Probar otra combinación'}`) : '';
      return `<div class="ing-combo">${ingImage({ id: `${c.prefix}-${digits.join('')}`, label: ing().comboLabel ?? 'Así se vería tu combinación', ratio: fmt ? `${fmt[1]}/${fmt[2]}` : c.ratio ?? '16/9' })}<small>${escapeHTML(ing().comboLabel ?? 'Así se vería tu combinación')}</small>${again}</div>`;
    };
    return `<div class="journey-practice-panel journey-practice-original ing-builder">
      ${item.target ? `<div class="ing-target">${ingImage(item.target)}<small>${escapeHTML(ing().target)}</small></div>` : ''}
      <h2 class="journey-activity-label">${escapeHTML(item.label ?? ing().builderLabel)}</h2>
      <div class="ing-groups">${groups}</div>
      <div class="ing-live"><small>${escapeHTML(ing().live)}</small><p>${live}</p></div>
      ${comboImage()}${finalPrompt}${inside}</div>${after}`;
  }
  function pick(value) {
    const step = stage(), item = steps[step - 1], attempt = activity(step);
    const [slot, option] = String(value).split(':').map(Number);
    if (attempt.result || !item.groups?.[slot]) return;
    attempt.selected[slot] = attempt.selected[slot] === option ? null : option;
    attempt.active = null;
    updateActivity(step, `.ing-pick[data-value="${slot}:${option}"]`);
  }
  // Paso «libre» (misión 6): toda elección vale y queda guardada como variable de la misión.
  function rememberChoices(step) {
    const item = steps[step - 1], attempt = activity(step), vars = { ...(progress().vars ?? {}) };
    item.groups.forEach((group, slot) => {
      const option = item.options[attempt.selected[slot]];
      if (group.key) vars[group.key] = option;
      Object.assign(vars, item.vars?.[option] ?? {});
    });
    progress().vars = vars;
    const raw = moduleData().steps;
    const all = { ...ingVars(), ...vars };
    steps = steps.map((current, index) => index < step ? current : prepareStep(raw.find(s => s.id === current.id.replace(/-body$/, '')) ?? current, all));
  }

  // H · Desafío con Nia dentro de la misión: revisa la habilidad de cada misión.
  function challengeEntry(step) {
    const item = steps[step - 1], entries = progress().activities ??= Object.create(null);
    const entry = entries[item.id] ??= { prompts: [], result: null };
    entry.prompts ??= [];
    if (!entry.prompts.length) entry.result = null;
    if (item.emotions && entry.emotion == null) entry.emotion = Math.floor(Math.random() * item.emotions.length);
    return entry;
  }
  function challengeReview(item, prompt, emotion) {
    const base = copy().tutor.challenge, r = { ...base, ...(item.replies ?? {}) };
    const text = prompt.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    const clean = text.replace(/(?:^|\s)\/imagine\b/, ' ').replace(/--\w+\s+\S+/g, ' ').trim();
    const subject = item.minWords ? clean.split(/\s+/).filter(Boolean).length >= item.minWords
      : (clean.split(',')[0] ?? '').trim().split(/\s+/).filter(Boolean).length >= 2;
    const checks = [{ label: r.parts[0], lower: r.partsLower[0], ok: subject }, ...item.checks.map(c => ({ label: c.label, lower: c.lower ?? c.label.toLowerCase(), ok: new RegExp(c.pattern, 'i').test(text) }))];
    const missing = checks.filter(c => !c.ok);
    const list = { checklist: checks.map(c => [c.label, c.ok ? r.included : r.pending]), review: r.review };
    const feeling = emotion != null ? item.emotions[emotion] : null;
    if (!missing.length && feeling && !new RegExp(feeling.pattern, 'i').test(text)) return { paragraphs: feeling.mismatch, ...list, suggestion: [feeling.example] };
    if (!missing.length) return { paragraphs: r.complete, answer: item.answer, ok: true };
    if (!subject) return { paragraphs: r.team };
    if (missing.length <= 2) return { paragraphs: r.almost.map(p => format(p, { parts: new Intl.ListFormat(state.lang).format(missing.map(c => c.lower)) })), ...list };
    return { paragraphs: r.start, ...list, suggestion: item.suggestion ?? r.suggestion };
  }
  function challengeReply(item, prompt, emotion) {
    const { paragraphs, checklist, review, suggestion, answer, ok } = challengeReview(item, prompt, emotion);
    const ps = list => list.map(p => `<p>${escapeHTML(p)}</p>`).join('');
    return `<div class="journey-tutor-bubble is-nia${ok ? ' is-complete' : ''}"><b>${copy().tutor.coach}</b>${ps(paragraphs.slice(0, 1)).replace('<p>', '<p><strong>').replace('</p>', '</strong></p>')}${ps(paragraphs.slice(1))}
      ${checklist ? `<p>${escapeHTML(review)}</p><ul class="journey-tutor-checklist">${checklist.map(([part, status]) => `<li><span>${escapeHTML(part)}</span> · <b>${escapeHTML(status)}</b></li>`).join('')}</ul>` : ''}
      ${suggestion ? ps(suggestion) : ''}</div>${answer ? ingChat({ tool: answer.tool, label: answer.label, tone: 'strong', messages: [{ role: 'ai', text: answer.text, image: answer.image }] }) : ''}`;
  }
  function challenge(step) {
    const d = copy().tutor, item = steps[step - 1], entry = challengeEntry(step);
    const feeling = entry.emotion != null ? item.emotions[entry.emotion] : null;
    const log = entry.prompts.map(p => `<div class="journey-tutor-bubble is-user"><b>${d.you}</b><p>${escapeHTML(p)}</p></div>${challengeReply(item, p, entry.emotion)}`).join('');
    return `<div class="ing-challenge">
      <div class="ing-nia">${ingImage({ id: 'nia', label: ing().nia, ratio: '1/1' }, 'ing-avatar')}<div><b>Nia</b><p>${lessonMarkup(item.niaIntro ?? '')}</p>
        ${feeling ? `<p class="ing-emotion">${escapeHTML(ing().yourEmotion)} <strong>${escapeHTML(feeling.name)}</strong></p>` : ''}</div></div>
      <div class="ing-remember"><small>${escapeHTML(ing().remember)}</small><ul>${[{ ...copy().tutor.challenge, ...(item.replies ?? {}) }.parts[0], ...item.checks.map(c => c.label)].filter((p, i, all) => all.indexOf(p) === i).map(p => `<li>${escapeHTML(p)}</li>`).join('')}</ul></div>
      <div class="journey-tutor-messages ing-challenge-log" role="log" aria-label="${d.coach}">${log}</div>
      <form class="journey-tutor-form ing-challenge-form"><label class="sr-only" for="ing-challenge-prompt">${d.placeholder}</label>
        <textarea id="ing-challenge-prompt" name="prompt" rows="3" maxlength="2000" placeholder="${escapeHTML(item.placeholder ?? d.placeholder)}" required></textarea>
        <button type="submit" class="journey-step-next" aria-label="${d.send}">${glyph('send')}</button></form>
    </div>`;
  }
  function sendChallenge(form) {
    const step = stage(), item = steps[step - 1], entry = challengeEntry(step);
    const prompt = form.elements.prompt.value.trim();
    if (!prompt || tutorTyping) return;
    entry.prompts.push(prompt);
    if (entry.prompts.length > 10) entry.prompts.shift();
    form.reset();
    save();
    const log = form.closest('.ing-challenge').querySelector('.ing-challenge-log');
    log.insertAdjacentHTML('beforeend', `<div class="journey-tutor-bubble is-user"><b>${copy().tutor.you}</b><p>${escapeHTML(prompt)}</p></div><div class="journey-tutor-bubble journey-tutor-typing is-nia"><span aria-hidden="true"><i></i><i></i><i></i></span>${copy().tutor.typing}</div>`);
    tutorTyping = true;
    tutorTimer = setTimeout(() => {
      tutorTyping = false;
      if (!log.isConnected) return;
      log.querySelector('.journey-tutor-typing').outerHTML = challengeReply(item, prompt, entry.emotion);
      entry.result = 'correct';
      save();
      sound.playCorrect();
      app.querySelector('.journey-player-action').innerHTML = playerAction(step);
      log.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 1200);
  }

  // F, G e I · bloques dentro de una lectura.
  function readingDone(step) {
    const item = steps[step - 1];
    if (step === 1 || moduleCompleted()) return true;
    if (item.type === 'challenge') return challengeEntry(step).result === 'correct';
    if (item.cowork && !coworkDone(item)) return false;
    if (item.swipe && !swipeDone(item)) return false;
    if (item.connect && !connectDone(item)) return false;
    if (!item.cards) return true;
    const flipped = progress().activities?.[item.id]?.flipped ?? [];
    return item.cards.every((_, i) => flipped.includes(i));
  }
  function flip(value) {
    const step = stage(), item = steps[step - 1], index = Number(value);
    const entry = (progress().activities ??= Object.create(null))[item.id] ??= { flipped: [] };
    if (!entry.flipped.includes(index)) entry.flipped.push(index);
    save();
    app.querySelector(`.ing-card[data-value="${index}"]`)?.classList.add('is-flipped');
    if (readingDone(step)) {
      const done = app.querySelector('.ing-cards-done');
      if (done) done.hidden = false;
      app.querySelector('.journey-player-action').innerHTML = playerAction(step);
    }
  }
  // Una línea «[Gráfico de barras]» o «[Video de 8 segundos]» en la respuesta de la IA se dibuja.
  function ingChatVisual(line, raw) {
    const m = line.match(/^<span class="ing-attach"><i aria-hidden="true">[^<]*<\/i>([^<]+)<\/span>$/);
    if (!m) return null;
    const label = m[1];
    if (/gr[aá]fico de barras/i.test(label)) {
      const data = [...raw.matchAll(/([A-ZÁÉÍÓÚÑ][\p{L} ]{1,24}):\s*\$\s?([\d.]+)/gu)].map(x => [x[1].trim(), Number(x[2].replace(/\./g, ''))]);
      if (!data.length) return null;
      const max = Math.max(...data.map(d => d[1]));
      return `<span class="ing-chart is-bars" role="img" aria-label="${label}">${data.map(([k, v]) =>
        `<span><b style="--h:${Math.round(v / max * 100)}%"></b><small>${escapeHTML(k)}</small></span>`).join('')}</span>`;
    }
    if (/gr[aá]fico de l[ií]neas/i.test(label)) {
      const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
      const ys = [62, 66, 58, 64, 60, 57, 63, 59, 61, 56, 48, 14];
      const pts = ys.map((y, i) => `${10 + i * 25},${y}`).join(' ');
      return `<span class="ing-chart is-line" role="img" aria-label="${label}"><svg viewBox="0 0 295 80" preserveAspectRatio="none"><polyline points="${pts}"/><circle cx="285" cy="14" r="4"/></svg>
        <span>${months.map(mo => `<small>${mo}</small>`).join('')}</span></span>`;
    }
    if (/v[ií]deo/i.test(label)) return `<span class="ing-video" role="img" aria-label="${label}"><i aria-hidden="true">▶</i><small>${label}</small></span>`;
    return null;
  }
  function ingChat(c) {
    const tool = c.tool ?? 'ChatGPT';
    const text = (t, m = {}) => {
      // Si el mensaje ya muestra la foto, sobra el «[Foto de tu sala]» del principio.
      if (m.image) t = t.replace(/^\s*\[[^\]]{2,48}\]\s*/, '');
      return lessonMarkup(t).split('\n').map(line => ingChatVisual(line, t) ?? line).join('<br>');
    };
    return `<figure class="ing-chat ${c.tone ? `is-${c.tone}` : ''}">${c.label ? `<figcaption>${escapeHTML(c.label)}</figcaption>` : ''}
      <div class="ing-chat-window"><header><i></i><i></i><i></i><b>${escapeHTML(tool)}</b></header>
      ${c.messages.map(m => `<div class="ing-msg is-${m.role === 'user' ? 'user' : 'ai'}"><small>${escapeHTML(m.role === 'user' ? ing().you : tool)}</small><div>${text(m.text ?? '', m)}${m.image ? ingImage(m.image) : ''}</div></div>`).join('')}
      </div></figure>`;
  }
  function ingBlocks(item, step) {
    let html = '';
    if (item.tap) html += ingTap(item);
    if (item.site) html += ingSite(item.site);
    if (item.deck) html += ingDeck(item.deck);
    if (item.decks) html += `<div class="ing-decks">${item.decks.map(d => ingDeck(d)).join('')}</div>`;
    if (item.matrix) html += ingMatrix(item.matrix);
    if (item.project) html += ingProject(item.project);
    if (item.cowork) html += ingCowork(item);
    if (item.swipe) html += ingSwipe(item);
    if (item.connect) html += ingConnect(item);
    if (item.sites) html += `<div class="ing-sites">${item.sites.map(s => ingSite(s)).join('')}</div>`;
    if (item.chat) html += ingChat(item.chat);
    // Dos chats para comparar: en el celular se ven de a uno, con pestañas (una idea por pantalla).
    if (item.chats) html += `<div class="ing-chats" data-show="0">${item.chats.length > 1 ? `<div class="ing-chat-tabs" role="tablist">${item.chats.map((c, i) => `<button type="button" role="tab" class="${i ? '' : 'is-on'}" data-journey-action="chat-tab" data-value="${i}">${escapeHTML(c.label ?? `Ejemplo ${i + 1}`)}</button>`).join('')}</div>` : ''}${item.chats.map(ingChat).join('')}</div>`;
    if (item.doc) html += `<article class="ing-doc"><header>${glyph('book')} ${escapeHTML(item.doc.title)}</header>${item.doc.text.split(/\n{2,}/).map(p => `<p>${lessonMarkup(p).replace(/\n/g, '<br>')}</p>`).join('')}</article>`;
    if (item.flow) html += `<div class="ing-flow">${item.flow.map(f => `<article><small>${escapeHTML(f.tag)}</small><h3>${f.emoji ? `<span class="ing-emo" aria-hidden="true">${f.emoji}</span>` : ''}${escapeHTML(f.title)}</h3>${f.text ? `<p>${lessonMarkup(f.text)}</p>` : ''}${f.image ? ingImage(f.image) : ''}</article>`).join('')}</div>`;
    if (item.gallery) html += `<div class="ing-gallery ${item.gallery.length === 3 ? 'is-three' : ''}">${item.gallery.map(g => ingImage(g)).join('')}</div>`;
    if (item.compare) html += `<div class="ing-compare" style="--pos:50%"><div class="ing-compare-stage">${ingImage(item.compare.before, 'ing-before')}${ingImage(item.compare.after, 'ing-after')}<i class="ing-compare-bar" aria-hidden="true"></i></div>
      <label class="ing-compare-range"><span>${escapeHTML(ing().before)}</span><input type="range" min="0" max="100" value="50" aria-label="${escapeHTML(ing().compare)}"><span>${escapeHTML(ing().after)}</span></label>
      <div class="ing-compare-captions"><p><b>${escapeHTML(ing().before)}:</b> ${lessonMarkup(item.compare.before.caption ?? '')}</p><p><b>${escapeHTML(ing().after)}:</b> ${lessonMarkup(item.compare.after.caption ?? '')}</p></div></div>`;
    if (item.cards) {
      const flipped = progress().activities?.[item.id]?.flipped ?? [];
      html += `<p class="ing-cards-hint">${glyph('sparkles')} ${escapeHTML(item.cardsHint ?? ing().cardsHint)}</p><div class="ing-cards">${item.cards.map((c, i) => `<button type="button" class="ing-card ${flipped.includes(i) ? 'is-flipped' : ''}" data-journey-action="flip" data-value="${i}">
        <span class="ing-card-front">${c.image ? ingImage(c.image) : ''}<b>${c.emoji ? `<span class="ing-emo" aria-hidden="true">${c.emoji}</span> ` : ''}${escapeHTML(c.front)}</b><small>${escapeHTML(ing().tap)}</small></span>
        <span class="ing-card-back"><b>${escapeHTML(c.front)}</b><p>${lessonMarkup(c.back)}</p></span></button>`).join('')}</div>
        ${item.cardsDone ? `<div class="ing-cards-done journey-reading-note" ${readingDone(step) ? '' : 'hidden'}><span aria-hidden="true">${glyph('sparkles')}</span><div><p><b>Nia:</b> ${lessonMarkup(item.cardsDone)}</p></div></div>` : ''}`;
    }
    return html;
  }
  // Insignias en estilo medalla (elegido el 2026-12-17). Cada misión puede traer la suya («badgeImage» en el
  // primer paso o en el cierre: nombre del archivo en /insignias/); si no, una de las 3 medallas de muestra.
  const badgeImg = (n = moduleNumber(), css = 'ing-badge-img', propia = '') => `<img class="${css}" src="/insignias/${propia || `medalla-${(Number(n) - 1) % 3 + 1}`}.png" alt="" aria-hidden="true">`;
  // I · Cierre con insignia (pasos 20 y 25 de Mayra) y, en la última misión, el Álbum de tu ruta.
  function closing(item) {
    const c = item.closing, t = ing();
    const album = c.album ? `<section class="ing-album"><h2>${glyph('award')} ${escapeHTML(t.album)}</h2><p>${escapeHTML(t.albumLead)}</p><ol>${trail.modules.map(m => {
      const locale = m.i18n[state.lang], entry = state.trailJourney?.[slug()]?.[m.number]?.[state.lang];
      const challengeStep = locale.steps.find(s => s.type === 'challenge');
      const prompt = (challengeStep ? entry?.activities?.[challengeStep.id]?.prompts : entry?.tutorPrompts)?.at(-1);
      const badge = locale.steps.at(-1)?.closing?.badge;
      return `<li><small>${escapeHTML(t.mission)} ${m.number}${badge ? ` · ${escapeHTML(badge)}` : ''}</small><b>${escapeHTML(locale.title)}</b><p>${prompt ? escapeHTML(prompt) : `<i>${escapeHTML(t.albumEmpty)}</i>`}</p></li>`;
    }).join('')}</ol></section>` : '';
    return `<div class="ing-closing">${ingImage({ id: 'nia-celebra', label: t.niaCelebrates, ratio: '1/1' }, 'ing-avatar is-big')}
      <p class="ing-closing-lead">${lessonMarkup(c.lead)}</p>
      ${c.badge ? `<section class="ing-badge">${badgeImg(moduleNumber(), 'ing-badge-img', c.badgeImage)}<div><small>${escapeHTML(t.badgeUnlocked)}</small><b>${escapeHTML(c.badge)}</b>${c.badgeText ? `<p>${lessonMarkup(c.badgeText)}</p>` : ''}</div></section>` : ''}
      <section class="ing-skills"><h2>${escapeHTML(t.skills)}</h2><ul>${c.skills.map(s => `<li>${glyph('check')} ${lessonMarkup(s)}</li>`).join('')}</ul></section>
      ${album}
      <section class="ing-nia-message"><small>${escapeHTML(t.niaMessage)}</small>${c.message.split(/\n{2,}/).map(p => `<p>${lessonMarkup(p)}</p>`).join('')}</section></div>`;
  }
  // Pantalla de introducción: objetivo, mensaje de Nia e insignia (paso 03 de Mayra).
  function openingExtras(first) {
    const t = ing();
    return `${first.level ? `<p class="ing-level">${glyph('sparkles')} ${escapeHTML(t.level)}: <b>${escapeHTML(first.level)}</b></p>` : ''}${first.objective ? `<div class="ing-objective"><small>${glyph('target')} ${escapeHTML(t.objective)}</small><p>${lessonMarkup(first.objective)}</p></div>` : ''}
      ${first.nia ? `<div class="ing-nia is-intro">${ingImage({ id: 'nia', label: t.nia, ratio: '1/1' }, 'ing-avatar')}<div><b>Nia</b><p>${lessonMarkup(first.nia)}</p></div></div>` : ''}
      ${first.badge ? `<p class="ing-badge-preview">${badgeImg(moduleNumber(), 'ing-badge-mini', first.badgeImage)} ${escapeHTML(t.badgeOnFinish)} <b>${escapeHTML(first.badge)}</b></p>` : ''}`;
  }
  // ─── INGENIA V2 · bloques por especialidad (2026-12-11) ─────────────────────
  // Cada bloque se describe con datos en el paso; ninguno depende de una ruta concreta.
  //  · site    (lectura o junto a un ejercicio): página web en miniatura dentro de una ventana
  //            tipo constructor, con chat opcional, vista ordenador/móvil y la pieza nueva resaltada.
  //  · builder + sort: clasificar cada elemento en una de varias columnas.
  //  · fill_blanks + order: tocar las tarjetas en el orden correcto.
  //  · quiz + spot: tocar la frase o el elemento que tiene el problema.
  const SITE_THEMES = ['arena', 'bosque', 'noche', 'coral', 'lila'];
  function ingSite(s, extraClass = '') {
    const t = ing();
    const theme = SITE_THEMES.includes(s.theme) ? s.theme : 'arena';
    const hl = kind => (s.highlight ?? []).includes(kind) ? ' is-new' : '';
    const sec = (s.sections ?? []).map(x => {
      const items = x.items ?? [];
      const inner =
        x.kind === 'gallery' ? `<div class="ing-site-tiles">${(items.length ? items : ['', '', '']).map((it, i) => `<span style="--n:${i}">${escapeHTML(it)}</span>`).join('')}</div>`
        : x.kind === 'form' ? `<div class="ing-site-form">${items.map(it => `<label>${escapeHTML(it)}<i></i></label>`).join('')}<b>${escapeHTML(x.button ?? t.siteSend)}</b></div>`
        : x.kind === 'quote' ? `<blockquote>${escapeHTML(items[0] ?? '')}<cite>${escapeHTML(items[1] ?? '')}</cite></blockquote>`
        : items.length ? `<ul>${items.map(it => `<li>${escapeHTML(it)}</li>`).join('')}</ul>` : '';
      return `<section class="ing-site-sec is-${escapeHTML(x.kind ?? 'list')}${hl(x.kind)}${x.broken ? ' is-broken' : ''}">${x.title ? `<h4>${escapeHTML(x.title)}</h4>` : ''}${x.text ? `<p>${escapeHTML(x.text)}</p>` : ''}${inner}</section>`;
    }).join('');
    const page = `<div class="ing-site-page theme-${theme}">
      <nav class="ing-site-nav${hl('nav')}"><b>${escapeHTML(s.name ?? '')}</b>${(s.menu ?? []).map(m => `<span>${escapeHTML(m)}</span>`).join('')}</nav>
      <header class="ing-site-hero${hl('hero')}">${s.kicker ? `<small>${escapeHTML(s.kicker)}</small>` : ''}<h3>${escapeHTML(s.title ?? s.name ?? '')}</h3>${s.tagline ? `<p>${escapeHTML(s.tagline)}</p>` : ''}${s.button ? `<b class="ing-site-cta">${escapeHTML(s.button)}</b>` : ''}</header>
      ${sec}${s.footer ? `<footer>${escapeHTML(s.footer)}</footer>` : ''}</div>`;
    const chat = s.chat ? `<aside class="ing-site-chat">${s.chat.map(m => `<div class="ing-msg is-${m[0] === 'tu' ? 'user' : 'ai'}"><small>${escapeHTML(m[0] === 'tu' ? t.you : s.tool ?? 'Lovable')}</small><div>${lessonMarkup(m[1]).replace(/\n/g, '<br>')}</div></div>`).join('')}</aside>` : '';
    return `<figure class="ing-site ${s.device === 'mobile' ? 'is-mobile' : ''} ${extraClass}">${s.label ? `<figcaption>${escapeHTML(s.label)}</figcaption>` : ''}
      <div class="ing-site-window"><header><i></i><i></i><i></i><b>${escapeHTML(s.tool ?? 'Lovable')}</b>
        <span class="ing-site-url">${escapeHTML(s.url ?? t.sitePreview)}</span>
        <span class="ing-site-devices" role="group" aria-label="${escapeHTML(t.siteDevice)}">${control(t.siteDesktop, 'site-device', 'desktop', 'ing-site-dev', escapeHTML(t.siteDesktop))}${control(t.siteMobile, 'site-device', 'mobile', 'ing-site-dev', escapeHTML(t.siteMobile))}</span></header>
        <div class="ing-site-body ${chat ? 'has-chat' : ''}">${chat}<div class="ing-site-view">${page}</div></div></div>
      ${s.caption ? `<p class="ing-site-caption">${lessonMarkup(s.caption)}</p>` : ''}</figure>`;
  }
  //  · deck (lectura): tarjetas de una presentación de Gamma. Con themes cambia de estilo con un clic;
  //    con formats muestra la misma idea como presentación, documento, página web o publicación para redes.
  const DECK_FORMATS = ['slides', 'doc', 'web', 'social'];
  function ingDeck(d, extraClass = '') {
    const t = ing();
    const theme = SITE_THEMES.includes(d.theme) ? d.theme : 'arena';
    const format = DECK_FORMATS.includes(d.format) ? d.format : 'slides';
    const cards = (d.cards ?? []).map((c, i) => `<article class="ing-deck-card${(d.highlight ?? []).includes(i) ? ' is-new' : ''}${(d.broken ?? []).includes(i) ? ' is-broken' : ''}${c.image ? ' has-img' : ''}" data-n="${i + 1}">
      ${c.image ? `<span class="ing-deck-img">${glyph('sparkles')}<em>${escapeHTML(c.image)}</em></span>` : ''}
      <div>${c.kicker ? `<small>${escapeHTML(c.kicker)}</small>` : ''}<h4>${escapeHTML(c.title ?? '')}</h4>${c.big ? `<strong>${escapeHTML(c.big)}</strong>` : ''}${c.text ? `<p>${escapeHTML(c.text)}</p>` : ''}${c.points?.length ? `<ul>${c.points.map(x => `<li>${escapeHTML(x)}</li>`).join('')}</ul>` : ''}</div></article>`).join('');
    const themes = d.themes?.length ? `<span class="ing-deck-opts" role="group" aria-label="${escapeHTML(t.deckStyle)}"><small>${escapeHTML(t.deckStyle)}</small>${d.themes.filter(x => SITE_THEMES.includes(x)).map(x => control(t.deckThemes?.[x] ?? x, 'deck-theme', x, `ing-deck-opt swatch-${x}${x === theme ? ' is-on' : ''}`, `<i></i>${escapeHTML(t.deckThemes?.[x] ?? x)}`)).join('')}</span>` : '';
    const formats = d.formats?.length ? `<span class="ing-deck-opts" role="group" aria-label="${escapeHTML(t.deckFormat)}"><small>${escapeHTML(t.deckFormat)}</small>${d.formats.filter(x => DECK_FORMATS.includes(x)).map(x => control(t.deckFormats?.[x] ?? x, 'deck-format', x, `ing-deck-opt${x === format ? ' is-on' : ''}`, escapeHTML(t.deckFormats?.[x] ?? x))).join('')}</span>` : '';
    return `<figure class="ing-deck ${extraClass}">${d.label ? `<figcaption>${escapeHTML(d.label)}</figcaption>` : ''}
      <div class="ing-site-window"><header><i></i><i></i><i></i><b>${escapeHTML(d.tool ?? 'Gamma')}</b>${d.url ? `<span class="ing-site-url">${escapeHTML(d.url)}</span>` : ''}</header>
        ${themes || formats ? `<div class="ing-deck-bar">${formats}${themes}</div>` : ''}
        <div class="ing-deck-view"><div class="ing-deck-cards theme-${theme} format-${format}">${d.name ? `<b class="ing-deck-name">${escapeHTML(d.name)}</b>` : ''}${cards}</div></div></div>
      ${d.caption ? `<p class="ing-site-caption">${lessonMarkup(d.caption)}</p>` : ''}</figure>`;
  }
  function deckSwitch(kind, value, trigger) {
    const fig = trigger.closest('.ing-deck'), box = fig?.querySelector('.ing-deck-cards');
    if (!box) return;
    const list = kind === 'theme' ? SITE_THEMES : DECK_FORMATS;
    list.forEach(x => box.classList.toggle(`${kind === 'theme' ? 'theme' : 'format'}-${x}`, x === value));
    trigger.parentElement.querySelectorAll('.ing-deck-opt').forEach(b => b.classList.toggle('is-on', b === trigger));
  }
  //  · matrix  (lectura): tabla de decisión con pesos que se mueven y totales en vivo (artefacto).
  //  · project (lectura): un proyecto con instrucciones, archivos y conversaciones.
  //  · cowork  (lectura): un encargo paso a paso; la persona aprueba el plan y da o niega permisos.
  function ingMatrix(m) {
    const t = ing();
    const head = `<tr><th>${escapeHTML(t.matrixOption)}</th>${m.criteria.map((c, i) => `<th><span>${escapeHTML(c.name)}</span>
      <label class="ing-matrix-weight"><small>${escapeHTML(t.matrixWeight)}</small><input type="range" min="0" max="5" step="1" value="${Number(c.weight) || 0}" data-col="${i}" aria-label="${escapeHTML(t.matrixWeight + ': ' + c.name)}"><b>${Number(c.weight) || 0}</b></label></th>`).join('')}<th>${escapeHTML(t.matrixTotal)}</th></tr>`;
    const totals = m.options.map(o => o.scores.reduce((sum, s, i) => sum + (Number(s) || 0) * (Number(m.criteria[i]?.weight) || 0), 0));
    const best = Math.max(...totals);
    const rows = m.options.map((o, r) => `<tr class="${totals[r] === best && best > 0 ? 'is-best' : ''}"><th scope="row">${escapeHTML(o.name)}</th>${o.scores.map((s, i) => `<td data-col="${i}" data-score="${Number(s) || 0}"><span class="ing-dots" style="--v:${Number(s) || 0}">${'●'.repeat(Number(s) || 0)}<i>${'●'.repeat(5 - (Number(s) || 0))}</i></span></td>`).join('')}<td class="ing-matrix-total">${totals[r]}</td></tr>`).join('');
    return `<figure class="ing-matrix"><div class="ing-chat-window"><header><i></i><i></i><i></i><b>${escapeHTML(m.tool ?? 'Claude')}</b><span class="ing-matrix-tag">${escapeHTML(t.artifact)}</span></header>
      ${m.title ? `<h3>${escapeHTML(m.title)}</h3>` : ''}<div class="ing-matrix-scroll"><table>${head}${rows}</table></div>
      <p class="ing-matrix-hint">${glyph('sparkles')} ${escapeHTML(m.hint ?? t.matrixHint)}</p></div>${m.caption ? `<figcaption>${lessonMarkup(m.caption)}</figcaption>` : ''}</figure>`;
  }
  function updateMatrix(table) {
    const weights = [...table.querySelectorAll('input[data-col]')].map(input => { input.nextElementSibling.textContent = input.value; return Number(input.value); });
    const totals = [...table.querySelectorAll('tr')].filter(tr => tr.querySelector('td')).map(tr => {
      const total = [...tr.querySelectorAll('td[data-col]')].reduce((sum, td) => sum + Number(td.dataset.score) * weights[Number(td.dataset.col)], 0);
      tr.querySelector('.ing-matrix-total').textContent = total; return [tr, total];
    });
    const best = Math.max(...totals.map(([, v]) => v));
    totals.forEach(([tr, v]) => tr.classList.toggle('is-best', v === best && best > 0));
  }
  function ingProject(p) {
    const t = ing();
    return `<figure class="ing-project"><div class="ing-chat-window"><header><i></i><i></i><i></i><b>${escapeHTML(p.tool ?? 'Claude')}</b><span class="ing-matrix-tag">${escapeHTML(t.project)}</span></header>
      <h3>${glyph('layers')} ${escapeHTML(p.name)}</h3>
      <div class="ing-project-grid"><section><small>${escapeHTML(t.projectInstructions)}</small><p>${lessonMarkup(p.instructions ?? '')}</p></section>
        <section><small>${escapeHTML(t.projectFiles)}</small><ul>${(p.files ?? []).map(f => `<li>${glyph('book')} ${escapeHTML(f)}</li>`).join('')}</ul></section>
        <section class="is-wide"><small>${escapeHTML(t.projectChats)}</small><ul>${(p.chats ?? []).map(c => `<li>${escapeHTML(c)}</li>`).join('')}</ul></section></div></div>
      ${p.caption ? `<figcaption>${lessonMarkup(p.caption)}</figcaption>` : ''}</figure>`;
  }
  function coworkEntry(item) { const a = (progress().activities ??= Object.create(null)); return a[item.id] ??= { cowork: 0, answers: [] }; }
  function ingCowork(item) {
    const c = item.cowork, t = ing(), entry = coworkEntry(item), at = Math.min(entry.cowork ?? 0, c.stages.length - 1);
    const shown = c.stages.slice(0, at + 1);
    let files = c.files ?? [];
    shown.forEach(s => { if (s.files) files = s.files; });
    const log = shown.map((s, i) => {
      const answer = entry.answers?.[i];
      const reply = s.ask && answer != null ? `<div class="ing-msg is-user"><small>${escapeHTML(t.you)}</small><div>${escapeHTML(answer ? s.yesLabel ?? t.allow : s.noLabel ?? t.deny)}</div></div>
        <div class="ing-msg is-ai"><small>${escapeHTML(c.tool ?? 'Claude')}</small><div>${lessonMarkup(answer ? s.yes : s.no).replace(/\n/g, '<br>')}</div></div>` : '';
      return `<div class="ing-cowork-step ${s.ask ? 'is-ask' : ''} ${s.done ? 'is-done' : ''}"><div class="ing-msg is-ai"><small>${escapeHTML(c.tool ?? 'Claude')}${s.tag ? ` · ${escapeHTML(s.tag)}` : ''}</small><div>${lessonMarkup(s.text).replace(/\n/g, '<br>')}</div></div>${reply}</div>`;
    }).join('');
    const current = c.stages[at], finished = at === c.stages.length - 1 && (!current.ask || entry.answers?.[at] != null);
    const buttons = finished ? `<p class="ing-cowork-end">${glyph('check')} ${escapeHTML(t.coworkDone)}</p>`
      : current.ask && entry.answers?.[at] == null ? `${control(current.yesLabel ?? t.allow, 'cowork', 'yes', 'ing-pick is-strong', escapeHTML(current.yesLabel ?? t.allow))}${control(current.noLabel ?? t.deny, 'cowork', 'no', 'ing-pick', escapeHTML(current.noLabel ?? t.deny))}`
      : control(current.next ?? t.coworkNext, 'cowork', 'next', 'ing-pick is-strong', `${escapeHTML(current.next ?? t.coworkNext)} ${glyph('right')}`);
    return `<figure class="ing-cowork"><div class="ing-chat-window"><header><i></i><i></i><i></i><b>${escapeHTML(c.tool ?? 'Claude')}</b><span class="ing-matrix-tag">${escapeHTML(t.cowork)}</span></header>
      <div class="ing-cowork-body"><aside><small>${glyph('layers')} ${escapeHTML(c.folder ?? '')}</small><ul>${files.map(f => `<li class="${/^\s*\+/.test(f) ? 'is-new' : /^\s*-/.test(f) ? 'is-gone' : ''} ${/^\s+/.test(f) ? 'is-in' : ''} ${/\/$/.test(f) ? 'is-folder' : ''}">${escapeHTML(f.replace(/^\s*[+-]?\s*/, ''))}</li>`).join('')}</ul></aside>
        <div class="ing-cowork-log"><div class="ing-msg is-user"><small>${escapeHTML(t.you)}</small><div>${lessonMarkup(c.task)}</div></div>${log}<div class="ing-cowork-actions">${buttons}</div></div></div></div></figure>`;
  }
  function coworkStep(value) {
    const step = stage(), item = steps[step - 1];
    if (!item?.cowork) return;
    const entry = coworkEntry(item), c = item.cowork, at = Math.min(entry.cowork ?? 0, c.stages.length - 1);
    if (c.stages[at].ask && entry.answers?.[at] == null) { (entry.answers ??= [])[at] = value === 'yes'; }
    if (at < c.stages.length - 1 && (!c.stages[at].ask || entry.answers?.[at] != null)) entry.cowork = at + 1;
    save();
    const fig = app.querySelector('.ing-cowork');
    if (fig) fig.outerHTML = ingCowork(item);
    app.querySelector('.journey-player-action').innerHTML = playerAction(step);
    app.querySelector('.ing-cowork-actions button, .ing-cowork-end')?.focus?.();
  }
  function coworkDone(item) {
    const entry = progress().activities?.[item.id], c = item.cowork, last = c.stages.length - 1;
    return (entry?.cowork ?? 0) >= last && (!c.stages[last].ask || entry?.answers?.[last] != null);
  }
  // ─── INGENIA V2 · laboratorio de evaluación (2026-12-11, solo en local) ──────
  //  · swipe:   una carta a la vez (texto o imagen) y dos lados; la alumna la manda a su lado.
  //             Acierto → sigue; error → Nia explica y la carta vuelve al final del mazo.
  //  · connect: dos columnas que se unen con líneas (problema → solución, imagen → prompt).
  //  Las dos van dentro de una lectura y el paso no termina hasta acabarlas.
  function swipeEntry(item) {
    const a = (progress().activities ??= Object.create(null));
    const e = a[item.id] ??= {};
    if (!Array.isArray(e.queue)) Object.assign(e, { queue: item.swipe.cards.map((_, i) => i), firstTry: [], missed: [], last: null });
    return e;
  }
  function swipeDone(item) { return swipeEntry(item).queue.length === 0; }
  function ingSwipe(item) {
    const s = item.swipe, e = swipeEntry(item), total = s.cards.length, sorted = total - e.queue.length;
    const side = (k) => `<div class="ing-swipe-pile is-${k}"><b>${escapeHTML(s[k])}</b><small>${glyph(k === 'left' ? 'left' : 'right')}</small></div>`;
    const last = e.last ? `<div class="ing-swipe-toast ${e.last.ok ? 'is-ok' : 'is-wrong'}" role="status">${e.last.ok ? `${glyph('check')} <b>${escapeHTML(s.correct ?? '¡Correcto!')}</b>` : `<b>Nia:</b>`} ${lessonMarkup(e.last.why ?? '')}</div>` : '';
    const slot = last || '<div class="ing-swipe-toast is-empty" aria-hidden="true"></div>';
    if (!e.queue.length) {
      const first = e.firstTry.length;
      return `<div class="ing-swipe is-done">${last}<div class="ing-lab-result">${glyph('award')}<div><b>${escapeHTML(s.doneTitle ?? '¡Desafío completo!')}</b><p>${first} de ${total} a la primera. ${lessonMarkup(s.done ?? '')}</p></div></div></div>`;
    }
    const card = s.cards[e.queue[0]];
    if (s.mode === 'botones') {
      // Propuesta (2026-12-17): una carta por pantalla, dos botones grandes, sin deslizar y con contador.
      // En el repaso cada carta trae sus propias dos respuestas (card.left / card.right).
      const btn = (k) => { const label = card[k] ?? s[k], emoji = card[k] ? card[k + 'Emoji'] : s[k + 'Emoji'];
        return control(label, 'swipe', k, `ing-pick ing-big-pick is-${k}`, `${emoji ? `<i aria-hidden="true">${emoji}</i>` : ''}${escapeHTML(label)}`); };
      return `<div class="ing-swipe is-buttons">
        <p class="ing-swipe-count">${sorted + 1} de ${total}</p>
        <p class="ing-swipe-question">${lessonMarkup(s.question)}</p>
        <article class="ing-swipe-card ${card.image ? 'has-image' : ''}" aria-label="${escapeHTML(card.text ?? s.question)}">${card.image ? ingImage({ ...card.image, label: card.image.label ?? '' }) : ''}${card.text ? `<p>${lessonMarkup(card.text)}</p>` : ''}</article>
        <div class="ing-big-picks">${btn('left')}${btn('right')}</div>${last}</div>`;
    }
    return `<div class="ing-swipe" data-left="${escapeHTML(s.left)}" data-right="${escapeHTML(s.right)}">
      <p class="ing-swipe-question">${lessonMarkup(s.question)}</p>${slot}
      <div class="ing-swipe-table">${side('left')}
        <div class="ing-swipe-stack"><i></i><i></i>
          <article class="ing-swipe-card ${card.image ? 'has-image' : ''}" tabindex="0" aria-label="${escapeHTML(card.text ?? s.question)}">${card.image ? ingImage({ ...card.image, label: card.image.label ?? '' }) : ''}${card.text ? `<p>${lessonMarkup(card.text)}</p>` : ''}</article></div>
        ${side('right')}</div>
      <div class="ing-swipe-buttons">${control(s.left, 'swipe', 'left', 'ing-pick is-left', `${glyph('left')} ${escapeHTML(s.left)}`)}<span>${sorted + 1} / ${total}</span>${control(s.right, 'swipe', 'right', 'ing-pick is-right', `${escapeHTML(s.right)} ${glyph('right')}`)}</div></div>`;
  }
  function swipeTo(value) {
    const step = stage(), item = steps[step - 1];
    if (!item?.swipe) return;
    const e = swipeEntry(item);
    if (!e.queue.length || swipeBusy) return;
    const index = e.queue[0], card = item.swipe.cards[index], ok = card.side === value;
    swipeBusy = true;
    const el = app.querySelector('.ing-swipe-card');
    el?.classList.add(`fly-${value}`, ok ? 'is-ok' : 'is-wrong');
    ok ? sound.playCorrect() : sound.playIncorrect();
    setTimeout(() => {
      swipeBusy = false;
      e.queue.shift();
      if (ok) { if (!e.missed.includes(index)) e.firstTry.push(index); }
      else { e.missed.push(index); e.queue.push(index); }
      e.last = { ok, why: ok ? card.ok ?? '' : card.why };
      save();
      const box = app.querySelector('.ing-swipe');
      if (box) box.outerHTML = ingSwipe(item);
      app.querySelector('.journey-player-action').innerHTML = playerAction(step);
    }, 380);
  }
  let swipeBusy = false, swipeDrag = null;
  app.addEventListener('pointerdown', (event) => {
    const card = event.target.closest('.ing-swipe-card');
    if (!card || swipeBusy || card.closest('.is-buttons')) return;
    swipeDrag = { card, x: event.clientX };
    card.setPointerCapture(event.pointerId);
  });
  app.addEventListener('pointermove', (event) => {
    if (!swipeDrag) return;
    const dx = event.clientX - swipeDrag.x;
    swipeDrag.card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
    app.querySelector('.ing-swipe-pile.is-left')?.classList.toggle('is-hot', dx < -60);
    app.querySelector('.ing-swipe-pile.is-right')?.classList.toggle('is-hot', dx > 60);
  });
  const endDrag = (event) => {
    if (!swipeDrag) return;
    const dx = event.clientX - swipeDrag.x, card = swipeDrag.card;
    swipeDrag = null;
    if (Math.abs(dx) > 90) swipeTo(dx < 0 ? 'left' : 'right');
    else card.style.transform = '';
    app.querySelectorAll('.ing-swipe-pile').forEach(p => p.classList.remove('is-hot'));
  };
  app.addEventListener('pointerup', endDrag);
  app.addEventListener('pointercancel', endDrag);
  app.addEventListener('keydown', (event) => {
    if (!event.target.closest?.('.ing-swipe-card')) return;
    if (event.key === 'ArrowLeft') swipeTo('left');
    if (event.key === 'ArrowRight') swipeTo('right');
  });


  // Pedido de Camila (2026-12-17): «Mira cómo se hace». Una pantalla de ejemplo de la herramienta
  // en la que un dedo muestra dónde tocar, paso a paso, en bucle. Debajo, los pasos en texto
  // (se pueden tocar para ir a uno y pausar).
  //  tap: { tool, chips?:[…], live?:bool, frames:[{ cap, hit, menu?:{items,pick,side?}, type?, attach?,
  //         user?, ai?, toggle?, screen?:{emoji,title,text}, toast? }] }
  //  hit: 'plus' | 'send' | 'mic' | 'live' | 'menu' | 'field' | 'chip:N' | 'item:N' | 'screen' | 'msg'
  const tapSpecs = new Map();
  function tapState(spec, k) {
    const st = { msgs: [], chips: new Set(), attach: '', type: '' };
    spec.frames.slice(0, k + 1).forEach((f, i) => {
      if (f.toggle) st.chips.has(f.toggle) ? st.chips.delete(f.toggle) : st.chips.add(f.toggle);
      if (f.attach) st.attach = f.attach;
      if (f.user) { st.msgs.push({ who: 'user', text: f.user, attach: st.attach }); st.attach = ''; st.type = ''; }
      if (f.ai) st.msgs.push({ who: 'ai', text: f.ai });
      st.type = f.type ?? (f.user ? '' : st.type);
    });
    return st;
  }
  function tapScreen(spec, k) {
    const f = spec.frames[k], st = tapState(spec, k), tool = escapeHTML(spec.tool ?? 'ChatGPT');
    const hot = (name) => f.hit === name ? ' is-hot' : '';
    const chips = (spec.chips ?? []).map((c, i) => `<span class="ing-tap-chip${st.chips.has(c) ? ' is-on' : ''}${hot('chip:' + i)}" data-tap="chip:${i}">${escapeHTML(c)}</span>`).join('');
    const msgs = st.msgs.map((m, i) => `<div class="ing-tap-msg is-${m.who}${i === st.msgs.length - 1 && f.hit === 'msg' ? ' is-hot' : ''}" ${i === st.msgs.length - 1 ? 'data-tap="msg"' : ''}>${m.attach ? `<span class="ing-tap-file">${escapeHTML(m.attach)}</span>` : ''}${lessonMarkup(m.text)}</div>`).join('');
    const menu = f.menu ? `<div class="ing-tap-menu${f.menu.side ? ' is-side' : ''}">${f.menu.title ? `<small>${escapeHTML(f.menu.title)}</small>` : ''}${f.menu.items.map((it, i) => `<span class="${f.menu.pick === i && f.hit === 'item:' + i ? 'is-hot' : ''}${f.menu.on?.includes(i) ? ' is-on' : ''}" data-tap="item:${i}">${escapeHTML(it)}</span>`).join('')}</div>` : '';
    const screen = f.screen ? `<div class="ing-tap-over${hot('screen')}" data-tap="screen"><i aria-hidden="true">${f.screen.emoji ?? '📷'}</i><b>${escapeHTML(f.screen.title ?? '')}</b>${f.screen.text ? `<p>${lessonMarkup(f.screen.text)}</p>` : ''}</div>` : '';
    return `<div class="ing-tap-phone">
      <header><span class="ing-tap-btn${hot('menu')}" data-tap="menu">☰</span><b>${tool}</b><span></span></header>
      <div class="ing-tap-body">${msgs || `<p class="ing-tap-empty">¿En qué te ayudo hoy?</p>`}</div>
      ${f.toast ? `<div class="ing-tap-toast">${escapeHTML(f.toast)}</div>` : ''}
      ${chips ? `<div class="ing-tap-chips">${chips}</div>` : ''}
      <div class="ing-tap-bar"><span class="ing-tap-btn${hot('plus')}" data-tap="plus">＋</span>
        <span class="ing-tap-field${hot('field')}" data-tap="field">${st.attach ? `<span class="ing-tap-file">${escapeHTML(st.attach)}</span>` : ''}${st.type ? escapeHTML(st.type) : '<em>Escribe aquí…</em>'}</span>
        <span class="ing-tap-btn${hot('mic')}" data-tap="mic">🎙️</span>${spec.live ? `<span class="ing-tap-btn is-live${hot('live')}" data-tap="live">〰️</span>` : ''}<span class="ing-tap-btn is-send${hot('send')}" data-tap="send">➤</span></div>
      ${menu}${screen}<i class="ing-tap-finger" aria-hidden="true">👆</i></div>`;
  }
  function ingTap(item) {
    const spec = item.tap; tapSpecs.set(item.id, spec);
    return `<figure class="ing-tap" data-tap-id="${escapeHTML(item.id)}" data-frame="0">
      <div class="ing-tap-stage">${tapScreen(spec, 0)}</div>
      <figcaption><p class="ing-tap-note">👀 Pantalla de ejemplo: en tu celular el botón puede estar en otro lugar.</p>
        <ol class="ing-tap-steps">${spec.frames.map((f, i) => `<li class="${i === 0 ? 'is-now' : ''}" data-journey-action="tap-go" data-value="${i}"><span>${lessonMarkup(f.cap)}</span></li>`).join('')}</ol>
        <button type="button" class="ing-tap-play" data-journey-action="tap-play">⏸ Pausar</button></figcaption></figure>`;
  }
  function tapPaint(fig, k) {
    const spec = tapSpecs.get(fig.dataset.tapId); if (!spec) return;
    fig.dataset.frame = k;
    const stage = fig.querySelector('.ing-tap-stage');
    stage.innerHTML = tapScreen(spec, k);
    fig.querySelectorAll('.ing-tap-steps li').forEach((li, i) => li.classList.toggle('is-now', i === k));
    const phone = stage.querySelector('.ing-tap-phone'), finger = stage.querySelector('.ing-tap-finger');
    const target = phone.querySelector('.is-hot');
    if (!target) { finger.style.opacity = 0; return; }
    const a = phone.getBoundingClientRect(), b = target.getBoundingClientRect();
    finger.style.opacity = 1;
    finger.style.left = `${b.left - a.left + b.width / 2 - 6}px`;
    finger.style.top = `${b.top - a.top + b.height / 2 - 2}px`;
  }
  setInterval(() => {
    for (const fig of app.querySelectorAll('.ing-tap:not(.is-paused)')) {
      const spec = tapSpecs.get(fig.dataset.tapId); if (!spec) continue;
      tapPaint(fig, (Number(fig.dataset.frame) + 1) % spec.frames.length);
    }
  }, 2800);

  const CONNECT_COLORS = ['#e0559b', '#3cc6e8', '#46d39a', '#a98bf0', '#f2b134', '#ff7a59'];
  function connectEntry(item) {
    const a = (progress().activities ??= Object.create(null));
    const e = a[item.id] ??= {};
    if (!Array.isArray(e.done)) Object.assign(e, { done: [], misses: 0, pick: null, last: null });
    return e;
  }
  function connectDone(item) { return connectEntry(item).done.length === item.connect.left.length; }
  function connectSide(entry) {
    return `${entry.image ? ingImage({ ...entry.image, label: entry.image.label ?? '' }) : ''}${entry.text ? `<span>${lessonMarkup(entry.text)}</span>` : ''}`;
  }
  function ingConnect(item) {
    const c = item.connect, e = connectEntry(item);
    const colorOf = (li) => CONNECT_COLORS[e.done.indexOf(li) % CONNECT_COLORS.length];
    const rightOwner = (ri) => c.left.findIndex((_, li) => c.pairs[li] === ri && e.done.includes(li));
    const left = c.left.map((entry, li) => {
      const done = e.done.includes(li), picked = e.pick?.side === 'l' && e.pick.i === li;
      return `<button type="button" class="ing-connect-item is-left ${done ? 'is-done' : ''} ${picked ? 'is-picked' : ''} ${entry.image ? 'has-image' : ''}" data-journey-action="connect" data-value="l:${li}" ${done ? `style="--c:${colorOf(li)}" disabled` : ''}>${connectSide(entry)}<i class="ing-connect-dot"></i></button>`;
    }).join('');
    const right = c.right.map((entry, ri) => {
      const owner = rightOwner(ri), picked = e.pick?.side === 'r' && e.pick.i === ri;
      return `<button type="button" class="ing-connect-item is-right ${owner >= 0 ? 'is-done' : ''} ${picked ? 'is-picked' : ''}" data-journey-action="connect" data-value="r:${ri}" ${owner >= 0 ? `style="--c:${colorOf(owner)}" disabled` : ''}><i class="ing-connect-dot"></i>${connectSide(entry)}</button>`;
    }).join('');
    const finished = e.done.length === c.left.length;
    const last = e.last ? `<div class="ing-swipe-toast ${e.last.ok ? 'is-ok' : 'is-wrong'}" role="status">${e.last.ok ? `${glyph('check')} <b>${escapeHTML(c.correct ?? '¡Correcto!')}</b>` : '<b>Nia:</b>'} ${lessonMarkup(e.last.why ?? '')}</div>` : '';
    return `<div class="ing-connect ${finished ? 'is-finished' : ''}">
      <p class="ing-swipe-question">${lessonMarkup(c.question)}</p>${finished ? '' : last}
      <div class="ing-connect-board"><svg class="ing-connect-lines" aria-hidden="true"></svg>
        <div class="ing-connect-col">${c.leftLabel ? `<small>${escapeHTML(c.leftLabel)}</small>` : ''}${left}</div>
        <div class="ing-connect-col">${c.rightLabel ? `<small>${escapeHTML(c.rightLabel)}</small>` : ''}${right}</div></div>
      ${finished ? `<div class="ing-lab-result">${glyph('award')}<div><b>${escapeHTML(c.doneTitle ?? '¡Todo conectado!')}</b><p>${e.misses === 0 ? 'Sin errores.' : `${e.misses} ${e.misses === 1 ? 'error' : 'errores'} en el camino.`} ${lessonMarkup(c.done ?? '')}</p></div></div>` : ''}</div>`;
  }
  function connectPick(value) {
    const step = stage(), item = steps[step - 1];
    if (!item?.connect) return;
    const c = item.connect, e = connectEntry(item), [side, n] = value.split(':'), i = Number(n);
    if (!e.pick || e.pick.side === side) { e.pick = e.pick?.side === side && e.pick.i === i ? null : { side, i }; e.last = null; }
    else {
      const li = side === 'l' ? i : e.pick.i, ri = side === 'r' ? i : e.pick.i;
      e.pick = null;
      if (c.pairs[li] === ri) { e.done.push(li); e.last = { ok: true, why: c.left[li].ok ?? '' }; sound.playCorrect(); }
      else { e.misses++; e.last = { ok: false, why: c.left[li].why ?? c.hint ?? '' }; sound.playIncorrect(); }
    }
    save();
    const box = app.querySelector('.ing-connect');
    if (box) box.outerHTML = ingConnect(item);
    if (e.last && !e.last.ok) app.querySelector('.ing-connect')?.classList.add('is-shake');
    drawConnects();
    app.querySelector('.journey-player-action').innerHTML = playerAction(step);
  }
  function drawConnects() {
    for (const board of app.querySelectorAll('.ing-connect-board')) {
      const svg = board.querySelector('svg'), box = board.getBoundingClientRect();
      const lefts = [...board.querySelectorAll('.ing-connect-item.is-left.is-done')];
      svg.innerHTML = lefts.map(l => {
        const color = l.style.getPropertyValue('--c');
        const r = [...board.querySelectorAll('.ing-connect-item.is-right.is-done')].find(x => x.style.getPropertyValue('--c') === color);
        if (!r) return '';
        const a = l.querySelector('.ing-connect-dot').getBoundingClientRect(), b = r.querySelector('.ing-connect-dot').getBoundingClientRect();
        const x1 = a.left + a.width / 2 - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left + b.width / 2 - box.left, y2 = b.top + b.height / 2 - box.top, mid = (x1 + x2) / 2;
        return `<path d="M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}" stroke="${color}" />`;
      }).join('');
    }
  }
  addEventListener('resize', () => drawConnects());
  // Clasificar: builder con sort=true; cada lista es una fila con el elemento y sus columnas.
  function sortRows(step) {
    const item = steps[step - 1], attempt = activity(step), { selected, result } = attempt;
    const rows = item.groups.map((group, slot) => {
      const offset = groupOffset(item, slot), chosen = item.options[selected[slot]];
      const status = result && !item.free && chosen != null ? answerMatches(chosen, item.answers[slot]) ? 'is-correct' : 'is-wrong' : '';
      return `<div class="ing-sort-row ${status}"><p>${lessonMarkup(group.label)}</p><div>${group.options.map((option, i) =>
        `<button type="button" class="ing-pick" data-journey-action="pick" data-value="${slot}:${offset + i}" aria-pressed="${selected[slot] === offset + i}" ${result ? 'disabled' : ''}>${escapeHTML(option)}</button>`).join('')}</div></div>`;
    }).join('');
    const { inside, after } = blanksFeedback(step);
    return `<div class="journey-practice-panel journey-practice-original ing-sort">
      <h2 class="journey-activity-label">${escapeHTML(item.label ?? ing().sortLabel)}</h2>
      <div class="ing-sort-rows">${rows}</div>${inside}</div>${after}`;
  }
  // Ordenar: fill_blanks con order=true; cada hueco es un puesto en la secuencia.
  function orderCards(step) {
    const d = copy(), item = steps[step - 1], attempt = activity(step), { selected, result } = attempt;
    const slots = item.answers.map((_, slot) => `<li><span>${slot + 1}</span>${gapButton(step, slot, ing().orderEmpty)}</li>`).join('');
    const bank = !result ? `<div class="journey-options ing-order-bank" role="group" aria-label="${d.bank}">${practiceOrder.map(word =>
      `<button type="button" class="journey-word" data-journey-action="add-word" data-value="${word}" ${selected.includes(word) ? 'disabled' : ''}>${escapeHTML(item.options[word])}</button>`).join('')}</div>` : '';
    const { inside, after } = blanksFeedback(step);
    return `<div class="journey-practice-panel journey-practice-original ing-order">
      <h2 class="journey-activity-label">${escapeHTML(item.label ?? ing().orderLabel)}</h2>
      <ol class="ing-order-slots">${slots}</ol>
      ${bank ? `<h3 class="ing-bank-label">${escapeHTML(item.bankLabel ?? ing().orderBank)}</h3>${bank}` : ''}${inside}</div>${after}`;
  }
  // Encuentra el fallo: quiz con spot; las opciones son las frases de una respuesta.
  function spotQuiz(step) {
    const d = copy(), item = steps[step - 1], { selected, result } = activity(step), s = item.spot;
    const parts = item.options.map((option, index) => {
      // Al fallar solo se marca la elegida: la correcta no se revela hasta acertar.
      const state_ = result && selected[0] === index ? (result === 'correct' ? 'is-correct' : 'is-wrong') : '';
      return `<button type="button" class="ing-spot-part ${state_ || ''}" data-journey-action="choose-option" data-value="${index}" aria-pressed="${selected[0] === index}" ${result ? 'disabled' : ''}>${lessonMarkup(option)}</button>`;
    }).join(s.joiner ?? ' ');
    const ask = s.ask ? `<div class="ing-msg is-user"><small>${escapeHTML(ing().you)}</small><div>${lessonMarkup(s.ask)}</div></div>` : '';
    return `<div class="journey-quiz-panel is-original ing-spot">
      <h2 class="journey-activity-label">${escapeHTML(item.label ?? ing().spotLabel)}</h2>
      <p id="journey-question">${lessonText(item.question)}</p>
      <div class="ing-chat-window ing-spot-window ${s.list ? 'is-list' : ''}"><header><i></i><i></i><i></i><b>${escapeHTML(s.tool ?? '')}</b></header>${ask}
        <div class="ing-msg is-ai">${s.list ? '' : `<small>${escapeHTML(s.tool ?? '')}</small>`}<div class="ing-spot-text">${parts}</div></div></div>
    </div>
    ${result === 'correct' ? feedback(d.feedbackCorrect[(step - 1) % 4], item.explanation, result) : result === 'incorrect' ? feedback(d.feedbackWrong[(step - 1) % 4], d.quizError, result, hintFor(step, d.quizHint)) : ''}`;
  }
  // ─── fin INGENIA V2 ─────────────────────────────────────────────────────────

  // INGENIA V2 (2026-12-17): «[Foto de tu sala]», «[enlace]», «[gastos-2026.xlsx]»… se ven como un
  // adjunto (icono + nombre), no como texto que haya que escribir. Quedan igual las plantillas en
  // minúscula («[nombre]»), los datos tapados en mayúsculas («[NOMBRE]») y las citas («[pág. 14]»).
  const attachIcon = l => /foto|c[aá]mara|imagen/i.test(l) ? '📷' : /v[ií]deo/i.test(l) ? '🎬' : /enlace/i.test(l) ? '🔗'
    : /gr[aá]fico|xlsx|hoja/i.test(l) ? '📊' : /modo/i.test(l) ? '📘' : /publicaci|texto/i.test(l) ? '💬' : '📄';
  const isAttach = l => /^(enlace|texto|foto|lista|receta|documento|contrato)$/.test(l) || /\.\w{3,4}$/.test(l)
    || (/^[A-ZÁÉÍÓÚÑ]/.test(l) && !/^(pág\.|DeepThink$)/.test(l) && l !== l.toUpperCase());
  const attachChips = html => html.replace(/\[([^\[\]<>]{2,48})\]/g, (m, l) => isAttach(l)
    ? `<span class="ing-attach"><i aria-hidden="true">${attachIcon(l)}</i>${l}</span>` : m);
  const lessonMarkup = text => attachChips(escapeHTML(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>'));
  const lessonText = text => lessonMarkup(text).replace(/\n/g,'<br>');

  function lesson(step) {
    const d = copy();
    const item = steps[step - 1];
    const { type, title } = item;
    const label = type === 'text' ? d.learn : isBlanks(item) ? d.practice : d.quiz;
    const split = step > 3 ? title.lastIndexOf(' ') : -1;
    const highlightedTitle = split > 0 ? `${escapeHTML(title.slice(0,split))} <em class="dstep-title-accent">${escapeHTML(title.slice(split+1))}</em>` : escapeHTML(title);
    const paragraphs = type === 'text' ? item.content.split(/\n{2,}/) : [];
    let reading = '';
    if (type==='text') {
      if (approvedMJ()) {
        const note = paragraphs.length > 1 ? paragraphs.pop() : '';
        reading = paragraphs.map(paragraph=>`<p>${lessonText(paragraph)}</p>`).join('') + (note?`<blockquote class="journey-quote"><span>${glyph('quote')}</span>${lessonText(note)}</blockquote>`:'');
      } else {
        const [lead,...rest] = paragraphs.map(paragraph=>paragraph.trim()).filter(Boolean);
        const cards=[], prose=[];
        for(const paragraph of rest){
          const numbered=paragraph.match(/^\*\*(\d+)[.)]\*\*\s*(.+)$/s);
          const bullet=paragraph.match(/^[-•*]\s+(.+)$/s);
          if(numbered)cards.push([numbered[1],numbered[2]]);
          else if(bullet)cards.push(['•',bullet[1]]);
          else prose.push(paragraph);
        }
        reading=(lead?`<p class="journey-reading-lead">${lessonText(lead)}</p>`:'')+
          (prose.length?`<div class="journey-reading-note"><span aria-hidden="true">${glyph('bulb')}</span><div>${prose.map(p=>`<p>${lessonText(p)}</p>`).join('')}</div></div>`:'')+
          (cards.length?`<div class="journey-reading-cards">${cards.map(([marker,text])=>`<article><span aria-hidden="true">${marker==='•'?glyph('check'):marker}</span><p>${lessonMarkup(text)}</p></article>`).join('')}</div>`:'');
      }
    }
    if (item.closing) reading = closing(item);
    else if (type === 'text') reading += ingBlocks(item, step);
    return `<section class="journey-lesson ${item.closing ? 'is-closing' : ''}"><span class="journey-lesson-chip"><i aria-hidden="true">${item.closing ? '🎉' : item.tap ? '👀' : /repaso/i.test(item.chip ?? '') ? '🔁' : /desaf/i.test(item.chip ?? '') ? '🏆' : /pr[aá]ctic|prueba/i.test(item.chip ?? '') ? '✏️' : type === 'text' ? '⭐' : type === 'challenge' ? '🏆' : isBlanks(item) || type === 'builder' ? '🧩' : '✏️'}</i> ${item.chip ?? label}</span><h1>${highlightedTitle}</h1>
      ${reading}
      ${item.promptBox ? `<div class="journey-terminal"><div class="journey-terminal-head"><span class="journey-terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="journey-terminal-tag">${glyph('code')} ${escapeHTML(trailLocale().labels?.prompt ?? d.prompt)}</span>${control(d.copyPrompt,'copy-prompt','','journey-terminal-copy',`${glyph('copy')} ${d.copyPrompt}`)}</div><pre class="journey-prompt-box">${escapeHTML(item.promptBox)}</pre><p class="journey-terminal-copy-status" role="status" aria-live="polite" hidden></p></div>` : ''}
      ${isBlanks(item) ? `<p>${lessonText(item.instruction ?? '')}</p>` : ''}
      ${type !== 'text' && item.site ? ingSite(item.site, 'is-exercise') : ''}
      ${type !== 'text' && item.deck ? ingDeck(item.deck, 'is-exercise') : ''}
      ${type !== 'text' ? `<div class="journey-activity" id="journey-activity">${interaction(step)}</div>` : ''}</section>`;
  }

  function playerAction(step) {
    const d = copy();
    const type = steps[step - 1]?.type;
    if (isBlanks(steps[step - 1]) && !approvedMJ()) return '';
    if ((type === 'text' || type === 'challenge') && !readingDone(step)) return `<button type="button" class="journey-step-next" disabled>${d.continue} ${glyph('right')}</button>`;
    if (isBlanks(steps[step - 1]) || type === 'quiz') {
      const { selected, result } = activity(step);
      if (isBlanks(steps[step - 1]) && result === 'incorrect') return control(d.practiceRetry,'retry-practice','','journey-step-next',d.practiceRetry);
      if (type === 'quiz' && result === 'incorrect') {
        return control(d.retry, 'retry-quiz', '', `journey-step-next${approvedMJ()?'':' journey-quiz-retry'}`, `${d.retry} ${glyph('right')}`);
      }
      if (result !== 'correct') {
        const filled = isBlanks(steps[step - 1]) ? selected.filter(Number.isInteger).length === practiceData(step).count : selected.length > 0;
        if (result === 'incorrect' || (!filled && approvedMJ())) return '';
        if (!filled) return `<button type="button" class="journey-step-next journey-quiz-verify" disabled>${d.check} ${glyph('check')}</button>`;
        const label = isBlanks(steps[step - 1]) ? d.verify : d.check;
        return control(label, 'verify', '', `journey-step-next ${type === 'quiz' ? 'journey-quiz-verify' : ''}`, `${label} ${glyph('check')}`);
      }
    }
    const label = step === total() ? (steps[step - 1].closing?.button ?? d.finish) : step === 1 && d.startMission ? d.startMission : d.continue;
    return control('', 'advance', step, 'journey-step-next', step===total()&&!approvedMJ()?`${glyph('check')} ${label}`:`${label} ${glyph('right')}`);
  }

  function player(showTutor) {
    const step = showTutor ? total() : stage();
    const contents = step === 1 && steps[0].type === 'text' ? opening() : lesson(step);
    return `${header('player', step)}
      <main class="journey-wrap journey-player" id="main" tabindex="-1">
        <div class="journey-player-card">
          <div class="journey-stage ${step === 1 ? 'is-opening' : step === 2 ? 'is-overview' : ''}"><div class="atl-canvas" aria-hidden="true"><i></i><i></i><i></i></div>${contents}</div>
          <footer class="journey-player-footer">
            ${step > 1 ? routeLink(dict().back, playerUrl(moduleNumber(), step - 1), 'journey-step-back', `${glyph('left')} ${dict().back}`) : ''}
            <div class="journey-player-action">${playerAction(step)}</div>
          </footer>
        </div>
      </main>
      ${showTutor ? tutor() : ''}`;
  }

  function tutorResponse(prompt) {
    const d = copy().tutor;
    const normalized = prompt.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    if (slug() !== featured) {
      const parts = d.genericParts.filter((_,i) => ![/\b(?:context|contexto|about|sobre|para|for)\b/, /\b(?:create|write|generate|explain|crie|escreva|gere|explique|crea|escribe|genera|explica)\b/, /\b(?:format|formato|list|lista|table|tabela|tabla|slides|steps|passos|pasos)\b/][i].test(normalized));
      const toolChecks = {
        gemini: /\b(?:arquivo|file|archivo|document|documento|image|imagem|imagen|video|audio|drive)\b/,
        chatgpt: /\b(?:role|papel|rol|persona|agent|agente|expert|especialista|act as|aja como|actua como)\b/,
        deepseek: /\b(?:code|codigo|function|funcao|funcion|test|teste|prueba|constraint|restricao|restriccion)\b/,
        lovable: /\b(?:app|application|aplicacao|aplicacion|interface|screen|tela|pantalla|component|componente)\b/,
        grok: /\b(?:source|fonte|fuente|recent|recente|reciente|today|hoje|hoy|date|data|fecha)\b/,
        claude: /\b(?:criteria|criterios?|constraint|restricao|restriccion|assumption|premissa|supuesto|tradeoff)\b/,
        gamma: /\b(?:audience|publico|audiencia|slide|slides|presentation|apresentacao|presentacion)\b/,
      };
      if (Object.hasOwn(toolChecks,slug()) && !toolChecks[slug()].test(normalized)) parts.push(d.toolParts[slug()]);
      return parts.length ? format(d.genericImprove,{parts:new Intl.ListFormat(state.lang).format(parts),tool:trailLocale().name}) : d.genericGood;
    }
    // V2: desafío final de Mayra. Nia revisa seis elementos y responde según lo que falte.
    const c = d.challenge;
    const sinComando = normalized.replace(/(?:^|\s)\/imagine\b/, ' ').replace(/--\w+\s+\S+/g, ' ').trim();
    const sujeto = (sinComando.split(',')[0] ?? '').trim().split(/\s+/).filter(Boolean).length >= 2;
    const tiene = [sujeto, ...challengeFeatures.map((re) => re.test(normalized))];
    const faltan = tiene.flatMap((ok, i) => ok ? [] : [i]);
    const lista = { checklist: c.parts.map((parte, i) => [parte, tiene[i] ? c.included : c.pending]), review: c.review };
    if (!faltan.length) return { paragraphs: c.complete };
    if (!sujeto) return { paragraphs: c.team };
    if (faltan.length <= 2) return { paragraphs: c.almost.map((p) => format(p, { parts: new Intl.ListFormat(state.lang).format(faltan.map((i) => c.partsLower[i])) })), ...lista };
    return { paragraphs: c.start, ...lista, suggestion: c.suggestion };
  }

  function tutorMessage(prompt, typing = false) {
    const d = copy().tutor;
    return `<div class="journey-tutor-bubble is-user"><b>${d.you}</b><p>${escapeHTML(prompt)}</p></div>
      ${typing ? `<div class="journey-tutor-bubble journey-tutor-typing"><span aria-hidden="true"><i></i><i></i><i></i></span>${d.typing}</div>` : tutorReply(prompt)}`;
  }

  function tutorReply(prompt) {
    const d = copy().tutor;
    if (slug() === featured && d.challenge) {
      const { paragraphs, checklist, review, suggestion } = tutorResponse(prompt);
      const parrafos = (lista) => lista.map((p) => `<p>${escapeHTML(p)}</p>`).join('');
      return `<div class="journey-tutor-bubble"><b>${d.coach}</b>${parrafos(paragraphs.slice(0, 1)).replace('<p>', '<p><strong>').replace('</p>', '</strong></p>')}${parrafos(paragraphs.slice(1))}
        ${checklist ? `<p>${escapeHTML(review)}</p><ul class="journey-tutor-checklist">${checklist.map(([parte, estado]) => `<li><span>${escapeHTML(parte)}</span> · <b>${escapeHTML(estado)}</b></li>`).join('')}</ul>` : ''}
        ${suggestion ? parrafos(suggestion) : ''}</div>`;
    }
    return `<div class="journey-tutor-bubble"><b>${d.coach}</b><p>${escapeHTML(tutorResponse(prompt))}</p><p class="journey-tutor-example">${escapeHTML(slug() === featured ? d.example : moduleData().promptExample ?? moduleData().summary ?? '')}</p></div>`;
  }

  function tutor() {
    const d = copy().tutor;
    const prompts = progress().tutorPrompts ?? [];
    return `<dialog class="journey-tutor" aria-labelledby="journey-tutor-title" aria-describedby="journey-tutor-subtitle">
      <header class="journey-tutor-header">
        <span class="journey-tutor-icon">${glyph('trophy')}</span>
        <div><h2 id="journey-tutor-title">${slug() === featured && d.challenge ? d.challenge.title : d.title}</h2><p id="journey-tutor-subtitle">${slug() === featured && d.challenge ? d.challenge.subtitle : d.subtitle}</p></div>
        ${control(dict().close, 'close-tutor', '', 'journey-round', glyph('close'))}
      </header>
      <div class="journey-tutor-content">
        <div class="journey-tutor-intro"><h3>${slug() === featured && d.challenge ? d.challenge.intro : d.intro}</h3><p>${slug() === featured && d.challenge ? escapeHTML(d.challenge.instructions) : approvedMJ()?escapeHTML(d.instructions):escapeHTML(d.instructions).replace(/\bprompt\b/,'<strong>prompt</strong>')}</p><p>${slug() === featured && d.challenge ? escapeHTML(d.challenge.offer) : d.offer}</p></div>
        <div class="journey-tutor-messages" role="log" aria-label="${d.coach}">${prompts.map((prompt) => tutorMessage(prompt)).join('')}</div>
      </div>
      <form class="journey-tutor-form">
        <label class="sr-only" for="journey-tutor-prompt">${d.placeholder}</label>
        <textarea id="journey-tutor-prompt" name="prompt" rows="2" maxlength="2000" placeholder="${d.placeholder}" autofocus required></textarea>
        <button type="submit" class="journey-step-next" aria-label="${d.send}">${glyph('send')}</button>
      </form>
      <footer class="journey-tutor-footer">
        <button type="button" class="journey-step-back" data-journey-action="reset-tutor" ${prompts.length ? '' : 'hidden'}>${d.reset}</button>
        ${control('', 'close-tutor', '', 'journey-tutor-skip', d.skip)}
      </footer>
    </dialog>`;
  }

  function centerCourse(id, smooth = false) {
    const track = app.querySelector('.journey-track');
    const card = track.querySelector(`[data-value="${id}"]`);
    const offset = (track.clientWidth - card.clientWidth) / 2;
    const left = id === 'fire' ? 0 : track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - offset;
    track.scrollTo({ left, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
    updateArrows(track);
  }

  function updateArrows(track) {
    if (!track.isConnected) return;
    const limit = track.scrollWidth - track.clientWidth;
    track.classList.toggle('is-scrolled', track.scrollLeft >= 1);
    app.querySelector('.journey-arrow-prev').disabled = track.scrollLeft < 1;
    app.querySelector('.journey-arrow-next').disabled = track.scrollLeft > limit - 1;
  }

  function toggleMark(index, trigger) {
    const slot = app.querySelector('#journey-popover-slot');
    if (expandedMark !== null) {
      const previous = app.querySelector(`.journey-disc[data-value="${expandedMark}"]`);
      previous.setAttribute('aria-expanded', 'false');
      previous.closest('.journey-waypoint').classList.remove('is-open');
      if(expandedMark !== index && index !== null) slot.replaceChildren();
      else {
        const bubble=slot.firstElementChild;
        if (bubble && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          bubble.classList.add('motion-bubble-closing');
          bubble.inert=true;
          setTimeout(()=>bubble.remove(),220);
        } else slot.replaceChildren();
      }
      if (expandedMark === index || index === null) {
        expandedMark = null;
        if (trigger) previous.focus();
        return;
      }
    }
    if (index === null) return;
    const disc = app.querySelector(`.journey-disc[data-value="${index}"]`);
    disc.setAttribute('aria-expanded', 'true');
    disc.closest('.journey-waypoint').classList.add('is-open');
    slot.style.setProperty('--x', `${marks[index][0] / 796 * 100}%`);
    slot.style.setProperty('--y', `${marks[index][1] / 760 * 100}%`);
    slot.innerHTML = markPopup(index);
    expandedMark = index;
    const bubble=slot.querySelector('.journey-popover-adjusted');
    if(bubble){
      const area=slot.getBoundingClientRect(), node=disc.getBoundingClientRect();
      const width=bubble.offsetWidth, height=bubble.offsetHeight, gap=12;
      const centerX=node.left-area.left+node.width/2, centerY=node.top-area.top+node.height/2;
      let left,top,placement;
      if(area.width-(node.right-area.left)>=width+gap){left=node.right-area.left+gap;top=centerY-height/2;placement='right';}
      else if(node.left-area.left>=width+gap){left=node.left-area.left-width-gap;top=centerY-height/2;placement='left';}
      else if(area.height-(node.bottom-area.top)>=height+gap){left=centerX-width/2;top=node.bottom-area.top+gap;placement='bottom';}
      else {left=centerX-width/2;top=node.top-area.top-height-gap;placement='top';}
      bubble.style.left=fit(left,4,Math.max(4,area.width-width-4))+'px';bubble.style.top=fit(top,4,Math.max(4,area.height-height-4))+'px';bubble.dataset.placement=placement;
    }
    const action = slot.querySelector('a,button:not(:disabled)');
    if (action) action.focus({ preventScroll: true });
  }

  function advance(step) {
    if (step !== stage()) return;
    const type = steps[step - 1]?.type;
    if ((type === 'quiz' || isBlanks(steps[step - 1])) && activity(step).result !== 'correct') return;
    if ((type === 'text' || type === 'challenge') && !readingDone(step)) return;
    if (step === total()) {
      if (!moduleCompleted()) {
        state.progress[slug()] = moduleIndex + 1;
        const beforeLevel = level();
        if (moduleIndex + 1 === trail.modules.length && !(state.trailRewards ??= []).includes(slug())) {
          state.trailRewards.push(slug());
          state.xp += reward;
        }
        if (level() > beforeLevel) pendingLevelUp = level();
        const day = dayInfo();
        day.practice++;
        day.activity = true;
        save();
      }
      // INGENIA V2: si el desafío ya fue un paso de la misión, se vuelve al mapa.
      setRoute(steps.some(item => item.type === 'challenge') ? mapUrl() : playerUrl(moduleNumber(), 'complete'));
      sound.playReward();
      return;
    }
    progress().stage = Math.max(progress().stage, step + 1);
    save();
    sound.playContinue();
    setRoute(playerUrl(moduleNumber(), step + 1));
  }

  function updateActivity(step, focus) {
    save();
    app.querySelector('#journey-activity').innerHTML = interaction(step);
    app.querySelector('.journey-player-action').innerHTML = playerAction(step);
    app.querySelector(focus)?.focus();
  }

  function addWord(word) {
    const step = stage();
    const { bank, count } = practiceData(step);
    const attempt = activity(step);
    const empty = Array.from({ length: count }, (_, index) => attempt.selected[index]).findIndex(value=>value==null);
    const slot = Number.isInteger(attempt.active) ? attempt.active : empty;
    if (attempt.result || slot < 0 || slot>=count || !bank[word] || attempt.selected.includes(word)) return;
    attempt.selected[slot] = word;
    const slots = Array.from({length:count},(_,index)=>index);
    attempt.active = slots.find(index=>index>slot && attempt.selected[index]==null) ?? slots.find(index=>attempt.selected[index]==null) ?? null;
    attempt.result = null;
    const filled = attempt.selected.filter(Number.isInteger).length === count;
    updateActivity(step, filled ? '[data-journey-action="verify"]' : '.journey-word');
  }

  function removeWord(slot) {
    const step = stage();
    const attempt = activity(step);
    const word = attempt.selected[slot];
    if (attempt.result || slot<0 || slot>=practiceData(step).count) return;
    attempt.active = slot;
    attempt.selected[slot] = null;
    attempt.result = null;
    updateActivity(step, word==null?`.journey-gap[data-value="${slot}"]`:`.journey-word[data-value="${word}"]`);
  }

  function chooseOption(option) {
    const step = stage();
    const attempt = activity(step);
    if (attempt.result) return;
    attempt.selected = [option];
    updateActivity(step, `.journey-quiz-option[data-value="${option}"]`);
  }

  function verify() {
    const step = stage();
    const attempt = activity(step);
    const item = steps[step - 1];
    const correct = item.type === 'quiz' ? attempt.selected[0] === item.correctIndex
      : item.free ? item.answers.every((_, index) => Number.isInteger(attempt.selected[index]))
      : item.answers.every((answer, index) => answerMatches(item.options[attempt.selected[index]], answer));
    if (correct && item.free) rememberChoices(step);
    attempt.result = correct ? 'correct' : 'incorrect';
    if (!correct) attempt.attempts=(attempt.attempts??0)+1;
    if (correct) sound.playCorrect();
    else sound.playIncorrect();
    updateActivity(step, '.journey-feedback');
    if (!correct && isBlanks(item) && attempt.attempts>=3) openPracticeGuide(step);
  }

  function retryPractice() {
    const step=stage(), attempt=activity(step);
    attempt.selected=[]; attempt.result=null; attempt.active=0;
    updateActivity(step,'.journey-gap');
  }

  function openPracticeGuide(step) {
    const d=copy(), data=practiceData(step), attempt=activity(step);
    const dialog=document.createElement('dialog');
    dialog.className='journey-practice-guide';
    dialog.innerHTML=`<header><h2>${d.guideTitle}</h2><button type="button" class="journey-round" aria-label="${dict().close}">×</button></header><p>${d.guideDescription}</p><div></div>`;
    app.append(dialog);
    let cursor=0;
    const show=()=>{dialog.querySelector('div').innerHTML=`<h3>${format(d.gap,{number:cursor+1})}</h3><p>${escapeHTML(format(d.guideStep,{answer:data.answers[cursor]}))}</p><button type="button" class="journey-step-next">${d.guideAction}</button>`;
      dialog.querySelector(':scope > div > button').addEventListener('click',()=>{
        const used=new Set(attempt.selected.slice(0,cursor));
        const option=data.bank.findIndex((value,index)=>!used.has(index)&&answerMatches(value,data.answers[cursor]));
        if(option<0){dialog.close();return;}
        attempt.selected[cursor]=option;
        cursor++;
        if(cursor===data.count){attempt.result='correct';attempt.active=null;attempt.attempts=0;dialog.close();sound.playCorrect();updateActivity(step,'.journey-feedback');}
        else show();
      });
    };
    dialog.querySelector('header button').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});show();dialog.showModal();
  }

  function retryQuiz() {
    const step = stage();
    const attempt = activity(step);
    attempt.selected = [];
    attempt.result = null;
    updateActivity(step, '.journey-quiz-option');
  }

  function stopTutor() {
    clearTimeout(tutorTimer);
    tutorTyping = false;
  }

  async function closeTutor() {
    const tutor = app.querySelector('.journey-tutor[open]');
    if(tutor?.classList.contains('motion-closing')) return;
    stopTutor();
    if(tutor) await animateDialogClose(tutor,150);
    progressOpen = true;
    setRoute(mapUrl());
  }

  function updateTutor(dialog) {
    dialog.querySelector('[type="submit"]').disabled = tutorTyping;
    const replies = (progress().tutorPrompts?.length ?? 0) - Number(tutorTyping);
    dialog.querySelector('[data-journey-action="reset-tutor"]').hidden = replies < 1;
    scrollTutor(dialog);
  }

  function scrollTutor(dialog) {
    const content = dialog.querySelector('.journey-tutor-content');
    content.scrollTop = content.scrollHeight;
  }

  const actions = {
    'chat-tab': (value, el) => { const box = el.closest('.ing-chats'); box.dataset.show = value; box.querySelectorAll('.ing-chat-tabs button').forEach((b, i) => b.classList.toggle('is-on', i === Number(value))); },
    'tap-go': (value, el) => { const fig = el.closest('.ing-tap'); fig.classList.add('is-paused'); fig.querySelector('.ing-tap-play').textContent = '▶ Ver la animación'; tapPaint(fig, Number(value)); },
    'tap-play': (value, el) => { const fig = el.closest('.ing-tap'), paused = fig.classList.toggle('is-paused'); el.textContent = paused ? '▶ Ver la animación' : '⏸ Pausar'; },
    'era-mark': (index) => toggleEraMark(Number(index)),
    'era-sidebar': (_, trigger) => {
      eraSidebarOpen = !eraSidebarOpen;
      app.querySelector('#era1-sidebar-content').hidden = !eraSidebarOpen;
      trigger.closest('.era1-sidebar').classList.toggle('is-collapsed', !eraSidebarOpen);
      trigger.setAttribute('aria-expanded', String(eraSidebarOpen));
      trigger.setAttribute('aria-label', eraSidebarOpen ? copy().collapse : copy().expand);
    },
    'era-unmute': (_, trigger) => {
      const video = app.querySelector('.era1-video-frame video');
      video.muted = false;
      trigger.hidden = true;
      video.play().catch(() => { video.muted = true; trigger.hidden = false; });
    },
    'era-retry': () => {
      const video = app.querySelector('.era1-video-frame video');
      app.querySelector('.era1-video-error').hidden = true;
      video.load();
      video.play().catch(() => { app.querySelector('.era1-video-error').hidden = false; });
    },
    'era-unobserved': () => { app.querySelector('.era1-lesson-notice').hidden = false; },
    'era-glossary': () => app.querySelector('.era1-glossary-dialog')?.showModal(),
    'era-listen': (_, trigger) => {
      const lesson = era1Copy().lesson;
      const speech = window.speechSynthesis;
      if (speech.speaking) { speech.cancel(); return; }
      const utterance = new SpeechSynthesisUtterance([lesson.title, lesson.videoTitle, lesson.description].join('. '));
      utterance.lang = state.lang;
      trigger.querySelector('span').textContent = lesson.stopListening;
      trigger.setAttribute('aria-label', lesson.stopListening);
      const reset = () => { trigger.querySelector('span').textContent = lesson.listen; trigger.setAttribute('aria-label', lesson.listen); };
      utterance.addEventListener('end', reset, { once: true });
      utterance.addEventListener('error', reset, { once: true });
      speech.speak(utterance);
    },
    'era-close-glossary': () => animateDialogClose(app.querySelector('.era1-glossary-dialog'),matchMedia('(max-width:650px)').matches?500:150),
    'era-close-info': (_, trigger) => { trigger.closest('details').open = false; },
    'era-certificate': () => setRoute(url('/certificates')),
    'trail-certificate': () => {
      const id=slug();
      if (!marks.length || completed()!==marks.length) return;
      if (!isPublicTrailSlug(id) || !issueTrailCertificate(id,trailLocale().name)) return;
      viewTrailCertificate(id,url('/certificates'),trailLocale().name);
    },
    library: () => app.querySelector('.journey-library').showModal(),
    'close-library': () => animateDialogClose(app.querySelector('.journey-library'),150),
    'retry-content': () => setRoute(location.href),
    'blocked-course': () => sound.playBlocked(),
    'select-course': async (id, trigger) => {
      const selectionVersion = ++catalogSelectionVersion;
      if (matchMedia('(max-width: 768px)').matches && (available(id) || isEra(id))) {
        sound.playOpen();
        setRoute(isEra(id) ? eraMapUrl(id) : mapUrl(id));
        return;
      }
      if (available(id)) sound.playOpen();
      else sound.playBlocked();
      const library = trigger.closest('.journey-library');
      if (library) await animateDialogClose(library,150);
      if (available(id) && !trailCache.has(id)) {
        const language=state.lang;
        try {
          const data=await fetchTrailData(id,language);
          trailCache.set(id,data);
          const record=catalogRecord(id);
          if(record)record.moduleCount=data.modules.length;
        } catch {}
      }
      if(selectionVersion!==catalogSelectionVersion || !trigger.isConnected || !app.querySelector('#journey-feature'))return;
      history.replaceState(null, '', catalogUrl(id));
      const feature = app.querySelector('#journey-feature');
      const oldCourse = feature.querySelector('[data-course]')?.dataset.course;
      feature.innerHTML = catalogHero(id);
      feature.firstElementChild.classList.add('motion-swap');
      feature.firstElementChild.style.setProperty('--dir', courseOrder().indexOf(id) >= courseOrder().indexOf(oldCourse) ? 1 : -1);
      for (const card of app.querySelectorAll('.journey-course-card')) {
        const selected = id === card.dataset.value;
        card.classList.toggle('is-selected', selected);
        card.setAttribute('aria-pressed', String(selected));
        if(selected && available(id)){
          const progressLabel=card.querySelector('.journey-card-meta > span:last-child');
          if(progressLabel)progressLabel.innerHTML=`${glyph('layers')} ${completed(id)}/${catalogEntry(id).goal}`;
        }
        if (library && selected) card.focus({ preventScroll: true });
      }
      centerCourse(id, true);
    },
    scroll: (direction) => {
      const track = app.querySelector('.journey-track');
      const card = track.querySelector('.journey-catalog-item');
      track.scrollBy({ left: Number(direction) * (card.offsetWidth + 14), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    },
    mark: (index, trigger) => {
      if (Number(index) >= 0 && Number(index) < marks.length) toggleMark(Number(index), trigger);
    },
    'redo-module': (value) => {
      const index = Number(value);
      const module = trail.modules[index];
      if (module && index < completed()) {
        const entry = state.trailJourney?.[slug()]?.[module.number];
        if (entry) entry[state.lang] = {stage:1,activities:Object.create(null),tutorPrompts:[]};
        save();
        setRoute(playerUrl(module.number,1));
      }
    },
    'toggle-progress': (_, trigger) => {
      const d = copy();
      progressOpen = !progressOpen;
      app.querySelector('#journey-map-progress').hidden = !progressOpen;
      trigger.closest('.journey-map-sidebar').classList.toggle('is-collapsed', !progressOpen);
      trigger.setAttribute('aria-expanded', String(progressOpen));
      trigger.setAttribute('aria-label', progressOpen ? d.collapse : d.expand);
    },
    'add-word': (word) => addWord(Number(word)),
    'remove-word': (slot) => removeWord(Number(slot)),
    'choose-option': (option) => chooseOption(Number(option)),
    pick,
    flip,
    cowork: coworkStep,
    swipe: swipeTo,
    connect: connectPick,
    'deck-theme': (value, trigger) => deckSwitch('theme', value, trigger),
    'deck-format': (value, trigger) => deckSwitch('format', value, trigger),
    'site-device': (value, trigger) => trigger.closest('.ing-site')?.classList.toggle('is-mobile', value === 'mobile'),
    verify,
    'retry-quiz': retryQuiz,
    'retry-practice': retryPractice,
    'copy-prompt': async (_,trigger) => {
      const terminal=trigger.closest('.journey-terminal');
      const pre=terminal?.querySelector('.journey-prompt-box');
      const prompt=pre?.textContent;
      if(!prompt)return;
      const d=copy();
      const status=terminal.querySelector('.journey-terminal-copy-status');
      const request=trigger.copyRequest=(trigger.copyRequest??0)+1;
      clearTimeout(trigger.copyTimer);
      trigger.classList.remove('is-copied');
      trigger.innerHTML=glyph('copy')+' '+d.copyPrompt;
      trigger.setAttribute('aria-label',d.copyPrompt);
      status.hidden=true;
      status.textContent='';
      try {
        if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(prompt);
      } catch {
        if(!trigger.isConnected||trigger.copyRequest!==request)return;
        // Preserve the user's ability to copy the exact prompt even if the
        // system denies clipboard access or the page is not a secure context.
        let selected=false;
        try {
          const selection=window.getSelection();
          if(selection){
            const range=document.createRange();
            range.selectNodeContents(pre);
            selection.removeAllRanges();
            selection.addRange(range);
            selected=true;
          }
        } catch {}
        status.hidden=false;
        status.textContent=selected?d.copySelected:d.copyUnavailable;
        return;
      }
      if(!trigger.isConnected||trigger.copyRequest!==request)return;
      trigger.classList.add('is-copied');
      trigger.innerHTML=glyph('check')+' '+d.copiedPrompt;
      trigger.setAttribute('aria-label',d.copiedPrompt);
      trigger.copyTimer=setTimeout(()=>{
        if(trigger.isConnected&&trigger.copyRequest===request){
          trigger.classList.remove('is-copied');
          trigger.innerHTML=glyph('copy')+' '+d.copyPrompt;
          trigger.setAttribute('aria-label',d.copyPrompt);
        }
      },2000);
    },
    'close-tutor': closeTutor,
    'reset-tutor': (_, trigger) => {
      const dialog = trigger.closest('dialog');
      stopTutor();
      progress().tutorPrompts = [];
      save();
      dialog.querySelector('form').reset();
      dialog.querySelector('.journey-tutor-messages').replaceChildren();
      updateTutor(dialog);
      dialog.querySelector('textarea').focus();
    },
    advance: (number) => advance(Number(number)),
  };

  app.addEventListener('cancel',event=>{
    const panel=event.target;
    if(panel.matches('.era1-glossary-dialog,.journey-library,.journey-level-up')) {
      event.preventDefault();
      animateDialogClose(panel,panel.matches('.era1-glossary-dialog')&&matchMedia('(max-width:650px)').matches?500:150);
    }
  },true);
  app.addEventListener('click', (event) => {
    if(event.target.matches('dialog[open]')) {
      const panel=event.target;
      const r=panel.getBoundingClientRect();
      if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom) return;
      if(panel.matches('.journey-tutor')) closeTutor();
      else if(panel.matches('.journey-library,.era1-glossary-dialog,.journey-level-up')) animateDialogClose(panel,panel.matches('.era1-glossary-dialog')&&matchMedia('(max-width:650px)').matches?500:150);
      return;
    }
    const control = event.target.closest('[data-journey-action]');
    if (control) actions[control.dataset.journeyAction]?.(control.dataset.value, control);
    else if (expandedMark !== null && !event.target.closest('.journey-mark-popover')) toggleMark(null, null);
    else if (expandedEraMark !== null && !event.target.closest('.era1-popover')) closeEraMark();
  });

  // INGENIA V2: imágenes que aún no existen → se queda el marcador; comparador antes/después.
  app.addEventListener('error', (event) => { if (event.target.matches?.('img[data-ing-img]')) event.target.remove(); }, true);
  app.addEventListener('input', (event) => {
    const range = event.target.closest('.ing-compare-range input');
    if (range) range.closest('.ing-compare').style.setProperty('--pos', range.value + '%');
    const weight = event.target.closest('.ing-matrix input[data-col]');
    if (weight) updateMatrix(weight.closest('table'));
  });

  app.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && expandedEraMark !== null) {
      event.preventDefault();
      closeEraMark(true);
    }
    if (event.key === 'Escape' && expandedMark !== null) {
      event.preventDefault();
      toggleMark(null, true);
    }
  });

  app.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.matches('.ing-challenge-form')) { event.preventDefault(); sendChallenge(form); return; }
    if (!form.matches('.journey-tutor-form')) return;
    event.preventDefault();
    const field = form.elements.prompt;
    const prompt = field.value.trim();
    if (!prompt || tutorTyping) return;
    const dialog = form.closest('dialog');
    const log = dialog.querySelector('.journey-tutor-messages');
    const prompts = progress().tutorPrompts ??= [];
    prompts.push(prompt);
    if (prompts.length > 20) {
      prompts.shift();
      log.firstElementChild.remove();
      log.firstElementChild.remove();
    }
    form.reset();
    save();
    tutorTyping = true;
    log.insertAdjacentHTML('beforeend', tutorMessage(prompt, true));
    updateTutor(dialog);
    field.focus({ preventScroll: true });
    tutorTimer = setTimeout(() => {
      tutorTyping = false;
      if (!dialog.isConnected || !dialog.open) return;
      log.querySelector('.journey-tutor-typing').outerHTML = tutorReply(prompt);
      updateTutor(dialog);
    }, 1500);
  });

  return {
    getCatalog: () => catalogData ? Promise.resolve(catalogData) : fetchCatalog(),
    async render() {
      const version = ++requestVersion;
      const route = location.href;
      const language = state.lang;
      const current = () => version === requestVersion && route === location.href && language === state.lang;
      const params = query();
      const course = normalizeSlug(params.get('course'));
      const eraLesson = locationRoute() === '/practice' && course === 'fire';
      // V2: el Módulo 1 de Ascensión IA de la demo (era «fire») se sustituye por la ruta nueva ascension-m1.
      if (eraLesson || (locationRoute() === '/paths' && params.get('view') === 'era1')) {
        history.replaceState(null, '', mapUrl('ascension-m1'));
        return this.render();
      }
      if (eraLesson && eraLessonDay() > era1Completed() + 1) {
        history.replaceState(null, '', era1MapUrl());
        return this.render();
      }
      const legacyCourse = locationRoute() === '/practice' && course && ![featured, 'ai', 'fire'].includes(course) && !params.has('trail');
      const mapView = locationRoute() === '/paths' && params.get('view') === 'map';
      const view = eraLesson ? 'era1-lesson' : locationRoute() === '/paths' && params.get('view') === 'era1' ? 'era1' : mapView ? 'map' : locationRoute() === '/paths' && params.get('view') === 'library' ? 'library' : locationRoute() === '/paths' || legacyCourse ? 'catalog' : 'player';
      const needsTrail = view === 'map' || view === 'player';
      const needsCatalog = view === 'catalog';
      // Legacy "visual" is normalized to midjourney, never to a public
      // catalog row; reserved internal areas cannot enter the generic player.
      if(needsTrail && !isPublicTrailSlug(slug())){
        history.replaceState(null,'',catalogUrl('fire'));
        return this.render();
      }
      if ((needsCatalog && !catalogData) || (needsTrail && !trailCache.has(slug()))) {
        const target = slug();
        app.className = 'journey journey-view-loading';
        app.innerHTML = `<main id="main" class="journey-wrap journey-network" tabindex="-1" role="status">${copy().loading}</main>`;
        try {
          if (needsCatalog) await fetchCatalog();
          else {
            const data = await fetchTrailData(target,language);
            trailCache.set(target, data);
            const record=catalogRecord(target);
            if(record)record.moduleCount=data.modules.length;
          }
          if (!current()) return;
        } catch (error) {
          if (current() && needsTrail && (error.status===404 || error.status===400)) {
            history.replaceState(null,'',catalogUrl('fire'));
            return this.render();
          }
          if (current()) {
            app.innerHTML = `<main id="main" class="journey-wrap journey-network" tabindex="-1"><p role="alert">${needsCatalog?copy().catalogError:copy().loadError}</p>${control(copy().retry,'retry-content','','journey-step-next')}${routeLink(dict().back,catalogUrl('fire'),'journey-step-back')}</main>`;
          }
          return;
        }
      }
      if (needsTrail) {
        trail = trailCache.get(slug());
        mapGeometry(trail.modules.length);
        moduleIndex = trail.modules.findIndex(item => item.number === Number(params.get('module') || 1));
        if (view === 'player' && (moduleIndex < 0 || moduleIndex > completed() || !moduleData()?.steps.length)) {
          history.replaceState(null,'',mapUrl());
          return this.render();
        }
        if (view === 'player') {
          steps = moduleData().steps.map(item => prepareStep(item, ingVars()));
          const first = steps[0];
          if (first.type === 'text') {
            const paragraphs = first.content.split(/\n{2,}/).map(part=>part.trim()).filter(Boolean);
            if (paragraphs.length > 1) steps.splice(0,1,{...first,content:paragraphs[0]},{...first,id:first.id+'-body',content:paragraphs.slice(1).join('\n\n'),promptBox:undefined});
          }
          // Legacy MidJourney fill-blanks stored answers first, followed by
          // distractors. Restore confirmed solutions by value, not bank index.
          if (slug() === featured && moduleIndex === 0 && state.journey) {
            const legacy = state.journey;
            const entry = progress();
            entry.stage = Math.max(entry.stage, Math.min(total(), legacy.stage ?? 1));
            entry.tutorPrompts = legacy.tutorPrompts ?? [];
            if (legacy.lang === state.lang) {
              for (const [number, attempt] of Object.entries(legacy.activities ?? {})) {
                const item = steps[Number(number)-1];
                if (!item) continue;
                if (item.type === 'quiz') entry.activities[item.id] = attempt;
                else if (item.type === 'fill_blanks' && attempt.result === 'correct') {
                  const bank = [...item.options];
                  const selected = item.answers.map(answer => { const index = bank.indexOf(answer); if(index>=0) bank[index]=null; return index; });
                  if(selected.every(index=>index>=0)) entry.activities[item.id] = {selected,result:'correct'};
                }
              }
            }
            delete state.journey;
            save();
          }
        }
      }
      const id = courseOrder().includes(course) ? course : (eraOrder.find(e => eraDone(e) < 7) ?? 'fire');
      const showTutor = view === 'player' && params.get('step') === 'complete' && moduleCompleted() && moduleData().tutor !== false && !moduleData().steps.some(item => item.type === 'challenge');
      const step = view === 'player' ? stage() : 0;
      const identity = view === 'player' ? slug() + ':' + moduleNumber() : '';
      const persistentPlayer = view==='player' && !showTutor && app.classList.contains('journey-view-player') && !app.querySelector('.journey-tutor') && playerLanguage===state.lang && playerIdentity===identity && app.querySelector('.journey-player-progress');
      if(persistentPlayer) {
        if(lastStage===step) return;
        practiceOrder = isBlanks(steps[step-1])?shuffleBank(practiceData(step).bank.length):[];
        const stageNode=app.querySelector('.journey-stage');
        const template=document.createElement('template');
        template.innerHTML=player(false);
        const nextStage=template.content.querySelector('.journey-stage');
        stageNode.className=nextStage.className;
        stageNode.querySelector(':scope > .journey-opening,:scope > .journey-lesson')?.replaceWith(nextStage.querySelector('.journey-opening,.journey-lesson'));
        stageNode.scrollTop=0;
        const strip=app.querySelector('.journey-player-progress');
        const nextStrip=template.content.querySelector('.journey-player-progress');
        strip.classList.remove('motion-first');
        strip.querySelector(':scope > b').replaceWith(nextStrip.querySelector(':scope > b'));
        const track=strip.querySelector('.journey-player-track'), nextTrack=nextStrip.querySelector('.journey-player-track');
        track.style.setProperty('--position',nextTrack.style.getPropertyValue('--position'));
        track.querySelector('progress').replaceWith(nextTrack.querySelector('progress'));
        app.querySelector('.journey-player-footer').replaceWith(template.content.querySelector('.journey-player-footer'));
        return;
      }
      if(!app.classList.contains('journey-view-player')) lastStage=undefined;
      if(view==='player') { playerLanguage=state.lang; playerIdentity=identity; lastStage=undefined; }
      practiceOrder = view === 'player' && isBlanks(steps[step - 1]) ? shuffleBank(practiceData(step).bank.length) : [];
      stopTutor();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      expandedMark = null;
      expandedEraMark = null;
      app.className = `journey journey-view-${view}`;
      app.innerHTML = view === 'era1' ? era1Map() : view === 'era1-lesson' ? era1Lesson() : view === 'catalog' ? catalog(id) : view === 'map' ? map() : view === 'library' ? libraryPage() : player(showTutor);
      if (view === 'player') requestAnimationFrame(() => { drawConnects(); app.querySelectorAll('.ing-tap').forEach(f => tapPaint(f, 0)); });
      if (view === 'era1-lesson') {
        app.querySelector('video')?.addEventListener('error', () => {
          const message = app.querySelector('.era1-video-error');
          if (message) message.hidden = false;
        });
      }
      if (showTutor) {
        const dialog = app.querySelector('.journey-tutor');
        dialog.addEventListener('cancel', (event) => {
          event.preventDefault();
          closeTutor();
        });
        const leveled = pendingLevelUp;
        pendingLevelUp = null;
        if (leveled !== null) {
          const tier = leveled >= 9 ? 3 : leveled >= 5 ? 2 : leveled >= 3 ? 1 : 0;
          const modal = document.createElement('dialog');
          modal.className = 'journey-level-up tier-' + tier;
          modal.setAttribute('aria-label', `${dict().level} ${leveled}`);
          modal.innerHTML = `<button type="button" class="journey-round level-up-close" aria-label="${escapeHTML(dict().close)}">×</button><span class="level-up-symbol">${glyph('trophy')}</span><h2>${dict().level} ${leveled}</h2><div class="level-up-particles" aria-hidden="true">${Array.from({length:[6,10,16,24][tier]},(_,i)=>`<i style="--angle:${i*360/[6,10,16,24][tier]}deg;--motion-delay:${35*i}ms"></i>`).join('')}</div>`;
          if(tier===3 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const confetti=document.createElement('div');
            confetti.className='level-up-confetti';confetti.setAttribute('aria-hidden','true');
            confetti.innerHTML=Array.from({length:24},(_,i)=>`<i style="--angle:${i*15}deg;--motion-delay:${i*20}ms;background:${['var(--bronze)','var(--bronze)','var(--green-text)','var(--gold-light)'][i%4]}"></i>`).join('');
            modal.append(confetti);
          }
          app.append(modal);
          const timer = setTimeout(()=>{ if(modal.open) animateDialogClose(modal,150); }, [5000,6000,7000,8000][tier]);
          modal.addEventListener('close', () => {
            clearTimeout(timer); modal.remove();
            if(dialog.isConnected) { dialog.showModal();scrollTutor(dialog); }
          }, {once:true});
          modal.querySelector('button').addEventListener('click',()=>animateDialogClose(modal,150));
          modal.showModal();
        } else {
          dialog.showModal();
          scrollTutor(dialog);
        }
      }
      if (view === 'catalog') {
        const track = app.querySelector('.journey-track');
        track.addEventListener('scroll', () => updateArrows(track), { passive: true });
        centerCourse(id);
        if(course && id!=='fire') requestAnimationFrame(()=>{
          if (!track.isConnected) return;
          const heading=app.querySelector('.journey-heading')?.getClientRects().length ? app.querySelector('.journey-heading') : app.querySelector('.journey-carousel');
          if(heading) window.scrollTo({top:window.scrollY+heading.getBoundingClientRect().top-118,behavior:'instant'});
        });
      }
    },
  };
}
