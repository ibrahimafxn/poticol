---
id: CONFORM-DECO
titre: Conformité DECO / MENA-CI (référentiels éducatifs nationaux)
version: 1.0
date: 2026-05-28
référentiels: [Référentiel DECO bulletins CI, Programmes MENA-CI]
owner: PO + Pédagogue conseil
---

# 🇨🇮 Conformité DECO / MENA-CI

## 1. Contexte

La **DECO** (Direction des Examens et Concours) et le **MENET-FP** publient des référentiels normatifs auxquels Donisô doit se conformer pour :
- Émettre des bulletins/relevés reconnus officiellement.
- Préparer les élèves aux examens nationaux (CEPE, BEPC, BAC).
- Remonter les données dans le SIGE (Système d'Information de Gestion de l'Éducation).

## 2. Référentiels suivis

| Référentiel | Source | Application Donisô |
|------------|--------|---------------------|
| Bulletins scolaires (format DECO) | DECO arrêtés | Module bulletins (F10) |
| Compétences PEC (Préscolaire) | MENA-CI | Carnet de compétences maternelle |
| Programmes primaires (CP1→CM2) | MENA-CI | Carnet de compétences primaire |
| Programmes secondaires | MENA-CI + DPE | Bulletins collège/lycée |
| Examens CEPE / BEPC / BAC | DECO | Préparation + statistiques |
| Calendrier scolaire annuel | MENET-FP | Agenda + années scolaires |
| Format CSV/Excel SIGE | DPS | Export normalisé (F13) |
| Code Identification Unique élève | DPS / DECO | Champ obligatoire dans schéma Élève |

## 3. Module Bulletin (F10) — conformité DECO

### 3.1 Champs obligatoires
- Identification élève (nom, prénom, sexe, date naissance, lieu, n° matricule)
- École : nom, code, DREN, IEPP
- Année scolaire, trimestre/semestre
- Pour chaque matière :
  - Note coefficient
  - Moyenne
  - Rang dans la classe
  - Appréciation enseignant
- Moyenne générale + rang
- Décision conseil de classe (admis/redoublement/etc.)
- Signatures : enseignant principal, directeur

### 3.2 Format de génération
- PDF A4 portrait
- En-tête République de Côte d'Ivoire + MENET-FP
- Logos officiels (MENET-FP, école)
- QR code de vérification d'authenticité
- Filigrane "Bulletin officiel — Donisô"

### 3.3 Spécificités par cycle
- **Préscolaire/Maternelle** : pas de notes, compétences PEC (Atteint / En cours / Non atteint)
- **Primaire** : notes /20 + compétences
- **Collège** : notes /20 + coefficients matières
- **Lycée** : adapté série (A, C, D, etc.)

## 4. Carnet de compétences (F5) — conformité MENA

### 4.1 Maternelle (PEC)
- 5 grands domaines : Mobiliser le langage, Agir s'exprimer corps, Activités artistiques, Construire premiers outils, Explorer le monde.
- Statuts : 🟢 Atteint | 🟡 En cours | 🔴 Non atteint encore.
- Évaluation continue, pas de note.

### 4.2 Primaire
- Compétences par matière (Français, Maths, Sciences, EPS, EAA, EHV, etc.)
- Référentiel publié par la DGPE.
- Bulletin trimestriel par matière.

### 4.3 Secondaire
- Programme académique standard + LV1/LV2.
- Notes /20 traditionnelles.

## 5. Calendrier scolaire (F8)

| Élément | Source |
|---------|--------|
| Date rentrée | MENET-FP (arrêté annuel) |
| Vacances scolaires | MENET-FP |
| Jours fériés CI | Loi 2014-388 |
| Dates examens | DECO |

L'agenda Donisô **synchronise** automatiquement ces dates depuis une source officielle (à définir avec MENET-FP, possiblement via API SIGE ou fichier ICS officiel).

## 6. SIGE (F12) — Conformité DPS

### 6.1 Données à remonter
- Effectifs élèves par classe / sexe / âge / cycle
- Effectifs enseignants par grade / matière
- Indicateurs de performance (taux réussite, redoublement, abandon)
- Infrastructures (salles, équipements)

### 6.2 Format DPS
- Schéma CSV ou Excel imposé par DPS (à obtenir formellement)
- Fréquence remontée : initialement annuelle → cible mensuelle voire continue avec API
- Identifiant école : code MENET-FP officiel
- Identifiant élève : matricule national

### 6.3 API SIGE — Spécifications
Voir [US-SIGE-02 — Authentification API SIGE](../04-backlog/user-stories/US-SIGE-02-api-sige.md) et les stories US-SIGE-04 à US-SIGE-07 pour le reste du contrat API.

## 7. Examens nationaux

### 7.1 CEPE (fin CM2)
- Donisô doit permettre l'export des données candidats au format DECO.
- Notes et appréciations consolidées sur année.

### 7.2 BEPC (fin 3ème)
- Idem CEPE.
- Préparation continue assistée (option future R2.0).

### 7.3 BAC (fin Terminale)
- Idem.
- Suivi série, options.

## 8. Plan d'action conformité DECO/MENA

| # | Action | Owner | Échéance | Statut |
|---|--------|-------|----------|--------|
| 1 | Obtenir spec officielle DPS (CSV/Excel) | PO + DGPE | 2026-06-30 | ⚪ |
| 2 | Valider maquette bulletin DECO par pédagogue conseil | PO + Pédagogue | 2026-07-31 | ⚪ |
| 3 | Implémenter génération bulletin PDF format DECO | Dev | 2026-09 | ⚪ |
| 4 | Implémenter compétences PEC maternelle | Dev | 2026-09 | ⚪ |
| 5 | Tester avec inspecteur primaire (IEPP pilote) | PO | 2026-10 | ⚪ |
| 6 | Validation officielle DECO bulletins | PO + Sponsor | 2026-11 | ⚪ |
| 7 | Synchronisation calendrier scolaire officiel | Dev | 2026-08 | ⚪ |
| 8 | Spec API SIGE consolidée avec DPS | PO + DPS | 2026-09 | ⚪ |

## 9. Risques

- **R-DECO-01** : Format bulletins changé en cours d'année par DECO → impact bulletin. Mitigation : veille active + module template paramétrable.
- **R-DECO-02** : Spec SIGE non finalisée par DPS → bloque interopérabilité. Mitigation : stub côté Donisô + relance Sponsor.
- **R-DECO-03** : Refus officialisation par DECO → bulletin non-officiel utilisable seulement en interne. Mitigation : co-construction étroite dès phase pilote.

## 10. Liens

- [RGPD](RGPD.md)
- [ARTCI](ARTCI.md)
- [CAHIER_DES_CHARGES](../02-expression-besoin/CAHIER_DES_CHARGES.md) — F10 Bulletins, F12 SIGE
- [US-SIGE-01](../04-backlog/user-stories/US-SIGE-01-export-normalise.md)
- [US-SIGE-02](../04-backlog/user-stories/US-SIGE-02-api-sige.md)
- [US-SIGE-04](../04-backlog/user-stories/US-SIGE-04-endpoints-lecture.md)
- [US-SIGE-05](../04-backlog/user-stories/US-SIGE-05-commandes-sync-etablissements.md)
- [US-SIGE-06](../04-backlog/user-stories/US-SIGE-06-webhooks-evenements.md)
- [US-SIGE-07](../04-backlog/user-stories/US-SIGE-07-documentation-openapi.md)
- [Persona MINISTERE](../03-personas-parcours/personas/PERSONA-07-ministere.md)
- [GLOSSAIRE](../GLOSSAIRE.md)
