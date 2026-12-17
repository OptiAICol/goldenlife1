import { createJourney, isPublicTrailSlug } from './journey.js';
import { sound } from './sound.js';
import { createPremium } from './premium.js';
import { AUTH_GATE, hasAuth, clearAuth, createLogin } from './login.js';

// Shared motion helpers: stagger assigns --motion-delay; inView triggers once at -40px.
export function stagger(elements, interval = 70, max = Infinity, start = 0) {
  Array.from(elements).forEach((element, index) => element.style.setProperty('--motion-delay', `${start + Math.min(index * interval, max)}ms`));
}
export function inView(elements, margin = '-40px') {
  const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) { target.classList.add('motion-visible'); observer.unobserve(target); }
  }), { rootMargin: margin });
  Array.from(elements).forEach(element => { element.classList.add('motion-in-view'); observer.observe(element); });
  return observer;
}
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const languageLoaders = {
  es: (attempt) => attempt ? import(`./i18n/es.js?retry=${attempt}`) : import('./i18n/es.js'),
  en: (attempt) => attempt ? import(`./i18n/en.js?retry=${attempt}`) : import('./i18n/en.js'),
  'pt-br': (attempt) => attempt ? import(`./i18n/pt-br.js?retry=${attempt}`) : import('./i18n/pt-br.js'),
};
const languages = Object.create(null);
const languageAttempts = Object.create(null);
const pendingLanguages = Object.create(null);
async function loadLanguage(lang) {
  if (languages[lang]) return;
  if (!pendingLanguages[lang]) {
    const attempt = languageAttempts[lang] ?? 0;
    pendingLanguages[lang] = languageLoaders[lang](attempt).then(module => {
      languages[lang] = module.default;
    }).catch(error => {
      // Failed dynamic imports may remain cached in this document's module map.
      languageAttempts[lang] = attempt + 1;
      throw error;
    }).finally(() => { delete pendingLanguages[lang]; });
  }
  await pendingLanguages[lang];
}
const localeNames = { es: 'Español' }; // V2: solo español por ahora
const localeCodes = { es: 'es', en: 'en', 'pt-br': 'pt-BR' };
const localeFlags = { es: '🇪🇸', en: '🇺🇸', 'pt-br': '🇧🇷' };
const routes = ['/', '/store', '/profile', '/paths', '/certificates', '/medals'];
const courseIds = ['ai', 'freelance', 'visual', 'gemini', 'chatgpt', 'deepseek', 'lovable', 'grok', 'claude', 'gamma', 'fire', 'agriculture', 'steam', 'future', 'ascension'];
const certificateSymbols = {
  ai: ['cert-award', 'var(--bronze)'],
  freelance: ['cert-award', 'var(--green-text)'],
  visual: ['r7-midjourney.webp', 'var(--warm-ink)'],
  gemini: ['pack-gemini.webp', 'var(--warm-ink)'],
  chatgpt: ['pack-chatgpt.webp', 'var(--green-text)'],
  deepseek: ['r3-deepseek.webp', 'var(--warm-ink)'],
  lovable: ['r3-lovable.webp', 'var(--warm-ink)'],
  grok: ['pack-grok.webp', 'var(--warm-ink)'],
  claude: ['pack-claude.webp', 'var(--warm-ink)'],
  gamma: ['cert-award', 'var(--warm-ink)'],
  fire: ['cert-fire', 'var(--bronze)'],
  agriculture: ['cert-plant', 'var(--green-text)'],
  steam: ['cert-factory', 'var(--green-text)'],
  future: ['cert-rocket', 'var(--warm-ink)'],
  ascension: ['cert-crown', 'var(--bronze)'],
};
const goals = [28, 14, 6, 7, 8, 6, 6, 6, 7, 4, 7, 7, 7, 7, 28];
const rewardLevels = [3, 5, 7];
const productPrices = [45.90, 37, 39, 39.90, 39.90, null];
const previousPrices = [76, 79, 59, 200, 200];
const productIcons = ['rocket', 'brain', 'case', 'image', 'bolt', 'video'];
const thresholds = [[1, 2, 3, 14, 4, 5, 7, 10], [1, 2, 3, 7, 14, 21, 22, 24, 26, 28]];
const missionXP = [2, 1, 1, 20, 15, 30];
const missionGoals = [1, 1, 1, 2, 5, 2];
const journeyGoals = [[3,7,14,28],[15,50,120,250],[7,14,30,45],[5,12,21]];
const journeyXP = [[18,42,90,180],[16,50,130,280],[30,80,220,380],[28,70,160]];

const icons = {
  spark: '<path d="M12 2.6 14.6 9.4 21.4 12l-6.8 2.6-2.6 6.8-2.6-6.8L2.6 12l6.8-2.6L12 2.6Z"/>',
  sparkles: '<path d="M9 3 11 8l5 2-5 2-2 5-2-5-5-2 5-2 2-5Z"/><path d="M19 2v6m3-3h-6M18 16v6m3-3h-6"/>',
  panel: '<rect x="3" y="3" width="7" height="8" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="15" width="7" height="6" rx="1"/>',
  shop: '<path d="M4 10v11h16V10M3 10l2-6h14l2 6a3 3 0 0 1-4.5 2.6 3 3 0 0 1-4.5 0 3 3 0 0 1-4.5 0A3 3 0 0 1 3 10Z"/><path d="M10 21v-5h4v5"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
  'cert-award': '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
  'cert-fire': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  'cert-plant': '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  'cert-factory': '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM17 18h1m-6 0h1m-6 0h1"/>',
  'cert-rocket': '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  'cert-crown': '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294zM5 21h14"/>',
  medal: '<circle cx="12" cy="15" r="5"/><path d="m8 12-4-8h5l3 6 3-6h5l-4 8m-4 1.5v3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c6 3 12 3 18 0m-9 0v4"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.8a9 9 0 0 1-.8-3.7A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  collapse: '<path d="m14 6-6 6 6 6"/>',
  left: '<path d="m12 5-7 7 7 7M5 12h14"/>',
  right: '<path d="m12 5 7 7-7 7m7-7H5"/>',
  trophy: '<path d="M8 21h8m-4-4v4M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 3-1 3 2 4-2v-4l2-3-2-4-3-1-1-3Z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  brain: '<path d="M12 5a3 3 0 0 0-5.9-.8A4 4 0 0 0 4 11a4 4 0 0 0 1.5 6.3A3.3 3.3 0 0 0 12 18V5Zm0 0a3 3 0 0 1 5.9-.8A4 4 0 0 1 20 11a4 4 0 0 1-1.5 6.3A3.3 3.3 0 0 1 12 18m-6-3a3 3 0 0 1 3-3m9 3a3 3 0 0 0-3-3"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2M8 15l1 1 1 1c6-.8 10-5.6 11-14-8.4 1-13.2 5-14 11l1 1Zm0-6H5l-3 4 5 1m8 2v3l-4 3-1-5"/><circle cx="15" cy="9" r="1.5"/>',
  bag: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="m4 8 3-5h10l3 5M8 11a4 4 0 1 0 8 0"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="m7 7 2-3h6l2 3"/><circle cx="12" cy="13" r="3"/>',
  logout: '<path d="M13 4H5v16h8m-3-8h11m-4-4 4 4-4 4"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5"/>',
  sail: '<path d="M11 3c4 3 7 8 7 13H5c3-2 5-6 6-13Zm0 2v11m-8 3c2 1 4 0 6 0s4 1 6 0 4-1 6 0m-7-12 4 2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  fire: '<path d="M12 22a6 6 0 0 0 6-6c0-4-2.7-6-4-7-.1 2.4-1.2 3.4-2 4-1-3 1-6-2-10-.1 4-6 7-6 13a6 6 0 0 0 8 6Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zm9 0v14m0-14H8a2 2 0 1 1 2-2l2 2Zm0 0h4a2 2 0 1 0-2-2l-2 2Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.5 6.6-4m-6.6 7 6.6 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1"/><path d="m21 16-5-5-8 10"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/>',
  clapperboard: '<path d="M4 11h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 11 2 6 18 2l2 5zM7 5l3 5m4-7 3 5"/>',
  luggage: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M8 7v14m8-14v14"/>',
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-8h6v8"/>',
  book: '<path d="M12 6c-3-3-6-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2zM12 6v15"/>',
  more: '<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>',
};

const app = document.querySelector('#app');
const dialog = document.querySelector('#overlay');
const desktopChat = matchMedia('(min-width:768px)');
const toast = document.querySelector('#toast');
const languageWarning = document.querySelector('#language-warning');
const key = 'golden-life-academy-v1';

// These strings must remain available even when no dictionary can be downloaded.
const languageFailureCopy = {
  es: ['No se pudo cargar el idioma.', 'Volver a intentar'],
  en: ['Could not load the language.', 'Try again'],
  'pt-br': ['Não foi possível carregar o idioma.', 'Tentar de novo'],
};
function showLanguageWarning(lang) {
  const [message, retry] = languageFailureCopy[lang];
  languageWarning.querySelector('p').textContent = message;
  languageWarning.querySelector('button').textContent = retry;
  languageWarning.hidden = false;
}

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

