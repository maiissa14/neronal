/* ---------- menu contextuel : appui long, clic droit, touche Menu, bouton ⋯ ---------- */
(function(){
const css='#ctxm{position:fixed;z-index:10050;min-width:200px;max-width:min(300px,92vw);padding:6px;border-radius:16px;background:color-mix(in srgb,var(--bg2) 72%,transparent);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);border:1px solid color-mix(in srgb,var(--fg) 14%,transparent);box-shadow:0 12px 36px rgba(0,0,0,.28);color:var(--fg);font:15px/1.3 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;animation:ctxin .16s cubic-bezier(.2,.8,.2,1) both}#ctxm.out{animation:ctxout .12s ease-in both;pointer-events:none}@keyframes ctxin{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}@keyframes ctxout{to{opacity:0;transform:scale(.97)}}#ctxm button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}#ctxm button:hover,#ctxm button:focus-visible{background:color-mix(in srgb,var(--fg) 10%,transparent);outline:none}#ctxm button.bad{color:#ff6b62}#ctxm button[disabled]{opacity:.35;cursor:default}#ctxm hr{border:0;border-top:1px solid color-mix(in srgb,var(--fg) 10%,transparent);margin:4px 6px}#ctxm .ct{padding:6px 12px 2px;font-size:12px;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctxhid{display:none!important}.ctxdots{flex:none;min-width:36px;min-height:36px;border-radius:999px;border:0;background:none;color:inherit;opacity:.55;font-size:18px;line-height:1;cursor:pointer;transition:opacity .15s,background .15s}.ctxdots:hover,.ctxdots:focus-visible{opacity:1;background:color-mix(in srgb,var(--fg) 10%,transparent)}[data-ctxrow],.side .nav{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}@media(prefers-reduced-motion:reduce){#ctxm,#ctxm.out{animation:none}}';
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
let menu=null,lastF=null;
function onOut(e){if(menu&&!menu.contains(e.target))close()}
function onKey(e){if(!menu)return;const b=[...menu.querySelectorAll('button:not([disabled])')],i=b.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
  else if(e.key==='ArrowDown'){e.preventDefault();(b[(i+1)%b.length]||b[0]).focus()}
  else if(e.key==='ArrowUp'){e.preventDefault();(b[(i-1+b.length)%b.length]||b[0]).focus()}
  else if(e.key==='Tab'){e.preventDefault();close()}}
function close(){if(!menu)return;const m=menu;menu=null;m.classList.add('out');setTimeout(()=>m.remove(),130);document.removeEventListener('pointerdown',onOut,true);document.removeEventListener('keydown',onKey,true);window.removeEventListener('scroll',close,true);window.removeEventListener('resize',close);if(lastF&&lastF.isConnected&&lastF.focus)try{lastF.focus({preventScroll:true})}catch(e){}}
window.ctxClose=close;
window.ctxOpen=function(x,y,items,title){close();if(!items||!items.length)return;lastF=document.activeElement;
  const m=document.createElement('div');m.id='ctxm';m.setAttribute('role','menu');
  m.innerHTML=(title?'<div class="ct">'+esc(title)+'</div>':'')+items.map((it,i)=>it==='-'?'<hr>':'<button type="button" role="menuitem" data-i="'+i+'" class="'+(it.bad?'bad':'')+'" '+(it.off?'disabled':'')+'>'+esc(it.t)+'</button>').join('');
  document.body.appendChild(m);menu=m;
  const r=m.getBoundingClientRect(),W=innerWidth,H=innerHeight;let L=Math.min(Math.max(8,x),W-r.width-8),T=y+6;if(T+r.height>H-8)T=Math.max(8,y-r.height-6);
  m.style.left=L+'px';m.style.top=T+'px';m.style.transformOrigin=(x<L+r.width/2?'left':'right')+' '+(T>y?'top':'bottom');
  m.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b||b.disabled)return;e.stopPropagation();const it=items[+b.dataset.i];const f=lastF;close();if(it&&it.fn){lastF=null;setTimeout(()=>{try{it.fn()}catch(err){console.error(err)}},60)}});
  document.addEventListener('pointerdown',onOut,true);document.addEventListener('keydown',onKey,true);window.addEventListener('scroll',close,true);window.addEventListener('resize',close);
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}
  const f=m.querySelector('button:not([disabled])');if(f&&lastF&&lastF.matches&&lastF.matches('.ctxdots,:focus-visible'))f.focus({preventScroll:true})};
