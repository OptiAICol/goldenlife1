// Local demonstration only. This is not a server-side authentication boundary.
// Keep disabled until the orchestrator enables route protection.
export const AUTH_GATE = false;
const AUTH_KEY = 'golden-life-auth';

export function hasAuth() {
  try {
    const session = JSON.parse(localStorage.getItem(AUTH_KEY));
    return session?.version === 1 && session?.authenticated === true;
  } catch {
    return false;
  }
}

export function clearAuth() {
  try { localStorage.removeItem(AUTH_KEY); } catch { /* Storage may be unavailable. */ }
}

function saveAuth() {
  try {
    // The demo session contains neither an email address nor a password.
    localStorage.setItem(AUTH_KEY, JSON.stringify({ version: 1, authenticated: true }));
    return true;
  } catch {
    return false;
  }
}

const locales = {
  'pt-br': ['🇧🇷', 'Português', 'PT'],
  en: ['🇺🇸', 'English', 'EN'],
  es: ['🇪🇸', 'Español', 'ES'],
};
const symbols = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.1 2.8M6.4 6.4C3.6 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4.5-1.1"/>',
  help: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.7 5.7 3.5 3.5m5.6 5.6 3.5 3.5m0-12.6-3.5 3.5m-5.6 5.6-3.5 3.5"/>',
};
const symbol = (name) => `<svg class="login-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;

export function createLogin({ app, dict, state, icon, escapeHTML, setRoute, switchLanguage, animateDialogClose, onSuccess }) {
  let mode = 'magic';
  let active = false;
  const d = () => dict().login;
  const e = escapeHTML;
  const get = (selector) => app.querySelector(selector);
  const loginRoute = path => setRoute(path + (location.search ? '?lang='+state.lang : ''));
  const home = () => setRoute(`/${location.search ? '?lang=' + state.lang : ''}`);

  function brand(mobile = false) {
    return `<div class="login-brand${mobile ? ' login-brand-mobile' : ''}" role="img" aria-label="Golden Life Academy"></div>`;
  }

  function languageMenu() {
    const [flag, name, short] = locales[state.lang];
    return `<div class="login-language-wrap">
      <button id="login-language" class="login-language" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="login-language-list" aria-label="${e(dict().language)}: ${e(name)}">
        ${icon('globe')}<span class="login-language-flag">${flag}</span><span class="login-language-name">${name}</span><span class="login-language-short">${short}</span>${icon('chevron')}
      </button>
      <div id="login-language-list" class="login-language-list" role="listbox" aria-label="${e(dict().language)}" hidden>
        ${Object.entries(locales).map(([lang, [flag, name]]) => `<button type="button" role="option" aria-selected="${state.lang === lang}" data-login-lang="${lang}"><span class="login-language-mark" aria-hidden="true">${state.lang===lang?icon('check'):''}</span><span>${flag}</span><span>${name}</span></button>`).join('')}
      </div>
    </div>`;
  }

  function hero() {
    const t = d();
    return `<aside class="login-hero">
      ${brand()}
      <div class="login-hero-content">
        <div class="login-hero-heading">
          <span class="login-eyebrow">${icon('sparkles')}${e(t.eyebrow)}</span>
          <h2>${e(t.hero)}</h2><p>${e(t.description)}</p>
        </div>
        <ul>${[t.benefit1, t.benefit2, t.benefit3].map(text => `<li><span class="login-check">${icon('check')}</span><span>${e(text)}</span></li>`).join('')}</ul>
      </div>
      <div class="login-hero-stripe"></div>
    </aside>`;
  }

  function emailField(password = false) {
    const t = d();
    return `<div class="login-field">
      <label for="login-email">${symbol('mail')}${e(password ? t.email : t.purchaseEmail)}</label>
      <input id="login-email" type="email" placeholder="${e(t.emailPlaceholder)}" autocomplete="${password?'username':'off'}" ${password?'required':''}>
      ${password?'':'<p id="login-email-error" class="login-inline-error" role="alert" hidden></p>'}
    </div>`;
  }

  function form() {
    const t = d();
    const password = mode === 'password';
    return `<section class="login-card">
      <form id="login-form" class="login-form">
        ${password ? '' : `<p class="login-magic-description">${e(t.magicDescription)}</p>`}
        ${emailField(password)}
        ${password ? `<div class="login-field">
          <div class="login-password-label"><label for="login-password">${symbol('lock')}${e(t.password)}</label><button class="login-forgot" type="button">${e(t.forgot)}</button></div>
          <div class="login-password-wrap"><input id="login-password" type="password" placeholder="${e(t.passwordPlaceholder)}" autocomplete="current-password" required><button class="login-eye" type="button" aria-label="${e(t.showPassword)}">${symbol('eye')}</button></div>
        </div>
        <label class="login-remember"><input type="checkbox" checked><span>${e(t.remember)}</span></label>` : ''}
        <button type="submit" class="login-primary">${e(password ? t.submit : t.magicSubmit)}</button>
        <p class="login-status" role="status" hidden></p>
      </form>
      ${password ? '' : `<div class="login-divider"><span></span>${e(t.or)}<span></span></div><button type="button" class="login-secondary login-mode">${e(t.passwordMode)}</button>`}
    </section>
    ${password ? `<button type="button" class="login-secondary login-mode login-mode-outside">${e(t.magicMode)}</button>` : `<button type="button" class="login-help">${symbol('help')}${e(t.help)}</button>`}`;
  }

  function resetDialog() {
    const t = d();
    return `<dialog class="login-reset" aria-labelledby="login-reset-title">
      <div class="login-reset-icon">${symbol('lock')}</div>
      <h2 id="login-reset-title">${e(t.resetTitle)}</h2><p>${e(t.resetDescription)}</p>
      <form class="login-reset-form">
        <div class="login-field"><label for="login-reset-email">${e(t.resetEmail)}</label><input id="login-reset-email" type="email" placeholder="${e(t.emailPlaceholder)}" autocomplete="off" required autofocus></div>
        <div class="login-reset-actions"><button type="button" class="login-cancel">${e(t.cancel)}</button>
        <button type="submit" class="login-primary">${e(t.send)}</button></div>
        <p class="login-status" role="status" hidden></p>
      </form>
      <button class="login-reset-close" type="button">${icon('close')}<span class="sr-only">Close</span></button>
    </dialog>`;
  }

  function invalidDialog(){
    const t=d();
    return `<dialog class="login-reset login-invalid" aria-labelledby="login-invalid-title"><h2 id="login-invalid-title">${e(t.invalidTitle)}</h2><ol>${[t.invalidStep1,t.invalidStep2,t.invalidStep3].map((step,i)=>`<li><span>${i+1}</span><p>${e(step)}${i===2?' <span class="login-contact">contact@golden-life.example</span>':''}</p></li>`).join('')}</ol><button class="login-primary login-invalid-help" type="button">${e(t.invalidHelp)}</button><button type="button" class="login-invalid-forgot login-cancel">${e(t.forgot)}</button><button class="login-secondary login-invalid-ok" type="button">OK</button><button class="login-invalid-close login-reset-close" type="button">${icon('close')}<span class="sr-only">Close</span></button></dialog>`;
  }
  function setMode(next, focus = true) {
    mode = next;
    render();
    if (focus) get('.login-mode')?.focus({ preventScroll: true });
  }

  function bindLanguage() {
    const trigger = get('#login-language');
    const list = get('#login-language-list');
    const options = [...list.querySelectorAll('[role="option"]')];
    const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    function open(value,{focus=true}={}) {
      list.classList.remove('login-lang-opening');
      trigger.setAttribute('aria-expanded', String(value));
      if(value){
        list.hidden=false;list.inert=false;
        if(!reduced())list.classList.add('login-lang-opening');
        if(focus)(options.find(option=>option.getAttribute('aria-selected')==='true')??options[0]).focus();
      }else{
        if(focus)trigger.focus({preventScroll:true});
        list.inert=true;
        list.hidden=true;
      }
    }
    trigger.addEventListener('click', () => open(trigger.getAttribute('aria-expanded')!=='true'));
    trigger.addEventListener('keydown', event => {
      if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); open(true); }
    });
    list.addEventListener('keydown', event => {
      const index = options.indexOf(document.activeElement);
      if (event.key === 'Escape') { event.preventDefault(); open(false); }
      if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        options[(index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length].focus();
      }
    });
    list.addEventListener('focusout', event => {
      if (!list.contains(event.relatedTarget) && event.relatedTarget !== trigger && trigger.getAttribute('aria-expanded')==='true') open(false,{focus:false});
    });
    for (const option of options) option.addEventListener('click', () => {
      open(false);
      switchLanguage(option.dataset.loginLang,'login-language');
    });
  }

  function showStatus(form, message) {
    const status = form.querySelector('.login-status');
    status.textContent = message;
    status.hidden = false;
  }

  function busy(form, action) {
    const button = form.querySelector('[type="submit"]');
    if (button.disabled) return;
    const label = button.textContent;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = `<span class="login-spinner" aria-hidden="true"></span>${e(d().loading)}`;
    setTimeout(() => {
      if (!form.isConnected) return;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = label;
      action();
    }, 350);
  }

  // Destino após o login real (modo senha): só caminhos internos do painel (mesma origem,
  // /admin ou /admin/..., nunca o alias /admin/login), mais o #/rota que o navegador trouxe
  // pelo 302 /admin → /auth?next=… (o servidor não vê o fragmento).
  function adminDestination() {
    let path = '/admin';
    const raw = new URLSearchParams(location.search).get('next');
    if (raw && raw.length <= 2048) {
      try {
        const target = new URL(raw, location.origin);
        if (target.origin === location.origin && /^\/admin(?:\/|$)/.test(target.pathname) && !/^\/admin\/login(?:\/|$)/.test(target.pathname)) path = target.pathname + target.search;
      } catch { /* next inválido: usa /admin */ }
    }
    return /^#\/[^\s]*$/.test(location.hash) && location.hash.length <= 512 ? path + location.hash : path;
  }

  // Login real do painel: POST /api/admin/login (sessão em cookie HttpOnly no servidor).
  async function passwordLogin(form) {
    const button = form.querySelector('[type="submit"]');
    if (button.disabled) return;
    const status = form.querySelector('.login-status');
    status.hidden = true;
    const label = button.textContent;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = `<span class="login-spinner" aria-hidden="true"></span>${e(d().loading)}`;
    const restore = () => { button.disabled = false; button.removeAttribute('aria-busy'); button.textContent = label; };
    const password = get('#login-password');
    let response;
    try {
      response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ email: get('#login-email').value.trim(), password: password.value }),
      });
    } catch {
      if (!form.isConnected) return;
      restore();
      showStatus(form, d().networkError);
      return;
    }
    if (!form.isConnected) return;
    if (response.status === 204 || response.ok) { location.replace(adminDestination()); return; }
    restore();
    if (response.status === 401) { password.value = ''; get('.login-invalid').showModal(); return; }
    showStatus(form, response.status === 429 ? d().rateLimited : d().loginUnavailable);
  }

  function bindForm() {
    const loginForm = get('#login-form');
    loginForm.addEventListener('submit', event => {
      event.preventDefault();
      const inline=get('.login-inline-error');
      if(mode==='magic'&&!get('#login-email').value.trim()){
        inline.textContent=d().magicEmpty;inline.hidden=false;get('#login-email').setAttribute('aria-invalid','true');get('#login-email').setAttribute('aria-describedby','login-email-error');return;
      }
      if (!loginForm.reportValidity()) return;
      if (mode === 'password') { passwordLogin(loginForm); return; }
      // Link mágico: continua demonstrativo (nenhum e-mail é enviado).
      busy(loginForm, () => showStatus(loginForm, d().demoNotice));
    });
    get('.login-mode').addEventListener('click', () => setMode(mode === 'magic' ? 'password' : 'magic'));
    get('.login-help')?.addEventListener('click', () => {
      loginRoute('/ajuda-acesso');
    });
    get('#login-email').addEventListener('input',()=>{const inline=get('.login-inline-error');if(inline){inline.hidden=true;get('#login-email').removeAttribute('aria-invalid');get('#login-email').removeAttribute('aria-describedby');}});
    const eye = get('.login-eye');
    if (!eye) return;
    const password = get('#login-password');
    eye.addEventListener('click', () => {
      const show = password.type === 'password';
      password.type = show ? 'text' : 'password';
      eye.innerHTML = symbol(show ? 'eye-off' : 'eye');
      eye.setAttribute('aria-label', show ? d().hidePassword : d().showPassword);
    });
    const dialog = get('.login-reset');
    const reset = get('.login-reset-form');
    const invalid=get('.login-invalid');
    get('.login-invalid-close').addEventListener('click',()=>animateDialogClose(invalid));
    get('.login-invalid-ok').addEventListener('click',()=>animateDialogClose(invalid));
    get('.login-invalid-help').addEventListener('click',async()=>{await animateDialogClose(invalid);if(invalid.isConnected)loginRoute('/ajuda-acesso');});
    get('.login-invalid-forgot').addEventListener('click',async()=>{await animateDialogClose(invalid);if(invalid.isConnected)get('.login-forgot')?.click();});
    invalid.addEventListener('click',event=>{if(event.target===invalid)animateDialogClose(invalid);});
    get('.login-forgot').addEventListener('click', () => {
      reset.reset();
      reset.querySelector('.login-status').hidden = true;
      get('#login-reset-email').value = get('#login-email').value;
      dialog.showModal();
    });
    get('.login-reset-close').addEventListener('click', () => animateDialogClose(dialog));
    get('.login-cancel').addEventListener('click', () => animateDialogClose(dialog));
    dialog.addEventListener('click', event => { if (event.target === dialog) animateDialogClose(dialog); });
    for(const panel of [dialog,invalid])panel.addEventListener('cancel',event=>{event.preventDefault();animateDialogClose(panel);});
    dialog.addEventListener('close', () => get('.login-forgot')?.focus());
    reset.addEventListener('submit', event => {
      event.preventDefault();
      if (reset.reportValidity()) busy(reset, () => showStatus(reset, d().demoNotice));
    });
  }

  function renderHelp() {
    const t = d();
    app.innerHTML = `<main id="main" tabindex="-1" class="login-support">
      <header><span class="login-support-brand academy-logo" role="img" aria-label="Golden Life Academy"></span><h1>${e(t.helpTitle)}</h1><button class="login-support-back" type="button" aria-label="${e(t.backToLogin)}">${icon('left')}<span>${e(t.backToLogin)}</span></button></header>
      <div class="login-support-message"><span class="login-support-avatar"><img src="/assets/pack-edi.webp" alt="EDI"></span><section><p>${e(t.helpGreeting)}</p><p>${e(t.helpQuestion)}</p><p class="login-support-notice" role="status" hidden>${e(t.helpUnavailable)}</p></section></div>
      <footer><button type="button">${e(t.helpYes)}</button><button type="button">${e(t.helpNo)}</button></footer>
    </main>`;
    get('.login-support-back').addEventListener('click', () => {mode='magic';loginRoute('/auth');});
    for (const button of app.querySelectorAll('.login-support footer button')) button.addEventListener('click', () => {
      get('.login-support-notice').hidden = false;
    });
  }

  function render() {
    active = true;
    const t = d();
    app.className = 'login-layout';
    app.dataset.page = 'login';
    document.title = 'Golden Life Academy — Curso de Inteligência Artificial Online | ChatGPT, Claude e IA na Prática';
    if (location.pathname.replace(/\/$/,'') === '/ajuda-acesso') {mode='magic';renderHelp();return;}
    app.innerHTML = `<div class="login-page-layout">
      ${languageMenu()}${hero()}
      <main id="main" tabindex="-1" class="login-main"><div class="login-main-inner">
        ${brand(true)}
        <button class="login-back" type="button">${icon('left')}${e(t.back)}</button>
        <div class="login-heading"><h1>${e(t.title)}</h1><p>${e(t.subtitle)}</p></div>
        ${form()}
      </div></main>
      ${mode === 'password' ? resetDialog()+invalidDialog() : ''}
    </div>`;
    get('.login-back').addEventListener('click', home);
    bindLanguage();
    bindForm();
  }

  function leave() {
    if (!active) return;
    active = false;
    mode = 'magic';
    get('.login-reset[open]')?.close();
  }
  return { render, leave };
}