const trailSlugPattern = /^[a-z0-9][a-z0-9-]{0,63}$/;
const validTrailSlug = slug => typeof slug==='string' && trailSlugPattern.test(slug);
const canonicalTrailSlug = slug => slug==='visual'?'midjourney':slug;
const certificateLimit = 256;
const validCertificateName = name=>typeof name==='string'&&name.trim().length>0&&name.length<=512;
const normalizeIssueDate = date => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(date)) return null;
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === date ? date : null;
};
const defaultState = () => ({
  lang: 'es', theme: 'dark', name: 'Nuno', xp: 7, dayLog: {}, progress: Object.create(null),
  notes: {}, purchases: [], chat: [],
});
const record = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const array = (value) => Array.isArray(value) ? value : [];
const count = (value, fallback = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(value) && value >= 0 ? Math.min(value, max) : fallback;
const strings = (value) => array(value).filter((item) => typeof item === 'string');
const indices = (value, max) => array(value).filter((item) => Number.isInteger(item) && item >= 0 && item < max);

function sanitizeStorage(raw) {
  const input = record(raw);
  const clean = defaultState();
  if (typeof input.lang === 'string' && Object.hasOwn(languages, input.lang)) clean.lang = input.lang;
  if (input.theme === 'light' || input.theme === 'dark') clean.theme = input.theme;
  clean.notificationDismissed = input.notificationDismissed === true;
  if (typeof input.name === 'string' && input.name.trim()) clean.name = input.name;
  clean.xp = count(input.xp, clean.xp);
  // Migrate the old demonstration logout flag to the separate login session.
  clean.signedOut = false;
  if (typeof input.demoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.demoDate) && Number.isFinite(Date.parse(input.demoDate))) clean.demoDate = input.demoDate;
  for (const field of ['avatarImage', 'coverImage']) {
    if (typeof input[field] === 'string') clean[field] = input[field];
  }
  for (const [date, entry] of Object.entries(record(input.dayLog))) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const day = record(entry);
    clean.dayLog[date] = { practice: count(day.practice), messages: count(day.messages), claimed: indices(day.claimed, missionGoals.length), activity: day.activity === true };
  }
  const rawProgress = record(input.progress);
  for (const [id, value] of Object.entries(rawProgress)) {
    if (!validTrailSlug(id) || !Number.isSafeInteger(value) || value < 0) continue;
    const slug = canonicalTrailSlug(id);
    // A stored canonical MidJourney value takes precedence over the old alias.
    if (id==='visual' && Object.hasOwn(rawProgress,'midjourney') && Number.isSafeInteger(rawProgress.midjourney) && rawProgress.midjourney>=0) continue;
    const index = courseIds.indexOf(id);
    if(!isPublicTrailSlug(slug) && !(index>=0&&(index<2||index>=10)))continue;
    const legacyGoal = index >= 0 && (index < 2 || index >= 10) ? goals[index] : Number.MAX_SAFE_INTEGER;
    clean.progress[slug] = count(value,0,legacyGoal);
  }
  clean.notes = record(input.notes);
  clean.purchases = indices(input.purchases, productPrices.length);
  clean.lifetimeClaimed = indices(input.lifetimeClaimed, 15);
  clean.chat = array(input.chat).filter((item) => item && ((item.type === 'user' && typeof item.text === 'string') || (item.type === 'edi' && Number.isInteger(item.index) && item.index >= 0 && item.index < languages[clean.lang].chat.replies.length))).slice(-40);

  const journey = record(input.journey);
  if (journey.complete === true) clean.progress.midjourney = Math.max(clean.progress.midjourney ?? 0, 1);
  if (Object.hasOwn(journey,'stage')) {
    clean.journey = { stage: Math.max(1,count(journey.stage,1)), complete: journey.complete === true, lang: input.lang,
      tutorPrompts: strings(journey.tutorPrompts).slice(-20), activities: {} };
    for (const [step, raw] of Object.entries(record(journey.activities))) {
      if (!/^\d+$/.test(step)) continue;
      const item = record(raw);
      clean.journey.activities[step] = {selected:array(item.selected).map(value=>Number.isInteger(value)&&value>=0?value:null),result:['correct','incorrect'].includes(item.result)?item.result:null};
    }
  }
  clean.trailRewards = [...new Set(strings(input.trailRewards).filter(validTrailSlug).map(canonicalTrailSlug).filter(isPublicTrailSlug))];
  // The previous schema stored slugs without a name or date. A slug alone
  // is not sufficient evidence of issuance: defer unknown legacy records
  // until published content can establish the name and completion.
  const oldCertificates = Object.hasOwn(input,'trailCertificates') ? array(input.trailCertificates) : clean.trailRewards;
  clean.trailCertificates = [];
  const seen = new Set();
  for(const raw of oldCertificates){
    if(!raw || typeof raw!=='object' || Array.isArray(raw))continue;
    const slug=canonicalTrailSlug(raw.slug);
    if(!isPublicTrailSlug(slug)||seen.has(slug)||!validCertificateName(raw.name)||!((clean.progress[slug]??0)>0||clean.trailRewards.includes(slug)))continue;
    clean.trailCertificates.push({slug,name:raw.name,issuedAt:normalizeIssueDate(raw.issuedAt)});
    seen.add(slug);
    if(clean.trailCertificates.length>=certificateLimit)break;
  }
  const pending = [...strings(oldCertificates),...strings(input.pendingTrailCertificates)].filter(validTrailSlug).map(canonicalTrailSlug).filter(isPublicTrailSlug);
  clean.pendingTrailCertificates = [];
  for(const slug of new Set(pending)){
    if(seen.has(slug)||clean.trailCertificates.length+clean.pendingTrailCertificates.length>=certificateLimit)continue;
    const index=courseIds.findIndex(id=>canonicalTrailSlug(id)===slug);
    const confirmed=clean.trailRewards.includes(slug)||(index>=2&&index<=9&&(clean.progress[slug]??0)>=goals[index]);
    if(index>=2&&index<=9&&confirmed){
      const name=languages[clean.lang].learning.titles[index];
      clean.trailCertificates.push({slug,name,issuedAt:null});
      seen.add(slug);
    }else if((clean.progress[slug]??0)>0||clean.trailRewards.includes(slug)){
      clean.pendingTrailCertificates.push(slug);
    }
  }
  clean.trailJourney = Object.create(null);
  const rawTrailJourney = record(input.trailJourney);
  for (const [id, rawEntries] of Object.entries(rawTrailJourney)) {
    if (!validTrailSlug(id)) continue;
    const slug = canonicalTrailSlug(id);
    if (!isPublicTrailSlug(slug)) continue;
    if (id==='visual' && Object.hasOwn(rawTrailJourney,'midjourney')) continue;
    const entries = record(rawEntries);
    for (const [number, locales] of Object.entries(entries)) {
      if (!/^[1-9]\d*$/.test(number) || !Number.isSafeInteger(Number(number))) continue;
      const module = ((clean.trailJourney[slug] ??= Object.create(null))[number] ??= Object.create(null));
      for (const lang of Object.keys(languageLoaders)) {
        if (!Object.hasOwn(record(locales),lang) || !locales[lang] || typeof locales[lang]!=='object' || Array.isArray(locales[lang])) continue;
        const entry = record(locales[lang]);
        const activities = Object.create(null);
        for (const [stepId, raw] of Object.entries(record(entry.activities))) {
          if (!stepId.trim() || !raw || typeof raw!=='object' || Array.isArray(raw)) continue;
          const item = record(raw);
          activities[stepId] = {
            selected: array(item.selected).map(value=>Number.isInteger(value)&&value>=0?value:null),
            result: ['correct','incorrect'].includes(item.result)?item.result:null,
            active: Number.isInteger(item.active)&&item.active>=0?item.active:null,
            attempts: count(item.attempts),
            optionSignature: typeof item.optionSignature==='string'?item.optionSignature:undefined,
          };
          // INGENIA V2: desafío dentro de la misión (prompts y emoción) y tarjetas volteadas.
          if (Array.isArray(item.prompts)) activities[stepId].prompts = strings(item.prompts).slice(-10);
          if (Number.isInteger(item.emotion) && item.emotion >= 0) activities[stepId].emotion = item.emotion;
          if (Array.isArray(item.flipped)) activities[stepId].flipped = item.flipped.filter(value=>Number.isInteger(value)&&value>=0);
        }
        module[lang] = {stage:Math.max(1,count(entry.stage,1)),activities,tutorPrompts:strings(entry.tutorPrompts).slice(-20)};
        // INGENIA V2: elecciones de la misión (p. ej. el negocio de la misión 6).
        const vars = record(entry.vars), cleanVars = Object.fromEntries(Object.entries(vars).filter(([key,value])=>/^\w{1,30}$/.test(key)&&typeof value==='string').map(([key,value])=>[key,value.slice(0,200)]));
        if (Object.keys(cleanVars).length) module[lang].vars = cleanVars;
      }
    }
  }
  const pack = record(input.aiPack);
  clean.aiPack = { chats: {}, models: {}, balance: count(pack.balance, 466) };
  for (let i = 0; i < 6; i++) {
    const chats = array(record(pack.chats)[i]);
    clean.aiPack.chats[i] = chats.filter((chat) => chat && typeof chat.id === 'string' && typeof chat.title === 'string' && Array.isArray(chat.messages)).slice(0, 6).map((chat) => ({
      id: chat.id, title: chat.title,
      messages: chat.messages.filter((message) => message && ['user', 'assistant'].includes(message.role) && typeof message.text === 'string'),
    }));
    const model = record(pack.models)[i];
    if (typeof model === 'string') clean.aiPack.models[i] = model;
  }
  return clean;
}

const requestedLocale = new URL(location.href).searchParams.get('lang')?.toLowerCase();
const stored = record(readStorage());
const storedLocale = typeof stored.lang === 'string' && Object.hasOwn(languageLoaders, stored.lang) ? stored.lang : undefined;
// V2 (2026-12-14): por ahora la V2 se publica solo en español; las traducciones las hará el equipo de Golden Life.
const preferredLocale = 'es';
async function loadInitialLanguage() {
  const candidates = [...new Set([preferredLocale, storedLocale, 'es', 'en', 'pt-br'])].filter(Boolean);
  while (true) {
    for (const lang of candidates) {
      try { await loadLanguage(lang); return lang; } catch { /* Try an available fallback. */ }
    }
    showLanguageWarning(preferredLocale);
    await new Promise(resolve => languageWarning.querySelector('button').addEventListener('click', resolve, { once: true }));
  }
}
const initialLocale = await loadInitialLanguage();
const state = sanitizeStorage({ ...stored, lang: initialLocale });
// A temporary render fallback must not replace the user's saved preference.
let initialLanguageFallback = initialLocale !== preferredLocale;
let persistedLanguage = initialLanguageFallback ? storedLocale : initialLocale;
let languageRequest = 0;
let failedLanguage = initialLocale === preferredLocale ? null : { lang: preferredLocale, sourceId: null };
let collapsed = false;
let mobileOpen = false;
let marqueePaused = false;
let activeTab = 0;
let activeOverlay = null;
let restoreFocus = null;
let toastTimer;

