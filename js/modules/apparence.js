/* ---------- Aperçu en direct de l'apparence (Paramètres et questionnaire) ---------- */
(function(){
const lum=window.__lum,mixHex=window.__mix;
const st=document.createElement('style');st.textContent=`
#apprcard{grid-column:1/-1}.apprwrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
.apprside{position:sticky;top:12px;display:flex;flex-direction:column;gap:10px;order:2}.apprwrap>.grid{min-width:0;align-content:start;grid-template-columns:minmax(0,1fr)!important}.apprwrap .throw{min-width:0;max-width:100%}
@media(max-width:900px){.apprwrap{grid-template-columns:1fr}.apprside{position:static;order:-1}}
.apprprev{--pb:#0f0f0f;--pb2:#1a1a1a;--pf:#f5f5f7;--pf2:#9a9aa1;--pl:rgba(255,255,255,.12);--pa:#8e8e93;--pw:#1c1c1e;--pwa:#8e8e93;display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;padding:10px;border-radius:16px;background:radial-gradient(70% 60% at 85% 10%,color-mix(in srgb,var(--pwa) 35%,transparent),transparent 70%),var(--pw);border:.5px solid var(--pl);color:var(--pf);font-size:11px;min-height:190px;transition:background-color .2s,color .2s}
.apv-side{background:color-mix(in srgb,var(--pb2) 70%,transparent);border:.5px solid var(--pl);border-radius:10px;padding:8px 6px;display:flex;flex-direction:column;gap:6px}
.apv-side i{display:block;height:6px;border-radius:3px;background:var(--pf2);opacity:.5}.apv-side i:first-child{background:var(--pa);opacity:1}
.apv-main{display:flex;flex-direction:column;gap:8px;min-width:0}
.apv-glass{background:color-mix(in srgb,var(--pb2) 55%,transparent);border:.5px solid var(--pl);border-radius:12px;padding:10px;display:grid;grid-template-columns:1fr auto;gap:2px 8px;backdrop-filter:blur(8px)}
.apv-glass b{font-size:18px;font-weight:600;grid-column:1/-1}.apv-glass span{color:var(--pf2);grid-column:1/-1}
.apv-brain{height:44px;border-radius:50%;margin:6px 0;background:radial-gradient(circle at 30% 40%,var(--pa) 0 18%,transparent 19%),radial-gradient(circle at 60% 50%,color-mix(in srgb,var(--pa) 60%,var(--pf2)) 0 14%,transparent 15%),radial-gradient(circle at 45% 65%,var(--pf2) 0 10%,transparent 11%)}
.apv-btns{display:flex;gap:6px}.apv-btns u{text-decoration:none;padding:4px 10px;border-radius:999px;border:.5px solid var(--pl);background:color-mix(in srgb,var(--pb2) 80%,transparent)}.apv-btns u:first-child{background:var(--p1,var(--pa));color:var(--pi1,#fff);border-color:transparent}.apv-btns u:nth-child(2){background:var(--p2,var(--pb2));color:var(--pi2,var(--pf));border-color:transparent}
.apv-card{background:var(--pb2);border:.5px solid var(--pl);border-radius:10px;padding:8px;display:flex;align-items:center;gap:8px}.apv-card em{width:8px;height:8px;border-radius:50%;background:var(--pa)}.apv-card span{flex:1}.apv-card s{width:36px;height:5px;border-radius:3px;background:var(--pa);opacity:.7;text-decoration:none}
.apprbar{display:flex;gap:8px;align-items:center}.apprbar .mut{font-size:12px}
.apprprev.pb{background:var(--pb)}.apprprev .apv-glass>*{align-self:start}.apprprev .apv-btns{align-items:flex-start}.apprprev .apv-brain{width:72px}#ob .apv-btns u,.apprprev .apv-btns u{display:inline-block!important;width:auto!important;height:auto!important;min-height:0!important;line-height:1.3!important}.obprev{position:sticky;top:0;z-index:2;margin-bottom:12px}.obprev .apprprev{min-height:150px}`;
document.head.append(st);
const BG0={dark:['#0f0f0f','#1a1a1a','#f5f5f7','#9a9aa1','rgba(255,255,255,.12)','#1c1c1e','#e5e5ea'],light:['#f7f7f5','#ffffff','#1c1c1e','#6e6e73','rgba(0,0,0,.1)','#ececf0','#2c2c30']};
const hexOk=h=>/^#[0-9a-f]{6}$/i.test(h||'');
function resolve(d){let th=d.theme==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):d.theme;if(th!=='light')th='dark';
  let b=d.bg;if(b&&window.BGS&&BGS[b])b=BGS[b][0];const P=BG0[th].slice();let cb='';
  if(hexOk(b)&&((lum(b)<.4)?'dark':'light')===th){cb=b;P[0]=b;P[1]=th==='dark'?mixHex(b,'#ffffff',.06):mixHex(b,'#ffffff',.55)}
  const fx=d.fx||{};return{th,P,fxbg:hexOk(fx.bg)?fx.bg:(cb||P[5]),fxac:hexOk(fx.ac)?fx.ac:'#8e8e93',acc:hexOk(d.accent)?d.accent:'#8e8e93'}}
window.__prevHTML=()=>`<div class="apprprev" id="apprprev" role="img" aria-label="Aperçu de l’apparence"><div class="apv-side"><i></i><i></i><i></i><i></i></div><div class="apv-main"><div class="apv-glass"><b>Bonjour</b><span>mar 15 décembre</span><div class="apv-brain"></div><div class="apv-btns"><u>Études</u><u>Perso</u></div></div><div class="apv-card"><em></em><span>Matière · Chapitre 3</span><s></s></div></div></div>`;
window.__prevApply=function(d,root){const el=(root||document).querySelector('#apprprev');if(!el)return;const r=resolve(d),P=r.P;
  const set=(k,v)=>el.style.setProperty(k,v);set('--pb',P[0]);set('--pb2',P[1]);set('--pf',P[2]);set('--pf2',P[3]);set('--pl',P[4]);set('--pa',r.acc);try{const h=__hues({accent:r.acc,bg:P[0],dark:r.th==='dark'});set('--p1',h.etu);set('--p2',h.perso);set('--p3',h.pro);set('--pi1',lum(h.etu)>.4?'#111':'#fff');set('--pi2',lum(h.perso)>.4?'#111':'#fff')}catch(e){set('--pi1',lum(r.acc)>.4?'#111':'#fff')}set('--pw',r.fxbg);set('--pwa',r.fxac)};
let D=null;const cur=()=>{const s=S.set||{};return{theme:s.theme||'dark',accent:s.accent||'#8e8e93',bg:s.bg||'',fx:Object.assign({},s.fxu||{}),fxAnim:s.fxAnim!==false}};
const live=()=>D||cur();
window.__apprBar=()=>`<div class="apprbar"><button class="btn pri" id="approk" data-appr="ok" disabled>Appliquer</button><button class="btn" id="apprno" data-appr="no" disabled>Annuler</button><span class="mut" id="apprmsg">Aperçu : rien n’est appliqué avant de valider.</span></div>`;
function refresh(){const card=document.getElementById('apprcard');if(!card)return;const d=live();window.__prevApply(d,card);
  const dirty=!!D;const ok=card.querySelector('#approk'),no=card.querySelector('#apprno'),m=card.querySelector('#apprmsg');if(ok){ok.disabled=!dirty;no.disabled=!dirty;m.textContent=dirty?'Modifications non appliquées.':'Aperçu : rien n’est appliqué avant de valider.'}
  card.querySelectorAll('[data-a=setac]').forEach(b=>b.classList.toggle('on',(d.accent||'').toLowerCase()===b.dataset.v));
  card.querySelectorAll('[data-a=setbg]').forEach(b=>b.classList.toggle('on',(d.bg||'')===b.dataset.v&&!!b.dataset.v));
  const sel=card.querySelector('select[data-k=theme]');if(sel)sel.value=d.theme;
  const fa=card.querySelector('[data-c=fxanim]');if(fa)fa.checked=d.fxAnim!==false;
  const ac=card.querySelector('[data-c=accc]');if(ac&&hexOk(d.accent))ac.value=d.accent;
  const bc=card.querySelector('[data-c=bgc]');if(bc&&hexOk(d.bg))bc.value=d.bg;
  card.querySelectorAll('[data-c=fxcol]').forEach(i=>{const v=(d.fx||{})[i.dataset.k];if(hexOk(v))i.value=v})}
window.__apprRefresh=refresh;
const edit=f=>{if(!D)D=cur();f(D);refresh()};
window.__apprEdit=edit;window.__apprLive=live;
const cap=e=>{const card=e.target.closest&&e.target.closest('#apprcard');if(!card)return;
  const ap=e.target.closest('[data-appr]');
  if(e.type==='click'&&ap){e.stopPropagation();e.preventDefault();
    if(ap.dataset.appr==='no'){D=null;refresh();return}
    if(!D)return;const d=D;D=null;
    mut(()=>{S.set.theme=d.theme;S.set.accent=d.accent;S.set.bg=d.bg;S.set.fxu=Object.assign({},d.fx);S.set.fx=Object.assign({},d.fx);S.set.bgFx=0;S.set.fxAnim=d.fxAnim;S.set.acv2=1},'Apparence modifiée');applyTheme();window.fxApply&&fxApply();render();toast('Apparence appliquée');return}
  if(e.type==='click'){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='setac'){e.stopPropagation();edit(d=>{d.accent=b.dataset.v})}
    else if(a==='setbg'){e.stopPropagation();edit(d=>{d.bg=b.dataset.v||'';if(d.bg&&BGS[d.bg])d.theme=BGS[d.bg][1]})}
    else if(a==='fxreset'){e.stopPropagation();edit(d=>{d.fx={}})}}
  else{const el=e.target.closest('[data-c]');if(!el)return;const c=el.dataset.c;
    if(c==='set'&&el.dataset.k==='theme'){e.stopPropagation();edit(d=>{d.theme=el.value})}
    else if(c==='accc'){e.stopPropagation();edit(d=>{d.accent=el.value})}
    else if(c==='bgc'){e.stopPropagation();edit(d=>{d.bg=el.value;d.theme=lum(el.value)<.4?'dark':'light'})}
    else if(c==='fxcol'){e.stopPropagation();edit(d=>{d.fx=Object.assign({},d.fx);d.fx[el.dataset.k]=el.value})}
    else if(c==='fxanim'){e.stopPropagation();edit(d=>{d.fxAnim=el.checked})}}};
['click','change','input'].forEach(t=>document.addEventListener(t,cap,true));
const sv=VIEWS.set;VIEWS.set=function(){let h=sv.apply(this,arguments);
  h=h.replace('<div class="card"><h2>Apparence et planning</h2><div class="grid" style="gap:12px">','<div class="card" id="apprcard"><h2>Apparence et planning</h2><div class="apprwrap"><aside class="apprside">'+__prevHTML()+__apprBar()+'</aside><div class="grid" style="gap:12px">');
  setTimeout(refresh,0);return h};
})();


