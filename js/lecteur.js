/* Lecteur de cours : les PDF s'ouvrent comme un livre (dossier lecteur/, d'après Folio de proclus381). */
(function(){
'use strict';
let box=null,back=null,timer=0;
const gl=()=>{try{const c=document.createElement('canvas').getContext('webgl2');if(!c)return false;const x=c.getExtension('WEBGL_lose_context');x&&x.loseContext();return true}catch(e){return false}};
let can=null;
function close(){if(!box)return;clearTimeout(timer);box.remove();box=null;document.documentElement.style.overflow='';if(back&&back.isConnected)back.focus()}
/* vue simple, page sous page : appareil trop ancien ou lecteur en panne */
async function simple(doc){const d=dlg('<div class="v">Ouverture…</div>'),v=d.querySelector('.v');
  try{const r=await AppFiles.get(doc);if(!r)throw new Error('fichier introuvable');const f=await (await needPdf()).getDocument({data:await r.blob.arrayBuffer(),isEvalSupported:false}).promise;v.innerHTML='';
    for(let n=1;n<=Math.min(f.numPages,60)&&d.isConnected;n++){const p=await f.getPage(n),w=p.getViewport({scale:1.5}),c=document.createElement('canvas');c.width=w.width;c.height=w.height;c.style.width='100%';v.append(c);await p.render({canvasContext:c.getContext('2d'),viewport:w}).promise}}
  catch(e){v.textContent='Ouverture impossible : '+e.message}}
/* fond du thème en cours, en hexadécimal */
const fond=()=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.fillStyle='#000';c.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#000';c.fillRect(0,0,1,1);return[...c.getImageData(0,0,1,1).data].slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join('')};
window.LECTEUR={
  ok(){return can??=gl()},
  open(doc,name){close();back=document.activeElement;const bg=fond();
    box=document.createElement('dialog');box.id='lecteur';box.setAttribute('aria-label','Lecteur : '+name);
    box.style.cssText='position:fixed;inset:0;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;overflow:hidden!important;transform:none!important;background:#'+bg;
    const f=document.createElement('iframe');f.title='Lecteur de cours';f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0';f.allow='fullscreen; clipboard-write';
    f.src='lecteur/index.html?doc='+encodeURIComponent(doc)+'&name='+encodeURIComponent(name)+'&fond='+bg;
    const w=document.createElement('div');w.className='lw';w.setAttribute('role','status');w.style.cssText='position:absolute;inset:0;display:grid;place-content:center;gap:14px;justify-items:center;background:#'+bg+';color:var(--fg);font-size:17px';
    w.innerHTML='<span>Ouverture du livre…</span><button class="btn">Annuler</button>';w.querySelector('button').onclick=close;
    const add=document.createElement('button');add.className='btn sm';add.textContent='+ Carte';add.title='Créer une flashcard depuis ce cours';add.style.cssText='position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:2';
    add.onclick=()=>{const cid=Object.keys(S.files||{}).find(k=>(S.files[k]||[]).some(x=>String(x.u).endsWith('/_blob/'+doc)));cardNew(cid&&CHS[cid]?cid:'',name)};
    box.append(f,add,w);document.body.append(box);box.showModal();box.addEventListener('cancel',e=>{e.preventDefault();box.querySelector('.lw')?close():f.contentWindow.postMessage('fermer',location.origin)});document.documentElement.style.overflow='hidden';box.dataset.doc=doc;
    timer=setTimeout(()=>{if(box&&box.querySelector('.lw')){close();toast('Le livre met trop de temps à s’ouvrir : affichage simple');simple(doc)}},45000)},
  close};
addEventListener('message',e=>{const m=e.data;if(!box||e.origin!==location.origin||e.source!==box.querySelector('iframe').contentWindow||!m||!m.lecteur||m.doc!==box.dataset.doc)return;
  if(m.lecteur==='ouvert'){clearTimeout(timer);const w=box.querySelector('.lw');w&&w.remove();box.querySelector('iframe').focus()}
  /* marques modifiées : l'état bouge, donc la sauvegarde Drive part */
  if(m.lecteur==='marques'||(m.lecteur==='ferme'&&m.changed)){S.marksAt=Date.now();persist()}
  if(m.lecteur==='ferme')close();
  if(m.lecteur==='erreur'){const d=box.dataset.doc;close();simple(d)}});
})();
