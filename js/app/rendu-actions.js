'use strict';
/* ===== Render ===== */
function vJ(){const t=TODAY(),g={};for(const x of allJ())(g[mondayOf(x.due)]??=[]).push(x);
 const w=Object.keys(g).sort().map(m=>{const l=g[m],open=accOpen.has('w'+m)||m===mondayOf(t);return `<details class="acc card" data-acc="w${m}" ${open?'open':''}><summary>Semaine du ${fmt(m)} · ${l.filter(x=>x.done).length}/${l.length}</summary>${l.map(jRow).join('')}</details>`}).join('');
 return `<h1>Mes révisions</h1><p class="mut">Révision espacée : chaque cours coché revient selon ta méthode (${esc((S.set.methods.find(m=>m.id===S.set.method)||S.set.methods[0]).name)}). 📘 cours · ✏️ exercices</p>${w||'<p>Coche un cours ou un exercice : ses révisions (J+1, J+3, J+7…) apparaîtront ici.</p>'}`}
function exJ(){return once('exj',exJ0).map(x=>({...x}))}
function exJ0(){const g={},out=[];
 for(const id of allIds())for(const r of resList(id)){const v=S.res[r.rid];if(v&&v.d&&exDone(r))(g[v.d+'|'+id+'|'+r.g]??=[]).push(r.l)}
 for(const k in g){const[d0,id,man]=k.split('|');let base=d0,prev=0;
  for(const j of [1,3,5,7,10,14,30,60,90]){const key='x|'+k+'|'+j,done=S.revdone[key]||'',due=addD(base,j-prev);out.push({id,d:j,key,due,done,txt:'Exercices '+chCode(id)+' '+chTitle(id)+', '+man+' : '+g[k].join(', ')});base=done||due;prev=j}}
 return out}
const EXS=[];
const exAll=s=>once('ex'+s,()=>exAll0(s)).slice();
const exAll0=s=>allIds().filter(id=>{const c=CHS[id];return s==='physique'||s==='chimie'?c.s==='pc'&&(c.th==='Chimie')===(s==='chimie'):c.s===s}).flatMap(id=>resList(id).map(r=>({...r,id}))).concat((S.xfree||[]).filter(x=>x.s===s).map(x=>({rid:x.rid,g:'Exercices',t:'exos',l:x.l,id:'',x:1})));
const exT=r=>r.id?chTitle(r.id):'Hors chapitre';
const exDone=r=>['done','corrected'].includes(rS(r.rid));
function exoCard(){const t=TODAY(),days=Math.max(1,Math.round((new Date(S.set.endDate||addD(TODAY(),150))-new Date(t))/864e5)+1);
 return `<div class="card" style="grid-column:1/-1"><div style="display:flex;align-items:center;gap:10px"><h2 style="flex:1;margin:0">Exercices du jour</h2><button class="btn pri" onclick="exoAdd()" aria-label="Ajouter une matière et des exercices">+</button></div>${EXS.map(s=>{const a=exAll(s);if(!a.length)return'';const mine=a.filter(r=>exDone(r)&&S.res[r.rid].d===t),n=((S.subjects||[]).find(x=>x.k===s)||{}).exoN||Math.ceil((a.filter(r=>!exDone(r)).length+mine.length)/days);
  return `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #8884"><span style="width:10px;height:10px;border-radius:50%;background:var(--c-${s})"></span><span style="flex:1">${SUBJ[s]} : ${mine.length} fait(s) sur ${n}${mine.map(r=>`<small style="display:block;opacity:.7">${esc(exT(r))}, ${esc(r.g)} ${esc(r.l)}</small>`).join('')}</span><button class="btn pri" onclick="plusX('${s}')" aria-label="Ajouter un exercice fait">+</button></div>`}).join('')}</div>`}
function ecoRow(){const mine=(S.ecoLog||[]).filter(x=>x.d===TODAY());return `<div style="display:flex;gap:10px;align-items:center;padding:8px 0"><span style="width:10px;height:10px;border-radius:50%;background:var(--c-eco,#ff9f0a)"></span><span style="flex:1">Économie : ${mine.length} fait(s)${mine.map(x=>`<small style="display:block;opacity:.7">${esc(x.t)}</small>`).join('')}</span><button class="btn pri" onclick="plusEco()" aria-label="Ajouter un exercice d’économie">+</button></div>`}
function plusEco(){const d=document.createElement('dialog');d.style.cssText='width:min(480px,94vw);border:1px solid #8886;border-radius:18px;background:Canvas;color:CanvasText;padding:16px';
 d.innerHTML='<h2>Exercice d’économie fait</h2><form method="dialog"><input style="width:100%;padding:10px" placeholder="TD, annale, dissertation…"><p><button class="btn pri" value="ok">Ajouter</button> <button class="btn" value="no">Fermer</button></p></form>';
 d.onclose=()=>{const t=d.querySelector('input').value.trim();if(d.returnValue==='ok'&&t)mut(()=>{(S.ecoLog??=[]).push({d:TODAY(),t})},'Exercice noté');d.remove()};document.body.append(d);d.showModal()}
function exoAdd(){const subs=(S.subjects||[]).filter(x=>x.exo!==false);if(!subs.length){toast('Ajoute d’abord une matière');return}
 let N=2;const days=new Set(),WDS=[[1,'L'],[2,'M'],[3,'M'],[4,'J'],[5,'V'],[6,'S'],[0,'D']],cs='min-width:42px;min-height:40px;padding:0 10px;border-radius:999px;border:1px solid #8886;background:transparent;color:inherit;cursor:pointer;margin:0 6px 6px 0',on='background:var(--ac,#5e8bff);color:var(--onac,#fff);border-color:transparent';
 const d=dlg(`<h2>Ajouter des exercices</h2><label>Matière<select id="xa-s" style="width:100%;padding:9px">${subs.map(x=>`<option value="${esc(x.k)}">${esc(x.name)}</option>`).join('')}</select></label><p style="margin-bottom:4px">Nombre d’exercices</p><div id="xa-n">${[1,2,3,4,5,6,8,10].map(n=>`<button type="button" data-n="${n}" style="${cs}">${n}</button>`).join('')}</div><p style="margin-bottom:4px">Récurrence (facultatif) : chaque semaine ces jours-là</p><div id="xa-d">${WDS.map(([n,l])=>`<button type="button" data-d="${n}" style="${cs}">${l}</button>`).join('')}</div><p><button class="btn pri" id="xa-ok">Ajouter</button></p>`);
 const paint=()=>{d.querySelectorAll('#xa-n button').forEach(b=>b.style.cssText=cs+(+b.dataset.n===N?';'+on:''));d.querySelectorAll('#xa-d button').forEach(b=>b.style.cssText=cs+(days.has(+b.dataset.d)?';'+on:''))};paint();
 d.querySelector('#xa-n').onclick=e=>{const b=e.target.closest('button');if(b){N=+b.dataset.n;paint()}};
 d.querySelector('#xa-d').onclick=e=>{const b=e.target.closest('button');if(b){const v=+b.dataset.d;days.has(v)?days.delete(v):days.add(v);paint()}};
 d.querySelector('#xa-ok').onclick=()=>{const k=d.querySelector('#xa-s').value,n=N;
  mut(()=>{const a=(S.xfree??=[]);let m=a.filter(x=>x.s===k).length;for(let i=0;i<n;i++){m++;a.push({rid:'F|'+k+'|'+uid(),s:k,l:'Exercice '+m})}
   const x=(S.subjects||[]).find(q=>q.k===k);if(x){x.exoN=n;if(days.size){x.exoDays=[...days];x.exo=true}}if(days.size&&window.rhythmApply)rhythmApply()},'Exercices ajoutés');d.close()}}
function plusX(s){const d=document.createElement('dialog');d.style.cssText='width:min(520px,94vw);max-height:85vh;border:1px solid #8886;border-radius:18px;background:Canvas;color:CanvasText;padding:16px';
 const ids=[...new Set(exAll(s).filter(r=>!exDone(r)).map(r=>r.id))];
 d.innerHTML=`<h2>Exercices faits : ${SUBJ[s]}</h2><select style="width:100%;padding:10px"><option value="">Choisis un chapitre</option>${ids.map(id=>id?`<option value="${esc(id)}">${esc(chCode(id)+' '+chTitle(id))}</option>`:'<option value="~">Hors chapitre</option>').join('')}</select><div></div><p><button class="btn pri">Terminé</button></p>`;
 const sel=d.querySelector('select'),box=d.querySelector('div');
 sel.onchange=()=>{box.innerHTML=sel.value?(sel.value==='~'?exAll(s).filter(r=>!r.id):resList(sel.value)).map(r=>`<label style="display:flex;gap:10px;padding:8px 0"><input type="checkbox" value="${esc(r.rid)}" ${exDone(r)?'checked':''}>${esc(r.g)} : ${esc(r.l)}</label>`).join(''):''};
 box.onchange=e=>{const k=e.target.value;mut(()=>{const v=S.res[k]=S.res[k]||{};v.s=e.target.checked?'done':'';v.d=e.target.checked?TODAY():''},'Exercice noté')};
 d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
let wkOff=0,wkSub='',wkQ='',wkTop=0;
function wkGo(n){wkOff=n?wkOff+n:0;render()}
function wkChip(id){return `<div style="display:flex;gap:8px;align-items:center;padding:6px;margin:4px 0;border-radius:10px;background:var(--bg3);border-left:4px solid var(--c-${CHS[id].s==='pc'?(CHS[id].th==='Chimie'?'chimie':'physique'):CHS[id].s})"><span data-drag="${esc(id)}" style="touch-action:none;cursor:grab;padding:6px 8px;font-size:18px;user-select:none;-webkit-user-select:none" aria-label="Déplacer">⠿</span><span style="flex:1;min-width:0;font-size:13px">${esc(chCode(id)+' '+chTitle(id))}</span></div>`}
document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-drag]');if(!h)return;e.preventDefault();const id=h.dataset.drag,g=h.parentElement.cloneNode(true);
 g.style.cssText+=';position:fixed;z-index:99;width:220px;pointer-events:none;opacity:.9';document.body.append(g);
 const move=ev=>{g.style.left=ev.clientX-20+'px';g.style.top=ev.clientY-20+'px';if(ev.clientY<80)document.querySelector('.main')?.scrollBy(0,-14);if(ev.clientY>innerHeight-80)document.querySelector('.main')?.scrollBy(0,14)};
 const end=ev=>{g.remove();removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(ev.type!=='pointerup')return;const z=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-day]');if(z)dropItem(id,z.dataset.day)};
 addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end);move(e)});
