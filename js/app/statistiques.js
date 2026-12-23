'use strict';
/* ===== Stats ===== */
function inPeriod(d,per,ref){
  if(!d)return false;
  if(per==='all')return true;
  if(per==='day')return d===ref;
  if(per==='week'){const m=mondayOf(ref);return d>=m&&d<=addD(m,6)}
  if(per==='month')return d.slice(0,7)===ref.slice(0,7);
  if(per==='year')return d.slice(0,4)===ref.slice(0,4);
}
/* temps réellement compté : une séance créée en cochant « appris » n'a pas été chronométrée */
const isAuto=s=>!!s.auto||/^créée en cochant/.test(s.note||'');const spent=s=>s.real||(isAuto(s)?0:s.dur||0);
function vStats(){
  const T=tab.stats||(tab.stats={per:'week',ref:TODAY()});const{per,ref}=T;
  const doneCh=allIds().filter(id=>isDone(id)&&inPeriod(S.cs[id].cd,per,ref));
  const ses=S.sessions.filter(s=>s.done&&!s.log&&(!isAuto(s)||s.real)&&inPeriod(s.date,per,ref));
  const fcl=(S.fcLog||[]).filter(f=>inPeriod(f.date,per,ref)&&CHS[f.cid]);
  const mins=ses.concat(fcl).reduce((a,s)=>a+spent(s),0);
  const rs=Object.entries(S.res).filter(([k,v])=>(v.s==='done'||v.s==='corrected')&&inPeriod(v.d,per,ref)).length;
  const tk=S.tasks.filter(x=>x.status==='done'&&inPeriod(x.doneAt,per,ref)).length;
  const rep=S.tasks.reduce((a,x)=>a+(x.rep||0),0);
  const er=S.errors.filter(e=>inPeriod(e.date,per,ref)).length;
  const bySub={};ses.concat(fcl).forEach(s=>{const k=s.cid?chSubjKey(s.cid):'perso';bySub[k]=(bySub[k]||0)+spent(s)});
  const days=per==='day'?[ref]:per==='week'?Array.from({length:7},(_,i)=>addD(mondayOf(ref),i)):per==='month'?Array.from({length:new Date(+ref.slice(0,4),+ref.slice(5,7),0).getDate()},(_,i)=>ref.slice(0,8)+pad(i+1)):[];
  const per2=days.map(d=>S.sessions.filter(s=>s.done&&!s.log&&s.date===d).concat((S.fcLog||[]).filter(f=>f.date===d)).reduce((a,s)=>a+spent(s),0));
  if(per==='year'){const all=S.sessions.filter(s=>s.done&&!s.log).concat(S.fcLog||[]);for(let m=1;m<=12;m++){const k=ref.slice(0,5)+pad(m);days.push(k+'-01');per2.push(all.filter(s=>(s.date||'').startsWith(k)).reduce((a,s)=>a+spent(s),0))}}
  const mx=Math.max(60,...per2);
  const chart=days.length?`<svg viewBox="0 0 ${days.length*28+10} 120" width="100%" style="max-width:${days.length*40+20}px"><g>${per2.map((v,i)=>`<rect x="${i*28+8}" y="${100-v/mx*90}" width="18" height="${v/mx*90}" rx="3" fill="var(--ink)"/><text x="${i*28+17}" y="114" font-size="8" text-anchor="middle" fill="var(--fg2)">${per==='year'?MONL[P(days[i]).getMonth()].slice(0,3):P(days[i]).getDate()}</text>`).join('')}</g></svg>`:'<div class="mut sm">Choisis une période pour voir le graphique.</div>';
  const subTot=Object.values(bySub).reduce((a,b)=>a+b,0)||1;
  const g=S.goals.map(g=>{const ids=allIds().filter(id=>goalsOf(id).includes(g.id));return{g,n:ids.length,d:ids.filter(isDone).length}}).filter(x=>x.n);
  const hab=S.routines.map(r=>{let n=0,d=0;for(let i=0;i<30;i++){const x=addD(TODAY(),-i);if(routineOn(r,x)){n++;if(routineDone(r,x))d++}}return{r,n,d}});
  const L=[];
  if(doneCh.length)L.push(`${doneCh.length} chapitre(s) terminé(s) sur la période.`);
  if(mins)L.push(`${dur(mins)} de travail enregistré.`);
  const lateN=allIds().filter(id=>planned(id)&&planned(id)<TODAY()&&!isDone(id)).length;
  if(lateN)L.push(`${lateN} chapitre(s) restent en retard : l’assistant peut proposer une replanification.`);
  const m0=Object.entries(bySub).sort((a,b)=>b[1]-a[1])[0];if(m0)L.push(`Matière la plus travaillée : ${SUBJ[m0[0]]||'divers'}.`);
  return`<div class="top"><div><h1>Suivi et statistiques</h1><div class="sub">${per==='all'?'Depuis le début':fmt(ref)}</div></div>${per==='all'?'':`<div class="row"><button class="btn ico" data-a="sref" data-v="-1">‹</button><button class="btn ico" data-a="sref" data-v="1" ${ref>=TODAY()?"disabled":""}>›</button></div>`}</div>
  <div class="tabs">${[['day','Jour'],['week','Semaine'],['month','Mois'],['year','Année'],['all','Global']].map(m=>`<button class="tab ${per===m[0]?'on':''}" data-a="sper" data-v="${m[0]}">${m[1]}</button>`).join('')}</div>
  <div class="grid g3" style="margin-bottom:16px">${[['Chapitres terminés',doneCh.length],['Temps de travail',dur(mins)],['Séances',ses.length],['Cases d’exercices',rs],['Tâches terminées',tk],['Erreurs notées',er]].map(a=>`<div class="card"><div class="mut sm">${a[0]}</div><div style="font-size:24px;font-weight:700;letter-spacing:-.02em">${a[1]}</div></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h2>${per==='year'?'Temps par mois':'Temps par jour'}</h2>${chart}</div>
  <div class="card"><h2>Répartition par matière</h2>${Object.entries(bySub).map(([k,v])=>`<div><div class="row sm"><span class="dot" style="background:${colOf(k)}"></span><span class="grow">${SUBJ[k]||'Divers'}</span><span class="mut">${dur(v)}</span></div>${bar(v*100/subTot,colOf(k))}</div>`).join('')||'<div class="mut">Aucune séance terminée sur la période. Coche tes séances pour alimenter ce graphique.</div>'}</div>
  <div class="card"><h2>Avancement par objectif</h2>${g.map(x=>`<div style="margin-bottom:8px"><div class="row sm"><span class="grow">${esc(x.g.name)}</span><span class="mut">${x.d}/${x.n}</span></div>${bar(pct(x.d,x.n))}</div>`).join('')}</div>
  <div class="card"><h2>Régularité (30 jours)</h2>${hab.map(h=>`<div class="row sm"><span class="grow">${esc(h.r.name)}</span><span class="mut">${h.d}/${h.n}</span></div>${bar(pct(h.d,h.n),'var(--good)')}`).join('')||'<div class="mut">Aucune routine.</div>'}<div class="tag" style="margin-top:8px">Tâches reportées au total : ${rep}</div></div>
  <div class="card" style="grid-column:1/-1"><h2>Bilan</h2>${L.length?L.map(x=>`<div>${esc(x)}</div>`).join(''):'<div class="mut">Pas encore assez de données pour ce bilan.</div>'}<div class="row" style="margin-top:8px"><button class="btn sm" data-a="aibilan">Demander un commentaire à l’assistant</button></div><div id="bilan" class="mut" style="margin-top:8px;white-space:pre-wrap"></div></div></div>`}

