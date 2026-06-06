---
id: US-MVOC-06
titre: Bas débit et hors-ligne
epic: EPIC-MVOC
priorité: Moyenne
points: 3
statut: À démarrer
persona: PERSONA-01
created: 2026-06-06
updated: 2026-06-06
---

# [US-MVOC-06] Bas débit et hors-ligne

## Story

**En tant que** parent avec un réseau instable,
**Je veux** recevoir et écouter les vocaux même avec peu de débit,
**Afin de** ne pas manquer les informations de l'école.

## Critères d'acceptation

```gherkin
Given mon réseau est faible
When un vocal arrive
Then Doniso charge le fichier progressivement
And me permet de le réécouter sans rechargement si possible
```

## Notes techniques

- Compression côté client si disponible.
- Cache local chiffré à cadrer avec EPIC-MOB et EPIC-SEC.
- SMS fallback : "Message vocal Doniso reçu".
