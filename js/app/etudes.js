'use strict';
/* ===== Études ===== */
function vStudy(){
  const T=tab.study||(tab.study={t:'plan',from:TODAY(),f:{s:'',g:'',st:'',q:'',o:''}});
  const tabs=[['plan','Par jour'],['chap','Tous les chapitres']];
  let b='';
  if(!tabs.some(x=>x[0]===T.t))T.t='plan';
  if(T.t==='plan')b=studyPlan(T);else if(T.t==='perso'||T.t==='pro')b=studyTasks(T.t);else b=studyChap(T);
  return`<div class="top"><div><h1>Planning</h1><div class="sub">${progress().done} / ${progress().n} chapitres terminés · ${planDays().length} planifiés</div></div><div class="row"><button class="btn" data-a="newch">+ Chapitre</button></div></div>
  <div class="tabs">${tabs.map(x=>`<button class="tab ${T.t===x[0]?'on':''}" data-a="stab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${b}`}
const isProCat=c=>['Professionnel','Projets'].includes(c);
function studyTasks(kind){if(!S.set.cats.some(c=>c[0]==='Professionnel'))S.set.cats.push(['Professionnel','#5e5ce6']);
 const T=tab.study,t=TODAY(),days=Array.from({length:14},(_,i)=>addD(T.from,i)),pro=kind==='pro',SPC=window.spaceOf&&spaceOf(kind),mine=SPC?(x=>x.cat===SPC.name):(x=>isProCat(x.cat)===pro&&!(window.spaceOf&&(S.set.spaces||[]).some(s=>s.name===x.cat)));
 const undated=S.tasks.filter(x=>mine(x)&&!x.date&&x.status!=='done');
 const row=(x,d)=>{const dn=x.rec&&x.rec.f?!!(x.rd&&x.rd[d]):x.status==='done';return hd('t:'+x.id,`<div class="li ${dn?'done':''}">${chk(dn,'tgtask',x.id+'|'+d)}<span class="tt">${x.time?'<b>'+esc(x.time)+'</b> ':''}${esc(x.t)}</span><button class="btn sm" data-a="edittask" data-id="${x.id}">Modifier</button></div>`)};
 const form=d=>`<p style="margin:8px 0;display:flex;gap:6px;flex-wrap:wrap"><input placeholder="Nouvelle tâche ${pro?'pro':'perso'}" aria-label="Nouvelle tâche" style="padding:9px;flex:1;min-width:140px"><input type="time" aria-label="Heure (facultatif)" style="padding:9px"><button class="btn pri" onclick="addDayTask(this,'${d}','${kind}')">Ajouter</button></p>`;
 return `<div class="row" style="margin-bottom:12px"><button class="btn ico" data-a="splnav" data-v="-14">‹</button><b>${fmt(days[0])} → ${fmt(days[13])}</b><button class="btn ico" data-a="splnav" data-v="14">›</button><button class="btn sm" data-a="splnav" data-v="0">Aujourd’hui</button></div>
 <div class="tiny" style="margin-bottom:8px">Glisse ⠿ une tâche sur un autre jour pour la déplacer. Ce que tu ajoutes ici apparaît aussi dans le calendrier et le tableau de bord.</div>
 ${undated.length?`<details class="acc card" data-day="" data-acc="und${kind}" open><summary>Sans date (${undated.length})</summary>${undated.map(x=>row(x,t)).join('')}</details>`:''}
 <div class="pgrid">${days.map(d=>{const L=S.tasks.filter(x=>mine(x)&&x.date&&occurs(x,d));return `<details class="acc card" data-day="${d}" data-acc="${kind}${d}" ${accOpen.has(kind+d)||d===t?'open':''}><summary><span class="dn">${P(d).getDate()}</span><span>${fmtY(d)}${d===t?' · aujourd’hui':''}</span><small>${L.length} tâche(s)</small></summary>${L.map(x=>row(x,d)).join('')||'<div class="tiny">Libre</div>'}${form(d)}</details>`}).join('')}</div>`}
function addDayTask(b,d,kind){const tm=b.previousElementSibling,i=tm.previousElementSibling,t=i.value.trim();if(!t)return;mut(()=>{S.tasks.push(newTask({t,date:d,time:tm.value||'',cat:kind==='pro'?'Professionnel':'Vie personnelle'}))},'Nouvelle tâche')}
function ficheTick(id,on){mut(()=>{(S.fiche??={})[id]=on},'Fiche LaTeX')}
/* fiches : la veille du cours, le soir même, le lendemain, ou un rappel chaque soir (avec les cours du jour) */
const FICHE_OFF={veille:-1,soir:0,lendemain:1,jour:0};
const ficheWhen=()=>FICHE_OFF[S.set.fichesWhen]!=null?S.set.fichesWhen:'veille';
const latexFor=d=>{if(!S.set.fiches)return[];const w=ficheWhen(),o=FICHE_OFF[w];
 return allIds().filter(id=>planned(id)&&(w!=='veille'||!isDone(id))&&(S.fdate?.[id]||addD(planned(id),o))===d)};
const ficheTitle=()=>({veille:'Fiches à préparer (cours du lendemain)',soir:'Fiches à préparer (cours du jour)',lendemain:'Fiches à préparer (cours de la veille)',jour:'Fiches du soir'})[ficheWhen()];
const ficheSoirOn=()=>S.set.fiches&&ficheWhen()==='jour';
const ficheSoirHtml=d=>ficheSoirOn()&&window.ficheSoirRow?ficheSoirRow(d):'';
function dropItem(k,d){if(k.startsWith('ch:'))k=k.slice(3);if(k.startsWith('t:')){const x=S.tasks.find(q=>q.id===k.slice(2));if(x&&(x.date||'')!==(d||''))mut(()=>{x.date=d||''},'Tâche déplacée');return}const type=k[1]===':'?k[0]:'',v=type?k.slice(2):k;
 if(!type){if(d!==(planned(v)||''))mut(()=>{cst(v).d=d},'Chapitre déplacé');return}
 if(!d)return;mut(()=>{if(type==='j')(S.jmove??={})[v]=d;else if(type==='l')(S.fdate??={})[v]=d;else S.res[v].d=d},'Déplacé')}
const hd=(k,body)=>`<div style="display:flex;gap:4px;align-items:center"><span data-drag="${esc(k)}" style="touch-action:none;cursor:grab;padding:8px;font-size:18px;user-select:none;-webkit-user-select:none" aria-label="Déplacer">⠿</span><div style="flex:1;min-width:0">${body}</div></div>`;
function planExtra(d,J,t){const j=J.filter(x=>x.done===d||!x.done&&(d===t?x.due<=t:x.due===d)),lx=latexFor(d),ex=[];
 for(const k of EXS)for(const r of exAll(k))if(exDone(r)&&S.res[r.rid].d===d)ex.push({...r,s:k});
 const sec=(titre,a)=>a.length?`<div style="margin-top:10px"><b>${titre} (${a.length})</b>${a.join('')}</div>`:'';
 return sec('🔁 Réviser',j.map(x=>x.done?jRow(x):hd('j:'+x.key,jRow(x))))
  +sec('📝 '+ficheTitle(),(ficheSoirOn()?[ficheSoirHtml(d)]:[]).concat(lx.map(id=>hd('l:'+id,window.ficheRow?ficheRow(id):esc(chTitle(id))))))
  +exPlan(d)+planOther(d)}
/* le reste du jour, pour que le planning montre la même chose que l'accueil et le calendrier */
function planOther(d){const L=dayItems(d).filter(i=>i.k==='ses'||(i.k==='ev')||(i.k==='task'&&!/^rx_/.test(i.id))||i.k==='due');if(!L.length)return'';
 const row=i=>`<div class="li ${i.done?'done':''}"><span class="dot" style="background:${i.col}"></span><span class="tt">${kindIc(i)}${i.st!=null&&!i.all?'<b>'+mt(i.st)+'</b> ':''}${esc(i.t)}</span>${dashCheck(i,d)}</div>`;
 const G=[['🎓 Cours en classe',i=>i.k==='ev'&&i.cls],['Séances prévues',i=>i.k==='ses'],['Tâches',i=>i.k==='task'||i.k==='due'],['Rendez-vous',i=>i.k==='ev'&&!i.cls]];
 return G.map(([n,f])=>{const l=L.filter(f);return l.length?`<div style="margin-top:10px"><b>${n} (${l.length})</b>${l.map(row).join('')}</div>`:''}).join('')}
function studyPlan(T){
  const J=allJ(),q=wkQ.toLowerCase();const t=TODAY();const from=T.from;const days=Array.from({length:14},(_,i)=>addD(from,i));
  const unpl=allIds().filter(id=>!planned(id)&&!isDone(id));
  const late=allIds().filter(id=>planned(id)&&planned(id)<t&&!isDone(id));
  return`<div class="card flat" style="margin-bottom:12px"><div class="row"><button class="btn sm pri" data-a="smartplan">Organiser automatiquement</button>${late.length?`<button class="btn sm" data-a="replan">Replanifier ${late.length} retard(s)</button>`:''}</div><details data-acc="plus" ${accOpen.has('plus')?'open':''} style="margin-top:8px"><summary class="sm" style="cursor:pointer;min-height:32px;line-height:32px">Plus d’actions</summary><div class="row"><button class="btn sm" data-a="spl" data-v="distrib">Répartir les chapitres sans date</button><button class="btn sm" data-a="spl" data-v="reorg">Réorganiser une période</button><button class="btn sm" data-a="spl" data-v="shift">Décaler à partir d’un jour</button><button class="btn sm bad" data-a="spl" data-v="clear">Retirer les dates d’une période</button></div></details>
  <div class="tiny" style="margin-top:8px">Objectif par défaut : ${S.set.chapRhythm==='semaine'?(S.set.perWeek||5)+' chapitres par semaine, '+S.set.perDay+' par jour travaillé':S.set.chapRhythm==='examen'?S.set.perDay+' chapitres par jour, à partir de '+(S.set.examLead||14)+' jours avant l’examen':S.set.perDay+' chapitres par jour'} (réglable dans Paramètres). Les jours en pause sont ignorés lors des répartitions. Déplacer un chapitre n’en décale aucun autre.</div></div>
  <div class="row" style="margin-bottom:12px"><button class="btn ico" data-a="splnav" data-v="-14">‹</button><b>${fmt(days[0])} → ${fmt(days[13])}</b><button class="btn ico" data-a="splnav" data-v="14">›</button><button class="btn sm" data-a="splnav" data-v="0">Aujourd’hui</button></div>
  <details class="acc card" data-day="" data-acc="pool" ${accOpen.has('pool')?'open':''}><summary>📚 Tous les chapitres</summary>${ecoForm('')}<select style="padding:8px" onchange="wkSub=this.value;wkQ='';render()">${[...new Set(allIds().map(id=>CHS[id].s))].map(s=>`<option value="${s}" ${s===wkSub?'selected':''}>${s==='pc'?'Physique-chimie':SUBJ[s]||s}</option>`).join('')}</select> <input style="padding:8px" placeholder="Rechercher" value="${esc(wkQ)}" onchange="wkQ=this.value;render()"><div style="max-height:240px;overflow:auto">${allIds().filter(id=>q?(chCode(id)+' '+chTitle(id)).toLowerCase().includes(q):CHS[id].s===wkSub).map(wkChip).join('')}</div></details>
  <div class="pgrid">${days.map(d=>{const ids=allIds().filter(id=>planned(id)===d);const ev=S.deadlines.filter(x=>x.date===d);const ps=isPause(d);
   return`<details class="acc card" data-day="${d}" data-acc="p${d}" ${accOpen.has('p'+d)||d===t?'open':''}><summary><span class="dn">${P(d).getDate()}</span><span>${fmtY(d)}${d===t?' · aujourd’hui':''}</span><small>📘 ${ids.length} à apprendre<br>🔁 ${J.filter(x=>!x.done&&(d===t?x.due<=t:x.due===d)).length} à réviser</small></summary><div class="row"><b class="grow ${d===t?'':''}">${fmtY(d)}${d===t?' · aujourd’hui':''}</b><span class="pill ${ids.length>S.set.perDay?'late':''}">${ids.length}/${S.set.perDay}</span><button class="btn sm" data-a="pause" data-date="${d}">${ps?'Reprendre':'Pause'}</button><button class="btn sm" data-a="addtoday" data-date="${d}">+</button></div>
   ${ev.map(x=>`<div class="tag"><span class="dot" style="background:var(--bad)"></span> ${esc(x.t)}</div>`).join('')}${ps?'<div class="mut sm">Jour de pause</div>':''}${ids.length?'<b>📘 Apprendre</b>':''}${ids.map(id=>hd(id,chRow(id,{nodate:1}))).join('')}${!ids.length&&!ps?'<div class="tiny">Libre</div>':''}${planExtra(d,J,t)}${ecoForm(d)}</details>`}).join('')}</div>
  ${late.length?`<details style="margin-top:16px"><summary class="late">En retard (${late.length})</summary><div class="card">${late.sort((a,b)=>planned(a)<planned(b)?-1:1).map(id=>chRow(id,{move:1})).join('')}</div></details>`:''}
  <details style="margin-top:12px" ${unpl.length&&unpl.length<40?'open':''}><summary>Non planifiés (${unpl.length})</summary><div class="card">${unpl.slice(0,150).map(id=>chRow(id,{move:1})).join('')||'<div class="mut">Tout est planifié.</div>'}${unpl.length>150?`<div class="tag">+ ${unpl.length-150} autres : filtre dans « Tous les chapitres »</div>`:''}</div></details>`}
function chapFilter(T){
  const f=T.f;let ids=allIds();
  if(f.s)ids=ids.filter(id=>f.s==='pc'?CHS[id].s==='pc':f.s==='physique'||f.s==='chimie'?chSubjKey(id)===f.s:CHS[id].s===f.s||chSubjKey(id)===f.s);
  if(f.g)ids=ids.filter(id=>goalsOf(id).includes(f.g));
  if(f.o)ids=ids.filter(id=>(CHS[id].o||'').includes(f.o));
  if(f.st==='todo')ids=ids.filter(id=>!isDone(id));else if(f.st==='done')ids=ids.filter(isDone);else if(f.st==='mast')ids=ids.filter(id=>stOf(id,'m'));else if(f.st==='unpl')ids=ids.filter(id=>!planned(id));else if(f.st==='late')ids=ids.filter(id=>planned(id)&&planned(id)<TODAY()&&!isDone(id));
  if(f.q){const q=f.q.toLowerCase();ids=ids.filter(id=>chTitle(id).toLowerCase().includes(q)||chCode(id).toLowerCase()===q)}
  return ids}
function studyChap(T){
  const f=T.f;const ids=chapFilter(T);const lim=T.lim||120;
  return`<div class="card flat" style="margin-bottom:12px"><div class="row">
  ${sel('f_s',[['','Toutes matières'],...xSubj()],f.s,'data-c="flt" data-k="s"')}
  ${sel('f_g',[['','Tous objectifs']].concat(S.goals.map(g=>[g.id,g.name])),f.g,'data-c="flt" data-k="g"')}
  ${sel('f_o',[['','Toute origine']],f.o,'data-c="flt" data-k="o"')}
  ${sel('f_st',[['','Tous statuts'],['todo','À faire'],['done','Terminés'],['mast','Maîtrisés'],['unpl','Non planifiés'],['late','En retard']],f.st,'data-c="flt" data-k="st"')}
  <input type="text" placeholder="Rechercher…" value="${esc(f.q)}" data-c="flt" data-k="q" style="flex:1;min-width:140px"></div><div class="tiny" style="margin-top:8px">${ids.length} chapitre(s)</div></div>
  <div class="card">${ids.slice(0,lim).map(id=>chRow(id)).join('')||'<div class="mut">Aucun chapitre.</div>'}${ids.length>lim?`<div style="margin-top:8px"><button class="btn" data-a="more">Afficher plus</button></div>`:''}</div>`}