/* ---- lignes : boutons répétés → ⋯ ---- */
const DEL='[data-a^=del],[data-a=rmch],[data-a=unplan]';
const lab=b=>{const t=(b.getAttribute('aria-label')||b.title||b.textContent||'').trim();return t||'Supprimer'};
function findRow(p){let e=p;for(let i=0;i<6&&e&&e.parentElement&&!e.matches('.main');i++,e=e.parentElement){const par=e.parentElement;if(!par)break;const sib=[...par.children].filter(c=>c.tagName===e.tagName&&c.className===e.className);if(sib.length>=2)return e}return p}
function rowItems(row){const items=[];
  row.querySelectorAll('[data-a^=edit],[data-a=slots],[data-a=movech],[data-a=renamech]').forEach(b=>{if(b.closest('dialog,#modal'))return;const t=(b.getAttribute('aria-label')||b.title||b.textContent||'').trim()||'Modifier';if(t.length<40)items.push({t,fn:()=>b.click()})});
  const dels=[...row.querySelectorAll('.ctxhid')];if(dels.length&&items.length)items.push('-');
  dels.forEach(b=>items.push({t:lab(b).replace(/^Supprimer la matière.*/,'Supprimer la matière').replace(/ ?«.*$/,''),bad:1,fn:()=>b.click()}));
  return items}
function scan(){const main=document.querySelector('.main');if(!main)return;
  main.querySelectorAll('.ctxdots').forEach(b=>b.remove());main.querySelectorAll('[data-ctxrow]').forEach(r=>r.removeAttribute('data-ctxrow'));main.querySelectorAll('.ctxhid').forEach(b=>b.classList.remove('ctxhid'));
  const all=[...main.querySelectorAll(DEL)].filter(b=>!b.closest('dialog,#modal,#tour'));const cnt={};all.forEach(b=>cnt[b.dataset.a]=(cnt[b.dataset.a]||0)+1);
  const groups=new Map();all.filter(b=>cnt[b.dataset.a]>=2).forEach(b=>{const p=b.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(b)});
  groups.forEach((btns,p)=>{const row=findRow(p);btns.forEach(b=>b.classList.add('ctxhid'));
    const d=document.createElement('button');d.type='button';d.className='ctxdots';d.textContent='⋯';d.setAttribute('aria-label','Actions');d.setAttribute('aria-haspopup','menu');btns[0].insertAdjacentElement('beforebegin',d);row.setAttribute('data-ctxrow','1')});tagFol(main)}
/* ---- barre latérale : monter, descendre, renommer, masquer ---- */
const SUB=b=>b.classList.contains('sub');
function blocks(){const side=document.querySelector('.side');if(!side)return[];const out=[];let cur=null;
  [...side.children].forEach(c=>{if(!c.classList||!c.classList.contains('nav')){cur=null;return}
    if(SUB(c)&&cur){cur.els.push(c);return}
    const v=c.dataset.v;if(!v||['set','newspace','undo','acct'].includes(v)||c.dataset.a==='newspace'){cur=null;return}
    cur={id:v,els:[c]};out.push(cur)});return out}
