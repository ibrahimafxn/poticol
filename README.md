# LadoniSô — ENT Maternelle

Plateforme numérique de gestion pour crèche et école maternelle à Bamako. Conçue pour centraliser le suivi des élèves, la communication école-famille et la gestion pédagogique dans un environnement sécurisé et conforme RGPD.

---

## Fonctionnalités principales

### Gestion scolaire
- **Élèves** — CRUD complet, dossier numérique, archivage, photo de profil
- **Classes (Sections)** — TPS / PS / MS / GS, affectation enseignant, capacité, année scolaire
- **Inscriptions** — Affectation, transfert, clôture d'année
- **Présences** — Saisie Matin/Après-midi en masse, statistiques par élève et par classe, export CSV
- **Cantine** — Inscription persistante par élève, statut visible dans le dossier

### Pédagogie
- **Suivi des acquis** — Référentiel de compétences maternelle (TPS→GS), niveaux Acquis / En cours / Non évalué, saisie par période, synthèse de classe
- **Référentiel** — Import du référentiel standard, ajout de compétences, photos d'activités liées aux compétences (MinIO)
- **Appréciations** — Texte libre par élève et par période, visible par les parents
- **Export PDF** — Dossier complet (Art. 15 RGPD) + bulletin des acquis par élève, générés côté serveur (PDFKit)

### Espace parents
- **Tableau de bord parent** — Présences du mois, messages non lus, agenda, acquis validés
- **Journal de vie** — Timeline acquis + appréciations par enfant, triée par date
- **Galerie** — 4 modes : Grille, Blog, Polaroid (favoris), Saisons (masonry saisonnier)
- **Rewind de l'année** — Mini-film Ken Burns plein écran, transitions de mois, barre de progression
- **Mon année en chiffres** — 8 compteurs animés : présences, acquis, photos, humeurs, appréciations…
- **Partage album** — Lien JWT 7 jours, page publique sans auth pour grands-parents

### Communication
- **Messagerie** — Échanges école-famille chiffrés AES-256, non lus, historique
- **Agenda** — Événements école-famille, badge de notifications, RBAC créateur
- **Notifications** — In-app avec TTL 90 jours, polling

### Administration
- **Utilisateurs** — CRUD comptes (ADMIN / DIRECTEUR / ENSEIGNANT / PARENT), MFA, RBAC
- **Santé / PAI** — Données médicales chiffrées AES-256-GCM (allergies, pathologies, traitements)
- **Consentements image** — Accord/refus par élève, révocation immédiate, export RGPD JSON (Art. 20)
- **RGPD** — Art. 15/17/20/21/30, anonymisation, purges automatiques (cron), logs d'accès (TTL 12 mois)
- **Annuaire / Recherche** — Accès rapide aux contacts et à l'ensemble des ressources

---

## Stack technique

| Couche | Technologies |
|--------|-------------|
| **Backend** | NestJS 11, MongoDB + Mongoose, JWT natif, bcrypt, AES-256-GCM |
| **Frontend** | Angular 21, standalone components, signals, i18n FR/EN/AR |
| **Stockage** | MinIO (S3-compatible) — photos, portfolios, fichiers |
| **Sécurité** | Helmet (CSP/HSTS), CORS strict, Prometheus métriques, Health checks |
| **PDF** | PDFKit (côté serveur) |
| **Infra** | Docker Compose, Nginx (TLS 1.2/1.3), Vault (secrets), GitHub Actions CI/CD |
| **Monitoring** | Prometheus + Grafana |

---

## Prérequis

- Docker & Docker Compose
- Node.js 20+ (pour développement local)
- Un bucket MinIO ou service S3 compatible

---

## Démarrage rapide (développement)

