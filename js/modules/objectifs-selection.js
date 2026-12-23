/* ---------- Objectifs : sélection multiple et actions groupées ---------- */
(function(){
const sel=()=>(window.__gsel=window.__gsel||new Set());
const inMode=()=>!!(tab.goals&&tab.goals.selmode);
const gv=VIEWS.goals;
VIEWS.goals=function(){let h=gv.apply(this,arguments);const m=inMode(),s=sel();
  h=h.replace('<button class="btn" data-a="newgoal">+ Objectif</button>','<div class="row" style="gap:8px"><button class="btn'+(m?' pri':'')+'" data-a="gselmode">'+(m?'Terminer la sélection':'Sélectionner')+'</button><button class="btn" data-a="newgoal">+ Objectif</button></div>');
  if(!m)return h.replace(/(data-a="gtab" data-v="([^"]+)">)([^<]*)/g,(a,b,id,n)=>b+n+((S.goals.find(x=>x.id===id)||{}).done?' ✓':''));
  const n=s.size,bt=(a,l,c)=>'<button class="btn sm'+(c?' '+c:'')+'" data-a="'+a+'" '+(n?'':'disabled')+'>'+l+'</button>';
  const tabs='<div class="tabs">'+S.goals.map(x=>'<label class="tab '+(s.has(x.id)?'on':'')+'" style="display:inline-flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" data-c="gsel" data-id="'+x.id+'" '+(s.has(x.id)?'checked':'')+' style="width:18px;height:18px"> '+esc(x.name)+(x.done?' ✓':'')+'</label>').join('')+'</div>'
   +'<div class="card flat row" role="toolbar" aria-label="Actions sur la sélection" style="gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0"><b>'+n+' sélectionné'+(n>1?'s':'')+'</b><button class="btn sm" data-a="gselall">Tout cocher</button><button class="btn sm" data-a="gselnone">Tout décocher</button><span class="grow"></span>'+bt('gseldone','Atteint / à refaire')+bt('gselprio','Priorité')+bt('gsellink','Lier des éléments')+bt('gseldel','Supprimer','bad')+'</div>';
  return h.replace(/<div class="tabs">[\s\S]*?<\/div>/,tabs)};
ACT.gselmode=function(){const T=tab.goals||(tab.goals={});T.selmode=!T.selmode;sel().clear();render()};
ACT.gselall=function(){S.goals.forEach(x=>sel().add(x.id));render()};
ACT.gselnone=function(){sel().clear();render()};
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.c==='gsel'){const s=sel();el.checked?s.add(el.dataset.id):s.delete(el.dataset.id);render()}});
const picked=()=>S.goals.filter(x=>sel().has(x.id));
ACT.gseldone=function(){const l=picked();if(!l.length)return;const all=l.every(x=>x.done);mut(()=>{l.forEach(x=>x.done=!all)},all?'Objectifs à refaire':'Objectifs atteints');render();toast(all?'Remis en cours':'Marqués comme atteints')};
ACT.gselprio=function(){const l=picked();if(!l.length)return;
  const d=dlg('<h2 style="margin-top:0">Priorité de '+l.length+' objectif(s)</h2><div class="row" style="gap:8px;flex-wrap:wrap">'+S.set.prios.map((p,i)=>'<button class="btn" data-pi="'+i+'">'+esc(p)+'</button>').join('')+'</div>');
  d.addEventListener('click',e=>{const b=e.target.closest('[data-pi]');if(!b)return;const v=+b.dataset.pi;closeNow(d);mut(()=>{l.forEach(x=>x.prio=v)},'Priorité modifiée');render();toast('Priorité modifiée')})};
const closeNow=d=>{try{d.closeNow()}catch(e){}};
ACT.gseldel=function(){const l=picked();if(!l.length)return;
  if(l.length>=S.goals.length){dlg('<h2 style="margin-top:0">Garde au moins un objectif</h2><p>Décoche-en un, ou crée un nouvel objectif avant de tout supprimer.</p>');return}
  const d=dlg('<h2 style="margin-top:0">Supprimer '+l.length+' objectif(s) ?</h2><p>'+l.map(x=>'« '+esc(x.name)+' »').join(', ')+'. Les chapitres, tâches et échéances reliés ne sont pas supprimés : ils sont simplement détachés. Tu pourras annuler juste après avec Annuler.</p><div class="row"><button class="btn bad" id="gdelok">Supprimer</button></div>');
  d.querySelector('#gdelok').onclick=()=>{closeNow(d);const ids=new Set(l.map(x=>x.id));
    mut(()=>{S.goals=S.goals.filter(x=>!ids.has(x.id));for(const t of S.tasks)if(ids.has(t.goal))t.goal='';for(const t of S.deadlines)if(ids.has(t.goal))t.goal='';
      for(const id of allIds()){const a=goalsOf(id);if(a.some(x=>ids.has(x))){const n=a.filter(x=>!ids.has(x)),c=cst(id);if(CHS[id]&&CHS[id].custom&&!(S.cs[id]&&S.cs[id].g))CHS[id].goals=n;c.g=n}}},'Objectifs supprimés');
    sel().clear();tab.goals={g:(S.goals[0]||{}).id||'',selmode:true};render();toast(l.length+' objectif(s) supprimé(s)')}};
ACT.gsellink=function(){const l=picked();if(!l.length)return;
  const d=dlg('<h2 style="margin-top:0">Relier à '+l.length+' objectif(s)</h2><p class="mut">Les chapitres sont reliés à tous les objectifs cochés. Une tâche ou une échéance n’a qu’un objectif : elle est reliée au premier objectif de la sélection ('+esc(l[0].name)+').</p>'+goalPicker()+'<div class="row" style="margin-top:10px"><button class="btn pri" id="glinkok">Relier</button></div>');
  d.querySelector('#glinkok').onclick=()=>{const links=__gp.collect();closeNow(d);if(!links.length){return}
    mut(()=>{for(const x of links){const k=x.slice(0,x.indexOf(':')),id=x.slice(x.indexOf(':')+1);
      if(k==='ch'){const c=cst(id),a=goalsOf(id).slice();l.forEach(g=>{if(!a.includes(g.id))a.push(g.id)});if(CHS[id]&&CHS[id].custom&&!(S.cs[id]&&S.cs[id].g))CHS[id].goals=a;c.g=a}
      else if(k==='t'){const t=S.tasks.find(y=>y.id===id);if(t)t.goal=l[0].id}
      else if(k==='d'){const t=S.deadlines.find(y=>y.id===id);if(t)t.goal=l[0].id}}},'Éléments reliés');render();toast(links.length+' élément(s) relié(s)')}};
})();

