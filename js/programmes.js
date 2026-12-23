/* Programmes types (titres de chapitres, à titre indicatif : à adapter au cours de ton établissement).
   Format : PROG[niveau] = { label, situation, filieres:[{id,label,subjects:[[nom, type, "chap1|chap2|..."]]}] }
   Types de matière : calc (sciences), lang (langue), memo (par cœur), redac (rédaction), code (programmation), autre. */
(function(){
const M_SEC='Nombres et calculs|Calcul littéral et équations|Fonctions : généralités|Fonctions affines et du second degré|Vecteurs et géométrie repérée|Statistiques|Probabilités|Algorithmique et programmation';
const PROG={
seconde:{label:'Seconde',situation:['lycee'],filieres:[
 {id:'sec_gen',label:'Seconde générale et technologique',subjects:[
  ['Mathématiques','calc',M_SEC],
  ['Physique-chimie','calc','Constitution de la matière|Description et caractérisation de la matière|Mouvement et interactions|Ondes et signaux|Transformations de la matière'],
  ['SVT','memo','La Terre dans l’Univers, la vie et l’évolution du vivant|Enjeux contemporains de la planète|Corps humain et santé'],
  ['Français','redac','Poésie|Roman et récit|Théâtre|Argumentation|Grammaire et orthographe'],
  ['Histoire-géographie','memo','Histoire : le monde méditerranéen, Antiquité et Moyen Âge|Histoire : XVe-XVIe siècles, un nouveau rapport au monde|Histoire : l’État à l’époque moderne|Histoire : dynamiques et ruptures aux XVIIe et XVIIIe siècles|Géographie : sociétés et environnements|Géographie : territoires, populations et développement|Géographie : des mobilités généralisées'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire : temps et aspects|Compréhension écrite|Expression orale et écrite'],
  ['SES','memo','Comment raisonnent économistes, sociologues et politistes|La création de richesses et sa mesure|La formation des prix sur un marché|La socialisation et les différences de comportement|La vie politique|Diplôme, emploi et salaire']]},
 {id:'sec_autre',label:'Autre : je choisis mes matières moi-même',subjects:[]}]},
premiere:{label:'Première',situation:['lycee'],filieres:[
 {id:'pre_mpc',label:'Spécialités Maths, Physique-chimie, SES',subjects:[
  ['Mathématiques','calc','Second degré|Dérivation|Variations et courbes|Suites numériques|Fonction exponentielle|Fonctions trigonométriques|Probabilités conditionnelles|Variables aléatoires|Produit scalaire|Géométrie repérée'],
  ['Physique-chimie','calc','Constitution et transformations de la matière|Mouvement et interactions|L’énergie : conversions et transferts|Ondes et signaux'],
  ['SES','memo','Le marché concurrentiel|Les marchés imparfaitement concurrentiels|Les défaillances du marché|Le financement des agents économiques|La monnaie et sa création|La socialisation|Les liens sociaux|La déviance|L’opinion publique|Le vote|Assurance et protection sociale|L’organisation des entreprises'],
  ['Français','redac','Le roman et le récit|La poésie|Le théâtre|La littérature d’idées'],
  ['Histoire-géographie','memo','Histoire : l’Europe face aux révolutions|Histoire : la France dans l’Europe des nationalités|Histoire : la IIIe République avant 1914|Histoire : la Première Guerre mondiale|Géographie : la métropolisation|Géographie : les espaces de production|Géographie : les espaces ruraux|Géographie : la Chine'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire|Compréhension|Expression']]},
 {id:'pre_mnsi',label:'Spécialités Maths, NSI, Physique-chimie',subjects:[
  ['Mathématiques','calc','Second degré|Dérivation|Suites numériques|Fonction exponentielle|Probabilités conditionnelles|Produit scalaire'],
  ['NSI','code','Types de base et représentation des données|Langages et programmation|Algorithmique|Traitement de données en tables|Architecture, systèmes et réseaux|Interactions sur le Web'],
  ['Physique-chimie','calc','Constitution de la matière|Mouvement et interactions|Énergie|Ondes et signaux'],
  ['Français','redac','Le roman et le récit|La poésie|Le théâtre|La littérature d’idées'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire|Compréhension|Expression']]},
 {id:'pre_autre',label:'Autre : je choisis mes matières moi-même',subjects:[]}]},
terminale:{label:'Terminale',situation:['lycee'],filieres:[
 {id:'ter_mpc',label:'Spécialités Maths, Physique-chimie',subjects:[
  ['Mathématiques','calc','Suites et récurrence|Limites de suites et de fonctions|Continuité et convexité|Dérivation|Logarithme népérien|Primitives et équations différentielles|Intégration|Combinatoire et dénombrement|Probabilités et loi binomiale|Concentration et loi des grands nombres|Vecteurs, droites et plans de l’espace|Orthogonalité et distances'],
  ['Physique-chimie','calc','Constitution et transformations de la matière|Évolution d’un système chimique|Mouvement et interactions|Mouvement d’un système|Conservation de l’énergie|Ondes et signaux'],
  ['Philosophie','redac','L’art|Le bonheur|La conscience|Le devoir|L’État|L’inconscient|La justice|Le langage|La liberté|La nature|La raison|La religion|La science|La technique|Le temps|Le travail|La vérité'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire|Compréhension écrite|Expression écrite et orale'],
  ['Histoire-géographie','memo','Histoire : totalitarismes et Seconde Guerre mondiale|Histoire : un monde bipolaire et décolonisé|Histoire : remises en cause des années 1970-1991|Histoire : le monde, l’Europe et la France depuis 1990|Géographie : mers et océans|Géographie : dynamiques territoriales et coopérations|Géographie : l’Union européenne|Géographie : la France et ses régions']]},
 {id:'ter_mses',label:'Spécialités Maths, SES',subjects:[
  ['Mathématiques','calc','Suites et récurrence|Limites|Dérivation et convexité|Logarithme népérien|Primitives|Intégration|Dénombrement|Probabilités et loi binomiale'],
  ['SES','memo','Sources et défis de la croissance|Commerce international et production|Lutte contre le chômage|Crises financières et régulation|Politiques économiques européennes|Structure de la société française|École et société|Mobilité sociale|Travail et emploi|Engagement politique|Inégalités et justice sociale|Action publique pour l’environnement'],
  ['Histoire-géographie','memo','Histoire : totalitarismes et Seconde Guerre mondiale|Histoire : un monde bipolaire et décolonisé|Histoire : remises en cause des années 1970-1991|Histoire : le monde, l’Europe et la France depuis 1990|Géographie : mers et océans|Géographie : dynamiques territoriales et coopérations|Géographie : l’Union européenne|Géographie : la France et ses régions'],
  ['Philosophie','redac','L’art|Le bonheur|La conscience|Le devoir|L’État|L’inconscient|La justice|Le langage|La liberté|La nature|La raison|La religion|La science|La technique|Le temps|Le travail|La vérité'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire|Compréhension|Expression']]},
 {id:'ter_autre',label:'Autre : je choisis mes matières moi-même',subjects:[]}]},
prepa:{label:'Classe préparatoire',situation:['prepa'],filieres:[
 {id:'mpsi',label:'MPSI (1re année)',subjects:[
  ['Mathématiques','calc','Vocabulaire et raisonnements|Nombres complexes|Calculs algébriques et sommes|Fonctions usuelles|Équations différentielles linéaires|Suites réelles|Limites et continuité|Dérivation|Intégration|Développements limités|Arithmétique|Polynômes|Espaces vectoriels|Applications linéaires|Matrices|Déterminants|Espaces euclidiens|Dénombrement et probabilités'],
  ['Physique','calc','Optique géométrique|Signaux électriques|Circuits linéaires|Mécanique du point|Énergie en mécanique|Oscillateurs|Thermodynamique|Induction'],
  ['Chimie','calc','Atomes et classification|Cinétique chimique|Équilibres chimiques|Réactions acido-basiques|Oxydoréduction|Thermochimie'],
  ['Sciences de l’ingénieur','calc','Analyse fonctionnelle|Modélisation des systèmes|Cinématique|Statique|Systèmes asservis'],
  ['Informatique','code','Python : bases|Algorithmique|Complexité|Récursivité|Tri et recherche|Bases de données et SQL|Graphes'],
  ['Anglais','lang','Vocabulaire et civilisation|Grammaire|Synthèse de documents|Expression orale']]},
 {id:'pcsi',label:'PCSI (1re année)',subjects:[
  ['Mathématiques','calc','Vocabulaire et raisonnements|Nombres complexes|Calcul algébrique|Fonctions usuelles|Équations différentielles|Suites|Limites et continuité|Dérivation|Intégration|Développements limités|Polynômes|Espaces vectoriels|Applications linéaires|Matrices|Probabilités'],
  ['Physique','calc','Optique|Signaux et circuits|Mécanique|Thermodynamique|Électromagnétisme|Ondes'],
  ['Chimie','calc','Structure de la matière|Cinétique|Équilibres|Acides et bases|Oxydoréduction|Thermochimie|Chimie organique'],
  ['Sciences industrielles','calc','Modélisation|Cinématique|Statique|Automatique'],
  ['Informatique','code','Python : bases|Algorithmique|Récursivité|Bases de données|Graphes'],
  ['Anglais','lang','Vocabulaire et civilisation|Grammaire|Synthèse|Expression orale']]},
 {id:'mp2i',label:'MP2I (1re année)',subjects:[
  ['Mathématiques','calc','Raisonnements et ensembles|Nombres complexes|Suites|Limites et continuité|Dérivation|Intégration|Algèbre linéaire|Matrices et déterminants|Arithmétique|Dénombrement|Probabilités'],
  ['Informatique','code','Programmation OCaml|Programmation Python|Complexité|Arbres|Graphes|Logique|Bases de données'],
  ['Physique','calc','Signaux|Optique|Mécanique|Thermodynamique'],
  ['Anglais','lang','Vocabulaire|Grammaire|Synthèse|Expression orale']]},
 {id:'prepa_autre',label:'Autre (MP, PC, PSI, ECG…) : je choisis mes matières, programme à ajouter',subjects:[]}]},
univ:{label:'Université',situation:['univ'],filieres:[
 {id:'l1_mi',label:'Licence 1 Maths-Info',subjects:[
  ['Analyse','calc','Nombres réels et suites|Limites et continuité|Dérivabilité|Développements limités|Intégrale de Riemann|Séries numériques'],
  ['Algèbre','calc','Logique et ensembles|Applications|Nombres complexes|Arithmétique|Polynômes|Systèmes linéaires et matrices|Espaces vectoriels|Applications linéaires'],
  ['Informatique','code','Algorithmique de base|Programmation Python|Structures de données|Récursivité|Complexité'],
  ['Anglais','lang','Vocabulaire scientifique|Grammaire|Compréhension|Expression']]},
 {id:'l1_droit',label:'Licence 1 Droit',subjects:[
  ['Introduction au droit','memo','Sources du droit|Personnalité juridique|Preuve|Organisation judiciaire'],
  ['Droit constitutionnel','memo','Théorie de l’État|Constitution de 1958|Pouvoir exécutif|Parlement|Contrôle de constitutionnalité'],
  ['Droit civil','memo','Les personnes|La famille|Les biens|Introduction aux obligations'],
  ['Histoire du droit','memo','Droit romain|Droit médiéval|Ancien Régime|Révolution et codification'],
  ['Anglais juridique','lang','Vocabulaire juridique|Compréhension|Expression']]},
 {id:'univ_autre',label:'Autre : je choisis mes matières moi-même',subjects:[]}]}
};
window.PROG=PROG;
/* Niveaux proposés selon la situation (question 1.3) */
window.LEVELS_BY_SIT={
 lycee:['seconde','premiere','terminale'], prepa:['prepa'], univ:['univ'],
 ecole:[], alt:[], actif:[], autre:[]};
})();
