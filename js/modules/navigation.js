/* Flashcards : une partie « Avec IA », une partie « Sans IA » */
(function(){const va=vAnki;
VIEWS.anki=vAnki=function(){const real=aiVisible();const T=tab.anki||(tab.anki={t:hasCards()?'cards':real?'gen':'imp',sub:''});
  const lab=h=>h.replace('>Générateur<','>Avec IA : générateur<').replace('>Importer<','>Sans IA : importer<');
  if(real)return lab(va.apply(this,arguments));
  const tabs='<h1>Flashcards</h1><div class="tabs">'+[['gen','Avec IA : générateur'],['imp','Sans IA : importer'],['cards','Flashcards']].map(([k,n])=>'<button class="tab '+(T.t===k?'on':'')+'" onclick="tab.anki.t=\''+k+'\';render()">'+n+'</button>').join('')+'</div>';
  if(T.t==='cards')return tabs+fcTab(T);
  if(T.t==='gen'){const adult=window.isAdult?isAdult():false;
    return tabs+'<div class="card"><h2>Générateur de flashcards par IA</h2>'+(adult?'<p>L’IA est désactivée. Elle fabrique des flashcards à partir de tes chapitres, de tes PDF ou de tes textes, avec une clé Gemini gratuite que tu crées toi-même. Tes données restent sur ton appareil, sauf le texte envoyé à Gemini quand tu lances une génération.</p><p><button class="btn pri" data-a="aienable">Activer l’IA</button></p><p class="tiny mut">Sans IA, la partie « Sans IA : importer » te permet de créer tes cartes à partir d’un fichier texte.</p>':'<p>L’IA est réservée aux personnes de 18 ans et plus. Utilise « Sans IA : importer » pour créer tes flashcards.</p>')+'</div>'}
  T.t='imp';setTimeout(()=>window.__imp&&__imp.input(document.getElementById('imptxt')?document.getElementById('imptxt').value:''),0);return tabs+fcImport()};
})();

