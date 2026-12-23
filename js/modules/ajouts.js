/* ---------- Calendrier : ajouter n'importe quel élément depuis un jour ou un créneau ---------- */
(function(){
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
window.__calAddMenu=function(date,time){
  const when=fmtY?fmtY(date):date;
  const b=(k,ico,t,s)=>`<button class="btn" style="justify-content:flex-start;text-align:left;width:100%;margin:3px 0" data-a="cadd" data-k="${k}" data-date="${date}" data-time="${time||''}"><b>${t}</b><span class="mut" style="margin-left:8px;font-size:12px">${s}</span></button>`;
  const d=dlg(`<h2 style="margin-top:0">Ajouter le ${esc(when)}${time?' à '+time:''}</h2><div>${b('task','','Tâche','à faire ce jour')}${b('ev','','Événement ou rendez-vous','avec heure de début et de fin')}${b('ses','','Séance de révision','liée à un chapitre')}${b('ch','','Chapitre','nouveau chapitre dans une matière')}${b('dl','','Échéance','devoir, examen, rendu')}${b('goal','','Objectif','lié à tes matières et chapitres')}${b('rout','','Routine','répétée chaque semaine')}</div><div class="row" style="margin-top:10px"><button class="btn" onclick="this.closest('dialog').close()">Annuler</button></div>`);
  return d};
ACT.caladd=function(el){if(el.dataset.k){ACT.cadd(el);return}__calAddMenu(el.dataset.date||TODAY(),el.dataset.time||'')};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('summary .dplus'))e.preventDefault()},true);
ACT.cadd=function(el){const k=el.dataset.k,date=el.dataset.date,time=el.dataset.time||'';
  document.querySelectorAll('dialog[open]').forEach(x=>{try{x.closeNow()}catch(e){}});
  const o={date,start:time,time:time};
  if(k==='task')openModal('task',Object.assign({o:Object.assign({date,time},el.dataset.cat?{cat:el.dataset.cat}:{})}));
  else if(k==='ev')openModal('ev',{o:{date,start:time,end:time?hm(Math.min(1439,(+time.slice(0,2))*60+(+time.slice(3))+60)):''}});
  else if(k==='ses')openModal('ses',{o:{cid:'',date,start:time}});
  else if(k==='ch')(window.__ncOpen?__ncOpen({date:date||''}):openModal('ch',{}));
  else if(k==='dl')openModal('dl',{o:{date,goal:''}});
  else if(k==='goal')openModal('goal',{});
  else if(k==='rout')openModal('rout',{o:{}})};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-a],button,a,input,select,textarea'))return;
  const col=e.target.closest('.daycol[data-slot]');
  if(col&&(e.target===col||e.target.classList.contains('hl'))){const hp=window.__calHP||36,H0=S.set.startHour,r=col.getBoundingClientRect(),m=Math.max(0,Math.floor(((e.clientY-r.top)/hp*60)/30)*30)+H0*60;if(m<1440)__calAddMenu(col.dataset.slot,hm(m));return}
  const g=e.target.closest('#slotgrid');
  if(g&&e.target===g){const H0=+g.dataset.h0,r=g.getBoundingClientRect(),m=Math.max(0,Math.floor(((e.clientY-r.top)/HP*60)/30)*30)+H0*60;const c=(tab.cal||{}).date||TODAY();if(m<1440)__calAddMenu(c,hm(m))}});
})();


