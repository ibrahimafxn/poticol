---
id: US-IA-06
titre: Mesure d'impact partenaires éducation
epic: EPIC-IA
priorité: Moyenne
points: 5
statut: À démarrer
sprint: V2-S8
persona: PERSONA-07
created: 2026-06-05
updated: 2026-06-05
---

# [US-IA-06] Mesure d'impact partenaires éducation

## 📝 Story

**En tant que** Ministère ou partenaire éducation,
**Je veux** consulter des indicateurs anonymisés sur l'usage des guides maison et la progression pédagogique,
**Afin de** mesurer l'impact du dispositif sans exposer les données nominatives des enfants.

## 🎯 Contexte & valeur

Pour convaincre des organismes engagés dans l'éducation en Afrique, Doniso doit prouver son impact : adoption parentale, progression sur apprentissages fondamentaux, couverture des zones à faible connectivité et équité d'accès. Les données doivent être agrégées, anonymisées et interprétables.

## ✅ Critères d'acceptation

### Scénario 1 : Tableau d'impact anonymisé
```gherkin
Given je suis utilisateur Ministère ou direction autorisée
When j'ouvre le tableau "Impact Aide maison"
Then je vois les indicateurs agrégés par période, niveau et zone
And aucune donnée nominative élève ou parent n'est affichée
```

### Scénario 2 : Indicateurs apprentissages fondamentaux
```gherkin
Given des guides lecture et numération ont été envoyés
When je filtre par domaine
Then je vois le taux de consultation, le taux d'activités réalisées et l'évolution des acquis
And la méthode de calcul est affichée
```

### Scénario 3 : Équité et faible connectivité
```gherkin
Given les parents consultent via app ou SMS
When je consulte les indicateurs d'accès
Then je vois la part des guides consultés en mode faible connectivité ou hors-ligne
And les zones sous-couvertes sont signalées
```

### Scénario 4 : Export partenaire
```gherkin
Given un rapport mensuel est demandé
When je clique "Exporter"
Then Doniso génère un PDF ou CSV anonymisé
And l'export est journalisé
```

## 🖼️ Maquettes / Wireframes

- [ ] Dashboard impact : adoption, progression, équité, qualité des guides.
- [ ] Export rapport partenaire : PDF synthétique + CSV agrégé.

## 🔗 Dépendances

- [ ] US-IA-05
- [ ] Tableau de bord national
- [ ] Validation DPO sur agrégation et anonymisation

## 🛠️ Notes techniques

- Endpoints concernés : `GET /api/v1/aide-maison/impact`, `GET /api/v1/aide-maison/impact/export`
- Agrégation minimale : ne jamais afficher une cellule si l'effectif est inférieur au seuil DPO.
- Métriques : guides publiés, guides vus, activités terminées, progression compétences, canal d'accès.
- Exports : PDF pour comité, CSV agrégé pour analyse.

## 📊 Exigences non-fonctionnelles

| NFR | Cible |
|-----|-------|
| Confidentialité | Agrégation, seuil minimum, aucun nom élève/parent |
| Audit | 100% exports tracés |
| Performance | Dashboard p95 < 5 s sur données pilote |
| Lisibilité | Méthode de calcul visible pour chaque KPI |

## 🧪 Plan de tests

- [ ] Tests unitaires : agrégation et seuil d'anonymisation.
- [ ] Tests d'intégration : RBAC Ministère/DREN/direction.
- [ ] Tests E2E : export sans données nominatives.
- [ ] Recette manuelle : revue rapport avec PO, DPO et direction pilote.

## 📌 Notes

Cette story est centrale pour les dossiers UNICEF, ONG et bailleurs : elle transforme le module en dispositif mesurable d'amélioration des apprentissages, pas seulement en fonctionnalité applicative.
