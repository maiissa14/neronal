'use strict';
/* ===== Objectifs ===== */
function vGoals(){
  const T=tab.goals||(tab.goals={g:(S.goals[0]||{}).id||''});
  const g=S.goals.find(x=>x.id===T.g)||S.goals[0];
  const ids=allIds().filter(id=>goalsOf(id).includes(g.id));
  const done=ids.filter(isDone).length,mast=ids.filter(id=>stOf(id,'m')).length;
  const sk_=id=>{try{return chSubjKey(id)}catch(e){return CHS[id].s}},bySub=[...new Set([...SUBJ_ORDER.filter(s=>ids.some(id=>sk_(id)===s)),...ids.map(sk_)])].map(s=>{const l=ids.filter(id=>sk_(id)===s);return{s,n:l.length,d:l.filter(isDone).length}}).filter(x=>x.n);
  const dls=S.deadlines.filter(d=>d.goal===g.id).sort((a,b)=>(a.date||'9999')<(b.date||'9999')?-1:1);
  const tasks=S.tasks.filter(x=>x.goal===g.id);
  return`<div class="top"><div><h1>${window.goalsLabel?goalsLabel():'Objectifs'}</h1><div class="sub">Un tableau de bord par objectif. Les chapitres communs restent un seul chapitre relié à plusieurs objectifs.</div></div><button class="btn" data-a="newgoal">+ Objectif</button></div>
  <div class="tabs">${S.goals.map(x=>`<button class="tab ${x.id===g.id?'on':''}" data-a="gtab" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
  <div class="grid g2">
  <div class="card"><div class="row" style="flex-wrap:wrap"><h2 class="grow" style="margin:0;flex:1 1 160px;overflow-wrap:anywhere">${esc(g.name)}</h2><span class="pill">priorité ${S.set.prios[(g.prio||2)]||''}</span><button class="btn sm" data-a="editgoal" data-id="${g.id}">Modifier</button></div>
   <p class="mut">${esc(g.desc)||'Pas de présentation.'}</p>${g.cond?`<h3>Conditions d’inscription</h3><p>${esc(g.cond)}</p>`:''}
   <div class="row nw">${(()=>{const T1=tasks.filter(x=>!(x.rec&&x.rec.f)),d1=T1.filter(x=>x.status==='done').length;return ring(pct(done+d1,ids.length+T1.length))+`<div class="grow"><b>${done}</b> / ${ids.length} chapitres appris${T1.length?`<br><b>${d1}</b> / ${T1.length} tâches faites`:''}<div class="mut sm">${mast} maîtrisés</div>`})()}</div></div>
   <div style="display:grid;gap:8px;margin-top:12px">${bySub.map(b=>`<div><div class="row sm"><span class="dot" style="background:${colOf(b.s==='pc'?'physique':b.s)}"></span><span class="grow">${b.s==='pc'?'Physique-chimie':esc(SUBJ[b.s]||b.s)}</span><span class="mut">${b.d}/${b.n}</span></div>${bar(pct(b.d,b.n),colOf(b.s==='pc'?'physique':b.s))}</div>`).join('')||'<div class="mut">Aucun chapitre relié. Utilise « Modifier » ou « Choisir ce qui est relié ».</div>'}</div>
   ${false?'<div class="tiny" style="margin-top:8px">Les liens chapitres ↔ objectif sont posés par défaut (à vérifier) : modifie-les dans chaque fiche.</div>':''}</div>
  <div class="card"><div class="row"><h2 class="grow" style="margin:0">Dates et échéances</h2><button class="btn sm" data-a="newdl" data-goal="${g.id}">+ Date</button></div>${dls.map(d=>dlRow(d,{notes:1})).join('')||'<div class="mut">Aucune date.</div>'}</div>
  <div class="card"><h2>Documents à préparer</h2>${g.docs.map((d,i)=>`<div class="li ${d.done?'done':''}">${chk(d.done,'tgdoc',g.id+'|'+i)}<span class="tt">${esc(d.t)}</span><button class="btn sm ghost bad" data-a="deldoc" data-id="${g.id}|${i}">Retirer</button></div>`).join('')||'<div class="mut">Aucun document listé.</div>'}<div class="row" style="margin-top:8px"><input type="text" id="newdoc" placeholder="Nouveau document…" class="grow"><button class="btn sm" data-a="adddoc" data-id="${g.id}">Ajouter</button></div></div>
  <div class="card"><h2>Tâches administratives et projets liés</h2>${tasks.map(x=>`<div class="li ${x.status==='done'?'done':''}">${chk(x.status==='done','tgtask',x.id+'|')}<span class="tt">${esc(x.t)} ${x.due?'<span class="tag">'+fmt(x.due)+'</span>':''}</span><button class="btn sm" data-a="edittask" data-id="${x.id}">Voir</button></div>`).join('')||'<div class="mut">Aucune tâche liée.</div>'}<div style="margin-top:8px"><button class="btn sm" data-a="newtask" data-goal="${g.id}">Nouvelle tâche liée</button></div></div>
  <div class="card"><h2>Ressources et notes</h2><textarea data-c="gnote" data-id="${g.id}" data-k="resources" placeholder="Ressources à consulter…">${esc(g.resources)}</textarea><textarea data-c="gnote" data-id="${g.id}" data-k="notes" placeholder="Notes personnelles…" style="margin-top:8px">${esc(g.notes)}</textarea></div>
  
  </div>`}
/* ===== Reminders ===== */
function dueReminders(){
  const now=Date.now();const out=[];
  const chk1=(it,kind)=>{
    if(!it.date)return;const rems=it.rem||(kind==='t'?S.set.rem:[]);
    for(const r of rems){
      const[h,m]=(r.t||'09:00').split(':').map(Number);const d=P(addD(it.date,-(r.o||0)));d.setHours(h,m,0,0);
      const key=it.id+'|'+d.getTime();
      if(d.getTime()<=now&&d.getTime()>now-48*3600e3&&!S.remDone[key])out.push({key,t:it.t,when:fmt(it.date)+(it.time?' '+it.time:'')});
    }};
  S.tasks.filter(x=>x.status!=='done'&&!(x.rec&&x.rec.f)).forEach(x=>chk1(x,'t'));
  S.events.filter(x=>!(x.rec&&x.rec.f)).forEach(x=>chk1(x,'e'));
  S.deadlines.filter(x=>!x.done).forEach(x=>chk1(x,'d'));
  return out}

/* ===== Tâches ===== */
function vTasks(){
  const T=tab.tasks||(tab.tasks={f:{cat:'',prio:'',st:'open',q:'',k:''}});const f=T.f;const t=TODAY();
  let L=S.tasks.slice();if(T.z==='etu')L=L.filter(x=>x.cat==='Études');
  if(f.st==='open')L=L.filter(x=>x.status!=='done'||(x.rec&&x.rec.f));else if(f.st==='done')L=L.filter(x=>x.status==='done');
  if(f.cat)L=L.filter(x=>x.cat===f.cat);if(f.prio!=='')L=L.filter(x=>String(x.prio)===f.prio);
  if(f.k==='latex')L=L.filter(x=>x.kind==='latex');if(f.k==='mand')L=L.filter(x=>x.mand);
  if(f.q)L=L.filter(x=>x.t.toLowerCase().includes(f.q.toLowerCase()));
  L.sort((a,b)=>(a.date||'9999')<(b.date||'9999')?-1:(a.date||'9999')>(b.date||'9999')?1:b.prio-a.prio);
  return`<div class="top"><div><h1>Tâches</h1><div class="sub">${S.tasks.filter(x=>x.status!=='done').length} ouvertes · ${S.tasks.filter(x=>x.status!=='done'&&x.date&&x.date<t&&!(x.rec&&x.rec.f)).length} en retard</div></div><button class="btn pri" data-a="newtask">+ Tâche</button></div>
  <div class="card flat" style="margin-bottom:12px"><div class="row">${sel('cat',[['','Toutes catégories']].concat(S.set.cats.map(c=>c[0])),f.cat,'data-c="flt3" data-k="cat"')}${sel('prio',[['','Toutes priorités']].concat(S.set.prios.map((p,i)=>[String(i),p])),f.prio,'data-c="flt3" data-k="prio"')}${sel('st',[['open','Ouvertes'],['done','Terminées'],['all','Toutes']],f.st,'data-c="flt3" data-k="st"')}${sel('k',[['','Tous types'],['mand','Obligatoires']],f.k,'data-c="flt3" data-k="k"')}<input type="text" placeholder="Rechercher…" value="${esc(f.q)}" data-c="flt3" data-k="q"></div></div>
  <div class="card">${L.map(x=>{const rec=x.rec&&x.rec.f;const dn=rec?!!(x.rd&&x.rd[t]):x.status==='done';const sub=(x.subs||[]);const sd=sub.filter(s=>s.d).length;const late=x.date&&x.date<t&&x.status!=='done'&&!rec;
   return`<div class="li ${dn?'done':''}">${chk(dn,'tgtask',x.id+'|'+(rec?t:''))}<span class="dot" style="background:${catCol(x.cat)}"></span><span class="tt"><button class="btn ghost" style="padding:0;text-align:left" data-a="edittask" data-id="${x.id}">${esc(x.t)}</button> ${x.mand?'<span class="pill">obligatoire</span>':''}<div class="tag ${late?'late':''}">${x.date?fmt(x.date)+(x.time?' '+x.time:''):'sans date'}${rec?' · récurrente':''}${x.est?' · '+dur(x.est):''}${x.due?' · limite '+fmt(x.due):''}${sub.length?' · '+sd+'/'+sub.length+' sous-tâches':''}${x.rep?' · reportée '+x.rep+'×':''}</div></span><span class="pill">${S.set.prios[x.prio]||''}</span><button class="btn sm" data-a="slots" data-id="${x.id}">Reporter</button></div>`}).join('')||'<div class="mut">Aucune tâche.</div>'}</div>`}
function taskModal(x){
  const n=!x.id;x=Object.assign({t:'',desc:'',cat:'Études',prio:1,date:'',time:'',est:30,due:'',status:'todo',goal:'',mand:false,rec:null,rem:null,subs:[],notes:'',cid:''},x);
  const r=x.rec||{};const rem=(x.rem||S.set.rem)[0]||{o:0,t:''};
  return`<h2>${n?'Nouvelle tâche':'Modifier la tâche'}</h2><div class="grid g2">
  ${fld('Titre',inp('t',x.t))}${fld('Catégorie',sel('cat',S.set.cats.map(c=>c[0]),x.cat))}
  ${fld('Priorité',sel('prio',S.set.prios.map((p,i)=>[i,p]),x.prio))}${fld('Objectif lié',sel('goal',[['','Aucun']].concat(S.goals.map(g=>[g.id,g.name])),x.goal))}
  ${fld('Date prévue',inp('date',x.date,'date'))}${fld('Heure',inp('time',x.time,'time'))}
  ${fld('Durée estimée (min)',inp('est',x.est,'number','min="0" step="5"'))}${fld('Échéance limite',inp('due',x.due,'date'))}
  ${fld('Répétition',sel('rf',[['','Aucune'],['daily','Chaque jour'],['weekly','Chaque semaine'],['monthly','Chaque mois']],r.f||''))}${fld('Rythme',sel('rev',[[1,'Chaque semaine'],[2,'Une semaine sur deux'],[3,'Une semaine sur trois'],[4,'Une semaine sur quatre']],String(r.every||1)))}${fld('Si une semaine sur deux (ou plus) : commence la semaine du',inp('rwf',(r.from||mondayOf(x.date||TODAY())),'date'))}
  ${fld('Jours (semaine)',`<div class="row">${[1,2,3,4,5,6,0].map(d=>`<label class="sw"><input type="checkbox" name="rd${d}" ${(r.days||[]).includes(d)?'checked':''}>${DOW[d].replace('.','')}</label>`).join('')}</div>`)}${fld('Fin de répétition',inp('rend',r.end||'','date'))}
  ${fld('Rappel : jours avant',inp('remo',rem.o,'number','min="0"'))}${fld('Rappel : heure (vide = aucun)',inp('remt',rem.t,'time'))}</div>
  <label class="sw" style="margin:8px 0"><input type="checkbox" name="mand" ${x.mand?'checked':''}> Tâche obligatoire</label>
  ${fld('Description',`<textarea name="desc">${esc(x.desc)}</textarea>`)}${fld('Sous-tâches (une par ligne, ajoute « [x] » devant celles déjà faites)',`<textarea name="subs">${esc((x.subs||[]).map(s=>(s.d?'[x] ':'')+s.t).join('\n'))}</textarea>`)}
  ${x.cid?`<div class="tag">Liée au chapitre ${chCode(x.cid)} ${esc(chTitle(x.cid))}</div>`:''}
  <div class="row" style="margin-top:12px"><button class="btn pri" data-a="savetask" data-id="${x.id||''}">Enregistrer</button>${!n?`<button class="btn" data-a="slots" data-id="${x.id}">Reporter</button><button class="btn bad" data-a="deltask" data-id="${x.id}">Supprimer</button>`:''}<button class="btn" data-a="close">Fermer</button></div>`}
/* ===== Routines ===== */
function vRout(){
  const d=(tab.rout&&tab.rout.date)||TODAY();
  const days=Array.from({length:14},(_,i)=>addD(d,i-13));
  return`<div class="top"><div><h1>Routines et habitudes</h1><div class="sub">${fmtY(d)}</div></div><div class="row"><button class="btn ico" data-a="rdate" data-v="-1">‹</button><button class="btn" data-a="rdate" data-v="0">Aujourd’hui</button><button class="btn ico" data-a="rdate" data-v="1">›</button><button class="btn pri" data-a="newrout">+ Routine</button></div></div>
  ${S.routines.map(r=>{const on=routineOn(r,d);const lg=(r.log||{})[d]||{};let streak=0;for(let i=0;i<400;i++){const x=addD(TODAY(),-i);if(!routineOn(r,x))continue;if(routineDone(r,x))streak++;else if(i>0||x!==TODAY())break;else continue}
  return`<div class="card" style="margin-bottom:12px"><div class="row"><h2 class="grow" style="margin:0">${esc(r.name)} <span class="tag">${r.time||''} ${r.freq==='weekly'?'· '+(r.days||[]).map(x=>DOW[x].replace('.','')).join(' '):'· chaque jour'}</span></h2><span class="pill">série ${streak} j</span><button class="btn sm" data-a="editrout" data-id="${r.id}">Modifier</button></div>
  ${on?r.steps.map(s=>`<div class="li ${lg[s.id]?'done':''}">${chk(lg[s.id],'rtstep',r.id+'|'+s.id+'|'+d)}<span class="tt">${esc(s.t)}</span></div>`).join('')||'<div class="mut">Ajoute des étapes.</div>':'<div class="mut">Pas prévue ce jour.</div>'}
  <div class="row" style="gap:3px;margin-top:8px">${days.map(x=>`<span title="${fmt(x)}" style="width:14px;height:14px;border-radius:4px;background:${!routineOn(r,x)?'transparent;border:1px dashed var(--line)':routineDone(r,x)?'var(--good)':x>TODAY()?'var(--bg3)':'var(--bad);opacity:.45'}"></span>`).join('')}<span class="tiny">14 derniers jours</span></div></div>`}).join('')||'<div class="card mut">Aucune routine. Exemples : routine du matin, relecture du soir, sport, anglais quotidien. Tu les crées avec « + Routine ».</div>'}`}
function routChart(){const PAL=[100,80,62,48,90,70,55,40].map(n=>'color-mix(in srgb,var(--ac) '+n+'%,var(--bg))'),N=30,days=Array.from({length:N},(_,i)=>addD(TODAY(),i-N+1)),W=640,H=240,pl=54,pb=24;
 const xs=i=>pl+i*(W-pl-10)/(N-1),ys=v=>10+(1-v)*(H-10-pb);
 const val=(r,d)=>{if(!routineOn(r,d))return null;const l=(r.log||{})[d]||{};return r.steps.length?r.steps.filter(s=>l[s.id]).length/r.steps.length:0};
 const lines=S.routines.map((r,k)=>{const c=PAL[k%PAL.length];let p='',on=false;days.forEach((d,i)=>{const v=val(r,d);if(v==null){on=false;return}p+=(on?'L':'M')+xs(i).toFixed(1)+' '+ys(v).toFixed(1);on=true});
  return `<path d="${p}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`+days.map((d,i)=>{const v=val(r,d);return v==null?'':`<circle cx="${xs(i).toFixed(1)}" cy="${ys(v).toFixed(1)}" r="3.2" fill="${c}"><title>${esc(r.name)} · ${fmt(d)} · ${Math.round(v*100)} %</title></circle>`}).join('')}).join('');
 const gr=[0,.5,1].map(v=>`<line x1="${pl}" x2="${W-10}" y1="${ys(v)}" y2="${ys(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${pl-8}" y="${ys(v)+4}" text-anchor="end" font-size="12" fill="currentColor" fill-opacity=".6">${v*100} %</text>`).join('');
 const xl=[0,10,20,29].map(i=>`<text x="${xs(i)}" y="${H-6}" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".6">${fmt(days[i])}</text>`).join('');
 const rate=r=>{const v=days.map(d=>val(r,d)).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*100):0};
 return `<div class="card" style="margin-bottom:12px"><h2>Suivi des 30 derniers jours</h2><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;color:var(--fg)" role="img" aria-label="Part des étapes faites chaque jour, par routine">${gr}${xl}${lines}</svg><div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">${S.routines.map((r,k)=>`<span class="row sm" style="gap:6px"><span class="dot" style="background:${PAL[k%PAL.length]}"></span>${esc(r.name)} · ${rate(r)} % en moyenne</span>`).join('')}</div></div>`}