const dict = () => languages[state.lang];
const locale = () => localeCodes[state.lang];
const currentRoute = () => location.pathname.replace(/\/$/, '') || '/';
const query = () => new URLSearchParams(location.search);
const save = () => {
  const warning = document.getElementById('storage-warning');
  try {
    localStorage.setItem(key, JSON.stringify({ ...state, lang: persistedLanguage }));
    warning.hidden = true;
    return true;
  } catch {
    warning.textContent = dict().reference.storageWarning;
    warning.hidden = false;
    return false;
  }
};
const icon = (name, css = '') => `<svg class="icon ${css}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const format = (message, values) => message.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
const chip = (text, css = '') => `<span class="chip ${css}">${text}</span>`;
const meter = (done, total, label = dict().progress, marker = false) => `<span class="meter"><progress class="sr-only" value="${done}" max="${total}" aria-label="${escapeHTML(label)}"></progress><span aria-hidden="true" style="--progress: ${percent(done, total)}"></span>${marker?`<i class="xp-position-marker" aria-hidden="true" style="left:${percent(done,total)}"></i>`:""}</span>`;
const press = (label, action, css = '', value = '', symbol = '') => `<button class="button ${css}" type="button" data-action="${action}" data-value="${value}">${symbol ? icon(symbol) : ''}${label}</button>`;
const link = (label, href, css = '', symbol = '') => `<a class="button ${css}" data-route href="${href}">${symbol ? icon(symbol) : ''}${label}</a>`;
const initials = () => escapeHTML(state.name.trim().split(/\s+/).slice(0, 2).map((part) => [...part][0]).join('').toLocaleUpperCase(locale()));
const name = () => escapeHTML(state.name);
const tagPrice = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const productPriceLabel = (index) => index === 5 ? dict().reference.specialOffer : index === 4 ? 'US$ 39,90' : tagPrice(productPrices[index]);
const previousPrice = (value) => `US$ ${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(value)}`;
const profileImage = (field) => /^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(state[field] ?? '') ? state[field] : '';
const avatarPhoto = () => profileImage('avatarImage') ? `<img src="${profileImage('avatarImage')}" alt="">` : '';
const percent = (done, total) => `${Math.round(done / total * 100)}%`;
const ring = (done, total, content = percent(done, total)) => `<span class="ring">
  <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/>${done ? `<circle class="ring-fill" cx="50" cy="50" r="44" pathLength="100" style="--remaining: ${100 - done / total * 100}"/>` : ''}</svg>
  <strong>${content}</strong></span>`;
const storeProducts = () => dict().store.products;
const courseSlug = ref => typeof ref==='string' ? canonicalTrailSlug(ref) : canonicalTrailSlug(courseIds[ref]);
const legacyCourseIndex = ref => typeof ref==='number' ? ref : courseIds.findIndex(id=>canonicalTrailSlug(id)===courseSlug(ref));
const specialization = ref => typeof ref==='string' ? isPublicTrailSlug(courseSlug(ref)) : ref>=2 && ref<=9;
const practiceUrl = ref => specialization(ref) ? `/paths?view=map&trail=${encodeURIComponent(courseSlug(ref))}` : ref===1 ? '/freelancer' : '/paths';
let certificateCatalog = null;
let certificateCatalogLoading = false;
let certificateCatalogError = false;
let catalogCount = courseIds.slice(2,10).length;
let catalogCountRequest;
const publishedCourse = ref => specialization(ref) ? certificateCatalog?.find(item=>item.slug===courseSlug(ref)) : undefined;
const courseGoal = ref => publishedCourse(ref)?.moduleCount ?? goals[legacyCourseIndex(ref)] ?? (generatedTrail(ref) ? state.progress[courseSlug(ref)] ?? 0 : 0);
const certificateRecord = ref => (state.trailCertificates ?? []).find(item=>item.slug===courseSlug(ref));
const generatedTrail = ref => Boolean(certificateRecord(ref));
const certificateDate = ref => {
  const issuedAt = certificateRecord(ref)?.issuedAt;
  const timestamp = Date.parse(issuedAt);
  // Hide implausible dates without changing the certificate's saved timestamp.
  return timestamp >= Date.UTC(2024, 0, 1) && timestamp <= Date.now() + 86_400_000 ? new Date(timestamp).toLocaleDateString(locale()) : '';
};
function issueTrailCertificate(slug, name) {
  if(!isPublicTrailSlug(slug)||typeof name!=='string'||!name.trim())return false;
  if(generatedTrail(slug))return true;
  if(state.trailCertificates.length>=certificateLimit){announce(dict().journey.certificateLimit);return false;}
  state.trailCertificates.push({slug,name:name.trim().slice(0,512),issuedAt:new Date().toISOString()});
  state.pendingTrailCertificates=state.pendingTrailCertificates.filter(id=>id!==slug).slice(0,certificateLimit-state.trailCertificates.length);
  save();
  return true;
}
function reconcileTrailCertificates(items) {
  const pending=state.pendingTrailCertificates;
  if(!pending?.length)return;
  let changed=false;
  for(const item of items){
    const slug=item.slug, total=item.modules?.length??item.moduleCount;
    if(!isPublicTrailSlug(slug)||!pending.includes(slug)||generatedTrail(slug)||state.trailCertificates.length>=certificateLimit)continue;
    const name=item.i18n?.[state.lang]?.name;
    if(!validCertificateName(name)||!(Number.isInteger(total)&&total>0&&progressForLegacyCertificate(slug,total)))continue;
    state.trailCertificates.push({slug,name,issuedAt:null});
    changed=true;
  }
  if(changed){state.pendingTrailCertificates=pending.filter(slug=>!generatedTrail(slug));save();}
}
const progressForLegacyCertificate=(slug,total)=>(state.progress[slug]??0)>=total || state.trailRewards.includes(slug);
const listedCourses = () => {
  const published = (certificateCatalog ?? []).filter(item=>isPublicTrailSlug(item.slug)).map(item=>item.slug);
  // Issued certificates remain accessible even if a trail is later archived.
  const historical = (state.trailCertificates ?? []).map(item=>item.slug).filter(slug=>isPublicTrailSlug(slug)&&!published.includes(slug));
  return [0,1,...new Set([...published,...historical]),...courseIds.map((_,index)=>index).filter(index=>index>=10)];
};
const progress = ref => Math.min(state.progress[courseSlug(ref)] ?? 0, courseGoal(ref));
const eligibleCertificate = ref => courseGoal(ref) > 0 && progress(ref) >= courseGoal(ref);
const earnedCourses = () => listedCourses().filter(ref=>specialization(ref)?generatedTrail(ref):eligibleCertificate(ref));
const courseTitle = (ref, fallback) => escapeHTML(certificateRecord(ref)?.name ?? publishedCourse(ref)?.i18n?.[state.lang]?.name ?? fallback ?? dict().learning.titles[legacyCourseIndex(ref)] ?? courseSlug(ref) ?? '');
// Insignias de Ingenia (2026-12-17): 12 de hito (terminar un nivel o una ruta) y 8 de constancia.
// En esta maqueta el avance se lee del navegador; las de constancia sin datos aquí quedan como ejemplo (las lleva el dev).
const ruta = (slug, total) => () => (state.progress[slug] ?? 0) >= total;
const diasActivos = () => Object.values(state.dayLog ?? {}).filter(day => day?.activity).length;
const INSIGNIAS = [
  ['El vuelo de Nia', 'Una al terminar cada nivel. El color avanza del nido al cielo.', 'rocket', [
    ['nivel-1', 'Saliendo del cascarón', 'Termina el Nivel 1 de El vuelo de Nia.', ruta('ascension-m1', 7)],
    ['nivel-2', 'Nido completo', 'Termina el Nivel 2 de El vuelo de Nia.', ruta('ascension-m2', 7)],
    ['nivel-3', 'Primer aleteo', 'Termina el Nivel 3 de El vuelo de Nia.', ruta('ascension-m3', 7)],
    ['nivel-4', 'Alas propias', 'Termina el Nivel 4 de El vuelo de Nia.', ruta('ascension-m4', 7)]]],
  ['Especialidades', 'Una al terminar cada ruta. Turquesa: conversar e informarse · Lila: pensar y razonar · Naranja: crear.', 'layers', [
    ['ruta-chatgpt', 'ChatGPT', 'Termina la ruta de ChatGPT.', ruta('chatgpt', 8)],
    ['ruta-gemini', 'Gemini', 'Termina la ruta de Gemini.', ruta('gemini', 7)],
    ['ruta-grok', 'Grok', 'Termina la ruta de Grok.', ruta('grok', 6)],
    ['ruta-claude', 'Claude', 'Termina la ruta de Claude.', ruta('claude', 7)],
    ['ruta-deepseek', 'DeepSeek', 'Termina la ruta de DeepSeek.', ruta('deepseek', 6)],
    ['ruta-midjourney', 'MidJourney', 'Termina la ruta de MidJourney.', ruta('midjourney', 6)],
    ['ruta-gamma', 'Gamma', 'Termina la ruta de Gamma.', ruta('gamma', 5)],
    ['ruta-lovable', 'Lovable', 'Termina la ruta de Lovable.', ruta('lovable', 6)]]],
  ['Constancia', 'Premian el hábito: practicar, volver y no rendirse.', 'calendar', [
    ['logro-primer-vuelo', 'Primer vuelo', 'Termina tu primera misión.', () => Object.values(state.progress ?? {}).some(n => n > 0)],
    ['logro-tres-dias', 'Tres días seguidos', 'Practica 3 días seguidos.', () => streak() >= 3],
    ['logro-primera-semana', 'Primera semana', 'Practica 7 días seguidos.', () => streak() >= 7],
    ['logro-un-mes', 'Un mes contigo', 'Practica 30 días en total, aunque no sean seguidos.', () => diasActivos() >= 30],
    ['logro-de-vuelta', 'De vuelta', 'Vuelve a practicar después de 7 días o más sin entrar.', () => false],
    ['logro-sin-rendirte', 'Sin rendirte', 'Acierta un ejercicio después de 2 errores.', () => false],
    ['logro-diez-de-diez', 'Diez de diez', 'Acierta 10 respuestas seguidas.', () => false],
    ['logro-primer-desafio', 'Primer desafío', 'Supera tu primer desafío con Nia.', () => false]]],
];
const TOTAL_INSIGNIAS = INSIGNIAS.reduce((n, [, , , items]) => n + items.length, 0);
const earnedMedals = () => INSIGNIAS.reduce((n, [, , , items]) => n + items.filter(([, , , gana]) => gana()).length, 0);
const level = () => 1 + Math.floor(state.xp / 80);
const dateKey = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map((part) => String(part).padStart(2, '0')).join('-');
const emptyDay = () => ({ practice: 0, messages: 0, claimed: [] });

function dayInfo() {
  const today = dateKey();
  state.dayLog[today] ??= emptyDay();
  return state.dayLog[today];
}

function streak() {
  const day = new Date();
  let total = 0;
  const baseline = new Date(`${state.demoDate}T12:00:00`);
  baseline.setDate(baseline.getDate() - 1);
  while (state.dayLog[dateKey(day)]?.activity || [state.demoDate, dateKey(baseline)].includes(dateKey(day))) {
    total++;
    day.setDate(day.getDate() - 1);
  }
  return total;
}

state.demoDate ??= dateKey();
save();

const journey = createJourney({ app, dict, state, save, icon, escapeHTML, format, name, initials, avatarPhoto, level, dayInfo, setRoute, animateDialogClose, viewTrailCertificate, issueTrailCertificate, hasTrailCertificate:generatedTrail, reconcileTrailCertificates });
const premium = createPremium({ app, dict, state, save, icon, escapeHTML, setRoute, name, avatarPhoto, level });
const login = createLogin({ app, dict, state, icon, escapeHTML, setRoute, switchLanguage, animateDialogClose, onSuccess: () => {
  state.signedOut = false;
  save();
  setRoute(`/${location.search ? `?lang=${state.lang}` : ''}`);
} });

function renderShell() {
  try {
    renderShellContent();
    renderNotificationPrompt();
  } catch (error) {
    console.warn('Recovering local demonstration state', error);
    const fallback = sanitizeStorage({ lang: state.lang, theme: state.theme, demoDate: state.demoDate });
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, fallback);
    save();
    renderShellContent();
  }
}

let storeObserver;
function renderShellContent() {
  storeObserver?.disconnect();
  storeObserver = undefined;
  const d = dict();
  const route = currentRoute();
  const samePage = app.dataset.page === (route.slice(1) || 'dashboard');
  const previousMeters = samePage ? [...app.querySelectorAll('.main .meter > span')].map(element => element.style.getPropertyValue('--progress')) : [];
  const showJourney = !state.signedOut && ['/paths', '/practice'].includes(route);
  const navIcons = ['panel', 'shop', 'user', 'compass', 'award', 'medal'];
  document.documentElement.lang = locale();
  document.documentElement.dataset.theme = state.theme;
  document.getElementById('skip-link').textContent = d.skip;
  document.title = 'Ingenia — Aprende IA con Nia';
  document.body.classList.toggle('journey-page', showJourney);
  document.body.classList.toggle('premium-page', !state.signedOut && ['/assistentes','/freelancer','/freelancer/1'].includes(route));
  document.body.dataset.shellRoute = route;
  document.body.classList.toggle('login-page', ['/auth','/ajuda-acesso'].includes(route));
  document.body.classList.toggle('not-found-page', route === '/404');
  if (route === '/404') {
    login.leave();
    document.title = '404 · Ingenia';
    document.getElementById('mobile-shell').innerHTML = '';
    app.className = 'not-found';
    app.innerHTML = `<main id="main" tabindex="-1"><h1>404</h1><p>${d.notFound[0]}</p><a data-route href="/${query().has('lang') ? '?lang=' + state.lang : ''}">${d.notFound[1]}</a></main>`;
    return;
  }
  if (['/auth','/ajuda-acesso'].includes(route)) {
    document.getElementById('mobile-shell').innerHTML = '';
    login.render();
    return;
  }
  login.leave();
  const oldActive = document.querySelector('.mobile-bottom [aria-current=page] .icon')?.getBoundingClientRect();
  document.getElementById('mobile-shell').innerHTML = !state.signedOut && !showJourney ? mobileShell(route) : '';
  const active = document.querySelector('.mobile-bottom [aria-current=page] .icon');
  if(active && oldActive && !reducedMotion()) {
    const next = active.getBoundingClientRect();
    if(next.width && oldActive.width) {
      const pill = document.querySelector('.mobile-active-pill');
      pill?.animate([{transform:`translateX(${oldActive.x-next.x}px)`},{transform:'translateX(0)'}],{duration:260,easing:'linear(0,.13 7.7%,.40 19%,.76 38%,.92 58%,.97 77%,1)'});
    }
  }
  if (showJourney) {
    journey.render();
    return;
  }
  if (!state.signedOut && ['/assistentes','/freelancer','/freelancer/1'].includes(route)) {
    premium.render(route);
    return;
  }
  app.className = `layout${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' nav-open' : ''}`;
  app.dataset.page = route.slice(1) || 'dashboard';
  if (state.signedOut) {
    app.innerHTML = `<main id="main" class="session-screen" tabindex="-1"><section class="card session-card"><h1>Ingenia</h1><p>${d.session.signedOut}</p>${press(d.session.resume, 'resume-session', 'primary')}</section></main>`;
    return;
  }
  app.innerHTML = `
    <aside id="sidebar" class="sidebar">
      <div class="sidebar-head"><span>Menu</span><img class="sidebar-gi" src="/mascota/bienvenida.png" alt="Ingenia"><button type="button" class="icon-button sidebar-toggle" data-action="collapse" aria-label="${collapsed ? d.expand : d.collapse}" aria-controls="side-navigation" aria-expanded="${!collapsed}">${icon('collapse')}</button></div>
      <nav id="side-navigation" class="navigation" aria-label="${d.menu}">
        ${routes.map((path, i) => `<a class="nav-item" data-route href="${path}" ${path === route ? 'aria-current="page"' : ''} title="${d.nav[i]}">${icon(navIcons[i], i === 1 ? 'nav-shop' : '')}<span>${d.nav[i]}</span>${i === 3 ? chip(catalogCount, 'nav-count') : ''}</a>`).join('')}
        <button class="nav-item" data-action="missions" title="${d.nav[6]}">${icon('target')}<span>${d.nav[6]}</span></button>
        <div class="nav-extras">
          ${[['/assistentes','AI Pack','brain'],['/freelancer','Premium Freelancer','luggage'],['/meus-desafios',d.reference.challenge,'clapperboard']].map(([href,label,symbol],i) => `<a class="nav-item" data-route href="${href}" title="${label}" ${route===href?'aria-current="page"':''}>${icon(symbol, 'nav-extra-'+(i+1))}<span>${label}</span></a>`).join('')}
        </div>
      </nav>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <div class="top-start"><span class="academy-logo" role="img" aria-label="Ingenia"><b>Ingenia</b></span><button type="button" class="icon-button mobile-toggle" data-action="menu" aria-label="${d.menu}" aria-controls="sidebar" aria-expanded="${mobileOpen}">${icon(mobileOpen ? 'close' : 'menu')}</button>
          ${route === '/' ? '' : `<a class="icon-button top-back" data-route href="/" aria-label="${d.back}">${icon('left')}</a>`}
          <button type="button" class="button chat-button" data-action="chat" aria-label="${d.chat.open}">${icon('chat')}<span>${d.chat.open}</span><i aria-hidden="true"></i></button>
        </div>
        <div class="top-actions">
          <button type="button" class="icon-button theme-button" data-action="theme" title="${d.theme}" aria-label="${d.theme}" aria-pressed="${state.theme === 'dark'}">${icon(state.theme === 'dark' ? 'moon' : 'sun')}</button>
          <div class="language-select">${icon('globe')}<span class="language-label" aria-hidden="true"><span>${localeFlags[state.lang]}</span><span class="language-name">${localeNames[state.lang]}</span></span><button id="language" type="button" class="shell-language-trigger" data-action="language-menu" aria-label="${d.language}: ${localeNames[state.lang]}" aria-expanded="false" aria-controls="shell-language-options"></button><div id="shell-language-options" class="shell-language-options" hidden>${Object.entries(localeNames).map(([id,label])=>`<button type="button" data-action="language-choice" data-value="${id}" lang="${localeCodes[id]}" aria-current="${state.lang===id}">${localeFlags[id]} ${label}</button>`).join('')}</div>${icon('chevron', 'select-arrow')}</div>
          <a href="/profile" data-route class="top-profile" aria-label="${name()} ${d.level} ${level()} · ${d.nav[2]}"><span class="avatar" aria-hidden="true">${avatarPhoto()}</span><span class="profile-label"><b>${name()}</b> <small>${d.level} ${level()}</small></span></a>
          <button type="button" class="icon-button logout-button" data-action="logout" aria-label="${d.session.logout}" title="${d.session.logout}">${icon('logout')}</button>
        </div>
      </header>
      <main class="main" id="main" tabindex="-1"></main>
    </div>`;
  const render = { '/': dashboard, '/store': storePage, '/profile': profilePage, '/certificates': certificatesPage, '/medals': medalsPage, '/meus-desafios': premium.challenge };
  document.getElementById('main').innerHTML = (render[route] ?? dashboard)();
  if (!catalogCountRequest) catalogCountRequest = fetch('/api/catalog',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw new Error(String(response.status));
    return response.json();
  }).then(data=>{
    if(!Array.isArray(data.trails))return;
    catalogCount=data.trails.filter(item=>item.kind==='specialization' && item.status==='published' && isPublicTrailSlug(item.slug)).length;
    const badge=app.querySelector('.nav-count');
    if(badge)badge.textContent=catalogCount;
  }).catch(()=>{catalogCountRequest=null;});
  const weeklyCard=app.querySelector('.week-card');
  if(weeklyCard) animateWeek(weeklyCard);
  if (samePage && !reducedMotion() && ['/profile','/certificates'].includes(route)) {
    [...app.querySelectorAll('.main .meter > span')].forEach((element,index)=>{
      const before = previousMeters[index], after=element.style.getPropertyValue('--progress');
      if(!before || before===after) return;
      element.style.width=before;
      const marker=element.parentElement.querySelector('.xp-position-marker');
      if(marker) marker.style.left=before;
      // Force only the old/new values into the transition; no animation on initial load.
      element.getBoundingClientRect();
      requestAnimationFrame(()=>{ if(element.isConnected){element.style.width=after;if(marker)marker.style.left=after;} });
    });
  }
  if (route === '/store') {
    const cards = app.querySelectorAll('.product-card');
    stagger(cards, 70, 350);
    storeObserver = inView(cards);
  }
}

const mobileCopy = () => dict().reference.mobile;
const immersiveProductRoute = (route) => ['/assistentes','/freelancer/1'].includes(route);
function mobileShell(route) {
  if (immersiveProductRoute(route)) return '';
  const d = dict(), labels = mobileCopy();
  const items = [['/',labels[0],'home'],['/paths',labels[1],'book'],['/certificates',d.nav[4],'award'],['/profile',d.nav[2],'user']];
  return `${route==='/freelancer'?'':`<a class="mobile-scroll-profile" data-route href="/profile"><span class="avatar">${avatarPhoto()}</span><div><b>${name()}</b><small>${d.level} ${level()} <span>${state.xp % 160}/160 XP</span></small>${meter(state.xp % 160,160,'XP')}</div><span class="academy-logo" role="img" aria-label="Ingenia"><b>Ingenia</b></span></a>`}<nav class="mobile-bottom" aria-label="${d.menu}">${items.map(([url,label,symbol])=>`<a data-route href="${url}" ${route===url?'aria-current="page"':''}>${route===url?'<i class="mobile-active-pill" aria-hidden="true"></i>':''}${icon(symbol)}<span>${label}</span></a>`).join('')}<button data-action="more" aria-haspopup="dialog" ${items.every(([url])=>route!==url)?'aria-current="page"':''}>${items.every(([url])=>route!==url)?'<i class="mobile-active-pill" aria-hidden="true"></i>':''}${icon('more')}<span>${labels[2]}</span></button></nav>`;
}
function moreBody() {
  const d=dict(), labels=mobileCopy();
  const compact=currentRoute()==='/freelancer';
  const items=[['/store',d.nav[1],'shop'],['/medals',d.nav[5],'medal'],...(!compact?[['missions',d.nav[6],'target']]:[]),['/assistentes','AI Pack','brain'],['/freelancer','Premium Freelancer','luggage'],['/meus-desafios',d.reference.challenge,'clapperboard']];
  return `<div class="dialog-body more-body">${compact?'':press(d.chat.open,'chat','primary more-chat','','chat')}<div class="more-grid">${items.map(([path,label,symbol])=>path==='missions'?`<button data-action="missions">${icon(symbol)}<span>${label}</span></button>`:`<a data-route href="${path}" ${path===currentRoute() || path==='/freelancer'&&currentRoute()==='/freelancer/1'?'aria-current="page"':''}>${icon(symbol)}<span>${label}</span></a>`).join('')}</div><div class="more-settings"><button type="button" data-action="theme" class="button secondary" title="${d.theme}" aria-label="${d.theme}" aria-pressed="${state.theme === 'dark'}">${icon(state.theme==='dark'?'moon':'sun')}</button><div class="language-select mobile-lang">${icon('globe')}<span>${labels[5]}⌄</span><select id="language-mobile" aria-label="${d.language}">${Object.entries(localeNames).map(([id,label])=>`<option value="${id}" ${id===state.lang?'selected':''}>${label}</option>`).join('')}</select></div></div>${compact?'':press(labels[4],'logout','more-logout','','logout')}</div>`;
}


function renderNotificationPrompt() {
  const copy = dict().notificationPrompt;
  const existing = document.querySelector('.notification-prompt');
  // Se pide después de terminar la primera misión, cuando ya se vio para qué sirve la app.
  const firstMission = Object.values(state.progress ?? {}).some(v => v > 0);
  const eligible = copy?.length && firstMission && !state.notificationDismissed && routes.includes(currentRoute()) && !state.signedOut && 'Notification' in window && Notification.permission === 'default';
  if (!eligible) { if(existing){existing.classList.add('notification-suppressed');existing.inert=true;} return; }
  if (existing && existing.dataset.locale===state.lang) { existing.classList.remove('notification-suppressed');existing.inert=false; return; }
  const alreadyShown = Boolean(existing && performance.now() >= 6500);
  existing?.remove();
  const [title, message, later, enable] = copy;
  document.body.insertAdjacentHTML('beforeend', `<aside data-locale="${state.lang}" style="--notification-delay:${Math.max(0,6000-performance.now())}ms" class="notification-prompt${alreadyShown?' notification-shown':''}" aria-label="${title}"><button class="notification-close" type="button" data-action="notification-later" aria-label="${dict().close}">×</button><div class="notification-copy"><span class="notification-bell"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M3 5 1 8m20-3 2 3"/></svg></span><div><b>${title}</b><p>${message}</p></div></div><div class="notification-actions"><button type="button" data-action="notification-later">${later}</button><button type="button" data-action="notification-enable"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>${enable}</button></div></aside>`);
}

