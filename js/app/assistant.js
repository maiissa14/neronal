'use strict';
/* ===== Assistant ===== */
let PROP=null,SAMPLE=null,CHATBUSY=false;
function aiContext(){
  const t=TODAY();
  const late=allIds().filter(id=>planned(id)&&planned(id)<t&&!isDone(id)).map(id=>id+' '+chCode(id)+' '+chTitle(id)+' ('+planned(id)+')').slice(0,40);
  const next=Array.from({length:10},(_,i)=>addD(t,i)).map(d=>d+': '+allIds().filter(id=>planned(id)===d).map(id=>id+' '+chCode(id)).join(', '));
  return JSON.stringify({aujourdhui:t,parJour:S.set.perDay,retards:late,prochains:next,echeances:S.deadlines.filter(d=>d.date&&d.date>=t).sort((a,b)=>a.date<b.date?-1:1).slice(0,10).map(d=>[d.t,d.date,d.rel]),tachesOuvertes:S.tasks.filter(x=>x.status!=='done').slice(0,20).map(x=>[x.id,x.t,x.date]),revisionsDues:dueReviews().length,progression:progress(),memoire:S.mem.map(m=>m.t),instructions:S.instr.map(m=>m.t)});
}
function analyze(kind){
  const t=TODAY();const ch=[];let title='',note='';
  if(kind==='late'){
    title='Replanifier les chapitres en retard';
    const late=allIds().filter(id=>planned(id)&&planned(id)<t&&!isDone(id)).sort((a,b)=>planned(a)<planned(b)?-1:1);
    // place on days with free capacity starting today
    const load={};allIds().forEach(id=>{const d=planned(id);if(d&&d>=t)load[d]=(load[d]||0)+1});
    let d=t;const cx=PLAN.ctx(S),full=x=>isPause(x)||(load[x]||0)>=PLAN.cap(S,x,cx);
    for(const id of late){for(let i=0;i<800&&full(d);i++)d=addD(d,1);if(full(d))break;load[d]=(load[d]||0)+1;PLAN.add(cx,S,d);ch.push({k:'chdate',id,to:d})}
    note=late.length?`${late.length} chapitre(s) placés sur les premiers jours qui ont de la place selon ton temps disponible (${S.set.perDay} par jour au plus). Les chapitres déjà planifiés ne bougent pas.`:'Aucun chapitre en retard.';
  }else if(kind==='over'){
    title='Alléger les journées chargées';
    const by={};allIds().forEach(id=>{const d=planned(id);if(d&&d>=t&&!isDone(id))(by[d]=by[d]||[]).push(id)});
    const cx=PLAN.ctx(S),load={};Object.keys(by).forEach(d=>load[d]=by[d].length);
    for(const d of Object.keys(by).sort()){
      while(by[d].length>PLAN.cap(S,d,cx)){let x=addD(d,1);for(let i=0;i<800&&(isPause(x)||(load[x]||0)>=PLAN.cap(S,x,cx));i++)x=addD(x,1);if(isPause(x)||(load[x]||0)>=PLAN.cap(S,x,cx))break;const id=by[d].pop();load[d]--;load[x]=(load[x]||0)+1;(by[x]=by[x]||[]).push(id);ch.push({k:'chdate',id,to:x})}
    }
    note=ch.length?`${ch.length} chapitre(s) déplacés vers le premier jour avec de la place.`:'Aucune journée ne dépasse ton temps disponible.';
  }else if(kind==='neglect'){
    title='Matières délaissées';
    const rows=SUBJ_ORDER.slice(0,4).map(g=>{const p=progress(id=>CHS[id].s===g);const mins=S.sessions.filter(s=>s.done&&s.cid&&CHS[s.cid]&&CHS[s.cid].s===g&&s.date>=addD(t,-14)).reduce((a,s)=>a+(s.real||s.dur||0),0);return{g,p:pct(p.done,p.n),mins}});
    rows.sort((a,b)=>a.mins-b.mins);note=rows.map(r=>`${r.g==='pc'?'Physique-chimie':SUBJ[r.g]} : ${Math.round(r.p)} % terminé, ${dur(r.mins)} sur 14 jours`).join('\n')+`\n\nLa matière la moins travaillée récemment est ${rows[0].g==='pc'?'la physique-chimie':SUBJ[rows[0].g]}.`;
  }else if(kind==='rev'){
    title='Révisions espacées';const dr=dueReviews();
    note=dr.length?dr.length+' révision(s) due(s) : '+dr.slice(0,12).map(r=>chCode(r.id)+' J'+r.d).join(', ')+'.':'Aucune révision due.';
    dr.slice(0,12).forEach((r,i)=>ch.push({k:'task',t:'Réviser '+chCode(r.id)+' '+chTitle(r.id)+' (J'+r.d+')',date:addD(t,Math.floor(i/3)),est:30}));
  }
  PROP={title,note,ch:ch.map(c=>({...c,on:true}))};render();
}
function applyProp(){
  const sel=PROP.ch.filter(c=>c.on);
  mut(()=>{sel.forEach(c=>{
    if(c.k==='chdate'&&CHS[c.id])cst(c.id).d=c.to;
    else if(c.k==='taskdate'){const x=S.tasks.find(q=>q.id===c.id);if(x){if(x.date)x.rep=(x.rep||0)+1;x.date=c.to}}
    else if(c.k==='task')S.tasks.push(newTask({t:c.t,date:c.date,est:c.est||30,time:c.time||'',cat:c.cat||'Études'}));
    else if(c.k==='event')S.events.push({id:uid(),t:c.t,type:'event',date:c.date,start:c.start||'',end:c.end||'',cat:'Études',notes:''});
    else if(c.k==='deadline')S.deadlines.push({id:uid(),t:c.t,date:c.date,time:'',end:'',rel:'estimated',goal:'',notes:'',cat:'Études'});
    else if(c.k==='mem')S.mem.push({id:uid(),t:c.t});
  })},'Assistant : '+PROP.title);
  PROP=null;toast(sel.length+' modification(s) appliquées','undo');
}
function propHTML(){
  if(!PROP)return'';
  return`<div class="card" style="margin-top:12px"><h2>${esc(PROP.title||'Proposition')}</h2><div class="mut" style="white-space:pre-wrap">${esc(PROP.note)}</div>
  ${PROP.ch.map((c,i)=>`<label class="li" style="cursor:pointer"><input type="checkbox" data-c="propsel" data-i="${i}" ${c.on?'checked':''}><span class="tt">${c.k==='chdate'?`<span class="cid" style="background:${chCol(c.id)}">${chCode(c.id)}</span> ${esc(chTitle(c.id))} : ${planned(c.id)?fmt(planned(c.id)):'non planifié'} → <b>${fmt(c.to)}</b>`:c.k==='taskdate'?'Tâche : '+esc((S.tasks.find(q=>q.id===c.id)||{}).t||'')+' → <b>'+fmt(c.to)+'</b>'+(c.why?' <span class="tag">'+esc(c.why)+'</span>':''):c.k==='mem'?'Retenir : '+esc(c.t):(c.k==='task'?'Tâche':c.k==='event'?'Événement':'Échéance')+' : '+esc(c.t)+' · '+fmt(c.date)}</span></label>`).join('')}
  <div class="row" style="margin-top:12px">${PROP.ch.length?'<button class="btn pri" data-a="propok">Appliquer la sélection</button>':''}<button class="btn" data-a="propno">${PROP.ch.length?'Refuser':'Fermer'}</button></div></div>`}
