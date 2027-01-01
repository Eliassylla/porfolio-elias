# Spec courte : la vidéo de lancement dans sa carte

Auteur : Elias · Date : 1er janvier 2027 · Pas d'issue · Périmètre accepté par Elias le 1er janvier 2027 à 12:10.

## Ce qui change et pourquoi

La carte « Vidéo de lancement » de la section Services montrait encore la vidéo ChatGPT. Elle joue
maintenant la vidéo de lancement, exportée du Studio dans deux formats validés par Elias.

## Ce qu'Elias verra

- Avant : la vidéo ChatGPT (42 s, carrée 900 × 900) sur tous les écrans.
- Après : la vidéo de lancement (18 s, sans son). Carrée 1080 × 1080 sur téléphone, 16:9 en
  1920 × 1080 à partir de 768 px de large. Le cadre de la carte ne change pas : sur grand écran il
  coupe environ 21 % de la hauteur de la vidéo, comme annoncé.
- Ouverture à 0,10 s (choix d'Elias le 1er janvier 2027, après l'avoir vue à 0 s, noire) : les trois
  premières images sont coupées, et l'image d'attente est la première image du fichier. Avec les animations réduites, la vidéo ne joue pas : la carte
  montre l'image à 1,2 s.
- La transition vers « Méthode » garde le cadrage de la carte pour une vidéo carrée comme pour une
  vidéo 16:9.
- Inchangé : bouton pause, chargement à l'approche, textes de la carte, reste de l'accueil.
- Hors périmètre : WebM, stockage externe, autres cartes.

Fichiers : MP4 H.264, 30 i/s, sans piste son. Large 3,1 Mo, carré 1,9 Mo. Les fichiers
`video-chatgpt.mp4`, `video-debut.webp` et `video-image.webp` sont retirés.

## Comment vérifier

Voir `verification.md`. Envoi, PR, fusion et déploiement : accords séparés, selon
`docs/methode/autonomie.md`.
