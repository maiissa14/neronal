'use strict';
/* ===== Utils ===== */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* chaîne placée entre apostrophes dans un onclick/onchange : le navigateur décode &#39; avant d'exécuter, il faut aussi échapper pour JavaScript */
const jsa=s=>esc(String(s??'').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/[\r\n\u2028\u2029]+/g,' '));
/* Nettoyage de l'état (saisie, import, Drive, IA) : aucun libellé ne peut ouvrir une balise ni sortir d'un attribut.
   Les textes libres (cartes, notes, cours convertis, messages) restent intacts : ils sont échappés à l'affichage. */
const RAW_KEYS=new Set(['q','a','md','tex','desc','notes','resources','cond','txt','scripts']);
const ID_KEYS=new Set(['id','k','s','cid','rid','eid','sk','ei','goal','edt','goals','subjects','colors','cs','cards']);
const QUOTE_KEYS=new Set(['set','subjects','col','color','accent','colors','cat','sjn','group','name']);
const URL_KEYS=new Set(['u','img','mdUrl','link']);
function cleanStr(v,key,isId,q){
  let r=v.replace(/<(?=[a-zA-Z\/!?]|$)/g,'‹');
  if(q||isId)r=r.replace(/"/g,'”');
  if(isId)r=r.replace(/['\\`]/g,'');
  if(URL_KEYS.has(key)&&/^(javascript|data|vbscript):/i.test(r.replace(/[\u0000-\u0020]/g,'')))r='';
  return r}
function cleanState(o,key='',path='',q=false){
  if(!o||typeof o!=='object')return o;
  const arr=Array.isArray(o);
  for(const k of Object.keys(o)){
    const name=arr?key:k;let v=o[k];
    const raw=!arr&&(RAW_KEYS.has(k)||(k==='t'&&/^(chat|mem|instr)\./.test(path))||(k==='n'&&/^cs\./.test(path)));
    const quote=q||QUOTE_KEYS.has(name);
    if(!raw){
      if(typeof v==='string'){const c=cleanStr(v,name,ID_KEYS.has(name)&&!(name==='subjects'||name==='colors'),quote);if(c!==v)o[k]=v=c}
      else cleanState(v,name,path+k+'.',quote)}
    if(!arr){const nk=cleanStr(k,'',key==='cs'||key==='cards'||key==='colors',false);if(nk!==k){o[nk]=o[k];delete o[k]}}}
  return o}
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const P=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=P(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((P(b)-P(a))/864e5);
const TODAY=()=>iso(new Date());
const DOW=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
const MON=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const MONL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const fmt=s=>{if(!s)return'';const d=P(s);return DOW[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]};
const fmtY=s=>{if(!s)return'';const d=P(s);return DOW[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()};
const mondayOf=s=>{const d=P(s);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)};
const tmin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null};/* heure absente ou illisible : null */
const mt=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const dur=m=>m>=60?(Math.floor(m/60)+'h'+(m%60?pad(m%60):'')):m+' min';
const ICON={
 loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 book:'<path d="M4 4h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-1 .2V21a2 2 0 0 1 2-2h5z"/>',
 pen:'<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>',
 flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 loop:'<path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 cloud:'<path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 chk:'<path d="M5 12l5 5 9-10" stroke-width="3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
 leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/>',
 bag:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
 dot:'<circle cx="12" cy="12" r="2.5"/>'
};
const ic=(n,w)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.8}" stroke-linecap="round" stroke-linejoin="round">${ICON[n]||''}</svg>`;
const CHK=ic('chk');

/* ===== Constants ===== */
const STAGES=[['c','Cours appris'],['e','Exercices effectués'],['v','Révisions réalisées'],['a','Annales traitées'],['m','Chapitre maîtrisé']];
/* travail prévu ou fait sur un chapitre. « learn » et « class » ne servent plus qu'à l'historique : un chapitre à apprendre est planifié
   une seule fois (date du chapitre + horaire), un cours en classe est un événement */
const SESS=[['learn','Apprendre'],['suite','Apprendre (suite)'],['class','Cours en classe'],['rev','Réviser'],['mem','Flashcards'],['exo','Exercices'],['ann','Annales'],['err','Correction d’erreurs']];
const sesName=k=>(SESS.find(x=>x[0]===k)||[0,'Séance'])[1];
const RST=[['','À faire'],['started','Commencé'],['done','Terminé'],['corrected','Corrigé'],['redo','À refaire']];
const MODS=[['dash','Tableau de bord','home'],['cal','Calendrier','cal'],['study','Planning','book'],['js','Mes révisions','book'],['conv','Convertisseur','pen'],['anki','Flashcards','book'],['stage','Stages','cal'],['ex','Exercices','pen'],['res','Ressources','book'],['goals',(window.goalsLabel?goalsLabel():'Objectifs'),'flag'],['tasks','Tâches et projets','list'],['rout','Routines et habitudes','loop'],['stats','Suivi et statistiques','chart'],['ai','Assistant','cloud'],['set','Paramètres','gear']];
const DEFAULT_SET={theme:'dark',accent:'#8e8e93',perDay:3,chapRhythm:'jour',perWeek:5,examLead:14,fichesWhen:'veille',fichesTodo:['ecrire'],chapMin:60,dayMax:480,startHour:7,
 colors:{perso:'#a1a1a8'},
 mods:MODS.map(m=>m[0]),
 prios:['Basse','Normale','Haute','Urgente'],
 cats:[['Études','#2f7cf6'],['Administration','#f08a24'],['Rendez-vous','#30a46c'],['Projets','#8e5bd8'],['Langues','#e660a8'],['Bien-être','#30a46c'],['Vie personnelle','#a1a1a8']],
 methods:[{id:'J',name:'Méthode des J (J1 à J90)',days:[1,3,5,7,10,14,30,60,90]},{id:'S',name:'Espacement classique (J1, J3, J7, J14, J30)',days:[1,3,7,14,30]},{id:'N',name:'Aucune révision automatique',days:[]}],
 method:'J',rem:[{o:0,t:'09:00'}],aiOn:true};
const SUBJ={};
const SUBJ_ORDER=[];
/* ===== State ===== */
let DATA=null,S=null,UNDO=[],REDO=[],view='dash',tab={},modal=null,dbx=null,dbStatus='enregistré sur cet appareil';
const LS='espace_v1';
function freshState(){
  const cs={};
  for(const[id,d]of Object.entries(DATA.plan))cs[id]={d};
  const t=TODAY();
  const __s={v:1,set:JSON.parse(JSON.stringify(DEFAULT_SET)),cs,res:{},custom:[],sessions:[],revdone:{},tasks:[],events:[],
   deadlines:[],
   goals:[],
   routines:[],errors:[],annales:[],moodle:[],objectives:[],eco:[],remDone:{},pauses:[],mem:[],instr:[],chat:[],hist:[],planInit:true,lastSnap:0};
  return window.PERSONALIZE?window.PERSONALIZE(__s,window.getProfile()):__s;
}
/* copie exacte de ce que cet onglet a lu ou écrit en dernier : si le stockage diffère, un autre onglet (ou une restauration) a écrit */
let lastRaw=null;
function load(mem){
  let raw=mem||null;try{lastRaw=localStorage.getItem(LS);raw=raw||lastRaw}catch(e){}
  if(raw){try{S=JSON.parse(raw)}catch(e){S=null}}
  if(!S)S=freshState();
  S.set=Object.assign({},DEFAULT_SET,S.set);S.set.colors=Object.assign({},DEFAULT_SET.colors,S.set.colors);
  for(const k of ['sessions','tasks','events','custom','deadlines','goals','routines','errors','annales','moodle','objectives','eco','pauses','mem','instr','chat','hist'])if(!S[k])S[k]=[];
  for(const k of ['cs','res','revdone','remDone'])if(!S[k])S[k]={};
  cleanState(S);
}
/* reprend ce qu'un autre onglet a enregistré, avant d'écrire par-dessus */
function adoptOtherTab(){
  let raw;try{raw=localStorage.getItem(LS)}catch(e){return false}
  if(raw===lastRaw)return false;
  if(raw===null){location.reload();return true}/* données effacées ailleurs */
  let o;try{o=JSON.parse(raw)}catch(e){return false}
  lastRaw=raw;S=o;UNDO=[];REDO=[];load0();return true}
function syncTabs(){
  if(!S||!adoptOtherTab())return;
  if(rv){rv.order=null;fcDraw()}
  const open=[...document.querySelectorAll('dialog[open]')];/* ces fenêtres visent les anciennes données */
  if(open.length){open.forEach(d=>d.closeNow?d.closeNow():d.close());toast('Mis à jour depuis un autre onglet')}
  if(!modal&&!(document.activeElement&&document.activeElement.matches('input,textarea,select')))render()}
let saveT=null;
let synced=false;
function persist(){
  S.savedAt=Date.now();
  convertWork();window.syncExo&&syncExo();cleanState(S);
  try{const json=JSON.stringify(S);localStorage.setItem(LS,json);lastRaw=json;storageAlert(false)}catch(e){
    /* place manquante : les points de restauration cèdent leur place, puis on réessaie */
    try{for(const x of snaps())localStorage.removeItem(x.k);localStorage.removeItem(LS+'_snaps');const json=JSON.stringify(S);localStorage.setItem(LS,json);lastRaw=json;storageAlert(false)}
    catch(_){setStat('Stockage du navigateur plein ou bloqué : exporte une sauvegarde.');storageAlert(true)}}
  clearTimeout(saveT);saveT=setTimeout(()=>{if(synced)mirror()},600);
  const now=Date.now();
  if(now-(S.lastSnap||0)>6*3600e3){S.lastSnap=now;snapshot()}
}
function storageAlert(on){let e=document.getElementById('stfull');if(!on){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.id='stfull';e.setAttribute('role','alert');e.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:10060;padding:12px 16px;border-radius:14px;background:#b42318;color:#fff';
    e.innerHTML='<b>Tes dernières modifications ne sont pas enregistrées</b> : le stockage du navigateur est plein ou bloqué. <button class="btn sm" data-a="export">Exporter une sauvegarde</button>';document.body.append(e)}}
function snapshot(){
  try{
    const idx=JSON.parse(localStorage.getItem(LS+'_snaps')||'[]');
    const key=LS+'_snap_'+Date.now();
    /* sans le texte des cours convertis : trop lourd à copier */
    localStorage.setItem(key,JSON.stringify({...S,docs:undefined}));idx.push(key);
    while(idx.length>3){try{localStorage.removeItem(idx.shift())}catch(e){}}
    localStorage.setItem(LS+'_snaps',JSON.stringify(idx));
  }catch(e){
    try{const idx=JSON.parse(localStorage.getItem(LS+'_snaps')||'[]');while(idx.length>1){localStorage.removeItem(idx.shift())}localStorage.setItem(LS+'_snaps',JSON.stringify(idx))}catch(_){}
  }
}
function snaps(){try{return JSON.parse(localStorage.getItem(LS+'_snaps')||'[]').map(k=>({k,t:+k.split('_').pop()})).reverse()}catch(e){return[]}}
function setStat(t){const e=$('#stat');if(e)e.textContent=t}
/* mutation with undo */
function mut(fn,label){
  if(adoptOtherTab()){render();toast('Modifié dans un autre onglet : refais ta dernière action');return}
  UNDO.push(JSON.stringify(S));if(UNDO.length>40)UNDO.shift();REDO=[];
  fn();
  if(label){S.hist.push({ts:Date.now(),t:label});if(S.hist.length>400)S.hist.splice(0,100)}
  persist();render();
}
function undo(){
  if(adoptOtherTab()){render();toast('Modifié dans un autre onglet : rien n’a été annulé');return}
  if(!UNDO.length){toast('Rien à annuler');return}
  REDO.push(JSON.stringify(S));S=JSON.parse(UNDO.pop());buildChapters();persist();render();toast('Action annulée')
}
function redo(){if(adoptOtherTab()){render();return}if(!REDO.length)return;UNDO.push(JSON.stringify(S));S=JSON.parse(REDO.pop());buildChapters();persist();render()}
let toastT=null;
function toast(t,undoBtn){
  let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';document.body.appendChild(e)}
  e.innerHTML='<span>'+esc(t)+'</span>'+(undoBtn?'<button data-a="undo">Annuler</button>':'');e.hidden=false;
  clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true},undoBtn?6000:2600)
}
/* best-effort server mirror (db capability) */
async function mirror(){
  if(!dbx)return;
  try{
    const json=JSON.stringify(S);const parts=[];
    for(let i=0;i<json.length;i+=180000)parts.push(json.slice(i,i+180000));
    await dbx.doc('backup/meta').set({n:parts.length,ts:Date.now(),len:json.length});
    for(let i=0;i<parts.length;i++)await dbx.doc('backup/p'+i).set({s:parts[i]});
    dbStatus='sauvegarde en ligne à '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  }catch(e){dbStatus='sauvegarde en ligne indisponible'}
  setStat(dbStatus)
}
async function fetchMirror(){
  if(!dbx)return null;
  const m=await dbx.doc('backup/meta').get();if(!m.exists)return null;
  const n=m.data().n;let s='';
  for(let i=0;i<n;i++){const d=await dbx.doc('backup/p'+i).get();if(!d.exists)return null;s+=d.data().s}
  return{json:s,ts:m.data().ts}
}

