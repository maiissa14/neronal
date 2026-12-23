/* Programmes types (titres de chapitres, à titre indicatif : à adapter au cours de ton établissement).
   Format : PROG[niveau] = { label, situation, filieres:[{id,label,subjects:[[nom, type, "chap1|chap2|..."]]}] }
   Types de matière : calc (sciences), lang (langue), memo (par cœur), redac (rédaction), code (programmation), autre. */
(function(){
const M_SEC='Arithmétique|Nombres réels|Calcul littéral et algèbre|Vecteurs et problèmes de géométrie|Droites du plan|Représentation des fonctions|Variations et extremums|Information chiffrée et statistique descriptive|Croisement de deux variables qualitatives|Probabilités|Ensembles et logique|Algorithmique et programmation|Automatismes';
const M_PRE='Suites numériques|Second degré|Dérivation|Variations et courbes représentatives|Fonction exponentielle|Trigonométrie|Calcul vectoriel et produit scalaire|Géométrie repérée|Probabilités conditionnelles et indépendance|Variables aléatoires réelles|Algorithmique et programmation|Automatismes';
const PROG={
sixieme:{label:'Sixième',situation:['lycee'],auto:1,filieres:[
 {id:'sixieme_gen',label:'Sixième : toutes les matières',subjects:[
  ['Français','redac','Le monstre, aux limites de l’humain|Récits d’aventures|Récits de création, création poétique|Résister au plus fort : ruses, mensonges et masques|Grammaire et conjugaison|Orthographe et vocabulaire'],
  ['Mathématiques','calc','Nombres entiers et décimaux|Fractions|Quatre opérations et calcul mental|Longueurs et périmètres|Aires et volumes|Durées et angles|Figures planes|Symétrie axiale|Solides et vision dans l’espace|Données et probabilités|Proportionnalité|Initiation à la pensée informatique'],
  ['Histoire-géographie','memo','Histoire : la longue histoire de l’humanité et des migrations|Histoire : récits fondateurs et citoyenneté dans la Méditerranée antique|Histoire : l’Empire romain dans le monde antique|Géographie : habiter une métropole|Géographie : habiter un espace de faible densité|Géographie : habiter les littoraux|Géographie : le monde habité'],
  ['Sciences','memo','Matière, mouvement, énergie et information|Le vivant, sa diversité et ses fonctions|La planète Terre et les êtres vivants dans leur environnement'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension écrite et orale|Expression écrite et orale']]}]},
cinquieme:{label:'Cinquième',situation:['lycee'],auto:1,filieres:[
 {id:'cinquieme_gen',label:'Cinquième : toutes les matières',subjects:[
  ['Français','redac','Devenir héroïne ou héros : destins romanesques|Le voyage en poésie|Le théâtre qui renverse la société|Des histoires pour plaire et instruire|Grammaire et conjugaison|Orthographe et vocabulaire'],
  ['Mathématiques','calc','Opérations et priorités|Nombres relatifs|Fractions et nombres rationnels|Puissances|Calcul littéral|Proportionnalité et pourcentages|Statistiques|Probabilités|Symétrie centrale|Triangles et angles|Parallélogrammes|Aires et volumes|Algorithmique et programmation|Automatismes'],
  ['Histoire-géographie','memo','Histoire : chrétientés et islam, des mondes en contact|Histoire : société, Église et pouvoir dans l’Occident féodal|Histoire : l’Europe et le monde aux XVIe et XVIIe siècles|Géographie : démographie et inégal développement|Géographie : des ressources limitées à gérer|Géographie : prévenir les risques, s’adapter au changement global'],
  ['SVT','memo','La planète Terre, l’environnement et l’action humaine|Le vivant et son évolution|Le corps humain et la santé'],
  ['Physique-chimie','calc','Organisation et transformations de la matière|Mouvement et interactions|L’énergie, ses transferts et ses conversions|Des signaux pour observer et communiquer'],
  ['Technologie','autre','Objets et systèmes : usages et interactions|Objets et systèmes : structure et fonctionnement|Création, conception et innovation'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension écrite et orale|Expression écrite et orale'],
  ['Langue vivante 2','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension|Expression']]}]},
quatrieme:{label:'Quatrième',situation:['lycee'],auto:1,filieres:[
 {id:'quatrieme_gen',label:'Quatrième : toutes les matières',subjects:[
  ['Français','redac','Dire l’amour|Individu et société : confrontations de valeurs|La fiction pour interroger le réel|Informer, s’informer, déformer|La ville, lieu de tous les possibles|Grammaire et conjugaison|Orthographe et vocabulaire'],
  ['Mathématiques','calc','Nombres relatifs : produits et quotients|Fractions : opérations|Puissances|Calcul littéral|Équations|Théorème de Pythagore|Théorème de Thalès|Cosinus d’un angle|Translations|Pyramides et cônes|Proportionnalité et pourcentages|Statistiques|Probabilités|Algorithmique et programmation'],
  ['Histoire-géographie','memo','Histoire : le XVIIIe siècle, expansions, Lumières et révolutions|Histoire : l’Europe et le monde au XIXe siècle|Histoire : société, culture et politique dans la France du XIXe siècle|Géographie : l’urbanisation du monde|Géographie : les mobilités humaines transnationales|Géographie : des espaces transformés par la mondialisation'],
  ['SVT','memo','La planète Terre, l’environnement et l’action humaine|Le vivant et son évolution|Le corps humain et la santé'],
  ['Physique-chimie','calc','Organisation et transformations de la matière|Mouvement et interactions|L’énergie, ses transferts et ses conversions|Des signaux pour observer et communiquer'],
  ['Technologie','autre','Objets et systèmes : usages et interactions|Objets et systèmes : structure et fonctionnement|Création, conception et innovation'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension écrite et orale|Expression écrite et orale'],
  ['Langue vivante 2','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension|Expression']]}]},
troisieme:{label:'Troisième',situation:['lycee'],auto:1,filieres:[
 {id:'troisieme_gen',label:'Troisième : toutes les matières',subjects:[
  ['Français','redac','Se raconter, se représenter|Dénoncer les travers de la société|Visions poétiques du monde|Agir dans la cité : individu et pouvoir|Progrès et rêves scientifiques|Grammaire et conjugaison|Orthographe et vocabulaire'],
  ['Mathématiques','calc','Divisibilité et nombres premiers|Puissances et écriture scientifique|Calcul littéral et factorisation|Équations|Notion de fonction|Fonctions linéaires et affines|Théorème de Thalès et réciproque|Trigonométrie|Homothéties et rotations|Géométrie dans l’espace|Grandeurs composées|Statistiques|Probabilités|Algorithmique et programmation'],
  ['Histoire-géographie','memo','Histoire : l’Europe, théâtre majeur des guerres totales|Histoire : le monde depuis 1945|Histoire : Françaises et Français dans une République repensée|Géographie : dynamiques territoriales de la France|Géographie : aménager le territoire|Géographie : la France et l’Union européenne'],
  ['SVT','memo','La planète Terre, l’environnement et l’action humaine|Le vivant et son évolution|Le corps humain et la santé'],
  ['Physique-chimie','calc','Organisation et transformations de la matière|Mouvement et interactions|L’énergie, ses transferts et ses conversions|Des signaux pour observer et communiquer'],
  ['Technologie','autre','Objets et systèmes : usages et interactions|Objets et systèmes : structure et fonctionnement|Création, conception et innovation'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension écrite et orale|Expression écrite et orale'],
  ['Langue vivante 2','lang','Vocabulaire thématique|Grammaire et conjugaison|Compréhension|Expression']]}]},
seconde:{label:'Seconde',situation:['lycee'],auto:1,filieres:[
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
  ['Mathématiques','calc',M_PRE],
  ['Physique-chimie','calc','Constitution et transformations de la matière|Mouvement et interactions|L’énergie : conversions et transferts|Ondes et signaux'],
  ['SES','memo','Le marché concurrentiel|Les marchés imparfaitement concurrentiels|Les défaillances du marché|Le financement des agents économiques|La monnaie et sa création|La socialisation|Les liens sociaux|La déviance|L’opinion publique|Le vote|Assurance et protection sociale|L’organisation des entreprises'],
  ['Français','redac','Le roman et le récit|La poésie|Le théâtre|La littérature d’idées'],
  ['Histoire-géographie','memo','Histoire : l’Europe face aux révolutions|Histoire : la France dans l’Europe des nationalités|Histoire : la IIIe République avant 1914|Histoire : la Première Guerre mondiale|Géographie : la métropolisation|Géographie : les espaces de production|Géographie : les espaces ruraux|Géographie : la Chine'],
  ['Anglais','lang','Vocabulaire thématique|Grammaire|Compréhension|Expression']]},
 {id:'pre_mnsi',label:'Spécialités Maths, NSI, Physique-chimie',subjects:[
  ['Mathématiques','calc',M_PRE],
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
/* Voie générale : tronc commun et spécialités, à composer. Titres indicatifs, à comparer avec son cours. */
{const of=(lv,n)=>{for(const f of PROG[lv].filieres)for(const s of f.subjects)if(s[0]===n)return s;return null};
window.SPE_LYC={
 premiere:{max:3,common:['Français','Histoire-géographie','Anglais'].map(n=>of('premiere',n)),spe:[of('premiere','Mathématiques'),of('premiere','Physique-chimie'),
  ['SVT','memo','Les divisions cellulaires|La réplication de l’ADN|Mutations et variabilité génétique|L’histoire humaine lue dans son génome|L’expression du patrimoine génétique|Les enzymes|La structure du globe terrestre|La dynamique de la lithosphère|Les écosystèmes|L’humanité et les écosystèmes|Variation génétique et santé|Le système immunitaire'],
  of('premiere','SES'),
  ['HGGSP','memo','Comprendre un régime politique : la démocratie|Analyser les dynamiques des puissances internationales|Étudier les divisions politiques du monde : les frontières|S’informer : un regard critique sur les sources|Analyser les relations entre États et religions'],
  ['HLP','redac','Les pouvoirs de la parole : l’art de la parole|Les pouvoirs de la parole : l’autorité de la parole|Les pouvoirs de la parole : les séductions de la parole|Les représentations du monde : découverte du monde et pluralité des cultures|Les représentations du monde : décrire, figurer, imaginer|Les représentations du monde : l’homme et l’animal'],
  ['LLCE Anglais','lang','Imaginaires|Rencontres|Méthode : synthèse de documents|Méthode : expression orale'],
  of('premiere','NSI')]},
 terminale:{max:2,common:['Philosophie','Histoire-géographie','Anglais'].map(n=>of('terminale',n)),spe:[of('terminale','Mathématiques'),of('terminale','Physique-chimie'),
  ['SVT','memo','L’origine du génotype des individus|La complexification des génomes|L’évolution des génomes dans les populations|Le temps et les roches|Les traces du passé mouvementé de la Terre|L’organisation des plantes à fleurs|La plante, productrice de matière organique|La reproduction de la plante|La domestication des plantes|Les climats de la Terre|Le mouvement et le système nerveux|La cellule musculaire et l’énergie|Le contrôle de la glycémie|Le stress'],
  of('terminale','SES'),
  ['HGGSP','memo','De nouveaux espaces de conquête|Faire la guerre, faire la paix|Histoire et mémoires|Le patrimoine : identifier, protéger, valoriser|L’environnement, entre exploitation et protection|L’enjeu de la connaissance'],
  ['HLP','redac','La recherche de soi : éducation, transmission et émancipation|La recherche de soi : les expressions de la sensibilité|La recherche de soi : les métamorphoses du moi|L’humanité en question : création, continuités et ruptures|L’humanité en question : histoire et violence|L’humanité en question : l’humain et ses limites'],
  ['LLCE Anglais','lang','Arts et débats d’idées|Expression et construction de soi|Voyages, territoires, frontières|Méthode : synthèse de documents|Méthode : traduction'],
  ['NSI','code','Structures de données|Bases de données|Architectures matérielles, systèmes et réseaux|Langages et programmation|Algorithmique|Histoire de l’informatique']]}};
for(const y of Object.values(window.SPE_LYC)){y.common=y.common.filter(Boolean);y.spe=y.spe.filter(Boolean)}}
/* ce que l'élève doit savoir sur la date des programmes (calendrier officiel connu en décembre 2026) */
window.PROG_NOTE={sixieme:'Maths : programme de 2025.',cinquieme:'Maths et français : nouveaux programmes de la rentrée 2026.',
 quatrieme:'Les programmes de maths et de français de 4e changent à la rentrée 2027.',troisieme:'Les programmes de maths et de français de 3e changent à la rentrée 2028.',
 seconde:'Maths : nouveau programme de la rentrée 2026.',premiere:'Maths : nouveau programme de la rentrée 2026.',terminale:'Le programme de maths de terminale change à la rentrée 2027.'};
/* Niveaux proposés selon la situation (question 1.3) */
window.LEVELS_BY_SIT={
 lycee:['sixieme','cinquieme','quatrieme','troisieme','seconde','premiere','terminale'], prepa:['prepa'], univ:['univ'],
 ecole:[], alt:[], actif:[], autre:[]};
})();