/* ---------- Nouvel objectif : choisir ce qu'on lie avant de créer ---------- */
(function(){
const q=s=>document.querySelector('#modal '+s);
window.__gp={
  upd(){const n=document.querySelectorAll('#modal input[data-lk]:checked').length,e=q('#gpsum');if(e)e.textContent=n?n+' élément(s) lié(s) à cet objectif':'Aucun lien pour l’instant : tu pourras en ajouter plus tard.'},
  subj(k,on){document.querySelectorAll('#modal input[data-lk^="ch:"][data-sk="'+k+'"]').forEach(i=>{if(!i.closest('.gpi').hidden)i.checked=on});this.upd()},
  grp(k,on){document.querySelectorAll('#modal input[data-lk][data-gk="'+k+'"]').forEach(i=>{if(!i.closest('.gpi').hidden)i.checked=on});this.upd()},
  filt(v){v=v.trim().toLowerCase();document.querySelectorAll('#modal .gpi').forEach(x=>{x.hidden=!!v&&!x.textContent.toLowerCase().includes(v)})},
  collect(){return[...document.querySelectorAll('#modal input[data-lk]:checked')].map(i=>i.dataset.lk)}};
window.goalPicker=function(){
  const bySub={};for(const id of allIds()){const k=chSubjKey(id);(bySub[k]??=[]).push(id)}
  const sub=Object.keys(bySub);
  const item=(lk,gk,label,sk)=>`<label class="gpi sw" style="display:flex;gap:8px;align-items:flex-start;padding:3px 0"><input type="checkbox" data-lk="${esc(lk)}" data-gk="${esc(gk)}" ${sk?`data-sk="${esc(sk)}"`:''} onchange="__gp.upd()"> <span>${label}</span></label>`;
  const head=(title,k,extra='')=>`<div class="row" style="gap:8px;margin-top:10px;align-items:center"><b>${title}</b>${extra}<span class="grow"></span><button type="button" class="btn sm" onclick="__gp.grp('${k}',true)">Tout cocher</button><button type="button" class="btn sm" onclick="__gp.grp('${k}',false)">Tout décocher</button></div>`;
  const tasks=S.tasks.filter(x=>x.status!=='done'&&!(x.rec&&x.rec.f)),dls=(S.deadlines||[]).filter(x=>!x.done);
  return `<div class="q" style="margin-top:14px"><b>Ce que tu relies à cet objectif</b><p class="mut" style="margin:4px 0 8px">Coche ce qui compte pour cet objectif : une matière entière, des chapitres (leurs fichiers suivent), des tâches, des projets, des échéances, des routines. Pour créer une matière, un chapitre, une tâche ou une routine, ouvre l’objectif puis « Choisir ce qui est relié ».</p>
  <input type="search" placeholder="Chercher une matière, un chapitre, une tâche…" oninput="__gp.filt(this.value)" style="width:100%;padding:9px;box-sizing:border-box">
  <div style="max-height:46vh;overflow:auto;margin-top:6px;padding-right:4px">
  ${sub.length?head('Matières entières','subj'):''}${sub.map(k=>`<label class="gpi sw" style="display:flex;gap:8px;padding:3px 0"><input type="checkbox" onchange="__gp.subj('${jsa(k)}',this.checked)"> <span><b>${esc(SUBJ[k]||k)}</b> <span class="mut">(${bySub[k].length} chapitres)</span></span></label>`).join('')}
  ${sub.map(k=>`${head('Chapitres · '+esc(SUBJ[k]||k),'ch'+esc(k))}${bySub[k].map(id=>item('ch:'+id,'ch'+k,esc(chCode(id)+' '+chTitle(id)),k)).join('')}`).join('')}
  ${tasks.length?head('Tâches et projets','t'):''}${tasks.map(x=>item('t:'+x.id,'t',esc(x.t||'Sans titre')+(x.date?` <span class="mut">${esc(x.date)}</span>`:''))).join('')}
  ${dls.length?head('Échéances','d'):''}${dls.map(x=>item('d:'+x.id,'d',esc(x.t||'Échéance')+(x.date?` <span class="mut">${esc(x.date)}</span>`:''))).join('')}
  ${(S.routines||[]).length?head('Routines','r'):''}${(S.routines||[]).map(x=>item('r:'+x.id,'r',esc(x.name||'Routine')+(x.time?` <span class="mut">${esc(x.time)}</span>`:''))).join('')}
  </div><div class="mut" id="gpsum" style="margin-top:8px" role="status">Aucun lien pour l’instant : tu pourras en ajouter plus tard.</div></div>`};
const sg=ACT.savegoal;
ACT.savegoal=function(el){const isNew=!el.dataset.id,links=isNew?__gp.collect():[],n0=S.goals.length;
  sg.apply(this,arguments);
  if(!isNew||!links.length||S.goals.length===n0)return;
  const g=S.goals[S.goals.length-1];
  mut(()=>{for(const l of links){const k=l.slice(0,l.indexOf(':')),id=l.slice(l.indexOf(':')+1);
    if(k==='ch'){const c=cst(id),a=goalsOf(id).slice();if(!a.includes(g.id))a.push(g.id);if(CHS[id]&&CHS[id].custom&&!(S.cs[id]&&S.cs[id].g))CHS[id].goals=a;c.g=a}
    else if(k==='t'){const x=S.tasks.find(y=>y.id===id);if(x)x.goal=g.id}
    else if(k==='d'){const x=S.deadlines.find(y=>y.id===id);if(x)x.goal=g.id}
    else if(k==='r'){const x=S.routines.find(y=>y.id===id);if(x)x.goal=g.id}}},'Objectif relié à '+links.length+' élément(s)');
  toast('Objectif créé, '+links.length+' élément(s) relié(s)')};
})();


