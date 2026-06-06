---
id: US-IA-09
titre: Bibliothèque staff de guides maison
epic: EPIC-IA
priorité: Haute
points: 5
statut: En cours
sprint: V2-S7
persona: PERSONA-03
created: 2026-06-06
updated: 2026-06-06
---

# [US-IA-09] Bibliothèque staff de guides maison

## Story

**En tant que** directeur ou administrateur,
**Je veux** créer et valider des guides maison simples,
**Afin de** alimenter une bibliothèque locale adaptée au niveau des élèves et au contexte familial.

## Critères d'acceptation

```gherkin
Given je suis directeur ou administrateur
When je crée un guide
Then je renseigne titre, domaine, matière, compétence, objectif parent, matériel, durée et activités
And le guide est créé en brouillon
```

```gherkin
Given un guide brouillon existe
When je le valide
Then il devient disponible pour les recommandations à publier
```

## Notes techniques

- Route frontend : `/aide-maison`
- Endpoints concernés : `GET /api/v1/aide-maison/guides`, `POST /api/v1/aide-maison/guides`, `POST /api/v1/aide-maison/guides/:id/validate`
- Accès lecture : `ENSEIGNANT`, `DIRECTEUR`, `ADMIN`
- Accès création/validation : `DIRECTEUR`, `ADMIN`