/* ===== Chapters ===== */
const CHS={};
function buildChapters(){
  for(const k in CHS)delete CHS[k];
  for(const c of DATA.chapters)CHS[c.id]=c;
  for(const c of S.custom)CHS[c.id]=c;
}
/* après une suppression (ou sur des données déjà abîmées) : plus rien ne doit viser un chapitre qui n'existe plus.
   Le travail fait reste dans l'historique, les séances seulement prévues disparaissent. */
function dropDangling(names={}){
  const gone=id=>!!id&&!CHS[id];
  S.sessions=S.sessions.filter(s=>!gone(s.cid)||s.done);
  for(const s of S.sessions)if(gone(s.cid)){s.note='Chapitre supprimé'+(names[s.cid]?' : '+names[s.cid]:'');s.cid=''}
  for(const L of [S.errors,S.tasks,S.events])for(const x of L)if(gone(x.cid))x.cid='';
  for(const d of S.docs||[])if(gone(d.ch))d.ch='';
  if(gone(ankiCh))ankiCh='';
  if(rv&&gone(rv.cid)){rv=null;fcDraw()}}
/* supprime les chapitres créés par la personne ; à appeler dans mut() */
function forgetChapters(ids){
  const names={};
  for(const id of ids){if(!CHS[id])continue;names[id]=chTitle(id);S.custom=S.custom.filter(c=>c.id!==id);delete CHS[id];delete S.cs[id]}
  dropDangling(names)}