const NAVG=[['etu','Études','book',[['etu','Vue d’ensemble'],['study','Planning'],['js','Mes révisions'],['anki','Flashcards'],['res','Mes cours'],['ex','Exercices et annales'],['tasks','Tâches et projets'],['stats','Suivi et statistiques']]],
 ['perso','Perso','leaf',[['perso','Vue d’ensemble']]],
 ['rout','Routines et habitudes','loop',[['rout','Vue d’ensemble'],['sleep','Sommeil'],['routs','Mes routines']]],
 ['pro','Pro','bag',[['pro','Vue d’ensemble'],['stage','Stages']]]];
const navOpen=new Set();
function navHTML(){const b=(v,l,i,c)=>`<button class="nav ${c||''} ${view===v?'on':''}" data-a="go" data-v="${v}" title="${l}">${ic(i)}<span>${l}</span></button>`;
 const g0=NAVG.find(g=>g[3].some(x=>x[0]===view));if(g0&&!navOpen.has('x'+g0[0]))navOpen.add(g0[0]);
 return b('dash','Tableau de bord','home')+`<button class="nav nsearch" data-a="search" title="Rechercher (touche /)">${ic('loupe')}<span>Rechercher</span></button>`+b('cal','Calendrier','cal')+((S.set.hide||[]).includes('goals')?'':b('goals',(window.goalsLabel?goalsLabel():'Objectifs'),'flag'))+NAVG.filter(g=>window.zoneOn(g[0])).map(([id,n,i,L0])=>{const L=L0.filter(x=>!(S.set.hide||[]).includes(x[0]));const o=navOpen.has(id);return `<button class="nav grp ${o?'open':''}" data-a="navg" data-v="${id}" aria-expanded="${o}" title="${n}">${ic(i)}<span>${n}</span><em class="car">›</em></button>${o?L.map(x=>b(x[0],x[1],x[0]===id?i:'dot','sub')).join(''):''}`}).join('')+(aiVisible()?b('ai','Assistant','cloud'):'')+(window.avisEnabled&&avisEnabled()?b('avis','Avis','dot'):'')+b('set','Paramètres','gear')}
