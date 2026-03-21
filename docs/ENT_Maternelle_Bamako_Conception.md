# ENT Maternelle — École de Bamako (Mali)
## Document de Conception Détaillée

> **Document vivant** — Ce fichier évolue à chaque sprint. Toute nouvelle fonctionnalité impliquant un traitement de données doit faire l'objet d'une analyse préalable (*privacy by design*).

---

## Métadonnées du projet

| Champ | Valeur |
|---|---|
| **Nom du projet** | ENT Maternelle Bamako |
| **Client** | École maternelle — Bamako, Mali |
| **Version doc** | 1.3 |
| **Date création** | 20/03/2026 |
| **Responsable technique** | À définir |
| **Statut** | MVP fonctionnel |

---

## Règles de développement (non négociables)

```
✅ Coverage tests unitaires    ≥ 85%
✅ Coverage tests API          ≥ 90%
✅ Push GitHub                 Respecter uniquement le .gitignore
```

Ces trois règles sont des **prérequis bloquants** avant tout push sur la branche principale.

---

## 1. Contexte et spécificités du projet

### 1.1 Contexte local — Bamako, Mali

Ce projet est adapté au contexte malien avec les spécificités suivantes :

- **Langue principale de l'interface** : Français (langue officielle d'enseignement au Mali)
- **Connectivité** : Réseau parfois instable — l'application doit supporter un mode hors-ligne partiel (PWA)
- **Terminaux** : Smartphones Android dominants, tablettes et PC en salle des maîtres
- **Électricité** : Coupures possibles — états de session persistants côté client
- **Hébergement** : Serveur localisé en Afrique de l'Ouest (ADACEL ou équivalent certifié) OU hébergeur européen avec clause contractuelle de localisation des données

### 1.2 Population concernée

| Acteur | Rôle dans l'ENT | Niveau d'accès |
|---|---|---|
| Enfants (2–6 ans) | N'interagissent **jamais** directement | — |
| Parents / tuteurs légaux | Intermédiaires exclusifs | Lecture + consentements |
| Enseignants | Utilisateurs principaux | Lecture/Écriture (classe) |
| Direction / Directeur | Administration pédagogique | Lecture/Écriture (école) |
| Personnel de service (ATSEM) | Saisie présences, cantine | Saisie partielle |
| Administrateur système | Gestion technique | Accès complet technique |

### 1.3 Périmètre fonctionnel — Modules

| Module | Description | Priorité Sprint |
|---|---|---|
| **Authentification & Rôles** | SSO, MFA, RBAC | Sprint 1 |
| **Gestion des élèves** | Dossier, section, inscription | Sprint 1 |
| **Santé / PAI** | Allergies, pathologies, traitements | Sprint 2 |
| **Famille** | Responsables légaux, contacts, situation | Sprint 2 |
| **Droits à l'image** | Gestion consentements photos/vidéos | Sprint 2 |
| **Vie scolaire** | Présences, absences, cantine | Sprint 3 |
| **Pédagogie** | Portfolio enfant, suivi des acquis | Sprint 3 |
| **Communication** | Messagerie école–famille, agenda, notifications | Sprint 4 |
| **Administration RGPD** | Registre traitements, exports, purges | Sprint 4 |
| **Journaux & Audit** | Traçabilité des accès | Sprint 4 |

---

## 2. Architecture technique

### 2.1 Stack technologique

| Couche | Technologie | Justification |
|---|---|---|
| **Frontend** | Angular 21+ + TypeScript | PWA, offline-first, Signals, architecture standalone |
| **Backend** | NestJS (Node.js) | Modules, decorators, compatible Angular DI |
| **Base de données** | MongoDB 7 (via Mongoose) | Schémas flexibles, documents imbriqués |
| **Cache** | Redis | Sessions, rate limiting |
| **Stockage fichiers** | MinIO (S3-compatible) | Photos isolées par établissement |
| **Authentification** | Keycloak (OIDC) | SSO, MFA, RBAC |
| **Chiffrement clés** | HashiCorp Vault | Gestion clés AES-256 |
| **CI/CD** | GitHub Actions | Tests automatiques avant merge |
| **Conteneurisation** | Docker + Docker Compose | Déploiement reproductible |
| **Monitoring** | Grafana + Prometheus | Alertes, métriques |
| **Logs** | Loki ou ELK Stack | Traçabilité 12 mois |

