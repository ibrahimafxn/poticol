---
id: US-SIGE-06
titre: Webhooks événements SIGE
epic: EPIC-SIGE
priorité: Haute
points: 3
statut: À démarrer
persona: PERSONA-08
created: 2026-06-05
updated: 2026-06-05
---

# [US-SIGE-06] Webhooks événements SIGE

## 📝 Story

**En tant que** DISI,
**Je veux** recevoir des notifications webhook sur les événements clés Doniso,
**Afin de** déclencher des traitements SIGE sans polling permanent.

## ✅ Critères d'acceptation

### Scénario 1 : Événement établissement
```gherkin
Given un établissement est créé ou mis à jour
When l'événement est éligible SIGE
Then Doniso envoie un webhook signé au endpoint DISI configuré
```

### Scénario 2 : Signature webhook
```gherkin
Given un webhook sortant
When DISI vérifie la signature HMAC
Then la signature est valide avec le secret partagé
```

### Scénario 3 : Retry
```gherkin
Given le endpoint DISI répond 5xx
When Doniso envoie le webhook
Then l'événement est retenté selon une politique backoff
And l'échec final est journalisé
```

## 🔗 Dépendances

- US-SIGE-02
- US-SIGE-05

## 🛠️ Notes techniques

- Webhooks signés HMAC SHA-256.
- Retry avec backoff exponentiel.
- Événements persistés pour audit/rejeu.

## 📊 NFR

| NFR | Cible |
|-----|-------|
| Signature | HMAC SHA-256 obligatoire |
| Rejeu | Événements rejouables par ID |
| Observabilité | Logs succès/échec |

## 🧪 Plan de tests

- [ ] Unit : signature HMAC.
- [ ] Intégration : retry sur 5xx.
- [ ] E2E : webhook envoyé après commande établissement.
