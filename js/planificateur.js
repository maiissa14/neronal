/* Organisation automatique : place chapitres et tâches selon le temps réel, les dates limites et les priorités.
   Tout passe par une proposition à accepter (semaine) ou par une action annulable (heures d'une journée). */
(function(){
'use strict';
const HOR=21,PERSO=120;/* jours regardés ; minutes par jour pour les tâches hors études */
const study=t=>t.cat==='Études';
/* charge d'étude d'un jour comparée au temps disponible */
window.dayLoad=d=>{const h=PLAN.hours(S,d);if(h==null)return{need:0,max:null};
  return{need:Math.round(PLAN.study(S,d,PLAN.ctx(S))+allIds().filter(id=>planned(id)===d&&!isDone(id)).length*(S.set.chapMin||60)),max:Math.round(Math.min(h*60,PLAN.free(S,d)))}};
ACT.lighten=()=>{analyze('over');view='ai';render()};

function plan(){const t=TODAY(),cx=PLAN.ctx(S),days=Array.from({length:HOR},(_,i)=>addD(t,i)).filter(d=>!isPause(d)),nCh={},used={},perso={};
  for(const id of allIds()){const d=planned(id);if(d>=t&&!isDone(id))nCh[d]=(nCh[d]||0)+1}
  for(const x of S.tasks)if(!study(x)&&!x.mg&&x.status!=='done')for(const d of days)if(x.date&&occurs(x,d))perso[d]=(perso[d]||0)+(+x.est||30);
  const items=[];
  for(const x of S.tasks){if(x.status==='done'||x.mg||(x.rec&&x.rec.f)||(x.date&&x.date>=t))continue;
    const g=PLAN.goal(S,[x.goal]),due=x.due&&x.due<g.due?x.due:g.due,n=due.startsWith('9999')?30:Math.min(60,diff(t,due));
    items.push({x,due,score:n-(+x.prio||0)*4-(x.mand?8:0)-g.prio*2})}
  for(const id of allIds()){const d=planned(id);if(isDone(id)||(d&&d>=t))continue;const g=PLAN.goal(S,goalsOf(id));
    items.push({id,due:g.due,score:(g.due.startsWith('9999')?40:Math.min(60,diff(t,g.due)))-g.prio*2+(d?0:5)})}
  items.sort((a,b)=>a.score-b.score||(a.id&&b.id?ordOf(a.id)-ordOf(b.id):0));
  const ch=[],out=[];
  for(const it of items){let to='';
    if(it.id)to=days.find(d=>d<=it.due&&(nCh[d]||0)<PLAN.cap(S,d,cx)&&(PLAN.left(S,d,cx)==null||PLAN.left(S,d,cx)-(used[d]||0)-(nCh[d]||0)*(S.set.chapMin||60)>=Math.min(S.set.chapMin||60,30)));
    else{const e=+it.x.est||30;to=days.find(d=>d<=it.due&&(study(it.x)?(PLAN.left(S,d,cx)==null||PLAN.left(S,d,cx)-(used[d]||0)-(nCh[d]||0)*(S.set.chapMin||60)>=e):(perso[d]||0)+e<=PERSO&&PLAN.free(S,d)>=e))}
    if(!to){out.push(it);continue}
    if(it.id){nCh[to]=(nCh[to]||0)+1;PLAN.add(cx,S,to);ch.push({k:'chdate',id:it.id,to})}
    else{if(study(it.x))used[to]=(used[to]||0)+(+it.x.est||30);else perso[to]=(perso[to]||0)+(+it.x.est||30);ch.push({k:'taskdate',id:it.x.id,to,why:it.x.due?'limite '+fmt(it.x.due):''})}}
  ch.sort((a,b)=>a.to<b.to?-1:a.to>b.to?1:0);return{ch,out}}
ACT.smartplan=()=>{const {ch,out}=plan(),nm=o=>o.id?chTitle(o.id):o.x.t;
  PROP={title:'Organisation des '+HOR/7+' prochaines semaines',ch:ch.map(c=>({...c,on:true})),
    note:(ch.length?ch.length+' élément(s) sans date ou en retard placés selon ton temps réel (cours, rendez-vous et révisions déduits), les dates limites et tes priorités. Ce qui est déjà planifié ne bouge pas.':'Rien à placer : tout a déjà une date, ou le temps manque.')
     +(out.length?'\n\n'+out.length+' élément(s) ne rentrent pas : '+out.slice(0,6).map(nm).join(', ')+(out.length>6?'…':'')+'. Augmente tes heures dans Paramètres, repousse une date limite ou retire une tâche.':'')};
  view='ai';modal=null;render()};

/* heures d'une journée : le plus exigeant au meilleur moment, 10 minutes de pause, repas et sommeil laissés libres */
ACT.smartday=el=>{const d=el.dataset.date,sl=(S.slots&&S.slots[d])||{},was=window.__inCal;let L=[];window.__inCal=1;try{L=dayItems(d)}finally{window.__inCal=was}
  const s=S.set.sleep||{},w0=Math.max(tmin(s.wake)??420,(S.set.startHour||0)*60),bed=tmin(s.bed)??1380,w1=bed<=w0?1440:Math.min(1440,bed-30);
  const busy=L.filter(i=>!i.all&&i.st!=null).map(i=>[i.st,i.en??i.st+45]).concat([[750,810],[1170,1215]]);
  if(d===TODAY()){const n=new Date();busy.push([0,Math.ceil((n.getHours()*60+n.getMinutes())/15)*15])}
  const hit=(a,len)=>busy.find(([x,y])=>a<y&&a+len>x);
  const find=(from,len)=>{for(let a=Math.ceil(from/15)*15;a+len<=w1;){const h=hit(a,len);if(!h)return a;a=Math.ceil(h[1]/15)*15}return null};
  const dl=k=>k.startsWith('j:')?+S.set.revMin||10:k.startsWith('l:')?20:k.startsWith('t:')?+((S.tasks.find(t=>t.id===k.slice(2))||{}).est)||30:k.startsWith('s:')?+((S.sessions.find(x=>x.id===k.slice(2))||{}).dur)||60:S.set.chapMin||60;
  const todo=slotItems(d).filter(i=>{const k=i.k;if(sl[k]||/^[erd]:/.test(k))return false;
    if(k.startsWith('t:')){const t=S.tasks.find(x=>x.id===k.slice(2));return !!t&&!!t.date&&tmin(t.time)==null&&!(t.rec&&t.rec.f?(t.rd||{})[d]:t.status==='done')}
    if(k.startsWith('s:'))return !(S.sessions.find(x=>x.id===k.slice(2))||{}).done;
    if(k.startsWith('l:'))return !(S.fiche||{})[k.slice(2)];return k.includes(':')||!isDone(k)}).map(i=>({k:i.k,len:Math.max(15,Math.ceil(dl(i.k)/15)*15),hard:!/^[jlt]:/.test(i.k)}));
  todo.sort((a,b)=>b.hard-a.hard||b.len-a.len);
  const start={am:w0,pm:810,eve:1080}[S.set.best]??w0,put={};let miss=0;
  for(const i of todo){let a=find(i.hard?Math.max(w0,start):w0,i.len);if(a==null)a=find(w0,i.len);if(a==null){miss++;continue}put[i.k]={st:a,dur:i.len};busy.push([a,a+i.len+10])}
  const n=Object.keys(put).length;if(!n){toast(miss?'Plus assez de temps libre ce jour-là':'Rien à placer ce jour-là');return}
  mut(()=>{Object.assign((S.slots??={})[d]??={},put)},'Heures placées automatiquement');toast(n+' élément(s) placé(s)'+(miss?', '+miss+' ne rentre(nt) pas':''),'undo')};
})();