/* ---------- Pied de page ---------- */
(function(){
const yr=new Date().getFullYear();
const css='.sitefoot{margin:36px 0 8px;padding:14px 72px 0 0;border-top:1px solid color-mix(in srgb,var(--fg) 10%,transparent);display:flex;flex-wrap:wrap;align-items:center;gap:2px 18px;font-size:12px;color:var(--fg2)}.sitefoot a,.sitefoot button{background:none!important;border:0!important;color:inherit;padding:8px 0;min-height:36px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;font:inherit;border-radius:0!important}.sitefoot a:hover,.sitefoot button:hover{color:var(--fg)}.sitefoot .grow{flex:1}.sitefoot .cp{text-decoration:none;opacity:.8}';
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const html=()=>{const av=window.avisEnabled&&avisEnabled();
  return '<footer class="sitefoot" role="contentinfo"><button type="button" data-a="ftcontact">Me contacter</button><button type="button" data-a="ftlicence">Licence</button><a href="confidentialite.html" target="_blank" rel="noopener">Confidentialité</a><button type="button" data-a="ftabout">À propos et crédits</button>'+(av?'<button type="button" data-a="go" data-v="avis">Avis</button>':'')+'<span class="grow"></span><span class="cp">© '+yr+' Maïssa Oufkir</span></footer>'};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{const m=document.querySelector('.main');if(m&&!m.querySelector('.sitefoot'))m.insertAdjacentHTML('beforeend',html())}catch(e){}return r};
ACT.ftcontact=function(){let C=window.APP_CONTACT||{};const t=v=>String(v||'').trim();C=Object.assign({},C,{email:(C.u&&C.h)?C.u+'@'+C.h:''});
  let h='<h2 style="margin-top:0">Me contacter</h2>';
  if(t(C.name)||t(C.about))h+='<h3 style="margin:12px 0 4px;font-size:15px">Qui suis-je</h3>'+(t(C.name)?'<p style="margin:0 0 4px"><b>'+esc(C.name)+'</b></p>':'')+(t(C.about)?'<p style="margin:0">'+esc(C.about).replace(/\n/g,'<br>')+'</p>':'');
  h+='<div style="display:grid;gap:8px;margin-top:14px">';
  if(t(C.email))h+='<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="mut sm" style="min-width:64px">E-mail</span><button class="btn" type="button" data-a="ctmail">Écrire un e-mail</button><button class="btn" type="button" data-a="ctcopy">Copier l’adresse</button></div>';
  if(t(C.github)&&/^https:\/\//.test(t(C.github)))h+='<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="mut sm" style="min-width:64px">GitHub</span><a class="btn" href="'+esc(t(C.github))+'" target="_blank" rel="noopener">Voir mon profil GitHub</a></div>';
  if(window.avisEnabled&&avisEnabled())h+='<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><span class="mut sm" style="min-width:64px">Avis</span><button class="btn" type="button" data-a="ctavis">Laisser un avis</button></div>';
  h+='</div>';
  dlg(h)};
const ctE=()=>{const c=window.APP_CONTACT||{};return String(c.email||((c.u&&c.h)?c.u+'@'+c.h:'')).trim()};
ACT.ctmail=function(){const e=ctE();if(e)location.href='mailto:'+e};
ACT.ctcopy=function(){const e=ctE();if(!e)return;const ok=()=>toast('Adresse copiée');try{navigator.clipboard.writeText(e).then(ok,()=>toast(e))}catch(x){toast(e)}};
ACT.ctavis=function(){document.querySelectorAll('dialog[open]').forEach(d=>d.close());view='avis';modal=null;render()};
ACT.ftlicence=function(){dlg('<h2 style="margin-top:0">Licence</h2><p>© '+yr+' Maïssa Oufkir (maiissa14). Tous droits réservés.</p><p>Tu peux utiliser l’application en ligne et lire le code. Sans autorisation écrite de l’auteur, tu ne peux pas copier, modifier, republier, redistribuer ni vendre tout ou partie du projet.</p><p>Les bibliothèques tierces (three.js, FreeSurfer et nilearn pour le cerveau, etc.) gardent leurs propres licences libres, listées dans <a href="https://github.com/maiissa14/neronal/blob/main/LICENSES.md" target="_blank" rel="noopener">LICENSES.md</a>.</p><p><a href="https://github.com/maiissa14/neronal/blob/main/LICENSE" target="_blank" rel="noopener">Lire la licence complète</a></p>')};
ACT.ftabout=function(){dlg('<h2 style="margin-top:0">À propos et crédits</h2><p>Neronal est une application gratuite de planning et de révisions, créée par <b>Maïssa Oufkir</b>, étudiante (<a href="https://github.com/maiissa14" target="_blank" rel="noopener">maiissa14</a> sur GitHub). Tes données restent dans ton navigateur ; la sauvegarde Google Drive est facultative.</p><p class="mut sm">Crédits : three.js (MIT) ; cortex fsaverage5 de FreeSurfer (Fischl et al., 1999) via nilearn (BSD-3) ; modèle de cerveau ICBM152 (Fonov et al.). Détails dans la page Paramètres, carte « À propos ».</p>')};
})();

