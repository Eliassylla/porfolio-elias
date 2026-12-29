# Plan : nouvel accueil (à partir de spec.md du 2026-12-29)

Chantier : https://github.com/Eliassylla/porfolio-elias/issues/15 · Branche : `chantier-15-accueil`
Statut : validé le 2026-12-29. Les demandes d'Elias après l'aperçu (transition retenue sur téléphone, vidéo entière, exemples en boucle) sont dans les décisions 4 à 13 de la spec, qui font foi.

## Fichiers qui changent

Créés :
- `src/sections/accueil/` : l'introduction, les deux phrases, Services et ses trois cartes, plus les pièces communes (curseur nommé, squelette).
- `src/components/layout/CartePresentation.tsx` : la carte ouverte depuis la photo.
- `src/assets/accueil/` : le fond de l'introduction (téléphone et ordinateur), la vidéo de 4 s et sa première image ; `public/fonts/` : Inter et sa licence.
- `playwright.config.ts`, `tests/acceptation/accueil.spec.ts`.

Modifiés :
- `src/pages/Home.tsx` : n'affiche plus que le nouvel accueil.
- `src/components/layout/Header.tsx` et `Footer.tsx` : la barre validée, le bas de page réduit.
- `src/App.tsx`, `ThemeProvider.tsx` : thème clair seul, ligne de progression du scroll retirée.
- `src/index.css` (police Inter, couleurs des images), `src/data/business.ts` et `index.html` (textes pour Google), `public/og-image.png`.
- `package.json`, `package-lock.json`, `.github/workflows/quality.yml` : un seul outil ajouté, Playwright, et un contrôle « Parcours ».
- `CLAUDE.md` : la règle sur le thème et la liste des contrôles.

Jamais touchés : la réservation (`src/components/booking/`, `api/`, `worker/`), les anciennes sections et leurs animations (gardées, non affichées), les règles de protection GitHub, Vercel.

## Ordre du travail

Un commit et un envoi par étape, avec tous les contrôles relancés.

1. Playwright et les tests d'acceptation, rouges par construction.
2. La page vide de ses anciennes sections, la police, la barre, le bas de page, la carte de présentation.
3. L'introduction.
4. Les deux phrases.
5. Automatisation, puis Application sur mesure, puis Vidéo de lancement.
6. Textes pour Google et image de partage.
7. Comparaison du rendu avec les images validées, corrections, `verification.md`.
8. Relecture du code par un relecteur neuf, puis l'aperçu à Elias.

## Tests d'acceptation

Dans `tests/acceptation/accueil.spec.ts`, joués par GitHub dans un vrai navigateur sur trois tailles : téléphone (390 px), tablette (820 px), ordinateur (1440 px).

| Scénario | Ce que le test fait |
|---|---|
| 1. L'introduction se joue | ouvre la page, attend l'état prêt en moins de 4 s, vérifie titre, texte et bouton |
| 2. Rien d'ancien ne reste | descend jusqu'en bas, compare la liste des titres, refuse « agent IA », « OpsAgents », « audit », « Notes » |
| 3 et 4. Le scroll | mesure la position des phrases à chaque cran : jamais bloquées sur téléphone, retenues ailleurs |
| 5. Un service se joue | la carte attend hors écran, démarre à son arrivée, finit sur l'image validée |
| 6. La vidéo | pause, puis lecture |
| 7. La présentation | ouvre, ferme au bouton, au clavier et à côté, retrouve la place et le focus |
| 8. La réservation | va jusqu'au choix du créneau, depuis l'introduction et depuis la carte |
| 9. Moins d'animations | tout est affiché tout de suite, la vidéo ne démarre pas |
| 10. Tous les écrans | rien ne déborde, rien ne se chevauche, la barre ne cache pas le bas de page |

La réservation est simulée : aucun vrai rendez-vous n'est créé. Les 37 tests existants restent inchangés et doivent rester verts.

Une fois ce plan validé, ces tests ne changent plus sans l'accord d'Elias. La règle de refus `Edit(/tests/acceptation/**)` s'ajoute par Elias avec `/permissions` ; en attendant, la PR note le commit des tests, et la relecture vérifie qu'ils n'ont pas bougé.

## Risques

| Risque | Parade |
|---|---|
| Le défilement adouci actuel gêne les phrases retenues (étape la plus risquée) | utiliser la retenue de GSAP prévue pour lui, et mesurer avec le test 3 et 4 |
| L'introduction retarde la lecture ou cache le contenu à Google | le texte est dans la page dès le départ, seul son affichage est animé |
| Animations saccadées sur téléphone | n'animer que position, taille et transparence ; flou limité ; essai sur le téléphone d'Elias |
| Page lourde | les anciennes animations ne sont plus chargées ; la vidéo se charge à l'approche |
| La vidéo ne démarre pas seule sur iPhone | sans son et lecture dans la page ; sinon première image et bouton de lecture |

Options écartées : Playwright seulement en local (personne ne le relancerait) ; tests sans navigateur (ils ne prouvent ni le scroll ni la vidéo).

## Preuves

- Les tests d’acceptation ci-dessus, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
- Des captures des trois tailles, comparées aux images de `images/`.
- L'aperçu Vercel, essayé par Elias sur son téléphone et son ordinateur : il est privé, l'agent ne peut pas l'ouvrir.

## Écritures prévues hors du dépôt local

Envois sur la branche, commentaires d'étape dans la PR, aperçu Vercel à chaque envoi. Aucune fusion, aucune mise en ligne.
