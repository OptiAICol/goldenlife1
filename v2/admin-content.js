// Editor de trilha (rota oculta #/content/editor?trail=<slug>&module=<n>). A entrada é Conteúdo › Produtos;
// Voltar e Salvar devolvem para #/content/products?trail=<slug>. API e regras de estrutura: admin-trails.js.
import { api, fetchTrail, LANGUAGE_NAMES, TRAIL_STATUS, unique, newModule, duplicateModule as duplicateModuleAt, moveModule as moveModuleAt, removeModule as removeModuleAt, move, confirmModuleChange as confirmStructureChange, confirmRepublication as confirmRepublish, errorLabel as describeError, productsHref, editorHref, studentMapHref, trailName, setFlash, announceCrumb, setPendingEdit } from './admin-trails.js';
let root;
const notice = document.querySelector('#notice');
const languages = LANGUAGE_NAMES;
const statusNames = TRAIL_STATUS;
const typeNames = {text:'Leitura',fill_blanks:'Lacunas',quiz:'Quiz'};
let trail, language = 'pt-br', moduleIndex = -1, stepIndex = -1, dirty = false, errors = [], busy = false, moduleDetailsOpen = false, etag = null, snapshot = null, lastPublishedLayout = null, conflict = false;
const get = (obj,path) => path.split('.').reduce((v,k)=>v?.[k],obj);
function set(obj,path,value) {
  const parts = path.split('.'), key = parts.pop();
  for (const part of parts) obj = obj[part] ??= {};
  obj[key] = value;
}
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(attrs)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2),value);
    else if (key === 'className') node.className = value;
    else if (value !== false && value != null) node.setAttribute(key,value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) if (child != null && child !== false) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}
const btn = (label, action, className = '', disabled = false, title = '') => el('button',{type:'button',className,disabled,title,'aria-label':title||null,onclick:action},label);
const link = (label,href) => el('a',{href,target:'_blank',rel:'noopener',className:'button'},label);
const previewLink = (label,href,available) => available ? link(label,href) : btn(label,()=>{},'',true,'Publique e salve para visualizar na plataforma');
const countLabel=(count,singular,plural)=>count+' '+(count===1?singular:plural);
const stepLabel=(s,i)=>i===0&&s.type==='text'?'Abertura':typeNames[s.type];
// Mirror the player's first-text expansion without changing the stored steps.
const openingParts=step=>step?.type==='text'?(step.content||'').split(/\n{2,}/).map(part=>part.trim()).filter(Boolean):[];
const splitsOpening=steps=>openingParts(steps[0]).length>1;
const playerStepLabel=(steps,index)=>splitsOpening(steps)
  ? index===0?'(player: etapas 1 e 2)':'(player: etapa '+(index+2)+')'
  : '(player: etapa '+(index+1)+')';
