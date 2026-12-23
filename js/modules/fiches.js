/* ---------- objectifs : créer sur place une matière, un chapitre, une tâche ou une routine, reliés tout de suite ---------- */
(function(){
const fld=(l,h)=>`<label class="mut" style="display:block;margin:8px 0 0">${l}${h}</label>`;
const ip='style="width:100%;padding:10px;margin-top:4px;box-sizing:border-box"';
window.__routPct=function(r,n){let tot=0,done=0;const st=(r.steps||[]);for(let i=0;i<n;i++){const d=addD(TODAY(),-i);if(!routineOn(r,d))continue;const L=(r.log||{})[d]||{};if(st.length){tot+=st.length;done+=st.filter(s=>L[s.id]).length}else{tot++;if(Object.values(L).some(Boolean))done++}}return tot?Math.round(done/tot*100):null};
const linkCh=(id,gid)=>{const x=cst(id),cur=goalsOf(id).slice();if(!cur.includes(gid))cur.push(gid);x.g=cur};
window.__lkNew=function(kind,gid,done){
  const g=S.goals.find(x=>x.id===gid)||{name:''};
  if(kind==='ch'){window.__ncOpen({after:id=>{mut(()=>linkCh(id,gid),'Chapitre relié');(window.__linkDlg||(()=>{}))(gid)}});return}
  if(kind==='subj'){let icon='';const d=dlg('<h2 style="margin-top:0">Nouvelle matière</h2><p class="mut" style="margin-top:0">Elle sera reliée à « '+esc(g.name)+' » dès que tu y ajoutes des chapitres.</p>'
     +fld('Nom','<input id="lsn" maxlength="40" '+ip+' autocomplete="off">')
     +'<div class="row" style="gap:12px;align-items:center;margin-top:10px"><label class="mut">Couleur <input id="lsc" type="color" value="'+COLS[(S.subjects||[]).length%COLS.length]+'"></label><button type="button" class="btn sm" id="lsi">Choisir une icône</button><span id="lsiv"></span></div>'
     +fld('Premier chapitre (facultatif)','<input id="lsch" maxlength="80" '+ip+' autocomplete="off">')
     +'<div class="row" style="margin-top:12px"><button class="btn pri" id="lsok">Créer la matière</button></div>');
    d.querySelector('#lsi').onclick=async()=>{const n=d.querySelector('#lsn').value.trim();const k=await window.iconPick(icon||(window.iconGuess?iconGuess(n):''),'Icône de la matière');if(k){icon=k;d.querySelector('#lsiv').innerHTML=window.iconSvg?iconSvg(k,22):''}};
    d.querySelector('#lsok').onclick=()=>{const n=d.querySelector('#lsn').value.trim(),col=d.querySelector('#lsc').value,cht=d.querySelector('#lsch').value.trim();
      if(!n){toast('Donne un nom à la matière');return}if(Object.values(SUBJ).some(v=>v.toLowerCase()===n.toLowerCase())){toast('Cette matière existe déjà');return}
      d.close();const sk='m'+uid();
      mut(()=>{(S.subjects=S.subjects||[]).push({k:sk,name:n,col,icon:icon||(window.iconGuess?iconGuess(n):'')});S.set.colors[sk]=col;syncSubjects();
        if(cht){const id='C'+uid();const c={id,s:SK2G[sk]||sk,n:0,t:cht,o:'',th:'',res:[],custom:1,ord:9999+S.custom.length};S.custom.push(c);CHS[id]=c;cst(id).s=sk;linkCh(id,gid)}},'Matière créée');
      toast('Matière « '+n+' » créée'+(cht?' avec son premier chapitre, relié à l’objectif':''));done()};
    setTimeout(()=>d.querySelector('#lsn').focus(),60);return}
  if(kind==='task'){const cats=(S.set.cats||[['Études']]).map(c=>c[0]);
    const d=dlg('<h2 style="margin-top:0">Nouvelle tâche</h2><p class="mut" style="margin-top:0">Reliée à « '+esc(g.name)+' ». Elle apparaît aussi dans le Calendrier et le Tableau de bord.</p>'
     +fld('Titre','<input id="ltt" maxlength="120" '+ip+' autocomplete="off">')
     +'<div class="grid g2">'+fld('Date (facultatif)','<input id="ltd" type="date" '+ip+'>')+fld('Heure (facultatif)','<input id="lth" type="time" '+ip+'>')+'</div>'
     +'<div class="grid g2">'+fld('Durée (min)','<input id="lte" type="number" min="5" step="5" value="30" '+ip+'>')+fld('Catégorie','<select id="ltc" '+ip+'>'+cats.map(c=>'<option'+((g.cat||'Études')===c?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>')+'</div>'
     +'<div class="row" style="margin-top:12px"><button class="btn pri" id="ltok">Créer la tâche</button></div>');
    d.querySelector('#ltok').onclick=()=>{const t=d.querySelector('#ltt').value.trim();if(!t){toast('Donne un titre à la tâche');return}
      const o={t,date:d.querySelector('#ltd').value,time:d.querySelector('#lth').value,est:+d.querySelector('#lte').value||30,cat:d.querySelector('#ltc').value,goal:gid};d.close();
      mut(()=>{S.tasks.push(newTask(o))},'Tâche créée');toast('Tâche créée et reliée');done()};
    setTimeout(()=>d.querySelector('#ltt').focus(),60);return}
  if(kind==='rout'){const T=window.ROUT_TPL||[];const DW=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
    const d=dlg('<h2 style="margin-top:0">Nouvelle routine</h2><p class="mut" style="margin-top:0">Reliée à « '+esc(g.name)+' ». Pars d’un modèle ou crée la tienne.</p><div id="lrm">'
     +T.map(t=>'<button type="button" class="btn" data-k="'+t.k+'" style="width:100%;justify-content:flex-start;text-align:left;margin:3px 0;display:flex;flex-direction:column;align-items:flex-start;gap:2px"><b>'+esc(t.name)+'</b><span class="mut" style="font-size:12px">'+esc(t.d)+'</span></button>').join('')+'</div>'
     +'<h3 style="margin:14px 0 0">Ou ta propre routine</h3>'+fld('Nom','<input id="lrn" maxlength="60" '+ip+' autocomplete="off">')
     +'<div class="grid g2">'+fld('Heure','<input id="lrt" type="time" '+ip+'>')+fld('Fréquence','<select id="lrf" '+ip+'><option value="daily">Chaque jour</option><option value="weekly">Certains jours</option></select>')+'</div>'
     +'<div id="lrd" class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px;display:none">'+[1,2,3,4,5,6,0].map(i=>'<label class="row" style="gap:4px"><input type="checkbox" value="'+i+'">'+DW[i]+'</label>').join('')+'</div>'
     +fld('Étapes (une par ligne, facultatif)','<textarea id="lrs" rows="3" '+ip+'></textarea>')
     +'<div class="row" style="margin-top:12px"><button class="btn pri" id="lrok">Créer la routine</button></div>');
    const mk=o=>{d.close();mut(()=>{S.routines.push(Object.assign({id:uid(),log:{},start:TODAY(),goal:gid},o))},'Routine créée');toast('Routine « '+o.name+' » créée et reliée');done()};
    d.querySelector('#lrf').onchange=e=>{d.querySelector('#lrd').style.display=e.target.value==='weekly'?'flex':'none'};
    d.querySelector('#lrm').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const t=T.find(x=>x.k===b.dataset.k);if(!t)return;mk({name:t.name,kind:t.k==='soir'?'evening':'',time:t.time,freq:t.freq,days:t.freq==='weekly'?t.days.slice():[0,1,2,3,4,5,6],steps:t.steps.map(x=>({id:uid(),t:x}))})};
    d.querySelector('#lrok').onclick=()=>{const n=d.querySelector('#lrn').value.trim();if(!n){toast('Donne un nom à la routine');return}const f=d.querySelector('#lrf').value;const days=f==='weekly'?[...d.querySelectorAll('#lrd input:checked')].map(i=>+i.value):[0,1,2,3,4,5,6];if(f==='weekly'&&!days.length){toast('Choisis au moins un jour');return}
      mk({name:n,time:d.querySelector('#lrt').value,freq:f,days,steps:d.querySelector('#lrs').value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>({id:uid(),t:x}))})};return}
};
})();

/* ---------- fiches de révision : tâche la veille, le soir même ou le lendemain du cours, ou rappel chaque soir ; rédaction possible avec l'IA ---------- */
(function(){
const src=id=>{const d=(S.docs||[]).filter(x=>x.ch===id).flatMap(x=>(x.pages||[]).filter(p=>p&&p.md).map(p=>p.md)).join('\n\n');const n=((S.cs||{})[id]||{}).n||'';return (d+(n?'\n\nNotes : '+n:'')).trim()};
window.ficheRow=function(id){const has=S.ficheTex&&S.ficheTex[id],lab=esc(chCode(id)+' '+chTitle(id));
  return `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><div class="grow" style="min-width:0">${line(S.fiche?.[id],`ficheTick('${jsa(id)}',this.checked)`,lab)}</div>${has?`<button type="button" class="btn sm" data-a="fichesee" data-id="${esc(id)}">Voir la fiche</button>`:''}${aiVisible()?`<button type="button" class="btn sm" data-a="fichegen" data-id="${esc(id)}">${has?'Refaire':'Rédiger avec l’IA'}</button>`:''}</div>`};
ACT.fichegen=async function(el){const id=el.dataset.id;
  if(!(window.aiAvailable&&aiAvailable())){if(await confirmDlg('Connecter l’IA ?','Pour rédiger une fiche, l’IA a besoin d’une clé Gemini gratuite. Tu peux la coller dans Paramètres.','Aller dans Paramètres'))__setView('set');return}
  const t=src(id);
  if(!t&&!await confirmDlg('Aucun cours pour ce chapitre','Il n’y a ni cours converti ni notes pour « '+chTitle(id)+' ». L’IA rédigera une fiche à partir du titre seulement : vérifie-la bien.','Continuer'))return;
  el.disabled=true;el.textContent='Rédaction…';
  try{const smp=await window.appSvc.use('sample');
    const P='Rédige une fiche de révision en LaTeX (contenu du document seulement, sans préambule) pour le chapitre « '+chTitle(id)+' » de la matière « '+(SUBJ[chSubjKey(id)]||'')+' ». Adapte-toi à la matière : définitions, notions clés, formules ou règles s’il y en a, méthodes, exemples courts, pièges fréquents. Utilise \\section, \\subsection, itemize et les maths en $…$ ou \\[…\\]. Reste concis : une à deux pages. '+(t?'Appuie-toi uniquement sur ce cours, sans rien inventer :\n\n'+t.slice(0,24000):'Il n’y a pas de cours fourni : reste sur l’essentiel et classique, sans détail douteux.');
    const r=await smp(P,{label:'Rédaction de la fiche LaTeX',effort:'medium'});const tex=String(r.text||'').replace(/^```(?:latex|tex)?\s*|\s*```$/g,'').trim();
    mut(()=>{(S.ficheTex??={})[id]={tex,at:Date.now(),src:!!t}},'Fiche rédigée');toast('Fiche rédigée : « Voir la fiche »');render()}
  catch(e){el.disabled=false;el.textContent='Rédiger avec l’IA';toast('Rédaction impossible : '+(e.message||e))}};
const toMd=tex=>tex.replace(/\\section\*?\{([^}]*)\}/g,'\n## $1\n').replace(/\\subsection\*?\{([^}]*)\}/g,'\n### $1\n').replace(/\\begin\{(itemize|enumerate)\}|\\end\{(itemize|enumerate)\}/g,'').replace(/^\s*\\item\s*/gm,'- ').replace(/\\textbf\{([^}]*)\}/g,'**$1**').replace(/\\emph\{([^}]*)\}|\\textit\{([^}]*)\}/g,'*$1$2*');
ACT.fichesee=function(el){const id=el.dataset.id,f=(S.ficheTex||{})[id];if(!f)return;
  const d=dlg('<h2 style="margin-top:0">Fiche : '+esc(chTitle(id))+'</h2>'+(f.src?'':'<p class="tiny mut">Rédigée à partir du titre seulement : à vérifier.</p>')+'<div class="tabs" style="margin-bottom:8px"><button class="tab on" data-v="v">Aperçu</button><button class="tab" data-v="s">Code LaTeX</button></div><div id="fsv" class="rich" style="max-height:60vh;overflow:auto"></div><pre id="fss" hidden style="max-height:60vh;overflow:auto;white-space:pre-wrap;font-size:12px"></pre><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="fdl">Télécharger le .tex</button><button class="btn" id="fcp">Copier</button></div>');
  d.style.width='min(760px,96vw)';const v=d.querySelector('#fsv'),c=d.querySelector('#fss');c.textContent=f.tex;try{rich(v,toMd(f.tex))}catch(e){v.textContent=f.tex}
  d.querySelectorAll('.tabs .tab').forEach(b=>b.onclick=()=>{d.querySelectorAll('.tabs .tab').forEach(x=>x.classList.toggle('on',x===b));v.hidden=b.dataset.v!=='v';c.hidden=b.dataset.v!=='s'});
  d.querySelector('#fcp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(f.tex).then(()=>toast('Code copié'),()=>toast('Copie impossible'))};
  d.querySelector('#fdl').onclick=async()=>{try{const dl=await window.appSvc.use('downloads');await dl.save({filename:'fiche-'+chTitle(id).replace(/[^\wÀ-ÿ-]+/g,'-')+'.tex',data:'\\documentclass[11pt]{article}\n\\usepackage[utf8]{inputenc}\n\\usepackage[T1]{fontenc}\n\\usepackage[french]{babel}\n\\usepackage{amsmath,amssymb}\n\\begin{document}\n'+f.tex+'\n\\end{document}\n'})}catch(e){toast('Téléchargement impossible')}}};
/* rappel du soir (option « chaque soir ») : une ligne à cocher par jour, avec ce que la personne a choisi */
const TODO={fc:'faire tes flashcards',ia:'générer tes fiches avec l’IA',ecrire:'écrire tes fiches'};
const todoOf=()=>{const a=(S.set.fichesTodo||[]).filter(k=>TODO[k]&&(k!=='ia'||aiVisible()));return a.length?a:['ecrire']};
window.ficheSoirRow=function(d){const a=todoOf(),txt=a.map(k=>TODO[k]),lab='Ce soir : '+(txt.length>1?txt.slice(0,-1).join(', ')+' et '+txt[txt.length-1]:txt[0]);
  return `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><div class="grow" style="min-width:0">${line(S.ficheSoir?.[d],`ficheSoirTick('${jsa(d)}',this.checked)`,esc(lab))}</div>${a.includes('fc')?`<button type="button" class="btn sm" data-a="fichefc">Ouvrir les flashcards</button>`:''}</div>`};
window.ficheSoirTick=(d,on)=>mut(()=>{(S.ficheSoir??={})[d]=on},'Fiches du soir');
ACT.fichefc=()=>__setView('anki');
/* réglage dans Paramètres */
const WHEN=[['veille','La veille du cours'],['soir','Le soir même du cours'],['lendemain','Le lendemain du cours'],['jour','Un rappel chaque soir']];
const sv=VIEWS.set;VIEWS.set=function(){const h=sv.apply(this,arguments),w=S.set.fichesWhen||'veille',td=S.set.fichesTodo||['ecrire'];
  const opts=[['fc','Faire mes flashcards'],...(aiVisible()?[['ia','Générer mes fiches avec l’IA']]:[]),['ecrire','Écrire mes fiches moi-même']];
  const card=`<div class="card"><h2>Fiches de révision</h2><label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-a="fichesopt" ${S.set.fiches?'checked':''} style="width:20px;height:20px;flex:none;margin-top:2px"><span>Ajouter une tâche pour préparer mes fiches<br><span class="tiny mut">Elle apparaît dans « À faire aujourd’hui », le Planning et le Calendrier. Tu peux la cocher, la déplacer à un autre jour, et, si l’IA est connectée, faire rédiger une fiche en LaTeX à partir du cours converti du chapitre.</span></span></label>
  ${S.set.fiches?`<div class="grid" style="gap:12px;margin-top:12px">${fld('Quand préparer tes fiches ?',sel('fichesWhen',WHEN,w,'data-c="fichewhen" aria-label="Quand préparer tes fiches"'))}
  ${w==='jour'?`<div class="f" style="display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--fg2)">Chaque soir, me rappeler de :${opts.map(([k,l])=>`<label style="display:flex;gap:10px;align-items:center;font-size:14px;color:var(--fg)"><input type="checkbox" data-c="fichetodo" data-k="${k}" ${td.includes(k)?'checked':''} style="width:20px;height:20px">${l}</label>`).join('')}<span class="tiny mut">Le rappel apparaît tous les soirs, avec les cours du jour s’il y en a.</span></div>`:''}</div>`:''}</div>`;
  const i=h.lastIndexOf('<div class="card"><h2>Questionnaire et effacement</h2>');return i>0?h.slice(0,i)+card+h.slice(i):h+card};
ACT.fichesopt=el=>{mut(()=>{S.set.fiches=el.checked},el.checked?'Fiches activées':'Fiches désactivées');render()};
CHG.fichewhen=el=>mut(()=>{S.set.fichesWhen=el.value},'Moment des fiches');
CHG.fichetodo=el=>{const k=el.dataset.k;let a=(S.set.fichesTodo||['ecrire']).filter(x=>x!==k);if(el.checked)a.push(k);if(!a.length){toast('Garde au moins un rappel');el.checked=true;return}mut(()=>{S.set.fichesTodo=a},'Rappel des fiches')};
})();


