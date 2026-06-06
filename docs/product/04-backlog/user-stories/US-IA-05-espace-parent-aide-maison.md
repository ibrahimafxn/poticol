---
id: US-IA-05
titre: Espace parent Aide maison
epic: EPIC-IA
priorité: Haute
points: 8
statut: En cours
sprint: V2-S7
persona: PERSONA-01
created: 2026-06-05
updated: 2026-06-06
---

# [US-IA-05] Espace parent Aide maison

## 📝 Story

**En tant que** parent,
**Je veux** recevoir des guides courts pour aider mon enfant à la maison ou pendant les vacances,
**Afin de** l'accompagner concrètement dans les matières où il rencontre des difficultés.

## 🎯 Contexte & valeur

Cette story rend visible la valeur de Doniso pour les familles : l'application ne se limite plus à informer, elle aide le parent à agir. Le parcours doit être mobile-first, simple, non culpabilisant et utilisable même avec une connexion limitée.

## ✅ Critères d'acceptation

### Scénario 1 : Réception d'un guide validé
```gherkin
Given la direction a validé un guide pour mon enfant
When le guide est publié
Then je reçois une notification Doniso ou SMS selon mes préférences
And le guide apparaît dans "Aide maison"
```

### Scénario 2 : Consultation mobile simple
```gherkin
Given j'ouvre un guide sur smartphone
When la page se charge
Then je vois l'objectif, la durée, le matériel et 3 à 5 activités
And le vocabulaire est simple et positif
```

### Scénario 3 : Activité réalisée
```gherkin
Given j'ai réalisé une activité avec mon enfant
When je clique "Activité faite"
Then Doniso enregistre mon retour
And l'enseignant voit uniquement un indicateur synthétique
```

### Scénario 4 : Faible connectivité
```gherkin
Given ma connexion est instable
When j'ouvre un guide déjà reçu
Then je peux le relire hors ligne
And les actions réalisées sont synchronisées au retour de la connexion
```

### Scénario 5 : Vacances scolaires
```gherkin
Given une période de vacances commence
When un pack vacances est publié par l'école
Then je vois les activités groupées par semaine
And je peux suivre la progression sans recevoir trop de notifications
```

### Scénario 6 : Assistant IA parent depuis le dashboard
```gherkin
Given je suis parent et un enfant est sélectionné
When je choisis Maison, Bulletin ou 7 jours puis je demande un conseil
Then Doniso affiche un résumé, les points à surveiller, des conseils parent et un plan 7 jours
And l'interface reste utilisable sur smartphone sans navigation supplémentaire
```

## 🖼️ Maquettes / Wireframes

- [x] Bloc assistant IA mobile-first dans le dashboard parent.
- [ ] Onglet parent "Aide maison" dans l'espace enfant.
- [ ] Carte guide : objectif, durée, bouton écouter, bouton activité faite.
- [ ] Pack vacances : liste hebdomadaire repliable.

## 🔗 Dépendances

- [ ] US-IA-04
- [ ] Notifications push/SMS
- [ ] US-MOB-03 pour cache hors-ligne complet
- [ ] Consentement et information parent sur traitement IA

## 🛠️ Notes techniques

- Endpoints concernés : `POST /api/v1/aide-maison/assistant-ia/:eleveId`, `GET /api/v1/aide-maison/parent/:eleveId`, `POST /api/v1/aide-maison/feedback`
- Composants Angular : `parent-ai-assistant`, `parent-aide-maison`, `guide-card`, `pack-vacances`
- Stockage local : cache IndexedDB des guides reçus
- Feedback : `vu`, `terminé`, `utile`, `difficile`, commentaire optionnel.

## 📊 Exigences non-fonctionnelles

| NFR | Cible |
|-----|-------|
| Mobile | Design mobile-first dès 360px, actions accessibles au pouce |
| Performance | Premier chargement guide p95 < 2 s sur 3G pilote |
| Accessibilité | Texte simple, audio optionnel, WCAG 2.2 AA |
| Confidentialité | Parent voit uniquement ses enfants, pas le score interne |

## 🧪 Plan de tests

- [x] Build Angular : composant assistant IA parent branché sur `ParentApiService`.
- [ ] Tests unitaires : mapping guide vers cartes parent.
- [ ] Tests d'intégration : parent-enfant guard.
- [ ] Tests E2E : réception, consultation, feedback, cache hors-ligne.
- [ ] Recette terrain : 10 parents pilotes, dont au moins 3 avec faible connectivité.

## 📌 Notes

Le parent ne doit jamais voir une mention comme "échec", "risque" ou "retard". Les libellés doivent être orientés action : "à renforcer", "à pratiquer", "petit défi".