const VIEWS={etu:vEtu,perso:()=>vSpace('perso'),pro:()=>vSpace('pro'),res:vRes,conv:vConv,anki:vAnki,stage:vStage,js:vJ,dash:vDash,cal:vCal,study:vStudy,ex:vEx,goals:vGoals,tasks:vTasks,rout:vRout,stats:vStats,ai:vAi,set:vSet};
let MIRROR=null;
function applyTheme(){const r=document.documentElement;if(S.set.theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',S.set.theme);
  for(const[k,v]of Object.entries(S.set.colors))r.style.setProperty('--c-'+k,v);
  if(!S.set.acv2){if(!S.set.accent||S.set.accent.toLowerCase()==='#d9822b')S.set.accent='#8e8e93';S.set.acv2=1}
  const ac=/^#[0-9a-f]{6}$/i.test(S.set.accent||'')?S.set.accent:'#8e8e93';r.style.setProperty('--ac',ac);
  const[R,G,B]=[1,3,5].map(i=>parseInt(ac.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));
  r.style.setProperty('--onac',(.2126*R+.7152*G+.0722*B)>.18?'#000':'#fff')}
function render(){
  const root=$('#root');if(!root||!S)return;syncSubjects();if(view==='conv'){view='anki';accOpen.add('conv')}
  const mn=$('.main');const sc=mn?mn.scrollTop:0;
  const mods=MODS.slice();
  const html=`<div class="app"><nav class="side"><div class="brandrow"><div class="brand"><b>Neronal</b><small>Mon espace</small></div><button type="button" class="acct" data-a="acct" aria-label="Mon compte" title="Mon compte"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6"/></svg></button></div>${navHTML()}<div class="sp"></div><div class="tiny" id="stat" style="padding:4px 8px">${esc(dbStatus)}</div><button class="nav" data-a="undo" title="Annuler">${ic('undo')}<span>Annuler</span></button></nav>
  <main class="main">${MIRROR&&view==='dash'?`<div class="banner">Une copie en ligne du ${new Date(MIRROR.ts).toLocaleString('fr-FR')} existe. <button class="btn sm" data-a="mirrorrestore">La restaurer</button> <button class="btn sm" data-a="mirrorno">Ignorer</button></div>`:''}${(()=>{if(!VIEWS[view]){window.__badView=view;view='dash';try{toast('Page inconnue, retour au tableau de bord')}catch(e){}}RC=new Map();try{return VIEWS[view]()}finally{RC=null}})()}</main></div>
  ${aiVisible()?`<button class="fab" data-a="openai" aria-label="Assistant">${ic('cloud')}</button>`:''}${modal?modalHTML():''}`;
  root.innerHTML=html;
  const m2=$('.main');if(m2)m2.scrollTop=sc;
  if(modal&&modal.t==='ai'){const c=$('#chat');if(c)c.scrollTop=c.scrollHeight}
  window.Brain&&Brain.place();
}
function openModal(t,x){modal=Object.assign({t},x||{});render();const m=$('#modal');if(m)m.scrollTop=0}
function closeModal(){modal=null;render()}
const mv=(n)=>{const e=$('#modal [name="'+n+'"]');return e?(e.type==='checkbox'?e.checked:e.classList.contains('ttin')&&window.normTime?normTime(e.value)||'':e.value):''};
function newTask(o){return Object.assign({id:uid(),t:'',desc:'',cat:'Études',prio:1,date:'',time:'',est:30,due:'',status:'todo',goal:'',mand:false,rec:null,rem:null,subs:[],notes:'',rd:{},rep:0},o)}
function toggleStage(id,k){
  const x=cst(id);x.st=x.st||{};if(k==='m'){x.m=stOf(id,'m')?3:5;x.st.m=0;return}x.st[k]=x.st[k]?0:1;
  if(k==='c'){
    if(x.st.c){x.cd=TODAY();if(!S.sessions.some(s=>s.cid===id&&s.type==='learn'))S.sessions.push({id:uid(),cid:id,type:'learn',date:TODAY(),start:'',dur:S.set.chapMin,real:0,done:true,auto:1,note:'créée en cochant « cours appris »'})}
    else{delete x.cd;S.sessions=S.sessions.filter(s=>!(s.cid===id&&s.type==='learn'&&s.note==='créée en cochant « cours appris »'))}}
}
/* séance d'exercices faite : elle compte dans les exercices. Si le chapitre a une liste, on coche ceux qui ont été faits. */
function sesExo(s){const k=s.cid?chSubjKey(s.cid):'';if(!k)return;
  if(!s.done){for(const f of S.xfree||[])if(f.ses===s.id)delete S.res[f.rid];S.xfree=(S.xfree||[]).filter(f=>f.ses!==s.id);return}
  if(resList(s.cid).some(r=>!exDone(r))||(S.xfree||[]).some(f=>f.ses===s.id))return;
  const f={rid:'F|'+k+'|'+uid(),s:k,l:'Séance · '+chTitle(s.cid),ses:s.id};(S.xfree??=[]).push(f);S.res[f.rid]={s:'done',d:TODAY()}}
/* événement de type « Tâche » : devient une tâche */
function ev2task(e){const a=tmin(e.start),b=tmin(e.end);mut(()=>S.tasks.push(newTask({t:e.t,date:e.date||'',time:e.start||'',est:a!=null&&b>a?b-a:30,cat:e.cat||'Études',notes:e.notes||'',rec:e.rec||null})),'Tâche '+e.t);closeModal();toast('Ajouté dans tes tâches')}
function openFiche(id){openModal('fiche',{id})}
function interleave(ids){
  const g={};ids.forEach(id=>(g[CHS[id].s]=g[CHS[id].s]||[]).push(id));
  const keys=Object.keys(g);const out=[];let more=true;
  while(more){more=false;for(const k of keys)if(g[k].length){out.push(g[k].shift());more=true}}
  return out}
const ordOf=id=>CHS[id].ord??9999;

/* ===== Actions ===== */
const ACT={
 undo(){undo()},
 async delrec(el){const k=el.dataset.k,id=el.dataset.id;if(!await confirmDlg('Supprimer cet élément ?','Tu pourras annuler juste après.'))return;mut(()=>{S[k]=(S[k]||[]).filter(q=>q.id!==id)},'Supprimé');closeModal();toast('Supprimé','undo')},
 async delsubj(el){const k=el.dataset.k,n=SUBJ[k],chs=(S.custom||[]).filter(c=>chSubjKey(c.id)===k);if(!await confirmDlg('Supprimer la matière « '+n+' » ?',(chs.length?'Ses '+chs.length+' chapitre(s) et leurs cartes seront aussi supprimés. ':'')+'Tu pourras annuler juste après.'))return;mut(()=>{S.subjects=(S.subjects||[]).filter(x=>x.k!==k);if(S.set.colors)delete S.set.colors[k];forgetChapters(chs.map(c=>c.id));chs.forEach(c=>{if(S.cards)delete S.cards[c.id];if(S.files)delete S.files[c.id]});delete SUBJ[k]},'Matière supprimée');toast('Matière supprimée','undo')},setac(el){mut(()=>{S.set.accent=el.dataset.v;applyTheme()},'Accent modifié')},
 close(){closeModal()},
 go(el){view=el.dataset.v;modal=null;render()},
 fxreset(){mut(()=>{S.set.fx={}},'Fond 3D');window.fxApply&&fxApply()},
 navg(el){const k=el.dataset.v;if(navOpen.has(k)){navOpen.delete(k);navOpen.add('x'+k)}else{navOpen.add(k);navOpen.delete('x'+k)}render()},
 sptab(el){tab['sp'+el.dataset.k].t=el.dataset.v;render()},
 dashday(el){(tab.dash??={}).day=el.dataset.date;render()},
 gocal(el){tab.cal={mode:'day',date:el.dataset.date};view='cal';render()},
 jday(el){if(el.dataset.date===TODAY()){view='js';modal=null;render()}else ACT.gocal(el)},
 goday(el){tab.cal={mode:'day',date:el.dataset.date};render()},
 togc(el){const id=el.dataset.id;const was=isDone(id);mut(()=>toggleStage(id,'c'),(was?'Décoché ':'Terminé ')+chCode(id));if(!was)toast(chCode(id)+' terminé','undo')},
 stg(el){mut(()=>toggleStage(el.dataset.id,el.dataset.k),'Étape '+el.dataset.k+' '+chCode(el.dataset.id))},
 addsubj(){const n=(($('#nsn')||{}).value||'').trim();if(!n){toast('Donne un nom à la matière');return}if(Object.values(SUBJ).some(v=>v.toLowerCase()===n.toLowerCase())){toast('Cette matière existe déjà');return}const k='m'+uid(),c=$('#nsc').value;mut(()=>{(S.subjects??=[]).push({k,name:n,col:c});S.set.colors[k]=c},'Nouvelle matière : '+n)},
 resopen(el){const id=el.dataset.id;exSub=chSubjKey(id);exCh=id;view='res';modal=null;render();const m=$('.main');if(m)m.scrollTop=0},
 fiche(el){openFiche(el.dataset.id)},
 movech(el){openModal('move',{id:el.dataset.id})},
 moveok(el){const d=mv('date');if(!d)return;mut(()=>{cst(el.dataset.id).d=d},'Déplacé '+chCode(el.dataset.id));closeModal()},
 unplan(el){mut(()=>{delete cst(el.dataset.id).d},'Retiré du planning')},
 tgtask(el){const[id,d]=el.dataset.id.split('|');const x=S.tasks.find(q=>q.id===id);if(!x)return;
  mut(()=>{if(x.mg==='rhythm'&&d&&/^rx_(?!fc$)/.test(x.id))exoTask(x,d);else if(x.rec&&x.rec.f&&d){x.rd=x.rd||{};x.rd[d]=x.rd[d]?0:1}else{x.status=x.status==='done'?'todo':'done';x.doneAt=x.status==='done'?TODAY():''}},'Tâche '+x.t)},
 tgses(el){const s=S.sessions.find(q=>q.id===el.dataset.id);if(!s)return;mut(()=>{s.done=!s.done;
   if(s.done&&s.type==='rev'&&s.cid){const j=reviewsOf(s.cid).find(r=>!r.done&&r.due<=TODAY());if(j){S.revdone[j.key]=TODAY();s.jk=j.key}}
   else if(!s.done&&s.jk){delete S.revdone[s.jk];delete s.jk}
   if(s.type==='exo')sesExo(s)},'Séance');
  if(s.done&&s.type==='exo'&&s.cid&&resList(s.cid).some(r=>!exDone(r)))openModal('ses',{o:s})},
 tgerr(el){const e=S.errors.find(q=>q.id===el.dataset.id);mut(()=>{e.fixed=!e.fixed})},
 tgdoc(el){const[g,i]=el.dataset.id.split('|');const d=S.goals.find(q=>q.id===g).docs[+i];mut(()=>{d.done=!d.done})},
 deldoc(el){const[g,i]=el.dataset.id.split('|');mut(()=>{S.goals.find(q=>q.id===g).docs.splice(+i,1)})},
 adddoc(el){const v=$('#newdoc').value.trim();if(!v){toast('Écris le nom du document');return}mut(()=>{S.goals.find(q=>q.id===el.dataset.id).docs.push({t:v,done:false})})},
 tgeco(el){const x=S.eco.find(q=>q.id===el.dataset.id);mut(()=>{x.done=x.done?0:1})},
 rtday(el){tab.rout={date:el.dataset.date||TODAY()};view='rout';modal=null;render()},
 rtstep(el){const[r,s,d]=el.dataset.id.split('|');const R=S.routines.find(q=>q.id===r);mut(()=>{R.log=R.log||{};R.log[d]=R.log[d]||{};R.log[d][s]=R.log[d][s]?0:1})},
 rdate(el){const c=tab.rout||(tab.rout={date:TODAY()});const v=+el.dataset.v;c.date=v===0?TODAY():addD(c.date,v);render()},
 newrout(){openModal('rout',{o:{}})},editrout(el){openModal('rout',{o:S.routines.find(q=>q.id===el.dataset.id)})},
 saverout(el){if(!mv('name').trim()){toast('Donne un nom à la routine');return}const steps=mv('steps').split('\n').map(s=>s.trim()).filter(Boolean);
  mut(()=>{let r=S.routines.find(q=>q.id===el.dataset.id);if(!r){r={id:uid(),log:{}};S.routines.push(r)}
   const old=r.steps||[];r.name=mv('name')||'Routine';r.time=mv('time');r.freq=mv('freq');r.start=mv('start')||((+mv('rev')||1)>1?TODAY():'');r.every=+mv('rev')||1;r.wfrom=r.every>1&&mv('rwf')?mondayOf(mv('rwf')):'';r.days=[0,1,2,3,4,5,6].filter(d=>mv('rd'+d));
   r.steps=steps.map((t,i)=>({id:(old[i]&&old[i].t===t)?old[i].id:(old.find(o=>o.t===t)||{}).id||uid(),t}))},'Routine');closeModal()},
 delrout(el){mut(()=>{S.routines=S.routines.filter(q=>q.id!==el.dataset.id)},'Routine supprimée');closeModal()},
 newtask(el){openModal('task',{o:{date:el.dataset.date||'',goal:el.dataset.goal||''}})},
 edittask(el){openModal('task',{o:S.tasks.find(q=>q.id===el.dataset.id)})},
 savetask(el){
  const subs=mv('subs').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>/^\[x\]\s*/i.test(s)?{t:s.replace(/^\[x\]\s*/i,''),d:1}:{t:s,d:0});
  const rf=mv('rf');const rec=rf?{f:rf,every:+mv('rev')||1,from:(+mv('rev')||1)>1&&mv('rwf')?mondayOf(mv('rwf')):'',days:[0,1,2,3,4,5,6].filter(d=>mv('rd'+d)),end:mv('rend')}:null;
  const t=mv('t').trim();if(!t){toast('Donne un titre à la tâche');return}
  mut(()=>{let x=S.tasks.find(q=>q.id===el.dataset.id);if(!x){x=newTask();S.tasks.push(x)}
   Object.assign(x,{t,desc:mv('desc'),cat:mv('cat'),prio:+mv('prio'),date:mv('date'),time:mv('time'),est:+mv('est')||0,due:mv('due'),goal:mv('goal'),mand:mv('mand'),rec,subs,rem:mv('remt')?[{o:+mv('remo')||0,t:mv('remt')}]:[]});
   if(rec&&!x.date)x.date=TODAY()},'Tâche '+t);closeModal()},
 deltask(el){mut(()=>{S.tasks=S.tasks.filter(q=>q.id!==el.dataset.id)},'Tâche supprimée');closeModal();toast('Tâche supprimée','undo')},
 slots(el){openModal('slots',{id:el.dataset.id})},
 slotok(el){const x=S.tasks.find(q=>q.id===el.dataset.id);const to=el.dataset.date;mut(()=>{
   if(x.rec&&x.rec.f){/* seule la prochaine fois est déplacée, la série reste */
     let d=TODAY();for(let i=0;i<400&&!(occurs(x,d)&&!(x.rd&&x.rd[d]));i++)d=addD(d,1);
     if(d===to)return;(x.skip=x.skip||[]).push(d);S.tasks.push(newTask({t:x.t,cat:x.cat,prio:x.prio,time:x.time,est:x.est,goal:x.goal,desc:x.desc,date:to,rep:1}))}
   else{x.date=to;x.rep=(x.rep||0)+1;if(x.status==='done')x.status='todo'}},'Tâche reportée');closeModal()},
 latex(el){const id=el.dataset.id;const p=planned(id);
  mut(()=>S.tasks.push(newTask({t:'Générer la synthèse LaTeX — '+chCode(id)+' '+chTitle(id),kind:'latex',cid:id,date:p?addD(p,-1):TODAY(),est:20,cat:'Études',desc:'Lancer la génération du support de révision pour ce chapitre.'})),'Tâche LaTeX');toast('Tâche créée','undo')},
 newses(el){openModal('ses',{o:{cid:el.dataset.cid||'',date:el.dataset.date||TODAY()}})},
 editses(el){openModal('ses',{o:S.sessions.find(q=>q.id===el.dataset.id)})},
 saveses(el){mut(()=>{let s=S.sessions.find(q=>q.id===el.dataset.id);if(!s){s={id:uid()};S.sessions.push(s)}
   Object.assign(s,{type:mv('type'),cid:mv('cid'),date:mv('date')||TODAY(),start:mv('start'),dur:+mv('dur')||60,real:+mv('real')||0,done:mv('done'),note:mv('note')})},'Séance');closeModal()},
 delses(el){mut(()=>{S.sessions=S.sessions.filter(q=>q.id!==el.dataset.id)},'Séance supprimée');closeModal()},
 newev(el){openModal('ev',{o:{date:el.dataset.date||TODAY()}})},editev(el){openModal('ev',{o:S.events.find(q=>q.id===el.dataset.id),occ:el.dataset.date||''})},
 saveev(el){const rf=mv('rf');const t=mv('t').trim();if(!t){toast('Donne un titre');return}
  {const a=tmin(mv('start')),b=tmin(mv('end'));if(a!=null&&b!=null&&b<=a){toast('L’heure de fin doit être après le début');return}}
  /* « Tâche » : une vraie tâche, qui se coche */
  if(mv('type')==='task'&&!el.dataset.id){ev2task({t,date:mv('date'),start:mv('start'),end:mv('end'),cat:mv('cat'),notes:mv('notes'),rec:rf?{f:rf,every:+mv('rev')||1,end:mv('rend'),days:[]}:null});return}
  const occ=modal&&modal.occ;
  if(mv('scope')==='one'&&occ){mut(()=>{const e=S.events.find(q=>q.id===el.dataset.id);(e.skip=e.skip||[]).push(occ);const n=JSON.parse(JSON.stringify(e));delete n.skip;delete n.edt;
   S.events.push(Object.assign(n,{id:uid(),t,type:mv('type'),date:mv('date')===e.date?occ:mv('date'),cat:mv('cat'),start:mv('start'),end:mv('end'),notes:mv('notes'),rec:null}))},'Une seule fois : '+t);closeModal();return}
  mut(()=>{let e=S.events.find(q=>q.id===el.dataset.id);if(!e){e={id:uid()};S.events.push(e)}
   Object.assign(e,{t,type:mv('type'),date:mv('date'),cat:mv('cat'),start:mv('start'),end:mv('end'),notes:mv('notes'),rec:rf?{f:rf,every:+mv('rev')||1,from:(+mv('rev')||1)>1&&mv('rwf')?mondayOf(mv('rwf')):'',end:mv('rend'),days:[]}:null})},'Événement '+t);closeModal()},
 delev(el){const id=el.dataset.id,e=S.events.find(q=>q.id===id),occ=modal&&modal.occ;if(!e)return;
  const all=()=>{mut(()=>{S.events=S.events.filter(q=>q.id!==id)},'Événement supprimé');closeModal();toast('Événement supprimé','undo')};
  if(!(e.rec&&e.rec.f)){all();return}
  const d=dlg(`<h2 style="margin-top:0">Supprimer « ${esc(e.t)} » ?</h2><p class="mut">Cet événement se répète.</p><div style="display:grid;gap:8px">${occ?`<button class="btn" data-s="one">Seulement le ${fmt(occ)}</button><button class="btn" data-s="next">Le ${fmt(occ)} et tous les suivants</button>`:''}<button class="btn bad" data-s="all">Toute la série</button></div>`);
  d.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{d.close();const s=b.dataset.s;if(s==='all'||(s==='next'&&occ<=e.date)){all();return}
   mut(()=>{const x=S.events.find(q=>q.id===id);if(s==='one')(x.skip=x.skip||[]).push(occ);else x.rec.end=addD(occ,-1)},'Répétition modifiée');closeModal();toast(s==='one'?'Supprimé le '+fmt(occ)+' seulement':'Supprimé à partir du '+fmt(occ),'undo')})},
 newdl(el){openModal('dl',{o:{goal:el.dataset.goal||''}})},editdl(el){openModal('dl',{o:S.deadlines.find(q=>q.id===el.dataset.id)})},
 savedl(el){const t=mv('t').trim();if(!t){toast('Donne un intitulé');return}
  mut(()=>{let d=S.deadlines.find(q=>q.id===el.dataset.id);if(!d){d={id:uid(),cat:'Études'};S.deadlines.push(d)}if(d.date&&d.date===S.set.endDate&&mv('date'))S.set.endDate=mv('date');
   Object.assign(d,{t,goal:mv('goal'),date:mv('date'),rel:mv('rel'),time:mv('time'),end:mv('end'),notes:mv('notes'),done:mv('done')})},'Échéance '+t);closeModal()},
 deldl(el){mut(()=>{S.deadlines=S.deadlines.filter(q=>q.id!==el.dataset.id)});closeModal()},
 newch(){openModal('ch',{})},
 savech(){const t=mv('t').trim();if(!t){toast('Donne un titre');return}
  const id='C'+uid();const sk=mv('sk');
  mut(()=>{const c={id,s:SK2G[sk],n:0,t,o:'',th:mv('th'),res:[],custom:1,ord:9999+S.custom.length};S.custom.push(c);CHS[id]=c;cst(id).s=sk;if(mv('d'))cst(id).d=mv('d')},'Nouveau chapitre');closeModal()},
 rmch(el){const id=el.dataset.id;if(!CHS[id])return closeModal();const own=!!CHS[id].custom;modal=null;mut(()=>{if(own)forgetChapters([id]);else cst(id).rm=1},'Chapitre retiré');toast(own?'Chapitre supprimé':'Chapitre retiré (rétablissable dans Paramètres)','undo')},
 restch(el){mut(()=>{delete cst(el.dataset.id).rm})},
 rtog(el){const rid=el.dataset.id;const s=rS(rid);mut(()=>{S.res[rid]=S.res[rid]||{};if(s==='done'||s==='corrected'){S.res[rid].s='';delete S.res[rid].d}else{S.res[rid].s='done';S.res[rid].d=TODAY()}})},
 ropen(el){openModal('res',{id:el.dataset.id})},
 saveres(el){const rid=el.dataset.id;mut(()=>{const v=S.res[rid]=S.res[rid]||{};v.s=mv('s');v.d=mv('d')||((v.s==='done'||v.s==='corrected')?TODAY():'');v.q=mv('diff');v.min=+mv('min')||0;v.n=mv('n')});closeModal()},
 addxr(el){openModal('xr',{id:el.dataset.id})},
 savexr(el){const l=mv('l').trim();if(!l){toast('Donne un libellé');return}mut(()=>{const x=cst(el.dataset.id);x.xr=x.xr||[];x.xr.push({id:uid(),l,g:mv('g')||'Ajout perso',t:mv('ty')})});closeModal()},
 delxr(el){const[cid,,rid]=el.dataset.id.split('|');mut(()=>{const x=cst(cid);x.xr=(x.xr||[]).filter(r=>r.id!==rid);delete S.res[el.dataset.id]});closeModal()},
 newerr(el){openModal('err',{o:{cid:el.dataset.cid||''}})},editerr(el){openModal('err',{o:S.errors.find(q=>q.id===el.dataset.id)})},
 saveerr(el){if(!mv('ex').trim()&&!mv('txt').trim()){toast('Note l’exercice ou ce qui n’a pas marché');return}mut(()=>{let e=S.errors.find(q=>q.id===el.dataset.id);if(!e){e={id:uid(),fixed:false};S.errors.push(e)}Object.assign(e,{ex:mv('ex'),txt:mv('txt'),date:mv('date')||TODAY(),cid:mv('cid')})},'Erreur notée');closeModal()},
 newann(){openModal('ann',{})},editann(el){openModal('ann',{o:S.annales.find(q=>q.id===el.dataset.id)})},
 saveann(el){if(!mv('concours').trim()&&!mv('subj').trim()){toast('Indique l’examen ou la matière');return}mut(()=>{let a=S.annales.find(q=>q.id===el.dataset.id);if(!a){a={id:uid(),status:''};S.annales.push(a)}Object.assign(a,{concours:mv('concours'),year:+mv('year')||'',subj:mv('subj'),note:mv('note'),score:mv('score')===''?'':+mv('score'),max:+mv('max')||20,min:+mv('min')||0,done:mv('done')});if(a.score!==''&&!a.status)a.status='done';annToErrors(a)});closeModal()},
 newgoal(){openModal('goal',{})},editgoal(el){openModal('goal',{o:S.goals.find(q=>q.id===el.dataset.id)})},
 savegoal(el){const n=mv('name').trim();if(!n){toast('Donne un nom à l’objectif');return}mut(()=>{let g=S.goals.find(q=>q.id===el.dataset.id);if(!g){g={id:'g'+uid(),docs:[],resources:'',admin:'',notes:''};S.goals.push(g);tab.goals={g:g.id}}Object.assign(g,{name:n,cat:mv('cat')||g.cat||'Études',desc:mv('desc'),cond:mv('cond'),prio:+mv('prio')})});closeModal()},
 gtab(el){tab.goals=Object.assign({},tab.goals,{g:el.dataset.v});render()},
 newmoodle(){openModal('moodle',{})},editmoodle(el){openModal('moodle',{o:S.moodle.find(q=>q.id===el.dataset.id)})},
 savemoodle(el){mut(()=>{let m=S.moodle.find(q=>q.id===el.dataset.id);if(!m){m={id:uid(),status:''};S.moodle.push(m)}Object.assign(m,{subj:mv('subj'),title:mv('title'),link:/^https:\/\//.test(mv('link'))?mv('link'):'',date:mv('date')})});closeModal()},
 neweco(){openModal('eco',{})},editeco(el){openModal('eco',{o:S.eco.find(q=>q.id===el.dataset.id)})},
 saveeco(el){mut(()=>{let m=S.eco.find(q=>q.id===el.dataset.id);if(!m){m={id:uid(),done:0};S.eco.push(m)}Object.assign(m,{group:mv('group'),t:mv('t'),date:mv('date')})});closeModal()},
 remok(){mut(()=>{dueReminders().forEach(r=>S.remDone[r.key]=1)})},
 revok(el){mut(()=>{S.revdone[el.dataset.id]=TODAY()},'Révision faite');toast('Révision enregistrée','undo')},
 replan(){analyze('late');view='ai';render()},
 calnav(el){const c=tab.cal;const v=+el.dataset.v;const d=P(c.date);
  if(c.mode==='day')c.date=addD(c.date,v);else if(c.mode==='week')c.date=addD(c.date,7*v);else if(c.mode==='month'){d.setDate(1);d.setMonth(d.getMonth()+v);c.date=iso(d)}else{d.setFullYear(d.getFullYear()+v);c.date=iso(d)}render()},
 caltoday(){tab.cal.date=TODAY();render()},calmode(el){(tab.cal||(tab.cal={mode:'week',date:TODAY()})).mode=el.dataset.v;if(el.dataset.go)view='cal';render()},
 stab(el){tab.study.t=el.dataset.v;render()},
 splnav(el){const v=+el.dataset.v;tab.study.from=v===0?TODAY():addD(tab.study.from,v);render()},
 spl(el){openModal('spl',{v:el.dataset.v})},
 pause(el){const d=el.dataset.date;mut(()=>{S.pauses=S.pauses.includes(d)?S.pauses.filter(x=>x!==d):S.pauses.concat(d)})},
 addtoday(el){openModal('move',{id:allIds().find(id=>!planned(id)&&!isDone(id))||allIds()[0],pre:el.dataset.date})},
 more(){tab.study.lim=(tab.study.lim||120)+120;render()},moreex(){tab.ex.lim=(tab.ex.lim||40)+40;render()},
 etab(el){tab.ex.t=el.dataset.v;render()},
 splgo(el){
  const v=el.dataset.v;const from=mv('from'),to=mv('to');const per=+mv('per')||S.set.perDay;let n=0;
  mut(()=>{
   if(v==='distrib'){let ids=allIds().filter(id=>!planned(id)&&!isDone(id)).sort((a,b)=>ordOf(a)-ordOf(b));const sj=mv('sj');if(sj)ids=ids.filter(id=>chSubjKey(id)===sj);if(mv('ord')==='mix')ids=interleave(ids);n=ids.length;distribute(ids,from,per)}
   else if(v==='reorg'){let ids=allIds().filter(id=>planned(id)&&planned(id)>=from&&planned(id)<=to&&!isDone(id)).sort((a,b)=>planned(a)<planned(b)?-1:planned(a)>planned(b)?1:ordOf(a)-ordOf(b));if(mv('ord')==='mix')ids=interleave(ids);n=ids.length;distribute(ids,from,per)}
   else if(v==='shift'){const k=+mv('n')||0;allIds().filter(id=>planned(id)&&planned(id)>=from&&!isDone(id)).forEach(id=>{cst(id).d=addD(planned(id),k);n++})}
   else{allIds().filter(id=>planned(id)&&planned(id)>=from&&planned(id)<=to&&!isDone(id)).forEach(id=>{delete cst(id).d;n++})}
  },'Planning : '+v);closeModal();toast(n+' chapitre(s) modifiés','undo')},
 aibilan(){bilan()},
 an(el){analyze(el.dataset.v)},propok(){applyProp()},propno(){PROP=null;render()},
 openai(){if(view==='ai')return;openModal('ai')},
 chatstop(){CHATCTL&&CHATCTL.abort&&CHATCTL.abort()},
 chatretry(){const m=S.chat[S.chat.length-1];if(!m||!m.retry)return;const t=m.retry;S.chat.pop();const u=S.chat[S.chat.length-1];if(u&&u.r==='u'&&u.t===t)S.chat.pop();sendChat(t)},
 send(){const i=$('#chatin');const v=i&&i.value.trim();if(v)sendChat(v)},
 addmem(){const v=$('#memin').value.trim();if(v)mut(()=>S.mem.push({id:uid(),t:v}))},delmem(el){mut(()=>{S.mem=S.mem.filter(m=>m.id!==el.dataset.id)})},
 addinstr(){const v=$('#instin').value.trim();if(v)mut(()=>S.instr.push({id:uid(),t:v}))},delinstr(el){mut(()=>{S.instr=S.instr.filter(m=>m.id!==el.dataset.id)})},
 sref(el){const T=tab.stats;const v=+el.dataset.v;const p=T.per,was=T.ref;T.ref=p==='day'?addD(T.ref,v):p==='week'?addD(T.ref,7*v):p==='month'?(()=>{const d=P(T.ref);d.setDate(1);d.setMonth(d.getMonth()+v);return iso(d)})():p==='year'?(()=>{const d=P(T.ref);d.setFullYear(d.getFullYear()+v);return iso(d)})():T.ref;if(T.ref>TODAY())T.ref=v>0&&was<TODAY()?TODAY():was;render()},
 sper(el){tab.stats.per=el.dataset.v;render()},
 addcat(){mut(()=>S.set.cats.push(['Nouvelle catégorie','#a1a1a8']))},delcat(el){mut(()=>S.set.cats.splice(+el.dataset.i,1))},
 notif(){try{Notification.requestPermission().then(p=>toast(p==='granted'?'Notifications autorisées':'Notifications refusées'))}catch(e){toast('Notifications non disponibles ici')}},
 v4(){mut(()=>{for(const[id,d]of Object.entries(DATA.plan)){if(CHS[id]&&!isDone(id))cst(id).d=d}},'Plan v4 rechargé')},
 unplanall(){mut(()=>{allIds().forEach(id=>{if(!isDone(id))delete cst(id).d})},'Tout déplanifié')},
 export(){doExport()},
 importbox(){$('#iobox').innerHTML='<textarea id="impt" placeholder="Colle ici le contenu d’une sauvegarde JSON"></textarea><div class="row" style="margin-top:8px"><input type="file" id="impf" accept=".json,application/json"><button class="btn pri" data-a="doimport">Importer</button></div>'},
 doimport(){const f=$('#impf').files[0];const go=txt=>{try{const o=JSON.parse(txt);if(!o||!o.set||!o.cs)throw 0;mut(()=>{S=o},'Import');S=JSON.parse(JSON.stringify(S));load0();render();toast('Sauvegarde importée')}catch(e){toast('Fichier invalide')}};
  if(f){const r=new FileReader();r.onload=()=>go(r.result);r.readAsText(f)}else go($('#impt').value)},
 snapnow(){snapshot();render();toast('Point de restauration créé')},
 snaprest(el){try{const o=JSON.parse(localStorage.getItem(el.dataset.id));if(!o.docs&&S.docs)o.docs=S.docs;mut(()=>{S=o});S=JSON.parse(JSON.stringify(S));load0();render();toast('Restauré','undo')}catch(e){toast('Point illisible')}},
 mirrornow(){mirror().then(()=>render())},
 mirrorrestore(){fetchMirror().then(m=>{if(!m){toast('Aucune copie en ligne');return}mut(()=>{S=JSON.parse(m.json)});S=JSON.parse(JSON.stringify(S));load0();MIRROR=null;render();toast('Copie en ligne restaurée','undo')}).catch(()=>toast('Copie en ligne illisible'))},
 mirrorno(){MIRROR=null;render()},
 reset1(){$('#rst').innerHTML='<div class="banner">Cela efface toutes tes données de cet appareil (un point de restauration est créé avant).</div><button class="btn bad" data-a="reset2">Oui, tout réinitialiser</button> <button class="btn" data-a="go" data-v="set">Annuler</button>'},
 reset2(){snapshot();mut(()=>{S=freshState()},'Réinitialisation');load0();view='dash';render()}
};
function load0(){cleanState(S);S.set=Object.assign({},DEFAULT_SET,S.set);if(Array.isArray(S.chat))S.chat=S.chat.filter(m=>!m.live);for(const k of ['sessions','tasks','events','custom','deadlines','goals','routines','errors','annales','moodle','objectives','eco','pauses','mem','instr','chat','hist'])if(!S[k])S[k]=[];for(const k of ['cs','res','revdone','remDone'])if(!S[k])S[k]={};/* « Mes révisions » réunit tout ce qui est à revoir : l'ancien masquage selon la méthode est levé une fois */
if(!S.set.rvShown){S.set.rvShown=1;if(S.set.method!=='J')S.set.hide=(S.set.hide||[]).filter(x=>x!=='js')}buildChapters();dropDangling();if(!S.wkV&&S.sessions.length)snapshot();convertWork();applyTheme()}
async function doExport(){
  const json=JSON.stringify(S);const name='espace-revisions-'+TODAY()+'.json';
  try{const dl=window.appSvc&&await window.appSvc.use('downloads');if(dl){await dl.save({filename:name,data:json});toast('Sauvegarde proposée au téléchargement');return}}catch(e){}
  const b=$('#iobox');if(b){b.innerHTML='<div class="tag" style="margin-top:8px">Le téléchargement direct n’est pas disponible ici. Copie ce texte et garde-le dans un fichier.</div><textarea id="expt" readonly>'+esc(json)+'</textarea><button class="btn sm" data-a="copyexp">Copier</button>'}
}
ACT.copyexp=()=>{const t=$('#expt');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Copié'),()=>{document.execCommand('copy');toast('Copié')})}catch(e){document.execCommand('copy');toast('Copié')}};
async function bilan(){
  const el=$('#bilan');el.textContent='Réflexion…';
  try{const T=tab.stats;const out=await askAI('Fais un bilan bienveillant et concret de ma période ('+T.per+', '+T.ref+') en 5 phrases maximum, avec une priorité pour la suite. Ne propose aucune modification du planning.',0,'auto');el.textContent=out.replace(/PROPOSITION:.*$/s,'').trim()}
  catch(e){el.textContent='Commentaire indisponible ici. Le bilan chiffré ci-dessus reste valable.'}}

/* ===== Change handlers ===== */
const CHG={
 fxcol(el){mut(()=>{(S.set.fx??={})[el.dataset.k]=el.value},'Fond 3D');window.fxApply&&fxApply()},
 fxanim(el){mut(()=>{S.set.fxAnim=el.checked},el.checked?'Fond animé':'Fond fixe');window.fxApply&&fxApply()},
 flt(el){tab.study.f[el.dataset.k]=el.value;tab.study.lim=120;render();restoreFocus(el)},
 flt2(el){tab.ex.f[el.dataset.k]=el.value;tab.ex.lim=40;render();restoreFocus(el)},
 flt3(el){tab.tasks.f[el.dataset.k]=el.value;render();restoreFocus(el)},
 annst(el){const a=S.annales.find(q=>q.id===el.dataset.id);mut(()=>{a.status=el.value})},
 mood(el){const m=S.moodle.find(q=>q.id===el.dataset.id);mut(()=>{m.status=el.value;if(el.value==='done'&&!m.date)m.date=TODAY()})},
 gnote(el){const g=S.goals.find(q=>q.id===el.dataset.id);UNDO.push(JSON.stringify(S));REDO=[];g[el.dataset.k]=el.value;persist()},
 propsel(el){PROP.ch[+el.dataset.i].on=el.checked},
 ctitle(el){mut(()=>{cst(el.dataset.id).t=el.value.trim()||CHS[el.dataset.id].t},'Titre modifié')},
 cdate(el){mut(()=>{if(el.value)cst(el.dataset.id).d=el.value;else delete cst(el.dataset.id).d},'Date modifiée')},
 mast(el){mut(()=>{const x=cst(el.dataset.id);x.m=+el.value;if(x.st)x.st.m=0})},cmeth(el){mut(()=>{cst(el.dataset.id).meth=el.value})},
 csubj(el){mut(()=>{const x=cst(el.dataset.id);if(el.value)x.s=el.value;else delete x.s})},
 gtog(el){mut(()=>{const id=el.dataset.id;const g=goalsOf(id).slice();const i=g.indexOf(el.dataset.g);if(el.checked&&i<0)g.push(el.dataset.g);if(!el.checked&&i>=0)g.splice(i,1);cst(id).g=g})},
 cnote(el){UNDO.push(JSON.stringify(S));REDO=[];cst(el.dataset.id).n=el.value;persist()},
 set(el){mut(()=>{const k=el.dataset.k;S.set[k]=el.type==='number'?(el.value===''?null:+el.value):el.value;if(k==='theme'||k==='accent')applyTheme()})},
 accc(el){mut(()=>{S.set.accent=el.value;applyTheme()},'Accent modifié')},
 calrt(el){mut(()=>{S.set.calRt=el.checked})},
 color(el){mut(()=>{S.set.colors[el.dataset.k]=el.value;applyTheme()})},
 catcol(el){mut(()=>{S.set.cats[+el.dataset.i][1]=el.value})},catname(el){mut(()=>{S.set.cats[+el.dataset.i][0]=el.value})},
 prio(el){mut(()=>{S.set.prios[+el.dataset.i]=el.value})},remo(el){mut(()=>{S.set.rem=[{o:+el.value||0,t:(S.set.rem[0]||{}).t||'09:00'}]})},remt(el){const t=window.normTime?normTime(el.value):el.value;mut(()=>{S.set.rem=t?[{o:(S.set.rem[0]||{}).o||0,t}]:[]})},
 mname(el){mut(()=>{S.set.methods[+el.dataset.i].name=el.value})},
 mdays(el){mut(()=>{S.set.methods[+el.dataset.i].days=el.value.split(',').map(x=>+x.trim()).filter(x=>x>0)})}
};
function restoreFocus(el){const k=el.dataset.k,c=el.dataset.c;const n=document.querySelector(`[data-c="${c}"][data-k="${k}"]`);if(n&&n.tagName==='INPUT'){n.focus();const l=n.value.length;try{n.setSelectionRange(l,l)}catch(e){}}}

document.addEventListener('click',e=>{
  if(e.target.id==='mbg'){if(window.keepInput&&keepInput())return;closeModal();return}
  const el=e.target.closest('[data-a]');if(!el)return;
  const f=ACT[el.dataset.a];if(f){e.preventDefault();try{f(el,e)}catch(err){console.error(err);toast('Une erreur est survenue : '+err.message)}}
});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(!el)return;const f=CHG[el.dataset.c];if(f)try{f(el,e)}catch(err){console.error(err)}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&modal&&!document.querySelector('dialog[open]')&&!(window.keepInput&&keepInput()))closeModal();
  if(e.key==='Enter'&&e.target.id==='chatin'){e.preventDefault();ACT.send()}
  if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();e.shiftKey?redo():undo()}
});
/* slot click to create event */
document.addEventListener('click',e=>{return;
  const col=e.target.closest('[data-slot]');if(!col||e.target.closest('[data-a]'))return;
  const r=col.getBoundingClientRect();const m=Math.round(((e.clientY-r.top)/0.8+S.set.startHour*60)/15)*15;
  openModal('ev',{o:{date:col.dataset.slot,start:mt(Math.max(0,m)),end:mt(Math.max(0,m)+60)}});
});
/* drag & drop of chapters */
document.addEventListener('dragstart',e=>{const el=e.target.closest('[data-drag]');if(el){e.dataTransfer.setData('text/plain',el.dataset.drag);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{const el=e.target.closest('[data-drop]');if(el){e.preventDefault();el.classList.add('dropt')}});
document.addEventListener('dragleave',e=>{const el=e.target.closest('[data-drop]');if(el)el.classList.remove('dropt')});
document.addEventListener('drop',e=>{const el=e.target.closest('[data-drop]');if(!el)return;e.preventDefault();el.classList.remove('dropt');
  const d=e.dataTransfer.getData('text/plain');if(d.startsWith('ch:')){const id=d.slice(3);mut(()=>{cst(id).d=el.dataset.drop},'Déplacé '+chCode(id));toast(chCode(id)+' déplacé au '+fmt(el.dataset.drop),'undo')}});

/* ===== Boot ===== */
const notified=new Set();
let lastDay=TODAY();
function dayRoll(){const t=TODAY();if(t===lastDay)return false;const o=lastDay;lastDay=t;
  if(tab.dash&&tab.dash.day===o)tab.dash.day=t;if(tab.cal&&tab.cal.date===o)tab.cal.date=t;if(tab.study&&tab.study.from===o)tab.study.from=t;if(tab.rout&&tab.rout.date===o)tab.rout.date=t;return true}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&dayRoll()&&!modal&&!document.activeElement.matches('input,textarea,select'))render()});
