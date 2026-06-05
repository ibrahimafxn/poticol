---
id: ROADMAP-2026
titre: Roadmap 2026
version: 1.0
date: 2026-05-27
horizon: 2026
revue: Trimestrielle
---

# 🗺️ Roadmap 2026 — Doniso

> Format Now-Next-Later. Mise à jour trimestrielle en COPIL.

## ⏱️ Vue d'ensemble Gantt

```mermaid
gantt
  title Roadmap Doniso 2026
  dateFormat YYYY-MM-DD
  axisFormat %b
  section Socle
    MVP fonctionnel               :done,    s1, 2026-03-21, 2026-04-30
    Audit sécurité multi-tenant   :done,    s2, 2026-05-16, 2026-05-17
    Pilote La Coccinelle           :active,  s3, 2026-05-25, 2026-07-31
  section Pédagogie
    Référentiel CI complet         :done,    p1, 2026-05-16, 2026-05-20
    Module Évaluations /20         :done,    p2, 2026-05-16, 2026-05-31
    Bulletins DECO PDF             :         p3, 2026-06-01, 2026-07-31
  section Vie scolaire
    Frais + Mobile Money sandbox   :done,    v1, 2026-04-01, 2026-05-25
    Journal de vie enrichi         :         v2, 2026-08-01, 2026-10-31
    Présences QR Code              :         v3, 2026-09-01, 2026-10-31
  section Ministère / DREN
    Vue DREN (US-TB-02)            :         m1, 2026-09-01, 2026-11-30
    Vue Ministère (US-TB-01)       :         m2, 2026-10-01, 2026-12-31
    Specs SIGE / DISI              :         m3, 2026-06-01, 2026-09-30
  section Conformité
    AIPD ARTCI                     :         c1, 2026-06-01, 2026-08-31
    Récépissé ARTCI                :         c2, 2026-09-01, 2026-09-30
  section Mobile
    Wrapper Capacitor PWA          :         mb1, 2026-11-01, 2026-12-31
```

## 🟢 NOW — En cours (Q2-Q3 2026)

| Initiative | Épic / Story | Statut | Échéance |
|------------|--------------|--------|----------|
| Pilote La Coccinelle Montessori | — | 🟢 En cours | 2026-07-31 |
| Bulletins DECO PDF | CI-04 | 🟡 Spec | 2026-07-31 |
| Conformité ARTCI (AIPD + déclaration) | EPIC-SEC | 🟡 Démarrage | 2026-09-30 |
| Modules de paiement Mobile Money (production) | CI-07 | 🟡 Spec | 2026-08-31 |
| Module évaluations /20 et bulletins trimestriels | CI-03, CI-05 | 🟡 Itération | 2026-09-30 |

## 🟡 NEXT — Trimestre suivant (Q3-Q4 2026)

| Initiative | Épic / Story | Priorité | Notes |
|------------|--------------|----------|-------|
| Journal de vie enrichi | EPIC-JV (US-JV-01/02/03) | 🟠 Moyenne | Dépend US-SEC-01 (consentement image) |
| Présences QR Code | US-PR-01 | 🔴 Haute | Pilote dans 2 écoles |
| Alertes parents | US-PR-03 | 🔴 Critique | Dépend passerelles SMS CI |
| Consentement image dynamique | US-SEC-01 | 🔴 Critique | Pré-requis journal de vie |
| Vue DREN | US-TB-02 | 🔴 Haute | Démarrage avec 1 DREN partenaire |
| Spécifications API SIGE | US-SIGE-02 à US-SIGE-07 | 🔴 Critique | Atelier DISI à démarrer |

## 🔵 LATER — Trimestres ultérieurs (2027+)

| Initiative | Épic / Story | Notes |
|------------|--------------|-------|
| API SIGE production | EPIC-SIGE | Q1 2027 |
| App mobile parent native | EPIC-MOB | Q1 2027 |
| Mode hors-ligne enseignant | US-MOB-03 | Q2 2027 |
| Vue Ministère consolidée | US-TB-01 | Q1 2027 |
| Détection IA absences anormales | US-IA-01 | Q3 2027 |
| Analyse prédictive | US-IA-02 | Q4 2027 |
| Déploiement 1 000 écoles | — | Rentrée 2027 |

## 🚧 Jalons (release plan)

| Jalon | Date cible | Contenu |
|-------|------------|---------|
| **R0.9 — Pilote** | ✅ 2026-05-25 | École Coccinelle déployée |
| **R1.0 — Bulletins** | 2026-07-31 | Bulletins DECO + ARTCI dossier déposé |
| **R1.1 — Conformité** | 2026-09-30 | Récépissé ARTCI obtenu, 5 écoles pilotes |
| **R1.2 — Journal & QR** | 2026-12-31 | Journal de vie + QR appel + alertes parents |
| **R1.5 — DREN** | 2027-03-31 | Vue DREN, API SIGE V1, 50 écoles |
| **R2.0 — National** | 2027-09-01 | 1 000 écoles, app mobile native, IA absences |

## 🔗 Dépendances inter-épics

```mermaid
graph LR
  SEC[EPIC-SEC] --> JV[EPIC-JV]
  SEC --> PR[EPIC-PR]
  PR --> IA[EPIC-IA]
  SIGE[EPIC-SIGE] --> TB[EPIC-TB]
  TB --> IA
  CN[EPIC-CN] --> SIGE
  MOB[EPIC-MOB] --> PR
  MOB --> JV
```

## 📊 Capacité

- Équipe actuelle : 7 ETP (CdP + 2 BE + 2 FE + 1 QA + 1 OPS — UX en prestation).
- Capacité 2 semaines : ~ 80 SP (vélocité initiale, à confirmer).
- Total backlog Doniso V2 + Jira : 218 SP → ~ 6 sprints.

## 🚦 Risques bloquants

- R-001 ARTCI : peut bloquer R1.1.
- R-004 specs SIGE : peut bloquer R1.5.
- R-015 budget : peut bloquer R2.0.

Voir [REGISTRE_RISQUES](../00-pilotage-projet/REGISTRE_RISQUES.md).