const playerRef=(steps,index)=>el('span',{className:'player-reference','data-player-step':index},playerStepLabel(steps,index));
const playerCountLabel=steps=>splitsOpening(steps)?'(player: '+(steps.length+1)+' etapas)':'';
function updatePlayerNumbers(){
  const steps=currentLocale()?.steps;
  if(!steps)return;
  root.querySelectorAll('[data-player-step]').forEach(node=>{node.textContent=playerStepLabel(steps,Number(node.dataset.playerStep));});
  const count=root.querySelector('#player-step-count');
  if(count)count.textContent=playerCountLabel(steps);
}
const dotStyle=color=>{
  if(!/^#[0-9a-f]{6}$/i.test(color||''))return 'color:#0D0D0D;text-shadow:none';
  const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const luminance=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  return 'background:'+color+';color:'+(luminance>.179?'#0D0D0D':'#fff')+';text-shadow:none';
};
const badge = status => el('span',{className:'badge '+status},statusNames[status] || status);
const tell = (text, error=false) => { notice.textContent=text; notice.className=error?'error':''; };
function markDirty() { dirty=JSON.stringify(trail)!==snapshot; syncPending(); updateSave(); updatePlayerNumbers(); updatePreview(); }
// Avisa Produtos (admin-trails.js) que esta trilha tem edição pendente — e como descartá-la de lá.
function syncPending(){ setPendingEdit(dirty&&trail?trail.slug:null,()=>{dirty=false;trail=null;conflict=false;errors=[];}); }
const CONFLICT_TEXT='A trilha foi alterada fora do editor (em Produtos, em outra aba ou por outra pessoa). Suas alterações locais foram preservadas, mas não podem ser salvas sobre a versão nova. Recarregar descartará a edição pendente.';
function updateSave() {
  const label=root?.querySelector('#save-state');
  if(label) label.textContent=dirty?'Alterações não salvas':'Todas as alterações salvas';
  const save=root?.querySelector('#save-button');
  if(save) save.disabled=busy || !dirty || conflict;
}
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
const canLeave = () => !dirty || confirm('Descartar alterações não salvas?');
export function contentCanLeave(){ return !dirty || confirm('Há alterações não salvas no editor de conteúdo. Deseja sair da seção? Suas edições continuarão nesta sessão.'); }
// Abre a trilha (descartando o estado local) e, opcionalmente, já no módulo de número moduleNumber.
async function openTrail(slug, moduleNumber=null) {
  const result=await fetchTrail(slug);
  trail=result.data;etag=result.etag;snapshot=JSON.stringify(trail);lastPublishedLayout=result.lastPublishedLayout;conflict=false;
  moduleIndex=stepIndex=-1; language='pt-br'; dirty=false; errors=[]; tell('');syncPending();
  selectModule(moduleNumber);
  render();
}
function selectModule(moduleNumber){
  const index=moduleNumber==null?-1:trail.modules.findIndex(m=>m.number===moduleNumber);
  moduleIndex=index;stepIndex=-1;moduleDetailsOpen=index>=0;
}
// Mantém a URL (deep link) em sincronia com o módulo aberto, sem remontar a tela.
function syncHash(){
  if(!trail)return;
  const target=editorHref(trail.slug,moduleIndex>=0?currentModule()?.number:null);
  if(location.hash!==target)history.replaceState(history.state,'',target);
}
const backToProduct=()=>{location.hash=productsHref(trail.slug);};
function field(base,key,label,{type='input',options,readOnly=false,nullable=false,rows=3}={}) {
  const path=base+'.'+key, value=get(trail,path.slice(1));
  const messages=errors.filter(e=>e.path===path || e.path.startsWith(path+'.'));
  const labelText=el('span',{},label);
  let control;
  const change=async event=>{
    let val=event.target.value;
    if(path===moduleBase()+'.status'){
      const previous=get(trail,path.slice(1));
      if(previous===val)return;
      // Don't leave the select or mutable state changed until confirmation.
      event.target.value=previous;
      const publishing=val==='published';
      if(!await confirmModuleChange(publishing?'Publicar este módulo':'Despublicar este módulo',publishing?'Publicar módulo mesmo assim':'Despublicar módulo mesmo assim'))return;
      event.target.value=val;
    }
    if(type==='lines')val=val===''?[]:val.split('\n');
    if(nullable&&val==='')val=null;
    if(key==='promptBox'&&val==='') delete get(trail,base.slice(1))[key];
    else set(trail,path.slice(1),val);
    clearFieldError(path,event.target);
    const moduleStatus=path===moduleBase()+'.status';
    if(moduleStatus&&trail.modules.some(m=>m.status==='published'))clearFieldError('.modules',null,true);
    markDirty();
    if(moduleStatus){
      render();root.querySelector('[data-path="'+path+'"]')?.focus({preventScroll:true});
    }
  };
  const attrs={'data-path':path,readonly:readOnly,'aria-invalid':messages.length?'true':null,oninput:change};
  if(options) {
    control=el('select',attrs,options.map(([v,l])=>el('option',{value:v,selected:v===value},l)));
  } else if(type==='textarea'||type==='lines') {
    control=el('textarea',{...attrs,rows});
    control.value=type==='lines'?(value||[]).join('\n'):value??'';
  } else {
    control=el('input',{...attrs,value:value??'',type:'text'});
  }
  return el('label',{className:'field'+(messages.length?' invalid':'')},labelText,control,messages.map(e=>el('span',{className:'field-error','data-error-path':e.path},e.message)));
}
const fields=(base,defs)=>defs.map(([key,label,type])=>field(base,key,label,{type}));
const textFields=[['name','Nome'],['category','Categoria'],['signature','Assinatura'],['statusBadge','Selo de status'],['heroEyebrow','Sobretítulo'],['heroTitle','Título de destaque'],['heroDescription','Descrição de destaque','textarea'],['overviewTitle','Título da visão geral'],['overviewItems','Itens da visão geral (uma linha por item)','lines']];
const labelNames={module:'Módulo',keyPoints:'Pontos-chave',prompt:'Prompt',practice:'Prática',terms:'Termos',solution:'Solução',quiz:'Quiz',correct:'Correta',takeaway:'Conclusão'};
const moduleFields=[['title','Título'],['summary','Resumo','textarea'],['outcome','Resultado esperado','textarea'],['intro','Introdução','textarea'],['keyPoints','Pontos-chave (uma linha por item)','lines'],['promptExample','Prompt de exemplo','textarea'],['takeaway','Conclusão','textarea']];
const emptyLocale = () => ({title:'',steps:[]});
const currentModule = () => trail?.modules[moduleIndex];
const currentLocale = () => currentModule()?.i18n[language];
const currentStep = () => currentLocale()?.steps[stepIndex];
const moduleBase = () => '.modules.'+moduleIndex;
const localeBase = () => moduleBase()+'.i18n.'+language;
const stepBase = () => localeBase()+'.steps.'+stepIndex;
function changeView(index, step=-1) {moduleIndex=index;stepIndex=step;moduleDetailsOpen=false;render();syncHash();}
function mutate(action) {action();markDirty();render();syncHash();}
async function confirmModuleChange(action,actionLabel,options){
  // The saved status still matters if a published trail has an unsaved status edit.
  const published=trail.status==='published'||JSON.parse(snapshot||'{}').status==='published';
  return confirmStructureChange(published,action,actionLabel,options);
}
async function addModule(){
  if(!await confirmModuleChange('Adicionar um módulo','Adicionar mesmo assim',{append:true}))return;
  mutate(()=>{newModule(trail);moduleIndex=trail.modules.length-1;stepIndex=-1;moduleDetailsOpen=true;});
}
async function duplicateModule(){
  if(!await confirmModuleChange('Duplicar este módulo','Duplicar mesmo assim',{append:moduleIndex===trail.modules.length-1}))return;
  mutate(()=>{duplicateModuleAt(trail,moduleIndex);moduleIndex++;stepIndex=-1;});
}
async function moveModule(offset){
  if(!await confirmModuleChange('Reordenar os módulos','Reordenar mesmo assim'))return;
  mutate(()=>{moveModuleAt(trail,moduleIndex,offset);moduleIndex+=offset;});
}
async function removeModule(){
  if(!await confirmModuleChange('Excluir este módulo e todas as etapas em todos os idiomas','Excluir mesmo assim',{destructive:true}))return;
  mutate(()=>{removeModuleAt(trail,moduleIndex);moduleIndex=-1;stepIndex=-1;});
}
function addStep(type) {
  const step={id:currentModule().id+'-s-'+unique(),type,title:''};
  if(type==='text') Object.assign(step,{content:''});
  if(type==='fill_blanks') Object.assign(step,{sentence:'___',answers:[''],options:['']});
  if(type==='quiz') Object.assign(step,{question:'',options:['',''],correctIndex:0});
  mutate(()=>{currentLocale().steps.push(step);stepIndex=currentLocale().steps.length-1;clearFieldError(localeBase()+'.steps',null,true);});
}
function localeEmpty(loc){
  const populated = value => typeof value==='string' ? Boolean(value.trim()) : Array.isArray(value) ? value.length>0 : value && typeof value==='object' ? Object.values(value).some(populated) : false;
  return !Object.values(loc).some(populated);
}
function copyLocale(){
  const source=moduleIndex<0?trail.i18n:currentModule().i18n;
  if(language==='pt-br'||!localeEmpty(source[language]))return;
  mutate(()=>{source[language]=structuredClone(source['pt-br']);});tell('Estrutura copiada do pt-br. Revise e traduza os textos.');
}
function missingTranslation(source,target){
  if(typeof source==='string')return Boolean(source.trim())&&!(typeof target==='string'&&target.trim());
  if(Array.isArray(source))return source.some((value,i)=>missingTranslation(value,target?.[i]));
  if(source&&typeof source==='object')return Object.entries(source).some(([key,value])=>key!=='steps'&&missingTranslation(value,target?.[key]));
  return false;
}
function moduleTranslationHint(module,lang){
  const source=module.i18n['pt-br'],loc=module.i18n[lang],missing=source.steps.length-loc.steps.length;
  return (!loc.title.trim()?' • sem título':missingTranslation(source,loc)?' • incompleto':'')+(missing>0?' • '+missing+' a menos':'');
}
function translationHint(lang) {
  if(moduleIndex<0) {
    const loc=trail.i18n[lang];
    const keys=[...textFields.map(([key])=>key),'labels'];
    return keys.some(key=>missingTranslation(trail.i18n['pt-br'][key],loc[key]))||!loc.name.trim()?' • incompleto':'';
  }
  return moduleTranslationHint(currentModule(),lang);
}
function tabs(){
  const source=moduleIndex<0?trail.i18n:currentModule().i18n;
  return el('div',{className:'language-bar'},el('div',{className:'tabs',role:'group','aria-label':'Idioma'},Object.entries(languages).map(([lang,label])=>el('button',{type:'button',className:language===lang?'active':'','aria-pressed':String(language===lang),onclick:()=>{language=lang;stepIndex=-1;render();}},label+' ('+lang+')'+translationHint(lang)))),
    language!=='pt-br'?btn('Copiar estrutura do pt-br',copyLocale,'',!localeEmpty(source[language])):null);
}
function renderTrail(){
  const b='.i18n.'+language;
  return el('div',{},el('section',{className:'panel'},el('h2',{},'Metadados'),el('p',{className:'muted'},'Os identificadores são estáveis após a criação.'),el('div',{className:'grid'},field('','slug','Slug',{readOnly:true}),field('','kind','Tipo',{options:[['specialization','Especialização'],['era','Era']]}),field('','status','Status',{options:trail.status==='archived'?[['archived','Arquivada']]:[['draft','Rascunho'],['published','Publicada']]}),field('','accent','Cor de destaque (#RRGGBB)',{nullable:true}),field('','image','Imagem (nome do arquivo)',{nullable:true}))),
    el('section',{className:'panel'},el('h2',{},'Conteúdo por idioma'),tabs(),fields(b,textFields),el('details',{},el('summary',{},'Rótulos da interface'),el('div',{className:'grid'},Object.entries(labelNames).map(([k,l])=>field(b+'.labels',k,l)))),el('details',{},el('summary',{},'Informações extras'),fields(b,[['headline','Chamada'],['summary','Resumo','textarea'],['audience','Público'],['deliverable','Entrega'],['intensity','Intensidade'],['vibe','Características','lines']]))));
}
function sectionErrors(id,path){
  const messages=errors.filter(e=>e.path===path);
  return el('div',{id,className:'section-errors',hidden:!messages.length},
    messages.map(e=>el('p',{className:'field-error','data-error-path':e.path},e.message)));
}
function sectionAction(label,action,id,errorId){
  return el('button',{type:'button',id,'aria-describedby':errorId,onclick:action},label);
}
function renderModule(){
  const m=currentModule(), loc=currentLocale(), base=localeBase();
  return el('section',{className:'panel'},el('div',{className:'section-heading'},el('div',{},el('div',{className:'eyebrow'},'MÓDULO '+m.number),el('h2',{},m.i18n['pt-br'].title||'Novo módulo')),badge(m.status)),
    el('div',{className:'actions'},btn('↑ Subir',()=>moveModule(-1), '',moduleIndex===0),btn('↓ Descer',()=>moveModule(1), '',moduleIndex===trail.modules.length-1),btn('Duplicar',duplicateModule),btn('Excluir',removeModule,'danger'),previewLink('Ver na plataforma ↗','/practice?trail='+trail.slug+'&module='+m.number,JSON.parse(snapshot||'{}').status==='published'&&JSON.parse(snapshot||'{}').modules?.some(x=>x.id===m.id&&x.number===m.number&&x.status==='published'))),
    field(moduleBase(),'status','Status do módulo',{options:[['draft','Rascunho'],['published','Publicado']]}),tabs(),
    el('details',{open:moduleDetailsOpen,ontoggle:event=>{moduleDetailsOpen=event.currentTarget.open;}},el('summary',{},'Conteúdo do módulo'),fields(base,moduleFields),
      el('h3',{},'Prática guiada'),fields(base+'.practice',[['title','Título'],['instruction','Instrução','textarea'],['terms','Termos (um por linha)','lines'],['solution','Solução','textarea']]),
      el('h3',{},'Checkpoint'),field(base+'.quiz','question','Pergunta',{type:'textarea'}),quizOptions(base+'.quiz',loc.quiz||{}),field(base+'.quiz','explanation','Explicação',{type:'textarea'})),
    el('div',{className:'section-heading steps-heading'},el('h3',{},'Etapas ('+loc.steps.length+')',el('span',{id:'player-step-count',className:'player-reference'},playerCountLabel(loc.steps))),el('div',{className:'actions'},Object.entries(typeNames).map(([type,name])=>type==='text'?sectionAction('+ '+name,()=>addStep(type),'steps-add-text','steps-errors'):btn('+ '+name,()=>addStep(type))))),
    sectionErrors('steps-errors',base+'.steps'),
    el('div',{className:'steps-layout'},el('nav',{className:'steps-nav','aria-label':'Etapas'},loc.steps.map((s,i)=>el('button',{type:'button',className:i===stepIndex?'selected':'',onclick:()=>changeView(moduleIndex,i)},el('span',{className:'step-number'},i+1),el('span',{},el('small',{},stepLabel(s,i)),s.title||'Sem título',playerRef(loc.steps,i))))),stepIndex>=0?renderStep():el('div',{className:'empty'},'Selecione ou adicione uma etapa para editar.')));
}
function quizOptions(base, quiz){
  const options=quiz.options||[];
  const correctPath=base+'.correctIndex';
  return el('fieldset',{className:'quiz-options'},el('legend',{},'Alternativas · marque a correta'),options.map((option,i)=>el('div',{className:'option-row'},
    el('input',{type:'radio',name:base+'-correct',checked:quiz.correctIndex===i,'aria-label':'Alternativa correta '+(i+1),'data-path':correctPath,onchange:()=>{set(trail,correctPath.slice(1),i);clearFieldError(correctPath);markDirty();}}),
    field(base+'.options',String(i),'Alternativa '+(i+1)),btn('×',()=>mutate(()=>{options.splice(i,1);if(quiz.correctIndex===i){quiz.correctIndex=null;tell('A alternativa correta foi removida. Marque outra antes de salvar.',true);}else if(quiz.correctIndex>i)quiz.correctIndex--;}), 'danger icon',options.length<=2,'Remover alternativa '+(i+1)))),
    errors.filter(e=>e.path===correctPath||e.path===base+'.options').map(e=>el('p',{className:'field-error','data-error-path':e.path},e.message)),
    btn('+ Alternativa',()=>mutate(()=>{set(trail,(base+'.options').slice(1),[...options,'']);if(quiz.correctIndex===undefined)set(trail,correctPath.slice(1),0);})));
}
const removedAnswers = new WeakMap();
function blankFields(s,base){
  const container=el('div',{},field(base,'instruction','Instrução',{type:'textarea'}),field(base,'sentence','Frase (use ___ para cada lacuna)',{type:'textarea'}));
  const sentence=container.querySelector('[data-path="'+base+'.sentence"]');
  sentence.addEventListener('input',()=>{
    const count=(s.sentence.match(/_{3,}/g)||[]).length;
    if(count!==s.answers.length){
      const remembered=removedAnswers.get(s)||[];
      s.answers.forEach((answer,i)=>{remembered[i]=answer;});
      removedAnswers.set(s,remembered);
      s.answers=Array.from({length:count},(_,i)=>remembered[i]??'');
      renderAnswers();markDirty();
    }
  });
  const answers=el('div');
  function renderAnswers(){answers.replaceChildren(el('h4',{},'Respostas na ordem das lacunas'),el('p',{className:'muted'},'Confira a ordem das respostas ao inserir, remover ou mover lacunas.'),...s.answers.map((_,i)=>field(base+'.answers',String(i),'Lacuna '+(i+1))),...errors.filter(e=>e.path===base+'.answers').map(e=>el('p',{className:'field-error','data-error-path':e.path},e.message)),btn('Incluir respostas no banco',()=>mutate(()=>{const counts=new Map();s.options.forEach(word=>counts.set(word,(counts.get(word)||0)+1));s.answers.forEach(word=>{const remaining=counts.get(word)||0;if(remaining)counts.set(word,remaining-1);else s.options.push(word);});})));}
  renderAnswers();
  container.append(answers,field(base,'options','Banco de palavras e distratores (um por linha)',{type:'lines'}),field(base,'explanation','Explicação',{type:'textarea'}));
  return container;
}
function renderStep(){
  const s=currentStep(), loc=currentLocale(), base=stepBase();
  return el('article',{className:'step-editor'},el('div',{className:'section-heading'},el('h3',{},'Etapa '+(stepIndex+1)+' · '+stepLabel(s,stepIndex),playerRef(loc.steps,stepIndex)),el('span',{className:'type-tag'},s.type)),
    el('div',{className:'actions'},btn('↑',()=>mutate(()=>{move(loc.steps,stepIndex,-1);stepIndex--;}),'icon',stepIndex===0,'Subir etapa'),btn('↓',()=>mutate(()=>{move(loc.steps,stepIndex,1);stepIndex++;}),'icon',stepIndex===loc.steps.length-1,'Descer etapa'),btn('Duplicar',()=>mutate(()=>{loc.steps.splice(stepIndex+1,0,{...structuredClone(s),id:currentModule().id+'-s-'+unique()});stepIndex++;})),btn('Excluir',()=>{if(confirm('Excluir esta etapa?'))mutate(()=>{loc.steps.splice(stepIndex,1);stepIndex=Math.min(stepIndex,loc.steps.length-1);});},'danger')),
    field(base,'title','Título'),s.type==='text'?[field(base,'content','Conteúdo',{type:'textarea',rows:8}),field(base,'promptBox','Bloco de prompt',{type:'textarea',rows:5})]:s.type==='fill_blanks'?blankFields(s,base):[field(base,'question','Pergunta',{type:'textarea'}),quizOptions(base,s),field(base,'explanation','Explicação',{type:'textarea'})],
    el('section',{className:'preview'},el('div',{className:'eyebrow'},'PRÉVIA AO VIVO'),el('div',{id:'preview-body'})));
}
// Equivalent to the player's lessonText(), but construct DOM nodes instead of HTML strings.
function lessonNodes(text) {
  const lineNodes=value=>value.split('\n').flatMap((line,i)=>i?[el('br'),line]:[line]);
  return String(text??'').split(/(\*\*[^*]+\*\*)/g).flatMap((part,i)=>i%2?[el('strong',{},lineNodes(part.slice(2,-2)))]:lineNodes(part));
}
function lessonParagraphs(paragraphs){
  return paragraphs.map((text,i)=>el(paragraphs.length>1&&i===paragraphs.length-1?'blockquote':'p',{className:paragraphs.length>1&&i===paragraphs.length-1?'callout':''},lessonNodes(text)));
}
function promptPreview(text){
  const label=trail.i18n[language].labels?.prompt||'Prompt de referência';
  return el('div',{className:'prompt-preview'},el('div',{className:'section-heading'},el('h4',{},label),btn('Copiar',async()=>{try{await navigator.clipboard.writeText(text);tell('Prompt copiado.');}catch{tell('Não foi possível copiar o prompt.',true);}})),el('pre',{},text));
}
function updatePreview(){
  const target=root?.querySelector('#preview-body'),s=currentStep();
  if(!target||!s)return;
  target.replaceChildren(el('h3',{},s.title||'Sem título'));
  if(s.type==='text'){
    const paragraphs=(s.content||'').split(/\n{2,}/);
    if(stepIndex===0){
      const parts=openingParts(s);
      target.prepend(el('span',{className:'badge draft'},'Abertura (player: etapa 1)'));
      target.append(el('p',{className:'muted'},'O player transforma a primeira etapa de leitura em uma abertura.'),el('p',{},lessonNodes(parts[0]||'')));
      if(parts.length>1)target.append(el('div',{className:'preview-divider'},el('span',{className:'badge'},'Etapa seguinte · Leitura (player: etapa 2)'),el('h3',{},s.title||'Sem título'),lessonParagraphs(parts.slice(1))));
      if(s.promptBox)target.append(el('p',{className:'muted'},'O bloco de prompt desta abertura não aparece no player.'));
    } else {
      target.append(...lessonParagraphs(paragraphs));
      if(s.promptBox)target.append(promptPreview(s.promptBox));
    }
  }
  if(s.type==='fill_blanks')target.append(el('p',{},s.instruction||''),el('p',{className:'sentence'},s.sentence.split(/_{3,}/).flatMap((part,i)=>i?[el('span',{className:'blank'},s.answers[i-1]||'______'),part]:[part])),el('div',{className:'actions'},s.options.map(o=>el('span',{className:'word'},o))),el('p',{},s.explanation||''));
  if(s.type==='quiz')target.append(el('p',{},s.question),...s.options.map((o,i)=>el('div',{className:'preview-option '+(i===s.correctIndex?'correct':'')},el('b',{className:'option-letter'},i<26?String.fromCharCode(65+i):i+1),o,i===s.correctIndex?el('span',{className:'muted'},' ✓ Correta'):null)),el('p',{},s.explanation||''));
}
function goError(path){
  const match=path.match(/^\.modules\.(\d+)(?:\.i18n\.(pt-br|en|es))?(?:\.steps\.(\d+))?/);
  if(match&&trail.modules[Number(match[1])]){
    moduleIndex=Number(match[1]);language=match[2]||language;
    const index=Number(match[3]);
    stepIndex=Number.isInteger(index)&&currentLocale().steps[index] ? index : -1;
  }
  else {moduleIndex=stepIndex=-1;language=path.match(/^\.i18n\.(pt-br|en|es)/)?.[1]||language;}
  render();
  const controls=[...root.querySelectorAll('[data-path]')];
  let control=controls.find(c=>c.dataset.path===path)||controls.find(c=>path.startsWith(c.dataset.path+'.'));
  if(!control){
    const steps=moduleIndex>=0&&path.startsWith(localeBase()+'.steps');
    const modules=path==='.modules'||path.startsWith('.modules.');
    if(steps||modules){
      const group=root.querySelector(steps?'#steps-errors':'#modules-errors');
      control=root.querySelector(steps?'#steps-add-text':'#modules-add');
      for(const error of errors.filter(e=>e.path===path)){
        if(![...group.children].some(node=>node.dataset.errorPath===path&&node.textContent===error.message)){
          group.append(el('p',{className:'field-error','data-error-path':path},error.message));
        }
      }
      group.hidden=false;
    } else {
      control=root.querySelector('#validation-summary .error-link');
    }
  }
  if(control){let p=control.parentElement;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}control.focus({preventScroll:true});control.scrollIntoView({block:'center'});}
}
const errorLabel=path=>describeError(trail,path);
function validationSummary(){
  return errors.length?el('section',{id:'validation-summary',className:'validation',role:'alert'},el('strong',{},countLabel(errors.length,'problema de validação','problemas de validação')),el('ul',{},errors.map(e=>el('li',{},btn(errorLabel(e.path)+' — '+e.message,()=>goError(e.path),'error-link'))))):null;
}
function clearFieldError(path,control,exact=false){
  const matches=key=>key===path||(!exact&&key.startsWith(path+'.'));
  if(!errors.some(e=>matches(e.path)))return;
  errors=errors.filter(e=>!matches(e.path));
  root.querySelectorAll('[data-error-path]').forEach(e=>{if(matches(e.dataset.errorPath))e.remove();});
  root.querySelectorAll('.section-errors').forEach(group=>{group.hidden=!group.children.length;});
  const field=control?.closest('.field');
  if(field){field.classList.remove('invalid');control.removeAttribute('aria-invalid');field.querySelectorAll('.field-error').forEach(e=>e.remove());}
  const summary=root?.querySelector('#validation-summary'),replacement=validationSummary();
  if(summary)replacement?summary.replaceWith(replacement):summary.remove();
}
// The complete ETag remains authoritative. Rebase only a catalog-order change,
// never content or status from another editor.
const editableSnapshot = ({order, ...content}) => JSON.stringify(content);
async function refreshOrderRevision(){
  const latest=await api('/api/trails/'+trail.slug+'?drafts=1','GET',undefined,undefined,true);
  const original=JSON.parse(snapshot);
  if(latest.etag===etag)lastPublishedLayout=latest.lastPublishedLayout;
  if(latest.etag!==etag && latest.data.order!==original.order && editableSnapshot(latest.data)===editableSnapshot(original)){
    trail.order=latest.data.order;
    etag=latest.etag;
    snapshot=JSON.stringify(latest.data);
    lastPublishedLayout=latest.lastPublishedLayout;
    return true;
  }
  return false;
}
const confirmRepublication=()=>confirmRepublish(trail,JSON.parse(snapshot||'{}').status,lastPublishedLayout);
async function saveWithOrderRevision(){
  // Check before saving to avoid an expected order-only 409, including across tabs.
  await refreshOrderRevision();
  if(!await confirmRepublication())return null;
  try {return await api('/api/trails/'+trail.slug,'PUT',trail,etag,true);}
  catch(error){
    // Cover a reorder occurring between the read and the conditional PUT.
    if(error.status===409&&await refreshOrderRevision())return api('/api/trails/'+trail.slug,'PUT',trail,etag,true);
    throw error;
  }
}
async function save(){
  let cancelled=false;
  busy=true;updateSave();root.inert=true;tell('');
  try {
    const result=await saveWithOrderRevision();
    if(!result){cancelled=true;return;}
    trail=result.data;etag=result.etag;snapshot=JSON.stringify(trail);lastPublishedLayout=result.lastPublishedLayout;dirty=false;conflict=false;errors=[];syncPending();
    // Salvo: volta para a página da trilha em Conteúdo › Produtos (o recado sobrevive à troca de rota).
    setFlash('Trilha salva com sucesso.');backToProduct();
  } catch(error){errors=error.errors||[];conflict=[409,428].includes(error.status);root.inert=false;render();tell(errors.length?'Corrija os campos indicados antes de salvar.':error.message,true);if(errors.length)goError(errors[0].path);}
  finally{busy=false;root.inert=false;updateSave();if(cancelled)root.querySelector('#save-button')?.focus();}
}
function renderEditor(){
  return el('div',{className:'editor-page'},
    el('div',{className:'editor-header'},el('div',{},btn('← Voltar para o produto',backToProduct,'back'),el('div',{className:'editor-title'},el('h1',{},trailName(trail)),badge(trail.status)),el('div',{className:'muted'},trail.slug+' · '+countLabel(trail.modules.length,'módulo','módulos'))),
      el('div',{className:'save-group'},previewLink('Ver mapa ↗',studentMapHref(trail.slug),JSON.parse(snapshot||'{}').status==='published'),el('span',{id:'save-state',className:'muted'}),el('button',{id:'save-button',type:'button',className:'primary',onclick:save},'Salvar trilha'))),
    conflict?el('section',{className:'validation conflict',role:'alert'},el('strong',{},'Conflito de versão'),el('p',{},CONFLICT_TEXT),btn('Recarregar versão atual',()=>{if(!dirty||confirm('Descartar alterações não salvas?'))openTrail(trail.slug,moduleIndex>=0?currentModule()?.number:null).catch(error=>tell(error.message,true));},'primary')):null,
    validationSummary(),
    el('div',{className:'editor-layout'},el('aside',{className:'sidebar panel'},el('div',{className:'eyebrow'},'ESTRUTURA DA TRILHA'),btn('Informações da trilha',()=>changeView(-1),moduleIndex<0?'selected':''),
      el('div',{className:'section-heading'},el('h3',{},'Módulos'),sectionAction('+ Adicionar',addModule,'modules-add','modules-errors')),
      sectionErrors('modules-errors','.modules'),
      trail.modules.map((m,i)=>el('button',{type:'button',className:'module-item '+(i===moduleIndex?'selected':''),onclick:()=>changeView(i)},el('span',{className:'step-number'},m.number),el('span',{},m.i18n['pt-br'].title||'Sem título',el('small',{},statusNames[m.status]+' · '+countLabel(m.i18n[language].steps.length,'etapa','etapas')+(Object.keys(languages).some(l=>moduleTranslationHint(m,l))?' · traduções pendentes':'')))))),
      el('div',{className:'content'},moduleIndex<0?renderTrail():renderModule())));
}
function render(){if(!trail)return;root.replaceChildren(renderEditor());updateSave();updatePreview();announceCrumb(trailName(trail));}
function routeParams(){
  const q=new URLSearchParams(location.hash.split('?')[1]||'');
  const raw=q.get('module'), module=Number(raw);
  return {slug:q.get('trail')||'',module:Number.isInteger(module)&&module>0?module:null,raw:raw===null||raw===''?null:raw.slice(0,24)};
}
// Deep link para uma aula que não existe: aviso curto (a trilha abre nas informações gerais).
function warnMissingModule(raw){
  if(raw!=null&&(moduleIndex<0||String(currentModule()?.number)!==raw))tell('Aula '+raw+' não existe nesta trilha.',true);
}
// Reentrada com edição pendente: a versão do servidor mudou desde que a trilha foi aberta (ex.: ação em Produtos)?
async function checkStale(){
  if(await refreshOrderRevision())return; // só a ordem do catálogo mudou: rebase automático
  const latest=await fetchTrail(trail.slug);
  if(latest.etag!==etag)conflict=true;
}
export async function mountContent(container){
  root = container;
  const {slug,module,raw}=routeParams();
  // Sem trilha, a rota oculta não tem o que mostrar: o Shell já redireciona para Produtos.
  if(!slug){location.hash=productsHref();return;}
  // Mesma trilha com edições ainda não salvas nesta sessão: preserva o estado e só troca o módulo.
  if(trail&&dirty){
    if(trail.slug===slug){
      if(module!=null)selectModule(module);
      try{await checkStale();}catch(error){tell(error.message,true);}
      render();syncHash();warnMissingModule(raw);
      if(conflict)root.querySelector('.validation.conflict')?.scrollIntoView({block:'center'});
      return;
    }
    if(!confirm('Há alterações não salvas em "'+trailName(trail)+'". Descartá-las para abrir outra trilha?')){
      render();syncHash();tell('Edições não salvas preservadas. Salve ou descarte antes de abrir outra trilha.');return;
    }
  }
  try { await openTrail(slug,module); syncHash(); warnMissingModule(raw); }
  catch(error){
    trail=null;dirty=false;syncPending();
    const missing=error.status===404;
    root.replaceChildren(el('section',{className:'panel'},el('h1',{},missing?'Trilha não encontrada':'Não foi possível abrir a trilha'),el('p',{className:'muted'},missing?'A trilha pode ter sido excluída ou o link está incorreto.':error.message),el('a',{href:productsHref(),className:'button'},'Voltar para Produtos')));
    announceCrumb(slug);
    if(!missing)tell(error.message,true);
  }
}
