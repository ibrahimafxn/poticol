---
id: US-MVOC-04
titre: Réponse vocale parent
epic: EPIC-MVOC
priorité: Moyenne
points: 5
statut: À démarrer
persona: PERSONA-01
created: 2026-06-06
updated: 2026-06-06
---

# [US-MVOC-04] Réponse vocale parent

## Story

**En tant que** parent,
**Je veux** répondre par vocal à l'école,
**Afin de** expliquer une situation sans écrire.

## Critères d'acceptation

```gherkin
Given j'écoute un message de l'école
When j'appuie sur répondre
Then je peux envoyer un vocal court au bon interlocuteur
And Doniso applique les mêmes règles de destinataires autorisés
```

## Notes techniques

- Réponse limitée à 30-60 secondes.
- File d'attente hors-ligne à traiter dans US-MVOC-06.
