/* Révision : répétition espacée carte par carte, file du jour, erreurs replanifiées, QCM, minuteur, statistiques d'apprentissage.
   Carte : st (1 à 3, dernière note), hist [[date,note]], iv (intervalle en jours), pv (intervalle avant les notes du jour), last, due.
   Erreur : step (0 à 3), next (prochaine date). */

/* ---------- répétition espacée ---------- */
const SRS_DEF={1:1,2:3,3:7};
function srsDue(c){if(c.due)return c.due;if(!c.st)return'';const h=c.hist&&c.hist[c.hist.length-1];return addD(h?h[0]:TODAY(),SRS_DEF[c.st]||1)}
function srsRate(c,v){const t=TODAY();
  if(c.last!==t){c.pv=c.iv||(c.st?SRS_DEF[c.st]:0);c.el=c.last?diff(c.last,t):null}/* plusieurs notes le même jour : seule la dernière compte */
  const p=c.pv||0;
  c.iv=v===1?1:v===2?Math.max(2,Math.round(p*1.2)):!p?3:c.el!=null&&c.el<p?Math.max(p,Math.round(c.el*2.2))/* revue en avance : l'intervalle ne s'allonge pas artificiellement */:Math.max(p+1,Math.round(p*2.2));
  c.iv=Math.min(c.iv,365);
  /* avant un examen, une carte revient toujours au moins une fois avant la date */
  const left=S.set.endDate?diff(t,S.set.endDate):0;if(left>1)c.iv=Math.min(c.iv,left-1);
  c.st=v;c.last=t;c.due=addD(t,c.iv);(c.hist??=[]).push([t,v])}
function srsReset(c){for(const k of ['st','iv','pv','el','last','due'])delete c[k]}

