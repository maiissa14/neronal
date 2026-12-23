/* ---------- ajout guidé : cours, révision, exercices, avec matière et chapitre ---------- */
(function(){
const SB=()=>((S&&S.subjects)||[]).filter(x=>x&&x.k&&x.name);
const chOf=sk=>allIds().filter(id=>{try{return chSubjKey(id)===sk}catch(e){return false}});
const nCards=id=>((S.cards&&S.cards[id])||[]).length;
const W={};
const btn=(a,t,s,extra)=>`<button class="btn wzb" style="justify-content:flex-start;text-align:left;width:100%;margin:3px 0;display:flex;flex-direction:column;align-items:flex-start;gap:2px" data-a="${a}" ${extra||''}><b>${t}</b>${s?`<span class="mut" style="font-size:12px">${s}</span>`:''}</button>`;
const head=(t,back)=>`<div class="row" style="align-items:center;gap:8px;margin-bottom:6px">${back?`<button class="btn sm" data-a="wzback" aria-label="Retour">‹ Retour</button>`:''}<h2 style="margin:0;font-size:19px">${t}</h2></div>`;
function show(html,push){const box=W.d&&W.d.querySelector('#wz');if(!box)return;if(push!==false&&W.cur)W.hist.push(W.cur);W.cur=html;box.innerHTML=html;
  if(box.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)box.animate([{opacity:0,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'})}
const when=()=>{const d=W.date;let s=d;try{s=fmtY(d)}catch(e){}return s+(W.time?' à '+W.time:'')};
function step1(){return head('Ajouter le '+esc(when()))
  +'<p class="mut" style="margin:4px 0 6px;font-size:13px">Études</p>'
  +btn('wzk','Cours','apprendre un cours d’un chapitre','data-k="learn"')
  +btn('wzk','Révision','flashcards ou séance de révision','data-k="rev"')
  +btn('wzk','Exercices','sur un chapitre, avec un fichier si tu veux','data-k="exo"')
  +'<p class="mut" style="margin:12px 0 6px;font-size:13px">Autre</p>'
  +[['task','Tâche','à faire ce jour'],['ev','Événement ou rendez-vous','avec heure de début et de fin'],['ch','Chapitre','nouveau chapitre dans une matière'],['dl','Échéance','devoir, examen, rendu'],['goal','Objectif','lié à tes matières et chapitres'],['rout','Routine','répétée chaque semaine']]
     .map(x=>btn('cadd',x[1],x[2],`data-k="${x[0]}" data-date="${W.date}" data-time="${W.time||''}"`)).join('')
}
function revChoice(){return head('Quelle révision ?',1)
  +btn('wzrev','Revoir des flashcards','choisis le paquet de cartes','data-k="fc"')
  +btn('wzrev','Séance de révision','revoir un chapitre déjà vu','data-k="rev"')
  +btn('wzrev','Découverte','lire un cours pour la première fois','data-k="learn"')}
function subjStep(){const L=SB();const T={class:'Cours de l’emploi du temps : quelle matière ?',learn:'Découverte : quelle matière ?',rev:'Révision : quelle matière ?',exo:'Exercices : quelle matière ?'}[W.type]||'Quelle matière ?';
  return head(T,1)+(L.length?L.map(s=>{const n=chOf(s.k).length;return btn('wzsub',esc(s.name),n+' chapitre'+(n>1?'s':''),`data-k="${esc(s.k)}"`)}).join(''):'<p class="mut">Tu n’as pas encore de matière.</p>')
  +btn('wznewsub','＋ Nouvelle matière','tu la crées avec son premier chapitre')}
function chStep(){const sk=W.sk,L=chOf(sk);
  return head('Quel chapitre de '+esc(SUBJ[sk]||'')+' ?',1)+(L.length?L.map(id=>btn('wzch',esc(chTitle(id)),'',`data-id="${esc(id)}"`)).join(''):'<p class="mut">Aucun chapitre dans cette matière pour l’instant.</p>')
  +btn('wznewch','＋ Nouveau chapitre','créé tout de suite dans '+esc(SUBJ[sk]||'cette matière'))}
function fcStep(){const L=allIds().filter(id=>nCards(id)>0);
  if(!L.length)return head('Revoir des flashcards',1)+'<p class="mut">Tu n’as encore aucune carte. Crée-en dans Flashcards, puis reviens ici.</p><div class="row"><button class="btn pri" data-a="wzgofc">Aller dans Flashcards</button></div>';
  const by={};L.forEach(id=>{const k=chSubjKey(id);(by[k]=by[k]||[]).push(id)});
  return head('Quel paquet revoir ?',1)+Object.keys(by).map(k=>`<p class="mut" style="margin:10px 0 4px;font-size:13px">${esc(SUBJ[k]||'Sans matière')}</p>`+by[k].map(id=>btn('wzch',esc(chTitle(id)),nCards(id)+' carte'+(nCards(id)>1?'s':''),`data-id="${esc(id)}"`)).join('')).join('')}
function fileStep(){return head('Un fichier d’exercices ?',1)+`<p class="mut" style="margin-top:0">Tu peux joindre l’énoncé (PDF, photo…). Il sera rangé dans le chapitre « ${esc(chTitle(W.cid))} ».</p>`
  +`<label class="btn" style="width:100%;justify-content:center;margin:4px 0;cursor:pointer">Choisir un fichier<input type="file" id="wzf" hidden accept=".pdf,image/*,.doc,.docx,.txt,.md"></label><div id="wzfn" class="tiny" style="margin:4px 0"></div>`
  +btn('wznofile','Continuer sans fichier','')}
function lastStep(){const n={class:'Cours de l’emploi du temps',learn:'Découverte (première lecture)',rev:'Révision',mem:'Flashcards',exo:'Exercices'}[W.stype]||'Séance';
  const dm=W.stype==='mem'?20:(S.set.chapMin||60);
  return head(n,1)+`<p style="margin:0 0 10px"><b>${esc(chTitle(W.cid))}</b> <span class="mut">· ${esc(SUBJ[chSubjKey(W.cid)]||'')}</span>${W.file?`<br><span class="tiny">Fichier : ${esc(W.file.name)}</span>`:''}</p>`
  +`<div class="grid g2"><label class="mut">Date<input id="wzd" type="date" value="${esc(W.date)}" style="width:100%;padding:10px;margin-top:4px"></label><label class="mut">Heure (facultatif)<input id="wzt" type="time" value="${esc(W.time||'')}" style="width:100%;padding:10px;margin-top:4px"></label></div>`
  +`<label class="mut" style="display:block;margin-top:8px">Durée (min)<input id="wzm" type="number" min="5" step="5" value="${dm}" style="width:100%;padding:10px;margin-top:4px"></label>`
  +(W.stype==='class'?`<label class="mut" style="display:block;margin-top:8px">Heure de fin<input id="wze" type="time" value="" style="width:100%;padding:10px;margin-top:4px"></label><label class="sw" style="display:flex;gap:8px;margin-top:10px"><input type="checkbox" id="wzw" checked> Chaque semaine, ce jour-là (comme les cours fixes)</label>`:'')
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-a="wzok">Ajouter</button></div>'}
function afterCh(id){W.cid=id;if(W.type==='exo'){W.stype='exo';show(fileStep())}else{W.stype=W.type==='fc'?'mem':W.type;show(lastStep())}}
window.__calAddMenu=function(date,time){W.date=date||TODAY();W.time=time||'';W.hist=[];W.cur='';W.file=null;
  W.d=dlg('<div id="wz"></div>');show(step1(),false);return W.d};
ACT.wzclose=()=>{W.d&&W.d.close()};
ACT.wzback=()=>{const h=W.hist.pop();if(h){W.cur='';show(h,false)}};
function learnChoice(){return head('Quel type de cours ?',1)
  +btn('wzlt','Découverte, première lecture','tu découvres le cours pour la première fois','data-k="learn"')
  +btn('wzlt','Cours de l’emploi du temps','un cours en classe ou en amphi, à heure fixe, une fois ou chaque semaine','data-k="class"')
  +btn('wzlt','Séance de révision','revoir un cours déjà vu','data-k="rev"')}
ACT.wzlt=el=>{W.type=el.dataset.k;show(subjStep())};
ACT.wzk=el=>{W.type=el.dataset.k;show(W.type==='rev'?revChoice():W.type==='learn'?learnChoice():subjStep())};
ACT.wzrev=el=>{W.type=el.dataset.k;show(W.type==='fc'?fcStep():subjStep())};
ACT.wzsub=el=>{W.sk=el.dataset.k;show(chStep())};
ACT.wzch=el=>afterCh(el.dataset.id);
function reopen(){if(!W.d||!W.d.open){const cur=W.cur,h=W.hist;W.d=dlg('<div id="wz"></div>');W.hist=h;W.cur='';show(cur,false)}}
ACT.wznewch=()=>{const keep=W.cur;W.d.close();ncOpen2({sk:W.sk,date:W.date},keep)};
ACT.wznewsub=()=>{const keep=W.cur;W.d.close();ncOpen2({date:W.date,newSub:1},keep)};
function ncOpen2(o,keep){window.__ncOpen({sk:o.sk,date:undefined,after:id=>{W.sk=chSubjKey(id);W.d=dlg('<div id="wz"></div>');W.cur='';show(keep,false);afterCh(id)}});
  if(o.newSub)setTimeout(()=>{const s=document.getElementById('ncs');if(s){s.value='__new';s.dispatchEvent(new Event('change'))}const n=document.getElementById('ncn');n&&n.focus()},80)}
ACT.wznofile=()=>{W.file=null;show(lastStep())};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='wzf'&&e.target.files[0]){W.file=e.target.files[0];show(lastStep())}});
ACT.wzgofc=()=>{W.d.close();try{__setView('anki')}catch(e){view='anki';render()}};
ACT.wzok=()=>{const q=id=>document.getElementById(id);const date=q('wzd').value||W.date,start=q('wzt').value||'',dur=+q('wzm').value||60;const cid=W.cid,f=W.file,ty=W.stype;
  if(ty==='class'){const wk=q('wzw')&&q('wzw').checked;let end=q('wze')&&q('wze').value||'';
    if(start&&!end){const m=(+start.slice(0,2))*60+(+start.slice(3))+dur;end=String(Math.floor(Math.min(1439,m)/60)).padStart(2,'0')+':'+String(Math.min(1439,m)%60).padStart(2,'0')}
    if(wk){if(!start){toast('Indique l’heure du cours pour le répéter chaque semaine');return}
      W.d.close();const sj=SUBJ[chSubjKey(cid)]||'',wd=new Date(date+'T12:00').getDay();
      mut(()=>{const ev={id:uid(),t:'Cours de '+sj+(cid?' · '+chTitle(cid):''),type:'event',date,start,end,cat:'Études',notes:'',cid,sk:chSubjKey(cid)||'',sjn:sj,rec:{f:'weekly',every:1,end:'',days:[wd]}};S.events.push(ev);window.edtAbsorb&&edtAbsorb(ev)},'Cours ajouté à l’emploi du temps');
      toast('Cours ajouté chaque '+['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][wd]);return}}
  W.d.close();
  mut(()=>{S.sessions.push({id:uid(),type:ty,cid,date,start,dur,real:0,done:false,note:ty==='mem'?'Flashcards':''});
    if(ty==='learn'&&!cst(cid).d)cst(cid).d=date},'Séance ajoutée');
  if(f)fileAdd(cid,f);
  toast(({class:'Cours',learn:'Découverte',rev:'Révision',mem:'Flashcards',exo:'Exercices'}[ty]||'Séance')+' ajouté'+(ty==='rev'||ty==='learn'?'e':'')+(ty==='mem'||ty==='exo'?'s':'')+' le '+(window.fmt?fmt(date):date))};
})();

