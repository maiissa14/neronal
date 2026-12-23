/* ---------- animations : messages, menus dépliants, accordéons ---------- */
(function(){
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const E='cubic-bezier(.2,.8,.2,1)';
/* message en bas (toast) : entre en montant, sort en descendant */
const _t=toast;let tt=0,ex=null;
toast=window.toast=function(t,u){if(ex){ex.onfinish=null;ex.cancel();ex=null}_t(t,u);const e=document.getElementById('toast');if(!e)return;clearTimeout(tt);clearTimeout(window.toastT);try{clearTimeout(toastT)}catch(_){}
  if(!calm()&&e.animate)e.animate([{opacity:0,transform:'translate(-50%,14px) scale(.96)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:240,easing:E});
  tt=setTimeout(()=>{if(calm()||!e.animate){e.hidden=true;return}ex=e.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,10px)'}],{duration:180,easing:'ease-in',fill:'forwards'});ex.onfinish=()=>{e.hidden=true;try{ex.cancel()}catch(_){}ex=null}},u?6000:2600)};
/* menu latéral : les pages d'un groupe apparaissent l'une après l'autre */
const ng=ACT.navg;ACT.navg=function(el){const k=el.dataset.v;ng.apply(this,arguments);if(calm())return;
  const b=document.querySelector('.side .nav.grp[data-v="'+k+'"]');if(!b||!b.classList.contains('open'))return;
  let n=b.nextElementSibling,i=0;while(n&&n.classList.contains('sub')){n.animate&&n.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:200,delay:i*28,easing:E,fill:'backwards'});n=n.nextElementSibling;i++}
  const c=b.querySelector('.car');c&&c.animate&&c.animate([{transform:'rotate(0deg)'},{transform:'rotate(90deg)'}],{duration:200,easing:E})};
/* accordéons : le contenu glisse doucement à l'ouverture */
document.addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS'||!d.open||calm())return;
  [...d.children].filter(x=>x.tagName!=='SUMMARY').slice(0,12).forEach((x,i)=>x.animate&&x.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:200,delay:i*18,easing:E,fill:'backwards'}))},true);
/* boîtes de dialogue : apparition douce */
const mo=new MutationObserver(l=>{if(calm())return;l.forEach(r=>r.addedNodes.forEach(n=>{if(n.tagName==='DIALOG')requestAnimationFrame(()=>{n.open&&n.animate&&n.animate([{opacity:0,transform:'translateY(10px) scale(.98)'},{opacity:1,transform:'none'}],{duration:220,easing:E})})}))});
mo.observe(document.body,{childList:true});
const st=document.createElement('style');st.textContent='.fchip,.tab,.nav{-webkit-tap-highlight-color:transparent}.tab{transition:background-color .18s,color .18s,transform .15s '+E+'}.tab:active{transform:scale(.96)}.nav{transition:background-color .18s,color .18s,transform .15s '+E+'}.nav:active{transform:scale(.98)}.chk{transition:transform .15s '+E+',background-color .18s}.chk:active{transform:scale(.88)}@media(prefers-reduced-motion:reduce){.tab,.nav,.chk{transition:none}.tab:active,.nav:active,.chk:active{transform:none}}';document.head.append(st);
})();