(function(){
'use strict';
const NEWMAX=10;
const cap=()=>{const n=((S.set.rhythm||{}).fc)||0;return n>0?n:30};
const J=()=>allJ().filter(x=>!x.done&&x.due<=TODAY());
const errNext=e=>e.next||addD(e.date||TODAY(),2);
const errDue=()=>S.errors.filter(e=>!e.fixed&&errNext(e)<=TODAY());
/* cartes du jour : les dues d'abord (les plus en retard en premier), puis quelques nouvelles */
function cardsDue(only){const t=TODAY(),old=[],neu=[];let done=0,seen=0;
  for(const cid of allIds())for(const c of (S.cards&&S.cards[cid])||[]){
    if(c.last===t){done++;if((c.hist||[]).filter(h=>h[0]===t).length===(c.hist||[]).length)seen++}
    if(only&&cid!==only)continue;const d=srsDue(c);if(!d)neu.push({cid,c});else if(d<=t)old.push({cid,c})}
  old.sort((a,b)=>srsDue(a.c)<srsDue(b.c)?-1:1);
  const room=only?Infinity:Math.max(0,cap()-done),o=old.slice(0,room);
  return{list:o.concat(neu.slice(0,Math.max(0,Math.min(room-o.length,NEWMAX-(only?0:seen))))),late:old.length,neu:neu.length}}
window.cardsToday=()=>cardsDue().list.length;
window.revCount=()=>cardsDue().list.length+J().length+errDue().length;

/* réviser les cartes d'un chapitre termine la séance « Flashcards » prévue ce jour-là */
function markMem(cids,min){for(const s of S.sessions)if(s.type==='mem'&&!s.done&&s.date===TODAY()&&cids.includes(s.cid)){s.done=true;s.real=0;s.dur=min;s.log=1}}
window.markMem=markMem;
/* ---------- séance de cartes, tous chapitres ---------- */
let R=null;
const live=x=>{const L=(S.cards&&S.cards[x.cid])||[];return L.includes(x.c)?x.c:L.find(c=>c.q===x.c.q&&c.a===x.c.a)};
function start(list,mode){list=list.filter(x=>live(x));if(!list.length){toast('Rien à réviser ici pour le moment');return}
  R={list,i:0,back:false,t0:Date.now(),by:{},n:0,ok:0,mode:mode||'cards',pick:null};document.body.style.overflow='hidden';document.addEventListener('keydown',key);draw()}
function stop(){if(!R)return;const x=R;R=null;document.removeEventListener('keydown',key);document.body.style.overflow='';const o=document.getElementById('fcv');if(o)o.remove();
  if(x.n){const total=Math.max(1,Math.round((Date.now()-x.t0)/60000)),d=new Date(x.t0),at=pad(d.getHours())+':'+pad(d.getMinutes());
    mut(()=>{for(const cid in x.by){const n=x.by[cid];(S.fcLog??=[]).push({id:uid(),cid,date:iso(d),start:at,dur:Math.max(1,Math.round(total*n/x.n)),n});
        if(x.mode==='cards'&&n>=Math.min(10,((S.cards||{})[cid]||[]).length)){const j=reviewsOf(cid).find(r=>!r.done&&r.due<=TODAY());if(j)S.revdone[j.key]=TODAY()}}
      markMem(Object.keys(x.by),total);
      if(x.mode==='qcm')(S.qcm??=[]).push({date:TODAY(),n:x.n,ok:x.ok,ch:x.res})},x.mode==='qcm'?'QCM terminé':'Révision enregistrée');
    toast(x.n+' carte(s) · '+total+' min')}
  else render()}
function key(e){if(!R||document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){e.preventDefault();stop()}
  else if(R.mode==='qcm'){if(/^[1-4]$/.test(e.key)&&R.pick==null&&R.opts&&R.opts[e.key-1])choose(+e.key-1);else if(e.key==='Enter'&&R.pick!=null){e.preventDefault();next()}}
  else if(e.key===' '&&!e.target.matches('button')){e.preventDefault();R.back=!R.back;draw()}
  else if(R.back&&/^[1-3]$/.test(e.key))rate(+e.key)}
function next(){R.i++;R.back=false;R.pick=null;R.opts=null;draw()}
function count(cid){R.by[cid]=(R.by[cid]||0)+1;R.n++}
function rate(v){const x=R.list[R.i],c=live(x);if(c){mut(()=>srsRate(c,v),null);count(x.cid);if(v===1&&!x.again)R.list.push({cid:x.cid,c,again:1})}next()}
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* QCM : réponses courtes seulement. Les mauvaises réponses viennent du même type de cartes, puis du chapitre, puis de la matière,
   et ont une longueur proche : la bonne ne se devine pas à sa taille. */
const norm=a=>String(a).toLowerCase().replace(/[\s.;:!?]+/g,' ').trim(),short=c=>c.a.trim().length<=160;
const poolOf=k=>allIds().filter(id=>chSubjKey(id)===k).flatMap(id=>((S.cards||{})[id]||[]).filter(short).map(c=>({c,id})));
function options(x){const good=norm(x.c.a),seen=new Set([good]),len=x.c.a.length;
  const L=mix(poolOf(chSubjKey(x.cid)).filter(o=>norm(o.c.q)!==norm(x.c.q))).map(o=>({a:o.c.a,p:(o.id===x.cid?0:2)+(o.c.set===x.c.set?0:1)+Math.min(3,Math.abs(o.c.a.length-len)/Math.max(20,len))})).sort((a,b)=>a.p-b.p),o=[];
  for(const y of L){const n=norm(y.a);if(seen.has(n))continue;seen.add(n);o.push(y.a);if(o.length===3)break}
  return mix(o.concat([x.c.a]))}
/* reconnaître est plus facile que retrouver : une bonne réponse fait avancer un peu une carte due ou nouvelle, une erreur la ramène demain */
function choose(i){const x=R.list[R.i],c=live(x),good=R.opts[i]===x.c.a,r=((R.res??={})[x.cid]??=[0,0]);R.pick=i;count(x.cid);r[1]++;
  if(good){R.ok++;r[0]++;const d=c&&srsDue(c);if(c&&(!d||d<=TODAY())&&c.last!==TODAY())mut(()=>{srsRate(c,2);c.hist[c.hist.length-1].push('q')},null)}
  else{(R.miss??=[]).push(x);if(c)mut(()=>{srsRate(c,1);c.hist[c.hist.length-1].push('q')},null)}draw()}
function draw(){let o=document.getElementById('fcv');if(!R)return;
  if(!o){o=document.createElement('div');o.id='fcv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Révision');o.addEventListener('click',click);document.body.append(o)}
  const x=R.list[R.i],end=!x;
  const head='<div class="fcbar"><div class="grow"><b>'+(R.mode==='qcm'?'QCM':'Révision du jour')+'</b><div class="tiny">'+(end?'':esc((SUBJ[chSubjKey(x.cid)]||'')+' · '+chTitle(x.cid)))+'</div></div><button class="btn fcx" data-r="x" aria-label="Quitter la révision">✕</button></div>';
  if(end){o.innerHTML=head+'<div class="fccard fcend"><b style="font-size:24px">Terminé</b><span class="mut">'+(R.mode==='qcm'?R.ok+' bonne(s) réponse(s) sur '+R.n:R.n+' carte(s) notée(s). Chacune reviendra à sa date.')+'</span></div><div class="fcact">'+(R.mode==='qcm'&&R.miss?'<button class="btn" data-r="m">Revoir les '+R.miss.length+' ratée(s)</button>':'')+'<button class="btn pri" data-r="x">Terminer</button></div>'+(R.mode==='qcm'&&R.res?'<div class="card"><b>Par chapitre</b>'+Object.entries(R.res).map(([id,v])=>'<div class="row sm"><span class="grow">'+esc(chTitle(id))+'</span><b>'+v[0]+'/'+v[1]+'</b></div>').join('')+'</div>':'');return}
  const prog='<div class="fcprog"><i style="width:'+Math.round(R.i/R.list.length*100)+'%"></i></div><div class="tiny" style="text-align:right">'+(R.i+1)+' sur '+R.list.length+'</div>';
  if(R.mode==='qcm'){if(!R.opts)R.opts=options(x);
    o.innerHTML=head+prog+'<div class="fccard" style="cursor:default"><span class="tiny">Question</span><div class="face"></div></div><div class="qopts" role="group" aria-label="Réponses">'+R.opts.map((a,i)=>'<button class="btn qo'+(R.pick==null?'':a===x.c.a?' good':i===R.pick?' wrong':'')+'" data-r="o" data-i="'+i+'" '+(R.pick==null?'':'disabled')+'><span class="tiny">'+(i+1)+(R.pick==null?'':a===x.c.a?' ✓':i===R.pick?' ✗':'')+'</span><span class="oa"></span></button>').join('')+'</div><div class="fcact" role="status">'+(R.pick==null?'':'<span class="grow">'+(R.opts[R.pick]===x.c.a?'Bonne réponse':'Raté : la carte reviendra demain')+'</span><button class="btn pri" data-r="n">Suivant</button>')+'</div>';
    rich(o.querySelector('.face'),x.c.q);o.querySelectorAll('.oa').forEach((e,i)=>rich(e,R.opts[i]));return}
  const pv=v=>{const c=JSON.parse(JSON.stringify(x.c));srsRate(c,v);return c.iv===1?'demain':'dans '+c.iv+' j'};
  o.innerHTML=head+prog+'<div class="fccard '+(R.back?'back':'')+'" role="button" tabindex="0" data-r="f" aria-label="Retourner la carte"><span class="tiny">'+(R.back?'Réponse':'Question')+'</span><div class="face"></div></div><div class="fcact">'
    +(R.back?FST.map(([v,n,col])=>'<button class="btn fcr" style="--c:'+col+'" data-r="v" data-i="'+v+'">'+n+' <small>'+pv(v)+'</small></button>').join(''):'<button class="btn pri" data-r="f">Voir la réponse</button>')+'</div>';
  rich(o.querySelector('.face'),R.back?x.c.a:x.c.q)}
function click(e){if(!R||e.target.closest('a'))return;const b=e.target.closest('[data-r]');if(!b)return;const r=b.dataset.r;
  if(r==='x')stop();else if(r==='m'){const l=R.miss;stop();start(l,'cards')}else if(r==='f'){R.back=!R.back;draw()}else if(r==='v')rate(+b.dataset.i);else if(r==='o'){if(R.pick==null)choose(+b.dataset.i)}else if(r==='n')next()}
const quizable=id=>((S.cards||{})[id]||[]).some(short)&&new Set(poolOf(chSubjKey(id)).map(o=>norm(o.c.a))).size>=4;
/* questions : cartes dues et mal sues d'abord, puis nouvelles, puis les autres */
const qRank=c=>{const d=srsDue(c);return c.st===1?0:d&&d<=TODAY()?1:!d?2:c.st===2?3:4};
ACT.rvgo=()=>start(cardsDue().list);
ACT.rvch=el=>start(cardsDue(el.dataset.id).list);
ACT.qcm=el=>{const id=el.dataset.id,ids=id?[id]:allIds().filter(quizable);start(mix(mix(ids.flatMap(i=>S.cards[i].filter(short).map(c=>({cid:i,c})))).sort((a,b)=>qRank(a.c)-qRank(b.c)).slice(0,20)),'qcm')};

/* ---------- erreurs : revues après 2, 7 puis 21 jours ---------- */
const STEP=[2,7,21];
ACT.errok=el=>{const e=S.errors.find(x=>x.id===el.dataset.id);if(!e)return;mut(()=>{e.step=(e.step||0)+1;if(e.step>=STEP.length)e.fixed=true;else e.next=addD(TODAY(),STEP[e.step])},'Erreur retravaillée');toast(e.fixed?'Erreur corrigée pour de bon':'Bien : à revoir le '+fmt(e.next),'undo')};
ACT.errko=el=>{const e=S.errors.find(x=>x.id===el.dataset.id);if(!e)return;mut(()=>{e.step=0;e.next=addD(TODAY(),STEP[0])},'Erreur à revoir');toast('À revoir le '+fmt(e.next),'undo')};

/* ---------- J : « difficile » rapproche la révision suivante ---------- */
ACT.jrate=el=>{const key=el.dataset.id,hard=el.dataset.v==='1';mut(()=>{S.revdone[key]=TODAY();
  if(hard&&!key.startsWith('x|')){const id=key.slice(0,key.lastIndexOf('|')),n=reviewsOf(id).find(r=>!r.done&&r.due>TODAY());if(n)(S.jmove??={})[n.key]=addD(TODAY(),Math.max(1,Math.ceil(diff(TODAY(),n.due)/2)))}},'Révision faite');toast(hard?'Noté : la prochaine révision est rapprochée':'Révision enregistrée','undo')};

/* ---------- page « Mes révisions » : tout ce qui est à revoir aujourd'hui ---------- */
let more=false;ACT.rvmore=()=>{more=!more;render()};
const js0=VIEWS.js;
VIEWS.js=function(){const q=cardsDue(),j=J(),er=errDue(),nj=more?j.length:8,tot=q.list.length+j.length+er.length;
  const all=Object.values(S.cards||{}).some(l=>l.length),quiz=allIds().some(quizable);
  return '<div class="top"><div><h1>Mes révisions</h1><div class="sub">'+(tot?tot+' élément(s) à revoir aujourd’hui':'Rien à revoir aujourd’hui')+'</div></div><div class="row"><button class="btn" data-a="tmstart">Démarrer un minuteur</button></div></div>'
  +'<div class="grid g2" style="margin-bottom:16px"><div class="card"><h2>Flashcards du jour</h2>'+(q.list.length?'<p><b>'+q.list.length+'</b> carte(s) à revoir'+(q.late>q.list.length?' (sur '+q.late+' en attente, limitées à '+cap()+' par jour)':'')+'.</p><button class="btn pri" data-a="rvgo">Commencer</button>':'<p class="mut">'+(all?'Tout est à jour. Chaque carte reviendra à sa propre date.':'Aucune carte pour l’instant.')+'</p>'+(all?'':'<button class="btn" data-a="go" data-v="anki">Créer des flashcards</button>'))+(quiz?' <button class="btn" data-a="qcm">QCM de 20 questions</button>':'')+'</div>'
  +'<div class="card"><h2>Erreurs à retravailler</h2>'+(er.map(e=>'<div class="li"><span class="tt"><b>'+esc(e.ex||'Exercice')+'</b> · '+esc(e.txt)+(e.cid?'<div class="tag">'+esc(chTitle(e.cid))+'</div>':'')+'</span><button class="btn sm" data-a="errok" data-id="'+esc(e.id)+'">Réussie</button><button class="btn sm" data-a="errko" data-id="'+esc(e.id)+'">Encore ratée</button></div>').join('')||'<p class="mut">Aucune erreur à revoir aujourd’hui.</p>')+'</div></div>'
  +'<div class="card" style="margin-bottom:16px"><h2>Cours et exercices à revoir ('+j.length+')</h2>'+(j.slice(0,nj).map(x=>'<div class="li"><span class="dot" style="background:'+chCol(x.id)+'"></span><span class="tt">'+esc(x.txt||chCode(x.id)+' '+chTitle(x.id))+'<div class="tag '+(x.due<TODAY()?'late':'')+'">'+esc(SUBJ[chSubjKey(x.id)]||'')+' · J'+x.d+' · prévu '+fmt(x.due)+'</div></span><button class="btn sm" data-a="jrate" data-v="0" data-id="'+esc(x.key)+'">Fait</button><button class="btn sm" data-a="jrate" data-v="1" data-id="'+esc(x.key)+'">Difficile</button></div>').join('')||'<p class="mut">Rien à revoir. Coche un chapitre quand tu l’as appris : ses révisions apparaîtront ici.</p>')+(j.length>8?'<button class="btn sm" data-a="rvmore" style="margin-top:8px">'+(more?'Réduire':'Voir les '+(j.length-8)+' autres')+'</button>':'')+'</div>'
  +js0.apply(this,arguments).replace(/<h1>[\s\S]*?<\/h1>/,'<h2>Calendrier des révisions</h2>')};

/* paquets : cartes dues et QCM */
const ft=fcTab;fcTab=function(){const t=document.createElement('template');t.innerHTML=ft.apply(this,arguments);
  t.content.querySelectorAll('.stack').forEach(s=>{const m=(s.querySelector('.stk')||s).getAttribute('onclick').match(/fcOpen\('([^']+)'/),id=m&&m[1],r=s.querySelector('.row');if(!id||!r)return;
    const n=cardsDue(id).late;r.insertAdjacentHTML('afterbegin',(n?'<button class="btn sm pri" data-a="rvch" data-id="'+esc(id)+'">Réviser '+n+' due(s)</button>':'')+(quizable(id)?'<button class="btn sm" data-a="qcm" data-id="'+esc(id)+'">QCM</button>':''))});
  return t.innerHTML};

/* ---------- annales : les chapitres ratés deviennent des erreurs à retravailler ---------- */
window.annMissed=a=>'<fieldset style="border:0;padding:0;margin:12px 0 0"><legend>Chapitres à retravailler après ce sujet</legend><div style="max-height:180px;overflow:auto">'+(allIds().map(id=>'<label class="sw" style="display:flex;gap:8px;padding:3px 0"><input type="checkbox" data-miss="'+esc(id)+'" '+((a.miss||[]).includes(id)?'checked':'')+'> '+esc(chTitle(id))+'</label>').join('')||'<span class="mut">Aucun chapitre.</span>')+'</div></fieldset>';
window.annToErrors=a=>{const old=a.miss||[];a.miss=[...document.querySelectorAll('#modal [data-miss]:checked')].map(i=>i.dataset.miss);
  for(const cid of a.miss)if(!old.includes(cid))S.errors.push({id:uid(),fixed:false,ex:a.concours+(a.year?' '+a.year:''),txt:'Points perdus sur « '+chTitle(cid)+' »',date:TODAY(),cid})};

/* ---------- exercices : une seule source, les exercices cochés ---------- */
const exoN=k=>((S.subjects||[]).find(x=>x.k===k)||{}).exoN||(S.set.rhythm||{}).exoN||2;
const doneOn=(k,d)=>exAll(k).filter(r=>exDone(r)&&S.res[r.rid].d===d);
/* la tâche « Exercices » du jour se coche toute seule quand le nombre prévu est atteint (2 = cochée automatiquement) */
window.syncExo=()=>{const t=TODAY();for(const x of S.tasks){const m=x.mg==='rhythm'&&/^rx_(?!fc$)(.+)$/.exec(x.id);if(!m||!occurs(x,t))continue;const ok=doneOn(m[1],t).length>=exoN(m[1]);x.rd=x.rd||{};
  if(ok&&!x.rd[t])x.rd[t]=2;else if(!ok&&x.rd[t]===2)x.rd[t]=0}};
/* cocher la tâche à la main enregistre les exercices manquants ; décocher retire ceux-là seulement */
window.exoTask=(x,d)=>{const k=x.id.slice(3);x.rd=x.rd||{};
  if(x.rd[d]){for(const r of doneOn(k,d))if(S.res[r.rid].auto)delete S.res[r.rid];S.xfree=(S.xfree||[]).filter(f=>!(f.auto===d&&f.s===k));x.rd[d]=0;return}
  let n=exoN(k)-doneOn(k,d).length;const free=(S.xfree||[]).filter(f=>f.s===k&&!exDone(f));
  for(;n>0;n--){let f=free.shift();if(!f){f={rid:'F|'+k+'|'+uid(),s:k,l:'Exercice du '+fmt(d),auto:d};(S.xfree??=[]).push(f)}S.res[f.rid]={s:'done',d,auto:1}}
  x.rd[d]=1};

/* ---------- minuteur de séance (continue après un rechargement) ---------- */
const TK='espace_timer',TY=[['learn','Apprendre'],['rev','Réviser'],['mem','Flashcards'],['exo','Exercices'],['ann','Annales'],['err','Erreurs']];
const T=()=>{try{return JSON.parse(localStorage.getItem(TK)||'null')}catch(e){return null}},setT=v=>{try{v?localStorage.setItem(TK,JSON.stringify(v)):localStorage.removeItem(TK)}catch(e){}bar()};
const secs=t=>Math.floor((t.acc+(t.run?Date.now()-t.run:0))/1000);
function bar(){const t=T();let e=document.getElementById('tmbar');if(!t){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.id='tmbar';e.setAttribute('role','timer');document.body.append(e)}
  const s=secs(t),st=(t.run?'1':'0');if(e.dataset.st!==st){e.dataset.st=st;e.innerHTML='<b></b><button class="btn sm" data-a="tmpause">'+(t.run?'Pause':'Reprendre')+'</button><button class="btn sm pri" data-a="tmstop">Terminer</button>'}
  e.firstChild.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
ACT.tmstart=el=>{if(T()){toast('Un minuteur est déjà en cours');return}modal=null;setT({acc:0,run:Date.now(),cid:el.dataset.cid||''});render()};
ACT.tmpause=()=>{const t=T();if(!t)return;setT(t.run?{...t,acc:t.acc+Date.now()-t.run,run:0}:{...t,run:Date.now()})};
ACT.tmstop=()=>{const t=T();if(!t)return;const m=Math.max(1,Math.round(secs(t)/60)),d=dlg('<h2 style="margin-top:0">Séance de '+dur(m)+'</h2><div class="grid" style="gap:12px">'+fld('Type',sel('tmty',TY,t.cid&&!isDone(t.cid)?'learn':'rev'))+fld('Chapitre','<select name="tmc">'+chapOpts(t.cid)+'</select>')+fld('Durée (min)',inp('tmm',m,'number','min="1" max="1440"'))+'<label class="sw" style="display:flex;gap:8px"><input type="checkbox" name="tmf"> J’ai fini d’apprendre ce chapitre</label></div><div class="row" style="margin-top:12px"><button class="btn pri ok">Enregistrer</button><button class="btn bad no">Ne pas enregistrer</button></div>');
  const g=n=>d.querySelector('[name='+n+']').value;d.querySelector('.no').onclick=()=>{d.close();setT(null)};
  d.querySelector('.ok').onclick=()=>{const ty=g('tmty'),cid=g('tmc'),n=Math.max(1,+g('tmm')||m),fin=d.querySelector('[name=tmf]').checked,b=new Date(Date.now()-n*60000);d.close();setT(null);
    mut(()=>{S.sessions.push({id:uid(),type:ty,cid,date:TODAY(),start:iso(b)===TODAY()?pad(b.getHours())+':'+pad(b.getMinutes()):'',dur:n,real:n,done:true,note:''});
      if(fin&&cid&&!stMan(cid,'c'))toggleStage(cid,'c');
      if(ty==='rev'&&cid){const r=reviewsOf(cid).find(y=>!y.done&&y.due<=TODAY());if(r)S.revdone[r.key]=TODAY()}},'Séance enregistrée');toast('Séance enregistrée : '+dur(n))}};
setInterval(()=>{if(T()||document.getElementById('tmbar'))bar()},1000);

/* ---------- statistiques d'apprentissage ---------- */
const st0=VIEWS.stats;
VIEWS.stats=function(){const h=st0.apply(this,arguments),{per,ref}=tab.stats,t=TODAY(),cards=allIds().flatMap(id=>(S.cards||{})[id]||[]);
  const hs=cards.flatMap(c=>c.hist||[]).filter(x=>x[2]!=='q'&&inPeriod(x[0],per,ref)),good=hs.filter(x=>x[1]>1).length;
  const days=Array.from({length:7},(_,i)=>addD(t,i)),fc=days.map((d,i)=>cards.filter(c=>{const u=srsDue(c);return u&&(i?u===d:u<=d)}).length),mx=Math.max(1,...fc);
  const an=S.annales.filter(a=>typeof a.score==='number'&&a.max).sort((a,b)=>(a.done||'')<(b.done||'')?-1:1).slice(-6),qc=(S.qcm||[]).filter(x=>inPeriod(x.date,per,ref)),qn=qc.reduce((a,x)=>a+x.n,0),qo=qc.reduce((a,x)=>a+x.ok,0);
  const left=S.set.endDate?diff(t,S.set.endDate):0,ids=allIds(),todo=ids.filter(id=>!isDone(id)).length;
  const card='<div class="grid g2" style="margin-top:16px" id="learnstats"><div class="card"><h2>Mémorisation</h2><p>'+(hs.length?'<b>'+Math.round(good/hs.length*100)+' %</b> de cartes retrouvées sur '+hs.length+' réponse(s).':'Aucune carte notée sur la période.')+'</p>'+(qn?'<p>QCM : <b>'+Math.round(qo/qn*100)+' %</b> de bonnes réponses sur '+qn+' question(s).</p>':'')+'<p>Erreurs : '+S.errors.filter(e=>e.fixed).length+' corrigée(s), '+S.errors.filter(e=>!e.fixed).length+' à retravailler.</p></div>'
   +'<div class="card"><h2>Cartes à revoir, 7 prochains jours</h2><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:120px">'+fc.map((n,i)=>'<div style="text-align:center" title="'+fmt(days[i])+' : '+n+'"><div class="tiny">'+n+'</div><div style="height:'+Math.round(n/mx*70)+'px;background:var(--ac);border-radius:4px 4px 0 0"></div><div class="tiny">'+(i?DOW[P(days[i]).getDay()]:'auj.')+'</div></div>').join('')+'</div></div>'
   +'<div class="card"><h2>Avant l’échéance</h2>'+(left>0&&todo?'<p><b>'+todo+'</b> chapitre(s) à terminer en '+left+' jour(s), soit environ '+(Math.ceil(todo/left*70)/10).toLocaleString('fr-FR')+' par semaine.</p>':'<p class="mut">'+(ids.length&&!todo?'Tous les chapitres sont terminés.':'Ajoute une date d’examen et des chapitres.')+'</p>')+'</div>'
   +'<div class="card"><h2>Notes aux annales</h2>'+(an.map(a=>'<div class="row sm"><span class="grow">'+esc(a.concours+' '+(a.year||''))+'</span><b>'+a.score+'/'+a.max+'</b></div>'+bar0(a.score/a.max*100)).join('')||'<p class="mut">Note tes annales pour voir ta progression.</p>')+'</div></div>';
  return h+card};
const bar0=p=>window.barHTML(p);
const s=document.createElement('style');s.textContent=`.qopts{display:grid;grid-template-columns:1fr 1fr;gap:8px;overflow:auto}.qopts .qo{height:auto!important;min-height:56px;border-radius:14px!important;white-space:normal;text-align:left;padding:10px 14px;display:flex;gap:10px;align-items:flex-start}.qopts .qo[disabled]{opacity:1}.qopts .good{outline:3px solid #30a46c}.qopts .wrong{outline:3px solid #e5484d}.fcr small{opacity:.75;margin-left:4px}
#tmbar{position:fixed;left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));z-index:80;display:flex;gap:10px;align-items:center;padding:8px 14px;border-radius:99px;background:var(--bg2);color:var(--fg);border:1px solid var(--line);box-shadow:0 6px 24px rgba(0,0,0,.25);font-variant-numeric:tabular-nums}@media(max-width:640px){.qopts{grid-template-columns:1fr}}`;document.head.append(s);
bar();
})();
window.barHTML=p=>bar(p);
