---
id: US-MVOC-02
titre: Envoi vocal par groupe
epic: EPIC-MVOC
priorité: Haute
points: 5
statut: En cours
persona: PERSONA-02
created: 2026-06-06
updated: 2026-06-06
---

# [US-MVOC-02] Envoi vocal par groupe

## Story

**En tant qu'**enseignant ou directeur,
**Je veux** envoyer un vocal à une classe, une section ou toute l'école,
**Afin de** transmettre rapidement une information importante.

## Critères d'acceptation

```gherkin
Given je suis autorisé à communiquer avec un groupe
When j'enregistre un vocal et choisis la cible
Then Doniso crée un message par parent destinataire
And je vois combien de parents ont reçu le vocal
```

## Notes techniques

- Réutiliser les destinataires existants.
- Limiter les envois de masse selon RBAC.
- Prévoir validation direction pour toute l'école via US-MVOC-05.
- Incrément 1 livré : sélection groupée des destinataires affichés dans le périmètre déjà autorisé par le backend.
