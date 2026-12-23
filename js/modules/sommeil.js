/* ---------- Sommeil : suivi, courbes, plages dans le calendrier ---------- */
(function(){
const cfg=()=>Object.assign({on:false,bed:'23:00',wake:'07:00',cal:true,rem:true},(S.set&&S.set.sleep)||{});
const tm=t=>{const[a,b]=(t||'0:0').split(':').map(Number);return a*60+b};
const dur=(bed,wake)=>{let d=tm(wake)-tm(bed);if(d<=0)d+=1440;return d};
const target=()=>{const c=cfg();return dur(c.bed,c.wake)};
const log=()=>(S.sleepLog=S.sleepLog||{});
const fh=m=>Math.floor(m/60)+' h '+String(Math.round(m%60)).padStart(2,'0');
const setCfg=(o,label)=>mut(()=>{S.set.sleep=Object.assign(cfg(),o)},label||'Sommeil');
/* calendrier : plages de sommeil, seulement dans la vue calendrier */
const di=window.dayItems;
window.dayItems=function(date){const L=di.apply(this,arguments);const c=cfg();if(!window.__inCal||!c.on||c.cal===false)return L;
  const b=tm(c.bed),w=tm(c.wake),o=L.slice();const col='#6f7bd9',sh=(S.set.startHour||0)*60;
  const add=(id,t,sub,st,en)=>{st=Math.max(st,sh);if(en>st)o.push({k:'sleep',id,t,sub,col,st,en,all:false,done:false})};
  if(w<b){add('sl-am','Sommeil','Jusqu’à '+c.wake,0,w);add('sl-pm','Coucher','Objectif '+fh(target()),b,1440)}
  else add('sl','Sommeil','Objectif '+fh(target()),b,w);
  return o};
{const vc=VIEWS.cal;VIEWS.cal=function(){window.__inCal=1;try{return vc.apply(this,arguments)}finally{window.__inCal=0}}}
/* carte dans Routines */
function stats(){const L=log(),n=14,d0=TODAY(),days=Array.from({length:n},(_,i)=>addD(d0,i-n+1)),T=target();
  const pts=days.map(d=>L[d]&&L[d].m?L[d].m:null);
  const avg=pts.map((v,i)=>{const w=pts.slice(Math.max(0,i-6),i+1).filter(x=>x!=null);return w.length?w.reduce((a,b)=>a+b,0)/w.length:null});
  const last7=pts.slice(-7).filter(x=>x!=null),m7=last7.length?last7.reduce((a,b)=>a+b,0)/last7.length:null;
  const beds=days.map(d=>L[d]&&L[d].bed?(tm(L[d].bed)<720?tm(L[d].bed)+1440:tm(L[d].bed)):null).filter(x=>x!=null);
  const mb=beds.length?beds.reduce((a,b)=>a+b,0)/beds.length:null,sd=beds.length>1?Math.sqrt(beds.reduce((a,b)=>a+(b-mb)*(b-mb),0)/beds.length):null;
  const q=days.map(d=>L[d]&&L[d].q?L[d].q:null);
  return{days,pts,avg,m7,sd,T,q,nb:pts.filter(x=>x!=null).length}}
function chart(s){const W=560,H=190,pl=34,pr=8,pt=10,pb=24,iw=W-pl-pr,ih=H-pt-pb,n=s.days.length,max=Math.max(600,s.T+120,...s.pts.filter(x=>x!=null));
  const X=i=>pl+i*iw/(n-1),Y=v=>pt+ih-(v/max)*ih;
  const grid=[240,360,480,600].filter(v=>v<=max).map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".12"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="currentColor" opacity=".6">${v/60} h</text>`).join('');
  const path=(arr)=>{let d='',on=false;arr.forEach((v,i)=>{if(v==null){on=false;return}d+=(on?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);on=true});return d};
  const dots=s.pts.map((v,i)=>v==null?'':`<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="var(--ac,#8e8e93)"><title>${fh(v)} · ${esc(s.days[i])}</title></circle>`).join('');
  const lab=s.days.map((d,i)=>i%2?'':`<text x="${X(i)}" y="${H-6}" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">${+d.slice(8)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Durée de sommeil des 14 dernières nuits, objectif ${fh(s.T)}" style="width:100%;max-height:230px;height:auto;color:var(--fg)">${grid}
   <line x1="${pl}" x2="${W-pr}" y1="${Y(s.T)}" y2="${Y(s.T)}" stroke="currentColor" stroke-dasharray="5 4" opacity=".55"/><text x="${W-pr}" y="${Y(s.T)-4}" text-anchor="end" font-size="10" fill="currentColor" opacity=".7">objectif ${fh(s.T)}</text>
   <path d="${path(s.pts)}" fill="none" stroke="var(--ac,#8e8e93)" stroke-width="2" stroke-linejoin="round" opacity=".9"/><path d="${path(s.avg)}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 4" opacity=".7"/>${dots}${lab}</svg>`}
function qbars(s){const W=560,H=70,pl=34,pr=8,iw=W-pl-pr,n=s.days.length,bw=iw/n*.6;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Qualité du sommeil (1 à 5)" style="width:100%;max-height:80px;height:auto;color:var(--fg)"><text x="${pl-6}" y="14" text-anchor="end" font-size="10" fill="currentColor" opacity=".6">5</text><text x="${pl-6}" y="${H-8}" text-anchor="end" font-size="10" fill="currentColor" opacity=".6">1</text>${s.q.map((v,i)=>v==null?'':`<rect x="${pl+i*iw/n+(iw/n-bw)/2}" y="${H-8-(v/5)*(H-18)}" width="${bw}" height="${(v/5)*(H-18)}" rx="3" fill="var(--ac,#8e8e93)" opacity="${.35+v*.13}"><title>${v}/5 · ${esc(s.days[i])}</title></rect>`).join('')}</svg>`}
function card(){const c=cfg(),T=target();
  const head=`<div class="card" id="sleepcard"><h2>Sommeil</h2>`;
  if(!c.on)return head+`<div class="sm mut">Suis ta durée de sommeil et ta régularité, avec des courbes, et affiche tes plages de sommeil dans le calendrier.</div>
   <div class="row" style="gap:12px;margin-top:10px;flex-wrap:wrap"><label class="row" style="gap:6px">Coucher <input type="time" id="sl_bed" value="${c.bed}"></label><label class="row" style="gap:6px">Lever <input type="time" id="sl_wake" value="${c.wake}"></label></div>
   <div style="margin-top:10px"><button class="btn pri" data-a="sleepon">Activer le suivi du sommeil</button></div></div>`;
  const d=(tab.rout&&tab.rout.date)||TODAY(),e=log()[d]||{},s=stats(),q=e.q||0;
  const kpi=(l,v)=>`<div class="card flat" style="padding:8px 12px;min-width:120px"><div class="tiny mut">${l}</div><b>${v}</b></div>`;
  return head+`<div class="sm mut">Objectif : coucher ${c.bed}, lever ${c.wake}, soit ${fh(T)} par nuit.</div>
   <h3 style="margin:12px 0 6px">Nuit se terminant le ${esc(fmtY(d))}</h3>
   <div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-end"><label class="row" style="gap:6px">Couché à <input type="time" id="sl_ebed" value="${e.bed||c.bed}"></label><label class="row" style="gap:6px">Levé à <input type="time" id="sl_ewake" value="${e.wake||c.wake}"></label>
   <div role="radiogroup" aria-label="Qualité du sommeil" class="row" style="gap:6px"><span class="mut sm">As-tu bien dormi ?</span>${[1,2,3,4,5].map(i=>`<label class="chipq ${q===i?'on':''}" style="cursor:pointer;padding:5px 11px;border-radius:99px;border:1px solid var(--bd,rgba(255,255,255,.2));${q===i?'background:color-mix(in srgb,var(--ac,#8e8e93) 30%,transparent)':''}"><input type="radio" name="sl_q" value="${i}" ${q===i?'checked':''} style="position:absolute;opacity:0">${i}</label>`).join('')}</div></div>
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn pri" data-a="sleepsave">${e.m?'Mettre à jour':'Enregistrer'}</button>${e.m?`<span class="mut">${fh(e.m)} dormies</span><button class="btn sm ghost bad" data-a="sleepdel">Effacer</button>`:''}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin:14px 0 6px">${kpi('Moyenne sur 7 nuits',s.m7==null?'—':fh(s.m7))}${kpi('Écart à l’objectif',s.m7==null?'—':(s.m7-T>=0?'+':'−')+Math.abs(Math.round(s.m7-T))+' min')}${kpi('Régularité du coucher',s.sd==null?'—':'± '+Math.round(s.sd)+' min')}${kpi('Nuits notées (14 j)',s.nb)}</div>
   <div class="tiny mut" style="margin-top:6px">Durée par nuit (points), moyenne sur 7 nuits (pointillés), objectif (tirets)</div>${chart(s)}
   <div class="tiny mut" style="margin-top:6px">Qualité ressentie</div>${qbars(s)}
   <details style="margin-top:12px"><summary>Réglages du sommeil</summary><div class="row" style="gap:12px;margin-top:8px;flex-wrap:wrap"><label class="row" style="gap:6px">Coucher visé <input type="time" data-c="slcfg" data-k="bed" value="${c.bed}"></label><label class="row" style="gap:6px">Lever visé <input type="time" data-c="slcfg" data-k="wake" value="${c.wake}"></label></div>
   <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" data-c="slcfg" data-k="cal" ${c.cal===false?'':'checked'}> Plages de sommeil dans le calendrier</label>
   <label class="row" style="gap:8px;margin-top:4px"><input type="checkbox" data-c="slcfg" data-k="rem" ${c.rem===false?'':'checked'}> Rappel de coucher dans le fichier calendrier exporté (Paramètres)</label>
   <div style="margin-top:8px"><button class="btn sm ghost bad" data-a="sleepoff">Désactiver le suivi</button> <span class="tiny mut">Tes nuits enregistrées sont conservées.</span></div></details></div>`}
window.__sleepCard=card;
VIEWS.sleep=function(){return '<div class="top"><div><h1>Sommeil</h1><div class="sub">Durée, qualité et régularité</div></div></div>'+card()};
ACT.sleepon=function(){const b=(document.getElementById('sl_bed')||{}).value||'23:00',w=(document.getElementById('sl_wake')||{}).value||'07:00';setCfg({on:true,bed:b,wake:w},'Suivi du sommeil activé');render();toast('Suivi du sommeil activé')};
ACT.sleepoff=function(){setCfg({on:false},'Suivi du sommeil désactivé');render()};
ACT.sleepsave=function(){const d=(tab.rout&&tab.rout.date)||TODAY(),b=document.getElementById('sl_ebed').value,w=document.getElementById('sl_ewake').value,qq=document.querySelector('input[name=sl_q]:checked');
  if(!b||!w){toast('Indique l’heure de coucher et de lever');return}
  mut(()=>{log()[d]={bed:b,wake:w,m:dur(b,w),q:qq?+qq.value:(log()[d]||{}).q||0}},'Nuit enregistrée');render();toast('Nuit enregistrée')};
ACT.sleepdel=function(){const d=(tab.rout&&tab.rout.date)||TODAY();mut(()=>{delete log()[d]},'Nuit effacée');render()};
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
  if(el.dataset.c==='slcfg'){const k=el.dataset.k,v=el.type==='checkbox'?el.checked:normTime(el.value);if(!v&&el.type!=='checkbox'){toast('Heure non comprise : écris par exemple 23:00');render();return}{setCfg({[k]:v},'Réglages du sommeil');render()}}
  else if(el.name==='sl_q'){document.querySelectorAll('.chipq').forEach(l=>{const on=l.querySelector('input').checked;l.classList.toggle('on',on);l.style.background=on?'color-mix(in srgb,var(--ac,#8e8e93) 30%,transparent)':''})}});
window.__sleepCfg=cfg;window.__sleepTarget=target;
})();