### 2.2 Architecture globale

```
┌─────────────────────────────────────────────────────┐
│                    CLIENTS                          │
│  [Navigateur PWA]  [App Mobile]  [Tablet Direction] │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS / TLS 1.3
┌──────────────────────▼──────────────────────────────┐
│               API GATEWAY / NGINX                   │
│         WAF · Rate Limiting · HSTS                  │
└──────────────────────┬──────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   [Auth Service]  [API REST]   [WebSocket]
   (Keycloak)     (NestJS)     (Notifications)
        │              │
        ▼              ▼
   [Redis Cache]  [PostgreSQL]
                       │
                  [MinIO S3]
                  (Photos isolées)
```

### 2.3 Sécurité des données — Chiffrement

| Niveau | Méthode | Périmètre |
|---|---|---|
| **Transit** | TLS 1.3 + HSTS | Toutes les connexions |
| **Repos (sensible)** | AES-256 (KMS) | Santé, photos, documents |
| **Repos (standard)** | Chiffrement disque | Toutes les données |
| **Pseudonymisation** | UUID techniques dissociés | Identités ↔ données techniques |
| **Multi-tenant** | DB + S3 isolés par école | Cloisonnement strict |

### 2.4 Authentification et contrôle d'accès

```
Authentification :
  - OpenID Connect (OIDC) via Keycloak
  - MFA obligatoire : Enseignants, ATSEM, Directeur, Admin
  - Sessions JWT : 8h (actif) / 24h (inactif)
  - Mots de passe : 12 car. min, complexité, rotation annuelle, historique 10

Rôles RBAC (5 rôles) :
  PARENT > ENSEIGNANT > ATSEM > DIRECTEUR > ADMIN
```

### 2.5 Matrice des droits d'accès

| Donnée | Parent | Enseignant | ATSEM | Directeur | Admin |
|---|---|---|---|---|---|
| Dossier son enfant | Lecture | Lecture | — | Lect./Écrit. | Audit |
| Santé / PAI | — | Lecture | — | Lect./Écrit. | — |
| Photos enfant | Lecture | Lect./Écrit. | — | Lect./Écrit. | — |
| Tous élèves classe | — | Lecture | Lecture (partiel) | Lect./Écrit. | — |
| Présences/absences | Lecture (son enfant) | Lect./Écrit. | Saisie | Lect./Écrit. | — |
| Messagerie | Envoi/réception | Envoi/réception | Envoi/réception | Lecture | — |
| Journaux d'accès | — | — | — | Lecture | Complet |
| Config. système | — | — | — | Partielle | Complète |

---

## 3. Modèle de données

### 3.1 Schémas Mongoose (MongoDB)

> MongoDB est utilisé avec Mongoose. Les données sensibles (santé, situation familiale) sont chiffrées au niveau applicatif avant persistance. Chaque collection est isolée par `ecoleId` (multi-tenant).

