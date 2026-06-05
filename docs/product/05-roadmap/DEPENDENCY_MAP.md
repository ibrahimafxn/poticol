---
id: DEPENDENCY_MAP
titre: Carte des dépendances Donisô
version: 1.0
date: 2026-05-29
owner: PO + CdP + Lead Dev
référentiel: Theory of Constraints + critical path
---

# 🕸️ Dependency Map — Donisô

> Carte des dépendances entre épics, stories, ADRs, jalons et acteurs externes. Sert au PO/SM/CdP pour anticiper blocages et organiser sprints.

## 1. Dépendances inter-épics

```mermaid
graph TD
    EPIC_SEC[EPIC-SEC Sécurité & ARTCI<br/>29 pts] -->|prérequis| EPIC_TB[EPIC-TB Tableau bord national<br/>26 pts]
    EPIC_SEC -->|prérequis| EPIC_PR[EPIC-PR Présences numériques<br/>26 pts]
    EPIC_SEC -->|prérequis| EPIC_JV[EPIC-JV Journal de vie<br/>11 pts]
    EPIC_SEC -->|prérequis| EPIC_CN[EPIC-CN Carnet numérique<br/>16 pts]
    EPIC_SEC -->|prérequis| EPIC_MOB[EPIC-MOB Mobile<br/>34 pts]

    EPIC_PR -->|données| EPIC_IA[EPIC-IA Analyses avancées<br/>26 pts]
    EPIC_CN -->|données| EPIC_IA

    EPIC_PR -->|données| EPIC_SIGE[EPIC-SIGE Interopérabilité<br/>42 pts]
    EPIC_CN -->|données| EPIC_SIGE
    EPIC_TB -->|consomme| EPIC_SIGE

    EPIC_MOB -->|canal| EPIC_PR
    EPIC_MOB -->|canal| EPIC_JV
    EPIC_MOB -->|canal| EPIC_CN

    style EPIC_SEC fill:#ff6b6b,stroke:#333,stroke-width:3px
    style EPIC_IA fill:#a0a0a0,stroke:#333,stroke-width:1px
    style EPIC_SIGE fill:#ffa500,stroke:#333,stroke-width:2px
```

### Lecture
- **EPIC-SEC est socle universel** (toutes les fonctions en dépendent).
- **EPIC-IA dépend des données collectées** (PR + CN) → ne peut être livré qu'après vélocité minimale sur ces épics.
- **EPIC-SIGE est extension externe** (consomme données + expose contrats) → R1.5+.
- **EPIC-MOB est canal transverse** (parents, enseignants, ATSEM utilisent mobile).

## 2. Dépendances inter-stories critiques

### Chaîne critique R0.9 → R1.0 (rentrée 2026-09)

```mermaid
graph LR
    US_SEC02[US-SEC-02<br/>RBAC + MFA<br/>8 pts] --> US_SEC01[US-SEC-01<br/>Consentement image<br/>8 pts]
    US_SEC01 --> US_JV01[US-JV-01<br/>Publication activités<br/>5 pts]
    US_JV01 --> US_JV02[US-JV-02<br/>Validation direction<br/>3 pts]

    US_SEC02 --> US_PR01[US-PR-01<br/>Appel QR<br/>8 pts]
    US_PR01 --> US_PR03[US-PR-03<br/>Alertes parents<br/>13 pts]

    US_SEC02 --> US_CN01[US-CN-01<br/>Saisie compétences<br/>8 pts]
    US_CN01 --> US_CN02[US-CN-02<br/>Vue parent<br/>5 pts]

    US_SEC02 --> US_MOB01[US-MOB-01<br/>App parent<br/>13 pts]
    US_MOB01 --> US_MOB03[US-MOB-03<br/>Mode hors-ligne<br/>13 pts]
    US_MOB03 --> US_PR03

    style US_SEC02 fill:#ff6b6b,stroke:#333,stroke-width:3px
    style US_PR03 fill:#ffa500,stroke:#333,stroke-width:2px
    style US_MOB03 fill:#ffa500,stroke:#333,stroke-width:2px
```

### Chaîne critique R1.5 (Q1 2027)

