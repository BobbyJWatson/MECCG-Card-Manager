# MECCG Card Manager

Application de bureau (Electron) pour gérer ta collection de cartes *Middle-earth Collectible Card Game*, répliquant le fonctionnement du site middle-earth-lorekeeper.lovable.app.

## Utilisation

Aucune installation n'est requise pour utiliser l'application : lance simplement le fichier `MECCG Card Manager 1.0.0.exe` (version portable) qui t'a été livré séparément.

Tes données de collection sont sauvegardées automatiquement (à chaque clic +/-) dans un fichier `collection.json`, situé dans ton dossier utilisateur Windows :
`%APPDATA%\meccg-card-manager\collection.json`

Ta langue choisie est mémorisée de la même façon, dans `%APPDATA%\meccg-card-manager\settings.json`.

Au tout premier lancement, l'application importe automatiquement la collection que tu avais sur le site web (`data/initial-collection.json`).

L'application s'ouvre en plein écran. Appuie sur **F11** si tu veux repasser en mode fenêtré.

Un **écran d'accueil** propose 3 boutons : **Collection** (les onglets par extension), **Summary Global** (les statistiques globales, sur sa propre page), et **Settings** (plus petit, en dessous). Le bouton **← Accueil** en haut à gauche de chaque écran ramène à cet accueil (la touche **Échap** fait pareil).

Dans **Settings**, les boutons **Export Xls** / **Export JSON** / **Import JSON** te permettent de sauvegarder ou restaurer ta collection ailleurs (clé USB, cloud, etc.) — utile pour ne jamais perdre ta progression. Le bouton **Reset Collection** ouvre un écran où tu peux remettre à zéro les cartes possédées d'une série précise (bouton **Reset** sur chaque ligne) ou de toute la collection d'un coup (**Reset all series**) ; chaque remise à zéro demande une confirmation, car l'action est irréversible.

Clique sur le **nom d'une carte** dans le tableau pour ouvrir sa fiche détaillée : texte complet, artiste, noms en 7 autres langues (quand ils diffèrent de la langue affichée), image de la carte, et un clic sur l'image l'affiche en grand.

Le cadre **Languages** de Settings permet de basculer toute l'interface de l'application (menus, boutons, en-têtes, messages) et les **noms des cartes** en anglais, français, allemand, italien, espagnol, néerlandais, finnois ou japonais. Le choix est mémorisé et repris au prochain lancement. Le texte des règles des cartes (le paragraphe descriptif) ainsi que le type/l'alignement/la rareté et les noms des séries restent toujours en anglais : ce sont des termes de jeu, et seule la base de cartes fournit une traduction fiable des noms — pas de ce vocabulaire-là.

## Dossier d'images

L'application affiche les visuels des cartes à partir du dossier `images/en-remaster/`, directement à l'intérieur de ce dossier applicatif :

```
MECCG Card Manager\        (cette application)
├── images\
│   └── en-remaster\
│       ├── tw\ ...
│       ├── td\ ...
│       └── ...
├── main.js
├── data\ ...
└── ...
```

En mode développement (`npm start`) comme dans l'appli reconstruite, les images sont donc toujours au même endroit, à l'intérieur du dossier de l'appli — plus besoin d'un dossier voisin séparé. Sur les 1679 cartes, 1671 ont une image correspondante (8 cartes assez rares — des variantes "Ahunt" du set Against the Shadow — n'ont pas d'image dans le dépôt fourni ; l'appli affiche alors "Image non disponible" proprement).

## Modifier le code / reconstruire l'application

Ce dossier contient le code source complet. Pour le modifier :

1. Installe [Node.js](https://nodejs.org/) (version 18 ou plus récente).
2. Ouvre un terminal dans ce dossier, puis :
   ```
   npm install
   npm start
   ```
   Cela lance l'application en mode développement (tu peux éditer `index.html`, `style.css`, `renderer.js`, `main.js`, puis relancer `npm start` pour voir les changements).

3. Pour reconstruire un `.exe` distribuable après une modification :
   ```
   npm run dist
   ```
   Le résultat apparaît dans le dossier `release/` (`MECCG Card Manager 1.0.0.exe` et une version `.zip`). **Les 221 Mo d'images du dossier `images/en-remaster/` sont copiés automatiquement à l'intérieur du `.exe`** (voir `"extraResources"` dans `package.json`) : l'appli reconstruite est totalement autonome et tu peux la partager telle quelle (le fichier fera environ 290 Mo, c'est normal avec les images incluses).

## Structure du projet

```
main.js               → Processus principal Electron (fenêtre, sauvegarde fichier + réglages, export Excel/JSON, service des images)
preload.js             → Pont sécurisé entre l'interface et main.js
index.html              → Structure de l'interface (+ fiche carte, + visionneuse d'image, + reset, + langues)
style.css               → Thème visuel (sombre/or, façon Terre du Milieu)
renderer.js              → Toute la logique de l'application (filtres, compteurs, résumé, export, fiche carte, reset, langue)
i18n.js                 → Dictionnaire de traduction de l'interface (8 langues) et fonctions d'application
data/cards-database.json → Base des 1679 cartes (figée) + noms en 8 langues + texte complet + référence image
data/initial-collection.json → Ta collection telle qu'exportée du site web (import au 1er lancement uniquement)
images/en-remaster/       → Visuels des cartes (un dossier par extension)
assets/icon.ico, icon.png → Icône de l'application
assets/background.jpg → Image de fond (affichée à 80% d'opacité derrière toute l'appli)
```

## Notes techniques

- La base de cartes (`data/cards-database.json`) a été extraite du site web d'origine, puis enrichie à partir du fichier `MECCG.xls` que tu as fourni (texte complet des cartes, noms en anglais/français/allemand/italien/espagnol/néerlandais/finnois/japonais). Comme convenu, elle est figée : il n'y aura pas de nouvelles extensions.
- Les images sont chargées via un protocole interne (`meccg-img://`) qui lit directement les fichiers du dossier `images/en-remaster/` de l'application.
- BB = Black Border, BL = Blue Border (les deux tirages physiques du jeu).
- Deux petites bizarreries héritées du site d'origine (donc conservées à l'identique pour rester fidèle) : 5 cartes promo (DM181-183, LE418-419) partagent leur identifiant avec une carte de leur extension d'origine — leur compteur de collection est donc partagé entre les deux ; et le fichier `MECCG.xls` référence aussi 3 extensions non présentes sur le site (New World, Lost Pages, Heirs of...) qui n'ont pas été intégrées ici.
- L'application ne nécessite aucune connexion internet pour fonctionner : tout est local.

## Idées d'amélioration futures

- Tri des colonnes du tableau.
- Recherche dans le texte des cartes (pas seulement le nom).
- Thème clair en option.
- Un connecteur "Middle-earth Compendium" a été repéré pendant le développement (list_sets / search_cards / get_card) — pourrait servir de source de données alternative ou de vérification croisée.

N'hésite pas à redemander de l'aide dans une prochaine session pour faire évoluer l'application — le code est entièrement à toi.