const cst=id=>S.cs[id]||(S.cs[id]={});
const chTitle=id=>(S.cs[id]&&S.cs[id].t)||(CHS[id]?CHS[id].t:'Chapitre supprimé');
const chTheme=id=>(S.cs[id]&&S.cs[id].th!=null)?S.cs[id].th:(CHS[id]||{}).th;
const chSubjKey=id=>{const c=CHS[id];if(!c)return'';const o=S.cs[id]&&S.cs[id].s;if(o)return o;if(c.s==='pc')return c.sub==='chimie'?'chimie':'physique';return c.s};
const SK2G={};
const colOf=k=>S.set.colors[k]||'#888';
const chCol=id=>colOf(chSubjKey(id));
const SHORT={};
const SUBJ6=[];
const xSubj=()=>((typeof S!=='undefined'&&S&&S.subjects)||[]).map(x=>[x.k,x.name]);
const subjList=()=>SUBJ6.concat(xSubj().map(x=>x[0]));
function syncSubjects(){for(const k in SUBJ)delete SUBJ[k];SUBJ_ORDER.length=0;FOL.length=0;EXS.length=0;for(const x of(S.subjects||[])){EXS.push(x.k);SUBJ[x.k]=x.name;SK2G[x.k]=x.k;SHORT[x.k]=x.name.slice(0,2);if(!S.set.colors[x.k])S.set.colors[x.k]=x.col||'#5e8bff';const f=FOL.find(q=>q[0]===x.k);if(f)f[1]=x.name;else FOL.push([x.k,x.name]);if(!SUBJ_ORDER.includes(x.k))SUBJ_ORDER.push(x.k)}}
const chCode=id=>{const c=CHS[id];if(!c)return'?';if(c.custom)return c.code||'+';return(c.s==='pc'?'Ph':c.s==='maths'?'M':c.s==='si'?'SI':'I')+(c.extra?'+':c.n)};
const isRemoved=id=>S.cs[id]&&S.cs[id].rm;
const allIds=()=>once('ids',()=>Object.keys(CHS).filter(id=>!isRemoved(id))).slice();
const stMan=(id,k)=>!!(S.cs[id]&&S.cs[id].st&&S.cs[id].st[k]);
const stOf=(id,k)=>{if(k==='e'&&resList(id).length)return resList(id).every(exDone);
 if(k==='v'){const v=reviewsOf(id).filter(x=>x.d<=14);return stMan(id,'c')&&v.length>0&&v.every(x=>x.done)&&(!resList(id).length||exJ().filter(x=>x.id===id&&x.done).length>=3)}
 if(k==='m')return masteryOf(id)>=4;
 return stMan(id,k)};