function applyNav(){const side=document.querySelector('.side');if(!side||!S||!S.set)return;const o=S.set.navOrder||[],nm=S.set.navNames||{},so=S.set.navSub||{};
  const bl=blocks();if(bl.length&&o.length){const first=bl[0].els[0],ref=first.previousSibling,mov=bl.slice().sort((a,b)=>{const x=o.indexOf(a.id),y=o.indexOf(b.id);return (x<0?999:x)-(y<0?999:y)});
    const anchor=bl[bl.length-1].els[bl[bl.length-1].els.length-1].nextSibling;mov.forEach(b=>b.els.forEach(e=>side.insertBefore(e,anchor)))}
  bl.forEach(b=>{const subs=b.els.filter(SUB);const l=so[b.id];if(l&&l.length>1){const ord=subs.slice().sort((p,q)=>{const x=l.indexOf(p.dataset.v),y=l.indexOf(q.dataset.v);return (x<0?999:x)-(y<0?999:y)});const anchor=subs[subs.length-1].nextSibling;ord.forEach(e=>side.insertBefore(e,anchor))}});
  side.querySelectorAll('.nav[data-v]').forEach(e=>{const n=nm[e.dataset.v];if(!n)return;const sp=e.querySelector('span');if(sp)sp.textContent=n;e.setAttribute('title',n)})}
function navItems(btn){const v=btn.dataset.v,isSub=SUB(btn),bl=blocks();const items=[];
  const mv=(dir)=>mutNav(()=>{if(isSub){const b=bl.find(x=>x.els.includes(btn));if(!b)return;const subs=b.els.filter(SUB).map(e=>e.dataset.v),i=subs.indexOf(v),j=i+dir;if(j<0||j>=subs.length)return;[subs[i],subs[j]]=[subs[j],subs[i]];(S.set.navSub=S.set.navSub||{})[b.id]=subs}else{const ids=bl.map(x=>x.id),i=ids.indexOf(v),j=i+dir;if(i<0||j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];S.set.navOrder=ids}},'Ordre du menu');
  let canUp=true,canDown=true;
  if(isSub){const b=bl.find(x=>x.els.includes(btn));const subs=b?b.els.filter(SUB).map(e=>e.dataset.v):[];const i=subs.indexOf(v);canUp=i>0;canDown=i>=0&&i<subs.length-1}
  else{const ids=bl.map(x=>x.id),i=ids.indexOf(v);canUp=i>0;canDown=i>=0&&i<ids.length-1}
  items.push({t:'Monter',off:!canUp,fn:()=>mv(-1)});items.push({t:'Descendre',off:!canDown,fn:()=>mv(1)});
  items.push({t:'Renommer',fn:()=>renameNav(v,(btn.querySelector('span')||btn).textContent.trim())});
  if((S.set.navNames||{})[v])items.push({t:'Rétablir le nom d’origine',fn:()=>mutNav(()=>{delete S.set.navNames[v]},'Nom du menu')});
  if(isSub&&v!=='etu'&&window.NAVG)items.push('-'),items.push({t:'Masquer cette page',bad:1,fn:()=>mutNav(()=>{(S.set.hide=S.set.hide||[]).includes(v)||S.set.hide.push(v)},'Page masquée')});
  if(S.set.navOrder||S.set.navSub)items.push('-'),items.push({t:'Réinitialiser l’ordre du menu',fn:()=>mutNav(()=>{delete S.set.navOrder;delete S.set.navSub},'Ordre du menu')});
  return items}
