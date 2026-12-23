# Lecteur de cours

Ce dossier reprend **Folio**, de [proclus381](https://github.com/proclus381/folio) (version c6ba05a).
Réutilisation faite d'après l'autorisation donnée publiquement par son auteur, selon la responsable de Neronal.
Le dépôt d'origine ne contient pas de fichier de licence : garder une trace de cette autorisation.

Les droits sur Folio restent à son auteur. La licence de Neronal ne s'applique pas à ce dossier.
Les bibliothèques (three.js, PDF.js, pdf-lib) et les polices gardent leurs licences, dans `vendor/` et `fonts/`.

Modifications pour Neronal :
- `js/neronal.js` (nouveau) : ouvre un PDF de Neronal, garde les marques dans ses sauvegardes, prévient quand le livre est fermé ;
- `js/francais.js` (nouveau) : interface en français ;
- `js/store.js` : un PDF de Neronal est lu là où il est déjà rangé, sans deuxième copie ;
- `js/main.js`, `js/palette.js`, `js/ui.js` : pas de service worker ; le fond reprend celui du thème de Neronal ;
- `index.html` : bouton « ⋯ » qui affiche le décor et les réglages, langue et chargement des deux nouveaux fichiers.