function updateScrolled() { document.body.classList.toggle('page-scrolled',window.scrollY > 0); document.body.classList.toggle('journey-scrolled',window.scrollY > 8); }
window.addEventListener('scroll',updateScrolled,{passive:true});

function weeklyBurst(special = false) {
  const count = special ? 10 : 7;
  return `<span class="weekly-burst-wrap${special?' weekly-burst-special-wrap':''}" aria-hidden="true" style="--burst-delay:0ms">
    <i class="weekly-burst-ring"></i><i class="weekly-burst-ring-outer"></i><i class="weekly-burst-core"></i>
    ${Array.from({length:count},(_,j)=>`<i class="weekly-burst-spark" style="rotate:${j*360/count}deg"><i style="animation-delay:${j*35}ms"></i></i>`).join('')}</span>`;
}

function week() {
  const today = new Date();
  const todayKey = dateKey(today);
  const monday = new Date(today);
  monday.setDate(today.getDate() - (today.getDay() + 6) % 7);
  const full = new Intl.DateTimeFormat(locale(), { dateStyle: 'full' });
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const key = dateKey(date);
    const active = key <= todayKey && (Boolean(state.dayLog[key]?.activity) || key === state.demoDate
      || (state.demoDate === todayKey && key === dateKey(yesterday)));
    return {date,key,active};
  });
  // Start at the latest active day (days after today are already excluded).
  const end = days.findLastIndex(day => day.active);
  let start = end;
  while (start > 0 && days[start - 1].active) start--;
  const markup = days.map(({date,key,active},i)=>{
    const inRange = end >= 0 && i>=start && i<=end;
    const pending = inRange && !reducedMotion();
    return `<li class="${inRange && !pending ? 'active-day' : ''} ${key===todayKey?'today':''} ${inRange&&i===end?'weekly-range-end':''}" ${inRange?`data-week-fill="${i-start}" data-week-special="${i===end}"`:''} title="${active ? dict().reference.weekCongrats : full.format(date)}"><span>${dict().reference.week[i]}</span><b><span class="weekly-day-number">${date.getDate()}</span>${active?`<span class="weekly-day-check" aria-hidden="true">${icon('check')}</span>`:''}</b><span class="sr-only">${full.format(date)}${active?' · '+dict().complete:''}</span></li>`;
  }).join('');
  return {markup,complete:days.every(day=>day.active)};
}

function animateWeek(card) {
  const run=[...card.querySelectorAll('[data-week-fill]')];
  const slot=card.querySelector('.weekly-congrats-slot');
  const delay=(ms,fn)=>setTimeout(()=>{ if(card.isConnected) fn(); },ms);
  const showCongrats=()=>{
    if(!slot) return;
    slot.setAttribute('aria-hidden','false');
    slot.classList.add('weekly-congrats-slot-visible');
    delay(2450,()=>{
      slot.classList.remove('weekly-congrats-slot-visible');
      slot.setAttribute('aria-hidden','true');
    });
  };
  if(reducedMotion()) {
    run.forEach(day=>day.classList.add('active-day'));
    showCongrats();
    return;
  }
  run.forEach((day,k)=>delay(450+k*580,()=>{
    const special=day.dataset.weekSpecial==='true';
    day.classList.add('active-day','weekly-filling');
    day.querySelector('b').insertAdjacentHTML('beforeend',weeklyBurst(special));
    delay(special?680:400,()=>{
      day.classList.remove('weekly-filling');
      day.querySelector('.weekly-burst-wrap')?.remove();
    });
  }));
  if(slot) delay(450+run.length*580+160,()=>{
    card.insertAdjacentHTML('afterbegin','<span class="weekly-loading-ring" aria-hidden="true"></span>');
    delay(1650,()=>{
      card.querySelector('.weekly-loading-ring')?.remove();
      showCongrats();
    });
  });
}

