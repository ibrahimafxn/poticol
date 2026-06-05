---
id: US-SIGE-02
titre: Authentification API SIGE
epic: EPIC-SIGE
priorité: Critique
points: 5
statut: À démarrer
persona: PERSONA-08
created: 2026-05-27
updated: 2026-06-05
---

# [US-SIGE-02] Authentification API SIGE

## 📝 Story

**En tant que** DISI,
**Je veux** une authentification machine-to-machine sécurisée pour l'API SIGE,
**Afin de** connecter les systèmes ministériels à Doniso sans compte utilisateur humain.

## 🎯 Contexte & valeur

Avant d'exposer les endpoints SIGE, Doniso doit disposer d'un mécanisme d'accès technique compatible avec les usages DISI : client applicatif, secret, token court, restrictions réseau et audit. Cette story pose le socle de sécurité commun aux autres stories API SIGE.

## ✅ Critères d'acceptation

### Scénario 1 : Token client credentials
```gherkin
Given le DISI dispose d'un client_id + client_secret
When il appelle `POST /oauth/token` avec ces credentials
Then il reçoit un access_token JWT valide 1h
And le token contient un scope `sige.read` ou `sige.write`
```

### Scénario 2 : Refus sans token
```gherkin
Given une requête API SIGE sans token
When elle appelle un endpoint protégé
Then Doniso répond 401 Unauthorized
And l'événement est journalisé
```

### Scénario 3 : Restriction réseau
```gherkin
Given une IP non autorisée
When elle appelle `POST /oauth/token`
Then Doniso répond 403 Forbidden
And aucun token n'est émis
```

### Scénario 4 : Rate limiting
```gherkin
Given des appels d'authentification API SIGE
When le rate est > 100 req/min
Then le serveur répond 429 Too Many Requests avec header Retry-After
```

## 🔗 Dépendances

- [ ] Spécification protocole DISI à obtenir (R-004).
- [ ] Comptes OAuth DISI à provisionner.
- [ ] US-SEC-02 pour audit des accès sensibles.

## 🛠️ Notes techniques

- Module `sige-api/` séparé pour cloisonnement.
- OAuth 2.0 client_credentials via `@nestjs/passport` + custom strategy.
- Versionning d'API via préfixe `/api/v1/`.
- IP allowlist DISI paramétrable par environnement.
- Journaliser émission, refus et révocation de token.

## 📊 NFR

| NFR | Cible |
|-----|-------|
| Disponibilité | 99.9% (API critique pour DISI) |
| Latence | p95 < 300ms sur émission token |
| Sécurité | OAuth 2.0, IP allowlist, audit complet |
| Rotation secret | Secret révocable sans redéploiement |

## 🧪 Plan de tests

- [ ] Unit : génération token, expiration, scopes
- [ ] Intégration : flow OAuth complet
- [ ] E2E : endpoint SIGE refusé sans token
- [ ] Sécurité : IP allowlist et rate limiting

## 📌 Notes

Découpe issue de l'ancienne story 21 points. Les endpoints lecture, écriture, webhooks et documentation sont suivis dans US-SIGE-04 à US-SIGE-07.
