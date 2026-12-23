/* L'essentiel : journée guidée, carte à l'unité, recherche, saisie protégée, fichiers retirés vraiment effacés. */
(function(){
'use strict';

/* ---------- saisie protégée : quitter une fenêtre remplie demande une confirmation ---------- */
let typed=null,warned=null;
const field=e=>e.target.matches&&e.target.matches('input,textarea,select');
const onType=e=>{if(!field(e))return;const d=e.target.closest('dialog');if(d){if(!d.dataset.free)d.__typed=1}
  else if(e.target.closest('#modal')&&e.target.name&&modal){typed=modal}};
document.addEventListener('input',onType,true);document.addEventListener('change',onType,true);
const WARN='Ta saisie n’est pas enregistrée. Recommence pour quitter quand même.';
window.keepInput=()=>{if(!modal||typed!==modal||warned===modal)return false;warned=modal;toast(WARN);return true};
document.addEventListener('cancel',e=>{const d=e.target;if(d.tagName!=='DIALOG'||!d.__typed||d.__warned)return;d.__warned=1;e.preventDefault();toast(WARN)},true);

/* ---------- une carte à la fois ---------- */
let lastCh='';
window.cardNew=function(cid,set){
  if(!allIds().length){toast('Ajoute d’abord un chapitre');return}
  cid=cid||(CHS[lastCh]?lastCh:'');
  const d=dlg(`<h2 style="margin-top:0">Nouvelle flashcard</h2><label class="tiny" for="cnc">Chapitre</label><select id="cnc" style="width:100%">${chapOpts(cid).replace(/<option value="">.*?<\/option>/,'')}</select>
  <label class="tiny" for="cnq" style="display:block;margin-top:10px">Question</label><textarea id="cnq" rows="3" style="width:100%"></textarea>
  <label class="tiny" for="cna" style="display:block;margin-top:10px">Réponse</label><textarea id="cna" rows="4" style="width:100%"></textarea>
  <p class="tiny mut">Formules : entre $…$, par exemple $x^2$.</p><div class="row" style="flex-wrap:wrap"><button class="btn pri" id="cnok">Ajouter</button><button class="btn" id="cnmore">Ajouter et continuer</button></div>`);
  const $q=d.querySelector('#cnq'),$a=d.querySelector('#cna'),$c=d.querySelector('#cnc');setTimeout(()=>$q.focus(),50);
  const add=more=>{const q=$q.value.trim(),a=$a.value.trim(),c=$c.value;if(!q||!a){toast('Écris la question et la réponse');(q?$a:$q).focus();return}
    if(((S.cards||{})[c]||[]).some(x=>x.q.trim()===q)){toast('Cette question existe déjà dans ce chapitre');return}
    lastCh=c;mut(()=>{((S.cards??={})[c]??=[]).push({q,a,set:(set||'Mes cartes').slice(0,60),cat:'',p:0,doc:''})},'Carte ajoutée');
    if(more){$q.value=$a.value='';d.__typed=0;$q.focus();toast('Carte ajoutée')}else{d.close();toast('Carte ajoutée à « '+chTitle(c)+' »','undo')}};
  d.querySelector('#cnok').onclick=()=>add(false);d.querySelector('#cnmore').onclick=()=>add(true)};

/* ---------- commencer ma journée : une chose à la fois ---------- */
const later=new Set();let laterDay='';
window.dayQueue=function(){const t=TODAY(),o=[],it=dayItems(t);if(laterDay!==t){later.clear();laterDay=t}
  const n=window.cardsToday?cardsToday():0;if(n)o.push({k:'cards',ic:'🃏',t:n+' flashcard(s) à revoir',go:()=>ACT.rvgo()});
  for(const x of allJ())if(!x.done&&x.due<=t)o.push({k:'j'+x.key,ic:'🔁',t:'Réviser : '+chTitle(x.id),ch:x.id,done:()=>ACT.revok({dataset:{id:x.key}})});
  for(const i of it)if(i.k==='ch'&&!i.done)o.push({k:'c'+i.id,ic:'📘',t:'Apprendre : '+chTitle(i.id),ch:i.id,done:()=>ACT.togc({dataset:{id:i.id}})});
  for(const i of it)if(i.k==='ses'&&!i.done){const s=S.sessions.find(x=>x.id===i.id);if(!s||(s.type==='mem'&&n))continue;o.push({k:'s'+i.id,ic:s.type==='rev'?'🔁':'✏️',t:i.t,ch:s.cid,done:()=>ACT.tgses({dataset:{id:i.id}})})}
  for(const i of it)if(i.k==='task'&&!i.done)o.push({k:'t'+i.id,ic:'📚',t:i.t,done:()=>ACT.tgtask({dataset:{id:i.id+'|'+t}})});
  return o};
let D=null;
function drawDay(){if(!D||!D.isConnected)return;const all=dayQueue(),L=all.filter(x=>!later.has(x.k)),b=D.querySelector('.dq'),x=L[0];
  if(!x){b.innerHTML=`<h2 style="margin-top:0">${all.length?'C’est tout pour l’instant':'Journée terminée, bravo !'}</h2><p class="mut">${all.length?all.length+' élément(s) mis de côté.':'Tout ce qui était prévu est fait.'}</p>${all.length?'<button class="btn pri" data-q="again">Reprendre ce que j’ai passé</button>':''}`}
  else{const F=x.ch?((S.files||{})[x.ch]||[]):[],pdf=F.filter(f=>String(f.u).startsWith('/_blob/')).slice(0,4);
    b.innerHTML=`<div class="tiny mut">${L.length} élément(s) à faire</div><h2 style="margin:6px 0 12px">${x.ic} ${esc(x.t)}</h2>${pdf.length?`<div style="display:grid;gap:6px;margin-bottom:12px">${pdf.map(f=>`<a href="${esc(f.u)}">📄 <b>${esc(f.n)}</b></a>`).join('')}</div>`:''}
    <div class="row" style="flex-wrap:wrap">${x.go?'<button class="btn pri" data-q="go">Commencer</button>':'<button class="btn pri" data-q="done">C’est fait</button>'}<button class="btn" data-q="skip">Plus tard</button>${x.ch?'<button class="btn" data-q="fiche">Ouvrir le chapitre</button>':''}</div>${L[1]?`<p class="tiny mut" style="margin-top:14px">Ensuite : ${esc(L[1].t)}</p>`:''}`}
  b.onclick=e=>{const q=e.target.closest('[data-q]');if(!q)return;const a=q.dataset.q;
    if(a==='again'){later.clear();drawDay()}else if(a==='skip'){later.add(x.k);drawDay()}
    else if(a==='done'){x.done();setTimeout(drawDay,60)}
    else if(a==='fiche'){D.close();openFiche(x.ch)}
    else if(a==='go'){D.close();x.go();/* retour au guide quand les cartes sont finies */const w=setInterval(()=>{if(!document.getElementById('fcv')){clearInterval(w);ACT.startday()}},400)}}}
ACT.startday=()=>{if(D&&D.isConnected)return;D=dlg('<div class="dq" aria-live="polite"></div>');D.dataset.free=1;drawDay()};

/* ---------- recherche ---------- */
const flat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function index(){const o=[],add=(g,t,sub,go)=>t&&o.push({g,t:String(t),sub:sub||'',f:flat(t+' '+(sub||'')),go}),hide=S.set.hide||[];
  for(const [v,l] of [['dash','Tableau de bord'],['cal','Calendrier'],['tasks','Tâches'],['goals','Objectifs'],['set','Paramètres'],...NAVG.filter(g=>zoneOn(g[0])).flatMap(g=>g[3].map(([v,l])=>[v,v===g[0]?g[1]:l]))])if(!hide.includes(v))add('Pages',l,'',()=>__setView(v));
  for(const id of allIds())add('Chapitres',chTitle(id),SUBJ[chSubjKey(id)],()=>openFiche(id));
  for(const x of S.tasks)add('Tâches',x.t,x.date?fmt(x.date):'',()=>ACT.edittask({dataset:{id:x.id}}));
  for(const x of S.deadlines)add('Échéances',x.t,x.date?fmt(x.date):'',()=>ACT.editdl({dataset:{id:x.id}}));
  for(const x of S.events)add('Événements',x.t,x.rec&&x.rec.f?'répété':x.date?fmt(x.date):'',()=>ACT.editev({dataset:{id:x.id,date:x.rec&&x.rec.f?'':x.date}}));
  for(const x of S.goals)add('Objectifs',x.name,'',()=>{tab.goals=Object.assign(tab.goals||{},{g:x.id});__setView('goals')});
  for(const [k,l] of Object.entries(S.files||{}))for(const f of l||[])if(/^\/_blob\/|^https:/.test(f.u))add('Fichiers',f.n,CHS[k]?chTitle(k):'',()=>{const a=document.createElement('a');a.href=f.u;if(/^https/.test(f.u)){a.target='_blank';a.rel='noopener'}a.innerHTML='<b></b>';a.firstChild.textContent=f.n;a.hidden=true;document.body.append(a);a.click();a.remove()});
  for(const [k,l] of Object.entries(S.cards||{}))if(CHS[k])l.forEach(c=>add('Flashcards',c.q,chTitle(k),()=>{fcOpen(k);const i=fcList().indexOf(c);if(i>0)fcGo(i)}));
  return o}
ACT.search=()=>{if(document.getElementById('sq'))return;const I=index(),d=dlg('<label class="tiny" for="sq">Rechercher un chapitre, une tâche, un fichier, une carte…</label><input id="sq" type="search" autocomplete="off" style="width:100%;margin:4px 0 10px"><div class="sr" role="listbox" style="display:grid;gap:4px;min-height:120px"></div>');d.dataset.free=1;
  const i=d.querySelector('#sq'),r=d.querySelector('.sr');let L=[];
  const draw=()=>{const w=flat(i.value).split(/\s+/).filter(Boolean);
    if(!w.length){r.innerHTML='<p class="mut">Écris au moins un mot.</p>';L=[];return}
    L=I.filter(x=>w.every(y=>x.f.includes(y))).sort((a,b)=>(flat(b.t).startsWith(w[0])?1:0)-(flat(a.t).startsWith(w[0])?1:0)).slice(0,40);
    r.innerHTML=L.map((x,n)=>`<button type="button" class="btn" role="option" data-n="${n}" style="display:block;width:100%;text-align:left;height:auto;border-radius:14px!important;padding:8px 14px"><b>${esc(x.t.slice(0,90))}</b><span class="tiny mut" style="display:block">${x.g}${x.sub?' · '+esc(x.sub):''}</span></button>`).join('')||'<p class="mut">Aucun résultat.</p>'};
  const go=n=>{const x=L[n];if(!x)return;d.close();x.go()};
  i.addEventListener('input',draw);i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go(0)}});
  r.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)go(+b.dataset.n)});draw();setTimeout(()=>i.focus(),50)};