```bash
# 1. Cloner le repo
git clone <url-du-repo>
cd ladoniso

# 2. Copier et remplir les variables d'environnement
cp backend/.env.example backend/.env
# Editer backend/.env : MONGO_URI, JWT_SECRET, MINIO_*, CRYPTO_KEY...

# 3. Lancer l'infrastructure
docker-compose up -d

# 4. Backend (NestJS)
cd backend
npm install
npm run start:dev

# 5. Frontend (Angular)
cd frontend
npm install
npm start
# → http://localhost:4200
```

---

## Déploiement production

```bash
# Variables d'environnement obligatoires (voir backend/.env.example)
# NODE_ENV=production
# ALLOWED_ORIGINS=https://votre-domaine.com
# JWT_SECRET=<secret-fort>
# CRYPTO_KEY=<32-bytes-hex>
# MINIO_ENDPOINT, MINIO_ACCESS_KEY, MINIO_SECRET_KEY, MINIO_BUCKET

docker-compose -f docker-compose.prod.yml up -d
```

Le fichier `docker-compose.prod.yml` inclut :
- Nginx avec TLS, rate-limiting et gzip
- Backend NestJS multi-stage (builder → production)
- MongoDB avec volume persistant
- MinIO pour le stockage objets
- Vault en mode fichier pour les secrets

---

## Structure du projet

```
ladoniso/
├── backend/                # NestJS API
│   └── src/
│       ├── acquis/         # Suivi des compétences
│       ├── agenda/         # Événements
│       ├── auth/           # JWT, MFA, RBAC
│       ├── eleves/         # Gestion élèves
│       ├── export/         # PDF (PDFKit)
│       ├── galerie/        # Photos + partage JWT
│       ├── messages/       # Messagerie chiffrée
│       ├── presences/      # Présences + stats
│       ├── referentiel/    # Compétences + photos activités
│       ├── rgpd/           # Export, purge, logs
│       ├── sante/          # PAI chiffré
│       └── sections/       # Classes TPS→GS
├── frontend/               # Angular 21
│   └── src/app/
│       ├── core/           # Auth, services API, guards
│       ├── features/       # Composants par fonctionnalité
│       └── shared/         # Nav, pagination, utilitaires
├── nginx/                  # Configuration Nginx prod
├── monitoring/             # Prometheus config
├── vault/                  # HashiCorp Vault config
├── docker-compose.yml      # Dev
└── docker-compose.prod.yml # Production
```

---

## RBAC — Rôles et permissions

| Fonctionnalité | PARENT | ENSEIGNANT | DIRECTEUR | ADMIN |
|----------------|:------:|:----------:|:---------:|:-----:|
| Voir son enfant | ✅ | — | ✅ | ✅ |
| Saisir présences | — | ✅ | ✅ | ✅ |
| Gérer acquis | — | ✅ | ✅ | ✅ |
| Accéder santé/PAI | — | ✅ | ✅ | ✅ |
| Gérer utilisateurs | — | — | — | ✅ |
| Révoquer consentement | — | — | ✅ | ✅ |
| Voir galerie | ✅ | ✅ | ✅ | ✅ |
| Exporter RGPD | ✅* | — | ✅ | ✅ |

_* export limité aux données de ses propres enfants_

---

## Conformité RGPD

- Chiffrement AES-256-GCM pour toutes les données médicales
- Droit d'accès (Art. 15) : export PDF dossier complet
- Droit à l'oubli (Art. 17) : suppression sur demande, purge automatique
- Portabilité (Art. 20) : export JSON consentements + données
- Registre des traitements (Art. 30) : logs d'accès TTL 12 mois
- Consentement image : accord/refus par enfant, révocation immédiate avec suppression des photos

---

## Tests

```bash
# Backend — tests unitaires
cd backend && npm run test

# Backend — couverture
cd backend && npm run test:cov

# Backend — tests E2E
cd backend && npm run test:e2e
```

Niveaux de couverture atteints : 97–99% statements, 82–86% branches.

---

## Licence

Propriétaire — Tous droits réservés. Projet développé pour Ladoniso, Bamako.
