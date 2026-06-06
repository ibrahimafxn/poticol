---
id: US-IA-10
titre: Assistant IA staff transversal
epic: EPIC-IA
priorité: Haute
points: 8
statut: En cours
sprint: V2-S7
persona: PERSONA-02
created: 2026-06-06
updated: 2026-06-06
---

# [US-IA-10] Assistant IA staff transversal

## Story

**En tant que** enseignant, directeur ou administrateur,
**Je veux** interroger un assistant IA contrôlé par Donisô sur le profil scolaire d'un élève,
**Afin de** obtenir une synthèse pédagogique, des priorités d'action et des conseils exploitables sans exposer directement les données brutes à l'IA.

## Critères d'acceptation

```gherkin
Given je suis enseignant
When je sélectionne un élève dans "Aide maison"
And je choisis "Résumé enseignant"
Then l'assistant produit une synthèse courte, des forces, des points d'attention et des pistes d'action
```

```gherkin
Given je suis directeur ou administrateur
When je choisis "Priorités direction"
Then l'assistant priorise les actions de suivi et rappelle la nécessité de validation humaine
```

```gherkin
Given l'IA externe est désactivée ou mal configurée
When je demande une analyse
Then Donisô répond en mode sécurisé avec un fallback structuré
```

## Notes techniques

- Endpoint réutilisé : `POST /api/v1/aide-maison/assistant-ia/:eleveId`
- Objectifs IA : `resume_enseignant`, `priorites_direction`, `plan_etude`, `analyse_bulletin`
- Le backend prépare le `Profil IA Élève`; l'IA ne lit jamais directement la base.
- Le résultat reste informatif : aucune décision automatique défavorable.