/* une seule échelle : 0 à 5, calculée d'après le travail fait, sauf si la personne choisit elle-même */
function masteryAuto(id){return once('m'+id,()=>{if(!stMan(id,'c'))return 0;const p=[],avg=l=>l.length&&p.push(l.filter(Boolean).length/l.length);
 avg(resList(id).map(exDone));avg(reviewsOf(id).filter(r=>r.d<=14).map(r=>r.done));avg(((S.cards||{})[id]||[]).map(c=>c.st===3));
 return p.length?1+Math.round(4*p.reduce((a,b)=>a+b,0)/p.length):1})}
const masteryOf=id=>{const x=S.cs[id]||{};return +x.m||(x.st&&x.st.m?5:masteryAuto(id))};
const isDone=id=>stOf(id,'c');
const planned=id=>S.cs[id]&&S.cs[id].d||'';
function goalsOf(id){
  const x=S.cs[id];if(x&&x.g)return x.g;
  const c=CHS[id];if(c.custom)return c.goals||[];
  const g=[];const o=c.o||'';
  return g;
}
const methodOf=id=>{const m=(S.cs[id]&&S.cs[id].meth)||S.set.method;return S.set.methods.find(x=>x.id===m)||S.set.methods[0]};
/* resources */
function resList(id){return once('l'+id,()=>resList0(id))}
function resList0(id){
  const c=CHS[id];const out=[];if(!c)return out;
  (c.res||[]).forEach((g,gi)=>g[2].forEach((l,k)=>out.push({rid:id+'|'+gi+'|'+k,g:g[0],t:g[1],l,gi,k})));
  const x=S.cs[id];if(x&&x.xr)x.xr.forEach(r=>out.push({rid:id+'|x|'+r.id,g:r.g||'Ajout perso',t:r.t||'exos',l:r.l,x:1,r}));
  return out;
}
const rS=rid=>(S.res[rid]&&S.res[rid].s)||'';
const rDone=rid=>{const s=rS(rid);return s==='done'||s==='corrected'};
function chProgress(id){const l=resList(id);const d=l.filter(r=>rDone(r.rid)).length;return[d,l.length]}
/* sessions & reviews */
/* pendant le dessin d'une page rien ne change : les calculs lourds (révisions, exercices) ne sont faits qu'une fois */
let RC=null;
const once=(k,f)=>{if(!RC)return f();if(!RC.has(k))RC.set(k,f());return RC.get(k)};
const sesOf=id=>RC?once('ses',()=>{const m={};for(const s of S.sessions)(m[s.cid]??=[]).push(s);return m})[id]||[]:S.sessions;
/* point de départ des J : seulement ce qui a réellement eu lieu, selon le choix fait au questionnaire */
function firstLearn(id){if(!stMan(id,'c'))return;/* on ne révise que ce qui est appris */const t=TODAY(),mode=S.set.jStart||'premier';
  const learn=sesOf(id).filter(s=>s.cid===id&&s.type==='learn'&&s.done);
  const cls=sesOf(id).filter(s=>s.cid===id&&s.type==='class'&&s.done).concat(S.events.filter(e=>e.cid===id&&e.date&&e.date<t));
  let l=mode==='lecture'?learn:mode==='cours'?(cls.length?cls:learn):learn.concat(cls);
  return l.sort((a,b)=>a.date<b.date?-1:1)[0]}
