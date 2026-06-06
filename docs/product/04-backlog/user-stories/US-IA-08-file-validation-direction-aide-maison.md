---
id: US-IA-08
titre: File de validation direction Aide maison
epic: EPIC-IA
priorité: Haute
points: 5
statut: En cours
sprint: V2-S7
persona: PERSONA-03
created: 2026-06-06
updated: 2026-06-06
---

# [US-IA-08] File de validation direction Aide maison

## Story

**En tant que** directeur ou administrateur,
**Je veux** valider, publier ou refuser les recommandations Aide maison,
**Afin de** garder la responsabilité pédagogique avant tout envoi aux parents.

## Critères d'acceptation

```gherkin
Given je suis directeur ou administrateur
When une recommandation candidate est disponible
Then je peux la valider, la publier ou la refuser avec un motif
And seuls les contenus publiés deviennent visibles côté parent
```

```gherkin
Given je publie une recommandation
When le parent ouvre son espace Aide maison
Then le guide apparaît avec son objectif, ses activités et sa durée
```

## Notes techniques

- Route frontend : `/aide-maison`
- Endpoints concernés : `POST /api/v1/aide-maison/recommandations/:id/validate`, `POST /api/v1/aide-maison/recommandations/:id/publish`, `POST /api/v1/aide-maison/recommandations/:id/refuse`
- Accès publication : `DIRECTEUR`, `ADMIN`
- Prévoir audit sur validation, refus et publication.