function dashboard() {
  const d = dict();
  const page = d.dashboard;
  const done = ['ascension-m1','ascension-m2','ascension-m3','ascension-m4'].reduce((n, s) => n + Math.min(state.progress[s] ?? 0, 7), 0);
  const streakDays = streak();
  const weekly = week();
  const hour = new Date().getHours();
  const greeting = page.greetings[hour < 12 ? 0 : hour < 19 ? 1 : 2];
  return `
    <section class="card dashboard-head enter">
      <div class="welcome">
        <h1>${format(greeting, { name: name() })}</h1><p>${format(page.subtitle, { brand: '<strong>Ingenia</strong>' })}</p>
        <span class="welcome-mark" aria-hidden="true"><span class="hero-orb">${icon('spark')}</span></span>
      </div>
      <div class="streak-card"><span class="streak-icon">${icon('fire')}</span><div><strong>${streakDays}</strong><span>${page.dayUnits[streakDays === 1 ? 0 : 1]}</span></div><p>${page.streak}</p></div>
      <div class="week-card" role="group" aria-label="${page.activity}">
        ${weekly.complete?`<div class="weekly-congrats-slot" aria-hidden="true"><p class="weekly-congrats-chip">${d.reference.weekCongrats}</p></div>`:""}<ol class="week-grid">${weekly.markup}</ol>
      </div>
    </section>
    <section class="feature card enter delay-one">
      <div class="feature-art">
        <svg class="feature-image" viewBox="0 0 300 203" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
          <defs>
            <linearGradient id="ascent-sky" x2=".8" y2="1">
              <stop stop-color="var(--bronze)"/><stop offset=".5" stop-color="var(--gold-light)"/><stop offset="1" stop-color="var(--gold-light)"/>
            </linearGradient>
            <linearGradient id="ascent-rock" x2=".6" y2="1">
              <stop stop-color="#32304a"/><stop offset="1" stop-color="#0c1b30"/>
            </linearGradient>
          </defs>
          <path fill="url(#ascent-sky)" d="M0 0h300v203H0z"/>
          <g fill="var(--gold-light)" opacity=".42">
            <path d="M212 16c7-3 12-4 17-4 7-9 16-11 23-2 5 0 11 2 17 6zM186 81c5-2 9-3 14-3 5-5 11-5 16 0 6 0 12 1 17 3zM0 56c6-1 12 1 17 2 6 0 13 1 19 2H0z"/>
          </g>
          <circle cx="281" cy="131" r="38" fill="var(--gold-light)"/>
          <path fill="var(--bronze)" d="m146 144 30-14 24 8 29-12 29 13 7-2 12 7 23-8v67H146z"/>
          <path fill="var(--bronze)" d="m194 158 21-7 25 5 30 4 30-12v55H194z"/>
          <path fill="#ac5e58" d="m227 184 27-17 15 2 31-14v48h-73z"/>
          <path fill="#8a5158" d="m253 192 47-18v29h-47z"/>
          <path fill="url(#ascent-rock)" d="M0 111 30 80l8 2 27-27 9-10 10-2 14-13 13-2 7 3 24 34 8 1 29 39 6 3 7-3 38 43 5 1 65 53v1H0z"/>
          <path fill="var(--bronze)" d="m111 28 7 3 24 34-7-3-14-19 10 21-10-13z"/>
          <path fill="var(--bronze)" d="m112 30 17 27 13 15 11 19-21-21-9-7zM144 66h6l29 39-13-9-14-18zM189 105l3 1 31 33-21-11z"/>
          <path fill="#92514a" d="m111 48 13 13 18 12 23 24 16 29-9-11 10 24-21-25-15-23-17-17zM182 108l10-3 15 30 22 18 15 18-27-17-20-16z"/>
          <path fill="#5c4148" d="m110 61 16 18 14 29-14-12-11-15zM164 110l16 16 10 17-16-12zM202 135l25 13 22 26 49 28-50-23z"/>
          <path fill="#292b43" d="m106 30-37 54-22 36 14-43-21 19-28 50 5-26L0 133v-22l30-31 8 2 27-27 9-10 10-2 14-13zM118 109l28 24 15 12-31-72 24 34 24 29 16 24 33 33-25-34 44 30 24 14h-41l-32-22-41-35 18 39-29-24z"/>
          <path fill="#101f34" d="M0 187l33-17 32-45 34-31-5 46 7-10 12 36 17-10 22 30-10-35 43 33 40 19H0z"/>
          <path fill="#0c1b2e" d="m0 187 32-17 36-41-23 46-6 17-13 11H0zM79 203l22-65 12 28 17-10 11 30 4 17z"/>
        </svg>
        <img class="feature-nia" src="/mascota/vuelo/nivel4-vuelo-libre.png" alt="">
      </div>
      <div class="feature-copy">
        <h2>${page.title}</h2><p>${page.description}</p>
        ${chip(`<i></i>${done}/28 misiones`, 'warm-chip')}
      </div>
      <div class="feature-progress">${ring(done, 28)}${link(page.action+'<span class="feature-cta-chevron" aria-hidden="true">›</span>', '/paths', 'primary')}</div>
    </section>
    <section class="section enter delay-two" aria-label="${page.resources}"><div class="resource-grid">
      ${[1, 2].map((i) => `<article class="card resource-card shade-${i}">
        <div class="resource-art treasure-${i}" aria-hidden="true">
          ${(i === 1 ? ['brain', 'spark'] : ['case', 'panel', 'bolt', 'layers']).map((tool) => `<span class="resource-tool">${icon(tool)}</span>`).join('')}
          <span class="resource-lock">${icon('lock')}</span>
        </div>
        <div><h3>${i === 1 ? d.store.products[i][0] : "Premium Freelancer's"}</h3><p>${i === 1 ? page.pack : page.freelance}</p>
          ${i === 2 ? link(page.opportunities, practiceUrl(1), 'resource-link', 'code') : ''}${press(d.view, 'product', 'purple compact', i, 'lock')}
        </div>
      </article>`).join('')}
    </div></section>`;
}

function storePage() {
  const d = dict();
  const page = d.store;
  const perks = [...page.perks.slice(0, 2), format(page.count, { count: productPrices.length }), page.perks[2]];
  const marquee = perks.map((item) => `<li>${icon('spark')}${item}</li>`).join('');
  return `
    <section class="card store-hero enter">
      <div class="store-awning" aria-hidden="true"></div>
      <span class="store-illustration" aria-hidden="true">${icon('bag')}</span>
      <div class="store-welcome"><p class="eyebrow">${page.label}</p><h1>${page.title}</h1><p>${page.intro}</p>${chip(page.open, 'earned-chip store-open')}</div>
      <div class="marquee ${marqueePaused ? 'marquee-paused' : ''}"><div class="marquee-viewport"><div class="marquee-track"><ul>${marquee}</ul><ul aria-hidden="true">${marquee}</ul></div></div>
        <button type="button" class="marquee-toggle" data-action="marquee" aria-label="${page.pause}" aria-pressed="${marqueePaused}">${icon(marqueePaused ? 'play' : 'pause')}</button>
      </div>
    </section>
    ${state.purchases.includes(1) ? `<section class="card store-edis"><img src="/assets/pack-edis.webp" alt=""><div><h2>${page.currencyTitle}</h2><p>${dict().premium.pack.balanceLabels[0]} · <b>${state.aiPack.balance} Edis</b></p></div>${link(dict().premium.pack.balanceLabels[4],'/assistentes','secondary compact')}</section>` : ''}
    <section class="section enter delay-one" aria-labelledby="products-title">
      <div class="section-heading store-heading"><h2 id="products-title">${page.list}</h2><p>${page.listHint}</p></div>
      <div class="product-grid">${storeProducts().map(([title, label, description], i) => `
        <article class="card product-card shade-${i}">
          <div class="product-art cover-${i}">${chip(d.available, 'available-product')}<div class="product-art-copy"><span class="product-icon" aria-hidden="true">${icon(productIcons[i])}</span><div><p class="eyebrow">${label}</p><h3>${title}</h3></div></div></div>
          <div class="product-body"><p>${description}</p>
            <div class="product-cta"><div class="price-stack">${previousPrices[i] ? `<del>${page.from} ${previousPrice(previousPrices[i])}</del>` : ''}<strong class="${i === 5 ? 'price-label' : 'price-value'}">${productPriceLabel(i)}</strong></div>${press(page.detail, 'product', 'ink-button compact', i, 'right')}</div>
          </div>
        </article>`).join('')}
      </div>
    </section>`;
}

function profilePage() {
  const d = dict();
  const page = d.profile;
  const next = rewardLevels.find((reward) => reward > level());
  const target = next ? (next - 1) * 80 : state.xp;
  const date = new Intl.DateTimeFormat(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(2026, 10, 18));
  const cover = profileImage('coverImage');
  return `<section class="card profile-hero enter">
    ${cover ? `<img class="profile-cover" src="${cover}" alt="">` : ''}
    <button type="button" class="icon-button profile-cover-button" data-action="pick-image" data-value="coverImage" aria-label="${page.changeCover}">${icon('image')}</button>
    <input type="file" id="coverImage" accept="image/png,image/jpeg,image/webp" hidden>
    <span class="profile-wave-shine" aria-hidden="true"></span><svg aria-hidden="true" class="profile-wave wave-layer-1" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 40Q125 0 250 40T500 40T750 40T1000 40V100H0Z"/></svg><svg aria-hidden="true" class="profile-wave wave-layer-2" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 55Q125 95 250 55T500 55T750 55T1000 55V100H0Z"/></svg><div class="profile-identity"><div class="profile-avatar">${ring(Math.min(state.xp, target), target, avatarPhoto() || initials())}${chip(`★ ${page.levelShort} ${level()}`, 'level-chip')}
      <button type="button" class="icon-button camera-button" data-action="pick-image" data-value="avatarImage" aria-label="${page.changeAvatar}">${icon('camera')}</button>
      <input type="file" id="avatarImage" accept="image/png,image/jpeg,image/webp" hidden>
    </div><div class="profile-details">
      <p class="profile-handle">@${escapeHTML(state.name.trim().replace(/\s+/g, '').toLocaleUpperCase(locale()))}</p>
      <h1>${name()}</h1>
      <div class="profile-meta">${chip(`${icon('calendar')} ${d.member}: <b>${date}</b>`)}${press(page.share, 'share', 'secondary compact', '', 'share')}</div>
      <p class="xp-total">${icon('bolt')} <b>${state.xp}</b> ${next ? `/ ${target} ` : ''}XP <span>${d.total} <b>${state.xp}</b></span></p>
    </div></div>
    <dl class="profile-stats">
      <div><dt>${icon('trophy')} ${d.medals}</dt><dd>${earnedMedals()}</dd></div>
      <div><dt>${icon('globe')} ${d.courses}</dt><dd>${earnedCourses().length}</dd></div>
    </dl>
  </section>
  <div class="profile-tabs enter delay-one" style="--active-tab:${activeTab}" role="tablist" aria-label="${d.nav[2]}">
    ${page.tabs.map((label, i) => `<button type="button" role="tab" id="tab-${i}" aria-selected="${activeTab === i}" tabindex="${activeTab === i ? 0 : -1}" aria-controls="profile-content" data-action="tab" data-value="${i}">${icon(['gift', 'trophy', 'settings'][i])}${label}</button>`).join('')}
  </div>
  <div id="profile-content" role="tabpanel" aria-labelledby="tab-${activeTab}" class="enter delay-two">${[profileOverview, achievements, account][activeTab]()}</div>`;
}

