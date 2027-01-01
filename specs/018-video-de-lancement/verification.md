# Vérification : la vidéo de lancement dans sa carte

1er janvier 2027. Base : `chantier/15-accueil` au commit ab0476e, plus les modifications de ce chantier
(arbre de travail avant commit ; le commit qui les porte suit ce fichier).

## Contrôles exécutés

| Contrôle | Résultat |
|---|---|
| `npm run typecheck` | Réussi |
| `npm run lint` | 0 erreur, 4 avertissements déjà présents |
| `npm test` | 45 tests réussis sur 45 |
| `npm run build` | Réussi ; vidéos dans le build : large 3,0 Mo, carrée 1,9 Mo |
| Parcours Playwright (acceptation et compléments, trois écrans) | 66 réussis, 24 ignorés, 9 échecs |

Les 9 échecs sont les tests 2 et 8 de `tests/acceptation/accueil.spec.ts` sur les trois écrans. Le
test 2 attend une liste de titres sans « Quel problème voulez-vous résoudre ? » ; le test 8 attend
« Étape 1 sur 3 ». Ils portent sur la question et la réservation, pas sur la vidéo. Non rejoués sur
la base sans ce chantier : leur antériorité reste à confirmer.
Les parcours qui touchent la vidéo passent : pause et reprise (6), animations réduites (9), la carte
qui grandit vers Méthode et le retour, téléphone tourné sur « Vidéo de lancement ».

Les parcours ont été lancés avec un serveur d'aperçu démarré à la main sur 127.0.0.1 et le Chromium
de l'environnement, parce que cet environnement n'a pas d'IPv6 ni le navigateur attendu par la
configuration. Aucun fichier de configuration du dépôt n'a été modifié.

## Rendu regardé (Chromium, site construit)

| Écran | Fichier lu | Constat |
|---|---|---|
| Téléphone 390 × 700 | carré 1080 × 1080 | Lecture en cours, carte 350 × 362 remplie |
| Tablette 820 × 1180 | large 1920 × 1080 | Lecture en cours, carte 780 × 345 remplie |
| Ordinateur 1440 × 900 | large 1920 × 1080 | Lecture en cours, carte 960 × 424 remplie |
| Ordinateur, animations réduites | aucun (pas de chargement) | Image à 1,2 s affichée, bouton lecture |

Transition vers Méthode regardée sur ordinateur et téléphone : la vidéo garde son cadrage, grandit
jusqu'à l'écran, puis « Méthode » s'écrit.

## Non vérifié

- Safari et iPhone réel, thème sombre, tailles intermédiaires, téléphone couché.
- L'image d'attente noire à 0 s sur une connexion lente : à juger par Elias sur l'aperçu.
- Aucun déploiement, aucune prévisualisation Vercel.