```mermaid
graph LR
    R10[R1.0 stable] --> US_IA01[US-IA-01<br/>Absences anormales<br/>13 pts]
    US_IA01 --> R15_DECO[Bulletins DECO<br/>validés]
    R10 --> Capacitor[App Capacitor<br/>Android]
    R10 --> MM[Mobile Money<br/>Wave/Orange/MTN]
    R10 --> T008[T-008 Santé PAI<br/>AIPD validée]

    style US_IA01 fill:#a0a0a0,stroke:#333,stroke-width:1px
    style T008 fill:#ff6b6b,stroke:#333,stroke-width:3px
```

### Chaîne critique R2.0 (Q3 2027)

```mermaid
graph LR
    R15[R1.5 stable] --> US_SIGE02[US-SIGE-02 à US-SIGE-07<br/>API SIGE découpée]
    US_SIGE02 --> Spec_DPS[Spec DPS<br/>finalisée]
    Spec_DPS -.->|externe| DPS_team[Équipe DPS<br/>MENET]
    R15 --> iOS[App iOS<br/>App Store]
    R15 --> Sharding[Sharding<br/>MongoDB]

    style US_SIGE02 fill:#ffa500,stroke:#333,stroke-width:2px
    style DPS_team fill:#cccccc,stroke:#333,stroke-width:1px,stroke-dasharray: 5 5
```

## 3. Dépendances stories → ADRs (décisions techniques)

| Story | ADR(s) | Impact |
|-------|--------|--------|
| US-SEC-01 (consentement) | ADR-001 (multi-tenant), ADR-004 (MinIO) | Cloisonnement photos |
| US-SEC-02 (RBAC + MFA) | ADR-003 (JWT natif) | Auth architecture |
| US-SEC-03 (chiffrement) | ADR-001 (Mongo) | Chiffrement at-rest |
| US-PR-01 (QR) | ADR-002 (Angular), ADR-005 (Capacitor) | Scanner caméra |
| US-PR-03 (alertes) | ADR-007 (ML séparé optionnel) | Détection avancée future |
| US-MOB-01/02/03 | ADR-005 (Capacitor), ADR-006 (offline) | Stack mobile |
| US-IA-01/02 | ADR-007 (ML Python) | Service séparé |
| US-SIGE-02 | ADR-008 (versionning) | Contrat externe |
| US-TB-01/02/03 | ADR-001 (Mongo) + read models | Performance dashboards |

## 4. Dépendances externes (hors équipe Donisô)

| Dépendance | Type | Owner externe | Impact | Mitigation |
|-----------|------|--------------|--------|-----------|
| Récépissé ARTCI | Réglementaire | ARTCI | Bloque R1.0 publique | Dépôt anticipé J-90 + suivi DPO hebdo |
| Format bulletin DECO | Réglementaire | DECO | Bloque US-BULL | Co-construction continue + pédagogue conseil |
| Spec SIGE / format DPS | Spécification | DPS / MENET | Bloque EPIC-SIGE | Stub Donisô + relance Sponsor mensuelle |
| Hébergeur souverain CI | Infra | Hébergeur retenu | Bloque toute mise en prod | SLA contractuel + plan B identifié |
| Calendrier scolaire officiel | Données | MENET-FP | Bloque module agenda | Fichier ICS officiel ou import manuel fallback |
| Validation MENET R1.0 | Politique | Cabinet MENET | Bloque officialisation | Comité de pilotage trimestriel + Sponsor en first line |
| Codes MENET écoles | Référentiel | MENET / DPS | Bloque création école | Référentiel récupéré + script import |
| Matricule national élève | Référentiel | DECO | Bloque exports SIGE | Génération conforme + sync DECO |
| Opérateurs SMS (Orange, MTN, Moov) | Service | Opérateurs | Bloque notif SMS | Contrats négociés + fallback multi-opérateur |
| FCM / APNs | Service | Google / Apple | Bloque push | Standard stable, peu de risque |
| Mobile Money (Wave, Orange, MTN) | Service | Opérateurs | Bloque paiements (R1.5+) | Contrats commerciaux + sandbox dispo |
| Sites DR | Infra | Hébergeur secondaire | Bloque PRA | Convention SLA + tests trimestriels |
| Compte développeur Google Play | Admin | Google | Bloque app Android (R1.5) | Anticipation 2 mois (validation peut traîner) |
| Compte développeur Apple | Admin | Apple | Bloque app iOS (R2.0) | Anticipation 3 mois |
| Tiers audit sécu | Service | Audit firm CI | Bloque M3 | Contrat signé Q2 2026 |
| Médecin scolaire conseil | Expertise | MENET / volontaire | Bloque AIPD-008 | Identifier dès Q3 2026 |

