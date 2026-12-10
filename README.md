# Portail des applications — SAR Bordeaux

Page d'accueil : https://sar-bordeaux.github.io/

Chaque application vit dans son propre dépôt de l'organisation (indépendance : un bug ou une mise à jour n'affecte pas les autres).
Le portail ne contient que des liens, lus dans `apps.json`.

## Ajouter une application
1. Créer un dépôt public dans l'organisation (ex. `mon-appli`), y déposer `index.html`, activer GitHub Pages (Settings → Pages → branche `main`, dossier `/root`).
2. Ajouter un bloc dans `apps.json` avec `"url": "/mon-appli/"`.
La tuile apparaît chez tous les utilisateurs à la prochaine ouverture du portail.

## Publier une mise à jour d'une appli
Incrémenter **ensemble** `APP_VERSION` (dans `index.html`, script « Mise à jour » et ligne « Version x du … » du pied de page) et `version.json` (`{"v":"…","date":"JJ/MM/AAAA"}`).
Les utilisateurs voient alors la barre « Nouvelle version disponible — Mettre à jour ».

## Mode hors ligne
Chaque appli a son `sw.js` (réseau d'abord, cache en secours ; ne gère que ses propres caches, préfixés par son nom).
Le `sw.js` du portail ne répond que pour les fichiers du portail et les icônes des tuiles, jamais pour les applis.
À l'ouverture, le portail installe aussi le mode hors ligne de chaque appli interne listée dans `apps.json` (elle doit avoir un `sw.js` à sa racine).
Pour une nouvelle appli : `python3 make_sw.py <dossier> <nom>` (script de Claude) ou copier le `sw.js` d'une autre appli et mettre à jour la liste PRECACHE.
