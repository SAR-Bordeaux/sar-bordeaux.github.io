# Portail des applications — SAR Bordeaux

Page d'accueil : https://sar-bordeaux.github.io/

Chaque application vit dans son propre dépôt de l'organisation (indépendance : un bug ou une mise à jour n'affecte pas les autres).
Le portail ne contient que des liens, lus dans `apps.json`.

## Ajouter une application
1. Créer un dépôt public dans l'organisation (ex. `mon-appli`), y déposer `index.html`, activer GitHub Pages (Settings → Pages → branche `main`, dossier `/root`).
2. Ajouter un bloc dans `apps.json` avec `"url": "/mon-appli/"`.
La tuile apparaît chez tous les utilisateurs à la prochaine ouverture du portail.
