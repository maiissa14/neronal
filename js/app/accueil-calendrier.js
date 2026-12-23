'use strict';
/* ===== Dashboard ===== */
const exLeft=t=>{const days=Math.max(1,Math.round((new Date(S.set.endDate||addD(TODAY(),150))-new Date(t))/864e5)+1);return EXS.reduce((s,k)=>{const a=exAll(k),m=a.filter(r=>exDone(r)&&S.res[r.rid].d===t).length;return s+Math.max(0,Math.ceil((a.filter(r=>!exDone(r)).length+m)/days)-m)},0)};
const ZONES=[['etu','Études'],['perso','Perso'],['pro','Pro']];
const _h=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c||'');if(m)return[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));const r=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||'');return r?[+r[1],+r[2],+r[3]]:null};
const _hex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const _lum=a=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2])};
const _cr=(a,b)=>{const x=_lum(a),y=_lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const _mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function fxBg(){const f=(S&&S.set&&S.set.fx)||{};return /^#[0-9a-f]{6}$/i.test(f.bg||'')?f.bg:'#1c1c1e'}
function brainBack(){const b=_brainBack();try{const B=_h(b),dark=_cr([255,255,255],B)>=_cr([0,0,0],B),v=dark?'0 1px 3px #000,0 0 10px #000':'0 1px 2px #fff,0 0 8px #fff';if(document.documentElement.style.getPropertyValue('--blbsh')!==v)document.documentElement.style.setProperty('--blbsh',v)}catch(e){}return b}
function _brainBack(){const b=fxBg();try{if(document.querySelector('.hero #brainslot')){const v=getComputedStyle(document.documentElement).getPropertyValue('--bg2').trim(),c=_h(v);if(c)return _hex(_mx(_h(b),c,.55))}}catch(e){}return b}
function fitC(c,target,bg,side){const B=_h(bg||brainBack()),C=_h(c);if(!B||!C)return c;const W=[255,255,255],K=[0,0,0],E=side||(_cr(W,B)>=_cr(K,B)?W:K),T=Math.min(target,_cr(E,B)*.97);
 let lo=0,hi=1,P;if(_cr(C,B)>=T){P=t=>_mx(C,B,t);if(side&&(_lum(C)>_lum(B))!==(_lum(E)>_lum(B)))P=t=>_mx(B,E,t);else{for(let i=0;i<18;i++){const m=(lo+hi)/2;if(_cr(P(m),B)>=T)lo=m;else hi=m}return _hex(P(lo))}lo=0;hi=1;for(let i=0;i<18;i++){const m=(lo+hi)/2;if(_cr(P(m),B)>=T)hi=m;else lo=m}return _hex(P(hi))}
 P=t=>_mx(C,E,t);for(let i=0;i<18;i++){const m=(lo+hi)/2;if(_cr(P(m),B)>=T)hi=m;else lo=m}return _hex(P(hi))}
function zoneColors(){const b=brainBack();return Object.assign({etu:fitC('#4f9dff',4.6,b),perso:fitC('#3fcf8e',4.6,b),pro:fitC('#ff9a3d',4.6,b)},window.spaceColors?spaceColors():{})}
const hhmm=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
setInterval(()=>{const e=document.getElementById('clk');if(e&&e.textContent!==hhmm())e.textContent=hhmm()},5000);
function heroBrain(t){return `<div class="hero hb"><div><h1>Bonjour${S.set.userName?' '+esc(S.set.userName):''}</h1><p class="hd">${DOW[P(t).getDay()].replace('.','')} ${P(t).getDate()} ${MONL[P(t).getMonth()]}</p><p class="tm" id="clk" aria-label="Heure">${hhmm()}</p></div><div id="brainslot" data-mode="zones" aria-label="Cerveau 3D : touche une zone pour l’ouvrir"></div><div class="zbtn">${ZONES.filter(z=>window.zoneOn(z[0])).map(z=>`<button class="btn" data-a="go" data-v="${z[0]}"><span class="dot" style="background:${zoneColors()[z[0]]}"></span>${z[1]}</button>`).join('')}</div></div>`}
function subjCards(){const ids=allIds();const grpOf=k=>((S.subjects||[]).find(x=>x.k===k)||{}).group||'',anyG=subjList().some(grpOf),sl=anyG?subjList().slice().sort((a,b)=>{const x=grpOf(a),y=grpOf(b);if(!x!==!y)return x?-1:1;return x.localeCompare(y,'fr')}):subjList();let lastG=null;return sl.map(k=>{const g=grpOf(k),hd=anyG&&g!==lastG?`<div class="pjg" style="grid-column:1/-1;font-size:13px;color:var(--fg2);margin:6px 2px -4px">${esc(g||'Sans discipline')}</div>`:'';lastG=g;const l=ids.filter(id=>chSubjKey(id)===k),d=l.filter(isDone).length,p=l.length?Math.round(d/l.length*100):0;
  return hd+`<button class="pj" style="--c:${colOf(k)}" onclick="heroOpen('${k}')"><small>${SUBJ[k][0]}</small><b>${SUBJ[k]}</b><span class="ref">${d} sur ${l.length} chapitres</span><span class="pl">${l.length?'Progression':'À ajouter'}<em>${p}%</em></span><i><u style="width:${p}%"></u></i></button>`}).join('')}
function vEtu(){const t=TODAY(),T=tab.study||(tab.study={t:'plan',from:TODAY(),f:{s:'',g:'',st:'',q:'',o:''}});
  const late=allIds().filter(id=>planned(id)&&planned(id)<t&&!isDone(id)).sort((a,b)=>planned(a)<planned(b)?-1:1);
  const lateT=S.tasks.filter(x=>x.status!=='done'&&x.date&&x.date<t&&!(x.rec&&x.rec.f));
  const dl=S.deadlines.filter(d=>d.date&&d.date>=addD(t,-7)&&(!d.done||d.date>=t)).sort((a,b)=>a.date<b.date?-1:1).slice(0,6);
  const pr=progress(),rv=dueReviews();
  return `<div class="top"><div><h1>Études</h1><div class="sub">${pr.done} / ${pr.n} chapitres terminés · ${window.revCount?revCount():rv.length} élément(s) à réviser aujourd’hui</div></div><div class="row"><button class="btn" data-a="go" data-v="ex">Exercices, annales et erreurs</button></div></div>
  <div style="margin:0 0 16px"><div id="brainslot" data-mode="subj" aria-label="Cerveau 3D : touche une matière pour ouvrir ses ressources"></div></div>
  <div class="row" style="justify-content:space-between;align-items:end;flex-wrap:wrap;gap:8px"><h2 class="sec" style="margin:0">Tes matières</h2><div class="row" style="gap:6px;flex-wrap:wrap"><input id="nsn" placeholder="Nouvelle matière" aria-label="Nom de la nouvelle matière" style="padding:9px;min-width:180px"><input id="nsc" type="color" value="#5e8bff" aria-label="Couleur de la matière" style="width:44px;height:40px;padding:2px"><button class="btn pri" data-a="addsubj">+ Matière</button></div></div><div class="pjs" style="margin-top:12px">${subjCards()}</div>
  <div class="dash" style="margin-top:16px">${progCard(pr)}<div class="card c6"><h2>Prochaines échéances</h2>${dl.map(d=>dlRow(d,{edit:false})).join('')||'<div class="mut">Aucune échéance datée.</div>'}<div style="margin-top:8px"><button class="btn sm" data-a="go" data-v="goals">Tous les objectifs</button></div></div>
  <div class="card c6 late"><h2>En retard</h2>${late.length?late.slice(0,3).map(id=>chRow(id)).join('')+(late.length>3?`<div class="tag">+ ${late.length-3} autres</div>`:'')+`<div class="row" style="margin-top:8px"><button class="btn sm" data-a="replan">Replanifier à partir d’aujourd’hui</button><button class="btn sm" data-a="go" data-v="ai">Demander une proposition</button></div>`:'<div class="mut">Aucun chapitre en retard.</div>'}
  ${lateT.length?`<h3 style="margin-top:16px">Tâches en retard</h3>`+lateT.slice(0,5).map(x=>`<div class="li"><span class="tt">${esc(x.t)} <span class="tag late">${fmt(x.date)}</span></span><button class="btn sm" data-a="edittask" data-id="${x.id}">Voir</button></div>`).join(''):''}</div></div>`}
function vSpace(kind){const pro=kind==='pro',SP=window.spaceOf&&spaceOf(kind);tab.study||(tab.study={t:'plan',from:TODAY(),f:{s:'',g:'',st:'',q:'',o:''}});const st=tab['sp'+kind]||(tab['sp'+kind]={t:'t'});
  const k='sp:'+kind,tabs=[['t','Tâches'],['r','Ressources']];
  const body=st.t==='r'?spRes(kind,st):studyTasks(kind);
  return `<div class="top"><div><h1>${SP?esc(SP.name):pro?'Pro':'Perso'}</h1><div class="sub">${SP?esc(SP.desc||'Tâches, routines et ressources'):pro?'Tâches pro, stages et ressources':'Tâches perso, habitudes et ressources'}</div></div><div class="row">${SP?`${(SP.sections||[]).includes('rout')?'<button class="btn" data-a="go" data-v="rout">Routines et habitudes</button>':''}<button class="btn" data-a="spedit" data-id="${esc(SP.id)}">Modifier l’espace</button>`:pro?'<button class="btn" data-a="go" data-v="stage">Stages</button>':'<button class="btn" data-a="go" data-v="rout">Routines et habitudes</button>'}</div></div>
  <div class="tabs">${tabs.map(x=>`<button class="tab ${st.t===x[0]?'on':''}" data-a="sptab" data-k="${kind}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${body}`}
function spLink(b,k){const u=b.previousElementSibling.value.trim();if(!/^https:\/\//.test(u)){toast('Le lien doit commencer par https://');return}addFile(k,{n:u.replace(/^https:\/\//,'').slice(0,60),u})}
function heroOpen(k){exSub=k;exCh='';view='res';modal=null;render()}
function dashAlert(t,late,lateT,dl){
  const next=dl.filter(d=>d.date>=t&&!d.done)[0],todo=allIds().filter(id=>!planned(id)&&!isDone(id)).length;
  const due=S.tasks.filter(x=>x.status!=='done'&&x.due&&x.due<t&&!(x.rec&&x.rec.f)&&!lateT.includes(x)).length;
  const go=(v,l)=>`<button class="btn sm" data-a="go" data-v="${v}">${l}</button>`,L=[];
  if(next)L.push(`<div><b>Prochaine échéance :</b> ${esc(next.t)} · ${cdown(next.date)} ${go('goals','Voir')}</div>`);
  const past=S.deadlines.filter(d=>d.date&&!d.done&&d.date<t&&d.date>=addD(t,-90)).length;if(past)L.push(`<div><b>${past} échéance(s) passée(s)</b> à cocher ou à déplacer <button class="btn sm" data-a="calmode" data-v="dl" data-go="1">Voir</button></div>`);
  if(late.length)L.push(`<div><b>${late.length} chapitre(s) en retard</b> <button class="btn sm" data-a="replan">Replanifier</button></div>`);
  if(lateT.length+due)L.push(`<div><b>${lateT.length+due} tâche(s) en retard</b> ${go('tasks','Voir')}</div>`);
  const ld=window.dayLoad?dayLoad(t):null;if(ld&&ld.max!=null&&ld.need>ld.max+20)L.push(`<div><b>Journée chargée :</b> ${dur(ld.need)} de travail prévu pour ${ld.max?dur(ld.max):'0 min'} disponible <button class="btn sm" data-a="lighten">Alléger</button></div>`);
  if(todo)L.push(`<div>${todo} chapitre(s) sans date. ${go('study','Choisir les jours')} <button class="btn sm" data-a="smartplan">Proposer un planning</button></div>`);
  const rem=dueReminders();if(rem.length)L.push(`<div><b>Rappels :</b> ${rem.slice(0,5).map(r=>esc(r.t)+' ('+r.when+')').join(' · ')} <button class="btn sm" data-a="remok">Vu</button></div>`);
  /* deux lignes au plus ; le reste se déplie */
  return L.length?`<div class="banner dalert">${L.slice(0,2).join('')}${L.length>2?`<details data-acc="dal" ${accOpen.has('dal')?'open':''}><summary>${L.length-2} autre(s) point(s)</summary>${L.slice(2).join('')}</details>`:''}</div>`:''}
function vDash(){
  const t=TODAY();const items=dayItems(t);
  const late=allIds().filter(id=>planned(id)&&planned(id)<t&&!isDone(id)).sort((a,b)=>planned(a)<planned(b)?-1:1);
  const lateT=S.tasks.filter(x=>x.status!=='done'&&x.date&&x.date<t&&!(x.rec&&x.rec.f));
  const dl=S.deadlines.filter(d=>d.date&&d.date>=addD(t,-7)&&(!d.done||d.date>=t)).sort((a,b)=>a.date<b.date?-1:1).slice(0,6);
  const rv=dueReviews();
  const pr=progress();const bySub=SUBJ_ORDER.map(g=>{const p=progress(id=>CHS[id].s===g);return{g,...p}}).filter(b=>b.n>0);
  const wk=Array.from({length:7},(_,i)=>addD(mondayOf(t),i));
  const mx=SUBJ_ORDER.slice(0,4);const sd=(tab.dash&&tab.dash.day)||t;
  return`${heroBrain(t)}
    ${dashAlert(t,late,lateT,dl)}
  <div class="dash">
  <div class="card c12" style="grid-column:1/-1"><h2>Cette semaine</h2><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">${wk.map(d=>{const n=dayItems(d);const c=n.filter(i=>i.k==='ch').length;return`<button class="btn" style="padding:8px 0;${d===sd?'border-color:var(--ink);background:color-mix(in srgb,var(--ink) 12%,transparent)':''}" data-a="dashday" data-date="${d}" aria-pressed="${d===sd}"><div class="tag">${DOW[P(d).getDay()]}</div><b>${P(d).getDate()}</b><div class="tag">${c?c+' ch.':'·'}</div></button>`}).join('')}</div></div>
  ${accToday(sd===t?items:dayItems(sd),sd)}
  </div>`}
const accOpen=new Set(['c','cl','j','dl','t']);
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.acc;if(k)e.target.open?accOpen.add(k):accOpen.delete(k)},true);
/* chaque type d'élément a une seule rubrique, la même partout ; les rubriques vides ne sont pas affichées */
function accToday(items,t){items=items.filter(i=>!['fc','slot','jn'].includes(i.k));if(!S.set.cats.some(c=>c[0]==='Professionnel'))S.set.cats.push(['Professionnel','#5e5ce6']);
 const li=i=>`<div class="li ${i.done?'done':''}"><span class="dot" style="background:${i.col}"></span><span class="tt">${i.st!=null&&!i.all?`<b>${mt(i.st)}${i.k==='ev'&&i.en?'–'+mt(i.en):''}</b> `:''}${i.k==='ch'?chCode(i.id)+' ':''}${esc(i.t)}</span>${dashCheck(i,t)}</div>`;
 const catOf=i=>(S.tasks.find(x=>x.id===i.id)||{}).cat,by=f=>items.filter(f).sort((a,b)=>(a.st??1e4)-(b.st??1e4)),ses=(...ty)=>by(i=>i.k==='ses'&&ty.includes(i.ty));
 const J=allJ().filter(x=>x.done===t||!x.done&&(t===TODAY()?x.due<=t:x.due===t)),lx=latexFor(t),rv=ses('rev','mem'),tr=ses('exo','ann','err'),nc=t===TODAY()&&window.cardsToday?cardsToday():0;
 const cl=by(i=>i.k==='ev'&&i.cls),le=by(i=>i.k==='ch').concat(ses('learn','suite')),ev=by(i=>i.k==='ev'&&!i.cls),dl=by(i=>i.k==='dl'||i.k==='due'),tk=i=>i.k==='task'&&!/^rx_/.test(i.id);
 const te=by(i=>tk(i)&&catOf(i)==='Études'),pro=by(i=>tk(i)&&isProCat(catOf(i))),pe=by(i=>tk(i)&&catOf(i)!=='Études'&&!isProCat(catOf(i))),rt=by(i=>i.k==='rt'),xt=by(i=>i.k==='task'&&/^rx_/.test(i.id));
 const sh=n=>'color-mix(in srgb,var(--ac) '+n+'%,var(--bg))',L=a=>a.map(li).join('');
 const T=[['dl','⚠️','Échéances','var(--bad)',dl.length,L(dl)],
  ['cl','🎓','Cours en classe',sh(100),cl.length,L(cl)],
  ['c','📘','Apprendre',sh(92),le.length,L(le)],
  ['j','🔁','Réviser',sh(84),J.length+rv.length+(nc?1:0),(nc?`<div class="li"><span class="tt">🃏 ${nc} flashcard(s) à revoir</span><button class="btn sm" data-a="rvgo">Commencer</button></div>`:'')+L(rv)+J.map(jRow).join('')],
  ['e','✏️','S’entraîner',sh(76),tr.length+xt.length,L(tr)+L(xt)+(t===TODAY()?exoCard():'')],
  ...(S.set.fiches?[['l','📝',ficheSoirOn()?'Fiches du soir':'Fiches à préparer',sh(70),lx.length+(ficheSoirOn()?1:0),ficheSoirHtml(t)+lx.map(id=>window.ficheRow?ficheRow(id):'').join('')]]:[]),
  ['t','📚','Tâches d’études',sh(64),te.length,L(te)],['w','💼','Tâches pro',sh(56),pro.length,L(pro)],['p','🌿','Tâches perso',sh(50),pe.length,L(pe)],
  ['ev','📁','Rendez-vous et événements',sh(46),ev.length,L(ev)],['r','☀️','Routines',sh(40),rt.length,L(rt)]].filter(x=>x[4]||(x[0]==='e'&&t===TODAY()&&EXS.some(k=>exAll(k).length)));
 return `<div class="card c7" style="grid-column:1/-1"><h2>${t===TODAY()?'À faire aujourd’hui':'À faire '+fmt(t)}</h2>${T.map(([k,ic,n,col,c,body])=>`<details class="acc" data-acc="${k}" ${accOpen.has(k)?'open':''} style="border-left:4px solid ${col};padding-left:12px"><summary>${ic} ${n} (${c})</summary>${body}</details>`).join('')||'<p class="mut">Rien de prévu. Utilise « + » pour ajouter quelque chose, ou « Organiser automatiquement » dans Planning.</p>'}</div>`}
function progCard(pr){const ids=allIds(),K=subjList().map(k=>{const l=ids.filter(id=>chSubjKey(id)===k);return{k,n:l.length,d:l.filter(isDone).length}});
 return `<div class="card c5"><h2>Progression</h2><div><b>${pr.done}</b> / ${pr.n} chapitres terminés</div><div style="display:flex;height:14px;border-radius:9px;overflow:hidden;background:#8883;margin:10px 0">${K.map(x=>`<i style="width:${pr.n?x.d/pr.n*100:0}%;background:${colOf(x.k)}"></i>`).join('')}</div>${K.map(x=>`<div style="margin-top:8px"><div class="row sm"><span class="dot" style="background:${colOf(x.k)}"></span><span class="grow">${SUBJ[x.k]}</span><span class="mut">${x.d}/${x.n}</span></div>${bar(x.n?x.d/x.n*100:0,colOf(x.k))}</div>`).join('')}</div>`}
function allJ(){return once('allj',allJ0).map(x=>({...x}))}
function allJ0(){const a=[];for(const id of allIds())for(const x of reviewsOf(id))a.push({id,...x});return a.concat(S.set.jExo===false?[]:exJ()).map(x=>({...x,due:!x.done&&S.jmove?.[x.key]||x.due})).sort((x,y)=>x.due<y.due?-1:1)}
function jRow(x){const ex=x.key.startsWith('x|'),col=chCol(x.id),t=TODAY();
 return `<div class="li ${x.done?'done':''}" style="border-left:4px solid ${col};padding-left:10px"><span style="font-size:20px">${ex?'✏️':'📘'}</span><span class="tt"><b style="color:${col}">J${x.d} · ${SUBJ[chSubjKey(x.id)]||''}</b><br>${esc(x.txt||chCode(x.id)+' '+chTitle(x.id))} <span class="tag">${x.done?'fait le '+fmt(x.done):'prévu '+fmt(x.due)}</span></span><input type="checkbox" style="width:24px;height:24px" ${x.done?'checked':''} onchange="jTick('${jsa(x.key)}',this.checked)" aria-label="Fait"></div>`}
function dashCheck(i,t){
  if(i.k==='ch')return chk(i.done,'togc',i.id);
  if(i.k==='task')return chk(i.done,'tgtask',i.id+'|'+t);
  if(i.k==='rt')return`<button class="btn sm" data-a="rtday" data-id="${i.id}" data-date="${t}">${i.done?'Fait':'Ouvrir'}</button>`;
  if(i.k==='due')return`<button class="btn sm" data-a="edittask" data-id="${i.id}">Voir</button>`;
  if(i.k==='ses'){const s=S.sessions.find(x=>x.id===i.id)||{};return(s.type==='mem'&&!i.done&&s.cid&&((S.cards||{})[s.cid]||[]).length?`<button class="btn sm" onclick="fcOpen('${jsa(s.cid)}')">Commencer</button>`:'')+chk(i.done,'tgses',i.id)}
  return''}

/* ===== Calendar ===== */
function laneLayout(arr){
  arr=arr.slice().sort((a,b)=>a.st-b.st);const lanes=[];
  arr.forEach(it=>{let l=lanes.findIndex(e=>e<=it.st);if(l<0){l=lanes.length;lanes.push(0)}lanes[l]=it.en;it.l=l});
  arr.forEach(it=>{it.n=Math.max(1,...arr.filter(o=>o.st<it.en&&o.en>it.st).map(o=>o.l+1))});
  return arr}
function colBlocks(date,noSlot,ppm,h0){
  ppm=ppm||0.8;const H0=h0??S.set.startHour;
  const t=dayItems(date).filter(i=>!i.all&&i.st!=null&&!(noSlot&&i.slot)).map(i=>({...i,en:i.en??i.st+45}));
  laneLayout(t);
  return t.map(i=>{const top=(i.st-H0*60)*ppm,h=Math.max(18,(i.en-i.st)*ppm);const w=100/i.n;
   const act=i.k==='slot'?(i.id?'fiche':'goday'):i.k==='fc'?'fiche':i.k==='ses'?'editses':i.k==='ev'?'editev':i.k==='task'?'edittask':i.k==='dl'?'editdl':'rtday';
   return`<button class="blk${i.cls?' cls':''}" style="--c:${i.col};top:${top}px;height:${h}px;left:calc(${i.l*w}% + 2px);width:calc(${w}% - 4px);right:auto;background:${i.col};${i.done?'opacity:.5':''}" data-a="${act}" data-id="${i.id}" data-date="${date}"><b>${mt(i.st)}</b> ${kindIc(i)}${esc(i.t)}</button>`}).join('')}
const HP=56;
function slotItems(d){const t=TODAY(),o=[];
 for(const id of allIds())if(planned(id)===d)o.push({k:id,c:chCol(id),n:'📘 '+chCode(id)+' '+chTitle(id)});
 for(const x of allJ())if(!x.done&&(d===t?x.due<=t:x.due===d))o.push({k:'j:'+x.key,c:chCol(x.id),n:'🔁 J'+x.d+' '+chTitle(x.id)});
 for(const id of latexFor(d))o.push({k:'l:'+id,c:chCol(id),n:'📝 Fiche '+chCode(id)+' '+chTitle(id)});
 for(const x of S.tasks)if(!x.time&&(x.date?occurs(x,d):x.status!=='done'))o.push({k:'t:'+x.id,c:catCol(x.cat),n:(['Professionnel','Projets'].includes(x.cat)?'💼 ':'🌿 ')+(x.t||x.title)});
 for(const k of EXS)if((((S.subjects||[]).find(x=>x.k===k)||{}).exoDays||[]).includes(P(d).getDay())||(S.slots&&S.slots[d]&&S.slots[d]['e:'+k]))o.push({k:'e:'+k,c:colOf(k),n:'✏️ Exercices '+SUBJ[k]});
 for(const i of dayItems(d))if((i.k==='ev'||i.k==='dl'||i.k==='rt'||i.k==='ses')&&(i.all||i.st==null))o.push({k:i.k[0]+':'+i.id,c:i.col,n:(kindIc(i)||'🌿 ')+i.t});
 return o}
function addSlotTask(b,d){const c=b.previousElementSibling,t=c.previousElementSibling.value.trim();if(t)mut(()=>{S.tasks.push(newTask({t,date:d,cat:c.value}))},'Nouvelle tâche')}
function slotDay(d){const H0=Math.min(S.set.startHour,7),sl=(S.slots&&S.slots[d])||{},all=slotItems(d);
 const grip=k=>`data-slotdrag="${esc(k)}" data-d="${d}" style="touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;padding:4px 10px"`;
 return `<div class="dayflex"><div class="dayg"><div style="display:flex;gap:6px"><div>${Array.from({length:24-H0},(_,i)=>`<div style="height:${HP}px;font-size:12px;width:34px">${H0+i}h</div>`).join('')}</div>
 <div id="slotgrid" data-h0="${H0}" style="position:relative;flex:1;height:${(24-H0)*HP}px;background:repeating-linear-gradient(#8884 0 1px,transparent 1px ${HP}px)">${colBlocks(d,1,HP/60,H0)}${Object.keys(sl).map(k=>{const s=sl[k],x=all.find(y=>y.k===k)||{n:'Fait ou déplacé',c:'#888'};return `<div style="position:absolute;left:4px;right:4px;top:${(s.st-H0*60)/60*HP}px;height:${s.dur/60*HP}px;border-radius:10px;border-left:5px solid ${x.c};background:var(--bg3);overflow:hidden;z-index:3"><div ${grip(k)}>⠿ <b>${mt(s.st)}–${mt(s.st+s.dur)}</b> ${esc(x.n)}</div><button class="btn sm" style="position:absolute;right:4px;top:2px" onclick="slotDel('${d}','${jsa(k)}')" aria-label="Retirer">×</button><div data-slotsize="${esc(k)}" data-d="${d}" style="position:absolute;bottom:0;left:0;right:0;height:18px;touch-action:none;cursor:ns-resize;text-align:center;line-height:16px;background:#8883">═</div></div>`}).join('')}</div></div></div><div class="card daylist"><h3>À répartir : glisse ⠿ sur une heure</h3><button class="btn sm pri" data-a="smartday" data-date="${d}" style="margin-bottom:8px">Placer les heures pour moi</button>${all.filter(x=>!sl[x.k]).map(x=>`<div style="display:flex;gap:6px;align-items:center;border-left:4px solid ${x.c};margin:4px 0"><span ${grip(x.k)}>⠿</span>${esc(x.n)}</div>`).join('')}</div></div>`}
function slotDel(d,id){mut(()=>{delete S.slots[d][id]},'Horaire retiré')}
/* glisser un bloc du planning du jour (souris, doigt, stylet) : le doigt est suivi même si la page défile, et la page défile toute seule près des bords */
function slotScroller(el){for(let e=el.parentElement;e&&e!==document.body;e=e.parentElement){const o=getComputedStyle(e).overflowY;if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight+2)return e}return null}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const m=e.target.closest('[data-slotdrag]'),z=e.target.closest('[data-slotsize]'),el=m||z;if(!el)return;e.preventDefault();
 const id=m?el.dataset.slotdrag:el.dataset.slotsize,d=el.dataset.d,s=S.slots?.[d]?.[id],box=el.parentElement,ref=box.parentElement,y0=e.clientY,x0=e.clientX,r0=ref.getBoundingClientRect().top,pid=e.pointerId;
 if(z&&!s)return;
 const sc=slotScroller(document.getElementById('slotgrid')||box);let lx=x0,ly=y0,raf=0,on=0;
 const dy=()=>ly-y0+(r0-ref.getBoundingClientRect().top);
 const paint=()=>{if(z){box.style.height=Math.max(14,s.dur/60*HP+dy())+'px';return}
  if(!on){on=1;box.style.opacity=.6;if(getComputedStyle(box).position==='static')box.style.position='relative';box.style.zIndex=60;const dl=box.closest('.daylist');if(dl)dl.classList.add('dragging');document.documentElement.classList.add('slotdragging')}
  box.style.transform=`translate(${lx-x0}px,${dy()}px)`};
 const edge=()=>{const t=sc?Math.max(0,sc.getBoundingClientRect().top):0,bt=sc?Math.min(innerHeight,sc.getBoundingClientRect().bottom):innerHeight,Z=Math.min(90,(bt-t)/4);
  let v=0;if(ly<t+Z)v=-Math.ceil((t+Z-ly)/Z*14);else if(ly>bt-Z)v=Math.ceil((ly-bt+Z)/Z*14);
  if(v){const before=sc?sc.scrollTop:scrollY;if(sc)sc.scrollTop+=v;else scrollBy(0,v);if((sc?sc.scrollTop:scrollY)!==before)paint()}
  raf=requestAnimationFrame(edge)};
 const move=ev=>{if(ev.pointerId!==pid)return;lx=ev.clientX;ly=ev.clientY;if(ev.cancelable)ev.preventDefault();paint();if(!raf)raf=requestAnimationFrame(edge)};
 const end=ev=>{if(ev.pointerId!==pid)return;removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);cancelAnimationFrame(raf);
  box.style.opacity='';box.style.transform='';box.style.zIndex='';const dl2=box.closest('.daylist');if(dl2)dl2.classList.remove('dragging');document.documentElement.classList.remove('slotdragging');
  const g=document.getElementById('slotgrid');if(ev.type!=='pointerup'||!g){if(z)box.style.height=s.dur/60*HP+'px';return}const H0=+g.dataset.h0,q=v=>Math.round(v/15)*15,D=dy();
  if(z){if(Math.abs(D)<3){box.style.height=s.dur/60*HP+'px';return}mut(()=>{s.dur=Math.max(15,Math.min(1440-s.st,q(s.dur+D/HP*60)))},'Plage modifiée');return}
  if(!on||Math.hypot(lx-x0,D)<4)return;
  const r=g.getBoundingClientRect();if(ly<r.top||ly>r.bottom||(!s&&(lx<r.left||lx>r.right)))return;
  const st=Math.max(H0*60,Math.min(1425,q(s?s.st+D/HP*60:H0*60+(ly-r.top)/HP*60)));
  mut(()=>{((S.slots??={})[d]??={})[id]={st,dur:s?s.dur:60}},'Chapitre placé')};
 addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',end);addEventListener('pointercancel',end)});
function calLbl(c){const d=new Date((c.date||TODAY())+'T12:00:00');const f=(o)=>d.toLocaleDateString('fr-FR',o);
  if(c.mode==='day')return f({weekday:'short',day:'numeric',month:'short'});
  if(c.mode==='week'){const m=new Date(d);m.setDate(d.getDate()-((d.getDay()+6)%7));const e=new Date(m);e.setDate(m.getDate()+6);return m.getDate()+' – '+e.getDate()+' '+e.toLocaleDateString('fr-FR',{month:'short'})}
  if(c.mode==='month')return f({month:'long',year:'numeric'});
  if(c.mode==='year')return String(d.getFullYear());
  return'Échéances'}
function vCal(){
  const c=tab.cal||(tab.cal={mode:'week',date:TODAY()});const t=TODAY();
  const still=c.mode==='dl'||c.mode==='edt',nav=`<div class="row">${still?'':`<button class="btn ico" data-a="calnav" data-v="-1">‹</button><b class="callbl" style="min-width:118px;text-align:center">${calLbl(c)}</b><button class="btn ico" data-a="calnav" data-v="1">›</button>`}${still?'':calLbl(c)!==calLbl({mode:c.mode,date:t})?'<button class="btn sm" data-a="caltoday">Aujourd’hui</button>':''}<button class="btn pri" data-a="caladd" data-date="${(c.mode==='day'||c.mode==='week'||c.mode==='month')?c.date:t}">+ Ajouter</button></div>`;
  const modes=[['day','Jour'],['week','Semaine'],['month','Mois'],['year','Année'],['dl','Échéances'],['edt','Emploi du temps']];
  let title='',body='';
  const d=c.date;
  if(c.mode==='day'){title=fmtY(d);body=slotDay(d)}
  else if(c.mode==='week'){
    const days=c.mode==='day'?[d]:Array.from({length:7},(_,i)=>addD(mondayOf(d),i));
    title=c.mode==='day'?fmtY(d):'Semaine du '+fmt(days[0])+' au '+fmt(days[6]);
    const H0=S.set.startHour;const hrs=Array.from({length:16},(_,i)=>H0+i);const HPH=Math.max(26,Math.min(48,Math.floor(((window.__stableH||innerHeight)-340)/16)));window.__calHP=HPH;
    body=`<div class="scroll"><div class="cal ${c.mode==='day'?'d1':''}" style="--hp:${HPH}px;min-width:${c.mode==='day'?0:640}px"><div class="hd"></div>${days.map(x=>`<div class="hd ${x===t?'today':''}">${DOW[P(x).getDay()]} ${P(x).getDate()}</div>`).join('')}
    <div class="hd" style="font-size:12px">jour</div>${days.map(x=>`<div class="allday" data-drop="${x}" data-day="${x}">${dayItems(x).filter(i=>i.all||i.st==null).map(i=>itemChip(i,x)).join('')}</div>`).join('')}
    <div class="hours">${hrs.map(h=>`<div>${h}h</div>`).join('')}</div>${days.map(x=>`<div class="daycol" data-slot="${x}" data-drop="${x}" data-day="${x}">${hrs.map((h,i)=>`<span class="hl" style="top:${i*HPH}px"></span>`).join('')}${colBlocks(x,0,HPH/60)}${x===t?nowLine(HPH):''}</div>`).join('')}</div></div>`;
  }else if(c.mode==='month'){
    const dd=P(d);title=MONL[dd.getMonth()]+' '+dd.getFullYear();
    const first=iso(new Date(dd.getFullYear(),dd.getMonth(),1));const st=mondayOf(first);
    body=`<div class="month">${['lun.','mar.','mer.','jeu.','ven.','sam.','dim.'].map(x=>`<div class="mh">${x}</div>`).join('')}${Array.from({length:42},(_,i)=>{const x=addD(st,i);const its=dayItems(x).filter(i=>S.set.calRt||(i.k!=='rt'&&i.k!=='sleep'));const inm=P(x).getMonth()===dd.getMonth();
     const chs=its.filter(i=>i.k==='ch'),oth=its.filter(i=>i.k!=='ch');
     return`<div class="${inm?'':'out'} ${x===t?'tdy':''}" data-drop="${x}" data-day="${x}"><span class="dn" data-a="goday" data-date="${x}" style="cursor:pointer">${P(x).getDate()}</span>${oth.slice(0,3).map(i=>itemChip(i,x)).join('')}${chs.slice(0,3).map(i=>itemChip(i,x)).join('')}${its.length>6?`<span class="tiny">+${its.length-6}</span>`:''}</div>`}).join('')}</div><label class="row sm" style="gap:8px;margin-top:8px"><input type="checkbox" data-c="calrt" ${S.set.calRt?'checked':''}> Afficher les routines et le sommeil dans le mois</label>`;
  }else if(c.mode==='year'){
    const y=P(d).getFullYear();title=String(y);
    body=`<div class="grid g3">${Array.from({length:12},(_,m)=>{const f=new Date(y,m,1);const n=new Date(y,m+1,0).getDate();const off=(f.getDay()+6)%7;
     return`<div class="card flat"><b>${MONL[m]}</b><div class="heat ymonth" style="margin-top:8px">${Array.from({length:off},()=>'<span></span>').join('')}${Array.from({length:n},(_,i)=>{const x=iso(new Date(y,m,i+1));const k=dayItems(x).length;const o=Math.min(1,k/5);return`<i data-a="goday" data-date="${x}" title="${fmt(x)} : ${k}" style="cursor:pointer;${k?`background:color-mix(in srgb,var(--ink) ${Math.round(15+o*70)}%,var(--bg3))`:''};${x===t?'outline:2px solid var(--fg)':''}"></i>`}).join('')}</div></div>`}).join('')}</div>`;
  }else if(c.mode==='edt'&&window.edtView){title='Emploi du temps';body=edtView();
  }else{
    title='Échéances et concours';
    const L=S.deadlines.slice().sort((a,b)=>(a.date||'9999')<(b.date||'9999')?-1:1),isP=x=>x.date&&x.date<t,R=l=>l.map(x=>dlRow(x,{goal:1,notes:1})).join(''),up=L.filter(x=>!isP(x)),old=L.filter(isP).reverse();
    body=`<div class="card"><h2>À venir</h2>${R(up)||'<div class="mut">Aucune échéance à venir.</div>'}</div>${old.length?`<div class="card" style="margin-top:12px"><h2>Passées</h2>${R(old)}</div>`:''}`;
  }
  return`<div class="top"><div><h1>Calendrier</h1><div class="sub">${esc(title)}</div></div><div class="row">${nav}</div></div>
  <div class="tabs">${modes.map(m=>`<button class="tab ${c.mode===m[0]?'on':''}" data-a="calmode" data-v="${m[0]}">${m[1]}</button>`).join('')}</div>${body}
  <div class="tiny" style="margin-top:8px">Glisse un chapitre ou une tâche sur un autre jour pour le déplacer. Pour ajouter un cours, une révision ou une tâche, touche une case vide ou « + Ajouter ». 🎓 cours en classe · 📘 apprendre · 🔁 réviser · 🃏 flashcards · ✏️ s’entraîner. Tes cours fixes se règlent dans l’onglet Emploi du temps, un emploi du temps par période.</div>`}
function nowLine(hp){hp=hp||48;const n=new Date();const m=n.getHours()*60+n.getMinutes();const top=(m-S.set.startHour*60)*hp/60;return top>0&&top<hp*16?`<span style="position:absolute;left:0;right:0;top:${top}px;border-top:2px solid var(--bad)"></span>`:''}

