# Fiche : la section Méthode et la barre

Auteur : Elias · Date : 2026-12-29 · Statut : acceptée le 2026-12-29
Chantier : https://github.com/Eliassylla/porfolio-elias/issues/17 · Circuit court

## Ce qui change et pourquoi

L'accueil s'arrêtait après Services. Il explique maintenant comment se passe un projet, en cinq étapes. La barre
disait seulement « Accueil » : elle montre qui est derrière le site et permet de réserver.

## Ce qui sera visible

- **Barre.** Avant : la photo seule et le lien « Accueil ». Après : la photo dézoomée et « Elias Sylla », qui ouvrent la
  carte de présentation, et « Réserver un appel » à droite une fois l'introduction passée.
- **Fin de Services.** La carte vidéo grandit avec le scroll, là où la vidéo en est, remplit l'écran, s'éclaircit et
  laisse place à « Méthode ». En remontant, elle redevient une carte.
- **Méthode.** Cadrage, Conception, Réalisation, Test, Livraison. La page reste en place pendant que les étapes
  arrivent une par une ; elles repartent quand on remonte. Avec « moins d'animations », tout est affiché sans mouvement.

Décisions d'Elias, le 29 décembre : cinq étapes générales plutôt qu'un exemple qui avance ; dessins choisis pour
Réalisation (l'avancement, 70 %), Test (trois cas, le dernier encore en cours) et Livraison (carte bleue) ; mouvement
validé dans l'aperçu.

## Comment on vérifie

- `tests/complements/methode.spec.ts`, sur téléphone, tablette et ordinateur : la carte reste en place et remplit
  l'écran, jamais deux étapes n'arrivent ensemble, le retour en arrière referme la carte, les étapes ne se chevauchent pas.
- Test d'acceptation 2 de `specs/015-nouvel-accueil` : la liste des titres reçoit « Méthode » et ses cinq étapes, avec
  l'accord d'Elias du 29 décembre. Aucun autre test d'acceptation ne change.
- Tests, Typage, Lint, Compilation et Parcours au vert ; page regardée dans l'aperçu, et par Elias sur son téléphone.