function mutNav(fn,label){mut(fn,label)}
function renameNav(v,cur){const d=dlg('<h2 style="margin-top:0">Renommer</h2><input id="rnin" value="'+esc(cur)+'" maxlength="30" aria-label="Nouveau nom" style="width:100%"><div class="row" style="margin-top:12px"><button class="btn pri" data-a="rnok" data-v="'+esc(v)+'">Enregistrer</button></div>');setTimeout(()=>{const i=d.querySelector('#rnin');if(i){i.focus();i.select()}},50)}
ACT.rnok=function(el){const i=document.getElementById('rnin'),n=(i&&i.value||'').trim().slice(0,30);document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(!n)return;mut(()=>{(S.set.navNames=S.set.navNames||{})[el.dataset.v]=n},'Nom du menu')};
/* ---- dossiers : menu d’appui long + glisser-déposer (souris) ---- */
function folArr(ref){const p=ref.split('|');if(p[0]==='sp')return (S.spDirs&&S.spDirs[p[1]])||null;if(p[0]==='ex')return (S.folders&&S.folders[p[1]])||null;return null}
function tagFol(main){main.querySelectorAll('[data-fol]').forEach(e=>{e.removeAttribute('data-fol');e.removeAttribute('data-folid')});
  main.querySelectorAll('button.card[onclick]').forEach(e=>{const o=e.getAttribute('onclick')||'';let m=o.match(/^spDir\('(\w+)','([^']+)'\)$/),ref=null,id=null;
    if(m){ref='sp|'+m[1];id=m[2]}else if((m=o.match(/^exOpen\('(D:[^']+)'\)$/))&&typeof exSub!=='undefined'&&exSub){ref='ex|'+exSub;id=m[1]}
    if(ref&&folArr(ref)){e.setAttribute('data-fol',ref);e.setAttribute('data-folid',id)}})}
function folMove(el,dir){const ref=el.dataset.fol,id=el.dataset.folid;mut(()=>{const a=folArr(ref),i=a.findIndex(x=>x.id===id),j=i+dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]},'Dossier déplacé')}
function folItems(el){const ref=el.dataset.fol,id=el.dataset.folid,a=folArr(ref)||[],i=a.findIndex(x=>x.id===id),it=a[i];if(!it)return[];
  return [{t:'Ouvrir',fn:()=>el.click()},{t:'Renommer',fn:()=>folRename(ref,id,it.n)},'-',
   {t:'Monter',off:i<=0,fn:()=>folMove(el,-1)},{t:'Descendre',off:i>=a.length-1,fn:()=>folMove(el,1)},'-',
   {t:'Supprimer le dossier',bad:1,fn:async()=>{if(!await confirmDlg('Supprimer le dossier « '+it.n+' » ?','Tu pourras annuler juste après avec Annuler.'))return;mut(()=>{const arr=folArr(ref),k=arr.findIndex(x=>x.id===id);if(k>=0)arr.splice(k,1)},'Dossier supprimé')}}]}
function folRename(ref,id,cur){const d=dlg('<h2 style="margin-top:0">Renommer le dossier</h2><input id="folin" value="'+esc(cur)+'" maxlength="60" aria-label="Nouveau nom" style="width:100%"><div class="row" style="margin-top:12px"><button class="btn pri" data-a="folok" data-ref="'+esc(ref)+'" data-id="'+esc(id)+'">Enregistrer</button></div>');setTimeout(()=>{const i=d.querySelector('#folin');i&&(i.focus(),i.select())},50)}
ACT.folok=function(el){const i=document.getElementById('folin'),n=(i&&i.value||'').trim().slice(0,60);document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(!n)return;mut(()=>{const x=(folArr(el.dataset.ref)||[]).find(y=>y.id===el.dataset.id);if(x)x.n=n},'Dossier renommé')};
(function(){let drag=null;
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button>0)return;const t=e.target.closest&&e.target.closest('[data-fol]');if(t)t.setAttribute('draggable','true')},true);
  document.addEventListener('dragstart',e=>{const t=e.target.closest&&e.target.closest('[data-fol]');if(!t){return}drag=t;try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',t.dataset.folid)}catch(_){}requestAnimationFrame(()=>t.style.opacity='.45')});
  document.addEventListener('dragover',e=>{if(!drag)return;const t=e.target.closest&&e.target.closest('[data-fol]');if(t&&t!==drag&&t.dataset.fol===drag.dataset.fol){e.preventDefault();document.querySelectorAll('[data-folover]').forEach(x=>x.removeAttribute('data-folover'));t.setAttribute('data-folover','1')}});
  document.addEventListener('drop',e=>{if(!drag)return;const t=e.target.closest&&e.target.closest('[data-fol]');if(t&&t!==drag&&t.dataset.fol===drag.dataset.fol){e.preventDefault();const ref=drag.dataset.fol,a=drag.dataset.folid,b=t.dataset.folid;mut(()=>{const arr=folArr(ref),i=arr.findIndex(x=>x.id===a),j=arr.findIndex(x=>x.id===b);if(i<0||j<0)return;const [m]=arr.splice(i,1);arr.splice(j,0,m)},'Dossier déplacé')}});
  document.addEventListener('dragend',()=>{if(drag){drag.style.opacity='';drag.removeAttribute('draggable')}drag=null;document.querySelectorAll('[data-folover]').forEach(x=>x.removeAttribute('data-folover'))});
  const st=document.createElement('style');st.textContent='[data-folover]{outline:2px dashed var(--ac,currentColor);outline-offset:3px}[data-fol]{-webkit-touch-callout:none}';document.head.append(st)})();
