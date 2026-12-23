/* Colle entre l'appli d'origine et les services statiques : sauvegarde complète, rappels d'export,
   réglages IA, protection du stockage, accessibilité. Chargé après le script principal. */
(function(){
'use strict';
const day=864e5;
const fmtD=t=>t?new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'jamais';

/* ---------- apparence : texte, contraste, IA cachée pour les mineurs ---------- */
const _at=applyTheme;
function mixHex(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function lum(h){return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0)}
function applyBg(r,s){const keys=['--bg','--bg2','--bg3','--glass','--fg2','--fg3'];
  let b=s.bg;if(b&&window.BGS&&BGS[b]){b=BGS[b][0]}
  const sysDark=matchMedia('(prefers-color-scheme: dark)').matches,want=s.theme==='auto'?(sysDark?'dark':'light'):s.theme;
  /* le thème choisi prime : un fond personnalisé de l'autre famille est ignoré */
  if(/^#[0-9a-f]{6}$/i.test(b||'')&&(lum(b)<.4?'dark':'light')!==want)b='';
  let U=s.fxu||{};if(!s.fx)s.fx={};
  /* 3 couleurs du fond animé réglées pour l'autre mode (ex. noires alors que le thème est clair) : ignorées pour ce mode */
  if(/^#[0-9a-f]{6}$/i.test(U.bg||'')&&(lum(U.bg)<.4?'dark':'light')!==want){U={};if(/^#[0-9a-f]{6}$/i.test(s.fx.bg||'')&&(lum(s.fx.bg)<.4?'dark':'light')!==want)s.fx={}}Object.keys(U).forEach(k=>{if(/^#[0-9a-f]{6}$/i.test(U[k]||'')&&s.fx[k]!==U[k])s.fx[k]=U[k]});
  if(!/^#[0-9a-f]{6}$/i.test(b||'')){keys.forEach(k=>r.style.removeProperty(k));if(s.bgFx){['bg','ink'].forEach(k=>{if(U[k])s.fx[k]=U[k];else delete s.fx[k]});s.bgFx=0;window.fxApply&&fxApply()}return}
  const dark=lum(b)<.4;
  const ink=dark?mixHex(b,'#ffffff',.85):mixHex(b,'#000000',.8),nb=U.bg||b,ni=U.ink||ink;
  if(s.fx.bg!==nb||s.fx.ink!==ni||!s.bgFx){s.fx.bg=nb;s.fx.ink=ni;s.bgFx=1;window.fxApply&&fxApply()}r.setAttribute('data-theme',dark?'dark':'light');
  const up=dark?'#ffffff':'#000000';
  r.style.setProperty('--bg',b);r.style.setProperty('--bg2',dark?mixHex(b,up,.06):mixHex(b,'#ffffff',.55));
  r.style.setProperty('--bg3',mixHex(b,up,dark?.12:.07));
  if(dark&&b.toLowerCase()==='#000000'){r.style.removeProperty('--fg2');r.style.setProperty('--fg3','#8a8a92')}else if(dark){r.style.setProperty('--fg2',mixHex(b,'#ffffff',.66));r.style.setProperty('--fg3',mixHex(b,'#ffffff',.56))}else{r.style.setProperty('--fg2',mixHex(b,'#000000',.64));r.style.setProperty('--fg3',mixHex(b,'#000000',.57))}
  r.style.setProperty('--glass',dark?mixHex(b,'#ffffff',.08)+'b8':mixHex(b,'#ffffff',.4)+'b8')}
window.__applyBg=applyBg;window.__lum=lum;window.__mix=mixHex;
applyTheme=function(){_at();const r=document.documentElement,s=S.set||{};
  applyBg(r,s);window.fxApply&&fxApply();
  r.classList.toggle('big',s.textSize==='big');r.classList.toggle('hc',!!s.contrast);
  r.classList.toggle('noai',!window.aiVisible());r.classList.toggle('nobrain',s.brain3d===false)};
const st=document.createElement('style');st.textContent=`
html.big{zoom:1.12}
html.hc .mut,html.hc .tiny,html.hc .sub,html.hc .sm{color:var(--fg)!important;opacity:1!important}
html.nobrain #brainslot{display:none}
html.hc{--line:rgba(128,128,128,.55)}
html.noai [data-acc="conv"],html.noai [data-a="aibilan"]{display:none!important}
.lk-card input[type=password],.lk-card input[type=text]{width:100%;padding:9px 11px}
`;document.head.append(st);

/* ---------- sauvegarde complète (état + fichiers) ---------- */
window.doExport=async function(){
  try{const o=await buildBackup();const json=JSON.stringify(o);
    await (await appSvc.use('downloads')).save({filename:'espace-revisions-'+TODAY()+'.json',data:json});
    markExport();toast('Sauvegarde téléchargée. Garde le fichier en lieu sûr.');if(view==='set'||view==='dash')render()}
  catch(e){toast('Export impossible : '+(e.message||'erreur'))}};
ACT.doimport=function(){
  const f=($('#impf')||{}).files&&$('#impf').files[0];
  const go=async txt=>{try{const o=JSON.parse(txt);let state;
    if(o&&o.app==='espace-revisions'){if(!await confirmDlg('Remplacer tes données actuelles ?','Le planning, les fichiers et les réglages actuels seront remplacés par ceux de la sauvegarde. Ta clé IA et ta connexion Google, propres à cet appareil, sont gardées.','Remplacer'))return;state=await restoreBackup(o)}
    else if(o&&o.set&&o.cs)state=o;else throw 0;
    window.__reloadState(state);toast('Sauvegarde importée')}catch(e){toast('Fichier invalide')}};
  if(f){const r=new FileReader();r.onload=()=>go(r.result);r.readAsText(f)}else go(($('#impt')||{}).value||'')};

/* ---------- rappel d'export ---------- */
function exportDue(){const n=(S.set||{}).backupEvery;if(!n)return false;
  const last=lastExport()||((getProfile()||{}).created||0);return Date.now()-last>n*day}
const dash0=VIEWS.dash;
VIEWS.dash=function(){
  const ban=exportDue()?`<div class="banner"><b>Pense à sauvegarder :</b> dernière sauvegarde ${esc(fmtD(lastExport()))}. Tes données sont seulement dans ce navigateur. <button class="btn sm" data-a="export">Exporter ma sauvegarde</button></div>`:'';
  return ban+dash0()};

/* ---------- carte Paramètres : données, IA ---------- */
const set0=VIEWS.set;
VIEWS.set=function(){
  const ai=aiVisible(),on=aiAvailable();
  const noAi=isAdult()&&!ai,aiOff=noAi?`<div class="card lk-card"><h2>IA (Gemini)</h2><div class="sm mut">Tu as choisi d’utiliser l’appli sans IA. Les fonctions IA sont masquées. Tu peux les activer quand tu veux : un guide t’explique comment créer ta clé gratuite (18 ans et plus).</div><div class="row" style="margin-top:8px"><button class="btn" data-a="aienable">Activer l’IA</button></div></div>`:'';
  const aiCard=ai?`<div class="card lk-card"><h2>IA (Gemini)</h2>
   <div class="sm mut">${on?'Connectée. Modèle : '+esc(geminiModel())+'. Les textes envoyés partent directement vers Google avec ta clé ; sur l’offre gratuite Google peut les utiliser pour améliorer ses produits. N’envoie rien de sensible.':'Non connectée. L’IA est facultative : l’appli fonctionne entièrement sans elle.'}</div>
   <ol class="sm mut" style="padding-left:20px"><li>Ouvre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--ac-t)">aistudio.google.com/apikey</a> et connecte-toi avec Google.</li><li>Clique sur « Créer une clé API », copie-la.</li><li>Colle-la ci-dessous. Réservé aux 18 ans et plus.</li></ol>
   <label class="row" style="gap:8px;font-size:14px;margin:6px 0"><input type="checkbox" id="kcons" ${(getProfile()||{}).aiConsent?'checked':''} style="width:20px;height:20px">Je comprends que l’offre gratuite de Google peut utiliser mes textes pour améliorer ses produits et que des personnes peuvent les lire.</label>
   ${!on&&window.aiKey&&aiKey()?'<div class="banner" style="margin:6px 0">Ta clé Gemini est toujours enregistrée sur cet appareil. Coche la case ci-dessous puis « Tester et enregistrer » pour la réactiver, sans la recoller.</div>':''}<input type="password" id="kin" value="${!on&&window.aiKey&&aiKey()?esc(aiKey()):''}" placeholder="${on?'Clé enregistrée (colle une nouvelle clé pour la remplacer)':'Colle ta clé Gemini'}" autocomplete="off">
   <div class="row" style="margin-top:8px"><button class="btn pri" data-a="keysave">Tester et enregistrer</button>${on?'<button class="btn" data-a="keydel">Supprimer ma clé</button>':''}</div>
   <div id="kmsg" class="tiny" style="margin-top:6px"></div>
   <div class="tiny">Ne partage pas ta clé et efface-la si tu utilises un ordinateur partagé.</div></div>`:'';
  const persisted=AppStorage.persisted;
  return set0()+`<div class="card" id="tourcard"><h2>Visite guidée</h2><div class="tiny">Un tour de toutes les pages, étape par étape. Tu peux tout revoir ou reprendre à une rubrique.</div><div class="row" style="margin-top:8px"><button class="btn pri" data-a="tour" data-s="">Tout revoir</button>${(window.TOUR_SECTIONS||[]).map(s=>`<button class="btn sm" data-a="tour" data-s="${s}">${s}</button>`).join('')}</div></div><div class="card" id="mydata"><h2>Mes données et leur sécurité</h2>
   <div class="sm">Dernière sauvegarde exportée : <b>${esc(fmtD(lastExport()))}</b>.</div>
   <div class="sm mut" style="margin-top:6px">Tout est gardé dans ton navigateur (réponses, planning, fichiers, clé). Tu retrouves tout en revenant avec le même navigateur sur le même appareil. Tu perds tout si tu vides les données du site, si tu changes d’appareil ou de navigateur, ou si <b>Safari sur iPhone</b> efface un site peu visité. Le fichier de sauvegarde est ta vraie protection : exporte-le régulièrement.</div>
   <div class="sm" style="margin-top:6px">Protection du stockage demandée au navigateur : <b>${persisted===true?'accordée':persisted===false?'non accordée (exporte souvent)':'inconnue'}</b>.</div>
   <div class="row" style="margin-top:8px"><button class="btn pri" data-a="export">Exporter ma sauvegarde</button><button class="btn" data-a="importbox">Importer une sauvegarde</button></div>
   <div class="row" style="margin-top:8px"><label class="row" style="gap:8px;font-size:14px">Rappel d’export <select data-c="bkev" style="padding:6px"><option value="7" ${S.set.backupEvery===7?'selected':''}>chaque semaine</option><option value="30" ${S.set.backupEvery===30?'selected':''}>chaque mois</option><option value="0" ${!S.set.backupEvery?'selected':''}>jamais</option></select></label></div></div>
  ${aiCard}${aiOff}<div class="card lk-card"><h2>Objectifs et concours</h2><div class="sm mut">${(getProfile()||{}).concours?'La partie concours est affichée dans la page Objectifs.':'La page Objectifs n’affiche pas la partie concours.'}</div><div class="row" style="margin-top:8px"><button class="btn" data-a="concours">${(getProfile()||{}).concours?'Masquer la partie concours':'Afficher la partie concours'}</button></div></div>
  <div class="card"><h2>Questionnaire et effacement</h2><div class="row"><button class="btn pri" data-a="editq">Modifier mes réponses</button><button class="btn" data-a="redoq">Refaire le questionnaire</button><button class="btn bad" data-a="wipeall">Effacer toutes mes données sur cet appareil</button></div><div class="tiny" style="margin-top:6px">« Modifier mes réponses » rouvre le questionnaire déjà rempli et n’efface rien : seuls tes changements sont appliqués. « Refaire le questionnaire » repart de zéro et remplace ton planning : exporte une sauvegarde avant.</div></div>`};
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.c==='bkev')mut(()=>{S.set.backupEvery=+el.value},'Rappel d’export')});
ACT.keysave=async function(){
  const m=$('#kmsg'),k=($('#kin')||{}).value.trim(),cons=($('#kcons')||{}).checked;
  if(!cons){m.textContent='Coche d’abord la case de compréhension.';return}
  if(!k){m.textContent='Colle ta clé.';return}
  const pg=window.__keyProg(m);
  try{const model=await geminiTest(k,pg);geminiSetKey(k);geminiSetModel(model);const p=getProfile()||{};p.aiConsent=Date.now();setProfile(p);toast('IA connectée');render()}
  catch(e){m.textContent='Échec : '+(e.message||'clé refusée')}};
ACT.keydel=function(){geminiSetKey('');const p=getProfile()||{};delete p.aiConsent;setProfile(p);SAMPLE=null;toast('Clé supprimée');render()};
ACT.redoq=async function(){
  if(!await confirmDlg('Refaire le questionnaire ?','Ton planning, tes cases cochées et tes fichiers seront remplacés. Exporte une sauvegarde avant si tu veux pouvoir revenir en arrière.','Refaire'))return;
  await wipe(false)};
ACT.wipeall=async function(){
  if(!await confirmDlg('Tout effacer sur cet appareil ?','Réponses, planning, fichiers et clé seront supprimés de ce navigateur. Cette action est définitive : exporte une sauvegarde avant.','Tout effacer'))return;
  await wipe(true)};
async function wipe(all){
  try{await AppFiles.clear()}catch(e){}
  /* lecteur de cours : ses copies de travail et ses réglages */
  for(const n of ['folio-library','folio-pages','folio-text'])try{indexedDB.deleteDatabase(n)}catch(e){}
  try{Object.keys(localStorage).filter(k=>k.startsWith('folio.')).forEach(k=>localStorage.removeItem(k))}catch(e){}
  for(const k of Object.keys(localStorage))if(k.startsWith('espace_')){if(!all&&(k==='espace_gemini_key'||k==='espace_gemini_model'||k==='espace_last_export'))continue;localStorage.removeItem(k)}
  try{sessionStorage.clear()}catch(e){}
  location.reload()}

/* ---------- appels depuis le questionnaire ---------- */
window.__applyAI=function(o){
  window.__mutState(()=>{
    S.instr.push({id:uid(),t:'Ton '+o.tone+', réponses '+o.len+'s, '+(o.vous==='Vous'?'vouvoiement':'tutoiement')+'.'});
    if(o.know)S.mem.push({id:uid(),t:o.know})},'Style de l’assistant')};
window.__aiProgram=async function(){
  const p=getProfile()||{},sm=await appSvc.use('sample');if(!sm)return;
  const A=p.A||{},lvl=A['2.1']||'',empty=S.subjects.filter(x=>!S.custom.some(c=>c.s===x.k));
  for(const sj of empty){
    try{const r=await sm.json('Propose la liste des chapitres du programme de la matière « '+sj.name+' », niveau « '+lvl+' » ('+(A['1.5']||'France')+'). Titres courts, dans l’ordre du programme, 8 à 25 titres. Réponds uniquement en JSON : {"chapters":["titre", ...]}',{label:'Chapitres proposés pour « '+sj.name+' »'});
      const L=(r.chapters||[]).map(x=>String(x).slice(0,120)).slice(0,30);
      window.__mutState(()=>{const si=S.subjects.indexOf(sj);L.forEach((t,n)=>{const id='C'+(si+1)+'_'+(n+1)+'_'+uid().slice(0,3);S.custom.push({id,s:sj.k,n:n+1,t,o:'',th:'',res:[],custom:1,ord:si*1000+n,goals:[(S.goals[0]||{}).id],code:(sj.name[0]||'?').toUpperCase()+(n+1)});S.cs[id]={s:sj.k}})},'Programme proposé par l’IA')}
    catch(e){}}};
window.__afterOnboarding=function(again){AppStorage.ask().then(()=>{if(view==='set')render()});setTimeout(()=>{try{render()}catch(e){}if(!again&&!(getProfile()||{}).tourDone)setTimeout(()=>window.startTour&&startTour(),400)},50)};
ACT.tour=function(el){const s=el&&el.dataset?el.dataset.s:'';setTimeout(()=>startTour(s||undefined),100)};


/* ---------- Objectifs liés : matières, chapitres, fichiers, tâches, projets, échéances ---------- */
const goals0=VIEWS.goals;
VIEWS.goals=function(){
  const html=goals0();const g=S.goals.find(x=>x.id===(tab.goals||{}).g)||S.goals[0];if(!g)return html;
  const ids=allIds().filter(id=>goalsOf(id).includes(g.id));
  const chFiles=ids.filter(id=>(S.files&&S.files[id]||[]).length);
  const k='goal:'+g.id,nT=S.tasks.filter(x=>x.goal===g.id).length,nD=S.deadlines.filter(x=>x.goal===g.id).length,RT=(S.routines||[]).filter(x=>x.goal===g.id);
  const card=`<div class="card" style="margin-top:12px"><div class="row"><h2 class="grow" style="margin:0">Relier à cet objectif</h2><button class="btn pri" data-a="lkopen" data-id="${esc(g.id)}">Choisir ce qui est relié</button></div>
   <div class="sm mut" style="margin-top:6px">${ids.length} chapitre(s) · ${nT} tâche(s) ou projet(s) · ${nD} échéance(s) · ${RT.length} routine(s) · ${(S.files&&S.files[k]||[]).length+chFiles.reduce((a,id)=>a+S.files[id].length,0)} fichier(s). Choisis ou crée une matière, des chapitres, des tâches, des échéances ou des routines.</div>
   ${RT.length?'<h3 style="margin-top:12px">Routines reliées</h3>'+RT.map(r=>{const p=window.__routPct?__routPct(r,7):null;return `<div class="row" style="gap:10px;align-items:center;margin:4px 0"><span class="grow">${esc(r.name)}</span><span class="tiny mut">7 derniers jours</span><span class="tag">${p==null?'–':p+' %'}</span></div><div style="height:4px;border-radius:2px;background:var(--bg3)"><div style="height:100%;width:${p||0}%;border-radius:2px;background:var(--ac)"></div></div>`}).join(''):''}
   <h3 style="margin-top:12px">Fichiers de l’objectif</h3>${media(k)||'<div class="mut sm">Aucun fichier pour l’instant.</div>'}${addM(k,'+ Fichier, photo ou vidéo')}
   ${chFiles.length?`<h3 style="margin-top:12px">Fichiers des chapitres reliés</h3>${chFiles.map(id=>`<div class="sm"><b>${esc(chCode(id)+' '+chTitle(id))}</b> : ${S.files[id].map(f=>/^(\/_blob\/|https:\/\/)/.test(f.u||'')?`<a href="${esc(f.u)}" target="_blank" rel="noopener" style="color:var(--ac-t)">${esc(f.n)}</a>`:esc(f.n)).join(', ')}</div>`).join('')}`:''}</div>`;
  const i=html.lastIndexOf('</div>');return i>0?html.slice(0,i)+card+html.slice(i):html+card};
ACT.lkopen=function(el){linkDlg(el.dataset.id)};window.__linkDlg=linkDlg;
window.goalLinksBlock=function(gid){const ids=allIds().filter(id=>goalsOf(id).includes(gid)),sk=[...new Set(ids.map(id=>chSubjKey(id)))],nT=S.tasks.filter(x=>x.goal===gid).length,nD=S.deadlines.filter(x=>x.goal===gid).length,nR=(S.routines||[]).filter(x=>x.goal===gid).length,nF=((S.files||{})['goal:'+gid]||[]).length;
  return '<div class="q" style="margin-top:14px"><b>Ce qui est relié à cet objectif</b><p class="mut" style="margin:4px 0 8px">'+sk.length+' matière(s) · '+ids.length+' chapitre(s) · '+nT+' tâche(s) · '+nD+' échéance(s) · '+nR+' routine(s) · '+nF+' fichier(s)</p><button type="button" class="btn" data-a="lkopen" data-id="'+esc(gid)+'">Ajouter ou retirer des liens</button></div>'};
function linkDlg(gid){
  const g=S.goals.find(x=>x.id===gid);if(!g)return;
  const d=dlg('<div id="lkb"></div>');d.style.width='min(640px,96vw)';const body=d.querySelector('#lkb');let q='',open=new Set();
  const on=id=>goalsOf(id).includes(gid);
  const setCh=(list,v)=>mut(()=>{for(const id of list){const x=cst(id),cur=goalsOf(id).slice();x.g=v?[...new Set([...cur,gid])]:cur.filter(z=>z!==gid)}},'Objectif relié');
  const draw=()=>{
    const all=allIds();
    body.innerHTML=`<h2 style="margin-top:0">Relier à « ${esc(g.name)} »</h2>
    <div class="row" style="gap:8px;align-items:center;margin-top:16px"><h3 style="margin:0" class="grow">Matières entières</h3><button type="button" class="btn sm" data-lknew="subj">+ Nouvelle matière</button></div>${S.subjects.map(s=>{const l=all.filter(id=>chSubjKey(id)===s.k),n=l.filter(on).length;return`<label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" data-k="subj" data-id="${s.k}" ${l.length&&n===l.length?'checked':''} ${l.length?'':'disabled'} style="width:20px;height:20px"><span class="dot" style="background:${colOf(s.k)}"></span><span class="grow">${esc(s.name)}</span><span class="tag">${n}/${l.length}</span></label>`}).join('')||'<div class="mut sm">Aucune matière.</div>'}
    <div class="row" style="gap:8px;align-items:center;margin-top:16px"><h3 style="margin:0" class="grow">Chapitres</h3><button type="button" class="btn sm" data-lknew="ch">+ Nouveau chapitre</button></div><input type="text" id="lkq" placeholder="Rechercher un chapitre" value="${esc(q)}" style="width:100%;padding:8px">
    ${S.subjects.map(s=>{const l=all.filter(id=>chSubjKey(id)===s.k).filter(id=>!q||(chCode(id)+' '+chTitle(id)).toLowerCase().includes(q.toLowerCase()));if(!l.length)return'';
      return`<details ${open.has(s.k)||q?'open':''} data-s="${s.k}"><summary>${esc(s.name)} <span class="tag">${l.filter(on).length}/${l.length}</span></summary>${l.slice(0,300).map(id=>`<label class="row" style="gap:8px;margin:3px 0"><input type="checkbox" data-k="ch" data-id="${esc(id)}" ${on(id)?'checked':''} style="width:18px;height:18px"><span class="grow sm">${esc(chCode(id)+' '+chTitle(id))}</span></label>`).join('')}</details>`}).join('')}
    <div class="row" style="gap:8px;align-items:center;margin-top:16px"><h3 style="margin:0" class="grow">Tâches et projets</h3><button type="button" class="btn sm" data-lknew="task">+ Nouvelle tâche</button></div>${S.tasks.filter(x=>!(x.rec&&x.rec.f)).slice(0,200).map(x=>`<label class="row" style="gap:8px;margin:3px 0"><input type="checkbox" data-k="task" data-id="${x.id}" ${x.goal===gid?'checked':''} style="width:18px;height:18px"><span class="grow sm">${esc(x.t)}</span><span class="tag">${esc(x.cat||'')}</span></label>`).join('')||'<div class="mut sm">Aucune tâche pour l’instant.</div>'}<div class="row" style="gap:8px;align-items:center;margin-top:16px"><h3 style="margin:0" class="grow">Routines</h3><button type="button" class="btn sm" data-lknew="rout">+ Nouvelle routine</button></div>${(S.routines||[]).map(r=>`<label class="row" style="gap:8px;margin:3px 0"><input type="checkbox" data-k="rout" data-id="${esc(r.id)}" ${r.goal===gid?'checked':''} style="width:18px;height:18px"><span class="grow sm">${esc(r.name)}</span><span class="tag">${r.time||''}</span></label>`).join('')||'<div class="mut sm">Aucune routine.</div>'}
    <h3>Échéances</h3>${S.deadlines.map(x=>`<label class="row" style="gap:8px;margin:3px 0"><input type="checkbox" data-k="dl" data-id="${x.id}" ${x.goal===gid?'checked':''} style="width:18px;height:18px"><span class="grow sm">${esc(x.t)}</span><span class="tag">${x.date?fmt(x.date):'sans date'}</span></label>`).join('')||'<div class="mut sm">Aucune échéance.</div>'}
    <h3 style="margin-top:16px">Fichiers de l’objectif</h3>${media('goal:'+gid)||'<div class="mut sm">Aucun fichier.</div>'}${addM('goal:'+gid,'+ Fichier, photo ou vidéo')}`};
  body.addEventListener('change',e=>{const el=e.target,k=el.dataset.k,id=el.dataset.id;if(!k)return;
    const keep=d.scrollTop;
    if(k==='subj'){setCh(allIds().filter(c=>chSubjKey(c)===id),el.checked)}
    else if(k==='ch')setCh([id],el.checked);
    else if(k==='task')mut(()=>{const t=S.tasks.find(x=>x.id===id);if(t)t.goal=el.checked?gid:''},'Tâche reliée');
    else if(k==='dl')mut(()=>{const t=S.deadlines.find(x=>x.id===id);if(t)t.goal=el.checked?gid:''},'Échéance reliée');
    else if(k==='rout')mut(()=>{const t=S.routines.find(x=>x.id===id);if(t)t.goal=el.checked?gid:''},'Routine reliée');
    draw();d.scrollTop=keep});
  body.addEventListener('input',e=>{if(e.target.id==='lkq'){q=e.target.value;const p=e.target.selectionStart;draw();const n=body.querySelector('#lkq');n.focus();n.setSelectionRange(p,p)}});
  body.addEventListener('click',e=>{const b=e.target.closest('[data-lknew]');if(!b)return;e.preventDefault();window.__lkNew(b.dataset.lknew,gid,()=>{if(d.open)draw();else linkDlg(gid)})});
  body.addEventListener('toggle',e=>{const s=e.target.dataset&&e.target.dataset.s;if(s)e.target.open?open.add(s):open.delete(s)},true);
  draw()}


/* ---------- Avis (sans serveur) : lien GitHub Discussions + rappel poli ---------- */
const AVIS_URL='https://github.com/maiissa14/neronal/discussions/categories/livre-d-or',AVIS_K='espace_avis';
const avis=()=>{try{return JSON.parse(localStorage.getItem(AVIS_K)||'{}')}catch(e){return{}}};
function avisDue(){const a=avis(),p=getProfile()||{};if(!p.created||((p.A||{})['1.2']==='Moins de 15 ans'))return false;
  if(a.s==='done'||a.s==='never'||(a.n||0)>=2)return false;
  if(Date.now()-p.created<day)return false;return !a.until||Date.now()>a.until}
const dash2=VIEWS.dash;
VIEWS.dash=function(){const ban=avisDue()?`<div class="banner"><b>Ton avis compte.</b> Si l’appli t’aide, dis-nous ce que tu en penses et ce qui manque. C’est facultatif. Les avis sont publics. <span class="tiny">${window.avisEnabled&&avisEnabled()?'Sur la page Avis (compte Google) ou sur GitHub (compte GitHub).':'Sur GitHub, avec ton compte GitHub.'}</span> ${window.avisEnabled&&avisEnabled()?'<button class="btn sm pri" data-a="avisgo">Page Avis</button> ':''}<a href="${AVIS_URL}" target="_blank" rel="noopener" class="btn sm" data-a="avisdone">Sur GitHub</a> <button class="btn sm" data-a="avislater">Plus tard</button> <button class="btn sm" data-a="avisno">Non merci</button></div>`:'';return ban+dash2()};
ACT.avisgo=function(){ACT.avisdone();__setView('avis')};
ACT.avisdone=function(){localStorage.setItem(AVIS_K,JSON.stringify(Object.assign(avis(),{s:'done'})));setTimeout(render,200)};
ACT.avislater=function(){const a=avis();a.n=(a.n||0)+1;a.until=Date.now()+14*day;localStorage.setItem(AVIS_K,JSON.stringify(a));render()};
ACT.avisno=function(){localStorage.setItem(AVIS_K,JSON.stringify(Object.assign(avis(),{s:'never'})));render()};
const set2=VIEWS.set;
VIEWS.set=function(){return set2()+((((getProfile()||{}).A||{})['1.2']!=='Moins de 15 ans')?`<div class="card"><h2>Donner mon avis</h2><div class="sm mut">Une idée, un problème, un merci ? Écris-le dans le livre d’or public sur GitHub (compte GitHub nécessaire). Ton avis sera visible par tout le monde et lié à ton compte GitHub.</div><div class="row" style="margin-top:8px">${window.avisEnabled&&avisEnabled()?'<button class="btn pri" data-a="avisgo">Écrire sur la page Avis (Google)</button>':''}<a class="btn pri" href="${AVIS_URL}" target="_blank" rel="noopener">Donner mon avis</a></div></div>`:'')};

/* ---------- Google Drive (facultatif) ---------- */
const _persist=persist;persist=function(){_persist();driveSchedule()};
const set1=VIEWS.set;
VIEWS.set=function(){
  let card='';
  if(driveEnabled()){window.driveWarm&&driveWarm();const lk=driveLinked(),rd=driveReady();
   card=`<div class="card" id="drvcard"><h2>Sauvegarde automatique Google Drive</h2>
   <div class="sm mut">Facultatif. Une copie de tes données (envoyée en HTTPS) est gardée dans un dossier privé de ton Google Drive, réservé à cette appli : elle ne voit aucun autre fichier de ton Drive. Pratique si tu vides ton navigateur ou changes d’appareil. Aucun serveur de notre côté : tes données vont de ton navigateur vers ton propre Drive. Tu peux retirer l’accès à tout moment dans ton compte Google.</div>
   <div class="sm" style="margin-top:6px">État : <b id="drvst">${lk?(rd?(window.__driveStatus||'connecté'):'connecté, en pause : reconnecte-toi pour reprendre'):'non connecté'}</b>${lk&&driveMeta().last?' · dernière sauvegarde '+esc(new Date(driveMeta().last).toLocaleString('fr-FR')):''}</div>
   <div class="row" style="margin-top:8px">${lk?`<button class="btn pri" data-a="drvnow">${rd?'Sauvegarder maintenant':'Se reconnecter'}</button><button class="btn" data-a="drvunlink">Déconnecter</button>`:'<button class="btn pri" data-a="drvlink">Se connecter avec Google</button>'}</div>
   <div class="tiny" style="margin-top:6px">Sauvegarde automatique : chaque modification est envoyée au Drive. L’accès Google dure 1 heure ; quand il est fini et que des modifications attendent, ton prochain appui dans l’appli le renouvelle (une petite fenêtre Google s’ouvre et se ferme toute seule). Garde aussi un export de fichier de temps en temps.</div></div>`}
  return set1()+card};
window.driveWarm&&driveEnabled()&&0;
ACT.drvlink=async function(){
  const m=document.getElementById('drvst');if(m)m.textContent='Connexion…';
  try{const r=await driveLink();
    if(r.remote){const when=r.remote.date?new Date(r.remote.date).toLocaleString('fr-FR'):'date inconnue';
      if(await confirmDlg('Une sauvegarde existe déjà dans ton Drive','Sauvegarde du '+when+'. La restaurer remplace tes données actuelles sur cet appareil. Sinon, la sauvegarde actuelle de cet appareil remplacera celle du Drive.','Restaurer celle du Drive')){driveRestoreApply(r.remote);return}
      await drivePush()}
    toast('Google Drive connecté');render()}
  catch(e){toast(e.message||'Connexion impossible');try{render()}catch(_){}}};
ACT.drvnow=async function(){try{if(!driveReady())await driveSignIn(true);await drivePush();render()}catch(e){toast(e.message)}};
ACT.drvunlink=function(){driveUnlink();toast('Google Drive déconnecté (ta copie reste dans le Drive)');render()};
const dash1=VIEWS.dash;
VIEWS.dash=function(){const ban=(driveEnabled()&&driveLinked()&&!driveReady()&&driveMeta().dirty)?`<div class="banner">Modifications en attente de sauvegarde sur Google Drive. <button class="btn sm" data-a="drvnow">Reprendre</button></div>`:'';return ban+dash1()};
})();

/* ---------- couleur de fond (Paramètres) ---------- */
ACT.aienable=function(){const p=getProfile()||{};p.wantAI='oui';setProfile(p);applyTheme();render();toast('IA activée : colle ta clé Gemini dans la carte IA')};
ACT.fxcol=function(el){mut(()=>{(S.set.fxu=S.set.fxu||{})[el.dataset.k]=el.value;(S.set.fx=S.set.fx||{})[el.dataset.k]=el.value},'Fond 3D');window.fxApply&&fxApply()};ACT.fxreset=function(){mut(()=>{const dkc=(S.set.theme||'dark')!=='light'&&(!S.set.bg||(window.BGS&&BGS[S.set.bg]&&BGS[S.set.bg][1]==='dark'));S.set.fxu=dkc?{bg:'#000000',ink:'#111111',ac:'#222222'}:{};S.set.fx=Object.assign({},S.set.fxu);S.set.bgFx=0},'Fond 3D');applyTheme();window.fxApply&&fxApply()};
ACT.concours=function(){const p=getProfile()||{};p.concours=!p.concours;setProfile(p);toast(p.concours?'Partie concours activée':'Partie concours masquée');setTimeout(()=>location.reload(),600)};
ACT.setbg=function(el){mut(()=>{const v=el.dataset.v||'';S.set.bg=v;if(v&&window.BGS&&BGS[v])S.set.theme=BGS[v][1];applyTheme()},'Fond modifié');render()};
ACT.bgc=function(el){mut(()=>{S.set.bg=el.value;if(/^#[0-9a-f]{6}$/i.test(el.value))S.set.theme=window.__lum(el.value)<.4?'dark':'light';applyTheme()},'Fond modifié')};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.set&&S.set.theme==='auto')applyTheme()})}catch(e){}

