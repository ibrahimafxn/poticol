---
id: US-IA-03
titre: Diagnostic pédagogique personnalisé
epic: EPIC-IA
priorité: Haute
points: 8
statut: À démarrer
sprint: V2-S7
persona: PERSONA-02
created: 2026-06-05
updated: 2026-06-05
---

# [US-IA-03] Diagnostic pédagogique personnalisé

## 📝 Story

**En tant qu'**enseignant,
**Je veux** que Doniso identifie les compétences ou matières où un élève rencontre des difficultés,
**Afin de** proposer rapidement une aide adaptée aux parents sans refaire une analyse manuelle complète.

## 🎯 Contexte & valeur

Les acquis, évaluations, appréciations et observations existent déjà dans Doniso mais restent dispersés. Cette story transforme ces signaux en diagnostic pédagogique lisible, centré sur les apprentissages fondamentaux et explicable par l'enseignant.

## ✅ Critères d'acceptation

### Scénario 1 : Détection à partir des acquis
```gherkin
Given un élève a plusieurs compétences "En cours" ou "Non évalué" dans le même domaine
When le diagnostic pédagogique est calculé
Then Doniso crée une recommandation candidate "Domaine à renforcer"
And le motif affiche les compétences concernées et la période observée
```

### Scénario 2 : Détection à partir des évaluations
```gherkin
Given un élève obtient deux notes inférieures au seuil école dans une matière
When le diagnostic pédagogique est calculé
Then Doniso crée une recommandation candidate pour cette matière
And le motif reste factuel et non stigmatisant
```

### Scénario 3 : Explicabilité enseignant
```gherkin
Given une recommandation candidate est affichée
When l'enseignant ouvre le détail
Then il voit les signaux utilisés : acquis, notes, appréciations, absences éventuelles
And il peut confirmer, ignorer ou demander une proposition de guide
```

### Scénario 4 : Minimisation des données
```gherkin
Given le diagnostic utilise les données de l'élève
When le traitement est exécuté
Then seules les données pédagogiques nécessaires sont utilisées
And aucune donnée santé ou financière n'est incluse
```

## 🖼️ Maquettes / Wireframes

- [ ] Vue enseignant mobile : liste "À renforcer" par classe.
- [ ] Détail élève : signaux retenus et action "Proposer un guide maison".

## 🔗 Dépendances

- [ ] US-CN-01
- [ ] US-CN-02
- [ ] Module évaluations existant
- [ ] Validation DPO sur traitement IA pédagogique

## 🛠️ Notes techniques

- Endpoints concernés : `GET /api/v1/aide-maison/diagnostics`, `POST /api/v1/aide-maison/diagnostics/run`
- Schemas Mongoose : `DiagnosticPedagogique`, `RecommandationParentale`
- Algorithme MVP : règles déterministes et scoring pondéré avant ML génératif
- Sources : `acquis`, `evaluations`, `appreciations`, `observations`
- Journaliser les motifs pour audit et explicabilité.

## 📊 Exigences non-fonctionnelles

| NFR | Cible |
|-----|-------|
| Performance | Calcul classe p95 < 3 s sur données pilote |
| Sécurité | RBAC enseignant/direction + TenantGuard |
| Conformité | Minimisation, traçabilité, validation humaine |
| Mobile | Liste exploitable dès 360px, actions au pouce |

## 🧪 Plan de tests

- [ ] Tests unitaires : règles acquis, règles évaluations, seuils école.
- [ ] Tests d'intégration : filtrage tenant et périmètre enseignant.
- [ ] Tests E2E : enseignant A ne voit pas classe hors périmètre.
- [ ] Recette manuelle : revue de 20 diagnostics avec enseignants pilotes.

## 📌 Notes

Le diagnostic doit produire une aide pédagogique, pas une étiquette de niveau ou de risque social.