/* ---- ouverture ---- */
function target(t){if(!t||!t.closest)return null;const n=t.closest('.side .nav[data-v]');if(n&&!['set','newspace','undo','acct'].includes(n.dataset.v)&&n.dataset.a!=='newspace')return {k:'nav',el:n};
  if(t.closest('[data-chid],[data-sjk]'))return null;  const f=t.closest('[data-fol]');if(f)return {k:'fol',el:f};const r=t.closest('[data-ctxrow]');if(r&&!t.closest('input,textarea,select,[contenteditable],dialog,#modal'))return {k:'row',el:r};return null}
function itemsFor(T){if(T.k==='nav')return navItems(T.el);if(T.k==='fol')return folItems(T.el);return rowItems(T.el)}
function titleFor(T){if(T.k==='nav')return (T.el.querySelector('span')||T.el).textContent.trim();return ''}
document.addEventListener('contextmenu',e=>{const T=target(e.target);if(!T)return;const it=itemsFor(T);if(!it.length)return;e.preventDefault();ctxOpen(e.clientX,e.clientY,it,titleFor(T))});
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('.ctxdots');if(!d)return;e.preventDefault();e.stopPropagation();const row=d.closest('[data-ctxrow]');if(!row)return;const r=d.getBoundingClientRect();ctxOpen(r.left,r.bottom,rowItems(row),'')},true);
document.addEventListener('keydown',e=>{if(!(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')))return;const a=document.activeElement;const T=target(a);if(!T)return;const it=itemsFor(T);if(!it.length)return;e.preventDefault();const r=(a.closest&&a.closest('.ctxdots')?a:T.el).getBoundingClientRect();ctxOpen(r.left+8,r.bottom,it,titleFor(T))});
/* appui long (tactile, stylet) */
let lp=null,eat=0;
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button>0)return;const T=target(e.target);if(!T)return;if(e.target.closest('[draggable=true]'))return;
  const x=e.clientX,y=e.clientY;lp={x,y,id:e.pointerId,t:setTimeout(()=>{if(!lp)return;const it=itemsFor(T);lp=null;if(!it.length)return;eat=Date.now()+700;ctxOpen(x,y,it,titleFor(T))},450)}},true);
document.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){clearTimeout(lp.t);lp=null}},true);
['pointerup','pointercancel','scroll'].forEach(n=>document.addEventListener(n,()=>{if(lp){clearTimeout(lp.t);lp=null}},true));
document.addEventListener('click',e=>{if(Date.now()<eat){e.preventDefault();e.stopPropagation()}},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{close();applyNav();window.__pgDir=0;window.__pgPaint&&__pgPaint();scan()}catch(e){}return r};
})();


