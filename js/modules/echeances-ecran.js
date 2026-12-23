/* ---------- échéances : barrées une fois passées, case à cocher, date modifiable sur place ---------- */
(function(){
const st=document.createElement('style');st.textContent=`
.dlrow{align-items:center}.dlrow .dlck{width:20px;height:20px;border-radius:6px;border:1.5px solid var(--fg3);background:transparent;display:grid;place-items:center;flex:none;cursor:pointer;padding:0;color:var(--onac,#000)}
.dlrow .dlck.on{background:var(--ac);border-color:var(--ac)}.dlrow .dlck svg{width:13px;height:13px;opacity:0}.dlrow .dlck.on svg{opacity:1}
.dlrow.past .dlt,.dlrow.fin .dlt{text-decoration:line-through;text-decoration-color:var(--fg3)}.dlrow.past,.dlrow.fin{opacity:.62}
.dlrow .dldate{font:inherit;font-size:12px;color:var(--fg2);background:transparent;border:1px solid transparent;border-radius:8px;padding:2px 6px;min-height:28px;max-width:150px}
.dlrow .dldate:hover,.dlrow .dldate:focus{border-color:var(--fg3)}
.dlrow .dlst{font-size:12px;color:var(--fg2);white-space:nowrap}
`;document.head.appendChild(st);
const CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
window.dlRow=function(d,o){o=o||{};const t=TODAY(),past=!!(d.date&&d.date<t);
  const right=d.done?'<span class="dlst">Terminée</span>':past?'<span class="dlst">Passée</span>':(d.date?'<b>'+cdown(d.date)+'</b>':'');
  return`<div class="li dlrow ${past?'past':''} ${d.done?'fin':''}"><button type="button" class="dlck ${d.done?'on':''}" data-a="dltog" data-id="${d.id}" aria-pressed="${d.done?'true':'false'}" aria-label="${d.done?'Marquer comme non terminée':'Marquer comme terminée'}">${CK}</button>
  <span class="grow"><b class="dlt">${esc(d.t)}</b>${o.goal&&d.goal?` <span class="tag">${esc((S.goals.find(g=>g.id===d.goal)||{}).name||'')}</span>`:''}<div class="tag"><input type="date" class="dldate" data-dlid="${d.id}" value="${d.date||''}" aria-label="Date de l’échéance">${d.time?' · '+d.time+(d.end?'–'+d.end:''):''}${!d.date?' date inconnue, à vérifier':''}${o.notes&&d.notes?'<br>'+esc(d.notes):''}</div></span>${relPill(d.rel)}${right}${o.edit!==false?`<button class="btn sm" data-a="editdl" data-id="${d.id}">Modifier</button>`:''}</div>`};
ACT.dltog=el=>{const d=S.deadlines.find(x=>x.id===el.dataset.id);if(!d)return;const v=!d.done;mut(()=>{d.done=v},(v?'Échéance terminée : ':'Échéance rouverte : ')+d.t);toast(v?'Échéance cochée':'Échéance décochée',true)};
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('.dldate');if(!i)return;const d=S.deadlines.find(x=>x.id===i.dataset.dlid);if(!d||d.date===i.value)return;
  const v=i.value;mut(()=>{if(v&&d.date&&d.date===S.set.endDate)S.set.endDate=v;d.date=v},'Date changée : '+d.t);toast(v?'Nouvelle date : '+fmtY(v):'Date retirée',true)},true);
})();

/* ---------- flashcards : seule la carte se retourne (le reste de l'écran ne bouge pas) ---------- */
(function(){
if(typeof window.fcDraw!=='function')return;
const d0=window.fcDraw;let last=null;
window.fcDraw=function(){const before=last;const r=d0.apply(this,arguments);
  try{if(!rv){last=null;return r}
    const key=rv.cid+'|'+rv.i+'|'+(rv.set||'')+'|'+rv.flt,now={key,back:!!rv.back};last=now;
    if(before&&before.key===key&&before.back!==now.back&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const c=document.querySelector('#fcv .fccard');
      if(c&&c.animate){c.style.transformOrigin='50% 50%';
        c.animate([{transform:'perspective(1200px) rotateY('+(now.back?'-':'')+'90deg)',opacity:.6},{transform:'perspective(1200px) rotateY(0deg)',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}}}catch(e){}
  return r};
})();

/* ---------- tablette et ordinateur : le menu de gauche et la page défilent chacun de leur côté ---------- */
(function(){
const st=document.createElement('style');st.textContent=`@media (min-width:641px) and (min-height:501px){
 html body .app{height:100vh;height:100dvh;overflow:hidden}
 html body .app>.main{height:100%;max-height:100%;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
 html body .app>.side{max-height:calc(100dvh - 24px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
 html body .app>.side::-webkit-scrollbar{display:none}}`;document.head.appendChild(st);
/* nouvelle page : on repart du haut */
let key='';const r0=window.render;
window.render=function(){const r=r0.apply(this,arguments);try{const k=(window.__getView?__getView():'')+'|'+JSON.stringify((window.tab||{})[__getView&&__getView()]||'').slice(0,60);
  if(k.split('|')[0]!==key.split('|')[0]){const m=document.querySelector('.app>.main');if(m)m.scrollTop=0}key=k}catch(e){}return r};
try{render=window.render}catch(e){}
/* pavé tactile ou souris : un glissement horizontal sur la page change de page ; sur le menu de gauche, rien ne bouge */
let acc=0,lastT=0,lock=0;
addEventListener('wheel',e=>{const t=e.target;if(!t.closest||!t.closest('.app>.main')||t.closest('dialog,#modal,#fcv,#tour'))return;
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.5)return;
  for(let el=t;el&&!el.classList.contains('main');el=el.parentElement){const s=getComputedStyle(el);if((s.overflowX==='auto'||s.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+4)return}
  const now=Date.now();if(now-lastT>250)acc=0;lastT=now;if(now<lock)return;acc+=e.deltaX;
  if(Math.abs(acc)>140&&window.__swipe){lock=now+700;const d=acc>0?1:-1;acc=0;__swipe(d)}},{passive:true});
})();

/* ---------- Paramètres : animation du cerveau à l'ouverture ---------- */
(function(){
const vs=VIEWS.set;
VIEWS.set=function(){const h=vs.apply(this,arguments);let on=true;try{on=localStorage.getItem('espace_intro_off')!=='1'}catch(e){}
  return h+`<div class="card" style="margin-top:16px"><h2>Ouverture du site</h2><label class="sw" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-a="introtog" ${on?'checked':''}> Animation du cerveau qui se rassemble à l’ouverture</label><p class="tiny mut" style="margin:6px 0 0">Environ 2 secondes, une fois par visite. Un appui la passe. Elle ne se joue pas si ton appareil demande de réduire les animations.</p><button class="btn sm" style="margin-top:8px" data-a="introplay">Revoir l’animation</button></div>`};
ACT.introtog=el=>{try{localStorage.setItem('espace_intro_off',el.checked?'0':'1')}catch(e){}toast(el.checked?'Animation activée':'Animation désactivée')};
ACT.introplay=()=>{try{sessionStorage.removeItem('espace_intro_seen');localStorage.setItem('espace_intro_off','0')}catch(e){}const s=document.createElement('script');s.src='js/intro.js?r='+Date.now();document.body.appendChild(s)};
})();