```typescript
// eleve.schema.ts
{
  _id: ObjectId,
  ecoleId: ObjectId,          // isolation multi-tenant
  prenom: String,
  nom: String,
  dateNaissance: Date,
  sectionId: ObjectId,
  photoUrl: String,           // URL signée MinIO
  actif: Boolean,
  // Données sensibles chiffrées AES-256 (subdocument)
  sante: {
    allergies: String,        // chiffré
    pathologies: String,      // chiffré
    traitements: String,      // chiffré
    medecinContact: String,   // chiffré
    updatedAt: Date
  },
  responsablesLegaux: [{
    type: String,             // pere | mere | tuteur
    prenom: String,
    nom: String,
    telephone: String,
    email: String,
    situationFamiliale: String, // chiffrée
    autoritéParentale: Boolean
  }],
  consentementImage: {
    accord: Boolean,
    dateSignature: Date,
    fichierSigneUrl: String,
    dateRetrait: Date         // null si actif
  },
  createdAt: Date,
  updatedAt: Date
}

// presence.schema.ts
{
  _id: ObjectId,
  ecoleId: ObjectId,
  eleveId: ObjectId,
  date: Date,
  statut: String,             // present | absent | justifie | cantine
  note: String,
  saisiPar: ObjectId,         // userId
  createdAt: Date
}

// message.schema.ts
{
  _id: ObjectId,
  ecoleId: ObjectId,
  expediteurId: ObjectId,
  destinataireId: ObjectId,
  sujet: String,
  corps: String,              // chiffré au repos
  lu: Boolean,
  createdAt: Date,
  expireAt: Date              // TTL index MongoDB — purge auto 1 an
}

// journal-acces.schema.ts
{
  _id: ObjectId,
  ecoleId: ObjectId,
  userId: ObjectId,
  action: String,             // enum : LOGIN | ACCESS_SANTE | EXPORT | DELETE | ...
  ressource: String,
  ipAddress: String,
  userAgent: String,
  timestamp: Date,
  alerteGeneree: Boolean
}
// Index TTL : expireAfterSeconds: 31536000 (12 mois)
```

### 3.2 Index MongoDB essentiels

```typescript
// Performance + isolation multi-tenant
eleve:          { ecoleId: 1, actif: 1 }
eleve:          { ecoleId: 1, sectionId: 1 }
presence:       { ecoleId: 1, eleveId: 1, date: -1 }
message:        { expireAt: 1 }   // TTL index
journalAcces:   { timestamp: 1 }  // TTL index (12 mois)
journalAcces:   { ecoleId: 1, userId: 1, timestamp: -1 }
```

### 3.2 Durées de conservation (automatisées)

| Donnée | Conservation active | Archivage | Purge |
|---|---|---|---|
| Dossier scolaire | Durée scolarité | 5 ans | Automatique |
| Santé / PAI | Année scolaire | Non archivé | Purge annuelle |
| Photos / droits image | Durée consentement | Non archivé | Sur retrait |
| Présences / absences | Année + 1 an | 3 ans (stats anonymes) | Anonymisation |
| Journaux d'accès | — | 6–12 mois | Rotation automatique |
| Messages famille | 1 an scolaire | Non archivé | Purge automatique |

---

## 4. API — Endpoints principaux

### Convention

```
Base URL   : /api/v1
Auth       : Bearer JWT (header Authorization)
Format     : JSON
Pagination : ?page=1&limit=20
```

### 4.1 Authentification

```
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
POST   /api/v1/auth/mfa/verify
```

### 4.2 Élèves

```
GET    /api/v1/eleves                  # Liste (filtré par rôle)
POST   /api/v1/eleves                  # Créer (Directeur)
GET    /api/v1/eleves/:id              # Détail
PUT    /api/v1/eleves/:id              # Modifier
DELETE /api/v1/eleves/:id              # Archiver (soft delete)
GET    /api/v1/eleves/:id/export       # Export PDF (droit accès Art.15)
```

### 4.3 Santé / PAI

```
GET    /api/v1/eleves/:id/sante        # Directeur + Enseignant
PUT    /api/v1/eleves/:id/sante        # Directeur uniquement
```

### 4.4 Présences

```
GET    /api/v1/presences               # Par classe + date
POST   /api/v1/presences/bulk          # Saisie groupée
PUT    /api/v1/presences/:id
GET    /api/v1/presences/stats         # Statistiques (anonymisées)
```

### 4.5 Consentements image

```
GET    /api/v1/consentements/:eleve_id
POST   /api/v1/consentements           # Nouveau consentement
DELETE /api/v1/consentements/:id       # Retrait immédiat
```

