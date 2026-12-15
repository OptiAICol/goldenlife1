const providers = ['ChatGPT','Grok','EDI','Gemini','Claude','NanoBanana','VEO'];
const files = ['chatgpt.webp','grok.webp','edi.webp','gemini.webp','claude.webp','nanobanana.webp','veo.webp'];
const messageLimit = 4000;
const colors = ['#e7f3ed','#f5f5f6','var(--warm-wash)','#eef7ff','var(--warm-wash)','var(--warm-wash)','#f4f4f5'];
const models = [
  ['GPT-4o mini','GPT-4.1 mini','GPT-5.4 mini','GPT-4.1','GPT-5.5'], ['Grok 4.3'], [], ['Gemini 2.5 Flash Lite','Gemini 2.5 Flash','Gemini 2.5 Pro'], ['Claude Haiku 5.5','Claude Sonnet 5.5'], ['Nano Banana','Nano Banana 2','Nano Banana Pro'], [],
];
const mediaBase = 'https://pub-4ba7c79474e14e48a4ad97a8829b453a.r2.dev/demo/videos/desafio/'; // vídeos en Cloudflare R2 (bucket goldenlife)
const pdfUrl = '/assets/challenge-prompts-en.pdf';
const academyLogo = '<span class="academy-logo" role="img" aria-label="Golden Life Academy"></span>';
const brand = '<b class="pack-brand">'+academyLogo+'<span>AI Pack</span></b>';
const packImage = (n, css='') => `<img class="${css}${n===2?' pack-edi-avatar':''}" src="/assets/pack-${files[n]}" style="--ai-color:${colors[n]}" alt="">`;
const coin = '<img class="pack-coin" src="/assets/pack-edis.webp" alt="">';
const shapes = {
  bookText:'<path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v16M5 8l4 1M5 12l4 1M15 9l4-1M15 13l4-1"/>',
  bookClosed:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 3v18m3-14h5"/>' ,
  panelOpen:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m4-12 4 4-4 4"/>',
  bank:'<path d="m3 9 9-5 9 5H3Zm2 3h14M6 12v6m4-6v6m4-6v6m4-6v6M3 21h18"/>',
  scales:'<path d="M12 3v17M5 21h14M4 7h16M7 7 3 15h8L7 7Zm10 0-4 8h8l-4-8Z"/>',
  people:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M17 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 2 4v3"/>',
  heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  building:'<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/>',
  cart:'<path d="M3 3h2l2 13h12l2-9H6M9 21h.01M18 21h.01"/>',
  alertTriangle:'<path d="M10.3 4 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0Z M12 9v4m0 4h.01"/>',
  external:'<path d="M14 3h7v7m0-7-10 10M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  trophy:'<path d="M8 21h8M12 17v4M7 3h10v8a5 5 0 0 1-10 0zM7 5H4a2 2 0 0 0-2 2v2a4 4 0 0 0 4 4h1m10-8h3a2 2 0 0 1 2 2v2a4 4 0 0 1-4 4h-1"/>',
  sidebar:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-12-4 4 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', send:'<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/>', clip:'<path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L14 3a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>', more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>', home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>', book:'<path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v16"/>', folder:'<path d="M3 7h7l2 3h9l-3 10H3zM3 7V4h7l3 3h8"/>', file:'<path d="M6 2h8l5 5v15H6zM14 2v6h5M9 12h7M9 16h7"/>', checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-5"/>', chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
};