## 5. Dépendances ressources internes

| Ressource | Disponibilité | Compétition | Risque | Mitigation |
|----------|--------------|-------------|--------|-----------|
| Lead Dev | 100% Donisô | — | Goulot (1 personne) | Doubler avec dev senior |
| RSSI | 30% Donisô | Autres projets | Audit retardé | Planification trimestrielle ferme |
| DPO | À nommer | — | Démarche ARTCI retardée | Nommer formellement Q3 2026 |
| Formateur terrain | Pilote uniquement | — | Goulot R1.5 (3 écoles) | Recruter / former formateur N+1 |
| Pédagogue conseil DECO | Externe ponctuelle | — | Validation bulletins | Convention en avance |

## 6. Dépendances cross-sprint (PLAN_SPRINTS_V2_MINISTERIEL)

> Voir [PLAN_SPRINTS_V2_MINISTERIEL](PLAN_SPRINTS_V2_MINISTERIEL.md) pour la séquence détaillée des sprints V2.

| Sprint cible | Dépend de | Risque blocage |
|--------------|-----------|---------------|
| Sprint V2-S1 (Tableau bord ministère) | EPIC-SEC livré | Faible |
| Sprint V2-S2 (Interop SIGE export) | EPIC-PR + EPIC-CN livrés | Moyen |
| Sprint V2-S3 (API SIGE) | EPIC-SIGE init + spec DPS | **Élevé** (DPS) |
| Sprint V2-S4 (Mobile native) | EPIC-MOB PWA livré | Faible |

## 7. Goulots critiques identifiés (Theory of Constraints)

### Goulot G-1 : RBAC + MFA (US-SEC-02)
- **Pourquoi** : tout le reste en dépend
- **Impact** : retard de 1 semaine = retard 1 semaine sur 10 stories aval
- **Action** : prioriser absolument, ne pas split, code reviewer dédié

### Goulot G-2 : Récépissé ARTCI (M3)
- **Pourquoi** : externe, hors contrôle direct
- **Impact** : décale lancement public R1.0
- **Action** : dépôt J-120 si possible, suivi DPO hebdo, Sponsor en escalade

### Goulot G-3 : Spec DPS / format SIGE
- **Pourquoi** : DPS a son propre calendrier
- **Impact** : décale EPIC-SIGE entier (42 pts)
- **Action** : stub côté Donisô + relance Sponsor mensuelle + comité DPS-Donisô trimestriel

### Goulot G-4 : Audit sécu tiers
- **Pourquoi** : ressource rare CI
- **Impact** : décale M2 (R0.9 stabilisée)
- **Action** : contrat signé Q1 2026 (en avance de phase)

## 8. Chemin critique global

**Chemin critique R0.9 → R1.0** :
```
EPIC-SEC (29 pts) → US-PR-03 (13 pts) → US-MOB-03 (13 pts) → AIPD + ARTCI → R1.0 publique
```

Estimation chemin critique : **15-18 semaines** (4-5 mois) avec vélocité moyenne 25 pts/sprint.

**Chemin critique R1.0 → R2.0** :
```
R1.0 stable → R1.5 ML + Capacitor → R2.0 API SIGE + iOS → Industrialisation
```

Estimation : **12 mois** entre R1.0 et R2.0.

## 9. Politique de gestion des dépendances

- **Identification** : chaque story DoR doit lister ses dépendances explicites.
- **Visualisation** : carte mise à jour à chaque sprint planning.
- **Escalade** : dépendance externe non résolue à J-15 d'un sprint → escalade Sponsor.
- **Stub / fake** : préférer un stub côté Donisô plutôt qu'attendre une dépendance externe.

## Liens

- [Backlog INDEX](../04-backlog/INDEX.md)
- [JALONS_LIVRABLES](JALONS_LIVRABLES.md)
- [RELEASE_PLAN](RELEASE_PLAN.md)
- [PLAN_SPRINTS_V2_MINISTERIEL](PLAN_SPRINTS_V2_MINISTERIEL.md)
- [REGISTRE_RISQUES](../00-pilotage-projet/REGISTRE_RISQUES.md)
- [ADRs](../06-conception/adr/INDEX.md)