function chatHTML(){
  return`<div class="chat" id="chat">${S.chat.filter(m=>!m.live||CHATBUSY).slice(-30).map((m,i,L)=>`<div class="msg ${m.r==='u'?'u':'a'}${m.live?' live':''}">${esc(m.t)}${m.retry&&i===L.length-1?`<div style="margin-top:6px"><button class="btn sm" data-a="chatretry">Réessayer</button></div>`:''}</div>`).join('')||'<div class="mut sm">Pose une question ou demande une réorganisation. Je propose, tu valides : rien ne change sans ton accord.</div>'}${CHATBUSY?'<div class="msg a">…</div>':''}</div>
  <div class="row nw" style="margin-top:8px"><input type="text" id="chatin" class="grow" placeholder="Ex. : décale la thermo de 3 jours"><button class="btn pri" data-a="send">Envoyer</button></div>
  <div class="tiny" style="margin-top:4px">${SAMPLE===false?'Chat indisponible : connecte l’IA dans Paramètres. Les analyses locales ci-dessus restent utilisables.':'Le chat utilise Gemini avec ta clé : n’envoie pas de données sensibles.'}</div>`}
function vAi(){
  return`<div class="top"><div><h1>Assistant</h1><div class="sub">Il analyse ton planning et propose. Tu acceptes ou tu refuses chaque modification.</div></div></div>
  <div class="grid g2"><div class="card"><h2>Analyses rapides</h2><div class="row"><button class="btn" data-a="an" data-v="late">Replanifier les retards</button><button class="btn" data-a="an" data-v="over">Alléger les journées chargées</button><button class="btn" data-a="an" data-v="neglect">Matières délaissées</button><button class="btn" data-a="an" data-v="rev">Révisions à placer</button></div>${propHTML()}</div>
  <div class="card"><h2>Discussion</h2>${chatHTML()}</div>
  <div class="card"><h2>Mémoire</h2><div class="tiny">Ce que l’assistant doit se rappeler de toi. Tu peux tout modifier ou retirer.</div>${S.mem.map(m=>`<div class="li"><span class="tt">${esc(m.t)}</span><button class="btn sm ghost bad" data-a="delmem" data-id="${m.id}">Retirer</button></div>`).join('')||'<div class="mut sm">Vide.</div>'}<div class="row" style="margin-top:8px"><input type="text" id="memin" class="grow" placeholder="Ex. : je préfère travailler les maths le matin"><button class="btn sm" data-a="addmem">Ajouter</button></div></div>
  <div class="card"><h2>Instructions permanentes</h2><div class="tiny">Règles que l’assistant applique à chaque réponse.</div>${S.instr.map(m=>`<div class="li"><span class="tt">${esc(m.t)}</span><button class="btn sm ghost bad" data-a="delinstr" data-id="${m.id}">Retirer</button></div>`).join('')||'<div class="mut sm">Aucune.</div>'}<div class="row" style="margin-top:8px"><input type="text" id="instin" class="grow" placeholder="Ex. : ne jamais planifier après 22h"><button class="btn sm" data-a="addinstr">Ajouter</button></div></div></div>`}