/* ---------- matières : appui long → ouvrir, renommer, changer de couleur, supprimer ---------- */
(function(){
const subj=k=>(S.subjects||[]).find(x=>x.k===k);
function tag(){const m=document.querySelector('.main');if(!m)return;m.querySelectorAll('[data-sjk]').forEach(e=>e.removeAttribute('data-sjk'));
  m.querySelectorAll('[onclick^="heroOpen("]').forEach(e=>{const k=(e.getAttribute('onclick').match(/heroOpen\('([^']+)'/)||[])[1];if(subj(k))e.setAttribute('data-sjk',k)});
  m.querySelectorAll('button.card[onclick^="tab.anki.sub="]').forEach(e=>{const k=(e.getAttribute('onclick').match(/tab\.anki\.sub='([^']+)'/)||[])[1];if(subj(k))e.setAttribute('data-sjk',k)});
  m.querySelectorAll('button.card[onclick^="exOpen("],button.card[onclick^="resOpen("]').forEach(e=>{const k=(e.getAttribute('onclick').match(/\('([^']+)'/)||[])[1];if(subj(k))e.setAttribute('data-sjk',k)})
  m.querySelectorAll('.pj[data-sjk]>small').forEach(sm=>{const k=sm.parentElement.dataset.sjk;sm.className='sjic';try{sm.style.setProperty('--sc',colOf(k))}catch(e){}sm.innerHTML=iconSvg(icOf(k),22)});
  m.querySelectorAll('[data-a=brsub][data-k]').forEach(b=>{const k=b.dataset.k,dt=b.querySelector('.dot');if(dt&&subj(k)){const i=document.createElement('span');i.className='sjmini';try{i.style.setProperty('--sc',colOf(k))}catch(e){}i.innerHTML=iconSvg(icOf(k),16);dt.replaceWith(i)}});
  m.querySelectorAll('.pj[data-sjk],button.card[data-sjk]').forEach(e=>{if(!e.querySelector(':scope>.sjdots')){const d=document.createElement('span');d.className='sjdots';d.setAttribute('role','button');d.setAttribute('tabindex','0');d.setAttribute('aria-label','Actions sur la matière');d.textContent='⋯';e.append(d)}})}
const icOf=k=>{const x=subj(k);return (x&&x.icon)||iconGuess(x?x.name:'')};
window.subjIconOf=icOf;
async function pickIc(k){const x=subj(k);if(!x)return;const v=await iconPick(icOf(k),'Icône de « '+esc(x.name)+' »');if(!v)return;mut(()=>{const y=subj(k);if(y)y.icon=v},'Icône de matière')}
window.__pickSubjIcon=pickIc;
function ren(k){const x=subj(k);if(!x)return;const d=dlg('<h2 style="margin-top:0">Renommer la matière</h2><input id="sjn" value="'+esc(x.name)+'" maxlength="40" style="width:100%;padding:10px" aria-label="Nouveau nom"><div class="row" style="margin-top:12px"><button class="btn pri" id="sjok">Enregistrer</button></div>');
  const i=d.querySelector('#sjn');setTimeout(()=>{i.focus();i.select()},50);
  const go=()=>{const n=i.value.trim().slice(0,40);d.close();if(!n||n===x.name)return;mut(()=>{const y=subj(k);if(y)y.name=n;syncSubjects()},'Matière renommée');toast('Matière renommée','undo')};
  d.querySelector('#sjok').onclick=go;i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})}
function col(k){const x=subj(k);if(!x)return;const P=['#e5484d','#f08a24','#c9a227','#30a46c','#12a594','#2f7cf6','#6e6ef0','#8e5bd8','#d6409f','#8e8e93'];
  const d=dlg('<h2 style="margin-top:0">Couleur de « '+esc(x.name)+' »</h2><div class="row" style="gap:10px;flex-wrap:wrap">'+P.map(c=>'<button type="button" data-c="'+c+'" aria-label="'+c+'" style="width:40px;height:40px;border-radius:20px;border:2px solid '+(c===colOf(k)?'var(--fg)':'transparent')+';background:'+c+';cursor:pointer"></button>').join('')+'<label style="display:flex;align-items:center;gap:6px">Autre <input type="color" id="sjc" value="'+esc(colOf(k))+'"></label></div>');
  const set=c=>{d.close();mut(()=>{const y=subj(k);if(y)y.col=c;S.set.colors[k]=c;applyTheme()},'Couleur de matière')};
  d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>set(b.dataset.c));d.querySelector('#sjc').addEventListener('change',e=>set(e.target.value))}
function grp(k){const x=subj(k);if(!x)return;const L=[...new Set((S.subjects||[]).map(y=>y.group).filter(Boolean))];
  const d=dlg('<h2 style="margin-top:0">Discipline de « '+esc(x.name)+' »</h2><p class="mut" style="margin-top:0">Facultatif. Sert à regrouper des matières, par exemple Analyse et Algèbre dans Mathématiques.</p><input id="sjg" list="sjgl" value="'+esc(x.group||'')+'" maxlength="40" placeholder="Ex. Mathématiques" style="width:100%;padding:10px" aria-label="Discipline"><datalist id="sjgl">'+L.map(g=>'<option value="'+esc(g)+'">').join('')+'</datalist><div class="row" style="margin-top:12px;gap:8px"><button class="btn pri" id="sjgok">Enregistrer</button>'+(x.group?'<button class="btn" id="sjgno">Retirer la discipline</button>':'')+'</div>');
  const i=d.querySelector('#sjg');setTimeout(()=>i.focus(),50);const set=v=>{d.close();mut(()=>{const y=subj(k);if(y)y.group=v},'Discipline')};
  d.querySelector('#sjgok').onclick=()=>set(i.value.trim().slice(0,40));const n=d.querySelector('#sjgno');if(n)n.onclick=()=>set('')}
function items(k){const x=subj(k)||{};return [{t:'Ouvrir',fn:()=>heroOpen(k)},{t:'Renommer',fn:()=>ren(k)},{t:'Changer d’icône',fn:()=>pickIc(k)},{t:'Changer de couleur',fn:()=>col(k)},{t:x.group?'Discipline : '+x.group:'Ranger dans une discipline',fn:()=>grp(k)},{t:'Ajouter un chapitre',fn:()=>window.__ncOpen&&__ncOpen({sk:k})},'-',{t:'Supprimer la matière',bad:1,fn:()=>ACT.delsubj({dataset:{k}})}]}
window.__subjItems=items;
const at=t=>t&&t.closest&&!t.closest('input,textarea,select,dialog,#modal')?t.closest('[data-sjk]'):null;
document.addEventListener('contextmenu',e=>{const r=at(e.target);if(!r)return;e.preventDefault();e.stopPropagation();ctxOpen(e.clientX,e.clientY,items(r.dataset.sjk),SUBJ[r.dataset.sjk]||'')},true);
let lp=null,eat=0;
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button>0)return;const r=at(e.target);if(!r)return;const x=e.clientX,y=e.clientY;
  lp={x,y,t:setTimeout(()=>{lp=null;r.classList.add('chpress');setTimeout(()=>r.classList.remove('chpress'),250);eat=Date.now()+700;ctxOpen(x,y,items(r.dataset.sjk),SUBJ[r.dataset.sjk]||'')},450)}},true);
document.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){clearTimeout(lp.t);lp=null}},true);
['pointerup','pointercancel','scroll'].forEach(n=>document.addEventListener(n,()=>{if(lp){clearTimeout(lp.t);lp=null}},true));
document.addEventListener('click',e=>{if(Date.now()<eat){e.preventDefault();e.stopPropagation()}},true);
const st=document.createElement('style');st.textContent='.pj small.sjic{display:grid!important;place-items:center;width:44px!important;height:44px!important;border-radius:12px!important;background:color-mix(in srgb,var(--sc,var(--fg)) 16%,var(--bg3))!important;color:color-mix(in srgb,var(--sc,var(--fg)) 85%,var(--fg))!important;box-shadow:none!important;margin-bottom:16px!important}[data-theme=light] .sjic{color:color-mix(in srgb,var(--sc,var(--fg)) 70%,var(--fg))!important}[data-theme=light] .sjmini{color:color-mix(in srgb,var(--sc,var(--fg2)) 70%,var(--fg))}.sjmini{display:inline-grid;place-items:center;color:color-mix(in srgb,var(--sc,var(--fg2)) 85%,var(--fg));margin-right:4px;vertical-align:-3px}[data-sjk]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;transition:transform .2s cubic-bezier(.2,.8,.2,1)}[data-sjk].chpress{transform:scale(.97)}';document.head.append(st);
const _r=render;render=function(){const x=_r.apply(this,arguments);try{tag()}catch(e){}return x};try{tag()}catch(e){}
})();

