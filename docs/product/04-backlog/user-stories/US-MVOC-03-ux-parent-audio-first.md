---
id: US-MVOC-03
titre: UX parent audio-first
epic: EPIC-MVOC
priorité: Haute
points: 5
statut: En cours
persona: PERSONA-01
created: 2026-06-06
updated: 2026-06-06
---

# [US-MVOC-03] UX parent audio-first

## Story

**En tant que** parent peu alphabétisé,
**Je veux** une messagerie qui privilégie l'écoute, les icônes et les actions simples,
**Afin de** comprendre les messages scolaires sans effort de lecture.

## Critères d'acceptation

```gherkin
Given je reçois un message vocal
When j'ouvre Doniso
Then le bouton lecture est l'action principale
And les informations critiques sont visibles par icône et libellé court
```

## Notes techniques

- Cartes audio grandes, contrastées, mobile-first.
- Texte limité au sujet, source, date et enfant concerné si disponible.
- Bouton réécouter et statut écouté.
- Incrément 1 livré : bannière de vocaux non lus, statut "À écouter", catégories vocales et carte audio renforcée.