### 4.6 Messagerie

```
GET    /api/v1/messages                # Boîte de réception
POST   /api/v1/messages
GET    /api/v1/messages/:id
DELETE /api/v1/messages/:id
```

### 4.7 RGPD — Droits des personnes

```
GET    /api/v1/rgpd/export/:eleve_id   # Portabilité (JSON/CSV)
DELETE /api/v1/rgpd/effacement/:eleve_id  # Droit à l'oubli
POST   /api/v1/rgpd/opposition         # Opposition traitement
GET    /api/v1/rgpd/registre           # Admin DPO uniquement
```

---

## 5. Plan de sprints

### Sprint 1 — Fondations & Authentification
**Objectif** : Infrastructure opérationnelle, authentification sécurisée, gestion des rôles

**Livrables** :
- [ ] Initialisation projet (monorepo ou séparé front/back)
- [ ] Docker Compose (PostgreSQL, Redis, Keycloak, MinIO)
- [ ] Authentification OIDC + JWT + Refresh token
- [ ] MFA (TOTP) pour rôles sensibles
- [ ] RBAC — 5 rôles implémentés
- [ ] Module élèves (CRUD de base)
- [ ] `.gitignore` complet et validé
- [ ] Pipeline CI/CD GitHub Actions (lint + tests)
- [ ] **Coverage ≥ 85% unitaires / ≥ 90% API**

---

### Sprint 2 — Données sensibles & Consentements
**Objectif** : Santé/PAI, famille, droits image — données les plus critiques

**Livrables** :
- [ ] Module Santé/PAI (chiffrement AES-256, accès restreint)
- [ ] Module Responsables légaux
- [ ] Gestion consentements droits à l'image
- [ ] KMS intégré (Vault ou équivalent)
- [ ] Logs d'accès aux données sensibles avec alertes
- [ ] Tests d'isolation multi-tenant
- [ ] **Coverage ≥ 85% unitaires / ≥ 90% API**

---

### Sprint 3 — Vie scolaire & Pédagogie
**Objectif** : Fonctionnalités quotidiennes enseignants

**Livrables** :
- [ ] Saisie présences/absences (bulk)
- [ ] Gestion cantine
- [ ] Portfolio enfant (upload fichiers)
- [ ] Suivi des acquis (compétences maternelle)
- [ ] Export PDF dossier élève
- [ ] **Coverage ≥ 85% unitaires / ≥ 90% API**

---

### Sprint 4 — Communication, RGPD & Audit
**Objectif** : Messagerie, droits RGPD, traçabilité complète

**Livrables** :
- [ ] Messagerie famille ↔ école
- [ ] Notifications push (PWA)
- [ ] Agenda partagé
- [ ] Dashboard RGPD (DPO)
- [ ] Export portabilité (JSON/CSV)
- [ ] Procédure d'effacement automatisée
- [ ] Registre des traitements (Art. 30)
- [ ] Purges automatiques planifiées (cron)
- [ ] Procédure violation 72h — workflow documenté
- [ ] **Coverage ≥ 85% unitaires / ≥ 90% API**

---

## 6. Tests

### 6.1 Stratégie de tests

```
Backend (NestJS)
  Unitaires      → Jest + @nestjs/testing
  API            → Supertest + Jest (mongodb-memory-server pour isolation)
  E2E            → Jest E2E (NestJS built-in)

Frontend (Angular 21+)
  Unitaires      → Jest + jest-preset-angular (Signals compatibles)
  Composants     → Angular Testing Library
  E2E            → Playwright (parcours critiques)

Transversal
  Sécurité       → OWASP ZAP (automatisé CI)
  Performance    → k6 (réseau instable simulé)
```

> **Angular 21+ — points clés pour les tests :**
> - Composants **standalone** par défaut — pas de `TestBed` NgModule à configurer
> - **Signals** testés via `effect()` et `TestBed.flushEffects()`
> - `mongodb-memory-server` côté backend pour l'isolation totale de la BD de test