/* ---------- menu : « Supprimer » un onglet (espace supprimé, page retirée du menu et rétablissable) ---------- */
(function(){
const BASE={goals:'Objectifs',etu:'Études',perso:'Perso',pro:'Pro',rout:'Routines et habitudes',avis:'Avis',cal:'Calendrier',study:'Planning',js:'Mes révisions',anki:'Flashcards',tasks:'Tâches et projets',ex:'Exercices et annales',res:'Mes cours',stats:'Suivi et statistiques',sleep:'Sommeil',routs:'Mes routines',stage:'Stages'};
function hideNav(){const side=document.querySelector('.side');if(!side)return;const H=(S.set&&S.set.hide)||[];
  side.querySelectorAll('.nav[data-v]').forEach(b=>{b.style.display=''});
  side.querySelectorAll('.nav[data-v]').forEach(b=>{if(!H.includes(b.dataset.v)||b.classList.contains('sub'))return;b.style.display='none';if(b.classList.contains('grp')){let n=b.nextElementSibling;while(n&&n.classList.contains('sub')){n.style.display='none';n=n.nextElementSibling}}})}
const _r=render;render=function(){const x=_r.apply(this,arguments);try{hideNav()}catch(e){}return x};
document.addEventListener('contextmenu',()=>setTimeout(addDel,0),true);
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.side .nav[data-v]'))setTimeout(addDel,520)},true);
let lastNav=null;document.addEventListener('pointerdown',e=>{lastNav=e.target.closest&&e.target.closest('.side .nav[data-v]')},true);
document.addEventListener('contextmenu',e=>{lastNav=e.target.closest&&e.target.closest('.side .nav[data-v]')},true);
function addDel(){const m=document.getElementById('ctxm');if(!m||!lastNav||m.querySelector('[data-navdel]'))return;const v=lastNav.dataset.v;if(['dash','set'].includes(v))return;
  const name=((lastNav.querySelector('span')||lastNav).textContent||'').trim();
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.className='bad';b.dataset.navdel='1';b.textContent='Supprimer';
  const hr=document.createElement('hr');m.append(hr,b);
  b.addEventListener('click',async e=>{e.stopPropagation();window.ctxClose&&ctxClose();
    if(window.spaceOf&&spaceOf(v)){ACT.spdel({dataset:{id:v}});return}
    if(!await confirmDlg('Supprimer « '+name+' » du menu ?','Tes données sont gardées. Tu pourras remettre cet onglet dans Paramètres, « Onglets retirés du menu », ou annuler juste après.','Supprimer'))return;
    mut(()=>{(S.set.hide=S.set.hide||[]).includes(v)||S.set.hide.push(v)},'Onglet retiré du menu');if(__getView()===v)__setView('dash');toast('« '+name+' » retiré du menu','undo')})}
const sv=VIEWS.set;VIEWS.set=function(){let h=sv.apply(this,arguments);const H=(S.set.hide||[]);if(!H.length)return h;
  const lab=v=>{const b=document.querySelector('.side .nav[data-v="'+v+'"] span');return (b&&b.textContent.trim())||BASE[v]||v};
  const card='<div class="card lk-card"><h2>Onglets retirés du menu</h2><div class="sm mut">Tes données sont toujours là. Remets un onglet quand tu veux.</div>'+H.map(v=>'<div class="row" style="margin-top:8px"><span class="grow">'+esc(lab(v))+'</span><button class="btn sm" data-a="navunhide" data-v="'+esc(v)+'">Remettre</button></div>').join('')+'</div>';
  const i=h.indexOf('<div class="card');return i>=0?h.slice(0,i)+card+h.slice(i):h+card};
ACT.navunhide=function(el){const v=el.dataset.v;mut(()=>{S.set.hide=(S.set.hide||[]).filter(x=>x!==v)},'Onglet remis');toast('Onglet remis dans le menu')};
})();