/* ---------- bulle « IA » toujours présente ---------- */
(function(){
const css='.fab.aibub{width:52px;height:52px;border-radius:999px;display:grid;place-items:center;padding:0;background:color-mix(in srgb,var(--ac) 16%,var(--bg2,var(--bg)))!important;color:var(--fg)!important;border:1px solid color-mix(in srgb,var(--fg) 12%,transparent)!important;box-shadow:0 2px 8px rgba(0,0,0,.18)!important;-webkit-backdrop-filter:blur(14px) saturate(1.1);backdrop-filter:blur(14px) saturate(1.1);bottom:max(16px,env(safe-area-inset-bottom,0px));transition:transform .18s cubic-bezier(.2,.8,.2,1),background .18s}.fab.aibub svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;opacity:.9}.fab.aibub:hover{background:color-mix(in srgb,var(--ac) 26%,var(--bg2,var(--bg)))!important}.fab.aibub:active{transform:scale(.95)}.fab.aibub.off svg{opacity:.6}@media(max-width:640px){.fab.aibub{bottom:max(76px,calc(env(safe-area-inset-bottom,0px) + 68px))}}';
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function ensure(){
  const app=document.querySelector('.app');if(!app)return;
  let f=document.querySelector('.fab');
  if(!f){f=document.createElement('button');f.type='button';f.className='fab';f.setAttribute('data-a','openai');app.parentNode.appendChild(f)}
  f.classList.add('aibub');f.classList.toggle('off',!(window.aiAvailable&&aiAvailable()));
  f.setAttribute('aria-label',aiAvailable()?'Assistant IA':'Assistant IA : connecter ta clé Gemini');if(f.dataset.sp!=='1'){f.dataset.sp='1';f.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>'}}
const _r=render;render=function(){const r=_r.apply(this,arguments);try{ensure()}catch(e){}return r};
const open0=ACT.openai;
ACT.openai=function(){
  if(window.aiAvailable&&aiAvailable()){return open0.apply(this,arguments)}
  if(!isAdult()){dlg('<h2 style="margin-top:0">Assistant IA</h2><p>L’assistant IA est réservé aux personnes de 18 ans et plus, parce qu’il utilise une clé Google. Tout le reste de l’appli fonctionne normalement sans lui.</p><div class="row"><button class="btn" data-a="aigclose">Compris</button></div>');return}
  const asked=(getProfile()||{}).wantAI==='non';
  dlg('<h2 style="margin-top:0">Connecte ta clé Gemini</h2><p>L’assistant IA discute avec toi, fabrique des flashcards depuis tes chapitres, tes PDF ou tes textes, fait des bilans et convertit tes fichiers. Il a besoin de ta clé Google gratuite, réservée aux 18 ans et plus.</p><ol class="sm mut" style="padding-left:20px"><li>Ouvre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--ac-t)">aistudio.google.com/apikey</a> et connecte-toi avec Google.</li><li>Crée une clé API et copie-la.</li><li>Colle-la dans Paramètres, carte « IA (Gemini) ».</li></ol><div class="row" style="margin-top:12px"><button class="btn pri" data-a="aigo">'+(asked?'Activer l’IA et ajouter ma clé':'Ajouter ma clé')+'</button><button class="btn" data-a="aigclose">Plus tard</button></div>')};
ACT.aigclose=function(){document.querySelectorAll('dialog[open]').forEach(d=>d.close())};
ACT.aigo=function(){ACT.aigclose();const p=getProfile()||{};if(p.wantAI==='non'){p.wantAI='oui';setProfile(p)}try{applyTheme()}catch(e){}view='set';modal=null;render();setTimeout(()=>{const k=document.getElementById('kin');if(k){k.scrollIntoView({block:'center',behavior:'smooth'});k.focus({preventScroll:true})}},260)};
try{ensure()}catch(e){}
})();

/* ---------- glisser de page en page dans un menu dépliant ---------- */
(function(){
const css='.pgnav{display:flex;align-items:center;justify-content:center;gap:12px;margin:28px 0 4px;color:var(--fg2)}.pgnav button.pb{min-width:44px;min-height:44px;border-radius:999px;border:1px solid color-mix(in srgb,var(--fg) 12%,transparent);background:color-mix(in srgb,var(--fg) 6%,transparent);color:var(--fg);font:inherit;font-size:18px;cursor:pointer;transition:transform .16s cubic-bezier(.2,.8,.2,1),background .16s}.pgnav button.pb:active{transform:scale(.94)}.pgnav button.pb[disabled]{opacity:.35;cursor:default}.pgnav .pgm{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}.pgnav .pgt{font-size:13px;max-width:60vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pgnav .pgd{display:flex;gap:2px}.pgnav .pgd button{width:22px;height:22px;border:0;background:none;padding:0;display:grid;place-items:center;cursor:pointer}.pgnav .pgd button::after{content:"";width:7px;height:7px;border-radius:99px;background:color-mix(in srgb,var(--fg) 28%,transparent);transition:width .2s cubic-bezier(.2,.8,.2,1),background .2s}.pgnav .pgd button.on::after{width:18px;background:var(--ac)}.pgnav .pgh{font-size:12px;opacity:.75}.pgnav .pgh i{display:inline-block;font-style:normal;animation:pgnudge 2.4s ease-in-out infinite}.pgnav .pgh i.r{animation-name:pgnudger}@keyframes pgnudge{0%,60%,100%{transform:translateX(0)}30%{transform:translateX(-5px)}}@keyframes pgnudger{0%,60%,100%{transform:translateX(0)}30%{transform:translateX(5px)}}@media(prefers-reduced-motion:reduce){.pgnav .pgh i{animation:none}}@media(hover:hover) and (pointer:fine){.pgnav .pgh{display:none}}';
const st=document.createElement('style');st.textContent=css+'html,body{overscroll-behavior-x:none}.main{overscroll-behavior-x:contain}';document.head.appendChild(st);
function pages(){const v=__getView();const subs=[...document.querySelectorAll('.side .nav.sub')];
  const i=subs.findIndex(b=>b.dataset.v===v);if(i<0)return null;
  let a=i,z=i;while(a>0&&subs[a-1].nextElementSibling===subs[a])a--;while(z<subs.length-1&&subs[z].nextElementSibling===subs[z+1])z++;
  const L=subs.slice(a,z+1).map(b=>({v:b.dataset.v,t:(b.getAttribute('title')||b.innerText||'').trim()}));
  return L.length>1?{L,i:i-a}:null}
function go(dir){const p=pages();if(!p)return;const n=p.i+dir;if(n<0||n>=p.L.length)return;window.__pgDir=dir;__setView(p.L[n].v)}
ACT.pgto=function(el){const p=pages();if(!p)return;const t=(el&&el.dataset&&el.dataset.v)||'';const n=p.L.findIndex(x=>x.v===t);if(n<0||n===p.i)return;window.__pgDir=n>p.i?1:-1;__setView(t)};
ACT.pgprev=()=>go(-1);ACT.pgnext=()=>go(1);
function paint(){try{
  const m=document.querySelector('.main');if(!m)return;m.querySelectorAll('.pgnav').forEach(e=>e.remove());
  const p=pages();if(p){const q=p.L[p.i];const h='<nav class="pgnav" aria-label="Pages du menu"><button class="pb" type="button" data-a="pgprev" aria-label="Page précédente" '+(p.i===0?'disabled':'')+'>‹</button><div class="pgm"><div class="pgt">'+esc(q.t)+' · '+(p.i+1)+'/'+p.L.length+'</div><div class="pgd">'+p.L.map((x,k)=>'<button type="button" data-a="pgto" data-v="'+x.v+'" aria-label="'+esc(x.t)+'" class="'+(k===p.i?'on':'')+'"></button>').join('')+'</div><div class="pgh"><i>←</i> glisse pour changer de page <i class="r">→</i></div></div><button class="pb" type="button" data-a="pgnext" aria-label="Page suivante" '+(p.i===p.L.length-1?'disabled':'')+'>›</button></nav>';
    const f=m.querySelector('.sitefoot');if(f)f.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('beforeend',h);
    const d=window.__pgDir;window.__pgDir=0;if(d&&m.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){m.getAnimations().forEach(a=>a.cancel());m.animate([{opacity:.0,transform:'translateX('+(d*28)+'px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}}
}catch(e){}}
window.__pgPaint=paint;const _r=render;render=function(){const r=_r.apply(this,arguments);paint();return r};
/* geste */
let g=null;
function blocked(t){if(!t||!t.closest)return true;
  return !!t.closest('input,textarea,select,dialog,#modal,#tour,[draggable=true],[data-drag],[data-slotdrag],[data-slotsize],[contenteditable],.pgnav,.noswipe,[data-noswipe]')}
/* zones qui défilent de côté : on ne change de page que si elles sont déjà au bout */
function scrollers(t){const L=[];for(let e=t;e&&e!==document.body&&!e.classList.contains('main');e=e.parentElement){const s=getComputedStyle(e);if((s.overflowX==='auto'||s.overflowX==='scroll')&&e.scrollWidth>e.clientWidth+4)L.push([e,e.scrollLeft])}return L}
function mainTabs(){return [...document.querySelectorAll('.side .nav[data-v]')].filter(b=>!b.classList.contains('sub')&&b.dataset.a!=='newspace'&&!['newspace','undo','acct'].includes(b.dataset.v)&&b.offsetParent!==null)}
function mainGo(dir){window.__swT=Date.now();const L=mainTabs(),v=__getView();if(L.length<2)return false;let i=L.findIndex(b=>b.dataset.v===v);
  if(i<0){const s=[...document.querySelectorAll('.side .nav.sub')].find(b=>b.dataset.v===v);if(s){let p=s.previousElementSibling;while(p&&p.classList.contains('sub'))p=p.previousElementSibling;i=L.findIndex(b=>b===p)}}
  if(i<0)return false;const n=i+dir;if(n<0||n>=L.length)return false;
  let tv=L[n].dataset.v;if(dir<0&&L[n].classList.contains('grp')&&typeof NAVG!=='undefined'){const G=NAVG.find(x=>x[0]===tv);if(G){const subs=G[3].filter(x=>!(S.set.hide||[]).includes(x[0]));if(subs.length)tv=subs[subs.length-1][0]}}
  __setView(tv);const m=document.querySelector('.main');if(m&&m.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>{const mm=document.querySelector('.main');mm&&mm.animate([{opacity:0,transform:'translateX('+(dir*36)+'px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})},0);
  try{const t=(L[n].querySelector('span')||L[n]).textContent.trim();if(window.toast)toast(t)}catch(e){}return true}
function subTabs(){const m=document.querySelector('.main');if(!m)return null;const bar=[...m.querySelectorAll('.tabs')].find(x=>x.offsetParent!==null&&!x.closest('dialog,#modal'));if(!bar)return null;
  const L=[...bar.children].filter(x=>x.tagName==='BUTTON'&&!x.disabled&&x.offsetParent!==null);const i=L.findIndex(x=>x.classList.contains('on')||x.getAttribute('aria-selected')==='true');return L.length>1&&i>=0?{L,i}:null}
function tabStep(dir){const t=subTabs();if(!t)return false;const n=t.i+dir;if(n<0||n>=t.L.length)return false;window.__pgDir=dir;t.L[n].click();
  const m=document.querySelector('.main');if(m&&m.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){m.getAnimations().forEach(a=>a.cancel());m.animate([{opacity:0,transform:'translateX('+(dir*24)+'px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})}return true}
function landEnd(dir){if(dir>0)return;setTimeout(()=>{const t=subTabs();if(t&&t.i!==t.L.length-1)t.L[t.L.length-1].click()},0)}
function swipe(dir){window.__swT=Date.now();if(tabStep(dir))return;const p=pages();if(p){const n=p.i+dir;if(n>=0&&n<p.L.length){go(dir);landEnd(dir)}}}   /* un glissement reste dans la rubrique : il ne renvoie plus vers Objectifs ou une autre rubrique (deux doigts pour changer de rubrique) */
window.__swipe=swipe;
window.__mainGo=mainGo;
let two=null;
addEventListener('touchstart',e=>{if(e.touches.length===2){const a=e.touches[0],b=e.touches[1];if(e.target.closest&&e.target.closest('dialog,#modal,#tour'))return;two={x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,lx:0,ly:0,t:Date.now()};two.lx=two.x;two.ly=two.y;g=null}},{passive:true});
addEventListener('touchmove',e=>{if(two&&e.touches.length===2){const a=e.touches[0],b=e.touches[1];two.lx=(a.clientX+b.clientX)/2;two.ly=(a.clientY+b.clientY)/2}},{passive:true});
addEventListener('touchend',e=>{if(!two||e.touches.length>0)return;const dx=two.lx-two.x,dy=two.ly-two.y,dt=Date.now()-two.t;two=null;if(Math.abs(dx)>80&&Math.abs(dy)<60&&Math.abs(dx)>Math.abs(dy)*1.6&&dt<900)mainGo(dx<0?1:-1)},{passive:true});
addEventListener('touchstart',e=>{g=null;if(e.touches.length!==1)return;const t=e.target;if(!t.closest||!t.closest('.main')||t.closest('#dpager')||blocked(t))return;const p=e.touches[0];g={x:p.clientX,y:p.clientY,t:Date.now(),sc:scrollers(t),cv:!!t.closest('canvas')}},{passive:true});
addEventListener('touchend',e=>{if(!g)return;const p=e.changedTouches[0],dx=p.clientX-g.x,dy=p.clientY-g.y,dt=Date.now()-g.t,G=g;g=null;
  if(G.sc.some(([el,l])=>Math.abs(el.scrollLeft-l)>2))return;
  if(G.cv&&(dt>350||Math.abs(dx)<90))return;
  if(Math.abs(dx)>60&&Math.abs(dy)<60&&Math.abs(dx)>Math.abs(dy)*1.8&&dt<800){if(window.getSelection&&String(getSelection()).length)return;swipe(dx<0?1:-1)}},{passive:true});
addEventListener('touchcancel',()=>{g=null},{passive:true});
addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable],dialog,#tour,#modal'))return;if(document.querySelector('dialog[open]'))return;
  if(!pages())return;e.preventDefault();go(e.key==='ArrowRight'?1:-1)});
addEventListener('keydown',e=>{if(!e.shiftKey||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable],dialog,#tour,#modal'))return;if(document.querySelector('dialog[open]'))return;if(mainGo(e.key==='ArrowRight'?1:-1))e.preventDefault()});
})();

/* ---------- verre plus transparent, cibles tactiles, iPhone en paysage ---------- */
(function(){
const css='.dpager{background:color-mix(in srgb,var(--bg2) 20%,transparent)!important;-webkit-backdrop-filter:blur(16px) saturate(1.25)!important;backdrop-filter:blur(16px) saturate(1.25)!important;border:1px solid color-mix(in srgb,var(--fg) 14%,transparent)!important;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--fg) 14%,transparent),0 8px 30px rgba(0,0,0,.14)!important;animation:dpin .42s cubic-bezier(.2,.8,.2,1) both}:root[data-theme=light] .dpager{background:color-mix(in srgb,var(--bg2) 34%,transparent)!important}.dtrack{transition:transform .38s cubic-bezier(.2,.8,.2,1)!important;will-change:transform}@keyframes dpin{from{opacity:0;transform:translateY(10px) scale(.992)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.dpager{animation:none}.dtrack{transition:none!important}}'
+'@media(pointer:coarse){.btn{min-height:40px}.tab{min-height:40px}[data-a=setac],[data-a=setbg]{min-width:36px;min-height:36px}input[type=color]{min-width:40px;min-height:36px}.acs,.bgs{gap:10px}}'
+'@media(max-height:500px) and (orientation:landscape) and (max-width:940px){.app{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr) auto!important;height:100vh!important;height:100svh!important;min-height:0!important}.main{min-height:0;overflow-y:auto}.side{order:2;flex-direction:row!important;border-right:0!important;border-top:1px solid var(--line);overflow-x:auto;overflow-y:hidden;padding:2px max(4px,env(safe-area-inset-left,0px))!important;gap:0;height:auto!important;max-height:56px}.brand,.side .sp{display:none!important}.nav{width:auto!important;flex:none;padding:0 12px!important;min-height:44px}.main{padding:12px max(16px,env(safe-area-inset-right,0px)) 40px max(16px,env(safe-area-inset-left,0px))!important}.fab.aibub{bottom:max(64px,calc(env(safe-area-inset-bottom,0px) + 60px))}}';
const st=document.createElement('style');st.textContent=css+'@media(max-width:640px),(max-height:500px) and (orientation:landscape) and (max-width:940px){.side .nav.sub{display:none!important}}';document.head.appendChild(st)})();

