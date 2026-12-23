/* ---------- Espaces personnalisés (Sport, Musique, Association…) ---------- */
(function(){
const MAX=5,PAL=['#e5484d','#e5a53d','#c2d63d','#3fcf8e','#2bb8c4','#4f9dff','#8e5bd8','#d6578f','#a1a1a8'];
const BASE=[['etu','Études'],['perso','Perso'],['pro','Pro']];
const spaces=()=>((S.set&&S.set.spaces)||[]);
window.spaceOf=k=>spaces().find(x=>x.id===k);

/* teintes de l'accent pour les espaces */
window.__hues=function(o2){o2=o2||{};
  const cs=getComputedStyle(document.documentElement);
  const dk=o2.dark!==undefined?o2.dark:(()=>{const t=document.documentElement.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches})();
  const parse=v=>{v=(v||'').trim();if(/^#[0-9a-f]{6}$/i.test(v))return v;const m=v.match(/rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/);return m?'#'+[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,'0')).join(''):null};
  const bg=o2.bg||parse(cs.getPropertyValue('--bg'))||(dk?'#0f0f0f':'#f7f7f5');
  const acc=o2.accent&&/^#[0-9a-f]{6}$/i.test(o2.accent)?o2.accent:(S.set&&/^#[0-9a-f]{6}$/i.test(S.set.accent||''))?S.set.accent:'#8e8e93';
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const toHsl=h=>{const[r,g,b]=rgb(h),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let H=0,Sx=0;if(mx!==mn){const d=mx-mn;Sx=l>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}return[H,Sx,l]};
  const fromHsl=(H,Sx,l)=>{H=((H%360)+360)%360;const c=(1-Math.abs(2*l-1))*Sx,x=c*(1-Math.abs((H/60)%2-1)),m=l-c/2;const[r,g,b]=H<60?[c,x,0]:H<120?[x,c,0]:H<180?[0,c,x]:H<240?[0,x,c]:H<300?[x,0,c]:[c,0,x];return'#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')};
  const L=window.__lum||lum,ct=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  let[h0,s0]=toHsl(acc);const neu=(()=>{const q=rgb(acc);return Math.max(...q)-Math.min(...q)<.1})();const s=neu?0:dk?Math.min(.68,Math.max(.42,s0*.85)):Math.min(.85,Math.max(.5,s0));
  const off=[0,34,-34,68,-68,102,-102,136],lt=neu?(dk?[.94,.66,.46,.8,.56,.88,.4,.72]:[.16,.4,.58,.28,.5,.2,.66,.34]):dk?[.66,.5,.76,.42,.6,.72,.46,.56]:[.44,.6,.33,.52,.66,.39,.56,.28];
  const ids=['etu','perso','pro'].concat(((S.set&&S.set.spaces)||[]).map(x=>x.id)),o={};
  ids.forEach((id,i)=>{let l=lt[i%8],c=fromHsl(h0+off[i%8],s,l),n=0;while(ct(c,bg)<3&&n++<30){l+=dk?.015:-.015;c=fromHsl(h0+off[i%8],s,Math.max(.12,Math.min(.9,l)))}o[id]=c});
  return o};
window.spaceColors=()=>{const o={},h=__hues();for(const s of spaces())o[s.id]=h[s.id]||s.color;return o};
window.syncSpaces=function(){
  if(typeof S==='undefined'||!S||!S.set)return;
  ZONES.length=3;NAVG.length=2;/* Études, Routines ; Perso et Pro sont des onglets de « Tâches » */
  const HU=__hues();for(const s of spaces())if(HU[s.id])s.color=HU[s.id];
  for(const s of spaces()){
    if(!S.set.cats.some(c=>c[0]===s.name))S.set.cats.push([s.name,s.color]);else{const c=S.set.cats.find(c=>c[0]===s.name);if(c[1]!==s.color)c[1]=s.color}
    VIEWS[s.id]=()=>vSpace(s.id);
    if(s.on===false)continue;
    ZONES.push([s.id,s.name]);
    const items=[[s.id,'Vue d’ensemble']];if((s.sections||[]).includes('rout'))items.push(['rout','Routines et habitudes']);if((s.sections||[]).includes('goals'))items.push(['goals','Objectifs']);
    NAVG.push([s.id,s.name,'leaf',items])}};
const _r=render;render=function(){try{syncSpaces()}catch(e){console.error(e)}return _r.apply(this,arguments)};
const esc2=esc;
const st=document.createElement('style');st.textContent=`.spw .sw8{display:flex;gap:8px;flex-wrap:wrap}.spw .sw8 label{cursor:pointer}.spw .sw8 input{position:absolute;opacity:0}.spw .sw8 i{display:block;width:30px;height:30px;border-radius:50%;border:2px solid transparent}.spw .sw8 input:checked+i{border-color:var(--fg);box-shadow:0 0 0 2px var(--bg)}.spw .sw8 input:focus-visible+i{outline:2px solid var(--fg)}.spw fieldset{border:0;padding:0;margin:14px 0 0}.spw legend{font-weight:600;margin-bottom:4px}.spw .chk{display:flex;gap:8px;align-items:center;padding:3px 0}`;
document.head.append(st);
const DAYS=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
function form(sp){const n=!sp,s=Object.assign({name:'',color:PAL[5],desc:'',sections:['tasks','res'],freq:'weekly',days:[1,3],time:'',tasks:'',goal:'',remind:false},sp||{});
  const sec=[['tasks','Tâches'],['res','Ressources (fichiers, liens)'],['rout','Routines et habitudes'],['goals','Objectifs'],['stats','Suivi : séances réalisées']];
  return `<div class="spw"><h2 style="margin-top:0">${n?'Nouvel espace':'Modifier l’espace'}</h2>
  <p class="mut" style="margin-top:0">Quelques questions pour créer un espace qui te ressemble. Rien n’est obligatoire sauf le nom.</p>
  <label class="f" style="display:flex;flex-direction:column;gap:4px">Nom de l’espace<input id="sp_name" maxlength="24" placeholder="Ex. Sport, Musique, Association" value="${esc(s.name)}"></label>
  <div class="sm mut" style="margin:8px 0">La couleur de l’espace suit ta couleur d’accent (Paramètres, Apparence).</div>
  <label class="f" style="display:flex;flex-direction:column;gap:4px;margin-top:14px">À quoi sert cet espace ?<textarea id="sp_desc" rows="2" placeholder="Ex. suivre mes entraînements et mes compétitions">${esc(s.desc)}</textarea></label>
  <fieldset><legend>Quelles rubriques veux-tu ?</legend>${sec.map(([k,l])=>`<label class="spchk"><input type="checkbox" name="sp_sec" value="${k}" ${(s.sections||[]).includes(k)?'checked':''}> ${l}</label>`).join('')}</fieldset>
  <fieldset><legend>À quelle fréquence ?</legend><select id="sp_freq" style="padding:9px">${[['daily','Tous les jours'],['weekly','Quelques fois par semaine'],['once','Une fois par semaine'],['rare','Occasionnellement']].map(([v,l])=>`<option value="${v}" ${s.freq===v?'selected':''}>${l}</option>`).join('')}</select>
  <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:8px">${DAYS.map((d,i)=>`<label class="spchk"><input type="checkbox" name="sp_day" value="${(i+1)%7}" ${(s.days||[]).includes((i+1)%7)?'checked':''}> ${d}</label>`).join('')}</div>
  <label class="f" style="display:flex;flex-direction:column;gap:4px;margin-top:8px">Heure habituelle<input id="sp_time" type="time" value="${esc(s.time||'')}" style="width:140px"></label>
  <label class="spchk" style="margin-top:6px"><input type="checkbox" id="sp_remind" ${s.remind?'checked':''}> Créer une routine avec ces jours et cette heure (visible dans le calendrier)</label></fieldset>
  ${n?`<label class="f" style="display:flex;flex-direction:column;gap:4px;margin-top:14px">Tâches types (une par ligne)<textarea id="sp_tasks" rows="3" placeholder="Ex.&#10;Préparer le sac&#10;Réserver le terrain"></textarea></label>
  <label class="f" style="display:flex;flex-direction:column;gap:4px;margin-top:14px">Objectif principal (facultatif)<input id="sp_goal" placeholder="Ex. courir 10 km en novembre"></label>`:''}
  <div class="row" style="margin-top:16px;gap:8px;flex-wrap:wrap"><button class="btn pri" data-a="spsave" data-id="${esc((sp||{}).id||'')}">${n?'Créer l’espace':'Enregistrer'}</button><button class="btn" onclick="this.closest('dialog').close()">Annuler</button>
  ${n?'':`<button class="btn" data-a="spon" data-id="${esc(sp.id)}">${sp.on===false?'Réactiver':'Désactiver'}</button><button class="btn bad" data-a="spdel" data-id="${esc(sp.id)}" style="margin-left:auto">Supprimer</button>`}</div></div>`}
const closeD=()=>document.querySelectorAll('dialog[open]').forEach(x=>{try{x.close()}catch(e){}});
ACT.newspace=function(){if(spaces().length>=MAX){toast('Limite atteinte : '+MAX+' espaces personnalisés au maximum');return}dlg(form())};
ACT.spedit=function(el){const sp=spaceOf(el.dataset.id);if(sp)dlg(form(sp))};
const q=s=>document.querySelector('dialog[open] '+s),qa=s=>[...document.querySelectorAll('dialog[open] '+s)];
ACT.spsave=function(el){const name=(q('#sp_name').value||'').trim();if(!name){toast('Donne un nom à l’espace');return}
  const id=el.dataset.id,taken=['Études','Perso','Pro','Professionnel','Projets',...S.set.cats.map(c=>c[0]).filter(c=>!spaces().some(s=>s.name===c))].some(x=>x.toLowerCase()===name.toLowerCase());
  const dup=spaces().some(s=>s.id!==id&&s.name.toLowerCase()===name.toLowerCase());
  if(dup||(!id&&taken)){toast('Ce nom est déjà utilisé');return}
  const col=(q('[name=sp_col]:checked')||{}).value||PAL[5],sections=qa('[name=sp_sec]:checked').map(i=>i.value),days=qa('[name=sp_day]:checked').map(i=>+i.value),time=q('#sp_time').value,freq=q('#sp_freq').value,remind=q('#sp_remind').checked,desc=q('#sp_desc').value.trim();
  const tasks=id?'':(q('#sp_tasks').value||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,20),goal=id?'':(q('#sp_goal').value||'').trim();
  closeD();
  mut(()=>{S.set.spaces=S.set.spaces||[];let s=S.set.spaces.find(x=>x.id===id);
    const oldName=s&&s.name;
    if(!s){s={id:'sp'+uid().slice(0,6),on:true};S.set.spaces.push(s)}
    Object.assign(s,{name,color:col,desc,sections,freq,days,time,remind});
    if(oldName&&oldName!==name){for(const x of S.tasks)if(x.cat===oldName)x.cat=name;for(const x of S.events)if(x.cat===oldName)x.cat=name;S.set.cats=S.set.cats.filter(c=>c[0]!==oldName)}
    if(!id){
      for(const t of tasks)S.tasks.push(newTask({t,cat:name}));
      if(goal){S.goals.push({id:'g'+uid(),name:goal,desc:'Objectif de l’espace '+name,docs:[],resources:'',admin:'',notes:'',prio:2})}
      if(remind&&sections.includes('rout')&&(time||days.length)){S.routines.push({id:uid(),log:{},name:name,time:time,freq:freq==='daily'?'daily':'weekly',start:TODAY(),days:freq==='daily'?[0,1,2,3,4,5,6]:days,steps:[]})}
      else if(remind&&(time||days.length)){S.routines.push({id:uid(),log:{},name:name,time:time,freq:freq==='daily'?'daily':'weekly',start:TODAY(),days:freq==='daily'?[0,1,2,3,4,5,6]:days,steps:[]})}
      S.set.zones=(S.set.zones||['Études','Perso','Pro']).concat([name]);
    }},id?'Espace modifié':'Espace créé : '+name);
  syncSpaces();render();if(!id)toast('Espace « '+name+' » créé')};
ACT.spon=function(el){closeD();mut(()=>{const s=spaceOf(el.dataset.id);if(s)s.on=s.on===false},'Espace activé ou désactivé');syncSpaces();if(spaceOf(el.dataset.id)&&spaceOf(el.dataset.id).on===false&&view===el.dataset.id)view='dash';render()};
ACT.spdel=function(el){const s=spaceOf(el.dataset.id);if(!s)return;
  const d=dlg(`<h2 style="margin-top:0">Supprimer « ${esc(s.name)} » ?</h2><p>L’espace disparaît du menu, du tableau de bord et du calendrier. Ses tâches et événements sont conservés, rangés dans la catégorie « Perso ». Tu peux annuler juste après avec « Annuler » (ou Annuler dans le menu).</p><div class="row" style="gap:8px"><button class="btn bad" id="spdelok">Supprimer l’espace</button><button class="btn" onclick="this.closest('dialog').close()">Garder</button></div>`);
  d.querySelector('#spdelok').onclick=()=>{closeD();mut(()=>{S.set.spaces=S.set.spaces.filter(x=>x.id!==s.id);for(const x of S.tasks)if(x.cat===s.name)x.cat='Perso';for(const x of S.events)if(x.cat===s.name)x.cat='Perso';S.set.cats=S.set.cats.filter(c=>c[0]!==s.name);S.set.zones=(S.set.zones||[]).filter(z=>z!==s.name)},'Espace supprimé : '+s.name);if(view===s.id)view='dash';syncSpaces();render();toast('Espace supprimé','undo')}};

const actCount=()=>BASE.filter(b=>zoneOn(b[0])).length+(S.set.spaces||[]).filter(s=>s.on!==false).length;
const lastOne=()=>{dlg('<h2 style="margin-top:0">Garde au moins un espace</h2><p>Crée d’abord un autre espace, puis retire celui-ci.</p><p><button class="btn pri" data-a="newspace">Créer un espace</button></p>')};
const CATOF={etu:'Études',perso:'Vie personnelle',pro:'Professionnel'};
const OWN={etu:['etu','study','js','anki'],perso:['perso'],pro:['pro','stage']};
ACT.zoneoff=function(el){const id=el.dataset.id,b=BASE.find(x=>x[0]===id);if(!b||!zoneOn(id))return;if(actCount()<=1){lastOne();return}
  const nt=S.tasks.filter(t=>t.cat===CATOF[id]).length,ne=S.events.filter(t=>t.cat===CATOF[id]).length;
  const d=dlg(`<h2 style="margin-top:0">Retirer « ${b[1]} » ?</h2><p>L’espace disparaît du menu, du tableau de bord, du cerveau et de la visite guidée. Tes données ne sont pas supprimées (${nt} tâche(s), ${ne} événement(s) restent dans le calendrier) : tu peux le réactiver ici quand tu veux. Les objectifs, projets et statistiques restent accessibles.</p><div class="row" style="gap:8px"><button class="btn bad" id="zoffok">Retirer</button></div>`);
  d.querySelector('#zoffok').onclick=()=>{closeD();mut(()=>{S.set.zones=(S.set.zones||['Études','Perso','Pro']).filter(z=>z!==b[1])},'Espace retiré : '+b[1]);if(OWN[id].includes(view))view='dash';render();toast('« '+b[1]+' » retiré. Tu peux annuler dans le menu Annuler.')}};
ACT.zoneon=function(el){const b=BASE.find(x=>x[0]===el.dataset.id);if(!b)return;mut(()=>{const z=new Set(S.set.zones||['Études','Perso','Pro']);z.add(b[1]);const cust=(S.set.spaces||[]).map(s=>s.name);S.set.zones=['Études','Perso','Pro'].filter(x=>z.has(x)).concat([...z].filter(x=>!['Études','Perso','Pro'].includes(x)))},'Espace réactivé : '+b[1]);render();toast('« '+b[1]+' » réactivé')};
{const so=ACT.spon,sd=ACT.spdel;ACT.spon=function(el){const s=spaceOf(el.dataset.id);if(s&&s.on!==false&&actCount()<=1){lastOne();return}so(el)};ACT.spdel=function(el){const s=spaceOf(el.dataset.id);if(s&&s.on!==false&&actCount()<=1){lastOne();return}sd(el)}}
/* carte dans Paramètres */
const sv0=VIEWS.set;VIEWS.set=function(){let h=sv0.apply(this,arguments);const l=spaces();
  const card=`<div class="card lk-card"><h2>Mes espaces</h2><div class="sm mut">Garde seulement les espaces qui te servent : Études, Perso et Pro peuvent être retirés puis réactivés avec leurs données. Au moins un espace reste actif. Tu peux ajouter tes propres espaces (Sport, Musique, Association…), jusqu’à ${MAX}.</div>${BASE.map(b=>{const on=zoneOn(b[0]);return`<div class="row" style="margin-top:8px;gap:8px;align-items:center"><span class="dot" style="background:${zoneColors()[b[0]]}"></span><b>${b[1]}</b>${on?'':'<span class="mut">retiré</span>'}<span class="grow"></span><button class="btn sm" data-a="${on?'zoneoff':'zoneon'}" data-id="${b[0]}">${on?'Retirer':'Réactiver'}</button></div>`}).join('')}${l.map(s=>`<div class="row" style="margin-top:8px;gap:8px;align-items:center"><span class="dot" style="background:${s.color}"></span><b>${esc(s.name)}</b>${s.on===false?'<span class="mut">désactivé</span>':''}<span class="grow"></span><button class="btn sm" data-a="spedit" data-id="${esc(s.id)}">Modifier</button></div>`).join('')}<div class="row" style="margin-top:10px"><button class="btn" data-a="newspace" ${l.length>=MAX?'disabled':''}>+ Ajouter un espace</button></div></div>`;
  return h.replace('<div class="card lk-card"><h2>Objectifs et concours</h2>',card+'<div class="card lk-card"><h2>Objectifs et concours</h2>')};
syncSpaces();
})();