function profileOverview() {
  const d = dict();
  const page = d.profile;
  const nextIndex = rewardLevels.findIndex((reward) => reward > level());
  const target = (rewardLevels[nextIndex] - 1) * 80;
  return `<div class="profile-columns">
    <section class="card xp-card">
      <h2>${icon('gift')} ${page.xpRewards}</h2>
      <div class="xp-track">${meter(Math.min(state.xp, 480),480,dict().progress,true)}
        ${[1, ...rewardLevels].map((milestone) => `<div class="${milestone <= level() ? 'xp-reached' : ''}"><span>${milestone === 1 ? '1' : icon(milestone <= level() ? 'check' : 'lock')}</span><b aria-hidden="true">${milestone === 1 ? `${page.levelShort} ` : ''}${milestone}</b><span class="sr-only">${d.level} ${milestone}</span></div>`).join('')}
      </div>
      <div class="reward-grid">${d.reference.rewards.map(([title, description], i) => `<article>
        ${chip(`☆ ${page.levelShort} ${rewardLevels[i]}`)}<div class="reward-art ${rewardLevels[i] <= level() ? 'treasure-1' : ''}" aria-hidden="true"><i></i><i></i><i></i><span class="reward-art-illustration"></span></div>
        <b title="${title}">${title}</b><p>${description}</p>${rewardLevels[i] <= level()
          ? chip(`${icon('gift')} ${d.complete}`, 'earned-chip')
          : chip(`${icon('lock')} ${format(page.levelsAway, { count: rewardLevels[i] - level() })}`)}
      </article>`).join('')}<article class="reward-coming"><b aria-hidden="true">?</b><span>${page.coming}</span></article></div>
    </section>
    <div class="profile-aside">
      <section class="card next-reward"><p class="eyebrow">${icon('spark')} ${page.next}</p><h2>${nextIndex < 0 ? page.coming : d.reference.rewards[nextIndex][0]}</h2>
      ${nextIndex < 0 ? '' : `<div class="progress-caption"><span>${d.reference.profileProgress}</span><b>${percent(state.xp, target)}</b></div>${meter(state.xp, target)}
        <div class="reward-caption"><p>${format(page.remaining, { count: target - state.xp })}</p>${chip(`${d.level} ${rewardLevels[nextIndex]}`, 'warm-chip')}</div>`}</section>
      <section class="card medal-widget"><div><span class="square">${icon('trophy')}</span><h2>${d.medals} <span>${earnedMedals()}</span></h2>${link(page.all, '/medals', 'secondary compact', 'collapse')}</div>
        ${earnedMedals() === 0 ? `<p>${page.none}</p>` : ''}</section>
    </div>
  </div>`;
}

function achievements() {
  const d = dict();
  return `<section class="card mini-achievements">
    <div><h2>${icon('medal')} ${d.medals}</h2><p>${format(d.medalsPage.count, { earned: earnedMedals() })}</p>${link(d.profile.all, '/medals', 'secondary compact')}</div>
    <div><h2>${icon('award')} ${d.certificates.title}</h2><p>${d.certificates.issued} · ${earnedCourses().length}</p>${link(d.certificates.title, '/certificates', 'secondary compact')}</div>
    </section>`;
}

function account() {
  const d = dict();
  const page = d.profile;
  return `<section class="card account-card"><h2>${page.tabs[2]}</h2><p>${page.local}</p>
    <form id="profile-form"><label for="display-name">${page.name}</label><div class="form-row"><input id="display-name" name="name" required maxlength="40" value="${name()}"><button class="button primary">${d.save}</button></div></form>
    <p class="field-label">${page.appearance}</p>${press(state.theme === 'dark' ? page.light : page.dark, 'theme', 'secondary compact', '', state.theme === 'dark' ? 'sun' : 'moon')}
    <label class="field-label account-sound"><input type="checkbox" id="sound-enabled"${sound.enabled ? ' checked' : ''}> ${page.sound}</label>
  </section>`;
}

function pageHead(title, description, symbol, extra = '') {
  return `<section class="page-intro enter"><span class="intro-icon">${icon(symbol)}</span><div><h1>${title}</h1><p>${description}</p></div>${extra}</section>`;
}

function courseCard(ref, issued = false, showAvailability = false) {
  const d = dict(), index = legacyCourseIndex(ref), item = publishedCourse(ref);
  const issuedDate = issued ? certificateDate(ref) : '';
  const topic = index>=0 ? d.reference.certificateTopics[index] : escapeHTML(item?.i18n?.[state.lang]?.category ?? '');
  const [symbol, color] = index>=0 ? certificateSymbols[courseIds[index]] : [
    item?.image ?? 'cert-award', /^#[0-9a-f]{6}$/i.test(item?.accent ?? '') ? item.accent : '#9ca3af'
  ];
  const artwork = /\.(webp|png|svg)$/i.test(symbol) ? `<img src="/assets/${encodeURIComponent(symbol)}" alt="">` : icon(symbol);
  return `<article class="card course-card" data-course-slug="${escapeHTML(courseSlug(ref))}">
    <div class="course-title"><span class="square course-symbol" style="--certificate-color:${color}">${artwork}</span><div>
    <h3>${courseTitle(ref)}</h3><span class="muted small">${topic}</span></div>${showAvailability ? chip(d.reference.certificateAvailable, 'warm-chip course-available') : ''}</div>
    <div class="course-progress"><div class="progress-caption"><span>${d.progress}</span><b>${progress(ref)}/${courseGoal(ref)}</b></div>${meter(progress(ref), Math.max(1,courseGoal(ref)))}</div>${issuedDate ? `<p class="muted small certificate-emitted-on">${escapeHTML(format(d.certificates.emittedOn, {date:issuedDate}))}</p>` : ''}
    ${issued ? press(d.certificates.download, specialization(ref)?'view-trail-certificate':'certificate','secondary compact',ref) : specialization(ref) && eligibleCertificate(ref) ? press(d.journey.generateCertificate,'generate-trail-certificate','secondary compact',ref) : link(d.reference.certificateAction, practiceUrl(ref), 'secondary compact', 'compass')}
  </article>`;
}

function certificatesPage() {
  const d = dict(), page = d.certificates;
  if (!certificateCatalog) {
    if (!certificateCatalogLoading && !certificateCatalogError) {
      certificateCatalogLoading = true;
      journey.getCatalog().then(catalog => { certificateCatalog = catalog; }).catch(() => { certificateCatalogError = true; }).finally(() => {
        certificateCatalogLoading = false;
        if (currentRoute() === '/certificates') renderShell();
      });
    }
    return certificateCatalogError ? `<section class="card"><p role="alert">${d.journey.catalogError}</p>${press(d.journey.retry,'retry-certificate-catalog','primary')}</section>` : `<p role="status">${d.journey.loading}</p>`;
  }
  const earned = earnedCourses();
  const available = listedCourses().filter(i => !earned.includes(i));
  return `
    <section class="card certificate-hero enter"><div>${chip(`${icon('spark')} ${page.center}`, 'warm-chip')}
      <h1>${page.headline}</h1><p>${page.intro}</p></div><div class="completion">${ring(earned.length, listedCourses().length)}</div>
    </section>
    <section class="certificate-section certificate-issued enter delay-one">
      ${sectionHeading(page.issued, page.issuedHint, earned.length, 'trophy')}
      ${earned.length ? `<div class="course-grid">${earned.map((i) => courseCard(i, true)).join('')}</div>` : `
      <div class="empty-state"><span class="square">${icon('download')}</span><div><h3>${page.empty}</h3><p>${page.emptyHint}</p></div></div>`}
    </section>
    <section class="certificate-section enter delay-two">
      ${sectionHeading(page.available, page.availableHint, available.length, 'compass')}
      <div class="course-grid">${available.map((i) => courseCard(i, false, true)).join('')}</div>
    </section>`;
}

function sectionHeading(title, hint, count, symbol) {
  return `<div class="section-heading"><div class="group-title"><span class="square">${icon(symbol)}</span><div><h2 class="section-title">${title}</h2><p>${hint}</p></div></div>${chip(count)}</div>`;
}

function medalsPage() {
  const page = dict().medalsPage;
  return `<div class="medals-heading">${pageHead(page.title, `${earnedMedals()} de ${TOTAL_INSIGNIAS} conseguidas`, 'medal')}</div>
    <div class="medal-groups">${INSIGNIAS.map(([title, description, simbolo, items], group) => `
      <section class="card medal-group medal-group-${group} enter delay-${group === 0 ? 'one' : 'two'}">
        <div class="group-title"><span class="square">${icon(simbolo)}</span><div><h2>${title}</h2><p>${description}</p></div></div>
        <ul class="medal-grid">${items.map(([img, label, , gana], i) => {
          const won = gana();
          return `<li><button type="button" class="medal-item ${won ? 'medal-earned' : ''}" data-action="medal" data-value="${group}:${i}" aria-label="${escapeHTML(label)}"><span class="medal-token medal-img"><img src="/insignias/${img}.png" alt="" loading="lazy"></span><span>${escapeHTML(label)}</span></button></li>`;
        }).join('')}</ul>
      </section>`).join('')}</div>`;
}

function missionData() {
  const today = dayInfo();
  return [Math.min(today.practice, 1), Math.min(today.messages, 1), Number(streak() > 0), Math.min(today.practice, 2), Math.min(today.messages, 5), Number(today.practice >= 2) + Number(today.messages >= 5)];
}

function longMissionData() {
  const entries=Object.values(state.dayLog);
  const values=[state.progress.ai??0, entries.reduce((n,day)=>n+day.messages,0), streak(), entries.filter(day=>day.practice>0).length];
  return journeyGoals.flatMap((group,i)=>group.map((goal,j)=>({group:i, goal, xp:journeyXP[i][j], value:Math.min(values[i],goal)})));
}

function missionCards() {
  const d = dict();
  const page = d.missions;
  const progress = missionData();
  const today = dayInfo();
  const completed = progress.map((value, i) => value >= missionGoals[i]);
  const daily = completed.slice(0, 3).filter(Boolean).length;
  const elite = completed.slice(3).filter(Boolean).length;
  const cards = page.tasks.map(([title, desc], i) => {
    const claimed = today.claimed.includes(i);
    const ready = completed[i];
    return `<article class="mission-card">
      <span class="square ${ready ? 'mission-ready' : ''}">${icon(['check', 'chat', 'fire', 'target', 'chat', 'sparkles'][i])}</span>
      <div class="mission-info"><h3>${title}</h3><p>${desc}</p></div>
      <div class="mission-ratio">${chip(page.cadence, ready ? 'earned-chip' : '')}<b>${progress[i]}/${missionGoals[i]}</b></div>
      <div class="mission-meter">${meter(progress[i], missionGoals[i], title)}</div>
      <div class="mission-foot"><span>${claimed ? page.claimed : ready ? page.ready : page.striving}</span>
        ${claimed ? chip(d.complete, 'earned-chip') : ready ? press(`+${missionXP[i]} XP`, 'claim', 'primary compact', i) : `<button type="button" class="button mission-locked" disabled>${d.locked}</button>`}
      </div></article>`;
  });
  const [journeyTitle, journeyHint, journeyCadence, journeyTasks] = page.journeys;
  const longMissions=longMissionData();
  const journeyComplete=longMissions.filter(({value,goal})=>value>=goal).length;
  const longCards=longMissions.map(({group,goal,value,xp},index)=>{
    const title=format(journeyTasks[group][0],{count:goal}), ready=value>=goal, claimed=state.lifetimeClaimed.includes(index);
    return `<article class="mission-card"><span class="square ${ready?'mission-ready':''}">${icon(['calendar','chat','fire','calendar'][group])}</span><div class="mission-info"><h3>${title}</h3><p>${journeyTasks[group][1]}</p></div><div class="mission-ratio">${chip(journeyCadence,ready?'earned-chip':'')}<b>${value}/${goal}</b></div><div class="mission-meter">${meter(value,goal,title)}</div><div class="mission-foot"><span>${claimed?page.claimed:ready?page.ready:page.striving}</span>${claimed?chip(page.claimed,'earned-chip'):ready?press(`+${xp} XP`,'claim-journey','primary compact',index):`<button type="button" class="button mission-locked" disabled>${d.locked}</button>`}</div></article>`;
  });
  return `<div class="dialog-body">
    <div class="mission-summary"><div>${chip(format(page.daily, { count: daily }), 'warm-chip')}${chip(`${icon('spark')} XP`, 'earned-chip')}</div>${meter(daily, 3)}</div>
    <div class="mission-stack">${cards.slice(0, 3).join('')}</div>
    <section class="elite"><div class="section-heading"><div><h3>${page.elite}</h3><p>${page.eliteHint}</p></div>${chip(`${elite}/3`, 'elite-count')}</div>
      <div class="mission-stack">${cards.slice(3).join('')}</div></section>
    <section class="elite elite-journeys"><div class="section-heading"><div><h3>${journeyTitle}</h3><p>${journeyHint}</p></div>${chip(`${journeyComplete}/15`,'elite-count')}</div><div class="mission-stack">${longCards.join('')}</div></section>
  </div>`;
}

