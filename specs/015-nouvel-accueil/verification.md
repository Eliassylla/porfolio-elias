# Vérification : nouvel accueil

Chantier : https://github.com/Eliassylla/porfolio-elias/issues/15 · 2026-12-29

## Contrôles

Tests, Typage, Lint et Compilation sont relancés par GitHub à chaque envoi, comme les parcours
en vrai navigateur (Chromium) sur 390 x 700, 820 x 1180 et 1440 x 900. L'état exact est celui
des contrôles de la PR. La réservation y est simulée.

## Écart connu

Le test 5 (« Chaque service se joue à son arrivée ») échoue sur tablette. Le geste du test fait
défiler plus vite que le défilement adouci : la page avance encore après la mesure, la carte
suivante arrive vraiment à l'écran et démarre, ce que la spec demande. Le test est protégé : sa
correction (attendre que la page se pose) attend l'accord d'Elias.

## Comparaison avec les images validées

Faite sur 90 relevés de positions écrits par le navigateur, trois tailles, trente moments :
aucun débordement, aucun texte qui en recouvre un autre. Sur téléphone, l'introduction, les
cartes de service (350 x 362), la barre et la carte de présentation (366 x 676) ont les tailles
des dessins, et les textes se coupent aux mêmes endroits.

Les dernières images d'Automatisation et d'Application ont aussi été dessinées à part et
regardées. Les captures de la page entière sont dans GitHub (job « Captures »), mais l'agent n'a
pas pu les télécharger ni ouvrir l'aperçu Vercel : le regard final est celui d'Elias.

## Adaptations hors des dessins

- Carte de présentation limitée à 704 px de haut sur les grands écrans, pour éviter un grand vide.
- Une carte de service démarre quand sa moitié est visible, pour qu'on voie le début.
- Un téléphone couché garde un scroll libre.

## Relecture

Un relecteur neuf a relu le diff : huit constats. Corrigés : page qui plantait quand la fenêtre
passait sous 768 px, scroll retenu sur téléphone couché, bouton de la carte coupé sur écran très
bas, vidéo et retour en haut qui ignoraient la réduction des animations, job « Captures » qui
bloquait, commentaires faux et fichier orphelin. Les trois premiers ont un test dans
`tests/complements/`.

À décider par Elias :

- sur téléphone, le texte de l'introduction passe sur des nuages clairs, avec un contraste estimé
  trop faible par endroits (non mesuré à l'écran) ;
- la réservation dit encore « audit » (hors de ce chantier).