function reviewsOf(id){return once('r'+id,()=>reviewsOf0(id)).map(x=>({...x}))}
function reviewsOf0(id){
  const f=firstLearn(id);if(!f)return[];
  const days=methodOf(id).days;if(!days.length)return[];
  const out=[];let shift=0;
  days.forEach((d,i)=>{
    const key=id+'|'+d;const done=S.revdone[key];
    let due=addD(f.date,d+shift);
    if(done){out.push({d,key,due,done});const gap=i+1<days.length?days[i+1]-d:0;shift=Math.max(shift,diff(f.date,done)-d);return}
    out.push({d,key,due,done:''});
  });
  // recalc: if previous done late, shift the next ones from done date
  let last=null;
  out.forEach((r,i)=>{if(r.done){last=r}else if(last){const gap=r.d-last.d;const nd=addD(last.done,gap);if(nd>r.due)r.due=nd}});
  return out;
}
function dueReviews(upTo){
  const t=upTo||TODAY();const o=[];
  for(const id of allIds())for(const r of reviewsOf(id))if(!r.done&&r.due<=t)o.push({id,...r});
  return o.sort((a,b)=>a.due<b.due?-1:1);
}
/* occurrences for recurring items */
function occurs(it,date){
  const d0=it.date||it.start;if(!d0)return false;
  if(date<d0)return false;
  const r=it.rec;
  if(!r||!r.f)return date===d0;
  if(r.end&&date>r.end)return false;
  if(it.skip&&it.skip.includes(date))return false;
  const n=diff(d0,date);const ev=Math.max(1,r.every||1);
  if(r.f==='daily')return n%ev===0;
  if(r.f==='weekly'){const dw=P(date).getDay();const days=(r.days&&r.days.length)?r.days:[P(d0).getDay()];if(!days.includes(dw))return false;if(ev===1)return true;const wk=Math.round(diff(mondayOf(r.from||d0),mondayOf(date))/7);return((wk%ev)+ev)%ev===0}
  if(r.f==='monthly'){const a=P(d0),b=P(date),m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();
    return m%ev===0&&b.getDate()===Math.min(a.getDate(),new Date(b.getFullYear(),b.getMonth()+1,0).getDate())}
  return false;
}
/* cours en classe : horaire fixe, jamais « à faire » */
const isClass=e=>!!(e&&(e.cls||e.edt||e.sk||(e.rec&&e.rec.f==='weekly'&&e.cat==='Études')));
const KIC={rev:'🔁',mem:'🃏',exo:'✏️',ann:'✏️',err:'✏️',learn:'📘',suite:'📘'};
const kindIc=i=>i.k==='ch'?'📘 ':i.k==='jn'?'🔁 ':i.k==='ses'?(KIC[i.ty]||'')+' ':i.k==='ev'&&i.cls?'🎓 ':i.k==='rt'?'☀️ ':'';
/* un travail n'existe qu'une fois. Une « découverte » prévue devient la date et l'heure du chapitre, un cours en classe devient un événement,
   et les horaires posés suivent toujours leur élément. Appelé à chaque enregistrement : aucune page ne peut diverger. */
