---
id: US-MVOC-01
titre: Envoi et lecture d'un message vocal
epic: EPIC-MVOC
priorité: Haute
points: 8
statut: En cours
persona: PERSONA-01
created: 2026-06-06
updated: 2026-06-06
---

# [US-MVOC-01] Envoi et lecture d'un message vocal

## Story

**En tant que** parent ou membre de l'équipe école,
**Je veux** envoyer et écouter un message vocal court,
**Afin de** communiquer même quand la lecture est difficile.

## Contexte & valeur

Les parents non instruits utilisent déjà un smartphone et reconnaissent les usages audio. Doniso doit leur fournir une interaction simple : enregistrer, envoyer, écouter, réécouter, sans texte long.

## Critères d'acceptation

### Scénario 1 : Enregistrement
```gherkin
Given je compose un message
When j'appuie sur le bouton micro
Then Doniso enregistre un audio court
And je peux écouter l'aperçu avant envoi
```

### Scénario 2 : Envoi
```gherkin
Given un destinataire est sélectionné
And un audio est enregistré
When j'envoie le message
Then le vocal est stocké de façon sécurisée
And le destinataire reçoit une notification de nouveau message
```

### Scénario 3 : Lecture parent
```gherkin
Given je suis parent
When j'ouvre ma messagerie
Then je vois un gros lecteur audio
And je peux écouter le message sans lire un long texte
```

## Dépendances

- Module messages.
- Upload MinIO.
- Notifications.

## Notes techniques

- Endpoints : `POST /api/v1/messages/vocal`, `GET /api/v1/messages/inbox`.
- Frontend : `MediaRecorder`, fallback fichier audio si enregistrement indisponible.
- Format cible : `audio/webm` ou `audio/mp4`, durée conseillée 90 secondes.
- Texte fallback obligatoire pour accessibilité et notifications.

## Exigences non-fonctionnelles

| NFR | Cible |
|-----|-------|
| Mobile | Utilisable à une main dès 360px |
| Performance | Fichier ≤ 5 Mo |
| Accessibilité | Gros bouton lecture, libellés simples |
| Sécurité | RBAC messages existant + URL signée |
| Rétention | TTL message existant |

## Plan de tests

- [ ] Unit backend : création message vocal avec métadonnées audio.
- [ ] Unit backend : rejet fichier non audio.
- [ ] Frontend : build et typage composant messages.
- [ ] UAT mobile : enregistrer, écouter, envoyer.
