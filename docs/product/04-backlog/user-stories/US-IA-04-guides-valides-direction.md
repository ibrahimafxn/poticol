---
id: US-IA-04
titre: Guides maison validés par la direction
epic: EPIC-IA
priorité: Haute
points: 5
statut: À démarrer
sprint: V2-S7
persona: PERSONA-03
created: 2026-06-05
updated: 2026-06-05
---

# [US-IA-04] Guides maison validés par la direction

## 📝 Story

**En tant que** directeur,
**Je veux** valider les guides ou tutoriels proposés aux parents,
**Afin de** garantir que les conseils envoyés sont pédagogiquement justes, non stigmatisants et alignés avec l'école.

## 🎯 Contexte & valeur

Le module doit rassurer les familles et les partenaires : l'IA assiste, mais l'école garde la responsabilité pédagogique. La direction peut créer, importer, valider et archiver des guides maison adaptés au niveau de l'enfant.

## ✅ Critères d'acceptation

### Scénario 1 : Bibliothèque de guides
```gherkin
Given je suis directeur
When j'ouvre la bibliothèque "Aide maison"
Then je vois les guides par cycle, matière, compétence, langue et statut
And je peux rechercher un guide par mot-clé
```

### Scénario 2 : Validation avant envoi parent
```gherkin
Given une recommandation candidate propose un guide
When je valide le guide
Then il devient publiable aux parents ciblés
And la validation est journalisée avec mon identité et la date
```

### Scénario 3 : Adaptation locale
```gherkin
Given un guide standard existe
When je l'adapte pour mon école
Then une version école est créée
And le guide original reste inchangé
```

### Scénario 4 : Refus ou correction
```gherkin
Given une proposition IA contient un libellé inadapté
When je la refuse ou la corrige
Then elle n'est jamais envoyée aux parents
And le motif de refus alimente le suivi qualité IA
```

## 🖼️ Maquettes / Wireframes

- [ ] Back-office direction : bibliothèque de guides, statut brouillon/validé/archivé.
- [ ] Modal de validation : aperçu parent mobile, langues, niveau de difficulté.

## 🔗 Dépendances

- [ ] US-IA-03
- [ ] Référentiel CI et guides pédagogiques validés école
- [ ] Journal d'audit actif

## 🛠️ Notes techniques

- Endpoints concernés : `GET /api/v1/aide-maison/guides`, `POST /api/v1/aide-maison/guides`, `POST /api/v1/aide-maison/guides/:id/validate`
- Schemas Mongoose : `GuidePedagogique`, `GuideVersion`, `ValidationGuide`
- Statuts : `brouillon`, `proposé_ia`, `validé`, `archivé`
- Prévoir champs : durée, matériel requis, niveau de lecture parent, version audio, langues.

## 📊 Exigences non-fonctionnelles

| NFR | Cible |
|-----|-------|
| Sécurité | Validation réservée direction/admin |
| Audit | 100% créations, validations, refus et publications tracés |
| Accessibilité | Texte simple, option audio, contraste AA |
| Mobile | Aperçu parent en viewport 360px |

## 🧪 Plan de tests

- [ ] Tests unitaires : transitions de statuts.
- [ ] Tests d'intégration : RBAC validation direction.
- [ ] Tests E2E : guide refusé non visible parent.
- [ ] Recette manuelle : revue pédagogique de 10 guides.

## 📌 Notes

La bibliothèque doit accepter un fonctionnement sans IA générative : les premiers guides peuvent être écrits par la direction et seulement recommandés par règles.