function convertWork(){
  const slot=(d,k,st,dur)=>{if(st!=null)((S.slots??={})[d]??={})[k]={st,dur}};
  S.sessions=S.sessions.filter(s=>{
    if(s.type==='class'){const m=tmin(s.start),sk=s.cid?chSubjKey(s.cid):'';S.events.push({id:'c'+s.id,cls:1,t:'Cours de '+(SUBJ[sk]||'classe')+(s.cid?' · '+chTitle(s.cid):''),type:'event',date:s.date,start:s.start||'',end:m!=null?mt(Math.min(1439,m+(s.dur||60))):'',cat:'Études',notes:s.note||'',cid:s.cid||'',sk,sjn:SUBJ[sk]||'',rec:null});return false}
    if(s.type!=='learn'||s.done)return true;
    if(!s.cid||!CHS[s.cid]){s.type='rev';return true}
    if(stMan(s.cid,'c')){s.type='rev';return true}
    const d=planned(s.cid);if(d&&d!==s.date&&S.slots&&S.slots[d]&&S.slots[d][s.cid]){s.type='suite';return true}
    cst(s.cid).d=s.date;slot(s.date,s.cid,tmin(s.start),s.dur||60);return false});
  S.events=S.events.filter(e=>{if(e.type!=='task')return true;const a=tmin(e.start),b=tmin(e.end);S.tasks.push(newTask({t:e.t,date:e.date||'',time:e.start||'',est:a!=null&&b>a?b-a:30,cat:e.cat||'Études',notes:e.notes||'',rec:e.rec||null}));return false});
  if(!S.wkV){S.wkV=1;for(const s of S.sessions)if(s.type==='learn'&&s.cid&&CHS[s.cid]&&!stMan(s.cid,'c')){const x=cst(s.cid);(x.st=x.st||{}).c=1;x.cd=x.cd||s.date}}
  for(const r of S.routines)if(!(r.steps||[]).length)r.steps=[{id:uid(),t:r.name||'Fait'}];
  for(const d of Object.keys(S.slots||{}))for(const k of Object.keys(S.slots[d])){let to=d;
    if(!k.includes(':')){if(CHS[k]&&!stMan(k,'c'))to=planned(k)}
    else if(k.startsWith('t:')){const x=S.tasks.find(q=>q.id===k.slice(2));if(!x)to='';else if(!(x.rec&&x.rec.f)&&x.status!=='done'){if(!x.date)x.date=d;to=x.date}}
    else if(k.startsWith('j:')&&S.jmove&&S.jmove[k.slice(2)]&&!S.revdone[k.slice(2)])to=S.jmove[k.slice(2)];
    if(to===d)continue;const v=S.slots[d][k];delete S.slots[d][k];if(to&&!(S.slots[to]&&S.slots[to][k]))slot(to,k,v.st,v.dur)}}
