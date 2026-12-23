/* ---------- Mon rythme : exercices par matière, flashcards, jours de repos ---------- */
(function(){
const WD=[[1,'L','lundi'],[2,'M','mardi'],[3,'M','mercredi'],[4,'J','jeudi'],[5,'V','vendredi'],[6,'S','samedi'],[0,'D','dimanche']];
const css='.rxc .chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}.rxc .chp{min-width:44px;min-height:40px;padding:0 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--fg) 14%,transparent);background:color-mix(in srgb,var(--fg) 5%,transparent);color:var(--fg);font:inherit;cursor:pointer;transition:background .16s,transform .16s cubic-bezier(.2,.8,.2,1)}.rxc .chp:active{transform:scale(.96)}.rxc .chp[aria-pressed=true]{background:var(--ac);color:var(--onac);border-color:transparent}.rxc .rxs{padding:10px 0;border-top:1px solid color-mix(in srgb,var(--fg) 8%,transparent)}.rxc .rxs b{display:block;margin-bottom:4px}';
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const R=()=>{const s=S.set;return s.rhythm||(s.rhythm={fc:0,exoN:2})};
const rest=()=>S.set.rest||[];
/* matières avec exercices */
function syncEx(){try{EXS.length=0;(S.subjects||[]).filter(x=>x.exo!==false).forEach(x=>EXS.push(x.k))}catch(e){}}
const _ss=syncSubjects;syncSubjects=function(){const r=_ss.apply(this,arguments);syncEx();return r};
const _ip=isPause;isPause=function(d){return _ip(d)||rest().includes(new Date(d+'T12:00:00').getDay())};
/* tâches récurrentes gérées */
function build(){const s=S.set,r=R(),rs=rest(),keep={};
  (S.tasks||[]).forEach(t=>{if(t.mg==='rhythm')keep[t.id]=t});S.tasks=(S.tasks||[]).filter(t=>t.mg!=='rhythm');
  const today=TODAY();
  const mk=(id,t,days,est)=>{days=days.filter(d=>!rs.includes(d));if(!days.length)return;const o=keep[id]||{};
    S.tasks.push(newTask({id,mg:'rhythm',t,cat:'Études',date:o.date||today,est,rec:{f:'weekly',every:1,end:'',days},rd:o.rd||{},skip:o.skip||[]}))};
  (S.subjects||[]).forEach(x=>{if(x.exo!==false&&(x.exoDays||[]).length)mk('rx_'+x.k,'Exercices : '+x.name+' ('+(x.exoN||r.exoN||2)+')',x.exoDays,(x.exoN||r.exoN||2)*20)});
  if((r.fc||0)>0)mk('rx_fc','Flashcards : '+r.fc+' cartes',[0,1,2,3,4,5,6],Math.max(5,Math.round(r.fc/2)));
  syncEx()}
window.rhythmApply=function(label){const f=()=>build();if(label)mut(f,label);else{f();try{persist()}catch(e){}}};
/* à la première ouverture après le questionnaire */
const _r0=render;render=function(){try{if(S&&S.set&&S.set.rhythm&&S.set.rhythm.fresh){delete S.set.rhythm.fresh;rhythmApply()}}catch(e){}return _r0.apply(this,arguments)};
try{syncEx()}catch(e){}
/* actions */
ACT.rxrest=function(el){const d=+el.dataset.d;mut(()=>{const a=(S.set.rest||[]).slice(),i=a.indexOf(d);if(i<0){if(a.length>=6)return;a.push(d)}else a.splice(i,1);S.set.rest=a;build()},'Jours de repos')};
ACT.rxfc=function(el){mut(()=>{R().fc=+el.dataset.v;build()},'Flashcards par jour')};
ACT.rxn=function(el){mut(()=>{R().exoN=+el.dataset.v;build()},'Exercices par séance')};
ACT.rxday=function(el){const k=el.dataset.k,d=+el.dataset.d;mut(()=>{const x=(S.subjects||[]).find(q=>q.k===k);if(!x)return;const a=(x.exoDays||[]).slice(),i=a.indexOf(d);if(i<0)a.push(d);else a.splice(i,1);x.exoDays=a;x.exo=a.length>0;build()},'Exercices par matière')};
ACT.rxnone=function(el){const k=el.dataset.k;mut(()=>{const x=(S.subjects||[]).find(q=>q.k===k);if(!x)return;if(x.exo===false||!(x.exoDays||[]).length){x.exo=true;x.exoDays=[2,6].filter(d=>!rest().includes(d))}else{x.exo=false;x.exoDays=[]}build()},'Exercices par matière')};
/* carte dans Paramètres */
function card(){const r=R(),rs=rest(),subs=S.subjects||[];
  const chip=(on,a,attrs,txt)=>'<button type="button" class="chp" data-a="'+a+'" '+attrs+' aria-pressed="'+(on?'true':'false')+'">'+txt+'</button>';
  let h='<div class="card lk-card rxc" id="rxcard"><h2>Mon rythme</h2><div class="sm mut">Règle ce que l’appli prévoit pour toi. Rien n’est imposé : tu peux tout mettre à « aucun ». Les changements se voient tout de suite dans le calendrier, « À faire aujourd’hui » et les statistiques.</div>';
  h+='<div style="margin-top:12px"><b>Jours de repos</b><div class="sm mut">Aucun chapitre ni exercice n’est prévu ces jours-là.</div><div class="chips">'+WD.map(([d,l,n])=>chip(rs.includes(d),'rxrest','data-d="'+d+'" aria-label="'+n+'"',l)).join('')+'</div></div>';
  h+='<div><b>Flashcards par jour</b><div class="chips">'+[0,10,20,30,40,50].map(n=>chip((r.fc||0)===n,'rxfc','data-v="'+n+'"',n?String(n):'Aucune')).join('')+'</div></div>';
  h+='<div><b>Exercices par séance</b><div class="chips">'+[1,2,3,4,5,6].map(n=>chip((r.exoN||2)===n,'rxn','data-v="'+n+'"',String(n))).join('')+'</div></div>';
  h+='<div><b>Exercices par matière</b><div class="sm mut">Choisis les jours où tu fais des exercices dans chaque matière, ou « Aucun ».</div>';
  if(!subs.length)h+='<div class="mut sm" style="margin-top:8px">Ajoute d’abord des matières dans Études.</div>';
  subs.forEach(x=>{const none=x.exo===false||!(x.exoDays||[]).length;h+='<div class="rxs"><b>'+esc(x.name)+'</b><div class="chips" style="margin-bottom:0">'+chip(none,'rxnone','data-k="'+x.k+'"','Aucun')+WD.map(([d,l,n])=>chip(!none&&(x.exoDays||[]).includes(d),'rxday','data-k="'+x.k+'" data-d="'+d+'" aria-label="'+esc(x.name)+' : '+n+'"',l)).join('')+'</div></div>'});
  return h+'</div></div>'}
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(__getView()==='set'){const m=document.querySelector('.main');if(m&&!m.querySelector('#rxcard')){const c=m.querySelector('.card');if(c)c.insertAdjacentHTML('afterend',card())}}}catch(e){}return r};
})();

