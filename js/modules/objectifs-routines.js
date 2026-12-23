/* ---------- Objectifs : catégories et filtres (onglet principal) ---------- */
(function(){
const BASE=['Études','Concours et examens','Santé','Sport','Perso','Pro','Finances','Autre'];
const catOf=g=>g.cat||'Études';
window.GOALCATS=BASE;
Object.defineProperty(window,'GOALCATS',{configurable:true,get(){const s=new Set(BASE);((typeof S!=='undefined'&&S&&S.goals)||[]).forEach(g=>s.add(catOf(g)));return [...s]}});
const gv=VIEWS.goals;
VIEWS.goals=function(){const T=tab.goals||(tab.goals={g:(S.goals[0]||{}).id||''});const fc=T.cat||'',fs=T.st||'';
  const all=S.goals||[];const keep=g=>(!fc||catOf(g)===fc)&&(!fs||(fs==='done'?!!g.done:!g.done));
  const L=all.filter(keep);const cats=[...new Set(all.map(catOf))];
  const chip=(on,a,v,l)=>'<button type="button" class="fchip'+(on?' on':'')+'" data-a="'+a+'" data-v="'+esc(v)+'" aria-pressed="'+on+'">'+esc(l)+'</button>';
  const bar=all.length<5&&!fc&&!fs?'':'<div class="gfilt" role="group" aria-label="Filtrer les objectifs"><div class="chips">'+chip(!fc,'gcat','','Toutes ('+all.length+')')+cats.map(c=>chip(fc===c,'gcat',c,c+' ('+all.filter(g=>catOf(g)===c).length+')')).join('')+'</div>'
   +'<div class="chips">'+chip(!fs,'gst','','Tous')+chip(fs==='todo','gst','todo','En cours')+chip(fs==='done','gst','done','Atteints')+'</div></div>';
  if(!L.length){const h=gv.apply(this,arguments);const top=(h.match(/^<div class="top">[\s\S]*?<\/div><\/div>(?:<\/div>)?/)||[''])[0];
    return top+bar+'<div class="card"><p class="mut">Aucun objectif ne correspond à ces filtres.</p><div class="row" style="gap:8px"><button class="btn" data-a="gcat" data-v="">Retirer les filtres</button><button class="btn pri" data-a="newgoal">+ Objectif</button></div></div>'}
  const keepAll=S.goals;let h;
  if(!L.some(g=>g.id===T.g))T.g=L[0].id;
  try{S.goals=L;h=gv.apply(this,arguments)}finally{S.goals=keepAll}
  h=h.replace('<div class="tabs">',bar+'<div class="tabs">');
  const g=all.find(x=>x.id===T.g);
  if(g)h=h.replace(/(<span class="pill">priorité[^<]*<\/span>)/,'<span class="pill">'+esc(catOf(g))+'</span>$1');
  return h};
ACT.gcat=function(el){const T=tab.goals||(tab.goals={});T.cat=el.dataset.v||'';if(!el.dataset.v)T.st='';render()};
ACT.gst=function(el){const T=tab.goals||(tab.goals={});T.st=el.dataset.v||'';render()};
const st=document.createElement('style');st.textContent='.gfilt{display:flex;flex-direction:column;gap:8px;margin:0 0 14px}.gfilt .chips{display:flex;gap:6px;flex-wrap:wrap}.fchip{min-height:36px;padding:6px 14px;border-radius:999px;border:.5px solid var(--line);background:color-mix(in srgb,var(--fg) 6%,transparent);color:var(--fg2);font:inherit;font-size:14px;cursor:pointer;transition:background .18s,color .18s,transform .15s cubic-bezier(.2,.8,.2,1)}.fchip:active{transform:scale(.96)}.fchip.on{background:var(--ac);color:var(--onac);border-color:transparent}@media(prefers-reduced-motion:reduce){.fchip{transition:none}}';document.head.append(st);
})();