### 6.2 Cas de test prioritaires (API ≥ 90%)

- Auth : login succès / échec / MFA valide / MFA invalide / token expiré
- RBAC : chaque endpoint × chaque rôle (autorisation + refus)
- Isolation multi-tenant : parent ne voit pas les enfants d'une autre école
- Santé/PAI : accès refusé Parent/ATSEM
- Consentement : retrait immédiat + suppression photo associée
- RGPD : export complet + effacement + purge
- Logs : vérification que chaque action sensible génère un log

### 6.3 Configuration couverture minimale

```json
// jest.config.json (backend NestJS)
{
  "coverageThreshold": {
    "global": {
      "branches": 85,
      "functions": 85,
      "lines": 85,
      "statements": 85
    }
  }
}
```

```json
// angular.json (frontend Angular) — extrait
{
  "test": {
    "options": {
      "codeCoverageExclude": ["src/environments/**"],
      "coverageThreshold": {
        "global": {
          "branches": 85,
          "functions": 85,
          "lines": 85,
          "statements": 85
        }
      }
    }
  }
}
```

---

## 7. RGPD & Conformité

### 7.1 Bases légales par module

| Module | Base légale | Article RGPD |
|---|---|---|
| Gestion élèves | Mission de service public | Art. 6.1.e |
| Santé / PAI | Obligation légale | Art. 6.1.c + Art. 9 |
| Famille | Mission de service public | Art. 6.1.e |
| Droits à l'image | Consentement explicite | Art. 6.1.a |
| Vie scolaire | Mission de service public | Art. 6.1.e |
| Pédagogie | Mission de service public | Art. 6.1.e |
| Communication | Mission de service public | Art. 6.1.e |

### 7.2 Droits des personnes — Délais de réponse

| Droit | Délai | Implémentation |
|---|---|---|
| Accès (Art. 15) | 1 mois | Export PDF depuis profil |
| Rectification (Art. 16) | 1 mois | Formulaire mise à jour |
| Effacement (Art. 17) | 1 mois | Procédure de purge |
| Opposition (Art. 21) | Immédiat | Désactivation par module |
| Portabilité (Art. 20) | 1 mois | Export JSON / CSV |
| Retrait consentement | **Immédiat** | Bouton désactivation droits image |

### 7.3 Checklist avant mise en production

- [ ] AIPD rédigée et validée (DPO + collectivité / direction école)
- [ ] DPA signé avec l'hébergeur
- [ ] Registre des traitements à jour (Art. 30)
- [ ] DPO ou référent RGPD désigné et notifié
- [ ] Test de pénétration initial réalisé
- [ ] Formulaires consentement droits image déployés
- [ ] Formation RGPD de tout le personnel
- [ ] Procédure de notification violation 72h rédigée et testée
- [ ] Purges automatiques testées et planifiées

---

## 8. Gestion des violations de données

### 8.1 Chronologie de réponse

| Phase | Délai | Actions | Acteur |
|---|---|---|---|
| Détection | H+0 | Identifier nature et périmètre | Tech / Admin |
| Confinement | H+2 | Isoler système, révoquer accès | Tech |
| Qualification | H+4 | Évaluer risque enfants/parents | DPO + Direction |
| Notification autorité | H+72 max | Déposer auprès de l'autorité compétente | DPO |
| Notification parents | Immédiat si risque élevé | Via ENT + courrier | Direction |
| Documentation | J+7 | Consigner dans le registre (Art. 33.5) | DPO |
| Analyse post-incident | J+30 | Rapport + mesures correctives | DPO + Tech |