function chatBody() {
  const page = dict().chat;
  return `<div class="dialog-body chat-body">
      <div class="messages" role="log" aria-label="${page.title}"><article class="message"><b>Nia</b><p>${page.hello}</p></article>
      ${state.chat.map((reply) => `<article class="message ${reply.type === 'user' ? 'message-user' : ''}"><b>${reply.type === 'user' ? page.you : 'Nia'}</b><p>${reply.type === 'user' ? escapeHTML(reply.text) : page.replies[reply.index]}</p></article>`).join('')}</div>
      <form id="chat-form" class="form-row"><input id="message" name="message" required maxlength="500" aria-label="${page.placeholder}" placeholder="${page.placeholder}" autocomplete="off"><button class="button primary">${page.send}</button></form>
    </div>`;
}

function updateDialog() {
  if (!activeOverlay) return;
  const d = dict();
  const { type, value } = activeOverlay;
  const scrollTop = dialog.querySelector('.dialog-body')?.scrollTop ?? 0;
  let title = '';
  let description = '';
  let content = '';

  if (type === 'more') {
    title = mobileCopy()[3]; content = moreBody();
  } else if (type === 'missions') {
    title = d.missions.title;
    description = d.missions.intro;
    content = missionCards();
  } else if (type === 'product') {
    const [product, label, intro] = storeProducts()[value];
    title = product;
    description = label;
    const activated = state.purchases.includes(value);
    content = `<div class="dialog-body product-detail"><span class="product-lifetime">${d.store.lifetimeAccess}</span><div class="product-art shade-${value} cover-${value}" aria-hidden="true"><i class="product-blob"></i><i class="product-blob"></i><span class="product-icon">${icon(productIcons[value])}</span></div>
      <p>${intro}</p><p class="muted">${d.store.notice}</p><div class="product-cta"><strong>${productPriceLabel(value)}</strong>
      ${activated ? chip(d.store.activated, 'earned-chip') : press(d.store.buy, 'purchase', 'primary', value)}</div></div>`;
  } else if (type === 'chat') {
    title = d.chat.title;
    description = d.chat.intro;
    content = chatBody();
  } else if (type === 'medal') {
    const [group, i] = value;
    const [img, label, como, gana] = INSIGNIAS[group][3][i];
    const won = gana();
    title = label;
    description = INSIGNIAS[group][0];
    content = `<div class="dialog-body medal-detail"><span class="medal-token medal-img ${won ? 'medal-earned' : ''}"><img src="/insignias/${img}.png" alt=""></span><p>${won ? `<b>${d.medalsPage.earned}</b>` : 'Cómo ganarla:'} ${escapeHTML(como)}</p></div>`;
  } else if (type === 'certificate') {
    title = d.certificates.download;
    const ref = typeof value==='object' && value!==null ? value.ref : value;
    const issuedDate = certificateDate(ref);
    content = `<div class="dialog-body printable"><div class="diploma"><span class="intro-icon">${icon('award')}</span><p class="eyebrow">Ingenia · Golden Life</p>
      <h2>${d.certificates.demo}</h2><p>${d.certificates.statement}</p><strong>${typeof value==='object' && value!==null ? courseTitle(ref,value.name) : courseTitle(ref)}</strong><p class="diploma-name">${name()}</p>${issuedDate ? `<p class="small diploma-completion-date" style="justify-self:end;text-align:right">${d.certificates.completionDate} ${escapeHTML(issuedDate)}</p>` : ''}</div>${press(d.certificates.print, 'print', 'primary')}</div>`;
  }

  dialog.className = `overlay overlay-${type}`;
  const storageWarning=document.getElementById('storage-warning');
  dialog.innerHTML = `<header class="dialog-header"><div><h2 id="dialog-title"${type === 'missions' ? ' tabindex="-1"' : ''}>${title}</h2>${description ? `<p>${description}</p>` : ''}</div><button type="button" class="icon-button close-button" data-action="close" aria-label="${d.close}">${icon('close')}</button></header>${storageWarning.hidden?'':`<p class="dialog-storage-warning" role="alert">${escapeHTML(storageWarning.textContent)}</p>`}${content}`;
  stagger(dialog.querySelectorAll('.more-grid > *'), 30);
  dialog.querySelector('.dialog-body').scrollTop = scrollTop;
  if (type === 'chat') {
    const messages = dialog.querySelector('.messages');
    messages.scrollTop = messages.scrollHeight;
  }
  renderLanguageWarning();
}

async function openOverlay(type, value = null, trigger = null) {
  if(dialog.classList.contains('motion-closing')) return;
  if(dialog.open && activeOverlay?.type!==type) {
    const original = restoreFocus;
    await closeOverlay();
    return openOverlay(type,value,original);
  }
  restoreFocus = trigger ?? (document.activeElement===document.body ? null : document.activeElement);
  activeOverlay = { type, value };
  updateDialog();
  const buttonOrTitle = type === 'missions' && !trigger ? '#dialog-title' : type === 'more' ? '.more-body button,.more-body a' : '.close-button';
  const initialFocus = dialog.querySelector(type === 'chat' ? '#message' : buttonOrTitle);
  initialFocus.autofocus = true;
  if (!dialog.open) {
    if (type === 'chat' && desktopChat.matches) dialog.show();
    else dialog.showModal();
  }
  renderLanguageWarning();
  document.body.classList.toggle('dialog-open',dialog.matches(':modal'));
  initialFocus.focus();
}

desktopChat.addEventListener('change', () => {
  if (!dialog.open || activeOverlay?.type !== 'chat') return;
  dialog.close();
  if (desktopChat.matches) dialog.show();
  else dialog.showModal();
  document.body.classList.toggle('dialog-open',dialog.matches(':modal'));
});

async function viewTrailCertificate(slug, href, name) {
  if(!isPublicTrailSlug(slug) || !generatedTrail(slug))return;
  await setRoute(href);
  if(currentRoute()==='/certificates') await openOverlay('certificate',{ref:slug,name});
}

function syncRoute() {
  const authenticated = hasAuth();
  const authRedirect = currentRoute() === '/login' ? '/auth' : currentRoute() === '/auth' && authenticated ? '/' : AUTH_GATE && !authenticated && !['/auth','/ajuda-acesso'].includes(currentRoute()) ? '/auth' : null;
  if (authRedirect) {
    const target = new URL(authRedirect, location.origin);
    if (query().has('lang')) target.searchParams.set('lang', state.lang);
    history.replaceState(null, '', target);
  }
  if (![...routes, '/practice', '/assistentes', '/freelancer', '/freelancer/1', '/meus-desafios', '/auth', '/ajuda-acesso', '/404'].includes(currentRoute())) {
    const target = new URL('/404', location.origin);
    if (query().has('lang')) target.searchParams.set('lang', initialLanguageFallback ? query().get('lang') : state.lang);
    history.replaceState(null, '', target);
  }
  renderShell();
  updateScrolled();
  if (!state.signedOut && !['/auth','/ajuda-acesso','/404'].includes(currentRoute()) && query().get('missions') === '1') openOverlay('missions');
  renderLanguageWarning();
}

async function setRoute(href) {
  if (dialog.classList.contains('motion-closing')) return;
  if (dialog.open) await closeOverlay();
  const journeyModal=app.querySelector(':is(.journey-tutor,.journey-library,.era1-glossary-dialog,.journey-level-up)[open]');
  if(journeyModal) {
    if(journeyModal.classList.contains('motion-closing')) return;
    await animateDialogClose(journeyModal,journeyModal.matches('.era1-glossary-dialog')&&matchMedia('(max-width:650px)').matches?500:150);
  }
  const target = new URL(href, location.origin);
  if (currentRoute() !== target.pathname) activeTab = 0;
  if (initialLanguageFallback && query().has('lang')) target.searchParams.set('lang', query().get('lang'));
  mobileOpen = false;
  history.pushState(null, '', target);
  syncRoute();
  window.scrollTo(0, 0);
  if (!dialog.open) document.getElementById('main')?.focus({ preventScroll: true });
}

function announce(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show-toast');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show-toast');
    toast.textContent = '';
  }, 2800);
}

function renderLanguageWarning() {
  if (dialog.open && dialog.querySelector('.dialog-header')) {
    dialog.querySelector('.dialog-header').after(languageWarning);
  } else if (languageWarning.parentElement !== document.body) document.body.append(languageWarning);
  if (failedLanguage) showLanguageWarning(state.lang);
  else languageWarning.hidden = true;
}

async function switchLanguage(lang, sourceId = null, fromHistory = false) {
  if (!Object.hasOwn(languageLoaders, lang)) return;
  const request = ++languageRequest;
  try {
    await loadLanguage(lang);
  } catch {
    if (request !== languageRequest) return;
    failedLanguage = { lang, sourceId };
    if (fromHistory && !initialLanguageFallback) {
      const url = new URL(location.href);
      url.searchParams.set('lang', state.lang);
      history.replaceState(null, '', url);
      syncRoute();
    } else if (fromHistory) syncRoute();
    for (const select of document.querySelectorAll('#language, #language-mobile')) select.value = state.lang;
    renderLanguageWarning();
    if (sourceId) document.getElementById(sourceId)?.focus({ preventScroll: true });
    return;
  }
  if (request !== languageRequest) return;
  failedLanguage = null;
  initialLanguageFallback = false;
  persistedLanguage = lang;
  state.lang = lang;
  const url = new URL(location.href);
  url.searchParams.set('lang', state.lang);
  history.replaceState(null, '', url);
  save();
  if (fromHistory) syncRoute();
  else {
    renderShell();
    if (activeOverlay?.type === 'more') updateDialog();
    else if (activeOverlay?.type === 'chat' && dialog.open) {
      const draft = dialog.querySelector('#message').value;
      updateDialog();
      dialog.querySelector('#message').value = draft;
    }
    renderLanguageWarning();
  }
  document.getElementById(sourceId)?.focus();
}

function refreshOverlay() {
  renderShell();
  updateDialog();
  dialog.querySelector('.close-button').focus();
}

