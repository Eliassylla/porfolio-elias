# Plan : la question et la réservation courte

Chantier : https://github.com/Eliassylla/porfolio-elias/issues/19

| Quoi | Où |
|---|---|
| La question et ses réponses | `src/sections/accueil/Question.tsx`, `src/data/business.ts` |
| La réservation en deux étapes | `src/components/booking/` |
| Le problème dans `notes`, les refus de Cal.com | `worker/contract.ts`, `worker/index.ts` |
| Le bouton toujours visible | `Header.tsx`, `Intro.tsx` |
| La bande noire, le téléphone tourné | `src/sections/accueil/Passage.tsx` |

## Risques

- **Cal.com n'affiche pas le problème.** Une vraie réservation d'essai, par Elias ou avec son accord, avant la fusion.
- **Un onglet ouvert pendant la mise en ligne** envoie l'ancien formulaire : il est refusé, avec « Rechargez la page ».
- Aucune dépendance, aucune variable d'environnement, aucune migration.

## Preuves

Scénarios 1 à 8 : `tests/complements/reservation.spec.ts`, `tailles.spec.ts`, `worker/index.test.ts`.
Tests d'acceptation 2 et 8 de `specs/015-nouvel-accueil` : adaptés à la question et aux deux étapes, avec l'accord
d'Elias du 1er janvier (« Oui, prépare-la »). Aucun autre test d'acceptation ne change.

## Revenir en arrière

Dans Vercel, remettre en production le déploiement de `d9c538d`.