function dayItems(date){
  const o=[];
  for(const id of allIds()){if(planned(id)===date)o.push({k:'ch',id,t:chTitle(id),col:chCol(id),done:isDone(id),all:1})}
  for(const s of S.sessions)if(s.date===date){const st=tmin(s.start);o.push({k:'ses',id:s.id,t:sesName(s.type)+' · '+(s.cid&&CHS[s.cid]?chTitle(s.cid):(s.note||'')),ty:s.type,sub:sesName(s.type),col:s.cid&&CHS[s.cid]?chCol(s.cid):colOf('perso'),st,en:st!=null?st+(s.dur||60):null,all:st==null,done:s.done})}
  for(const e of S.events)if(occurs(e,date))o.push({k:'ev',id:e.id,t:e.t,col:e.sk&&S.set.colors[e.sk]?S.set.colors[e.sk]:catCol(e.cat),st:tmin(e.start),en:e.end?tmin(e.end):(tmin(e.start)!=null?tmin(e.start)+60:null),all:!e.start,cls:isClass(e),sub:isClass(e)?'Cours en classe':e.type==='rdv'?'Rendez-vous':e.type==='pause'?'Pause':'Événement'});
  for(const t of S.tasks)if(t.date&&occurs(t,date)){const dn=t.rec&&t.rec.f?(t.rd&&t.rd[date]):t.status==='done';o.push({k:'task',id:t.id,t:t.t,col:catCol(t.cat),done:!!dn,st:tmin(t.time),en:tmin(t.time)!=null?tmin(t.time)+(t.est||30):null,all:!t.time,sub:'Tâche'})}
  for(const t of S.tasks)if(t.due===date&&t.status!=='done'&&!(t.rec&&t.rec.f)&&t.date!==date)o.push({k:'due',id:t.id,t:'Limite : '+t.t,col:'#e5484d',all:1,sub:'Échéance de tâche'});
  for(const f of(S.fcLog||[]))if(f.date===date&&CHS[f.cid]){const st=tmin(f.start);o.push({k:'fc',id:f.cid,t:'Flashcards · '+chTitle(f.cid),sub:'Flashcards',col:chCol(f.cid),st,en:st+Math.max(15,f.dur||0),done:false})}
  for(const d of S.deadlines)if(d.date===date)o.push({k:'dl',id:d.id,t:d.t,col:'#e5484d',all:1,sub:'Échéance',st:tmin(d.time),en:d.end?tmin(d.end):null,done:d.done,rel:d.rel,ol:1});
  /* révisions J du jour, regroupées : visibles dans toutes les vues du calendrier */
  {const t=TODAY(),l=allJ().filter(x=>!x.done&&(date===t?x.due<=t:x.due===date)&&!(S.slots&&S.slots[date]&&S.slots[date]['j:'+x.key]));
   if(l.length&&date>=t)o.push({k:'jn',id:'jn',n:l.length,t:l.length+' à réviser : '+l.slice(0,4).map(x=>chTitle(x.id)).join(', ')+(l.length>4?'…':''),col:chCol(l[0].id),all:1,sub:'Réviser'})}
  for(const r of S.routines)if(routineOn(r,date))o.push({k:'rt',id:r.id,t:r.name,col:colOf('perso'),all:!r.time,st:tmin(r.time),en:tmin(r.time)!=null?tmin(r.time)+30:null,done:routineDone(r,date),sub:'Routine'});
  const sl=(S.slots&&S.slots[date])||{},used=new Set(),SK={ch:'',task:'t:',ev:'e:',dl:'d:',rt:'r:',ses:'s:'};
  for(const i of o){if(!(i.k in SK))continue;const k=SK[i.k]+i.id,v=sl[k];if(!v)continue;used.add(k);i.st=v.st;i.en=v.st+v.dur;i.all=false;i.slot=k}
  for(const k in sl){if(used.has(k))continue;const v=sl[k];let t='',col='#888',id='';
   if(k.startsWith('j:')){const[c,dd]=k.slice(2).split('|');if(!CHS[c])continue;id=c;t='Révision J'+dd+' · '+chTitle(c);col=chCol(c)}
   else if(k.startsWith('l:')){const c=k.slice(2);if(!CHS[c])continue;id=c;t='Fiche LaTeX · '+chTitle(c);col=chCol(c)}
   else if(k.startsWith('e:')&&SUBJ[k.slice(2)]){t='Exercices '+SUBJ[k.slice(2)];col=colOf(k.slice(2))}
   else continue;
   o.push({k:'slot',id,t,col,st:v.st,en:v.st+v.dur,all:false,slot:k,sub:'Créneau'})}
  return o;
}
const catCol=c=>(S.set.cats.find(x=>x[0]===c)||[0,'#a1a1a8'])[1];
function routineOn(r,date){
  if(r.start&&date<r.start)return false;
  const ev=Math.max(1,r.every||1);
  if(ev>1){const a=r.start||date;const n=diff(a,date);
    if(r.freq==='weekly'){const wk=Math.round(diff(mondayOf(r.wfrom||a),mondayOf(date))/7);if(((wk%ev)+ev)%ev!==0)return false}
    else if(n%ev!==0)return false}
  if(r.freq==='weekly')return(r.days||[]).includes(P(date).getDay());
  return true;
}
const routineDone=(r,date)=>{const l=(r.log||{})[date]||{};return r.steps.length>0&&r.steps.every(s=>l[s.id])};
/* progress */
function progress(filter){
  const ids=allIds().filter(filter||(()=>true));
  const done=ids.filter(isDone).length,mast=ids.filter(id=>stOf(id,'m')).length;
  return{n:ids.length,done,mast};
}
function planDays(){return Object.entries(S.cs).filter(([id,x])=>x.d&&CHS[id]&&!x.rm)}
/* distribution helpers */
function isPause(d){return S.pauses.includes(d)}
function nextFree(d){while(isPause(d))d=addD(d,1);return d}
function distribute(ids,start,per){
  const free=x=>{for(let i=0;i<800&&(isPause(x)||PLAN.hours(S,x)===0);i++)x=addD(x,1);return x};
  let d=free(start),n=0;
  for(const id of ids){if(n>=per){d=free(addD(d,1));n=0}cst(id).d=d;n++}
  return d;
}