export function createPremium({app,dict,state,save,icon,escapeHTML,setRoute}) {
  const copy=()=>dict().premium;
  const glyph=(k)=>shapes[k]?`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shapes[k]}</svg>`:icon(k);
  const route=(path)=>path+(new URL(location.href).searchParams.has('lang')?(path.includes('?')?'&':'?')+'lang='+state.lang:'');
  const href=(url,label,cls='',inner=label)=>`<a data-route class="${cls}" href="${route(url)}" aria-label="${escapeHTML(label)}">${inner}</a>`;
  const btn=(label,action,inner=label,cls='',value='')=>`<button type="button" class="${cls}" data-premium="${action}" data-value="${escapeHTML(value)}" aria-label="${escapeHTML(label)}">${inner}</button>`;
  const themeButton=(extra='')=>`<button type="button" class="icon-button theme-button premium-theme ${extra}" data-action="theme" title="${escapeHTML(dict().theme)}" aria-label="${escapeHTML(dict().theme)}" aria-pressed="${state.theme==='dark'}">${icon(state.theme==='dark'?'moon':'sun')}</button>`;
  const syncThemeControls=()=>app.querySelectorAll('.premium-theme').forEach(button=>{
    button.setAttribute('aria-pressed',String(state.theme==='dark'));
    button.innerHTML=icon(state.theme==='dark'?'moon':'sun');
  });
  const current=()=>location.pathname.replace(/\/$/,'');
  const stash=()=>state.aiPack??={chats:{},models:{},balance:466};
  let ai=0, chatId=null, sidebar=true, mobileChats=false, library=false, menu='', promptCategory=0, search='', chosenPrompt=null, draft='', attachments=[];
  function clearAttachments(){attachments.forEach(a=>{if(a.preview)URL.revokeObjectURL(a.preview);});attachments=[];}
  const hasDraft=()=>Boolean(draft.trim()||attachments.length);
  const pendingChats=new Set(), streamingChats=new Map();
  const typing=()=>pendingChats.has(chatId);
  let challengeTab=1, freelancePanel=false, tutorialStep=0, lessonStep=0, lessonAnswers={}, lessonWrong=null, lessonPillVisible=false, lessonScrollTimer=0;
  const videoLanguage=()=>state.lang==='es'?'es':'en';
  const freelanceProgress=()=>Math.min(14,Math.max(0,Number(state.progress.freelance)||0));
  const freelancePath=(segments=13)=>'M80 0 '+Array.from({length:Math.min(13,segments)},(_,i)=>`C${i%2?240:80} ${i*160+80},${i%2?80:240} ${i*160+80},${i%2?80:240} ${i*160+160}`).join(' ');
  const chats=()=>stash().chats[ai]??=[];
  const conversation=()=>chats().find(c=>c.id===chatId);
  const model=()=>models[ai].includes(stash().models[ai])?stash().models[ai]:models[ai][0];
  const promptRows=()=>copy().pack.prompts??[];
  const promptResults=()=>promptRows().filter(([cat,title,description],index)=>{
    const query=search.trim().toLocaleLowerCase();
    const keywords=Object.entries(copy().pack.searchKeywords??{}).filter(([,indices])=>indices.includes(index)).map(([word])=>word);
    return (!promptCategory||cat===promptCategory)&&[title,description,...keywords].some(t=>t.toLocaleLowerCase().includes(query));
  });
  let limitNotice='', modalOpener=null, inertElements=[];
  const focusable='button:not(:disabled), a[href], input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
  const visible=el=>el.getClientRects().length>0&&!el.closest('[inert]')&&!el.disabled;
  function activeControl(){
    const el=document.activeElement;
    if(!app.contains(el))return null;
    return {id:el.id,tag:el.tagName,action:el.dataset.premium,value:el.dataset.value,cls:el.className,start:el.selectionStart,end:el.selectionEnd};
  }
  function restoreControl(control, root=app){
    if(!control)return false;
    const choices=[...root.querySelectorAll(focusable)].filter(el=>visible(el)&&el.tagName===control.tag&&(control.id?el.id===control.id:control.action?el.dataset.premium===control.action&&el.dataset.value===control.value:el.className===control.cls));
    const target=choices.find(el=>el.className===control.cls)??choices[0];
    if(!target)return false;
    target.focus({preventScroll:true});
    if(typeof control.start==='number'&&typeof target.setSelectionRange==='function')target.setSelectionRange(control.start,control.end);
    return true;
  }
  function releaseModal(){inertElements.forEach(el=>el.inert=false);inertElements=[];}
  function markInert(el){if(el&&!el.inert){el.inert=true;inertElements.push(el);}}
  function clearPremiumOverlays(){
    releaseModal();modalOpener=null;mobileChats=false;freelancePanel=false;menu='';
  }
  function manageChatDrawer(previous){
    const drawer=app.querySelector('.pack-sidebar.mobile-open:not([inert])');
    if(!drawer||innerWidth>700||!mobileChats)return false;
    for(const el of [app.querySelector('.pack-main'),app.querySelector('.pack-library'),document.getElementById('mobile-shell'),document.getElementById('skip-link')])markInert(el);
    if(!restoreControl(previous,drawer))drawer.querySelector('.pack-new')?.focus({preventScroll:true});
    return true;
  }
  function manageModal(previous){
    const dialog=app.querySelector('.tutorial-bg:not([inert]) .freelance-tutorial-dialog, .freelance-progress-dialog');
    if(!dialog){if(modalOpener){restoreControl(modalOpener);modalOpener=null;}else restoreControl(previous);return;}
    if(!modalOpener)modalOpener=previous;
    for(const el of [document.getElementById('mobile-shell'),document.getElementById('skip-link')])markInert(el);
    for(let el=dialog;el&&el!==app;el=el.parentElement){
      for(const sibling of el.parentElement.children){if(sibling!==el)markInert(sibling);}
    }
    if(!restoreControl(previous,dialog))(dialog.querySelector(focusable)??dialog).focus({preventScroll:true});
  }
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
  function hideLessonPill(){
    const row=app.querySelector('.freelance-lesson-head>div'), pill=app.querySelector('.freelance-scroll-tools'), focused=document.activeElement;
    const moveFocus=pill?.contains(focused);
    lessonPillVisible=false;app.classList.remove('lesson-scrolled');
    if(row)row.inert=false;
    if(pill)pill.inert=true;
    if(moveFocus)row?.querySelector(focused.matches('.premium-theme')?'.premium-theme':'a')?.focus({preventScroll:true});
  }
  function advanceLesson(){
    clearTimeout(lessonScrollTimer);
    renderLesson();
    const next=document.getElementById('freelance-reading-'+lessonStep);
    // At 360px the header was already hidden by step 2; compensate its absent movement on step 3.
    const revealOffset=lessonStep===2&&lessonPillVisible&&innerWidth<380?48:100;
    next?.focus({preventScroll:true});
    if(!next)return;
    if(!reduced()&&!next.matches('.freelance-finish'))next.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:700,easing:'ease'});
    // Match the reference: measure the revealed block after 150ms, 100px from the top.
    lessonScrollTimer=setTimeout(()=>{
      if(!next.isConnected||current()!=='/freelancer/1')return;
      window.scrollTo({top:Math.max(0,scrollY+next.getBoundingClientRect().top-revealOffset),behavior:scrollMotion()});
    },reduced()?0:150);
  }
  function animateAnswers(step){
    if(reduced())return;
    for(const el of app.querySelectorAll('#freelance-reading-'+step+' .freelance-answers button'))if(!el.matches('.correct,.wrong'))el.animate([{opacity:1},{opacity:.4}],{duration:150,easing:'cubic-bezier(.4,0,.2,1)'});
  }
  function announceLesson(message){
    const status=app.querySelector('#freelance-announcement');
    if(status){status.textContent='';setTimeout(()=>{if(status.isConnected)status.textContent=message;},30);}
  }
  const videoTimers=new WeakMap();
  function stopVideoTimer(video){clearTimeout(videoTimers.get(video));videoTimers.delete(video);}
  function videoError(video){
    stopVideoTimer(video);if(!video.isConnected)return;
    const wasFocused=document.activeElement===video;
    video.pause();video.hidden=true;
    const fallback=video.parentElement.querySelector('.challenge-video-error');fallback.hidden=false;
    if(wasFocused)fallback.querySelector('button').focus({preventScroll:true});
  }
  function watchVideo(video){
    if(!video.hidden&&!videoTimers.has(video))videoTimers.set(video,setTimeout(()=>{videoTimers.delete(video);if(video.isConnected&&video.readyState<3)videoError(video);},12000));
  }
  for(const type of ['loadstart','stalled','waiting','error','loadedmetadata','canplay','playing','abort','emptied'])document.addEventListener(type,e=>{
    const video=e.target;
    if(!(video instanceof HTMLVideoElement)||!video.matches('.challenge-media video'))return;
    if(type==='error')videoError(video);
    else if(['loadstart','stalled','waiting'].includes(type))watchVideo(video);
    else stopVideoTimer(video);
  },true);

  function promptList() {
    const d=copy().pack;
    const rows=promptResults();
    if(!rows.length)return `<p class="pack-no-results" role="status">${d.noResults}</p>`;
    return rows.map(([cat,title,description])=>{
      const idx=promptRows().findIndex(p=>p[1]===title),expanded=chosenPrompt===idx;
      return `<article class="pack-prompt-card ${expanded?'expanded':''}"><button type="button" class="pack-prompt-choice" data-premium="prompt" data-value="${idx}" aria-expanded="${expanded}"><span>${d.categories[cat].toUpperCase()}</span><b>${escapeHTML(title)}</b><p>${escapeHTML(description)}</p></button>${expanded?`<div class="pack-prompt-actions">${btn(d.use,'use-prompt',glyph('send')+d.use,'pack-use',idx)}${btn(d.copyPrompt,'copy-prompt',glyph('copy')+d.copyPrompt,'pack-copy-prompt',idx)}</div>`:''}</article>`;
    }).join('');
  }
  function attachmentsPreview(){
    return attachments.length?`<div class="pack-attachments">${attachments.map(a=>`<small class="pack-attachment">${a.preview?`<img src="${escapeHTML(a.preview)}" alt="">`:`<span class="pack-pdf-icon">${glyph('file')}</span>`}<span class="pack-attachment-name" title="${escapeHTML(a.name)}">${escapeHTML(a.name)}</span>${btn(dict().close,'remove-file',glyph('close'),'pack-flat',a.id)}</small>`).join('')}</div>`:'';
  }
  function packToast(title,suffix){
    document.querySelector('.pack-toast')?.remove();
    const toast=document.createElement('div');toast.className='pack-toast';toast.setAttribute('role','status');
    const text=document.createElement('span');text.textContent=`Prompt "${title}" ${suffix}`;toast.append(text);document.body.append(toast);
    setTimeout(()=>{toast.classList.add('leaving');setTimeout(()=>toast.remove(),150);},5000);
  }
  function setVeoTooltip(show,provider=null){
    const trigger=app.querySelector('.pack-veo'),tip=app.querySelector('.pack-veo-tooltip'),nav=app.querySelector('.pack-nav');
    if(!trigger||!tip||!nav)return;
    if(!show){if(!tip.hidden&&!reduced()){tip.getAnimations().forEach(a=>a.cancel());tip.animate([{opacity:1,transform:'translateX(-50%)'},{opacity:0,transform:'translateX(-50%) scale(.95)'}],{duration:150,easing:'ease',fill:'forwards'}).finished.then(()=>tip.hidden=true).catch(()=>{});}else tip.hidden=true;return;}
    tip.getAnimations().forEach(a=>a.cancel());tip.hidden=false;tip.textContent=provider?providers[Number(provider.dataset.value)]:copy().pack.veoSoon;
    if(!reduced())tip.animate([{opacity:0,transform:'translate(-50%,-8px) scale(.95)'},{opacity:1,transform:'translateX(-50%)'}],{duration:150,easing:'ease'});
    if(show){
      const anchor=provider??trigger;
      const r=anchor.getBoundingClientRect(),n=nav.getBoundingClientRect();
      tip.style.left=Math.max(70,Math.min(n.width-70,r.left-n.left+r.width/2))+'px';
    }
  }
  document.addEventListener('pointerover',e=>{const t=e.target.closest('.pack-veo, .pack-providers button:not(:disabled)');if(t&&!t.contains(e.relatedTarget))setVeoTooltip(true,t.matches('button')?t:null);});
  document.addEventListener('pointerout',e=>{if(e.target.closest('.pack-veo, .pack-providers button:not(:disabled)')&&!e.target.closest('.pack-veo, .pack-providers button:not(:disabled)').contains(e.relatedTarget))setVeoTooltip(false);});
  document.addEventListener('focusin',e=>{const t=e.target.closest('.pack-veo, .pack-providers button:not(:disabled)');if(t)setVeoTooltip(true,t.matches('button')?t:null);});
  document.addEventListener('focusout',e=>{if(e.target.closest('.pack-veo, .pack-providers button:not(:disabled)'))setVeoTooltip(false);});
  function balanceMenu(){
    const d=copy().pack, b=d.balanceLabels;
    return `<div class="pack-balance-menu"><div class="pack-balance-summary"><small>${b[0]}</small>${coin}<strong>${stash().balance} <small>Edis</small></strong><p>${stash().balance} ${b[1]}</p><small>${b[2]}</small></div><div class="pack-balance-today">${coin} ${b[3]} <b>${stash().balance}/466</b><i></i></div><section><b><span class="pack-cart">${glyph('cart')}</span> ${b[4]}</b><div>${[1000,2000,3000].map((v,i)=>`<button type="button" disabled class="${i===1?'popular':''}">${i===1?`<span>${b[5]}</span>`:''}${coin}<strong>${state.lang==='es'?v:v.toLocaleString(state.lang==='en'?'en-US':'pt-BR')}</strong><small>Edis</small><b>US$${[1.99,2.99,3.99][i]}</b></button>`).join('')}</div></section></div>`;
  }
  function libraryPanel() {

    const d=copy().pack;
    return `<aside class="pack-library" ${library?'':'inert aria-hidden="true"'} aria-label="${d.library}"><header><span class="pack-pro-icon">${glyph('spark')}</span><b>${d.library}</b>${btn(dict().close,'library',glyph('close'),'pack-flat')}</header><div class="pack-filters"><label>${glyph('search')}<input id="pack-search" placeholder="${d.search}" value="${escapeHTML(search)}"></label><div>${Array.from({length:Math.ceil(d.categories.length/2)},(_,row)=>`<div class="pack-category-row">${d.categories.slice(row*2,row*2+2).map((c,j)=>{const i=row*2+j;return btn(c,'category',glyph(['bookText','bank','scales','people','heart','building','bookText'][i])+c+' <small>'+(i?promptRows().filter(p=>p[0]===i).length:promptRows().length)+'</small>','pack-category '+(promptCategory===i?'active':''),i);}).join('')}</div>`).join('')}</div></div><div class="pack-prompt-list">${promptList()}</div></aside>`;
  }
  function sidebarContent(){
    const d=copy().pack;
    return `<aside class="pack-sidebar ${mobileChats?'mobile-open':''} ${sidebar?'':'minimized'}" ${mobileChats&&innerWidth<=700?`role="dialog" aria-modal="true" aria-label="${escapeHTML(d.chats)}"`:''}><header>${brand}<div><span class="pack-avatar-small">${packImage(ai)}</span>${btn(d.minimize,'sidebar',glyph('sidebar'),'pack-flat pack-sidebar-desktop')}</div>${btn(dict().close,'mobile',glyph('close'),'pack-flat pack-drawer-close')}${btn(d.newChat,'new',glyph('plus')+d.newChat,'pack-new')}</header><div class="pack-chats"><div class="pack-chat-count"><span>${d.chats}</span><small>${chats().length}/6</small></div>${limitNotice==='sidebar'?`<p class="pack-limit" role="status">${d.limit}</p>`:''}${chats().length?chats().map(c=>`<div class="pack-saved ${chatId===c.id?'selected':''}">${btn(c.title,'chat',escapeHTML(c.title),'',c.id)}${btn(d.delete,'delete',glyph('close'),'',c.id)}</div>`).join(''):`<p class="pack-empty">${d.empty}</p>`}</div><footer>${btn(d.library,'library','<span class="pack-pro-icon">'+glyph('spark')+'</span><b>Prompt Library</b><small>PRO</small>','pack-library-button'+(library?' active':''))}</footer></aside>`;
  }
  function renderPack(){
    const previous=activeControl();releaseModal();
    const oldLibrary=app.querySelector('.pack-library');
    const oldWidth=oldLibrary?.getBoundingClientRect().width??0;
    const oldDrawer=app.querySelector('.pack-sidebar.mobile-open:not([inert])');
    const drawerWasOpen=!!oldDrawer;
    const oldScrim=app.querySelector('.pack-sidebar-scrim');
    const oldMenu=app.querySelector('.pack-model-menu,.pack-balance-menu')?.classList[0];
    const d=copy().pack;
    const listScroll=app.querySelector('.pack-prompt-list')?.scrollTop??0;
    const providerScroll=app.querySelector('.pack-providers')?.scrollLeft??0;
    app.className='pack-layout'+(sidebar?'':' pack-collapsed')+(library?' pack-library-open':'');
    app.dataset.page='assistentes';
    const messages=conversation()?.messages??[];
    app.innerHTML=`${mobileChats?`<button type="button" class="pack-sidebar-scrim" data-premium="mobile" tabindex="-1" aria-label="${escapeHTML(dict().close)}"></button>`:''}${sidebarContent()}<main id="main" class="pack-main" tabindex="-1">${!sidebar?btn(dict().expand,'sidebar',glyph('panelOpen'),'pack-expand'):''}<div class="pack-top"><div class="pack-nav">${href('/',dict().back,'pack-back',glyph('left'))}${brand}<div class="pack-providers">${providers.map((n,i)=>{const control=`<button type="button" aria-label="${n}" data-premium="ai" data-value="${i}" class="${ai===i?'active':''}" aria-pressed="${ai===i}" ${i===6?'disabled':''}><span style="--ai-color:${colors[i]}">${packImage(i)}</span></button>`;return i===6?`<span class="pack-veo" role="group" tabindex="0" aria-label="${d.veoSoon}" aria-describedby="pack-veo-tooltip">${control}</span>`:control;}).join('')}</div>${btn(d.balance,'balance',coin+'<b>'+stash().balance+'</b>'+glyph('chevron'),'pack-balance'+(menu==='balance'?' active':''))}${themeButton('pack-theme-desktop')}${menu==='balance'?balanceMenu():''}<span class="pack-veo-tooltip" id="pack-veo-tooltip" role="tooltip" hidden>${d.veoSoon}</span></div></div><div class="pack-mobile-row">${btn(d.open,'mobile',glyph('menu'),'pack-flat')}${themeButton('pack-theme-mobile')}</div><section aria-live="polite" class="pack-message-scroll"><div class="pack-messages"><article class="pack-message">${packImage(ai)}<div><p>${d.greetings[ai]}</p>${btn(d.copy,'copy',glyph('copy')+d.copy,'pack-copy','greeting')}</div></article>${messages.map((m,i)=>`<article class="pack-message ${m.role==='user'?'user':''}">${m.role==='user'?'':packImage(ai)}<div><p>${escapeHTML(m.text)}</p>${m.role==='user'?'':btn(d.copy,'copy',glyph('copy')+d.copy,'pack-copy',i)}</div></article>`).join('')}${streamingChats.has(chatId)?`<article class="pack-message">${packImage(ai)}<div><p><span class="pack-stream-text">${escapeHTML(streamingChats.get(chatId))}</span><span class="pack-stream-cursor" aria-hidden="true">▍</span></p></div></article>`:typing()?`<article class="pack-message">${packImage(ai)}<div><p class="pack-typing" aria-label="${d.typing}"><i></i><i></i><i></i></p></div></article>`:''}</div></section><footer class="pack-composer"><form id="pack-form"><div class="pack-composer-model">${models[ai].length?btn(d.model,'models',glyph('chip')+'<span>'+model()+'</span>'+glyph('chevron'),'pack-model'):''}${menu==='models'?`<div class="pack-model-menu">${models[ai].map(m=>btn(m,'model',`<b>${m}</b><small>${escapeHTML(d.modelNotes?.[m]??'')}</small>${['GPT-4.1','GPT-5.5','Gemini 2.5 Pro','Claude Sonnet 5.5'].includes(m)?`<em>${glyph('alertTriangle')} ${d.advanced}</em>`:''}`,m===model()?'active':'',m)).join('')}</div>`:''}</div><div class="pack-input-area">${attachmentsPreview()}<div class="pack-input-row"><input type="file" hidden id="pack-file" accept="image/*,application/pdf" multiple><button type="button" data-premium="attach" class="pack-attach" title="${d.attach}" aria-label="${d.attach}">${glyph('clip')}</button><div class="pack-input"><textarea name="message" rows="1" maxlength="${messageLimit}" ${draft.length>=messageLimit?'aria-describedby="pack-character-count"':''} placeholder="${ai===5?d.image:d.message}" aria-label="${d.message}">${escapeHTML(draft)}</textarea></div><button type="submit" class="pack-send ${typing()?'sending':''}" aria-label="${d.send}" ${!hasDraft()||typing()?'disabled':''}>${glyph('send')}</button></div><p class="pack-character-count pack-char-count" id="pack-character-count" role="status" aria-live="polite" ${draft.length>=messageLimit?'':'hidden'}>${draft.length>=messageLimit?`${draft.length}/${messageLimit} · ${d.messageLimitReached}`:''}</p></div>${limitNotice==='composer'?`<p class="pack-limit" role="status">${d.limit}</p>`:''} </form></footer></main>${libraryPanel()}`;
    const newLibrary=app.querySelector('.pack-library');
    if(!reduced()&&innerWidth>700&&oldLibrary&&Math.abs(oldWidth-(library?420:0))>1){
      newLibrary.animate([{width:oldWidth+'px'},{width:(library?420:0)+'px'}],{duration:300,easing:'cubic-bezier(0,0,.2,1)'});
    }
    if(!reduced()&&mobileChats&&!drawerWasOpen){
      app.querySelector('.pack-sidebar').animate([{transform:'translateX(-100%)'},{transform:'translateX(0)'}],{duration:500,easing:'cubic-bezier(.4,0,.2,1)'});
      app.querySelector('.pack-sidebar-scrim')?.animate([{opacity:0},{opacity:1}],{duration:150,easing:'ease'});
    }else if(!reduced()&&!mobileChats&&oldDrawer&&innerWidth<=700){
      oldDrawer.inert=true;oldDrawer.setAttribute('aria-hidden','true');app.append(oldDrawer);if(oldScrim){oldScrim.inert=true;app.append(oldScrim);oldScrim.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease',fill:'forwards'});}
      oldDrawer.animate([{transform:'translateX(0)'},{transform:'translateX(-100%)'}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)'}).finished.then(()=>{oldDrawer.remove();oldScrim?.remove();});
    }
    const newMenu=app.querySelector('.pack-model-menu,.pack-balance-menu');
    if(newMenu&&oldMenu!==newMenu.classList[0])newMenu.classList.add('pack-menu-enter');
    const list=app.querySelector('.pack-prompt-list');if(list)list.scrollTop=listScroll;
    const field=app.querySelector('#pack-form textarea');if(field){field.style.height='46px';field.style.height=Math.min(120,field.scrollHeight)+'px';}
    app.style.setProperty('--pack-composer-height',app.querySelector('.pack-composer').offsetHeight+'px');
    const modelMenu=app.querySelector('.pack-model-menu');if(modelMenu&&modelMenu.scrollHeight>modelMenu.clientHeight)modelMenu.classList.add('has-overflow');
    const providerBar=app.querySelector('.pack-providers');providerBar.scrollLeft=providerScroll;
    const activeProvider=providerBar.querySelector('.active');if(activeProvider){const bounds=providerBar.getBoundingClientRect(),active=activeProvider.getBoundingClientRect();if(active.right>bounds.right)providerBar.scrollLeft+=active.right-bounds.right;if(active.left<bounds.left)providerBar.scrollLeft-=bounds.left-active.left;}
    if(messages.length||typing()) app.querySelector('.pack-message-scroll').scrollTop=app.querySelector('.pack-message-scroll').scrollHeight;
    if(manageChatDrawer(previous))return;
    if(previous&&!restoreControl(previous)){
      if(previous.action==='model')app.querySelector('[data-premium="models"]')?.focus({preventScroll:true});
      else if(previous.action==='library'){
        const candidates=library?[app.querySelector('#pack-search')]:[app.querySelector('.pack-library-button'),app.querySelector('.pack-mobile-row button'),app.querySelector('.pack-expand')];
        candidates.find(el=>el&&visible(el))?.focus({preventScroll:true});
      }
      else if(previous.action==='delete')app.querySelector('[data-premium="new"]')?.focus({preventScroll:true});
      else if(previous.action==='sidebar')app.querySelector(sidebar?'.pack-sidebar-desktop':'.pack-expand')?.focus({preventScroll:true});
      else if(previous.action==='chat'||previous.action==='new')field?.focus({preventScroll:true});
      else if(previous.action==='remove-file'||previous.action==='attach'||previous.tag==='BUTTON'&&String(previous.cls).startsWith('pack-send'))field?.focus({preventScroll:true});
    }
  }




  function freelanceCards(){
    const d=copy().freelancer;
    return `<aside class="freelance-aside"><section class="freelance-certificate"><div class="freelance-trophy">${glyph('trophy')}<span>✨</span></div><small>${d.certificate}</small><h2>${d.inProgress}</h2><p>${d.title}</p><div class="freelance-meter"><i style="width:${Math.round(freelanceProgress()/14*100)}%"></i></div><b>${freelanceProgress()} ${state.lang==='en'?'of':'de'} 14 ${d.completed} (${Math.round(freelanceProgress()/14*100)}%)</b></section><section class="freelance-medals"><div><header><span>${glyph('medal')}</span><div><h3>${d.medalCase}</h3><p>0 ${state.lang==='en'?'of':'de'} 18 ${d.won}</p></div></header><div class="freelance-medal-grid">${Array.from({length:18},(_,i)=>`<span tabindex="0" aria-label="${escapeHTML(dict().medalsPage.names.flat()[i]??d.medalCase)}" data-tooltip="${escapeHTML(dict().medalsPage.names.flat()[i]??d.medalCase)}">${glyph('lock')}</span>`).join('')}</div></div></section></aside>`;
  }
  function renderFreelancer(){
    const previous=activeControl();releaseModal();
    const oldTutorial=app.querySelector('.tutorial-bg');
    const oldIndex=Number(oldTutorial?.dataset.step);
    const oldMeter=app.querySelector('.freelance-meter i')?.style.width;

    const d=copy().freelancer;
    app.className='freelance-layout';app.dataset.page='freelancer';
    app.innerHTML=`<main id="main" tabindex="-1" class="freelance-main"><header class="freelance-header">${href('/',dict().back,'pack-flat',glyph('left'))}<div><h1>${d.title}</h1><p>${freelanceProgress()}/14 ${d.modules}</p></div><div class="premium-header-actions">${academyLogo}${themeButton()}${btn(d.more,'freelance-panel',glyph('more'),'freelance-mobile-more')}</div></header><div class="freelance-grid">${freelanceCards()}<div class="freelance-track"><section class="freelance-tutorial"><div><small>${d.first}</small><h3>${d.intro}</h3><p>${d.description}</p></div>${btn(d.tutorial,'tutorial',d.tutorial,'premium-orange')}</section><section class="freelance-module-bar"><div>${d.titles.map((t,i)=>`<div>${i===0?href('/freelancer/1',t,'freelance-mini active',glyph(freelanceProgress()?'check':'play')):`<button type="button" disabled class="freelance-mini" aria-label="${escapeHTML(t)}">${glyph('lock')}</button>`}<small>${i+1}</small></div>`).join('')}</div></section><section class="freelance-map"><svg viewBox="0 0 320 2240" preserveAspectRatio="none" aria-hidden="true"><path d="${freelancePath()}" fill="none" stroke="var(--line)" stroke-width="6"/>${freelanceProgress()?`<path d="${freelancePath(freelanceProgress())}" fill="none" stroke="var(--bronze)" stroke-width="6"/><path class="freelance-led" d="${freelancePath(freelanceProgress())}" fill="none" stroke="var(--gold)" stroke-width="5" stroke-dasharray="10 20"/>`:''}</svg>${d.titles.map((t,i)=>`<div class="freelance-node ${i===0?'active':''}" style="--node:${i}">${i===0?href('/freelancer/1',t,'freelance-circle',freelanceProgress()?glyph('check'):'1'):`<button type="button" class="freelance-circle" disabled aria-label="${escapeHTML(t)}">${glyph('lock')}</button>`}<div class="freelance-label"><small>${d.module} ${i+1}</small><b>${t}</b></div></div>`).join('')}</section></div></div></main>${freelancePanel?`<div class="premium-modal-bg freelance-progress-bg" data-premium="freelance-panel"><div class="premium-modal freelance-progress-dialog" role="dialog" aria-modal="true" tabindex="-1" aria-label="${d.title}">${btn(dict().close,'freelance-panel',glyph('close'),'modal-close pack-flat')}${freelanceCards()}</div></div>`:''}${menu==='tutorial'?tutorialModal():''}`;
    const newTutorial=app.querySelector('.tutorial-bg');
    if(!reduced()){
      if(newTutorial&&!oldTutorial)newTutorial.classList.add('entering');
      if(newTutorial&&oldTutorial&&oldIndex!==tutorialStep){
        const body=newTutorial.querySelector('.freelance-tutorial-body'),dialog=newTutorial.querySelector('.freelance-tutorial-dialog'),oldBody=oldTutorial.querySelector('.freelance-tutorial-body'),dir=tutorialStep>oldIndex?1:-1;
        const rect=body.getBoundingClientRect(),parentRect=dialog.getBoundingClientRect(),dragOffset=Number(oldBody.dataset.dragOffset)||0;
        oldBody.inert=true;oldBody.setAttribute('aria-hidden','true');Object.assign(oldBody.style,{position:'absolute',top:(rect.top-parentRect.top)+'px',left:'0',width:'100%',height:rect.height+'px',background:'var(--surface)',pointerEvents:'none'});dialog.append(oldBody);
        oldBody.animate([{transform:'translate3d('+dragOffset+'px,0,0)'},{transform:'translate3d('+(-dir*100)+'%,0,0)'}],{duration:300,easing:'ease-out'}).finished.then(()=>oldBody.remove()).catch(()=>oldBody.remove());
        body.animate([{transform:'translate3d(calc('+dir*100+'% + '+dragOffset+'px),0,0)'},{transform:'translate3d(0,0,0)'}],{duration:300,easing:'ease-out'});
        const dots=newTutorial.querySelectorAll('footer button');
        for(const i of [oldIndex,tutorialStep])dots[i]?.animate([{width:i===oldIndex?'32px':'10px'},{width:i===oldIndex?'10px':'32px'}],{duration:150,easing:'cubic-bezier(.4,0,.2,1)'});
      }
      if(oldTutorial&&!newTutorial){oldTutorial.inert=true;oldTutorial.classList.add('leaving');app.append(oldTutorial);setTimeout(()=>oldTutorial.remove(),150);}
      const meter=app.querySelector('.freelance-meter i');if(meter&&oldMeter&&meter.style.width!==oldMeter)meter.animate([{width:oldMeter},{width:meter.style.width}],{duration:1000,easing:'cubic-bezier(.4,0,.2,1)'});
    }
    manageModal(previous);
  }
  function tutorialModal(){
    const d=copy().freelancer,{header,steps}=d.tutorialContent;
    const [label,title,...paragraphs]=steps[tutorialStep];
    const visibleParagraphs=tutorialStep===2?paragraphs.slice(0,-2):tutorialStep===3?paragraphs.slice(0,3):paragraphs;
    const details=tutorialStep===2
      ? `<div class="tutorial-callout warning"><b>${escapeHTML(paragraphs.at(-2))}</b><p>${escapeHTML(paragraphs.at(-1))}</p></div>`
      : tutorialStep===3
        ? `<div class="tutorial-callout"><b>${escapeHTML(paragraphs[3])}</b><p>${escapeHTML(paragraphs[4])}</p><ul>${paragraphs.slice(5,-2).map(t=>`<li>${glyph('checkcircle')} ${escapeHTML(t)}</li>`).join('')}</ul></div><div class="tutorial-callout success"><b>${escapeHTML(paragraphs.at(-2))}</b><p>${escapeHTML(paragraphs.at(-1))}</p></div>`
        : '';
    return `<div class="premium-modal-bg tutorial-bg" data-step="${tutorialStep}" data-premium="close-menu"><section class="freelance-tutorial-dialog" role="dialog" aria-modal="true" tabindex="-1" aria-label="${escapeHTML(header[1])}"><header><small>${header[0]}</small><h2>${header[1]}</h2><p>${header[2]}</p>${btn(dict().close,'close-menu',glyph('close'),'tutorial-close')}</header><div class="freelance-tutorial-body"><small>${label}</small><h2>${title}</h2><b class="tutorial-step-count">${tutorialStep+1} / 4</b>${visibleParagraphs.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}${details}<div class="tutorial-image ${tutorialStep===3?'step-last':''}"><img src="/assets/freelancer-tutorial-${state.lang==='es'?'es-':''}${tutorialStep+1}.webp" alt="${escapeHTML(title)}">${btn(dict().back,'tutorial-prev',glyph('left'),'tutorial-arrow previous')}${btn(d.next,'tutorial-next',glyph('right'),'tutorial-arrow next')}</div></div><footer>${steps.map(([_,title],i)=>btn(title,'tutorial-step','',i===tutorialStep?'active':'',i)).join('')}${tutorialStep===3?`<a class="premium-orange" href="https://www.freelancer.com/" target="_blank" rel="noopener noreferrer">${state.lang==='en'?'Open':'Abrir'} Freelancer.com ${glyph('external')}</a>`:''}</footer></section></div>`;
  }
  function renderLesson(){
    const previous=activeControl();
    const oldHeader=app.querySelector('.freelance-lesson-head');
    const announcement=app.querySelector('#freelance-announcement')??Object.assign(document.createElement('p'),{id:'freelance-announcement',className:'sr-only'});
    announcement.setAttribute('aria-live','polite');announcement.setAttribute('aria-atomic','true');
    const d=copy().freelancer;
    const lessons=d.lessonStages;
    const done=lessonStep>=lessons.length;
    app.className='freelance-lesson'+(lessonPillVisible?' lesson-scrolled':'');app.dataset.page='freelancer-lesson';
    app.innerHTML=`<header class="freelance-lesson-head"><div ${lessonPillVisible?'inert':''}>${href('/freelancer',dict().back,'pack-flat',glyph('left'))}<b>${d.titles[0].toUpperCase()}</b><div class="premium-header-actions">${academyLogo}${themeButton()}</div></div><aside class="freelance-scroll-tools" ${lessonPillVisible?'':'inert'}>${href('/freelancer',dict().back,'freelance-scroll-back',glyph('left')+dict().back+glyph('chevron'))}${academyLogo}${themeButton()}</aside></header><main id="main" tabindex="-1" class="freelance-lesson-main">${lessons.slice(0,lessonStep+1).map(([type,label,title,lines,answer],i)=>`<article class="freelance-reading ${type}${i<lessonStep||lessonWrong!==null&&i===lessonStep?' answered':''}" tabindex="-1" id="freelance-reading-${i}"><span>${type==='quiz'?'❓':'📚'} &nbsp; ${label}</span><h1>${escapeHTML(title)}</h1>${type==='learn'?lines.map(p=>`<p>${escapeHTML(p)}</p>`).join(''):`<div class="freelance-answers">${lines.map((option,n)=>`<button type="button" data-premium="lesson-answer" data-value="${n}" aria-pressed="${lessonAnswers[i]===n||i===lessonStep&&lessonWrong===n}" ${i<lessonStep?'disabled':''} class="${lessonAnswers[i]===n?'correct':i===lessonStep&&lessonWrong===n?'wrong':''}">${escapeHTML(option)}${lessonAnswers[i]===n?glyph('checkcircle'):''}</button>`).join('')}</div>${i<lessonStep?`<p class="freelance-answer-feedback">${d.lessonLabels[0]} ${answer}</p>`:lessonWrong!==null?`<p role="status">${d.lessonLabels[4]}</p>`:''}`}${i===lessonStep&&type==='learn'?btn(d.next,'lesson-next',d.next.toUpperCase(),'premium-orange'):''}</article>`).join('')}${done?`<article class="freelance-finish" tabindex="-1" id="freelance-reading-${lessonStep}"><div>${glyph('checkcircle')}</div><h2>${d.lessonLabels[1]}</h2><p>${d.lessonLabels[2]}</p>${btn(d.lessonLabels[3],'lesson-finish',d.lessonLabels[3],'premium-orange')}</article>`:''}</main>`;
    const newHeader=app.querySelector('.freelance-lesson-head');if(oldHeader&&newHeader.textContent===oldHeader.textContent)newHeader.replaceWith(oldHeader);
    app.querySelector('main').append(announcement);restoreControl(previous);
  }
  function challenge(){
    releaseModal();modalOpener=null;
    const d=copy().challenge;
    return `<section class="challenge-heading"><span>${glyph('folder')} ${d.label}</span>${themeButton('premium-challenge-theme')}<h1>${d.heading}</h1><p>${d.intro}</p></section><section class="challenge-card"><div class="challenge-tags"><span>${glyph('checkcircle')} ${d.confirmed}</span><span>${glyph('spark')} ${d.selected}</span></div><div class="challenge-access"><h2>${d.title}</h2><h3>${d.access}</h3><p>${d.available}</p><div>${d.pace}</div></div><section class="challenge-panel"><div class="challenge-info"><span class="challenge-pill">${glyph('video')} ${d.videos}</span><h2>${d.title}</h2><p>${d.description}</p><div class="challenge-stats"><div><b>3</b><small>${d.modules}</small></div><div>${glyph('checkcircle')}<small>${d.unlocked}</small></div></div></div><div class="challenge-player"><div class="challenge-tabs" role="tablist" aria-label="${d.modules}">${[1,2,3].map(i=>`<button type="button" role="tab" id="challenge-tab-${i}" aria-controls="challenge-module-panel" aria-selected="${challengeTab===i}" tabindex="${challengeTab===i?0:-1}" data-premium="challenge-tab" data-value="${i}" class="${challengeTab===i?'active':''}">${d.module} ${i}</button>`).join('')}</div><div class="challenge-video" id="challenge-module-panel" role="tabpanel" aria-labelledby="challenge-tab-${challengeTab}"><header>${glyph('video')} <b>${d.videoLang}</b><div class="challenge-pill challenge-language-badge">${videoLanguage()==='es'?'ES - Espanol':'EN - English'}</div></header><div class="challenge-media"><video controls preload="metadata" playsinline src="${mediaBase}${videoLanguage()}/day-${challengeTab+9}.mp4" aria-label="${d.module} ${challengeTab}"></video><div class="challenge-video-error" hidden><p role="alert">${d.videoError}</p>${btn(d.videoRetry,'video-retry',d.videoRetry,'challenge-retry')}</div></div></div><div class="challenge-pdf"><div>${glyph('file')}<div><h3>${d.supplement}</h3><span class="challenge-pill">PDF ${state.lang==='es'?'ES':'EN'}</span><p>${d.pdfText}</p></div></div><a href="${state.lang==='es'?pdfUrl.replace('-en.pdf','-es.pdf'):pdfUrl}" target="_blank" rel="noopener noreferrer">${glyph('download')} ${d.download}</a></div></div></section></section>`;
  }
  function redraw(){
    if(current()==='/assistentes')renderPack();
    else if(current()==='/freelancer')renderFreelancer();
    else if(current()==='/freelancer/1')renderLesson();
    else if(current()==='/meus-desafios'){
      const old=app.querySelector('.challenge-tabs button.active')?.dataset.value;
      const previous=activeControl();releaseModal();document.getElementById('main').innerHTML=challenge();manageModal(previous);
      if(!reduced()&&old!==String(challengeTab)){for(const tab of app.querySelectorAll('.challenge-tabs button')){if(tab.dataset.value===old||tab.dataset.value===String(challengeTab)){const isActive=tab.classList.contains('active');tab.animate([{backgroundColor:isActive?'transparent':'var(--gold)',color:isActive?'var(--muted)':'var(--accent-text)',boxShadow:isActive?'none':'0 1px 2px rgba(0,0,0,.05)'},{backgroundColor:isActive?'var(--gold)':'transparent',color:isActive?'var(--accent-text)':'var(--muted)',boxShadow:isActive?'0 1px 2px rgba(0,0,0,.05)':'none'}],{duration:150,easing:'cubic-bezier(.4,0,.2,1)'});}}}
    }
  }
  function render(path){
    // The shell owns theme persistence and the transition. Its render callback
    // must not restart the current lesson or move the map when only the theme changes.
    const page=path==='/freelancer/1'?'freelancer-lesson':path.slice(1);
    const toggle=app.querySelector('.premium-theme');
    if(app.dataset.page===page&&toggle&&toggle.getAttribute('aria-pressed')!==String(state.theme==='dark')){
      syncThemeControls();return;
    }
    if(path!=='/freelancer'){releaseModal();modalOpener=null;freelancePanel=false;if(menu==='tutorial')menu='';}
    if(path==='/assistentes')renderPack();
    else if(path==='/freelancer/1'){hideLessonPill();lastLessonScroll=0;clearTimeout(lessonScrollTimer);lessonStep=0;lessonAnswers={};lessonWrong=null;renderLesson();}
    else {renderFreelancer();requestAnimationFrame(()=>{if(current()!=='/freelancer')return;const circle=app.querySelector('.freelance-node.active .freelance-circle');if(circle){const r=circle.getBoundingClientRect();window.scrollTo({top:Math.max(0,Math.round(scrollY+r.top+r.height/2-innerHeight*(innerWidth<=700?.454:.462))),behavior:scrollMotion()});}});}
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('.premium-challenge-theme'))requestAnimationFrame(()=>app.querySelector('.premium-challenge-theme')?.focus({preventScroll:true}));
  },true);
  window.addEventListener('popstate',()=>{clearPremiumOverlays();hideLessonPill();});
  matchMedia('(max-width: 700px)').addEventListener('change',e=>{
    if(!e.matches&&mobileChats){mobileChats=false;releaseModal();if(current()==='/assistentes'&&app.dataset.page==='assistentes')renderPack();}
  });
  let lastLessonScroll=0;
  window.addEventListener('scroll',()=>{
    if(current()!=='/freelancer/1')return;
    const next=scrollY,delta=next-lastLessonScroll;
    // Header collapse also reduces content padding. A browser clamp at the
    // document bottom is not an upward scroll gesture.
    const atBottom=next>=document.documentElement.scrollHeight-innerHeight-1;
    const hide=next>100&&delta>0?true:delta<0&&!atBottom||next<100?false:lessonPillVisible;
    if(hide!==lessonPillVisible){
      const row=app.querySelector('.freelance-lesson-head>div'), pill=app.querySelector('.freelance-scroll-tools'), focused=document.activeElement;
      const moveFocus=hide?row?.contains(focused):pill?.contains(focused);
      const focusSelector=focused?.matches('.premium-theme')?'.premium-theme':'a';
      lessonPillVisible=hide;app.classList.toggle('lesson-scrolled',hide);
      if(row)row.inert=hide;
      if(pill)pill.inert=!hide;
      if(moveFocus)(hide?pill:row)?.querySelector(focusSelector)?.focus({preventScroll:true});
    }
    lastLessonScroll=scrollY;
  },{passive:true});
  let swipeStart=null;
  app.addEventListener('pointerdown',e=>{
    const body=e.target.closest('.freelance-tutorial-body');if(body&&!e.target.closest('button,a')&&e.isPrimary)swipeStart={x:e.clientX,y:e.clientY,body,id:e.pointerId,dx:0};
  });
  app.addEventListener('pointermove',e=>{
    if(!swipeStart||swipeStart.id!==e.pointerId)return;
    const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;
    if(!swipeStart.dx&&(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)))return;
    const body=swipeStart.body;
    if(!body.hasPointerCapture(e.pointerId))body.setPointerCapture(e.pointerId);
    swipeStart.dx=(tutorialStep===0&&dx>0||tutorialStep===3&&dx<0)?dx*.25:dx;
    body.dataset.dragOffset=swipeStart.dx;
    if(!reduced())body.style.transform='translate3d('+swipeStart.dx+'px,0,0)';
  });
  function endSwipe(e,cancelled=false){
    if(!swipeStart||swipeStart.id!==e.pointerId)return;
    const {body,dx}=swipeStart;swipeStart=null;
    const index=Math.max(0,Math.min(3,tutorialStep+(dx<0?1:-1)));
    if(!cancelled&&Math.abs(dx)>55&&index!==tutorialStep){tutorialStep=index;renderFreelancer();return;}
    if(dx&&!reduced())body.animate([{transform:'translate3d('+dx+'px,0,0)'},{transform:'none'}],{duration:180,easing:'ease-out'});
    body.style.transform='';delete body.dataset.dragOffset;
  }
  app.addEventListener('pointerup',e=>endSwipe(e));
  app.addEventListener('pointercancel',e=>endSwipe(e,true));
  function celebrate(){
    const canvas=document.createElement('canvas');canvas.className='freelance-confetti';canvas.width=innerWidth;canvas.height=innerHeight;document.body.append(canvas);
    const ctx=canvas.getContext('2d'),colors=['--bronze','--gold','--gold-light'].map(token=>getComputedStyle(document.documentElement).getPropertyValue(token).trim());
    const particles=Array.from({length:80},(_,i)=>{const angle=(-90+(Math.random()-.5)*60)*Math.PI/180,speed=4+Math.random()*9;return {x:innerWidth/2,y:innerHeight*.4,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,color:colors[i%3],r:Math.random()*6};});
    const start=performance.now();function frame(now){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.globalAlpha=Math.max(0,1-(now-start)/2000);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.16;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,6,p.r+3);}if(now-start<2000)requestAnimationFrame(frame);else canvas.remove();}requestAnimationFrame(frame);
  }
  if(current()==='/meus-desafios'&&performance.getEntriesByType('navigation')[0]?.type==='reload'){history.scrollRestoration='manual';window.addEventListener('load',()=>{window.scrollTo(0,0);setTimeout(()=>history.scrollRestoration='auto',100);},{once:true});}
  function submit(){
    if(!hasDraft()||typing())return;
    let c=conversation();
    if(!c){if(chats().length>=6){limitNotice='composer';renderPack();return;}chatId=crypto.randomUUID();c={id:chatId,title:(draft.trim()||attachments[0]?.name||'').slice(0,48),messages:[]};chats().push(c);}
    c.messages.push({role:'user',text:draft.slice(0,messageLimit).trim()+attachments.map(a=>'\n📎 '+a.name).join('')});
    const selectedAI=ai; const selectedId=chatId;
    const reply=copy().pack.reply;
    draft='';clearAttachments();pendingChats.add(selectedId);save();renderPack();
    setTimeout(()=>{
      const selected=()=>current()==='/assistentes'&&ai===selectedAI&&chatId===selectedId;
      const finish=()=>{streamingChats.delete(selectedId);c.messages.push({role:'assistant',text:reply});pendingChats.delete(selectedId);save();if(selected())renderPack();};
      if(reduced()){finish();return;}
      streamingChats.set(selectedId,'');if(selected())renderPack();
      const chars=Array.from(reply);let n=0;
      const timer=setInterval(()=>{n+=Math.max(1,Math.ceil(chars.length/12));if(n>=chars.length){clearInterval(timer);finish();return;}const partial=chars.slice(0,n).join('');streamingChats.set(selectedId,partial);if(selected()){const el=app.querySelector('.pack-stream-text');if(el)el.textContent=partial;}},40);
    },900);
  }
  document.addEventListener('submit',e=>{if(e.target.id==='pack-form'){e.preventDefault();submit();}});
  document.addEventListener('input',e=>{
    if(e.target.matches('#pack-form textarea')){draft=e.target.value.slice(0,messageLimit);if(e.target.value!==draft)e.target.value=draft;const count=app.querySelector('#pack-character-count');const atLimit=draft.length>=messageLimit;if(count){count.hidden=!atLimit;count.textContent=atLimit?`${draft.length}/${messageLimit} · ${copy().pack.messageLimitReached}`:'';}if(atLimit)e.target.setAttribute('aria-describedby','pack-character-count');else e.target.removeAttribute('aria-describedby');app.querySelector('.pack-send').disabled=!hasDraft()||typing();e.target.style.height='46px';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px';app.style.setProperty('--pack-composer-height',app.querySelector('.pack-composer').offsetHeight+'px');}
    if(e.target.id==='pack-search'){search=e.target.value;app.querySelector('.pack-prompt-list').innerHTML=promptList();}
  });
  document.addEventListener('keydown',e=>{
    if(e.target.matches('#pack-form textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}
    const dialog=app.querySelector('.freelance-tutorial-dialog, .freelance-progress-dialog, .pack-sidebar.mobile-open[role="dialog"]');
    if(dialog&&e.key==='Tab'){
      const candidates=[...dialog.querySelectorAll(focusable)].filter(visible),first=candidates[0],last=candidates.at(-1);
      if(!dialog.contains(document.activeElement)||e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===last){e.preventDefault();(e.shiftKey?last:first)?.focus();}
    }
    if(e.target.matches('[data-premium="challenge-tab"]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();e.stopImmediatePropagation();challengeTab=e.key==='Home'?1:e.key==='End'?3:(challengeTab+(e.key==='ArrowRight'?0:1))%3+1;
      redraw();document.getElementById('challenge-tab-'+challengeTab)?.focus({preventScroll:true});
    }
    if(e.key==='Escape'){setVeoTooltip(false);if(current()==='/assistentes'&&mobileChats){e.preventDefault();mobileChats=false;redraw();app.querySelector('.pack-mobile-row button')?.focus({preventScroll:true});return;}if(['/assistentes','/freelancer','/meus-desafios'].includes(current())&&(menu||chosenPrompt!==null||library||freelancePanel)){menu='';chosenPrompt=null;library=false;freelancePanel=false;redraw();}}
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='pack-file'&&e.target.files.length){for(const file of e.target.files){if(!file.type.startsWith('image/')&&file.type!=='application/pdf')continue;attachments.push({id:crypto.randomUUID(),name:file.name,preview:file.type.startsWith('image/')?URL.createObjectURL(file):null});}renderPack();document.activeElement?.blur();}


  });
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-route]')&&(modalOpener||inertElements.length))clearPremiumOverlays();
    if(e.target.closest('.pack-veo')){setVeoTooltip(true);return;}else setVeoTooltip(false);
    const b=e.target.closest('button[data-premium]')??(e.target.matches('.premium-modal-bg[data-premium]')?e.target:null);if(!b)return;
    const {premium:a,value:v}=b.dataset;
    if(a==='ai'){limitNotice=false;ai=Number(v);chatId=null;draft='';clearAttachments();menu='';}
    else if(a==='sidebar'){if(innerWidth<=700)mobileChats=false;else sidebar=!sidebar;}
    else if(a==='mobile'){mobileChats=!mobileChats;redraw();app.querySelector(mobileChats?'.pack-new':'.pack-mobile-row button')?.focus({preventScroll:true});return;}
    else if(a==='library'){library=!library;mobileChats=false;chosenPrompt=null;}
    else if(a==='new'){if(chats().length>=6){limitNotice=sidebar||innerWidth<=700?'sidebar':'composer';renderPack();return;}limitNotice=false;chatId=null;draft='';clearAttachments();mobileChats=false;}
    else if(a==='chat'){limitNotice=false;chatId=v;draft='';clearAttachments();mobileChats=false;}
    else if(a==='delete'){limitNotice=false;stash().chats[ai]=chats().filter(c=>c.id!==v);if(chatId===v)chatId=null;save();}
    else if(a==='models'||a==='balance'){menu=menu===a?'':a;}
    else if(a==='model'){stash().models[ai]=v;save();menu='';}
    else if(a==='category'){promptCategory=Number(v);}
    else if(a==='prompt'){chosenPrompt=chosenPrompt===Number(v)?null:Number(v);}
    else if(a==='close-prompt'){chosenPrompt=null;}
    else if(a==='use-prompt'){const row=promptRows()[chosenPrompt];limitNotice=!conversation()&&chats().length>=6?'composer':'';draft=(row?.[3]??row?.[2]??'').slice(0,messageLimit);chosenPrompt=null;library=false;renderPack();app.querySelector('#pack-form textarea').focus();if(row)packToast(row[1],copy().pack.promptReady);return;}
    else if(a==='copy-prompt'){const row=promptRows()[Number(v)];if(row)try{await navigator.clipboard.writeText(row[3]??row[2]);packToast(row[1],copy().pack.promptCopied);}catch{}return;}
    else if(a==='copy'){const text=v==='greeting'?copy().pack.greetings[ai]:conversation()?.messages[Number(v)]?.text;if(text)try{await navigator.clipboard.writeText(text);const old=glyph('copy')+copy().pack.copy;b.classList.add('copied');b.innerHTML=glyph('check')+copy().pack.copied;b.setAttribute('aria-label',copy().pack.copied);setTimeout(()=>{if(b.isConnected){b.classList.remove('copied');b.innerHTML=old;b.setAttribute('aria-label',copy().pack.copy);}},2200);}catch{}return;}
    else if(a==='attach'){document.getElementById('pack-file').click();return;}
    else if(a==='remove-file'){const file=attachments.find(a=>a.id===v);if(file?.preview)URL.revokeObjectURL(file.preview);attachments=attachments.filter(a=>a.id!==v);}
    else if(a==='tutorial'){menu='tutorial';tutorialStep=0;}
    else if(a==='tutorial-prev')tutorialStep=Math.max(0,tutorialStep-1);
    else if(a==='tutorial-next')tutorialStep=Math.min(3,tutorialStep+1);
    else if(a==='tutorial-step')tutorialStep=Number(v);
    else if(a==='close-menu')menu='';
    else if(a==='freelance-panel')freelancePanel=!freelancePanel;

    else if(a==='challenge-tab'){const tab=Number(v);if(Number.isInteger(tab)&&tab>=1&&tab<=3)challengeTab=tab;}
    else if(a==='video-retry'){
      const video=b.closest('.challenge-media').querySelector('video');
      b.closest('.challenge-video-error').hidden=true;video.hidden=false;video.load();watchVideo(video);video.focus({preventScroll:true});return;
    }
    else if(a==='lesson-next'){lessonStep++;lessonWrong=null;advanceLesson();return;}
    else if(a==='lesson-answer'){
      const answer=copy().freelancer.lessonStages[lessonStep]?.[4],index=Number(v);
      if(index===answer?.charCodeAt(0)-97){lessonAnswers[lessonStep]=index;lessonStep++;lessonWrong=null;advanceLesson();animateAnswers(lessonStep-1);announceLesson(copy().freelancer.lessonLabels[0]+' '+answer);}
      else {lessonWrong=index;renderLesson();animateAnswers(lessonStep);announceLesson(copy().freelancer.lessonLabels[4]);}
      return;
    }
    else if(a==='lesson-finish'){const before=freelanceProgress();state.progress.freelance=Math.max(1,state.progress.freelance??0);save();setRoute(route('/freelancer'));if(freelanceProgress()>before&&!reduced()){celebrate();app.querySelector('.freelance-meter i')?.animate([{width:(before/14*100)+'%'},{width:(freelanceProgress()/14*100)+'%'}],{duration:1000,easing:'cubic-bezier(.4,0,.2,1)'});const node=app.querySelector('.freelance-node.active');node?.classList.add('completed-burst');setTimeout(()=>node?.classList.remove('completed-burst'),2000);}return;}
    else return;
    redraw();
  });
  return {render,challenge};
}
