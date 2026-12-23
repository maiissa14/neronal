/* ---------- Routines et habitudes : menu dépliant (vue d'ensemble, sommeil, mes routines) ---------- */
(function(){
const zo=window.zoneOn;window.zoneOn=z=>z==='rout'?true:zo(z);
const css='.rvw{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px}.rvw .card{margin:0!important}.rvw .big{font-size:34px;font-weight:600;letter-spacing:-.01em;line-height:1.1}.rvw .lbl{font-size:13px;opacity:.65;margin-bottom:6px}.rvw .bar,.rtb .bar{height:8px;border-radius:99px;background:color-mix(in srgb,var(--fg) 10%,transparent);overflow:hidden;margin:6px 0}.rvw .bar i,.rtb .bar i{display:block;height:100%;border-radius:99px;background:var(--ac)}.rtb table{width:100%;border-collapse:collapse}.rtb td{padding:6px 0;font-size:14px;border-top:1px solid color-mix(in srgb,var(--fg) 8%,transparent)}.rtb td:last-child{text-align:right;opacity:.75;white-space:nowrap}';
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const days=n=>Array.from({length:n},(_,i)=>addD(TODAY(),i-n+1));
const planned=(r,d)=>routineOn(r,d),done=(r,d)=>routineDone(r,d);
function rate(rs,ds){let p=0,k=0;rs.forEach(r=>ds.forEach(d=>{if(planned(r,d)){p++;if(done(r,d))k++}}));return p?k/p:null}
function streak(r){let s=0;for(let i=0;i<400;i++){const x=addD(TODAY(),-i);if(!planned(r,x))continue;if(done(r,x))s++;else if(i>0||x!==TODAY())break;else continue}return s}
const pc=v=>v==null?'–':Math.round(v*100)+' %';
VIEWS.rout=function(){const rs=S.routines||[],t=TODAY();
  const head='<div class="top"><div><h1>Routines et habitudes</h1><div class="sub">Vue d’ensemble</div></div><div class="row"><button class="btn pri" data-a="newrout">+ Routine</button></div></div>';
  if(!rs.length)return head+'<div class="card"><div class="mut">Aucune routine pour l’instant.</div><p class="sm mut">Exemples : routine du matin, sport, boire de l’eau, soins de la peau ou des cheveux, relecture du soir. Crée-les avec « + Routine », puis suis-les ici.</p><div class="row" style="margin-top:8px"><button class="btn pri" data-a="newrout">Créer ma première routine</button><button class="btn" data-a="go" data-v="sleep">Suivre mon sommeil</button></div></div>';
  const today=rs.filter(r=>planned(r,t)),dn=today.filter(r=>done(r,t)).length;
  const w7=rate(rs,days(7)),w30=rate(rs,days(30));
  const bars=days(30).map(d=>{const p=rs.filter(r=>planned(r,d));return p.length?p.filter(r=>done(r,d)).length/p.length:null});
  const W=300,H=70,bw=W/30;
  const svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" height="'+H+'" role="img" aria-label="Taux de réalisation sur 30 jours">'+bars.map((v,i)=>v==null?'<rect x="'+(i*bw+1)+'" y="'+(H-3)+'" width="'+(bw-2)+'" height="3" rx="1.5" fill="currentColor" opacity=".15"/>':'<rect x="'+(i*bw+1)+'" y="'+(H-Math.max(3,v*H))+'" width="'+(bw-2)+'" height="'+Math.max(3,v*H)+'" rx="2" fill="var(--ac)" opacity="'+(.35+.65*v)+'"/>').join('')+'</svg>';
  const rows=rs.map(r=>({r,s:streak(r),a:rate([r],days(7)),b:rate([r],days(30))})).sort((x,y)=>y.s-x.s);
  const L=S.sleepLog||{},nights=days(7).map(d=>L[d]&&L[d].m?L[d].m:null).filter(x=>x!=null),avg=nights.length?nights.reduce((a,b)=>a+b,0)/nights.length:null;
  const sl=S.set&&S.set.sleep&&S.set.sleep.on;
  const hm=m=>Math.floor(m/60)+' h '+String(Math.round(m%60)).padStart(2,"0");
  return head+'<div class="rvw">'
   +'<div class="card"><div class="lbl">Aujourd’hui</div><div class="big">'+dn+' / '+today.length+'</div><div class="bar"><i style="width:'+(today.length?Math.round(dn/today.length*100):0)+'%"></i></div><div class="sm mut">'+(today.length?(dn===today.length?'Tout est fait.':(today.length-dn)+' routine(s) restante(s)'):'Aucune routine prévue aujourd’hui')+'</div></div>'
   +'<div class="card"><div class="lbl">7 derniers jours</div><div class="big">'+pc(w7)+'</div><div class="bar"><i style="width:'+Math.round((w7||0)*100)+'%"></i></div><div class="sm mut">Sur 30 jours : '+pc(w30)+'</div></div>'
   +'<div class="card"><div class="lbl">Meilleure série en cours</div><div class="big">'+(rows[0]?rows[0].s:0)+' j</div><div class="sm mut">'+(rows[0]&&rows[0].s?esc(rows[0].r.name):'Coche une routine pour lancer une série')+'</div></div>'
   +'<div class="card"><div class="lbl">Sommeil</div>'+(sl?'<div class="big">'+(avg==null?'–':hm(avg))+'</div><div class="sm mut">Moyenne sur 7 nuits</div>':'<div class="sm mut">Le suivi est désactivé.</div>')+'<div class="row" style="margin-top:8px"><button class="btn sm" data-a="go" data-v="sleep">Ouvrir le sommeil</button></div></div>'
   +'</div>'
   +'<div class="card" style="margin-bottom:16px"><h2 style="margin-top:0">30 derniers jours</h2>'+svg+'<div class="tiny mut">Part des routines prévues qui ont été faites, jour par jour.</div></div>'
   +'<div class="card rtb"><h2 style="margin-top:0">Par routine</h2><table><tbody>'+rows.map(x=>'<tr><td>'+esc(x.r.name)+'<div class="bar"><i style="width:'+Math.round((x.b||0)*100)+'%"></i></div></td><td>série '+x.s+' j<br>7 j : '+pc(x.a)+' · 30 j : '+pc(x.b)+'</td></tr>').join('')+'</tbody></table><div class="row" style="margin-top:10px"><button class="btn" data-a="go" data-v="routs">Gérer mes routines</button></div></div>'};
VIEWS.routs=function(){return vRout().replace('<h1>Routines et habitudes</h1>','<h1>Mes routines</h1>')};
})();

/* ---------- verre sans flou de fond sur les grandes surfaces : le flou d'un dégradé sombre recrée des stries (marches de 1 niveau) ---------- */
(function(){const st=document.createElement('style');st.textContent='.dpager,.side,.card,.lk-card,.brand,.dpage{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';document.head.appendChild(st)})();

