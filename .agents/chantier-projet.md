# Fiche du projet Portfolio

Rédigée le 2026-12-28 d'après `CLAUDE.md` et `docs/methode/` du dépôt.

## Le projet

- Dépôt GitHub : `Eliassylla/porfolio-elias`
- Auteur des documents : Elias
- Ce que fait le produit : présenter l'activité d'Elias aux indépendants et petites équipes, et permettre de réserver un échange.

## Le suivi

- Suivi : GitHub
- Projet GitHub n° 5. Statuts : Idée, Cadrage, Prêt, En cours, À vérifier, Terminé, Abandonné.
- Identifiants du projet et des champs : à relever, non lus ici.

## Axes, étiquettes, jalons

- Axes : Frontend, Backend, Socle, Automatisation.
- Étiquettes : seulement celles de GitHub par défaut. Jalons : aucun.

## Avant une spec, lire

`CLAUDE.md`, `docs/methode/reception-composants.md` pour un composant venu d'ailleurs, `.claude/skills/gsap-doc/SKILL.md` avant une animation GSAP.

## Ce qui survit au chantier

| Quoi | Où |
|---|---|
| Contenu métier public | `src/data/business.ts` |
| Règle durable | `CLAUDE.md` |
| Origine d'un composant externe | `docs/composants/` |
| Décision d'architecture | `docs/decisions/` (à créer au premier besoin) |

## Données sensibles

`CAL_API_KEY` reste dans l'environnement Vercel. Aucune donnée de réservation dans un document.

## Preuves propres au projet

- Commandes : `npm test`, `npm run typecheck`, `npm run build`, `npm run lint`.
- Cinq contrôles GitHub (Tests, Typage, Lint, Compilation, Parcours) dans `.github/workflows/quality.yml`.
- Hébergement Vercel : aperçu à chaque branche poussée, production à la fusion dans `main`.

## Évaluations

Aucune.
