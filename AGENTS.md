# AGENTS — Projet Ladoniso

## Objectif
Convertir et maintenir le backlog projet sous une forme exploitable par les agents.

## Priorités
- 🔴 Haute — Bloquant ou critique
- 🟠 Moyenne — Important, à planifier
- 🟢 Basse — Nice-to-have

## À faire (To Do)
| ID  | Titre                           | Priorité | Description                          |
|-----|---------------------------------|----------|--------------------------------------|
| B03 | Rédiger le README principal     | 🟠 Moyenne | Documentation de présentation du projet |
| B04 | Créer les premières issues GitHub | 🟠 Moyenne | Traduire ce backlog en issues tracées |
| B05 | Définir les conventions de code | 🟢 Basse  | Linting, formatage, style guide      |

## En cours (In Progress)
Aucun sprint actif — Sprint 8 complété.

## Terminé (Done)
| ID    | Titre                                                                 | Date       |
|-------|-----------------------------------------------------------------------|------------|
| —     | Création branche dev                                                  | 2026-03-20 |
| —     | Création skills.md et BACKLOG.md                                      | 2026-03-20 |
| S1-01 | Auth JWT/MFA + RBAC (backend)                                         | 2026-03-21 |
| S1-02 | Module élèves CRUD (backend)                                          | 2026-03-21 |
| S1-03 | Upload photos MinIO (backend)                                         | 2026-03-21 |
| S1-04 | Frontend Angular : auth + élèves                                      | 2026-03-21 |
| S1-05 | CI/CD GitHub Actions                                                  | 2026-03-21 |
| S1-06 | Tests unitaires backend ≥ 85%                                         | 2026-03-21 |
| S1-07 | Tests unitaires frontend ≥ 85%                                        | 2026-03-21 |
| S1-08 | Tests E2E backend (37 tests, stmts 98%)                               | 2026-03-21 |
| S2-01 | Module Santé/PAI — chiffrement AES-256                                | 2026-03-21 |
| S2-02 | Module Famille & Responsables légaux                                  | 2026-03-21 |
| S2-03 | CryptoService AES-256-GCM                                             | 2026-03-21 |
| S2-04 | Module Consentements image (retrait immédiat)                         | 2026-03-21 |
| S2-05 | Module Logs d'accès (TTL 12 mois, audit trail)                        | 2026-03-21 |
| S2-06 | Tests unitaires Sprint 2 (102 tests, 99.3% stmts)                     | 2026-03-21 |
| S2-07 | Tests E2E Sprint 2 (73 tests, 97.0% stmts)                            | 2026-03-21 |
| S3-01 | Saisie présences/absences (bulk + stats)                              | 2026-03-21 |
| S3-02 | Gestion cantine (statut CANTINE dans présences)                       | 2026-03-21 |
| S3-03 | Portfolio enfant (upload images/docs, MinIO)                          | 2026-03-21 |
| S3-04 | Suivi des acquis (compétences maternelle, synthèse)                   | 2026-03-21 |
| S3-05 | Export PDF dossier élève (Art.15 RGPD, PDFKit)                        | 2026-03-21 |
| S3-06 | Tests unitaires Sprint 3 (133 tests, 97.98% stmts)                    | 2026-03-21 |
| S3-07 | Tests E2E Sprint 3 (97 tests, 98.41% lines)                           | 2026-03-21 |
| S4-01 | Module Messages (messagerie école-famille, AES-256)                   | 2026-03-21 |
| S4-02 | Module Notifications (in-app, TTL 90j, polling)                       | 2026-03-21 |
| S4-03 | Module RGPD (Art.15/17/20/21/30, anonymisation)                       | 2026-03-21 |
| S4-04 | Purges automatiques (cron @nestjs/schedule)                           | 2026-03-21 |
| S4-05 | Tests unitaires Sprint 4 (168 tests, 97.72% stmts)                    | 2026-03-21 |
| S4-06 | Tests E2E Sprint 4 (117 tests, 285 au total)                          | 2026-03-21 |
| S5-01 | Module Sections PS/MS/GS (CRUD, capacité, année scol)                 | 2026-03-21 |
| S5-02 | Module Agenda (événements école-famille, RBAC créateur)               | 2026-03-21 |
| S5-03 | Module Dashboard (compteurs, présences, acquis, vue d'ensemble)       | 2026-03-21 |
| S5-04 | Module Inscriptions (affectation, transfert, clôture année)           | 2026-03-21 |
| S5-05 | Tests unitaires Sprint 5 (210 tests, 97.2% stmts)                     | 2026-03-21 |
| S5-06 | Tests E2E Sprint 5 (138 tests, 348 au total)                          | 2026-03-21 |
| S6-01 | Helmet (CSP, HSTS, sécurité HTTP headers)                             | 2026-03-21 |
| S6-02 | CORS strict (allowlist ALLOWED_ORIGINS, preflight 24h)                | 2026-03-21 |
| S6-03 | Swagger/OpenAPI (18 tags, non-production uniquement)                  | 2026-03-21 |
| S6-04 | Health checks @nestjs/terminus (MongoDB, disk, RAM)                   | 2026-03-21 |
| S6-05 | Métriques Prometheus (http, auth, RGPD, histogramme)                  | 2026-03-21 |
| S6-06 | Correction erreurs TypeScript (main, messages, rgpd, purge)           | 2026-03-21 |
| S6-07 | docker-compose.prod.yml (Nginx TLS, Vault file, Keycloak+PG)          | 2026-03-21 |
| S6-08 | monitoring/prometheus.prod.yml                                       | 2026-03-21 |
| S6-09 | vault/config/vault.hcl (mode file, non-dev)                           | 2026-03-21 |
| S6-10 | .env.example mis à jour (NODE_ENV, ALLOWED_ORIGINS, Keycloak PG)       | 2026-03-21 |
| S6-11 | Tests E2E Sprint 6 (4 tests health+metrics, 142 total)                | 2026-03-21 |
| S7-01 | Dockerfile multi-stage NestJS (builder + production)                  | 2026-03-21 |
| S7-02 | nginx/nginx.prod.conf (TLS 1.2/1.3, rate-limit, gzip)                  | 2026-03-21 |
| S7-03 | CI/CD GitHub Actions — job build-and-push GHCR (main)                 | 2026-03-21 |
| S7-04 | CI/CD — suppression vars Keycloak, ajout tsc --noEmit                 | 2026-03-21 |
| S8-01 | Remplacement Keycloak par auth JWT native MongoDB+bcrypt              | 2026-03-21 |
| S8-02 | Frontend Angular : 10 modules (Messages, Présences, Acquis, Portfolio, Santé, Sections, Agenda, Dashboard, Inscriptions, Élèves CRUD) | 2026-03-21 |
| S8-03 | Design system global Angular (styles.scss — layout, composants, responsive) | 2026-03-21 |
| S8-04 | Correction RBAC : Role.ADMIN ajouté à tous les @Roles guards backend   | 2026-03-21 |
| S8-05 | Fix messages : extraction items[] de la réponse paginée                | 2026-03-21 |
| S8-06 | Fix sections : omission enseignantId vide (400 Bad Request)           | 2026-03-21 |
| S8-07 | UX : confirmation (confirm()) avant toute mutation (ajout, modification, suppression) | 2026-03-21 |

## Notes
- Backend unitaire Sprint 2 : 99.3% stmts, 86.6% branches, 100% funcs
- Backend E2E Sprint 2 : 97.0% stmts, 80.3% branches, 90.5% funcs
- Backend unitaire Sprint 3 : 97.98% stmts, 85.03% branches, 98.64% funcs
- Backend E2E Sprint 3 : 97 tests (97 passés) — 230 tests au total
- Backend unitaire Sprint 4 : 97.72% stmts, 83.51% branches, 95.19% funcs
- Backend E2E Sprint 4 : 117 tests (117 passés) — 285 tests au total
- Backend unitaire Sprint 5 : 97.2% stmts, 82.68% branches, 96.15% funcs
- Backend E2E Sprint 5 : 138 tests (138 passés) — 348 tests au total
- Backend E2E Sprint 6 : 142 tests (142 passés) — 0 erreur TypeScript prod
- Sprint 8 : MVP fonctionnel — auth native JWT, 10 modules Angular, design system, RBAC corrigé, confirmations UX
