/* ---------- générateur de flashcards : consigne pour toute matière, niveau et contenu au choix ---------- */
(function(){
const INC=[['def','Définitions et notions clés'],['form','Formules, lois et relations'],['thm','Théorèmes, propriétés et règles'],['dem','Démonstrations et raisonnements'],['meth','Méthodes et étapes'],['ex','Exemples'],['fait','Dates, personnes, œuvres et faits'],['voc','Vocabulaire (dans les deux sens)'],['exo','Exercices types'],['syn','Résumés et liens entre notions']];
const PH={def:'chaque définition et notion clé',form:'chaque formule, loi ou relation, avec la signification de chaque symbole, ses unités et ses conditions de validité',thm:'chaque théorème, propriété ou règle, énoncé en entier avec toutes ses conditions',dem:'chaque démonstration ou raisonnement, étape par étape (une carte par démonstration)',meth:'chaque méthode ou procédure, avec ses étapes dans l’ordre et quand l’utiliser',ex:'les exemples importants, ce qu’ils illustrent et leur résultat',fait:'chaque date, personne, œuvre, lieu, événement ou chiffre important, avec son contexte',voc:'le vocabulaire et les expressions, dans les deux sens, avec un exemple en contexte',exo:'les exercices types : comment reconnaître le type d’exercice et la méthode pour le résoudre',syn:'des cartes de synthèse : comparer des notions proches, relier causes et conséquences, résumer une partie'};
const LV=[['simple','Simple'],['moyen','Moyen'],['tres','Très détaillé']];
const LP={simple:'Niveau simple : seulement les notions essentielles. Recto court, verso en une ou deux phrases, sans détail secondaire.',moyen:'Niveau moyen : une carte par notion présente dans le texte. Verso complet mais sans digression ; pour une démonstration ou une méthode, les étapes clés.',tres:'Niveau très détaillé : sois exhaustif, il n’y a aucun nombre maximal de cartes. Énoncés complets avec toutes leurs conditions, démonstrations et méthodes étape par étape. Mieux vaut trop de cartes qu’une notion oubliée.'};
const KEY='espace_genopt';
const get=()=>{let o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}return{lvl:o.lvl||'moyen',inc:Array.isArray(o.inc)?o.inc:['def','form','thm','dem','meth']}};
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
try{RULE.det='';RULE.court=''}catch(e){}
window.defScript=defScript=function(mat,mode){const o=get();mode=mode||'cours';
  const sub=mat?('Matière : '+mat+'. Adapte le vocabulaire et le type de questions à cette matière.'):'Matière : déduis-la du texte. Elle peut être de n’importe quel domaine (sciences, lettres, langues, droit, histoire, arts, sport, santé, gestion, technique…), théorique ou pratique. Adapte le vocabulaire et le type de questions à ce domaine, sans supposer qu’il y a des formules, des démonstrations ou du code s’il n’y en a pas.';
  const what=mode==='cours'?('Crée des cartes pour ces contenus, seulement s’ils sont présents dans le texte : '+(o.inc.length?o.inc:['def']).map(k=>PH[k]).filter(Boolean).join(' ; ')+'. Ne crée pas de carte pour les autres types de contenu. Si un type demandé n’existe pas dans ce texte, passe-le sans rien inventer. Range chaque carte dans le champ "set" : "Théorie" (définitions, formules, règles, faits, vocabulaire, synthèses), "Démonstrations", "Méthodes" (méthodes et exercices types) ou "Exemples".'):MODES[mode];
  return 'Tu crées des flashcards de révision à partir du texte d’un cours donné ci-dessous. N’invente rien : chaque carte vient uniquement du texte. '+sub+(HINT[mat]?' '+HINT[mat]:'')+' '+what+' '+LP[o.lvl]
   +' Règles des cartes : une seule idée par carte ; le recto est une question précise qui se comprend seule (rappelle le contexte si besoin) ; le verso donne la réponse exacte. Le champ "cat" indique la partie du cours d’où vient la carte. Écris dans la langue du cours, sauf pour les cartes de langue qui vont dans les deux sens. Formules en LaTeX entre $…$ ou $$…$$, code dans des blocs de code, le reste en Markdown simple.'};
window.genOptsUI=function(mode){const o=get();
  return '<div class="gopt" style="margin:2px 0 10px"><div class="mut sm" style="margin-bottom:4px">Niveau de détail</div><div class="seg" role="radiogroup" style="display:flex;gap:6px;flex-wrap:wrap">'
   +LV.map(([k,n])=>`<button type="button" class="btn sm${o.lvl===k?' pri':''}" role="radio" aria-checked="${o.lvl===k}" data-a="goptl" data-k="${k}">${n}</button>`).join('')+'</div>'
   +(mode==='cours'?'<div class="mut sm" style="margin:10px 0 4px">Ce que tu veux dans les cartes</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:2px 12px">'
     +INC.map(([k,n])=>`<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" data-goi="${k}" ${o.inc.includes(k)?'checked':''}> ${n}</label>`).join('')+'</div>':'')
   +'<p class="mut sm" style="margin:6px 0 0">Tes choix sont gardés pour la prochaine fois et changent la consigne envoyée à l’IA.</p></div>'};
const refresh=()=>{const t=document.getElementById('gscript');try{if(t&&!(S.scripts&&S.scripts[scrKey()]))t.value=defScript(effMat(),ankiMode)}catch(e){}};
ACT.goptl=el=>{const o=get();o.lvl=el.dataset.k;put(o);ankiDet=o.lvl;document.querySelectorAll('[data-a=goptl]').forEach(b=>{const on=b===el;b.classList.toggle('pri',on);b.setAttribute('aria-checked',on)});refresh()};
document.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.goi;if(!k)return;const o=get();o.inc=o.inc.filter(x=>x!==k);if(e.target.checked)o.inc.push(k);put(o);refresh()});
ankiDet=get().lvl;
})();

/* iPhone : rien ne doit dépasser la largeur de l'écran pendant un glissement (sinon Safari dézoome puis rezoome) */
(function(){const st=document.createElement('style');st.textContent='html,body{overflow-x:hidden;max-width:100%}@supports(overflow:clip){html,body,.app{overflow-x:clip}}.app{max-width:100vw}';document.head.appendChild(st)})();

