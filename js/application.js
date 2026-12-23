/* Comportement d'application : bouton « précédent », page retrouvée au rechargement, ouverture sans connexion, bibliothèques lourdes à la demande. */
'use strict';
/* ---------- bibliothèques chargées seulement quand elles servent ---------- */
(function(){
const got={};
const load=u=>got[u]||(got[u]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete got[u];s.remove();ko(new Error('chargement impossible, vérifie ta connexion'))};document.head.append(s)}));
window.needPdf=()=>load('lib/pdfjs/pdf.min.js').then(()=>load('lib/pdfjs/pdf.worker.min.js')).then(()=>pdfjsLib);
window.needMath=()=>load('lib/mathjax/tex-svg.js').then(()=>MathJax.startup.promise).then(()=>MathJax);
})();

/* ---------- précédent, suivant, rechargement ---------- */
(function(){
let first=true,last='',back=false;
const here=()=>({v:view,s:view==='res'?exSub:'',c:view==='res'?exCh:''});
const key=o=>o.v+'|'+o.s+'|'+o.c;
const put=(o,how)=>{try{history[how]({ner:o},'','#'+o.v)}catch(e){}};
const r0=render;render=function(){
  if(!S)return r0.apply(this,arguments);
  if(first){first=false;try{window.syncSpaces&&syncSpaces()}catch(e){}const h=decodeURIComponent(location.hash.slice(1));
    if(VIEWS[h]&&h!=='ai'){view=h;const o=history.state&&history.state.ner;if(o&&o.v===h){exSub=o.s||'';exCh=o.c||''}}
    const r=r0.apply(this,arguments),o=here();last=key(o);put(o,'replaceState');return r}
  const r=r0.apply(this,arguments),o=here(),k=key(o);
  if(k!==last){last=k;if(!back)put(o,'pushState')}
  return r};
/* « précédent » ferme d'abord ce qui est ouvert par-dessus la page */
function closeTop(){
  const l=document.getElementById('lecteur');if(l){l.dispatchEvent(new Event('cancel',{cancelable:true}));return true}
  const m=document.getElementById('ctxm');if(m){m.remove();return true}
  const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true}))&&d.open)d.close();return true}
  if(document.getElementById('fcv')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return true}
  if(modal){if(!(window.keepInput&&keepInput()))closeModal();return true}
  return false}
addEventListener('popstate',e=>{if(!S||document.getElementById('ob')||document.getElementById('tour'))return;
  if(closeTop()){put(here(),'pushState');return}
  const o=(e.state&&e.state.ner)||{v:location.hash.slice(1)};if(!VIEWS[o.v])return;
  back=true;try{view=o.v;exSub=o.s||'';exCh=o.c||'';modal=null;render()}finally{back=false;last=key(here())}});
})();

/* ---------- sans connexion ---------- */
if('serviceWorker'in navigator&&window.isSecureContext)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js?v='+APP_V).catch(()=>{}),1500));
