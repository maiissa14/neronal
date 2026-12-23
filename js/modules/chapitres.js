/* ---------- nouveau chapitre : toujours rattaché à une matière (existante ou créée sur place) ---------- */
(function(){
const subs=()=>((typeof S!=='undefined'&&S&&S.subjects)||[]).filter(x=>x&&x.k&&x.name);
const COLS=['#5e8bff','#e5484d','#30a46c','#f08a24','#8e4ec6','#d6409f','#12a594','#ffb224'];
function ncOpen(o){o=o||{};const L=subs(),none=!L.length,pre=o.sk&&L.some(x=>x.k===o.sk)?o.sk:(L[0]&&L[0].k)||'__new';
  const d=dlg('<h2 style="margin-top:0">Nouveau chapitre</h2><p class="mut" style="margin-top:0">Un chapitre appartient toujours à une matière : il apparaîtra ensuite dans Études, le planning, le calendrier et les flashcards.</p>'
   +'<label class="mut">Titre du chapitre</label><input id="nct" value="'+esc(o.t||'')+'" maxlength="80" style="width:100%;padding:10px;margin:4px 0 12px" autocomplete="off">'
   +'<label class="mut">Matière</label><select id="ncs" style="width:100%;padding:10px;margin:4px 0 12px">'+L.map(x=>'<option value="'+esc(x.k)+'"'+(x.k===pre?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'<option value="__new"'+(pre==='__new'?' selected':'')+'>＋ Créer une nouvelle matière…</option></select>'
   +'<div id="ncnew" style="display:'+(pre==='__new'?'block':'none')+'">'+(none?'<p class="mut">Tu n’as pas encore de matière : crée la première ici.</p>':'')+'<label class="mut">Nom de la nouvelle matière</label><input id="ncn" maxlength="40" style="width:100%;padding:10px;margin:4px 0 8px" autocomplete="off"><label class="mut">Couleur</label> <input id="ncc" type="color" value="'+COLS[L.length%COLS.length]+'" style="vertical-align:middle;margin:4px 0 12px"></div>'
   +(o.date!==undefined?'<label class="mut">Date prévue (facultatif)</label><input id="ncd" type="date" value="'+esc(o.date||'')+'" style="width:100%;padding:10px;margin:4px 0 12px">':'')
   +'<div class="row" style="margin-top:8px"><button class="btn pri" data-a="ncok">Créer le chapitre</button></div>');
  window.__nc=o;
  setTimeout(()=>{const s=d.querySelector('#ncs');s&&s.addEventListener('change',()=>{d.querySelector('#ncnew').style.display=s.value==='__new'?'block':'none'});const t=d.querySelector('#nct');t&&t.focus()},60)}
ACT.ncok=function(){const q=id=>document.getElementById(id),t=(q('nct').value||'').trim();let sk=q('ncs').value;const o=window.__nc||{};
  if(!t){toast('Donne un titre au chapitre');return}
  let nn='',col='';if(sk==='__new'){nn=(q('ncn').value||'').trim();col=q('ncc').value||COLS[0];if(!nn){toast('Donne un nom à la nouvelle matière');return}
    if(Object.values(SUBJ).some(v=>v.toLowerCase()===nn.toLowerCase())){toast('Cette matière existe déjà : choisis-la dans la liste');return}}
  const dt=q('ncd')?q('ncd').value:(o.date||'');const id='C'+uid();let sname='';
  document.querySelectorAll('dialog[open]').forEach(x=>x.close());
  mut(()=>{if(sk==='__new'){sk='m'+uid();(S.subjects=S.subjects||[]).push({k:sk,name:nn,col});S.set.colors[sk]=col;syncSubjects()}
    sname=SUBJ[sk]||'';const c={id,s:SK2G[sk]||sk,n:0,t,o:'',th:'',res:[],custom:1,ord:9999+S.custom.length};S.custom.push(c);CHS[id]=c;cst(id).s=sk;if(dt)cst(id).d=dt},'Nouveau chapitre');
  ankiCh=id;try{toast('Chapitre créé dans « '+(SUBJ[sk]||sname)+' »')}catch(e){}if(o.after)try{o.after(id)}catch(e){}};
window.__ncOpen=ncOpen;
ACT.newch=function(){ncOpen({})};
if(window.__imp)window.__imp.newch=function(){ncOpen({after:id=>{ankiCh=id;try{render()}catch(e){}}})};
const _ae=window.addEco;window.addEco=function(b,d){const sl=b&&b.previousElementSibling,sk=sl&&sl.value,t=sl&&sl.previousElementSibling&&sl.previousElementSibling.value.trim();ncOpen({t:t||'',sk,date:d||''})};
})();

/* la semaine suit la hauteur de la fenêtre */
(function(){let t,pw=innerWidth;window.__stableH=innerHeight;addEventListener('resize',()=>{if(innerWidth===pw&&Math.abs(innerHeight-window.__stableH)<170)return;pw=innerWidth;window.__stableH=innerHeight;clearTimeout(t);t=setTimeout(()=>{try{const c=(tab||{}).cal;if(__getView()==='cal'&&c&&c.mode==='week'){const hp=Math.max(26,Math.min(48,Math.floor((window.__stableH-340)/16)));if(hp!==window.__calHP)render()}}catch(e){}},200)})})();

/* ---------- chapitres : appui long, clic droit ou ⋯ → ouvrir, renommer, changer de matière, déplacer, supprimer ---------- */
(function(){
const ok=id=>id&&typeof CHS!=='undefined'&&CHS[id];
function tag(){const m=document.querySelector('.main');if(!m)return;
  m.querySelectorAll('[data-chid]').forEach(e=>e.removeAttribute('data-chid'));
  const put=(row,id)=>{if(row&&ok(id)&&!row.hasAttribute('data-ctxrow')&&!row.closest('dialog,#modal'))row.setAttribute('data-chid',id)};
  m.querySelectorAll('[data-a=fiche][data-id],[data-a=togc][data-id]').forEach(b=>put(b.closest('.li')||b,b.dataset.id));
  m.querySelectorAll('button.card[onclick^="exOpen(\'"]').forEach(b=>{const x=(b.getAttribute('onclick').match(/exOpen\('([^']+)'/)||[])[1];if(x&&!/^D:/.test(x))put(b,x)});
  /* petit « ⋯ » discret : montre qu'il y a des actions (appui long ou clic) */
  m.querySelectorAll('[data-chid]').forEach(r=>{if(r.querySelector(':scope>.chdots')||r.closest('[data-chid]')!==r||r.matches('.chip'))return;const d=document.createElement('span');d.className='chdots';d.setAttribute('role','button');d.setAttribute('tabindex','0');d.setAttribute('aria-label','Actions sur le chapitre');d.textContent='⋯';r.append(d)});
  m.querySelectorAll('[data-drag]').forEach(h=>put(h.parentElement,h.dataset.drag));
  m.querySelectorAll('button.stk[onclick^="fcOpen("]').forEach(b=>{const x=(b.getAttribute('onclick').match(/fcOpen\('([^']+)'/)||[])[1];put(b.closest('.stack')||b,x)})}
function subjDlg(id){const L=(S.subjects||[]).filter(x=>x&&x.k);const cur=chSubjKey(id);
  const d=dlg('<h2 style="margin-top:0">Changer de matière</h2><p class="mut">'+esc(chTitle(id))+'</p><select id="chsj" style="width:100%;padding:10px">'+L.map(x=>'<option value="'+esc(x.k)+'"'+(x.k===cur?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><div class="row" style="margin-top:12px"><button class="btn pri" id="chsjok">Enregistrer</button></div>');
  d.querySelector('#chsjok').onclick=()=>{const sk=d.querySelector('#chsj').value;d.close();if(!sk||sk===cur)return;
    mut(()=>{cst(id).s=sk;if(CHS[id].custom)CHS[id].s=SK2G[sk]||sk},'Chapitre déplacé vers '+(SUBJ[sk]||''));toast('Chapitre rangé dans « '+(SUBJ[sk]||'')+' »','undo')}}
function renDlg(id){const d=dlg('<h2 style="margin-top:0">Renommer le chapitre</h2><input id="chrn" value="'+esc(chTitle(id))+'" maxlength="80" style="width:100%;padding:10px" aria-label="Nouveau titre"><div class="row" style="margin-top:12px"><button class="btn pri" id="chrnok">Enregistrer</button></div>');
  const i=d.querySelector('#chrn');setTimeout(()=>{i.focus();i.select()},50);
  const go=()=>{const n=(i.value||'').trim().slice(0,80);d.close();if(!n||n===chTitle(id))return;mut(()=>{cst(id).t=n;if(CHS[id].custom)CHS[id].t=n},'Chapitre renommé')};
  d.querySelector('#chrnok').onclick=go;i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})}
async function del(id){const t=chTitle(id);if(!await confirmDlg('Supprimer le chapitre « '+t+' » ?','Ses cartes et fichiers ne seront plus visibles. Tu pourras annuler juste après avec Annuler.'))return;
  mut(()=>{if(CHS[id].custom)forgetChapters([id]);else cst(id).rm=1},'Chapitre supprimé');toast('Chapitre supprimé','undo')}
function items(id){const done=isDone(id);return [
  {t:'Ouvrir la fiche',fn:()=>openFiche(id)},
  {t:'Renommer',fn:()=>renDlg(id)},
  {t:'Changer de matière',fn:()=>subjDlg(id)},
  {t:'Déplacer à une autre date',fn:()=>openModal('move',{id})},
  {t:done?'Marquer à refaire':'Marquer comme terminé',fn:()=>{mut(()=>toggleStage(id,'c'),(done?'Décoché ':'Terminé ')+chCode(id))}},
  {t:'Créer des flashcards',fn:()=>ankiGo(id)},'-',
  {t:'Supprimer le chapitre',bad:1,fn:()=>del(id)}]}
window.__chItems=items;
const at=t=>t&&t.closest&&!t.closest('input,textarea,select,dialog,#modal,[data-drag]:not([data-chid])')?t.closest('[data-chid]'):null;
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('.chdots,.sjdots');if(!d)return;e.preventDefault();e.stopPropagation();const r=d.getBoundingClientRect();
  const c=d.closest('[data-chid]'),sj=d.closest('[data-sjk]');if(d.classList.contains('sjdots')&&sj)ctxOpen(r.left,r.bottom,window.__subjItems(sj.dataset.sjk),SUBJ[sj.dataset.sjk]||'');else if(c)ctxOpen(r.left,r.bottom,items(c.dataset.chid),chTitle(c.dataset.chid))},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.chdots,.sjdots')){e.preventDefault();e.target.click()}},true);
document.addEventListener('contextmenu',e=>{const r=at(e.target);if(!r)return;e.preventDefault();e.stopPropagation();ctxOpen(e.clientX,e.clientY,items(r.dataset.chid),chTitle(r.dataset.chid))},true);
let lp=null,eat=0;
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.button>0)return;const r=at(e.target);if(!r)return;const x=e.clientX,y=e.clientY;
  lp={x,y,t:setTimeout(()=>{lp=null;if(r.matches('[data-drag]'))try{window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId}))}catch(_){}r.classList.add('chpress');setTimeout(()=>r.classList.remove('chpress'),250);eat=Date.now()+700;ctxOpen(x,y,items(r.dataset.chid),chTitle(r.dataset.chid))},450)}},true);
document.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){clearTimeout(lp.t);lp=null}},true);
['pointerup','pointercancel','scroll'].forEach(n=>document.addEventListener(n,()=>{if(lp){clearTimeout(lp.t);lp=null}},true));
document.addEventListener('click',e=>{if(Date.now()<eat){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('keydown',e=>{if(!(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')))return;const r=at(document.activeElement);if(!r)return;e.preventDefault();e.stopPropagation();const b=r.getBoundingClientRect();ctxOpen(b.left+8,b.bottom,items(r.dataset.chid),chTitle(r.dataset.chid))},true);
const st=document.createElement('style');st.textContent='.chdots,.sjdots{display:inline-grid;place-items:center;min-width:32px;height:32px;margin-left:auto;border-radius:16px;color:var(--fg3);font-size:18px;line-height:1;cursor:pointer;flex:none}.chdots:hover,.sjdots:hover{background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}button.card[data-chid],.pj[data-sjk],.stack[data-chid]{position:relative}button.card>.chdots,.pj>.sjdots,.stack>.chdots{position:absolute;top:8px;right:8px}[data-chid]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}[data-chid] input,[data-chid] textarea{-webkit-user-select:text;user-select:text}[data-chid]{transition:transform .2s cubic-bezier(.2,.8,.2,1)}[data-chid].chpress{transform:scale(.97)}@media(prefers-reduced-motion:reduce){[data-chid]{transition:none}}';document.head.append(st);
const _r=render;render=function(){const x=_r.apply(this,arguments);try{tag()}catch(e){}return x};
try{tag()}catch(e){}
})();