/* ===== View helpers ===== */
const sel=(name,opts,val,extra='')=>`<select name="${name}" ${extra}>${opts.map(o=>{const[v,l]=Array.isArray(o)?o:[o,o];return`<option value="${esc(v)}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
const fld=(l,h)=>`<label class="f"><span>${l}</span>${h}</label>`;
const inp=(n,v,t='text',x='')=>`<input type="${t}" name="${n}" value="${esc(v)}" ${x}>`;
const bar=(p,c)=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%;background:${c||'var(--ac)'}"></i></div>`;
function ring(p,c){const r=40,L=2*Math.PI*r;return`<div class="ring"><svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--bg3)" stroke-width="9"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${c||'var(--ac)'}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(L*p/100).toFixed(1)} ${L}" transform="rotate(-90 50 50)"/></svg><b>${Math.round(p)}%</b></div>`}
const pct=(a,b)=>b?a*100/b:0;
const relPill=r=>''
const cdown=d=>{const n=diff(TODAY(),d);return n===0?'aujourd’hui':n===1?'demain':n<0?'il y a '+(-n)+' j':'J-'+n};
function chk(on,act,id,cls=''){return`<button class="chk ${on?'on':''} ${cls}" data-a="${act}" data-id="${esc(id)}" aria-label="cocher">${CHK}</button>`}
function chRow(id,o={}){
  const[rd,rt]=chProgress(id);const p=planned(id);const late=p&&p<TODAY()&&!isDone(id);
  const m=masteryOf(id);
  return`<div class="li ${isDone(id)?'done':''}">${chk(isDone(id),'togc',id)}<span class="cid" style="background:${chCol(id)}">${chCode(id)}</span>
  <button class="tt btn ghost" style="text-align:left;padding:2px 4px" data-a="fiche" data-id="${id}">${esc(chTitle(id))}</button>
  ${o.nodate?'':`<span class="tag ${late?'late':''}">${p?fmt(p):'non planifié'}</span>`}
  ${rt?`<span class="tag">${rd}/${rt}</span>`:''}${m?`<span class="pill">maîtrise ${m}/5</span>`:''}
  ${o.move?`<button class="btn sm" data-a="movech" data-id="${id}">Déplacer</button>`:''}</div>`}
function itemChip(it,date){
  const cls=it.done?'cdn':'';const st=it.ol?'':`background:${it.col}`;
  const act=it.k==='jn'?'jday':it.k==='due'?'edittask':it.k==='slot'?(it.id?'fiche':'goday'):it.k==='ch'||it.k==='fc'?'fiche':it.k==='ses'?'editses':it.k==='ev'?'editev':it.k==='task'?'edittask':it.k==='dl'?'editdl':'rtday';
  const drag=it.k==='ch'?`draggable="true" data-drag="ch:${it.id}"`:it.k==='task'?`data-drag="t:${it.id}"`:'';
  return`<button class="chip ${it.ol?'ol':''} ${cls}" style="${st}" data-a="${act}" data-id="${it.id}" data-date="${date}" ${drag} title="${esc(it.t)}">${kindIc(it)}${it.k==='ch'?'<b>'+chCode(it.id)+'</b>':''}${it.st!=null&&!it.all?mt(it.st)+' ':''}${esc(it.t)}</button>`}