document.addEventListener('keydown',e=>{if(e.defaultPrevented||document.getElementById('ob')||document.getElementById('tour')||document.querySelector('dialog[open],#modal,#fcv'))return;
  const k=(e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k';
  if(k||(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]'))){e.preventDefault();ACT.search()}});

/* ---------- fichiers retirés : vraiment effacés ----------
   Un fichier reste tant qu'un retour en arrière est possible (Annuler, points de restauration, autre onglet).
   Ensuite il est supprimé, avec ses surlignages et sa copie de lecture. */
window.usedFiles=txt=>id=>txt.includes('/_blob/'+String(id).replace(/^marks_/,''));
window.cleanFiles=async function(){
  let txt=JSON.stringify(S)+UNDO.join('')+REDO.join('');for(let i=0;i<localStorage.length;i++)txt+=localStorage.getItem(localStorage.key(i));
  const used=usedFiles(txt),gone=[];
  for(const [id] of await AppFiles.all()){if(used(id))continue;const at=parseInt(id.replace(/^marks_/,'').slice(1,-5),36);
    if(!(at>0)||Date.now()-at<36e5)continue;/* ajouté il y a moins d'une heure : peut-être pas encore enregistré */
    await AppFiles.del(id);gone.push(id)}
  if(gone.length&&(!indexedDB.databases||(await indexedDB.databases()).some(d=>d.name==='folio-library')))try{
    const m=await import(new URL('lecteur/js/store.js',document.baseURI).href);for(const b of await m.listBooks())if(gone.includes(b.neronal))await m.deleteBook(b.id)}catch(e){}
  return gone};
setTimeout(()=>{if(typeof S!=='undefined'&&S&&window.AppFiles)cleanFiles().catch(()=>{})},15000);
})();