function routModal(r){
  const n=!r.id;r=Object.assign({name:'',time:'',freq:'daily',days:[],steps:[],start:TODAY()},r);
  return`<h2>${n?'Nouvelle routine':'Modifier la routine'}</h2><div class="grid g2">${fld('Nom',inp('name',r.name))}${fld('Heure habituelle',inp('time',r.time,'time'))}${fld('Fréquence',sel('freq',[['daily','Chaque jour'],['weekly','Certains jours']],r.freq))}${fld('À partir du',inp('start',r.start,'date'))}${fld('Rythme',sel('rev',[[1,'Chaque semaine'],[2,'Une semaine sur deux'],[3,'Une semaine sur trois'],[4,'Une semaine sur quatre']],String(r.every||1)))}${fld('Si une semaine sur deux (ou plus) : commence la semaine du',inp('rwf',(r.wfrom||mondayOf(r.start||TODAY())),'date'))}</div><div class="tiny" style="margin:-4px 0 8px">Une semaine sur deux compte à partir de la semaine indiquée.</div>
  ${fld('Jours',`<div class="row">${[1,2,3,4,5,6,0].map(d=>`<label class="sw"><input type="checkbox" name="rd${d}" ${(r.days||[]).includes(d)?'checked':''}>${DOW[d].replace('.','')}</label>`).join('')}</div>`)}
  ${fld('Étapes (une par ligne)',`<textarea name="steps">${esc(r.steps.map(s=>s.t).join('\n'))}</textarea>`)}
  <div class="row" style="margin-top:12px"><button class="btn pri" data-a="saverout" data-id="${r.id||''}">Enregistrer</button>${!n?`<button class="btn bad" data-a="delrout" data-id="${r.id}">Supprimer</button>`:''}<button class="btn" data-a="close">Fermer</button></div>`}
