---
id: US-MVOC-05
titre: Validation et audit direction
epic: EPIC-MVOC
priorité: Haute
points: 8
statut: À démarrer
persona: PERSONA-03
created: 2026-06-06
updated: 2026-06-06
---

# [US-MVOC-05] Validation et audit direction

## Story

**En tant que** directeur,
**Je veux** valider les vocaux envoyés à grande échelle et consulter un journal d'audit,
**Afin de** maîtriser les communications officielles.

## Critères d'acceptation

```gherkin
Given un vocal cible toute une école
When l'enseignant le soumet
Then il reste en attente de validation direction
And chaque action est auditée
```

## Notes techniques

- Workflow brouillon / validé / publié.
- Audit : auteur, cible, durée, date, statut, suppression.
- Rétention configurable.
