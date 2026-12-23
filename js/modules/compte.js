/* ---------- Mon compte : connexion Google et sauvegarde Drive, depuis le menu ---------- */
(function(){
const st=document.createElement('style');st.textContent=`
.brandrow{display:flex;align-items:flex-start;justify-content:space-between;gap:4px}
.brandrow .brand{flex:1;min-width:0}
.acct{flex:none;width:36px;height:36px;margin:2px 6px 0 0;border-radius:18px;border:.5px solid var(--line);background:var(--bg3);color:var(--fg);display:grid;place-items:center;cursor:pointer;padding:0}
.acct.on{background:var(--ink);color:var(--onink)}
.acct:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
@media(max-width:1000px){.brandrow{justify-content:center}.brandrow .brand{display:none}.acct{margin:0 0 8px}}
@media(max-width:640px){.brandrow{position:fixed;top:max(8px,env(safe-area-inset-top));right:8px;z-index:30}.acct{margin:0;background:color-mix(in srgb,var(--bg2) 80%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}}
`;document.head.append(st);
let d=null;
function refreshBtn(){const b=document.querySelector('.acct');if(b)b.classList.toggle('on',!!(window.driveLinked&&driveLinked()))}
const _r=window.render;window.render=function(){_r();refreshBtn()};
function panel(msg){window.__acctMsg=msg||'';if(typeof __getView==='function'&&__getView()==='acct')render();else __setView('acct')}
VIEWS.acct=function(){const msg=window.__acctMsg||'';window.__acctMsg='';
  const P=getProfile()||{},A=P.A||{};const en=window.driveEnabled&&driveEnabled(),lk=en&&driveLinked(),rd=en&&driveReady();
  const minor=A['1.2']==='Moins de 15 ans';if(window.driveWarm&&en)driveWarm();
  const name=(S.set.userName||A['1.1']||'').trim();
  const row=(l,v)=>v?'<div class="acrow"><span class="mut">'+esc(l)+'</span><b>'+esc(v)+'</b></div>':'';
  const subs=(S.subjects||[]).map(x=>x.name).filter(Boolean);
  let h='<div class="top"><div><h1>Mon compte</h1><div class="sub">Ces informations viennent de ton questionnaire et restent sur cet appareil.</div></div></div>';
  h+='<div class="card acme"><div class="acav" aria-hidden="true">'+esc((name||'?').slice(0,1).toUpperCase())+'</div><div class="grow"><h2 style="margin:0">'+esc(name||'Sans nom')+'</h2>'
   +'<div class="acgrid">'+row('Âge',A['1.2'])+row('Situation',A['1.3'])+row('Niveau',typeof A['2.1']==='string'?A['2.1']:'')+row('Filière',typeof A['2.2']==='string'?A['2.2']:(Array.isArray(A['2.2'])?A['2.2'].join(', '):''))+row('Matières',subs.join(', '))+row('Objectif principal',A['3.1'])+row('Parties utilisées',(S.set.zones||[]).join(', '))+'</div>'
   +'<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn" data-a="acname">Changer mon nom</button><button class="btn" data-a="go" data-v="set">Paramètres</button></div></div></div>';
  h+='<div class="card"><h2 style="margin-top:0">Connexion</h2>';
  if(minor)h+='<p class="mut">Les fonctions en ligne (connexion Google, sauvegarde Drive) sont proposées à partir de 15 ans. Tes données restent sur cet appareil : exporte un fichier de sauvegarde dans Paramètres.</p>';
  else if(!en)h+='<p class="mut">La connexion Google n’est pas disponible pour le moment. Tes données restent sur cet appareil : exporte un fichier de sauvegarde dans Paramètres.</p>';
  else if(!lk)h+='<p class="mut">Aucun compte Google n’est connecté. Te connecter garde une copie privée de ton espace dans ton Google Drive : tu le retrouves après avoir vidé ton navigateur ou sur un autre appareil. L’appli ne lit aucun autre fichier.</p><p class="mut" id="acst" role="status">'+esc(msg)+'</p><button class="btn pri" data-a="acctlink">Se connecter avec Google</button>';
  else{const em=window.driveEmail&&driveEmail();
    h+='<p style="margin:0 0 4px"><b>'+(em?esc(em):'Compte Google connecté')+'</b></p><p class="mut" id="acst" role="status">'+esc(msg||(rd?(window.__driveStatus||'Sauvegarde automatique active.'):'En pause : reconnecte-toi pour reprendre la sauvegarde.'))+'</p>'
     +'<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-a="acctnow">'+(rd?'Sauvegarder maintenant':'Se reconnecter')+'</button><button class="btn" data-a="acctrestore">Restaurer depuis le Drive</button><button class="btn bad" data-a="acctout">Se déconnecter</button><button class="btn bad" data-a="acctwipe">Supprimer ma copie Drive</button></div>';
    if(!em&&rd&&window.driveWho)setTimeout(()=>driveWho().then(()=>{if(__getView()==='acct')render()}).catch(()=>{}),0)}
  return h+'</div>'};
ACT.acname=function(){const d=dlg('<h2 style="margin-top:0">Ton nom</h2><input id="acn" value="'+esc(S.set.userName||'')+'" maxlength="40" style="width:100%;padding:10px" aria-label="Nom"><div class="row" style="margin-top:12px"><button class="btn pri" id="acnok">Enregistrer</button></div>');
  const i=d.querySelector('#acn');setTimeout(()=>i.focus(),50);d.querySelector('#acnok').onclick=()=>{const n=i.value.trim().slice(0,40);d.close();mut(()=>{S.set.userName=n},'Nom modifié');const p=getProfile()||{};p.A=p.A||{};p.A['1.1']=n;setProfile(p)}};
{const s2=document.createElement('style');s2.textContent='.acme{display:flex;gap:18px;align-items:flex-start}.acav{width:64px;height:64px;border-radius:32px;background:var(--ac);color:var(--onac);display:grid;place-items:center;font-size:28px;font-weight:600;flex:none}.acgrid{display:grid;gap:6px;margin-top:10px}.acrow{display:grid;grid-template-columns:150px 1fr;gap:12px}.acrow b{font-weight:500}@media(max-width:640px){.acme{flex-direction:column}.acrow{grid-template-columns:1fr;gap:0}}';document.head.append(s2)}
window.__acctPanel=panel;
ACT.acct=()=>panel();
const say=t=>{const m=document.getElementById('acst');if(m)m.textContent=t};
ACT.acctlink=async function(){say('Connexion…');
  try{const r=await driveLink();
    if(r.remote){const when=r.remote.date?new Date(r.remote.date).toLocaleString('fr-FR'):'date inconnue';
      if(await confirmDlg('Une sauvegarde existe déjà dans ton Drive','Sauvegarde du '+when+'. La restaurer remplace tes données actuelles sur cet appareil. Sinon, la sauvegarde de cet appareil remplacera celle du Drive.','Restaurer celle du Drive')){driveRestoreApply(r.remote);return}
      await drivePush()}
    toast('Google Drive connecté');try{await driveWho()}catch(_){}render();panel()}
  catch(e){say(e.message||'Connexion impossible')}};
ACT.acctnow=async function(){say('Sauvegarde…');try{if(!driveReady())await driveSignIn(true);await drivePush();render();panel()}catch(e){say(e.message||'Échec')}};
ACT.acctrestore=async function(){say('Recherche de la sauvegarde…');
  try{if(!driveReady())await driveSignIn(true);const r=await drivePull();
    if(!r){say('Aucune sauvegarde sur ce Drive');return}
    const when=r.date?new Date(r.date).toLocaleString('fr-FR'):'date inconnue';
    if(await confirmDlg('Restaurer la sauvegarde du Drive ?','Sauvegarde du '+when+'. Elle remplace tes données actuelles sur cet appareil.','Restaurer')){driveRestoreApply(r)}else panel()}
  catch(e){say(e.message||'Échec')}};
ACT.acctout=function(){driveUnlink();toast('Google Drive déconnecté (ta copie reste dans le Drive)');render();panel()};
ACT.acctwipe=async function(){if(!await confirmDlg('Supprimer ta copie sur Google Drive ?','La sauvegarde et ses fichiers seront effacés de ton Drive. Tes données sur cet appareil restent.','Supprimer'))return;
  try{if(!driveReady())await driveSignIn(true);await driveDeleteCopy();toast('Copie Drive supprimée');render();panel()}catch(e){say(e.message||'Échec')}};
ACT.acctset=function(){__setView('set')};
})();