> **Note Mali** : En l'absence d'autorité de contrôle équivalente à la CNIL au Mali (l'APDP — Autorité de Protection des Données Personnelles — est en cours de structuration), les procédures RGPD seront appliquées comme standard de référence. La notification sera adressée à l'autorité compétente dès qu'elle sera opérationnelle.

---

## 9. Gouvernance du projet

### 9.1 Responsabilités

| Acteur | Responsabilités |
|---|---|
| Direction de l'école | Valide les consentements, désigne un référent local |
| Référent RGPD/DPO | Conseil, contrôle, point de contact autorité + parents |
| Directeur d'école | Gestion consentements, formation équipe, signalement incidents |
| Éditeur ENT (dev) | Implémentation technique, tests sécurité, audits |
| Enseignants / ATSEM | Respect règles d'usage, signalement anomalies |
| Parents | Exercice des droits, gestion consentements |

### 9.2 Audits et contrôles

| Contrôle | Fréquence | Responsable |
|---|---|---|
| Test de pénétration (pentest) | Annuel | Prestataire indépendant |
| Revue journaux d'accès | Mensuelle (Admin) / Trimestrielle (DPO) | Admin + DPO |
| Test isolation multi-tenant | Trimestriel (automatisé) | CI/CD |
| Revue droits d'accès | Semestrielle | Admin |
| Mise à jour registre traitements | À chaque évolution fonctionnelle | DPO |

---

## 10. Structure du repository GitHub

```
ent-maternelle-bamako/
├── .github/
│   └── workflows/
│       ├── ci.yml              # Tests + coverage avant merge
│       └── deploy.yml          # Déploiement (staging/prod)
├── backend/                    # NestJS
│   ├── src/
│   │   ├── auth/
│   │   ├── eleves/
│   │   │   ├── eleve.schema.ts
│   │   │   ├── eleves.controller.ts
│   │   │   ├── eleves.service.ts
│   │   │   └── eleves.module.ts
│   │   ├── sante/
│   │   ├── famille/
│   │   ├── presences/
│   │   ├── messages/
│   │   ├── rgpd/
│   │   └── logs/
│   ├── test/                   # Tests E2E NestJS
│   ├── jest.config.json
│   └── package.json
├── frontend/                   # Angular 21+
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/           # Guards, interceptors, services auth
│   │   │   ├── shared/         # Composants réutilisables
│   │   │   ├── features/
│   │   │   │   ├── eleves/
│   │   │   │   ├── presences/
│   │   │   │   ├── messages/
│   │   │   │   └── rgpd/
│   │   │   └── app.routes.ts   # Standalone routing
│   │   └── environments/
│   ├── angular.json
│   └── package.json
├── docker-compose.yml          # mongo, redis, keycloak, minio
├── docker-compose.prod.yml
├── .gitignore                  # SEUL FICHIER de contrôle des push
└── ENT_Maternelle_Bamako_Conception.md
```

### .gitignore (base)

```gitignore
# Dépendances
node_modules/
.pnp
.pnp.js

# Build Angular
dist/
.angular/
out/

# Environnement (JAMAIS commité)
.env
.env.local
.env.*.local
*.env

# Logs
logs/
*.log
npm-debug.log*

# Éditeurs
.DS_Store
.vscode/
.idea/
*.suo

# Tests / Coverage
coverage/
.nyc_output/

# Docker volumes locaux
mongo_data/
redis_data/
minio_data/
keycloak_data/

# Certificats locaux
*.pem
*.key
*.crt
```

---

## Sprint 8 — MVP Fonctionnel (21/03/2026)

### Changements majeurs

#### Authentification — Remplacement de Keycloak
Keycloak a été remplacé par une authentification **JWT native NestJS + MongoDB + bcrypt** (Option B). Raison : éliminer la dépendance PostgreSQL et simplifier le déploiement.

- `backend/src/auth/user.schema.ts` — Modèle User (email, passwordHash, roles, ecoleId, mfaSecret)
- `backend/src/auth/auth.service.ts` — `login()`, `register()`, `refresh()`, `issueTokens()`
- Claims JWT : `sub`, `email`, `realm_access.roles`, `mfa_verified`, `ecole_id`
- MFA opt-in : `mfa_verified = !user.mfaSecret` (vrai si MFA non configurée)
- Script d'amorçage : `backend/scripts/seed-admin.ts`

#### Frontend Angular — 10 modules implémentés

| Module | Composant | Fonctionnalités |
|--------|-----------|-----------------|
| Élèves | `eleves-list`, `eleve-detail` | CRUD complet (liste, création, édition, archivage) |
| Messages | `messages` | Inbox/envoyés, compteur non-lus, composition, suppression |
| Présences | `presences` | Saisie bulk par date, radio PRESENT/ABSENT/JUSTIFIÉ/CANTINE, stats |
| Acquis | `acquis` | Sélection élève, upsert compétence/niveau/période |
| Portfolio | `portfolio` | Upload fichiers MinIO, liste par élève, suppression |
| Santé | `sante` | Consultation et édition PAI (allergies, pathologies, traitements) |
| Sections | `sections` | CRUD sections PS/MS/GS/TPS, capacité, année scolaire |
| Agenda | `agenda` | CRUD événements typés (REUNION, SORTIE, CONGÉ…), visibilité parents |
| Dashboard | `dashboard` | Compteurs élèves actifs, présences du jour, taux d'acquis |
| Inscriptions | `inscriptions` | Inscription élève dans une section, changement de section |

#### Design system (styles.scss)
Fichier global créé de zéro couvrant :
- Variables CSS (couleurs, ombres, typographie)
- Layout nav latérale fixe (`--nav-width: 220px`) + contenu principal
- Boutons : `btn-primary`, `btn-secondary`, `btn-danger`, `btn-sm`
- Formulaires : `form-group`, `form-card`, `form-actions`, `form-check`
- États : `loading`, `error`, `success`, `empty`, `badge`
- Composants spécifiques : élèves grid, messages onglets, tableau présences, cards agenda/sections/portfolio
- Responsive mobile (breakpoint 768px)

#### Corrections de bugs

| Bug | Cause | Fix |
|-----|-------|-----|
| 403 Forbidden sur toutes les routes ADMIN | `Role.ADMIN` absent des `@Roles()` dans 7 controllers | Ajout `Role.ADMIN` à messages, acquis, portfolio, presences, consentements, sante, famille |
| `[Symbol.iterator] is not a function` sur messages | Backend renvoie `{ items, total, page, limit }`, frontend attendait `Message[]` | `.pipe(map(r => r.items))` dans `MessagesApiService` |
| `400 Bad Request` création section | `enseignantId: ''` envoyé — échoue `@IsMongoId()` | Champ omis du payload (`@IsOptional()` côté backend) |
| `mfa_verified: false` bloque toutes les routes | `issueTokens()` forçait `false` | `mfa_verified = !user.mfaSecret` (opt-in) |
| BSONError invalid ObjectId | `ecoleId` non mappé depuis le JWT | `decodeUser()` extrait `ecole_id` du JWT → `User.ecoleId` |

#### Règle UX — Confirmation avant mutation
Toutes les actions destructives ou irréversibles déclenchent un `confirm()` natif :
- **Ajout** : créer élève, section, événement, acquis, inscription, envoi message, upload portfolio
- **Modification** : sauvegarder élève, informations de santé, présences, changement de section
- **Suppression** : archiver élève, supprimer section/événement/message/élément portfolio

---

## Historique des versions

| Version | Date | Auteur | Modifications |
|---|---|---|---|
| 1.0 | 20/03/2026 | Direction projet | Création initiale |
| 1.1 | 20/03/2026 | Direction projet | Stack mise à jour : Angular (front) + MongoDB/Mongoose (BD) |
| 1.2 | 20/03/2026 | Direction projet | Angular version portée à 21+ (Signals, standalone par défaut) |
| 1.3 | 21/03/2026 | Direction projet | Sprint 8 : MVP fonctionnel — auth native, 10 modules Angular, design system, corrections RBAC et bugs |

---

*Ce document est mis à jour à chaque sprint. Toute nouvelle fonctionnalité impliquant un traitement de données fait l'objet d'une analyse RGPD préalable (privacy by design).*