async function getSample(){
  if(SAMPLE!==null&&SAMPLE!==undefined)return SAMPLE;
  try{const c=window.appSvc&&await window.appSvc.use('sample');SAMPLE=c||false}catch(e){SAMPLE=false}
  return SAMPLE}
async function askAI(text,onlyText,model,onText,ctl){
  const sm=await getSample();if(!sm)throw new Error('Le chat n’est pas disponible ici.');
  const sys=`Tu es l'assistant d'organisation d'une personne qui étudie ou se forme (études, révisions, examens). Réponds en français, de façon brève et concrète. Contexte JSON : ${aiContext()}.
Tu ne modifies jamais rien toi-même. Si tu proposes des changements, termine ta réponse par une ligne unique commençant par PROPOSITION: suivie d'un JSON {"changes":[...]} où chaque élément est l'un de : {"k":"chdate","id":"M12","to":"2026-12-20"}, {"k":"task","t":"...","date":"AAAA-MM-JJ","est":30}, {"k":"event","t":"...","date":"AAAA-MM-JJ","start":"HH:MM","end":"HH:MM"}, {"k":"mem","t":"..."}. N'utilise que des id présents dans le contexte. Ne propose rien si on ne te le demande pas.`;
  const hist=S.chat.slice(-8).map(m=>({role:m.r==='u'?'user':'assistant',content:m.t}));
  hist.push({role:'user',content:text});
  const r=await sm([{role:'user',content:sys+'\n\nConversation :\n'+hist.map(h=>h.role+': '+h.content).join('\n')}],{cache:false,model:model||'auto',modelTier:model?'quick':'default',effort:model?'low':'medium',quiet:!!onText,onText,ctl});
  return r.text}
function parseProp(txt){
  const i=txt.lastIndexOf('PROPOSITION:');if(i<0)return[txt.trim(),null];
  const msg=txt.slice(0,i).trim();let ch=[];
  try{const j=JSON.parse(txt.slice(i+12).trim());ch=(j.changes||[]).filter(c=>c&&(c.k==='mem'||c.k==='task'||c.k==='event'||(c.k==='chdate'&&CHS[c.id]&&/^\d{4}-\d\d-\d\d$/.test(c.to)))).slice(0,40)}catch(e){}
  return[msg,ch.length?ch:null]}
let CHATCTL=null;
function chatLive(){const m=S.chat.find(x=>x.live);const el=document.querySelector('#chat .msg.live');if(!m||!el)return;
  const t=(m.t||'').split('PROPOSITION:')[0];
  if(t)el.textContent=t;else el.innerHTML=`<span class="lv"><span class="dot"></span>${m.ph||'Envoi…'} <span style="font-variant-numeric:tabular-nums">${Math.round((Date.now()-m.t0)/1000)} s</span><button class="btn sm ghost" data-a="chatstop" style="margin-left:auto">Annuler</button></span>`;
  const c=document.getElementById('chat');if(c)c.scrollTop=c.scrollHeight}
async function sendChat(text){
  if(!text||CHATBUSY)return;
  S.chat.push({r:'u',t:text});const live={r:'a',t:'',live:1,t0:Date.now(),ph:'Envoi…'};S.chat.push(live);CHATBUSY=true;render();chatLive();
  const iv=setInterval(()=>{if(!live.t){if(Date.now()-live.t0>1200)live.ph='L’IA réfléchit…';chatLive()}},1000);
  CHATCTL={};let out=null,err=null;
  try{out=await askAI(text,0,(text.length<160&&!/r[ée]organis|planning|d[ée]cal|explique|pourquoi|comment|d[ée]taill/i.test(text))?'auto':0,t=>{live.t=t;chatLive()},CHATCTL)}catch(e){err=e}
  clearInterval(iv);S.chat=S.chat.filter(x=>x!==live);
  if(out!=null){const[m,ch]=parseProp(out);S.chat.push({r:'a',t:m||'Voici ma proposition.'});if(ch)PROP={title:'Proposition de l’assistant',note:'Vérifie chaque ligne avant d’appliquer.',ch:ch.map(c=>({...c,on:true}))}}
  else if(err&&err.code==='cancel')S.chat.push({r:'a',t:'Demande annulée.'});
  else S.chat.push({r:'a',t:'Je n’ai pas pu répondre : '+(err&&err.message||'erreur')+'.',retry:text});
  CHATBUSY=false;CHATCTL=null;persist();render()}

