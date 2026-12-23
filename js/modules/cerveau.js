/* ---------- Cerveau 3D en points (tableau de bord et page Études) ---------- */
(function(){
let host=null,park=null,inst=null,state=0,mode='',busy=false;
const NAME2V={'Études':'etu','Perso':'perso','Pro':'pro'};
const dark=()=>{const t=document.documentElement.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
zoneColors=function(){const h=__hues();return Object.assign({etu:h.etu,perso:h.perso,pro:h.pro},window.spaceColors?spaceColors():{})};
function regionsFor(m){
  if(m==='subj'){const l=SUBJ_ORDER.filter(k=>SUBJ[k]);return l.length>=2?l.map(k=>({name:SUBJ[k],color:colOf(k),k})):null}
  const zc=zoneColors();const l=[['Études',zc.etu,'etu'],['Perso',zc.perso,'perso'],['Pro',zc.pro,'pro']].filter(x=>zoneOn(x[2])).map(x=>({name:x[0],color:x[1]}));
  (S.set.spaces||[]).filter(s=>s.on!==false).forEach(s=>l.push({name:s.name,color:s.color,id:s.id}));return (l.length>3||(l.length>1&&(S.set.spaces||[]).some(s=>s.on!==false)))?l:null}
function baseCols(zc){if(mode==='subj'){const l=SUBJ_ORDER.filter(k=>SUBJ[k]);if(l.length>=2)return{hypophyse:colOf(l[0])};const c=l.length?colOf(l[0]):zc.etu;return{etudes:c,perso:c,pro:c,hypophyse:c,centre:c}}return{etudes:zc.etu,perso:zc.perso,pro:zc.pro,hypophyse:zc.etu,centre:zc.etu}}
function onZone(n){if(!n)return;
  if(mode==='subj'){const k=SUBJ_ORDER.find(k=>SUBJ[k]===n);if(k)ACT.brsub({dataset:{k}});return}
  let v=NAME2V[n];if(!v){const s=(S.set.spaces||[]).find(x=>x.name===n);if(s&&s.on!==false)v=s.id}
  if(!v||!zoneOn(v))return;view=v;modal=null;render();const m=document.querySelector('.main');if(m)m.scrollTop=0}
function load(){return new Promise((ok,ko)=>{if(window.BrainViz&&window.THREE)return ok();let n=0;const w=setInterval(()=>{if(window.BrainViz&&window.THREE){clearInterval(w);ok()}else if(++n>100){clearInterval(w);ko()}},50)})}
function chips(slot){const old=slot.parentNode.querySelector('.brainchips');if(old)old.remove();
  if(slot.dataset.mode!=='subj')return;const l=SUBJ_ORDER.filter(k=>SUBJ[k]);if(!l.length)return;
  const d=document.createElement('div');d.className='brainchips row';d.style.cssText='gap:8px;flex-wrap:wrap;margin-top:8px';
  d.innerHTML=l.map(k=>`<button class="btn sm" data-a="brsub" data-k="${esc(k)}"><span class="dot" style="background:${colOf?colOf(k):'#888'}"></span>${esc(SUBJ[k])}</button>`).join('');
  slot.after(d)}
ACT.brsub=function(el){exSub=el.dataset.k;exCh='';view='res';modal=null;render()};
window.__brainInst=()=>inst;
window.Brain={
  place(){
    const slot=document.getElementById('brainslot');
    if(!park){park=document.createElement('div');park.style.display='none';document.body.append(park)}
    if(!host){host=document.createElement('div');host.style.cssText='position:absolute;inset:0'}
    if(!slot){if(host.parentNode!==park)park.append(host);return}
    mode=slot.dataset.mode;slot.append(host);slot.setAttribute('role','img');slot.setAttribute('aria-label','Cerveau 3D : '+(mode==='zones'?'touche un espace (Études, Perso, Pro) pour l’ouvrir':'cerveau décoratif ; choisis une matière dans la liste'));
    chips(slot);
    if(inst){try{inst.setTheme(dark()?'dark':'light');const rg=regionsFor(mode);const zc=zoneColors();inst.setColors(baseCols(zc));inst.setRegions(rg);inst.setFocus(mode==='subj'&&!rg?'Études':null)}catch(e){}return}
    if(busy||state===3)return;busy=true;
    host.innerHTML='<div class="mut" style="display:grid;place-items:center;height:100%">Chargement du cerveau…</div>';
    load().then(()=>{host.innerHTML='';return BrainViz.mountBrain(host,{dataUrl:'lib/points.bin',theme:dark()?'dark':'light',fit:true,autoRotate:true,highlightOnClick:false,onZone,regions:regionsFor(mode),colors:baseCols(zoneColors())})})
     .then(b=>{inst=b;busy=false;state=2;try{b.setFocus(mode==='subj'&&!regionsFor(mode)?'Études':null)}catch(e){}})
     .catch(()=>{busy=false;state=3;host.innerHTML='<div class="mut" style="display:grid;place-items:center;height:100%">Le cerveau 3D n’a pas pu se charger. Utilise les boutons.</div>'})},
  refresh(){if(inst){try{inst.setTheme(dark()?'dark':'light');const zc=zoneColors();inst.setColors(baseCols(zc));if(mode)inst.setRegions(regionsFor(mode))}catch(e){}}}};
const _at2=applyTheme;applyTheme=function(){_at2.apply(this,arguments);try{Brain.refresh()}catch(e){}};
})();


(function(){const _n=window.navHTML;if(!_n)return;ICON.star='<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>';
  window.navHTML=function(){let h=_n();h=h.replace(/(data-v="avis"[^>]*>)<svg[\s\S]*?<\/svg>/,'$1'+ic('star'));h=h.replace(/(<button class="nav[^"]*" data-a="go" data-v="rout"[^>]*>)<svg[\s\S]*?<\/svg>/g,'$1'+ic('loop'));const m=h.match(/<button class="nav [^"]*" data-a="go" data-v="(ai|avis|set)"/);const btn='<button class="nav addsp" data-a="newspace" title="Ajouter un espace">'+ic('plus')+'<span>Ajouter un espace</span></button>';const nb=(v,l,ico)=>'<button class="nav '+(view===v?'on':'')+'" data-a="go" data-v="'+v+'" title="'+l+'">'+ic(ico||'dot')+'<span>'+l+'</span></button>';let ex='';
 if(!zoneOn('etu'))ex+=nb('tasks','Projets','list')+nb('goals',window.goalsLabel?goalsLabel():'Objectifs','flag')+nb('stats','Suivi et statistiques','chart');
 return m?h.replace(m[0],ex+btn+m[0]):h+ex+btn}})();

(function(){const oc=HTMLDialogElement.prototype.close,os=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.closeNow=function(v){this.__g=(this.__g||0)+1;this.__cl=0;this.classList.remove('closing');if(this.open)oc.call(this,v)};HTMLDialogElement.prototype.showModal=function(){this.__g=(this.__g||0)+1;this.__cl=0;this.classList.remove('closing');if(this.open)return;return os.call(this)};HTMLDialogElement.prototype.close=function(v){const d=this;if(!d.open||d.__cl)return;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return oc.call(d,v);d.__cl=1;const gen=d.__g=(d.__g||0)+1;d.classList.add('closing');setTimeout(()=>{if(d.__g!==gen)return;d.__cl=0;d.classList.remove('closing');oc.call(d,v)},190)};document.addEventListener('cancel',e=>{if(e.target&&e.target.tagName==='DIALOG'){e.preventDefault();e.target.close()}},true)})();

