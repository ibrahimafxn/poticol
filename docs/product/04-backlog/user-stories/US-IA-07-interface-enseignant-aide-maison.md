---
id: US-IA-07
titre: Interface enseignant Aide maison
epic: EPIC-IA
priorité: Haute
points: 5
statut: En cours
sprint: V2-S7
persona: PERSONA-02
created: 2026-06-06
updated: 2026-06-06
---

# [US-IA-07] Interface enseignant Aide maison

## Story

**En tant qu'** enseignant,
**Je veux** détecter les difficultés d'un élève et proposer une aide maison,
**Afin de** transmettre aux parents une activité courte, utile et validée par l'école.

## Critères d'acceptation

```gherkin
Given je suis enseignant
When j'ouvre "Aide maison"
Then je peux sélectionner un élève de ma classe
And lancer un diagnostic pédagogique
And consulter les recommandations candidates générées
```

```gherkin
Given une recommandation candidate existe
When je la consulte
Then je vois la matière, la compétence, le motif et le guide associé
And je comprends qu'elle doit être validée par la direction avant publication parent
```

## Notes techniques

- Route frontend : `/aide-maison`
- Endpoints concernés : `POST /api/v1/aide-maison/diagnostics/:eleveId/run`, `GET /api/v1/aide-maison/recommandations`
- Accès : `ENSEIGNANT`, `ATSEM`, `DIRECTEUR`, `ADMIN`
- La publication parent reste interdite aux enseignants.

