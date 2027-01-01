# Vérification : la vidéo de lancement dans sa carte

1er janvier 2027. Contrôles rejoués sur le commit de fusion de `main` (fe89aa5, PR #20 comprise) dans
la branche, arbre propre. Seul ce fichier a changé ensuite. Les captures, elles, ont été regardées sur
4ef4811, avant cette mise à jour, qui ne touche ni la carte vidéo ni la transition vers Méthode.

## Contrôles exécutés

| Contrôle | Résultat |
|---|---|
| `npm run typecheck` | Réussi |
| `npm run lint` | 0 erreur, 4 avertissements déjà présents |
| `npm test` | 47 tests réussis sur 47 |
| `npm run build` | Réussi ; vidéos dans le build : large 3,0 Mo, carrée 1,9 Mo |
| Parcours Playwright (acceptation et compléments, trois écrans) | 81 réussis, 24 ignorés, 0 échec |

Avant la PR #20, les tests d'acceptation 2 et 8 échouaient sur les trois écrans ; elle les a mis à jour.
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

## Ouverture à 0,10 s

Retour d'Elias sur l'aperçu, le 1er janvier 2027 : la vidéo démarre seule sur son iPhone ; l'ouverture
est à prendre à 0,10 s. Les deux MP4 sont recoupés de trois images (537 images, 17,9 s) et réencodés
depuis les MP4 déjà livrés : SSIM 0,999 avec eux. Large 3,1 Mo, carré 1,9 Mo.
Rejoués sur ce changement : compilation, parcours d'acceptation et de Méthode, 42 réussis, 0 échec.
