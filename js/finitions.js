/* Finitions d'interface, chargées en dernier : Paramètres rangés en onglets, menu du téléphone, champs nommés pour les lecteurs d'écran. */
(function(){
'use strict';
const phone=()=>matchMedia('(max-width:640px)').matches;

/* ---------- Paramètres : une rubrique à la fois ---------- */
const GROUPS=[['look','Apparence',/^(Apparence|Couleurs|Ouverture du site)/],
 ['plan','Planification',/^(Mon rythme|Vacances|Fiches|Méthodes|Planning|Priorités|Catégories|Mes espaces|Chapitres retirés|Objectifs et concours|Onglets retirés|Rappels sur ton calendrier)/],
 ['data','Comptes et données',/^(Mes données|Sauvegarde|Google Agenda|IA|Questionnaire|Zone sensible)/],
 ['help','Aide',/./]];
let cur='look';
const PLANK=['chapRhythm','perWeek','examLead','perDay','hWd','hWe','chapMin','revMin','best','startHour','method'];
/* les réglages de rythme quittent la carte Apparence pour la rubrique Planification */
function splitCard(m){
  const src=m.querySelector('#apprcard');if(!src||m.querySelector('#plancard'))return;
  const f=PLANK.map(k=>{const e=src.querySelector('[data-c="set"][data-k="'+k+'"]');return e&&e.closest('label.f')}).filter(Boolean);if(!f.length)return;
  const c=document.createElement('div');c.className='card';c.id='plancard';c.innerHTML='<h2>Planning et temps disponible</h2><div class="tiny" style="margin-bottom:8px">Utilisé pour répartir et replanifier les chapitres. Mets 0 heure pour ne rien prévoir ces jours-là. Les chapitres déjà placés ne bougent pas.</div><div class="grid g2" style="gap:12px"></div>';
  f.forEach(x=>c.lastElementChild.append(x));src.after(c);src.querySelector('h2').textContent='Apparence'}
function settings(m){
  splitCard(m);
  const cards=[...m.querySelectorAll('.card')].filter(c=>!c.parentElement.closest('.card')&&!c.closest('.sitefoot'));
  if(!cards.length)return;
  let bar=m.querySelector('#setnav');
  if(!bar){bar=document.createElement('div');bar.id='setnav';bar.className='tabs';bar.style.marginBottom='12px';
    bar.innerHTML=GROUPS.map(([k,l])=>'<button type="button" class="tab" data-a="setgrp" data-v="'+k+'">'+l+'</button>').join('');
    const top=m.querySelector('.top');if(top)top.after(bar);else m.prepend(bar)}
  bar.querySelectorAll('.tab').forEach(b=>{const on=b.dataset.v===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const tour=!!document.getElementById('tour');/* la visite guidée doit pouvoir montrer chaque carte */
  for(const c of cards){const t=((c.querySelector('h2')||{}).textContent||'').trim(),g=GROUPS.find(x=>x[2].test(t))[0];c.hidden=!tour&&g!==cur;c.style.display=c.hidden?'none':'';
    /* Planification : une ligne par sujet, à déplier */
    const h=c.querySelector(':scope>h2');if(!h||g!=='plan'||tour)continue;const on=open.has(t);c.classList.add('fold');c.classList.toggle('shut',!on);c.dataset.fold=t;h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded',on)}}
const open=new Set(['Planning et temps disponible']);
const flip=h=>{const c=h.parentElement,k=c.dataset.fold,on=!open.has(k);on?open.add(k):open.delete(k);c.classList.toggle('shut',!on);h.setAttribute('aria-expanded',on)};
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.fold>h2');if(h&&!e.target.closest('button,input,select'))flip(h)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.fold>h2')){e.preventDefault();flip(e.target)}});
ACT.setgrp=el=>{cur=el.dataset.v;render();const m=document.querySelector('.main');if(m)m.scrollTop=0};
/* un bouton qui vise une carte précise ouvre d'abord sa rubrique */
for(const [a,g] of [['aigo','data'],['importbox','data']]){const f=ACT[a];if(f)ACT[a]=function(){cur=g;return f.apply(this,arguments)}}

/* ---------- téléphone : quatre entrées avec leur nom, le reste dans « Plus » ---------- */
const MAIN=['dash','cal','etu'];
function nav(){
  const side=document.querySelector('.side');if(!side)return;
  side.querySelectorAll('.nav[data-v],.nav.nsearch,.nav.addsp,[data-a=undo]').forEach(b=>b.classList.toggle('phx',!MAIN.includes(b.dataset.v)));
  const home=side.querySelector('.nav[data-v=dash] span');if(home&&phone()&&!(S.set.navNames||{}).dash)home.textContent='Accueil';
  if(!side.querySelector('.plus')){const b=document.createElement('button');b.type='button';b.className='nav plus';b.dataset.a='more_nav';b.title='Plus';b.innerHTML=ic('list')+'<span>Plus</span>';side.append(b)}}
ACT.more_nav=el=>{
  const hide=(S.set.hide||[]),go=v=>()=>__setView(v),items=[];
  const seen=new Set(),add=(v,l)=>{if(!hide.includes(v)&&!seen.has(v)&&seen.add(v))items.push({t:(v===view?'✓ ':'')+l,fn:go(v)})};
  items.push({t:'Rechercher',fn:()=>ACT.search()});
  add('tasks','Tâches');
  add('goals',window.goalsLabel?goalsLabel():'Objectifs');
  for(const g of NAVG)if(g[0]!=='etu'&&zoneOn(g[0]))for(const [v,l] of g[3])if(!hide.includes(v)&&!(v==='goals'))add(v,v===g[0]?g[1]:l);
  if(!zoneOn('etu')){add('stats','Suivi et statistiques')}
  if(aiVisible())add('ai','Assistant');
  if(window.avisEnabled&&avisEnabled())add('avis','Avis');
  add('set','Paramètres');
  items.push('-',{t:'Ajouter un espace',fn:()=>ACT.newspace()},{t:'Annuler la dernière action',fn:()=>undo()});
  const r=el.getBoundingClientRect();ctxOpen(r.right,r.bottom,items,'Plus')};
const st=document.createElement('style');st.textContent=`
.nav.plus{display:none}
.fold>h2{cursor:pointer;margin:0;min-height:32px;display:flex;align-items:center;gap:8px}.fold>h2::before{content:'›';display:inline-block;transition:transform .15s;transform:rotate(90deg);color:var(--fg2)}.fold.shut>h2::before{transform:none}.fold.shut{align-self:start}.fold.shut>*:not(h2){display:none!important}.fold:not(.shut)>h2{margin-bottom:10px}
/* liens et étiquettes stylés en bouton : texte centré */
a.btn,label.btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
@media(max-width:640px){.fab.aibub.off{display:none!important}.main{padding-bottom:96px!important}}
/* cours en classe : fond clair et bord coloré ; travail à faire : couleur pleine */
.blk.cls{background:color-mix(in srgb,var(--c) 20%,var(--bg2))!important;border:1px solid color-mix(in srgb,var(--c) 45%,transparent)!important;border-left:5px solid var(--c)!important;color:var(--fg)!important}
.btn.wzb{height:auto!important;min-height:52px!important;border-radius:14px!important;padding:9px 14px!important;margin:5px 0!important}
@media(max-width:640px){
 .side .nav.phx{display:none!important}.side .nav.plus{display:flex}
 .side{overflow:visible!important}
 .side .nav:not(.sub){flex:1 1 0!important;width:auto!important;min-width:0;flex-direction:column;justify-content:center;gap:2px;padding:4px 2px!important}
 .side .nav:not(.sub) span{display:block!important;font-size:11px;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .side .nav .car,.side .sp,.side #stat{display:none!important}
 #ctxm{max-height:80vh;overflow:auto}
}
.toast{border-radius:16px!important;width:max-content;max-width:min(440px,calc(100vw - 24px));box-sizing:border-box}
.dalert>div{margin:4px 0}`;
document.head.append(st);

/* ---------- champs sans nom : on reprend le texte affiché à côté ---------- */
function names(root){
  root.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e=>{
    if(e.closest('label')||e.getAttribute('aria-label')||(e.id&&root.querySelector('label[for="'+CSS.escape(e.id)+'"]')))return;
    const prev=e.previousElementSibling,card=e.closest('.card,.modal,dialog'),h=card&&card.querySelector('h2,h3');
    const n=e.placeholder||e.title||(prev&&!prev.matches('input,select,textarea')&&prev.textContent.trim().slice(0,60))||(h&&h.textContent.trim())||e.name;
    if(n)e.setAttribute('aria-label',n)})}

const _r=render;render=function(){const r=_r.apply(this,arguments);try{const m=document.querySelector('.main');if(m){if(view==='set')settings(m);names(m)}if(phone())nav();else nav()}catch(e){console.error(e)}return r};
render();
})();