function tick(){
  if(!S)return;
  if(dayRoll()&&!modal&&!document.activeElement.matches('input,textarea,select')){render();return}
  const due=dueReminders();
  if(typeof Notification!=='undefined'&&Notification.permission==='granted')due.forEach(r=>{if(!notified.has(r.key)){notified.add(r.key);try{new Notification('Rappel',{body:r.t+' ('+r.when+')'})}catch(e){}}});
  if(view==='dash'&&!modal&&!document.activeElement.matches('input,textarea,select'))render();
}
async function boot(){
  try{DATA={chapters:[],plan:{}}}catch(e){}
  load();const localAt=S.savedAt||0;const fresh=!S.v2seen&&!Object.keys(S.res).length&&!S.sessions.length;load0();view=(S.set.startView&&VIEWS[S.set.startView])?S.set.startView:'dash';render();
  try{window.addEventListener('beforeunload',()=>{try{if(localStorage.getItem(LS)===lastRaw)localStorage.setItem(LS,JSON.stringify(cleanState(S)))}catch(e){}});
    window.addEventListener('storage',e=>{if(e.key===LS||e.key===null)syncTabs()});
    window.addEventListener('focus',syncTabs);window.addEventListener('pageshow',syncTabs);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTabs()})}catch(e){}
  setInterval(tick,60000);
  try{
    if(window.appSvc){const db=await window.appSvc.use('db');if(db){dbx=db;dbStatus='copie en ligne prête';
      const m=await fetchMirror().catch(()=>null);
      if(m){const o=JSON.parse(m.json);if((o.savedAt||m.ts)>localAt){const later=S.savedAt>localAt&&localAt>0;if(!later){try{localStorage.setItem(LS,m.json)}catch(e){}S=o;load(m.json)}}}
      synced=true;document.addEventListener('visibilitychange',()=>{if(document.hidden)mirror()});
      render()}}
  }catch(e){dbStatus='copie en ligne indisponible'}
}
window.__getState=()=>S;window.__getView=()=>view;window.__setView=v=>{view=v;modal=null;render()};window.__mutState=(fn,l)=>mut(fn,l);window.__reloadState=o=>{S=o;load0();persist();render()};window.zoneOn=z=>{if(window.spaceOf&&spaceOf(z))return spaceOf(z).on!==false;const m={etu:'Études',perso:'Perso',pro:'Pro'};return ((S.set&&S.set.zones)||['Études','Perso','Pro']).includes(m[z])};
window.__bootApp=cb=>{boot().then(()=>cb&&cb())};
window.__start=()=>{if(getProfile()){boot().then(()=>window.__afterOnboarding&&window.__afterOnboarding(true))}else{startOnboarding()}};