/* ---------- transitions : changement de page et d'onglet, fenêtres qui s'ouvrent et se ferment ---------- */
(function(){
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const E='cubic-bezier(.2,.8,.2,1)';
const tabOn=()=>{const m=document.querySelector('.main');if(!m)return'';const t=[...m.querySelectorAll('.tabs')].find(x=>x.offsetParent);const o=t&&t.querySelector('.on');return o?o.textContent.trim():''};
let busy=false,lastV=null;
const _r=render;render=function(){
  const v0=lastV===null?__getView():lastV,t0=tabOn(),mo=!!document.getElementById('modal'),sub0=(tab.anki||{}).sub;
  const out=_r.apply(this,arguments);
  try{
    /* fenêtre déjà ouverte : pas de nouvelle animation à chaque mise à jour */
    if(mo){const m=document.getElementById('modal'),b=document.getElementById('mbg');if(m)m.style.animation='none';if(b)b.style.animation='none'}
    if(!calm()&&!busy){const m=document.querySelector('.main');if(m&&m.animate){
      const v1=__getView(),t1=tabOn(),swiped=m.getAnimations().length>0||Date.now()-(window.__swT||0)<400;
      if(v1!==v0&&!swiped){m.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220,easing:E})}
      else if(v1===v0&&((t1&&t1!==t0)||(tab.anki||{}).sub!==sub0)&&!swiped){
        const bar=[...m.querySelectorAll('.tabs')].find(x=>x.offsetParent);const after=bar?[...bar.parentElement.children].slice([...bar.parentElement.children].indexOf(bar)+1):[...m.children];
        after.slice(0,8).forEach((el,i)=>el.animate&&el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,delay:i*20,easing:E,fill:'backwards'}))}}}
  }catch(e){}
  lastV=__getView();return out};
