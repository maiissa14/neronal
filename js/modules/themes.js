/* ---------- thèmes prêts : noir par défaut, clairs et colorés ---------- */
(function(){
const st=document.createElement('style');st.textContent='.thm{display:flex;flex-wrap:wrap;gap:8px}.thc{display:inline-flex;align-items:center;gap:8px}.thsw{width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;flex:none}.thsw>span{width:9px;height:9px;border-radius:50%}.thc[aria-pressed=true]{outline:2px solid var(--fg);outline-offset:1px}';document.head.appendChild(st);
const same=(a,b)=>String(a||'').toLowerCase()===String(b||'').toLowerCase();
const isOn=(d,t)=>t[1]===d.theme&&same(t[3],d.accent)&&(same(t[2],d.bg)||(t[2]==='Noir'&&(!d.bg||d.bg==='Noir')));
const thBtn=(d,t)=>`<button type="button" class="btn sm thc" data-a="settheme" data-v="${esc(t[0])}" aria-pressed="${isOn(d,t)}"><span class="thsw" style="background:${t[2]==='Noir'?'#000':t[2]};box-shadow:inset 0 0 0 1px rgba(128,128,128,.35)"><span style="background:${t[3]}"></span></span>${esc(t[0])}</button>`;
function row(){const d=(window.__apprLive&&__apprLive())||S.set;const G=window.THEME_GROUPS||[['','Thèmes']];return '<div class="throw" style="grid-column:1/-1"><div class="mut" style="margin-bottom:6px">Thèmes</div>'+G.map(([k,n])=>{const L=(window.THEMES||[]).filter(t=>!k||t[5]===k);return L.length?'<div class="tiny mut" style="margin:8px 0 4px">'+n+'</div><div class="thm" role="group" aria-label="'+n+'">'+L.map(t=>thBtn(d,t)).join('')+'</div>':''}).join('')+'<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px"><button type="button" class="btn sm" data-a="themetwin">Passer en '+((S.set.theme==='light')?'sombre':'clair')+'</button><label style="display:flex;flex-wrap:nowrap;gap:8px;align-items:center;font-size:14px"><input type="checkbox" data-a="themeauto" style="width:20px;height:20px;flex:none;margin:0" '+(S.set.themeAuto?'checked':'')+'> Suivre le mode clair ou sombre de l’appareil</label></div><p class="tiny mut" style="margin:4px 0 0">Chaque thème a son jumeau : Noir et Blanc, Nuit rose et Rose, Nuit bleue et Bleu… Avec « Suivre l’appareil », l’appli passe toute seule de l’un à l’autre.</p><p class="tiny mut" style="margin:6px 0 0">Choisis un thème, regarde l’aperçu, puis « Appliquer ». Tu peux ensuite ajuster les couleurs en dessous.</p></div>'}
const sv=VIEWS.set;VIEWS.set=function(){let h=sv.apply(this,arguments);const k='<aside class="apprside">';const i=h.indexOf(k);if(i<0)return h;const j=h.indexOf('<div class="grid" style="gap:12px">',i);if(j<0)return h;const m=j+'<div class="grid" style="gap:12px">'.length;return h.slice(0,m)+row()+h.slice(m)};
const TWIN={'Noir':'Blanc','Graphite':'Gris clair','Ardoise':'Crème','Nuit rose':'Rose','Braise':'Orange','Ambre':'Jaune','Forêt':'Vert','Lagon':'Turquoise','Nuit bleue':'Bleu','Prune':'Violet'};Object.keys(TWIN).forEach(k=>TWIN[TWIN[k]]=k);
const curTheme=d=>(window.THEMES||[]).find(t=>isOn(d,t));
const twinOf=t=>t&&(window.THEMES||[]).find(x=>x[0]===TWIN[t[0]]);
const put=(o,t)=>{const from=curTheme(o);if(from&&o.fxu&&Object.keys(o.fxu).length&&JSON.stringify(o.fxu)!==JSON.stringify(from[4]))(o.fxMode=o.fxMode||{})[from[1]]=Object.assign({},o.fxu);
  const mine=o.fxMode&&o.fxMode[t[1]];o.theme=t[1];o.bg=t[2];o.accent=t[3];o.fxu=Object.assign({},mine||t[4]);o.fx=Object.assign({},o.fxu)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#apprcard [data-a=fxreset]');if(!b||!window.__apprEdit)return;e.stopPropagation();e.preventDefault();
  __apprEdit(d=>{const t=curTheme(d);d.fx=t?Object.assign({},t[4]):{}});try{if(S.set.fxMode)delete S.set.fxMode[S.set.theme]}catch(_){}},true);
window.__themeTwin=function(){const t=twinOf(curTheme(S.set));if(!t){toast('Ce thème personnalisé n’a pas de jumeau : choisis un thème de la liste');return}mut(()=>{put(S.set,t);S.set.bgFx=0},'Thème '+t[0]);applyTheme();render();toast('Thème '+t[0])};
const sysDark=()=>matchMedia('(prefers-color-scheme: dark)').matches;
function follow(){const s=S&&S.set;if(!s||!s.themeAuto)return false;const want=sysDark()?'dark':'light';if((s.theme==='auto'?want:s.theme)===want)return false;const t=twinOf(curTheme(s));if(!t||t[1]!==want)return false;put(s,t);s.bgFx=0;return true}
const _at=applyTheme;applyTheme=function(){try{follow()}catch(e){}return _at.apply(this,arguments)};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.set&&S.set.themeAuto){applyTheme();try{render()}catch(e){}}})}catch(e){}
ACT.themetwin=()=>window.__themeTwin();
ACT.themeauto=el=>{mut(()=>{S.set.themeAuto=el.checked},el.checked?'Suivre l’appareil':'Thème fixe');applyTheme();render()};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a=settheme]');if(!b)return;e.stopPropagation();e.preventDefault();const t=(window.THEMES||[]).find(x=>x[0]===b.dataset.v);if(!t||!window.__apprEdit)return;
  __apprEdit(d=>{d.theme=t[1];d.bg=t[2];d.accent=t[3];d.fx=Object.assign({},t[4])});
  document.querySelectorAll('[data-a=settheme]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))},true);
})();

/* ---------- iPhone : barre du haut. Les groupes ouvrent un menu de leurs pages ; Mon compte tout à gauche ---------- */
(function(){
const st=document.createElement('style');st.textContent='@media(max-width:640px){.side .brandrow{position:static!important;order:-1;flex:none;align-self:center;margin:0 2px 0 0!important;top:auto;right:auto}.side .brandrow .acct{margin:0!important}}';document.head.appendChild(st);
const bar=()=>{const s=document.querySelector('.side');if(!s)return false;const r=s.getBoundingClientRect();return r.width>r.height*1.5};
const ng=ACT.navg;ACT.navg=function(el){if(!bar())return ng.apply(this,arguments);
  const k=el.dataset.v,g=NAVG.find(x=>x[0]===k);if(!g)return ng.apply(this,arguments);
  const hidden=(S.set&&S.set.hide)||[];const items=g[3].filter(x=>!hidden.includes(x[0])).map(([v,t])=>({t:(v===view?'✓ ':'')+t,fn:()=>{try{__setView(v)}catch(e){view=v;render()}}}));
  const b=el.closest('.nav')||el,r=b.getBoundingClientRect();window.ctxOpen(r.left,r.bottom,items,g[1])};
})();

