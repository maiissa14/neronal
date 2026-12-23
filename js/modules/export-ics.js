/* ---------- Export calendrier (.ics) avec rappels ---------- */
(function(){
const cfg=()=>Object.assign({al:[10,1440],days:90,hide:[]},(S.set&&S.set.ics)||{});
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.replace(/-/g,'');
const esc2=s=>String(s==null?'':s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const fold=l=>{let o='';while(l.length>74){o+=l.slice(0,74)+'\r\n ';l=l.slice(74)}return o+l};
const fmt=(m)=>p2(Math.floor(m/60)%24)+p2(m%60)+'00';
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate())};
const KIND={ch:'Apprendre',jn:'Réviser',ses:'Séance',ev:'Événement',task:'Tâche',dl:'Échéance',fc:'Flashcards',rt:'Routine'};
window.__icsBuild=function(){
  const c=cfg(),out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Neronal//Export//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Neuronly'];
  const t0=TODAY(),now=new Date(),stamp=now.getUTCFullYear()+p2(now.getUTCMonth()+1)+p2(now.getUTCDate())+'T'+p2(now.getUTCHours())+p2(now.getUTCMinutes())+p2(now.getUTCSeconds())+'Z';
  let n=0;
  for(let i=0;i<c.days;i++){const d=addDays(t0,i);let L=[];try{L=dayItems(d)||[]}catch(e){}
    for(const it of L){if(it.done||c.hide.includes(it.k))continue;
      const ev=['BEGIN:VEVENT','UID:'+it.k+'-'+it.id+'-'+d+'@planner','DTSTAMP:'+stamp,'SUMMARY:'+esc2((KIND[it.k]?KIND[it.k]+' · ':'')+it.t)];
      if(it.st!=null){const en=it.en!=null?it.en:it.st+60;ev.push('DTSTART:'+ymd(d)+'T'+fmt(it.st),'DTEND:'+ymd(d)+'T'+fmt(Math.min(en,1439)))}
      else ev.push('DTSTART;VALUE=DATE:'+ymd(d),'DTEND;VALUE=DATE:'+ymd(addDays(d,1)));
      if(it.sub)ev.push('DESCRIPTION:'+esc2(it.sub));
      for(const m of c.al){ev.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc2(it.t),'TRIGGER:'+(it.st!=null?'-PT'+m+'M':'-PT'+m+'M'),'END:VALARM')}
      ev.push('END:VEVENT');out.push(...ev);n++}}
  try{const sc=window.__sleepCfg&&__sleepCfg();if(sc&&sc.on&&sc.rem!==false&&c.hide.indexOf('sleep')<0){for(let i=0;i<c.days;i++){const d=addDays(t0,i),b=sc.bed.split(':').map(Number),bm=b[0]*60+b[1],st=bm<720?bm+1440:bm;
     const dd=st>=1440?addDays(d,1):d,mm=st%1440;out.push('BEGIN:VEVENT','UID:sleep-'+d+'@planner','DTSTAMP:'+stamp,'SUMMARY:'+esc2('Coucher'),'DTSTART:'+ymd(dd)+'T'+fmt(mm),'DTEND:'+ymd(dd)+'T'+fmt(Math.min(mm+15,1439)),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc2('Bientôt l’heure de te coucher'),'TRIGGER:-PT30M','END:VALARM','END:VEVENT');n++}}}catch(e){}
  out.push('END:VCALENDAR');window.__icsCount=n;return out.map(fold).join('\r\n')+'\r\n'};
ACT.icsexp=function(){const txt=__icsBuild(),n=window.__icsCount;if(!n){toast('Rien à exporter sur la période choisie');return}
  const b=new Blob([txt],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='neronal.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(n+' éléments exportés')};
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset)return;
  if(el.dataset.c==='icsal'){const c=cfg(),m=+el.dataset.m;mut(()=>{const a=new Set(c.al);el.checked?a.add(m):a.delete(m);S.set.ics=Object.assign({},c,{al:[...a].sort((x,y)=>x-y)})},'Rappels du calendrier')}
  else if(el.dataset.c==='icsdays'){const c=cfg();mut(()=>{S.set.ics=Object.assign({},c,{days:+el.value})},'Période du calendrier')}
  else if(el.dataset.c==='icsk'){const c=cfg();mut(()=>{const h=new Set(c.hide);el.checked?h.delete(el.dataset.k):h.add(el.dataset.k);S.set.ics=Object.assign({},c,{hide:[...h]})},'Types exportés')}});
const sv=VIEWS.set;VIEWS.set=function(){let h=sv.apply(this,arguments);const c=cfg();
  const ck=(m,l)=>`<label class="row" style="gap:6px;margin:3px 0"><input type="checkbox" data-c="icsal" data-m="${m}" ${c.al.includes(m)?'checked':''}> ${l}</label>`;
  const kk=Object.keys(KIND).map(k=>`<label class="row" style="gap:6px;margin:3px 0"><input type="checkbox" data-c="icsk" data-k="${k}" ${c.hide.includes(k)?'':'checked'}> ${{ch:'Chapitres à apprendre',jn:'Révisions',ses:'Séances',ev:'Événements',task:'Tâches',dl:'Échéances',fc:'Flashcards',rt:'Routines'}[k]}</label>`).join('');
  const card=`<div class="card lk-card"><h2>Rappels sur ton calendrier</h2>
   <div class="sm" style="margin-bottom:8px"><b>Notifications du site.</b> Sur iPhone et iPad (iOS 16.4 ou plus), le site ne peut envoyer des notifications que s’il est ajouté à l’écran d’accueil (Partager, puis « Sur l’écran d’accueil »). Comme il n’y a pas de serveur, elles n’arrivent que lorsque le site est ouvert.</div>
   <div class="sm" style="margin-bottom:8px"><b>Solution fiable : exporter vers ton calendrier.</b> Le fichier contient tes tâches, événements, séances, échéances et chapitres planifiés à venir, avec des alertes gérées par Apple Calendrier ou Google Agenda, même quand le site est fermé.</div>
   <div class="row" style="gap:24px;align-items:flex-start;flex-wrap:wrap"><div><div class="tiny mut">Alertes</div>${ck(10,'10 minutes avant')}${ck(60,'1 heure avant')}${ck(1440,'1 jour avant')}${ck(2880,'2 jours avant')}</div><div><div class="tiny mut">Contenu</div>${kk}</div>
   <div><div class="tiny mut">Période</div><select data-c="icsdays">${[30,60,90,180,365].map(n=>`<option value="${n}" ${c.days===n?'selected':''}>${n} jours</option>`).join('')}</select></div></div>
   <div style="margin-top:12px"><button class="btn" data-a="icsexp">Télécharger le fichier calendrier (.ics)</button></div>
   <div class="tiny mut" style="margin-top:8px">Sur iPad : ouvre le fichier téléchargé, puis « Ajouter tout » dans Calendrier. Pour mettre à jour, retélécharge le fichier et ouvre-le à nouveau : les éléments existants sont remplacés, sans doublon. Un abonnement automatique demanderait un serveur, ce que cette version n’utilise pas, pour garder tes données sur ton appareil.</div></div>`;
  return h.replace('<div class="card"><h2>Méthodes de révision</h2>',card+'<div class="card"><h2>Méthodes de révision</h2>')};
})();

