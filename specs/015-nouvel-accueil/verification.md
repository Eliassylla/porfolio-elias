# Vérification : nouvel accueil

Chantier : https://github.com/Eliassylla/porfolio-elias/issues/15 · 2026-12-29

## Contrôles

Tests, Typage, Lint et Compilation sont relancés par GitHub à chaque envoi, comme les parcours
en vrai navigateur (Chromium) sur 390 x 700, 820 x 1180 et 1440 x 900. L'état exact est celui
des contrôles de la PR. La réservation y est simulée.

## Correction des gestes de test (tests 5 et 6)

Sur une machine lente, la page se figeait un instant : le geste la croyait posée, défilait trop
loin, et la carte ou la vidéo suivante bougeait vraiment. Avec l'accord d'Elias (2026-12-29,
« Oui, corrige le test »), le geste compte maintenant des images affichées, page immobile, avant
de vérifier. Le bouton pause de la vidéo suit aussi son étiquette.

## Transition, boucle et barre (demandes du 2026-12-29)

Acceptées par Elias (« Oui, construis-la »), puis corrigées après son essai sur iPhone :

- une bande sombre apparaissait sous la feuille claire : la feuille et les carrés dépassent
  maintenant l'écran de 12 rem ;
- la transition partait seule : c'est le scroll qui la fait avancer et reculer. Elle est finie un
  peu avant que la page reparte, et les cartes attendent sa fin pour se jouer ;
- les tests 3, 4, 5, 6 et 10 suivent ces choix.

Parcours en navigateur sur 39da931 : 37 sur 37, deux fois. La bande sombre n'a pas été revue sur
un iPhone : Chromium ne reproduit pas la barre d'adresse de Safari.

## Comparaison avec les images validées

Faite sur 90 relevés de positions écrits par le navigateur, trois tailles, trente moments :
aucun débordement, aucun texte qui en recouvre un autre. Sur téléphone, l'introduction, les
cartes de service (350 x 362), la barre et la carte de présentation (366 x 676) ont les tailles
des dessins, et les textes se coupent aux mêmes endroits.

Les dernières images d'Automatisation et d'Application ont aussi été dessinées à part et
regardées. Les captures de la page entière sont dans GitHub (job « Captures »), mais l'agent n'a
pas pu les télécharger ni ouvrir l'aperçu Vercel (connexion réservée à Elias) : le regard final est celui d'Elias.

## Adaptations hors des dessins

- Carte de présentation limitée à 704 px de haut sur les grands écrans, pour éviter un grand vide.
- Une carte de service attend d'être entière à l'écran pour se jouer.
- Un téléphone couché garde un scroll libre.

## Regard sur l'aperçu (2026-12-29)

Aperçu ouvert dans un navigateur avec le lien de partage d'Elias, en 500 x 900 et 1440 x 900, de
haut en bas. La transition avance et recule avec le scroll, reste immobile quand le scroll
s'arrête, et la feuille claire couvre tout l'écran. Aucun texte coupé ni superposé. La barre
blanche se confondait avec les cartes blanches sur ordinateur : une ombre la détache depuis. Safari sur
iPhone n'a pas été vu.

## Ordre d'arrivée dans Services (2026-12-29)

Sur le retour d'Elias (« l'animation du cadran automatisation se déclenche trop tôt ») : « Services »,
puis Automatisation et sa phrase, puis la carte en squelette, qui se joue une fois entière à l'écran.
Vu dans l'aperçu en 500 x 800 et 1440 x 800, et tenu par `tests/complements/ordre-services.spec.ts`.
Le geste des tests va maintenant jusqu'à la fin de la transition, plus longue ; aucune vérification
n'a changé. Parcours sur 00a0755 : 40 sur 40, deux fois.

## Exemples en boucle (2026-12-29)

Sur le retour d'Elias : la carte entre sur un scroll plus court, puis chaque carte enchaîne trois
exemples sans s'arrêter. Les six exemples ont été regardés dans l'aperçu en taille téléphone.
Tenu par `tests/complements/ordre-services.spec.ts` (enchaînement, pause, reprise).

## Un seul rectangle, tableur refait, vidéo entière (2026-12-29)

Version A choisie par Elias sur images. Regardé dans l'aperçu à 500 et 1440 de large : le
dépliage et le repli d'Automatisation, le passage à la ligne suivante, le tableur, sa sélection et
la transformation ligne par ligne. La vidéo ChatGPT entière (42 s, 1,7 Mo) tourne dans sa carte.

## Le bureau en fond

Vu dans l'aperçu à 1440 × 900, 1366 × 650, 800 × 992 et 1920 × 992 : titre, texte et bouton dans le
bleu, bureau et ordinateur visibles dessous. Contraste du petit texte calculé sur l'image : 4,5 ou
plus dans les fenêtres courantes. Sur téléphone, vu à 500 de large ; contraste calculé de 360 à 430 de large. Les images pèsent
97 et 47 Ko (18 Mo à la source).

## Des post-it à un suivi de devis

Vu dans l'aperçu à 500 et 1440 de large : les cinq post-it se collent, filent dans leur colonne, puis
le curseur glisse Dupont dans « Signé ».

## Sortir par le haut, entrer par le bas

Vu dans l'aperçu à 500 et 1440 de large : la liste sort ligne après ligne, la carte se vide, les
post-it montent du bas et se posent. Rien ne dépasse de la carte. Même passage dans Automatisation :
la liste cochée sort, la liste neuve monte et le curseur repart de la première ligne.

## Des messages à une semaine de rendez-vous

Vu dans l'aperçu à 500 et 1440 de large : les cinq messages arrivent, chacun s'étire en rendez-vous,
la semaine se range, puis le clic donne son heure à Petit. La boucle reprend ensuite au tableur.

## Relecture

Un relecteur neuf a relu le diff : huit constats. Corrigés : page qui plantait quand la fenêtre
passait sous 768 px, scroll retenu sur téléphone couché, bouton de la carte coupé sur écran très
bas, vidéo et retour en haut qui ignoraient la réduction des animations, job « Captures » qui
bloquait, commentaires faux et fichier orphelin. Les trois premiers ont un test dans
`tests/complements/`.

## Seconde relecture (90f8618)

Un relecteur neuf a relu tout ce qui a changé depuis la première : rien de bloquant. Corrigés :

- fenêtre d'ordinateur rétrécie sous 768 px : la page n'était plus retenue pendant la transition ;
- au clavier, le focus arrivait sur des cartes encore cachées par les phrases ;
- texte de l'introduction trop peu lisible sur un téléphone très bas (contraste recalculé sur
  l'image : 5 ou plus à 375 x 553 et 360 x 560 ; 4,2 sur la dernière ligne à 320 x 480) ;
- téléphone qu'on tourne : la page garde le service qu'on regardait ;
- caches de TypeScript retirés de Git, règle de `CLAUDE.md` et spec remises d'accord avec le site.

Les trois changements de taille et de clavier, et le retour au premier exemple, ont un test dans
`tests/complements/`. Gardé tel quel : l'image fixe de la vidéo montre le dock, plus parlant que
la dernière image du film.

À décider par Elias :

- le bouton pause des cartes est invisible (toucher la carte) : rien ne le signale à l'œil ;
- la réservation dit encore « audit » (hors de ce chantier).