/* ---------- Modèles de routines et relecture du soir ---------- */
(function(){
const TPL=[
 {k:'soir',name:'Relecture du soir',time:'20:30',freq:'daily',days:[],steps:['Relire les cours du jour','Revoir les flashcards du jour','Noter ce qui bloque','Préparer la liste de demain'],d:'Chaque soir, relis ce que tu as travaillé dans la journée.'},
 {k:'matin',name:'Routine du matin',time:'07:00',freq:'daily',days:[],steps:['Se lever sans écran','Boire un verre d’eau','Regarder le programme du jour'],d:'Bien démarrer la journée.'},
 {k:'eau',name:'Boire de l’eau',time:'09:00',freq:'daily',days:[],steps:['Matin : 2 verres','Midi : 2 verres','Après-midi : 2 verres','Soir : 2 verres'],d:'Environ 1,5 litre, réparti sur la journée.'},
 {k:'sport',name:'Sport',time:'18:00',freq:'weekly',days:[1,3,5],steps:['Échauffement','Séance','Étirements'],d:'Trois séances par semaine.'},
 {k:'marche',name:'Marche',time:'17:30',freq:'daily',days:[],steps:['30 minutes de marche'],d:'Une pause qui aère avant de réviser.'},
 {k:'peau',name:'Soins de la peau',time:'21:30',freq:'daily',days:[],steps:['Nettoyer','Hydrater'],d:'Matin ou soir, deux gestes simples.'},
 {k:'cheveux',name:'Soins des cheveux',time:'',freq:'weekly',days:[0,3],steps:['Shampoing','Masque ou soin','Démêler'],d:'Deux fois par semaine.'},
 {k:'lecture',name:'Lecture',time:'21:00',freq:'daily',days:[],steps:['Lire 20 minutes'],d:'Lire un peu chaque soir.'},
 {k:'medit',name:'Respiration ou méditation',time:'08:00',freq:'daily',days:[],steps:['5 minutes de respiration'],d:'Pour se calmer avant une séance.'},
 {k:'sac',name:'Préparer le sac',time:'21:30',freq:'weekly',days:[0,1,2,3,4],steps:['Vérifier l’emploi du temps','Préparer le sac'],d:'La veille des jours de cours.'},
 {k:'coucher',name:'Coucher',time:'22:30',freq:'daily',days:[],steps:['Écrans éteints','Se coucher'],d:'Une heure régulière aide la mémoire.'}];
window.ROUT_TPL=TPL;
const has=n=>(S.routines||[]).some(r=>(r.name||'').toLowerCase()===n.toLowerCase()||(n==='Relecture du soir'&&isEve(r)));
ACT.routtpl=function(){
  const d=dlg('<h2 style="margin-top:0">Modèles de routines</h2><p class="mut" style="margin-top:0">Coche ceux que tu veux. Heures, jours et étapes restent modifiables ensuite avec « Modifier ». Chaque routine a sa série, son graphe, et part dans le fichier calendrier (.ics) avec ses rappels.</p><div id="rtl">'
   +TPL.map(t=>{const h=has(t.name);return '<label class="row" style="gap:10px;align-items:flex-start;padding:8px 0;border-top:.5px solid var(--line)"><input type="checkbox" value="'+t.k+'" '+(h?'disabled':'')+' style="margin-top:3px"><span class="grow"><b>'+esc(t.name)+'</b>'+(h?' <span class="tag">déjà ajoutée</span>':'')+'<div class="sm mut">'+esc(t.d)+' '+(t.time?t.time+' · ':'')+(t.freq==='weekly'?t.days.map(x=>DOW[x].replace('.','')).join(' '):'chaque jour')+'</div><div class="tiny mut">'+t.steps.map(esc).join(' · ')+'</div></span></label>'}).join('')
   +'</div><div class="row" style="margin-top:12px"><button class="btn pri" id="rtok">Ajouter la sélection</button></div>');
  d.style.width='min(560px,94vw)';
  d.querySelector('#rtok').onclick=()=>{const ks=[...d.querySelectorAll('#rtl input:checked')].map(i=>i.value);d.close();if(!ks.length)return;
    mut(()=>{ks.forEach(k=>{const t=TPL.find(x=>x.k===k);if(!t||has(t.name))return;S.routines.push({id:uid(),name:t.name,kind:k==='soir'?'evening':'',time:t.time,freq:t.freq,days:t.freq==='weekly'?t.days.slice():[0,1,2,3,4,5,6],start:TODAY(),steps:t.steps.map(x=>({id:uid(),t:x})),log:{}})})},'Routines ajoutées');
    toast(ks.length+' routine'+(ks.length>1?'s':'')+' ajoutée'+(ks.length>1?'s':''))}};
/* relecture du soir : ce qui a été travaillé aujourd’hui */
const isEve=r=>r.kind==='evening'||/^(relecture|révision) du soir$/i.test(r.name||'');
function eveCard(){const r=(S.routines||[]).find(isEve);if(!r)return'';const t=TODAY();
  let it=[];try{it=dayItems(t)||[]}catch(e){}
  const ch=it.filter(i=>i.k==='ch'),J=(typeof allJ==='function'?allJ():[]).filter(x=>x.done===t||(!x.done&&x.due<=t));
  const notes=(r.notes||{})[t]||'';const lg=(r.log||{})[t]||{},dn=r.steps.filter(s=>lg[s.id]).length;
  return '<div class="card eve" style="margin-bottom:16px"><div class="row"><h2 class="grow" style="margin:0">Relecture du soir</h2><span class="pill">'+dn+' / '+r.steps.length+' étapes</span></div>'
   +'<div class="sm mut" style="margin:4px 0 10px">'+esc(fmtY(t))+(r.time?' · prévue à '+esc(r.time):'')+'. Relis ce que tu as travaillé, coche ce qui est fait, note ce qui bloque.</div>'
   +'<h3 style="margin:8px 0 4px">Cours du jour ('+ch.length+')</h3>'+(ch.map(i=>'<div class="li '+(i.done?'done':'')+'">'+chk(i.done,'togc',i.id)+'<span class="tt">'+esc(chCode(i.id)+' '+chTitle(i.id))+'</span></div>').join('')||'<div class="mut sm">Aucun cours prévu aujourd’hui.</div>')
   +'<h3 style="margin:12px 0 4px">Révisions du jour ('+J.length+')</h3>'+(J.length?'<div class="sm">'+J.slice(0,12).map(x=>esc((x.txt||chCode(x.id)+' '+chTitle(x.id))+' · J'+x.d)+(x.done?' ✓':'')).join('<br>')+'</div>':'<div class="mut sm">Aucune révision prévue.</div>')
   +'<h3 style="margin:12px 0 4px">Étapes</h3>'+r.steps.map(s=>'<div class="li '+(lg[s.id]?'done':'')+'">'+chk(lg[s.id],'rtstep',r.id+'|'+s.id+'|'+t)+'<span class="tt">'+esc(s.t)+'</span></div>').join('')
   +'<h3 style="margin:12px 0 4px">Ce qui bloque, à revoir demain</h3><textarea data-c="evenote" data-id="'+r.id+'" rows="3" style="width:100%;box-sizing:border-box" placeholder="Ex. la démonstration du théorème 3">'+esc(notes)+'</textarea></div>'}
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.c==='evenote'){const r=(S.routines||[]).find(x=>x.id===el.dataset.id);if(!r)return;mut(()=>{(r.notes=r.notes||{})[TODAY()]=el.value.slice(0,2000)},'Note du soir')}});
window.__eveCard=eveCard;
const btns='<button class="btn" data-a="routtpl">Modèles</button>';
['rout','routs'].forEach(v=>{const f=VIEWS[v];if(!f)return;VIEWS[v]=function(){let h=f.apply(this,arguments);
  h=h.replace('<button class="btn pri" data-a="newrout">+ Routine</button>',btns+'<button class="btn pri" data-a="newrout">+ Routine</button>');
  h=h.replace('Crée-les avec « + Routine », puis suis-les ici.</p>','Crée-les avec « + Routine » ou pars d’un modèle, puis suis-les ici.</p>');
  const ev=eveCard();if(ev){const k='data-a="newrout">+ Routine</button></div></div>',i=h.indexOf(k);if(i>0)h=h.slice(0,i+k.length)+ev+h.slice(i+k.length)}
  return h}});
/* tableau de bord : la relecture apparaît le soir (à partir de 18 h) */
const dv=VIEWS.dash;VIEWS.dash=function(){let h=dv.apply(this,arguments);try{if(new Date().getHours()>=18){const ev=eveCard();if(ev)h=h.replace('<div class="dsuite">','<div class="dsuite">'+ev)}}catch(e){}return h};
})();