/* fermeture d'une fenêtre (modale) : elle glisse vers le bas en s'effaçant */
const _cm=closeModal;closeModal=window.closeModal=function(){const b=document.getElementById('mbg'),m=document.getElementById('modal');
  if(calm()||!b||!m||!m.animate||busy)return _cm.apply(this,arguments);busy=true;
  const a=m.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(16px) scale(.985)'}],{duration:170,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
  b.animate([{opacity:1},{opacity:0}],{duration:170,fill:'forwards'});const args=arguments,self=this;
  let done=false;const was=modal,fin=()=>{if(done)return;done=true;busy=false;if(modal===was)_cm.apply(self,args)};/* une autre fenêtre ouverte entre-temps reste ouverte */a.onfinish=fin;setTimeout(fin,260)};

})();

(function(){const a=ACT.addsubj;if(!a)return;ACT.addsubj=function(){const n=(S.subjects||[]).length;const r=a.apply(this,arguments);setTimeout(()=>{const L=S.subjects||[];if(L.length>n){const x=L[L.length-1];window.__pickSubjIcon&&__pickSubjIcon(x.k)}},80);return r}})();

/* ---------- astuce unique : appui long pour modifier ---------- */
(function(){const K='espace_tip_lp';const _r=render;render=function(){const x=_r.apply(this,arguments);try{if(localStorage.getItem(K)||document.getElementById('tour')||!(getProfile()||{}).tourDone)return x;const m=document.querySelector('.main');if(!m||!m.querySelector('[data-chid],[data-sjk]'))return x;localStorage.setItem(K,'1');setTimeout(()=>toast(matchMedia('(pointer:coarse)').matches?'Astuce : appuie longtemps sur une matière ou un chapitre pour le renommer ou le supprimer':'Astuce : clic droit ou « ⋯ » sur une matière ou un chapitre pour le renommer ou le supprimer'),600)}catch(e){}return x}})();

