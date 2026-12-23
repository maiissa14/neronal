/* ---------- modifier mes réponses : questionnaire pré-rempli, fusion sans rien effacer ---------- */
(function(){
const clone=o=>JSON.parse(JSON.stringify(o));
const low=x=>String(x||'').trim().toLowerCase();
function gen(profile){const P0=window.PERSONALIZE;window.PERSONALIZE=null;let b;try{b=freshState()}finally{window.PERSONALIZE=P0}return P0?P0(clone(b),clone(profile)):b}
const chOfT=(T,k)=>(T.custom||[]).filter(c=>c.s===k);
ACT.editq=function(){
  const subjects=(S.subjects||[]).map(x=>({name:x.name,col:colOf(x.k),icon:x.icon||'',group:x.group||'',type:x.type||'autre',chapters:allIds().filter(id=>chSubjKey(id)===x.k).map(id=>chTitle(id))}));
  window.startOnboardingEdit({subjects})};
window.__applyProfileEdit=async function(oldP,newP){
  let T0,T1;try{T0=gen(oldP);T1=gen(newP)}catch(e){console.error(e);toast('Impossible d’appliquer les changements : '+(e.message||e));return}
  const sN=T=>new Map((T.subjects||[]).map(x=>[low(x.name),x]));const M0=sN(T0),M1=sN(T1);
  const inS=n=>(S.subjects||[]).find(x=>low(x.name)===n);
  const removed=[...M0.keys()].filter(n=>!M1.has(n)&&inS(n));
  let delOk=false;
  if(removed.length)delOk=await confirmDlg('Supprimer '+removed.length+' matière(s) ?','Tu as retiré : '+removed.map(n=>inS(n).name).join(', ')+'. Supprimer aussi ces matières et leurs chapitres ? Si tu fermes cette fenêtre, elles sont gardées.','Supprimer');
  const log=[];
  mut(()=>{
    /* réglages : seulement ceux que tes nouvelles réponses changent */
    for(const k of Object.keys(T1.set||{}))if(k!=='colors'&&JSON.stringify((T0.set||{})[k])!==JSON.stringify(T1.set[k])){S.set[k]=clone(T1.set[k]);log.push('réglage')}
    /* matières et chapitres */
    for(const [n,x1] of M1){let cur=inS(n);const x0=M0.get(n);
      if(!cur){const k='m'+uid();(S.subjects=S.subjects||[]).push({k,name:x1.name,col:x1.col,icon:x1.icon||'',group:x1.group||'',type:x1.type||'autre'});S.set.colors[k]=x1.col;syncSubjects();cur=inS(n);log.push('matière '+x1.name)}
      else if(x0){['col','icon','group','type'].forEach(f=>{if((x0[f]||'')!==(x1[f]||'')){cur[f]=x1[f];if(f==='col')S.set.colors[cur.k]=x1[f]}})}
      const have=new Set(allIds().filter(id=>chSubjKey(id)===cur.k).map(id=>low(chTitle(id))));
      const had=new Set(x0?chOfT(T0,x0.k).map(c=>low(c.t)):[]);
      for(const c of chOfT(T1,x1.k)){if(have.has(low(c.t))||had.has(low(c.t)))continue;
        const id='C'+uid();const ch={id,s:SK2G[cur.k]||cur.k,n:0,t:c.t,o:'',th:'',res:[],custom:1,ord:9999+S.custom.length};S.custom.push(ch);CHS[id]=ch;cst(id).s=cur.k;const d=T1.cs&&T1.cs[c.id]&&T1.cs[c.id].d;if(d)cst(id).d=d;have.add(low(c.t));log.push('chapitre')}}
    if(delOk)for(const n of removed){const x=inS(n);if(!x)continue;forgetChapters(allIds().filter(id=>chSubjKey(id)===x.k));S.subjects=S.subjects.filter(y=>y!==x);log.push('suppression')}
    syncSubjects();
    /* objectif principal renommé, nouveaux objectifs, nouvelles routines */
    const g0=(T0.goals||[])[0],g1=(T1.goals||[])[0];
    if(g0&&g1&&low(g0.name)!==low(g1.name)){const g=S.goals.find(x=>low(x.name)===low(g0.name));if(g){g.name=g1.name;g.cat=g1.cat||g.cat;log.push('objectif')}}
    const gNames=new Set((T0.goals||[]).map(x=>low(x.name)));
    for(const g of (T1.goals||[]).slice(1))if(!gNames.has(low(g.name))&&!S.goals.some(x=>low(x.name)===low(g.name))){S.goals.push(Object.assign(clone(g),{id:'g'+uid()}));log.push('objectif')}
    const rNames=new Set((T0.routines||[]).map(x=>low(x.name)));
    for(const r of (T1.routines||[]))if(!rNames.has(low(r.name))&&!S.routines.some(x=>low(x.name)===low(r.name))){S.routines.push(Object.assign(clone(r),{id:uid(),log:{}}));log.push('routine')}
    /* cours fixes et activités de la semaine : ajoutés, retirés ou modifiés */
    const ek=e=>[low(e.t),((e.rec&&e.rec.days)||[]).join(','),e.start||'',e.end||'',(e.rec&&e.rec.every)||1,(e.rec&&e.rec.end)||'',low(e.sjn||'')].join('|');
    const E0=new Set((T0.events||[]).filter(e=>e.rec).map(ek)),E1=new Set((T1.events||[]).filter(e=>e.rec).map(ek));
    const gone=[...E0].filter(k=>!E1.has(k));if(gone.length){const n=S.events.length;S.events=S.events.filter(e=>!(e.rec&&gone.includes(ek(e))));if(S.events.length<n)log.push('cours retiré')}
    for(const e of (T1.events||[]))if(e.rec&&!E0.has(ek(e))&&!S.events.some(x=>ek(x)===ek(e))){const sj=e.sjn?S.subjects.find(x=>low(x.name)===low(e.sjn)):null;S.events.push(Object.assign(clone(e),{id:uid(),sk:sj?sj.k:''}));log.push('cours fixe')}
  },'Réponses modifiées');
  window.setProfile(newP);applyTheme();render();
  toast(log.length?'Changements appliqués, rien n’a été effacé'+(delOk?' (sauf les matières retirées)':''):'Aucun changement à appliquer')};
})();

