/* Une seule page « Tâches » : toutes, études, perso, pro. Perso et Pro gardent leur vue par jour et leurs ressources. */
(function(){
'use strict';
const Z=[['','Toutes'],['etu','Études'],['perso','Perso'],['pro','Pro']];
const list=VIEWS.tasks;
const T=()=>tab.tasks||(tab.tasks={f:{cat:'',prio:'',st:'open',q:'',k:''}});
VIEWS.tasks=function(){const t=T();if(t.z&&!zoneOn(t.z))t.z='';
  const bar=`<div style="margin-bottom:10px"><div class="tabs" role="group" aria-label="Quelles tâches">${Z.filter(z=>!z[0]||zoneOn(z[0])).map(([k,l])=>`<button class="tab ${(t.z||'')===k?'on':''}" data-a="tzone" data-v="${k}" aria-pressed="${(t.z||'')===k}">${l}</button>`).join('')}</div></div>`;
  if(t.z==='perso'||t.z==='pro'){const h=vSpace(t.z),i=h.indexOf('<div class="tabs">');
    return`<div class="top"><div><h1>Tâches</h1><div class="sub">${t.z==='pro'?'Pro : tâches, ressources et stages':'Perso : tâches et ressources'}</div></div><div class="row">${t.z==='pro'?'<button class="btn" data-a="go" data-v="stage">Stages</button>':''}</div></div>${bar}`+h.slice(i).replace('>Tâches</button>','>Par jour</button>')}
  const h=list(),i=h.indexOf('<div class="card flat"');return h.slice(0,i)+bar+h.slice(i)};
ACT.tzone=el=>{T().z=el.dataset.v;view='tasks';render()};
/* anciens liens (cerveau, raccourcis, visite) : Perso et Pro ouvrent le bon onglet */
const r0=render;render=function(){if(S){
    if(view==='perso'||view==='pro'){T().z=view;view='tasks'}else if(view==='routs')view='rout';
    if(S.set.navV!==2){S.set.navV=2;S.set.hide=(S.set.hide||[]).filter(x=>!['tasks','perso','pro','routs'].includes(x))}}
  return r0.apply(this,arguments)};
})();
