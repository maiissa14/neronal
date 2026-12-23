/* ---------- Flashcards : importer des cartes (texte, CSV, collage) ---------- */
(function(){
const IMP={txt:'',set:'Import'};
const EX="Capitale de la France >>> Paris\nDérivée de $x^2$ >>> $2x$\nÉnergie cinétique >>> $E_c = \\frac{1}{2} m v^2$";
const EX2="Qu’est-ce qu’une fonction convexe ?\n>>>\nUne fonction dont le graphe est sous ses cordes :\n$f(tx+(1-t)y) \\le t f(x) + (1-t) f(y)$\n***\nThéorème de Pythagore\n>>>\nDans un triangle rectangle, $a^2 + b^2 = c^2$.\n***";
function parse(t){
  const cards=[],errs=[];t=String(t||'').replace(/\r/g,'').replace(/^﻿/,'');
  if(/>>>/.test(t))return parseNew(t);
  const L=t.split('\n');
  const block=L.some(l=>/^\s*(-|---)\s*$/.test(l));
  if(block){
    let cur=[],n0=1;const flush=(end)=>{if(!cur.some(x=>x.trim()))return;
      const i=cur.findIndex(x=>/^\s*[\/|]\s*$/.test(x));let q,a;
      if(i>=0){q=cur.slice(0,i).join('\n').trim();a=cur.slice(i+1).join('\n').trim()}
      else{const j=cur.findIndex(x=>/\s[\/|]\s/.test(x));if(j>=0){const m=cur[j].split(/\s[\/|]\s(.*)/s);q=(cur.slice(0,j).concat(m[0])).join('\n').trim();a=[m[1]].concat(cur.slice(j+1)).join('\n').trim()}}
      if(q&&a)cards.push({q,a});else errs.push('Ligne '+n0+' : carte incomplète (il faut un recto, un « / » et un verso)')};
    L.forEach((l,k)=>{if(/^\s*(-|---)\s*$/.test(l)){flush();cur=[];n0=k+2}else{if(!cur.some(x=>x.trim()))n0=k+1;cur.push(l)}});flush();
  }else{
    L.forEach((l,k)=>{if(!l.trim())return;let m=l.split(/\s[\/|]\s(.*)/s);
      if(m.length<2)m=l.split(/\t(.*)/s);if(m.length<2&&/;/.test(l))m=l.split(/;(.*)/s);
      const q=(m[0]||'').trim().replace(/^"|"$/g,''),a=(m[1]||'').trim().replace(/^"|"$/g,'');
      if(q&&a)cards.push({q,a});else errs.push('Ligne '+(k+1)+' : pas de « >>> » entre le recto et le verso → « '+l.slice(0,50)+(l.length>50?'…':'')+' »')})}
  return{cards,errs}}
/* format sans conflit avec LaTeX : « >>> » entre recto et verso, « *** » seul sur une ligne entre deux cartes */
function parseNew(t){const cards=[],errs=[];const L=t.split('\n');let blocks=[],cur=[],n0=1;
  const multi=L.some(l=>/^\s*\*\*\*\s*$/.test(l));
  if(multi){L.forEach((l,k)=>{if(/^\s*\*\*\*\s*$/.test(l)){blocks.push([n0,cur.join('\n')]);cur=[];n0=k+2}else{if(!cur.length&&!l.trim())n0=k+2;cur.push(l)}});blocks.push([n0,cur.join('\n')])}
  else L.forEach((l,k)=>blocks.push([k+1,l]));
  blocks.forEach(([n,b])=>{if(!b.trim())return;const i=b.indexOf('>>>');
    if(i<0){errs.push('Ligne '+n+' : pas de « >>> » entre le recto et le verso → « '+b.trim().slice(0,50)+(b.trim().length>50?'…':'')+' »');return}
    const q=b.slice(0,i).trim(),a=b.slice(i+3).trim();if(q&&a)cards.push({q,a});else errs.push('Ligne '+n+' : carte incomplète (il faut un recto, « >>> » et un verso)')});
  return{cards,errs}}
function prev(){const el=document.getElementById('impprev');if(!el)return;const r=parse(IMP.txt),ch=ankiCh;
  const ok=r.cards.length>0&&!!ch;
  el.innerHTML=(IMP.txt.trim()?`<p><b>${r.cards.length}</b> carte(s) reconnue(s)${r.errs.length?`, <b>${r.errs.length}</b> ligne(s) à corriger`:''}.</p>`:'<p class="mut">Colle du texte ou choisis un fichier : l’aperçu apparaît ici.</p>')
   +(r.errs.length?`<div class="warn" style="margin:6px 0">${r.errs.slice(0,8).map(esc).join('<br>')}${r.errs.length>8?'<br>… et '+(r.errs.length-8)+' autre(s)':''}</div>`:'')
   +(r.cards.length?`<div style="max-height:260px;overflow:auto;border:.5px solid var(--line);border-radius:10px"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th style="text-align:left;padding:6px 8px">Recto</th><th style="text-align:left;padding:6px 8px">Verso</th></tr>${r.cards.slice(0,50).map(c=>`<tr style="border-top:.5px solid var(--line)"><td class="imprich" data-t="${esc(c.q)}" style="padding:6px 8px;vertical-align:top">${esc(c.q)}</td><td class="imprich" data-t="${esc(c.a)}" style="padding:6px 8px;vertical-align:top">${esc(c.a)}</td></tr>`).join('')}</table></div>${r.cards.length>50?`<p class="mut">Aperçu des 50 premières cartes sur ${r.cards.length}.</p>`:''}`:'')
   +`<div class="row" style="margin-top:10px;gap:8px"><button class="btn pri" ${ok?'':'disabled'} onclick="__imp.go()">Importer ${r.cards.length||''} carte(s)</button><button class="btn" onclick="__imp.clear()">Effacer</button></div>`
   +(!ch&&r.cards.length?'<p class="mut">Choisis d’abord le chapitre où ranger les cartes.</p><p class="tiny mut">Le nom du groupe sert à trier les cartes d’un même chapitre, par exemple « Vocabulaire » et « Dates ». Sans nom, elles vont dans le groupe « Import ».</p>':'');
  try{el.querySelectorAll('.imprich').forEach(td=>rich(td,td.dataset.t))}catch(e){}}
window.__imp={
  input(v){IMP.txt=v;prev()},set(v){IMP.set=v.trim()||'Import'},ch(v){ankiCh=pickCh(v)||'';prev()},
  clear(){IMP.txt='';const t=document.getElementById('imptxt');if(t)t.value='';prev()},
  async file(inp){const f=inp.files[0];if(!f)return;if(f.size>2e6){toast('Fichier trop gros (2 Mo maximum)');return}
    let t=await f.text();IMP.txt=t;const el=document.getElementById('imptxt');if(el)el.value=t;inp.value='';prev()},
  newch(){const t=(document.getElementById('impnt').value||'').trim(),sk=document.getElementById('impns').value;if(!t){toast('Donne un titre au chapitre');return}
    const id='C'+uid();mut(()=>{const c={id,s:SK2G[sk],n:0,t,o:'',th:'',res:[],custom:1,ord:9999+S.custom.length};S.custom.push(c);CHS[id]=c;cst(id).s=sk},'Nouveau chapitre');ankiCh=id;render()},
  copy(){navigator.clipboard&&navigator.clipboard.writeText(EX).then(()=>toast('Exemple copié'),()=>{})},
  model(){const b=new Blob(['﻿'+EX2.replace(/\n/g,'\r\n')],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='modele-flashcards.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
  go(){const r=parse(IMP.txt);if(!r.cards.length||!ankiCh)return;const ch=ankiCh,set=IMP.set||'Import';
    mut(()=>{((S.cards??={})[ch]??=[]).push(...r.cards.map(c=>({q:c.q,a:c.a,set,cat:'',p:0,doc:''})))},r.cards.length+' flashcard(s) importée(s)');
    toast(r.cards.length+' carte(s) ajoutée(s) dans « '+chTitle(ch)+' »');IMP.txt='';tab.anki.t='cards';render()}};
window.__EX=typeof EX==='string'?EX:'';window.fcImport=function(){window.__EX=EX;
  return `<div class="card"><h2>Importer des flashcards</h2>
  <p class="mut" style="margin-top:0">Pas besoin d’IA : écris tes cartes dans un fichier texte (.txt, .csv ou .md) ou colle-les ici. Chaque carte a un <b>recto</b> et un <b>verso</b> séparés par <b>« >>> »</b> (trois chevrons). Ce symbole n’apparaît ni dans les formules LaTeX ni dans les cours : tu peux écrire librement des /, des - et des formules comme <code>$\\frac{a}{b}$</code>.</p>
  <div class="q"><b>Format simple : une carte par ligne</b><pre style="white-space:pre-wrap;margin:6px 0">${esc(EX)}</pre>
  <b>Format long : plusieurs lignes par carte</b><p class="mut" style="margin:4px 0">Mets « >>> » seul sur une ligne entre le recto et le verso, et « *** » (trois étoiles) seul sur une ligne pour passer à la carte suivante. Les formules s’écrivent en LaTeX entre $…$ (ou $$…$$ pour une formule centrée) et s’affichent dans les cartes.</p><pre style="white-space:pre-wrap;margin:6px 0">${esc(EX2)}</pre>
  <p class="mut" style="margin:10px 0 4px">Pour t’aider à démarrer :</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" onclick="var t=document.getElementById('imptxt');t.value=window.__EX;__imp.input(window.__EX);t.scrollIntoView({block:'center'})">Essayer avec cet exemple</button><button class="btn" onclick="__imp.copy()">Copier l’exemple (à coller dans ton fichier)</button><button class="btn" onclick="__imp.model()">Télécharger un fichier modèle</button></div><p class="tiny mut" style="margin:6px 0 0">« Essayer » remplit la zone 2 plus bas pour voir l’aperçu tout de suite. « Copier » met l’exemple dans ton presse-papiers pour le coller dans ton propre fichier.</p></div></div>
  <div class="card"><p><b>1. Le chapitre</b> où ranger les cartes</p>${chList()}<div class="row" style="gap:8px;flex-wrap:wrap"><input list="chl" placeholder="Chercher un chapitre" value="${esc(ankiCh?chCode(ankiCh)+' '+chTitle(ankiCh):'')}" style="flex:1;min-width:200px;padding:9px" onchange="__imp.ch(this.value)"><label style="display:flex;flex-direction:column;gap:2px;width:220px"><span class="tiny mut">Nom du groupe de cartes (facultatif)</span><input placeholder="Ex. Vocabulaire, Dates" value="${esc(IMP.set)}" style="padding:9px" onchange="__imp.set(this.value)" aria-label="Nom du groupe de cartes"></label></div><div class="row" style="gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap"><span class="mut sm">Pas de chapitre qui convient ?</span><button class="btn" onclick="__imp.newch()">+ Créer un chapitre</button></div>
  <p style="margin-top:14px"><b>2. Tes cartes</b> : colle du texte ou choisis un fichier</p>
  <textarea id="imptxt" rows="8" style="width:100%;padding:10px;box-sizing:border-box" placeholder="Recto >>> Verso" oninput="__imp.input(this.value)">${esc(IMP.txt)}</textarea>
  <div class="row" style="margin-top:8px"><label class="btn">Choisir un fichier<input type="file" accept=".txt,.csv,.md,.markdown,text/plain,text/csv" hidden onchange="__imp.file(this)"></label></div>
  <p style="margin-top:14px"><b>3. Aperçu</b></p><div id="impprev"></div></div>`}
})();