/* ---------- IA : panneau de progression (secondes, étapes, texte qui arrive, Annuler, Réessayer) ---------- */
(function(){
const st=document.createElement('style');st.textContent=`
#aiprogs{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:90;display:flex;flex-direction:column;gap:8px;width:min(440px,calc(100vw - 24px));pointer-events:none}
.aiprog{pointer-events:auto;background:var(--bg2);border:1px solid var(--line,rgba(127,127,127,.25));border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);color:var(--fg);animation:aipIn .22s cubic-bezier(.2,.8,.2,1)}
.aiprog.out{animation:aipOut .18s ease-in forwards}
@keyframes aipIn{from{opacity:0;transform:translateY(8px)}}@keyframes aipOut{to{opacity:0;transform:translateY(8px)}}
.aiprog .h{display:flex;align-items:center;gap:8px;font-size:14px}.aiprog .h b{font-weight:600}.aiprog .sec{margin-left:auto;font-variant-numeric:tabular-nums;color:var(--fg2);font-size:13px}
.aiprog .bar{height:4px;border-radius:4px;background:color-mix(in srgb,var(--fg) 12%,transparent);margin:10px 0 8px;overflow:hidden;position:relative}
.aiprog .bar i{position:absolute;inset:0 auto 0 0;width:8%;background:var(--ac);border-radius:4px;transition:width .4s ease}
.aiprog.think .bar::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--fg) 25%,transparent),transparent);transform:translateX(-100%);animation:aipShim 1.4s linear infinite}
@keyframes aipShim{to{transform:translateX(100%)}}
.aiprog .stp{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--fg3)}.aiprog .stp span.on{color:var(--fg)}.aiprog .stp span.ok{color:var(--fg2)}.aiprog .stp span.ok::before{content:"✓ "}
.aiprog .prev{font-size:12px;color:var(--fg2);margin-top:8px;max-height:3.2em;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}
.aiprog .prev:empty{display:none}
.aiprog .acts{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}
.aiprog .err{font-size:13px;color:var(--fg);margin-top:8px}
.aiprog .dot{width:8px;height:8px;border-radius:50%;background:var(--ac);flex:none}
.aiprog.think .dot{animation:aipDot 1s ease-in-out infinite alternate}@keyframes aipDot{to{opacity:.3}}
.aiprog.bad .dot{background:var(--bad)}
@media(max-width:640px){#aiprogs{bottom:calc(76px + env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){.aiprog,.aiprog.out,.aiprog.think .bar::after,.aiprog.think .dot{animation:none}}
.msg.live .lv{color:var(--fg2);font-size:13px;display:flex;align-items:center;gap:8px}.msg.live .lv .dot{width:7px;height:7px;border-radius:50%;background:var(--ac);animation:aipDot 1s ease-in-out infinite alternate}
`;document.head.appendChild(st);
const STEPS=['Envoi','Réflexion','Rédaction','Mise en forme'];
function box(){let b=document.getElementById('aiprogs');if(!b){b=document.createElement('div');b.id='aiprogs';b.setAttribute('aria-live','polite');document.body.appendChild(b)}return b}
window.__aiProg=function(label){
  const el=document.createElement('div');el.className='aiprog think';
  el.innerHTML=`<div class="h"><span class="dot"></span><b class="ttl"></b><span class="sec">0 s</span></div><div class="bar"><i></i></div><div class="stp">${STEPS.map(s=>`<span>${s}</span>`).join('')}</div><div class="prev"></div><div class="acts"><button type="button" class="btn sm" data-x="cancel">Annuler</button></div>`;
  el.querySelector('.ttl').textContent=label||'L’IA réfléchit…';
  box().appendChild(el);
  const t0=Date.now(),secEl=el.querySelector('.sec'),bar=el.querySelector('.bar i');let cur=0,gone=false;
  const iv=setInterval(()=>{if(!el.isConnected){clearInterval(iv);return}secEl.textContent=Math.round((Date.now()-t0)/1000)+' s';
    if(cur===2){const w=parseFloat(bar.style.width)||30;bar.style.width=Math.min(58,w+1.2)+'%'}},1000);
  const P={ctl:null,
    step(n){cur=n;[...el.querySelectorAll('.stp span')].forEach((s,i)=>{s.className=i+1<n?'ok':i+1===n?'on':''});
      bar.style.width=[0,10,30,62,100][n]+'%';el.classList.toggle('think',n<3);
      if(n===2&&!label)el.querySelector('.ttl').textContent='L’IA réfléchit…';if(n===3&&!label)el.querySelector('.ttl').textContent='L’IA écrit…'},
    text(t){const pv=el.querySelector('.prev');pv.textContent=t.replace(/\s+/g,' ').slice(-180);bar.style.width=Math.min(95,62+Math.log10(1+t.length)*9)+'%'},
    note(t){const pv=el.querySelector('.prev');if(pv)pv.textContent=t;cur=1;P.step(1)},
    done(){clearInterval(iv);P.close()},
    close(){if(gone)return;gone=true;clearInterval(iv);el.classList.add('out');setTimeout(()=>el.remove(),200)},
    fail(msg,retry,giveUp){clearInterval(iv);el.classList.remove('think');el.classList.add('bad');el.querySelector('.ttl').textContent='L’IA n’a pas pu répondre';
      el.querySelector('.bar').remove();el.querySelector('.stp').remove();el.querySelector('.prev').remove();secEl.textContent=Math.round((Date.now()-t0)/1000)+' s';
      const e=document.createElement('div');e.className='err';e.textContent=msg;el.insertBefore(e,el.querySelector('.acts'));
      el.querySelector('.acts').innerHTML=(retry?'<button type="button" class="btn sm pri" data-x="retry">Réessayer</button>':'')+'<button type="button" class="btn sm" data-x="close">Fermer</button>';
      el.onclick=ev=>{const x=ev.target.closest('[data-x]');if(!x)return;gone=true;el.remove();if(x.dataset.x==='retry')retry();else giveUp()}}};
  el.addEventListener('click',ev=>{const x=ev.target.closest('[data-x="cancel"]');if(x&&P.ctl&&P.ctl.abort)P.ctl.abort()});
  return P};
})();

