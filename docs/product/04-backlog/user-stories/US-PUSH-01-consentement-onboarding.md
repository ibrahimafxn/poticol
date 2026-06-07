---
id: US-PUSH-01
titre: Consentement et onboarding push
epic: EPIC-PUSH
priorité: Haute
points: 5
statut: À démarrer
persona: PERSONA-01
created: 2026-06-07
---

# [US-PUSH-01] Consentement et onboarding push

## Story

**En tant que** parent ou utilisateur Doniso,
**Je veux** comprendre pourquoi Doniso me demande d'activer les notifications,
**Afin de** donner un consentement éclairé et garder le contrôle sur mon téléphone.

## Contexte & valeur

Un prompt navigateur demandé trop tôt entraîne souvent un refus durable. Doniso doit expliquer la valeur : absences, messages école, aide maison, paiements et urgences, puis demander la permission uniquement après une action explicite.

## Critères d'acceptation

### Scénario 1 : Pré-permission
```gherkin
Given je suis connecté
And les notifications ne sont pas encore configurées
When Doniso affiche l'écran d'activation
Then je vois les bénéfices concrets des notifications
And je peux choisir "Activer" ou "Plus tard"
```

### Scénario 2 : Permission système
```gherkin
Given je clique sur "Activer"
When le navigateur supporte les notifications push
Then Doniso déclenche la demande d'autorisation système
And mon choix est enregistré
```

### Scénario 3 : Permission refusée
```gherkin
Given je refuse la permission
When je retourne dans Doniso
Then l'application n'insiste pas à chaque écran
And elle m'explique comment réactiver depuis les paramètres du téléphone
```

## Dépendances

- Service worker PWA.
- Écran préférences notifications.
- Auth utilisateur.

## Notes UX

- Mobile-first, texte court, boutons accessibles au pouce.
- Ne jamais afficher le prompt système au premier chargement.
- Mentionner clairement que les notifications sont désactivables.

## Plan de tests

- [ ] Unit frontend : état permission `default`, `granted`, `denied`.
- [ ] E2E mobile : activation après clic utilisateur.
- [ ] UAT parent : compréhension du message d'activation.
