/* ---------- tableau de bord : un grand carré à pages (cerveau, aujourd'hui, semaine) ---------- */
(function(){
let page=0;
const _d=VIEWS.dash;
VIEWS.dash=function(){
  const t=document.createElement('template');t.innerHTML=_d();
  const hero=t.content.querySelector('.hero.hb'),dash=t.content.querySelector('.dash');
  if(!hero||!dash)return _d();
  const cards=[...dash.children];
  const find=re=>cards.find(c=>re.test((c.querySelector('h2')||{}).textContent||''));
  const today=find(/^À faire/),week=find(/^Cette semaine/);
  const pages=[];
  const rest=[today,week,...cards.filter(c=>c!==today&&c!==week)].filter(Boolean);
  {const sd=(tab.dash&&tab.dash.day)||TODAY();const nm=fmtY?fmtY(sd):sd;
   const pl=(k,cat,lab)=>'<button type="button" class="dplus" data-a="caladd" data-k="'+k+'"'+(cat?' data-cat="'+cat+'"':'')+' data-date="'+sd+'" aria-label="'+lab+'" title="'+lab+'">+</button>';
   const KS={c:['wz','learn','Prévoir un chapitre le '],j:['wz','rev','Ajouter une révision le '],e:['wz','exo','Ajouter des exercices le '],t:['task','Études','Ajouter une tâche d’études le '],cl:['wz','class','Ajouter un cours en classe le '],dl:['dl','','Ajouter une échéance le '],ev:['ev','','Ajouter un rendez-vous le '],p:['task','Vie personnelle','Ajouter une tâche perso le '],w:['task','Professionnel','Ajouter une tâche pro le '],r:['rout','','Ajouter une routine le ']};
   rest.forEach(c=>{const h=c.querySelector('h2');if(h&&c.classList.contains('c7')&&!h.querySelector('.dplus'))h.insertAdjacentHTML('beforeend',pl('','','Ajouter le '+nm));
    c.querySelectorAll('details.acc').forEach(d=>{const s=d.querySelector('summary'),m=KS[d.dataset.acc];if(s&&m&&!s.querySelector('.dplus'))s.insertAdjacentHTML('beforeend',pl(m[0],m[1],m[2]+nm))})})}
  if(rest.length){const box=document.createElement('div');box.className='dsuite';box.innerHTML='<div class="card dhello"><h1>Bonjour'+(S.set.userName?' '+esc(S.set.userName):'')+'</h1><p class="mut">'+fmtY(TODAY())+'</p>'+(window.dayQueue&&dayQueue().length?'<button class="btn pri" data-a="startday">Commencer ma journée</button>':'')+'</div>';rest.forEach(c=>box.append(c));pages.push(['Ma journée',box])}
  /* le cerveau d'abord, la journée ensuite */
  if(window.dayQueue&&dayQueue().length){const z=hero.querySelector('.zbtn');if(z)z.insertAdjacentHTML('afterbegin','<button class="btn pri" data-a="startday">Commencer ma journée</button>')}
  pages.unshift(['Cerveau',hero]);
  if(page>=pages.length)page=0;
  const pg=document.createElement('div');pg.className='dpager';pg.id='dpager';pg.setAttribute('role','region');pg.setAttribute('aria-roledescription','carrousel');pg.setAttribute('aria-label','Tableau de bord');
  const tr=document.createElement('div');tr.className='dtrack';tr.style.transform='translateX(-'+page*100+'%)';
  pages.forEach(([n,el],i)=>{const s=document.createElement('section');s.className='dpage';s.setAttribute('aria-label',n);s.setAttribute('aria-hidden',i===page?'false':'true');if(i)el.removeAttribute('style');s.append(el);tr.append(s)});
  pg.append(tr);
  const nav=document.createElement('div');nav.className='dnav';
  nav.innerHTML='<button type="button" class="dbtn dprev" data-a="dgo" data-v="-1" aria-label="Page précédente"'+(page?'':' hidden')+'>‹</button><span class="ddots">'+pages.map((p,i)=>'<button type="button" data-a="dpage" data-v="'+i+'" aria-label="'+p[0].replace(/"/g,'')+'" aria-current="'+(i===page)+'"></button>').join('')+'</span><button type="button" class="dbtn dnext" data-a="dgo" data-v="1" aria-label="Page suivante"'+(page<pages.length-1?'':' hidden')+'>›</button>';
  pg.append(nav);
  const out=document.createElement('div');while(t.content.firstChild){const n=t.content.firstChild;if(n===hero||n===dash){n.remove();continue}out.append(n)}
  return out.innerHTML+pg.outerHTML};
const p0=()=>[...document.querySelectorAll('#dpager .dpage')];
function go(i){const p=document.getElementById('dpager');if(!p)return;const n=p.querySelectorAll('.dpage').length;i=Math.max(0,Math.min(n-1,i));page=i;
  p.querySelector('.dtrack').style.transform='translateX(-'+i*100+'%)';
  p.querySelectorAll('.dpage').forEach((s,k)=>s.setAttribute('aria-hidden',k===i?'false':'true'));
  p.querySelectorAll('.ddots button').forEach((b,k)=>b.setAttribute('aria-current',k===i));
  p.querySelector('.dprev').hidden=i===0;p.querySelector('.dnext').hidden=i===n-1}
window.__dashGo=go;
ACT.dgo=function(el){go(page+(+el.dataset.v))};
ACT.dpage=function(el){go(+el.dataset.v)};
/* glisser horizontalement dans le carré */
let g=null;
document.addEventListener('pointerdown',e=>{const p=e.target.closest&&e.target.closest('#dpager');if(!p||e.button>0||e.target.closest('input,textarea,select,summary'))return;g={x:e.clientX,y:e.clientY,done:0}},true);
document.addEventListener('pointermove',e=>{if(!g||g.done)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6){g.done=1;window.__dMoved=1;const d=dx<0?1:-1,n=p0().length,t=page+d;if(t>=0&&t<n)go(t);else if(window.__swipe)__swipe(d)}},true);
document.addEventListener('pointerup',()=>{g=null;setTimeout(()=>{window.__dMoved=0},0)},true);
document.addEventListener('click',e=>{if(window.__dMoved&&e.target.closest&&e.target.closest('#dpager')){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{const p=document.getElementById('dpager');if(!p||!p.contains(document.activeElement)||document.activeElement.matches('input,textarea,select'))return;
  if(e.key==='ArrowRight'){go(page+1);e.preventDefault()}else if(e.key==='ArrowLeft'){go(page-1);e.preventDefault()}});
const st=document.createElement('style');st.textContent=`
.dpager{height:auto!important}.dtrack{height:auto!important;align-items:flex-start}.dpage{height:auto!important;overflow:visible!important}.dpage[aria-hidden=true]{height:0!important;overflow:hidden!important}.dpager .dpage>.hero.hb{height:clamp(440px,calc(100vh - 150px),760px)!important;height:clamp(440px,calc(100svh - 150px),760px)!important}
.dhello h1{margin:0;font-size:34px}.dhello p{margin:4px 0 14px}.dhello{padding-right:130px!important}
.dalert details summary{cursor:pointer;min-height:32px;line-height:32px}
.dpager{position:relative;overflow:hidden;border-radius:22px;border:1px solid color-mix(in srgb,var(--fg) 8%,transparent);background:color-mix(in srgb,var(--bg2) 55%,transparent);-webkit-backdrop-filter:blur(28px) saturate(1.5);backdrop-filter:blur(28px) saturate(1.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);height:clamp(420px,calc(100vh - 72px),760px);height:clamp(420px,calc(100svh - 72px - env(safe-area-inset-bottom,0px)),760px);margin-bottom:0}
.dtrack{display:flex;height:100%;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.dpage{flex:0 0 100%;min-width:0;height:100%;overflow:auto;padding:0 0 20px}.dpage .hero.hb>div:first-child{padding-right:150px}
.dsuite>.card{margin:0!important;border:0!important;background:none!important;box-shadow:none!important;padding:24px 28px!important;border-radius:0!important}
.dpage>.hero.hb{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;margin:0!important;height:100%!important;box-sizing:border-box;display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;justify-content:flex-start;padding:24px 28px!important}
.dpage .hero.hb #brainslot{width:100%!important;align-self:stretch;flex:1 1 0;height:auto!important;min-height:240px;max-height:none;margin:6px 0!important}.dsuite{display:flex;flex-direction:column;gap:12px;padding:12px 0}.dsuite>.card{border-top:.5px solid var(--line)!important}.dsuite>.card:first-child{border-top:0!important}.dpage .hero.hb .zbtn{justify-content:center}.dpage .hero.hb>div:first-child{text-align:left!important;align-self:flex-start!important;width:100%}.dpage .hero.hb h1,.dpage .hero.hb .hd,.dpage .hero.hb .tm{text-align:left!important;margin-left:0!important}
.dpage>.hero.hb{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr);column-gap:16px;align-items:stretch!important}
.dpage .hero.hb>div:first-child{flex:none!important;grid-column:1/-1;grid-row:1}
.dpage .hero.hb #brainslot{grid-column:1;grid-row:2;min-height:0;height:100%!important;margin:0!important;overflow:visible}
.dpage .hero.hb .zbtn{grid-column:2;grid-row:2;flex-direction:column;flex-wrap:nowrap;align-self:center;justify-content:center;margin:0;gap:10px}
.dpage .hero.hb .zbtn .btn{justify-content:flex-start;min-width:112px}
@media(max-width:640px){.dpage>.hero.hb{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto}.dpage .hero.hb #brainslot{grid-column:1;grid-row:2}.dpage .hero.hb .zbtn{grid-column:1;grid-row:3;flex-direction:row;flex-wrap:wrap;margin-top:8px}.dpage .hero.hb .zbtn .btn{min-width:0;padding-inline:12px}.dpage .hero.hb .zbtn{padding-right:68px}}
.dnav{position:absolute;left:0;right:0;top:14px;display:flex;align-items:center;justify-content:flex-end;gap:12px;padding:0 16px;pointer-events:none}
.dnav>*{pointer-events:auto}
.dbtn{background:color-mix(in srgb,var(--fg) 10%,transparent)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);width:44px;height:44px;border-radius:22px;border:.5px solid var(--line);background:var(--bg3);color:var(--fg);font-size:22px;line-height:1;cursor:pointer;padding:0}
.dbtn[hidden]{display:none}.spchk{display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 2px;cursor:pointer;width:auto;height:auto;border:0;border-radius:0;background:none}.spchk input[type=checkbox],.spchk input[type=radio],input[type=checkbox],input[type=radio]{-webkit-appearance:auto!important;appearance:auto!important;width:22px!important;height:22px!important;min-width:22px;min-height:0!important;padding:0!important;margin:0;flex:none;accent-color:var(--ac,#0a84ff);border-radius:6px}input[type=radio]{border-radius:50%!important}label:has(>input[type=checkbox]),label:has(>input[type=radio]){cursor:pointer}dialog{max-height:calc(100svh - 32px)!important;overflow:auto;overscroll-behavior:contain}.card+.card{margin-top:16px}.grid>.card+.card,.dash>.card+.card,.row>.card+.card,.pgrid>.card+.card,[style*="display:grid"]>.card+.card,[style*="display: grid"]>.card+.card,.apprwrap>.card+.card,.lk-card+.lk-card{margin-top:0}.card+.lk-card,.lk-card+.card,.lk-card+.lk-card{margin-top:16px}.dpage .hero.hb>div:first-child{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 18px}.dpage .hero.hb h1{font-size:clamp(40px,5.2vw,68px)!important;line-height:1.02!important;margin:0!important}.dpage .hero.hb .hd,.dpage .hero.hb .tm{margin:0!important}.dplus{float:right;width:30px;height:30px;border-radius:50%;border:1px solid var(--bd,rgba(255,255,255,.18));background:rgba(255,255,255,.08);color:inherit;font-size:18px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:transform .16s cubic-bezier(.2,.8,.2,1),background-color .16s}.dplus:active{transform:scale(.92)}.nav.addsp{opacity:.8}dialog{transition:opacity .22s cubic-bezier(.2,.8,.2,1),transform .22s cubic-bezier(.2,.8,.2,1),overlay .22s allow-discrete,display .22s allow-discrete}dialog[open]{opacity:1;transform:none}@starting-style{dialog[open]{opacity:0;transform:translateY(10px) scale(.98)}dialog[open]::backdrop{opacity:0}}dialog.closing{opacity:0!important;transform:translateY(8px) scale(.98)!important}dialog.closing::backdrop{opacity:0}dialog{will-change:opacity,transform}dialog::backdrop{transition:opacity .22s,background-color .22s}.btn:active,.nav:active,button:active{transition:transform .08s}.btn:active{transform:scale(.97)}@media(prefers-reduced-motion:reduce){dialog,dialog::backdrop,.dplus{transition:none!important}}.dnav .dprev{order:1}.dnav .dnext{order:2}.dnav .ddots{order:3}
.dbtn:focus-visible,.ddots button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.ddots{display:flex;gap:4px}.ddots button{width:28px;height:28px;border:0;background:none;padding:0;cursor:pointer;position:relative}
.ddots button::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:var(--fg3);opacity:.5;transition:all .25s}
.ddots button[aria-current=true]::after{background:var(--fg);opacity:1;width:20px;margin-left:-10px;border-radius:4px}
@media(max-width:640px){.dpager{height:clamp(420px,calc(100svh - 150px),720px)}.dsuite>.card,.dpage>.hero.hb{padding:18px!important}}
@media(prefers-reduced-motion:reduce){.dtrack,.ddots button::after{transition:none}}
`;document.head.append(st);
})();
(function(){const s=document.createElement('style');s.textContent=`.dayflex{display:flex;gap:16px;align-items:flex-start}.dayg{flex:1;min-width:0}
.daylist{width:min(320px,32vw);flex:none;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;margin:0!important}
.daylist.dragging{overflow:visible;z-index:50}
@media(max-width:800px){.dayflex{flex-direction:column-reverse;align-items:stretch}.dayg{width:100%}.daylist{width:auto;position:static;max-height:none;align-self:stretch}}
[data-slotdrag],[data-slotsize]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
html.slotdragging,html.slotdragging *{-webkit-user-select:none!important;user-select:none!important;cursor:grabbing!important}
@media(pointer:coarse){[data-slotsize]{height:24px!important;line-height:22px!important}}
`;document.head.append(s)})();