document.addEventListener('click', event=>{
  if(event.target.closest('dialog.motion-closing')) {
    event.preventDefault();event.stopImmediatePropagation();
  }
},true);
document.addEventListener('submit', event=>{
  if(event.target.closest('dialog.motion-closing')) {event.preventDefault();event.stopImmediatePropagation();}
},true);
document.addEventListener('click', async (event) => {
  const anchor = event.target.closest('a[data-route]');
  if (anchor && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    if (anchor.classList.contains('resource-link')) sound.playBlocked();
    else if (anchor.pathname !== location.pathname || anchor.classList.contains('journey-feature-continue')) sound.playOpen();
    setRoute(anchor.href);
    return;
  }
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, value } = button.dataset;
  const i = Number(value);
  const d = dict();

  if (action === 'generate-trail-certificate') {
    if (isPublicTrailSlug(value) && publishedCourse(value) && eligibleCertificate(value) && !generatedTrail(value) &&
        issueTrailCertificate(value,publishedCourse(value).i18n[state.lang].name)) {
      renderShell();
      openOverlay('certificate',value);
    }
    return;
  }
  if (action === 'view-trail-certificate') {
    if (isPublicTrailSlug(value) && generatedTrail(value)) openOverlay('certificate',value,button);
    return;
  }
  if (action === 'retry-certificate-catalog') { certificateCatalogError = false; renderShell(); return; }
  if (action === 'notification-later' || action === 'notification-enable') {
    if (action === 'notification-enable') await Notification.requestPermission().catch(() => {});
    state.notificationDismissed = true;
    save();
    document.querySelector('.notification-prompt')?.remove();
  } else if (action === 'retry-language') {
    if (failedLanguage) await switchLanguage(failedLanguage.lang, failedLanguage.sourceId);
  } else if (action === 'language-menu') {
    const options = document.getElementById('shell-language-options');
    const opening=options.hidden;
    button.setAttribute('aria-expanded',String(opening));
    if(opening) { options.hidden=false; options.inert=false; options.querySelector('[aria-current=true]')?.focus(); }
    else hideLanguageMenu();
  } else if (action === 'language-choice') {
    await hideLanguageMenu();
    await switchLanguage(value, 'language');
  } else if (action === 'more') {
    openOverlay('more',null,button);
  } else if (action === 'menu' || action === 'collapse') {
    if (action === 'menu') mobileOpen = !mobileOpen;
    else {
      collapsed = !collapsed;
      app.classList.toggle('is-collapsed', collapsed);
      button.setAttribute('aria-expanded', String(!collapsed));
      button.setAttribute('aria-label', collapsed ? d.expand : d.collapse);
      return;
    }
    renderShell();
    app.querySelector(`[data-action="${action}"]`).focus();
  } else if (action === 'theme') {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    save();
    const withinAccount = button.closest('.account-card');
    const point = button.getBoundingClientRect();
    renderShell();
    if(activeOverlay?.type === 'more') updateDialog();
    if (!reducedMotion()) {
      const wave=document.createElement('span');
      wave.className='theme-wave'; wave.setAttribute('aria-hidden','true');
      const x=point.left+point.width/2, y=point.top+point.height/2;
      const diameter=2*Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      Object.assign(wave.style,{left:x+'px',top:y+'px',width:diameter+'px',height:diameter+'px'});
      (dialog.matches(':modal') ? dialog : document.body).append(wave);
      wave.addEventListener('animationend',()=>wave.remove(),{once:true});
    }
    (activeOverlay?.type === 'more' ? dialog.querySelector('[data-action="theme"]') : app.querySelector(withinAccount ? '.account-card [data-action="theme"]' : '.topbar [data-action="theme"], .journey-header [data-action="theme"]'))?.focus();
  } else if (action === 'tab') {
    selectTab(i);
  } else if (action === 'pick-image') {
    document.getElementById(value).click();
  } else if (action === 'logout' || action === 'resume-session') {
    clearAuth();
    state.signedOut = false;
    save();
    setRoute(`/auth${location.search ? `?lang=${state.lang}` : ''}`);
  } else if (action === 'marquee') {
    marqueePaused = !marqueePaused;
    button.closest('.marquee').classList.toggle('marquee-paused', marqueePaused);
    button.setAttribute('aria-pressed', String(marqueePaused));
    button.innerHTML = icon(marqueePaused ? 'play' : 'pause');
  } else if (action === 'missions') {
    const url = new URL(location.href);
    url.searchParams.set('missions', '1');
    history.replaceState(null, '', url);
    openOverlay('missions', null, button);
  } else if (['product', 'chat', 'medal', 'certificate'].includes(action)) {
    if (action === 'chat') sound.playClick();
    if (action === 'product' && !state.purchases.includes(i) && button.closest('.resource-card, .nav-extras')) sound.playBlocked();
    openOverlay(action, action === 'medal' ? value.split(':').map(Number) : i, button);
  } else if (action === 'close') {
    closeOverlay();
  } else if (action === 'purchase' && !state.purchases.includes(i)) {
    state.purchases.push(i);
    save();
    refreshOverlay();
    announce(d.store.activated);
  } else if (action === 'claim') {
    const day = dayInfo();
    if (!day.claimed.includes(i) && missionData()[i] >= missionGoals[i]) {
      day.claimed.push(i);
      state.xp += missionXP[i];
      save();
      refreshOverlay();
      announce(format(d.missions.gained, { count: missionXP[i] }));
    }
  } else if (action === 'claim-journey') {
    const task=longMissionData()[i];
    if(task&&task.value>=task.goal&&!state.lifetimeClaimed.includes(i)) {
      state.lifetimeClaimed.push(i);
      state.xp+=task.xp;
      save();
      refreshOverlay();
      announce(format(d.missions.gained,{count:task.xp}));
    }
  } else if (action === 'share') {
    try {
      await navigator.clipboard.writeText(new URL('/profile', location.origin).href);
      announce(d.profile.copied);
    } catch {
      announce(d.profile.copyFailed);
    }
  } else if (action === 'print') {
    window.print();
  }
});

function selectTab(index) {
  activeTab = index;
  document.querySelector('.profile-tabs')?.style.setProperty('--active-tab',index);
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    const selected = Number(tab.dataset.value) === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  const panel = document.getElementById('profile-content');
  panel.setAttribute('aria-labelledby', `tab-${index}`);
  panel.innerHTML = [profileOverview, achievements, account][index]();
  document.getElementById(`tab-${index}`).focus();
}

function hideLanguageMenu() {
  const options=document.getElementById('shell-language-options');
  const trigger=document.getElementById('language');
  if(!options || options.hidden) return;
  trigger.setAttribute('aria-expanded','false');
  if(options.contains(document.activeElement)) trigger.focus({preventScroll:true});
  // V2: Radix closes the select in the same frame, with no exit animation.
  options.inert=true;
  options.hidden=true;
}
document.addEventListener('pointerdown',event=>{
  const options=document.getElementById('shell-language-options');
  if(options && !options.hidden && !event.target.closest('.language-select')) {
    // Dismiss immediately, without the outside pointer moving focus off the trigger.
    event.preventDefault();
    hideLanguageMenu();
  }
});
document.addEventListener('keydown', (event) => {
  if(event.key==='Escape' && document.getElementById('language')?.getAttribute('aria-expanded')==='true') {
    hideLanguageMenu(); document.getElementById('language').focus(); return;
  }
  if (event.key === 'Escape' && dialog.open && activeOverlay?.type === 'chat' && !dialog.matches(':modal')) {
    event.preventDefault(); closeOverlay(); return;
  }
  if (event.key === 'Escape' && mobileOpen && !dialog.open) {
    mobileOpen = false;
    renderShell();
    app.querySelector('.mobile-toggle').focus();
  }
  if (event.target.getAttribute('role') !== 'tab' || !event.target.closest('.profile-tabs')) return;
  const index = { ArrowLeft: (activeTab + 2) % 3, ArrowRight: (activeTab + 1) % 3, Home: 0, End: 2 }[event.key];
  if (index === undefined) return;
  event.preventDefault();
  selectTab(index);
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog && dialog.matches(':modal')) {
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) closeOverlay();
  }
});
// Keep the native dialog in the top layer until the exit ends: the rest of
// the page stays inert, while controls inside the closing panel cannot fire twice.
const dialogExits = new WeakMap();
function animateDialogClose(panel, delay = 150) {
  if (!panel?.open) return Promise.resolve();
  if (dialogExits.has(panel)) return dialogExits.get(panel);
  const task = new Promise(resolve=>{
    const savedTabIndex=panel.getAttribute('tabindex');
    panel.classList.add('motion-closing');
    panel.setAttribute('tabindex','-1');
    panel.focus({preventScroll:true});
    const children=[...panel.children].filter(child=>!child.inert);
    children.forEach(child=>child.inert=true);
    let timer;
    const finish=()=>{
      if(!panel.isConnected) { cleanup();return; }
      if(panel.open) panel.close();
      else cleanup();
    };
    const onEnd=event=>{
      if(event.target===panel && !event.pseudoElement && panel.classList.contains('motion-closing')) finish();
    };
    const cleanup=()=>{
      panel.removeEventListener('animationend',onEnd);
      clearTimeout(timer);
      children.forEach(child=>child.inert=false);
      panel.classList.remove('motion-closing');
      if(savedTabIndex===null) panel.removeAttribute('tabindex'); else panel.setAttribute('tabindex',savedTabIndex);
      dialogExits.delete(panel);
      resolve();
    };
    panel.addEventListener('close',cleanup,{once:true});
    panel.addEventListener('animationend',onEnd);
    timer=setTimeout(finish,reducedMotion()?0:delay+80);
  });
  dialogExits.set(panel,task);
  return task;
}
function closeOverlay() {
  // V2: the EDI panel disappears in the first frame. Native modal focus
  // trapping remains active on mobile; desktop permits background interaction.
  if(activeOverlay?.type==='chat') {
    if(!dialog.open) return Promise.resolve();
    return new Promise(resolve=>{
      dialog.addEventListener('close',resolve,{once:true});
      dialog.close();
    });
  }
  const delay = activeOverlay?.type === 'more' ? 500 : activeOverlay?.type === 'product' ? 450 : 150;
  return animateDialogClose(dialog,delay);
}
dialog.addEventListener('cancel', event => { event.preventDefault(); closeOverlay(); });
dialog.addEventListener('close', () => {
  dialog.classList.remove('motion-closing');
  if (dialog.open) return;
  if (activeOverlay?.type === 'missions' && query().get('missions') === '1') {
    const url = new URL(location.href);
    url.searchParams.delete('missions');
    history.replaceState(null, '', url);
  }
  const visible = el=>el?.isConnected && el.getClientRects().length;
  const trigger = visible(restoreFocus) ? restoreFocus : [...document.querySelectorAll(`[data-action="${activeOverlay?.type}"],.mobile-bottom [data-action="more"]`)].find(visible);
  document.body.classList.remove('dialog-open');
  activeOverlay = null;
  renderLanguageWarning();
  if (trigger) trigger.focus();
});

document.addEventListener('change', async (event) => {
  const { id, files, value } = event.target;
  if (id === 'sound-enabled') {
    sound.setEnabled(event.target.checked);
    return;
  }
  if (['avatarImage', 'coverImage'].includes(id)) {
    const file = files[0];
    if (!file) return;
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) {
        throw new Error('Unsupported profile image');
      }
      const image = await createImageBitmap(file);
      const size = id === 'avatarImage' ? 256 : 1200;
      const scale = Math.min(size / Math.max(image.width, image.height), 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      state[id] = canvas.toDataURL('image/webp', .82);
      const saved = save();
      renderShell();
      app.querySelector(`[data-value="${id}"]`)?.focus();
      if(saved) announce(dict().profile.imageSaved);
    } catch {
      event.target.value = '';
      announce(dict().profile.imageError);
    }
    return;
  }
  if (!['language','language-mobile'].includes(id)) return;
  await switchLanguage(value, id);
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  const d = dict();
  if (!['profile-form', 'chat-form'].includes(form.id)) return;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === 'profile-form') {
    const displayName = data.get('name').trim();
    if (!displayName) {
      form.elements.name.value = '';
      form.reportValidity();
      return;
    }
    state.name = displayName;
    const saved = save();
    renderShell();
    document.getElementById('display-name').focus();
    if(saved) announce(d.profile.nameSaved);
  } else {
    const message = data.get('message').trim();
    if (!message) return;
    const day = dayInfo();
    state.chat.push({ type: 'user', text: message }, { type: 'edi', index: day.messages % d.chat.replies.length });
    state.chat = state.chat.slice(-40);
    day.messages++;
    day.activity = true;
    save();
    updateDialog();
    dialog.querySelector('#message').focus();
  }
});

window.addEventListener('popstate', async () => {
  if (dialog.open) await closeOverlay();
  const journeyModal=app.querySelector(':is(.journey-tutor,.journey-library,.era1-glossary-dialog,.journey-level-up)[open]');
  if(journeyModal) await animateDialogClose(journeyModal,journeyModal.matches('.era1-glossary-dialog')&&matchMedia('(max-width:650px)').matches?500:150);
  const lang = query().get('lang')?.toLowerCase();
  activeTab = 0;
  mobileOpen = false;
  if (Object.hasOwn(languageLoaders, lang)) {
    await switchLanguage(lang, null, true);
    return;
  }
  ++languageRequest;
  syncRoute();
});
syncRoute();
