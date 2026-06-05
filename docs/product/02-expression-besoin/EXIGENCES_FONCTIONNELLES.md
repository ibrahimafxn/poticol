---
id: EF
titre: Exigences fonctionnelles détaillées Donisô
version: 1.0
date: 2026-05-28
référentiels: [IEEE 830, ISO 25010]
owner: PO
statut: REVIEW
---

# 📋 Exigences fonctionnelles (EF)

> Identifiant : `EF-<MODULE>-<NN>`. Chaque EF est INVEST-compatible et trace vers une US du [backlog](../04-backlog/INDEX.md).

## EF-AUTH — Authentification & gestion identités

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-AUTH-01 | Connexion par identifiant + mot de passe | Critique | US-SEC-02 |
| EF-AUTH-02 | MFA TOTP (Google Authenticator, FreeOTP) obligatoire pour rôles sensibles | Critique | US-SEC-02 |
| EF-AUTH-03 | Récupération mot de passe par e-mail + SMS | Haute | US-SEC-02 |
| EF-AUTH-04 | Verrouillage compte après 5 essais en 15 min | Critique | US-SEC-02 |
| EF-AUTH-05 | Gestion sessions : déconnexion auto inactivité 30 min | Haute | US-SEC-02 |
| EF-AUTH-06 | Audit log : toute connexion (succès/échec) tracée 1 an | Haute | US-SEC-03 |
| EF-AUTH-07 | Suppression d'un compte avec archivage légal | Moyenne | US-SEC-02 |

## EF-MT — Multi-tenant

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-MT-01 | Tout document multi-tenant porte un champ `ecoleId` indexé | Critique | (transverse) |
| EF-MT-02 | TenantGuard NestJS vérifie `ecoleId` token vs ressource sur 100% routes school-scope | Critique | US-SEC-02 |
| EF-MT-03 | Rôles transverses (MINISTRE, DGPE, DREN) ont leur propre logique d'accès (région, national) | Critique | US-TB-01, US-TB-02 |
| EF-MT-04 | Migration data : tout script DOIT respecter l'isolation `ecoleId` | Critique | (transverse) |
| EF-MT-05 | Tests E2E cross-tenant systématiques (suite dédiée bloquante CI) | Critique | (transverse) |

## EF-USR — Gestion utilisateurs & RBAC

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-USR-01 | 11 rôles : ADMIN, DIRECTEUR, ENSEIGNANT, ATSEM, PARENT, ELEVE, DREN, DGPE, DPS, DISI, MINISTRE | Critique | US-SEC-02 |
| EF-USR-02 | Un utilisateur peut avoir plusieurs rôles (ex: parent + enseignant) | Haute | US-SEC-02 |
| EF-USR-03 | Création utilisateurs en masse par CSV (import direction) | Haute | (à US) |
| EF-USR-04 | Pré-inscription parent par n° tel + SMS d'activation | Haute | US-MOB-01 |
| EF-USR-05 | Désactivation utilisateur avec conservation historique | Haute | (transverse) |

## EF-ECO — Écoles, classes, sections

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-ECO-01 | Création école avec code MENET officiel | Critique |
| EF-ECO-02 | Année scolaire au format "YYYY-YYYY+1" (anneeScol) | Critique |
| EF-ECO-03 | Classes par niveau (TPS→Terminale) | Critique |
| EF-ECO-04 | Sections (regroupement de classes par niveau) | Haute |
| EF-ECO-05 | Affectation enseignant principal par classe | Haute |
| EF-ECO-06 | Affectation matières × enseignants × classes | Haute |
| EF-ECO-07 | Calcul automatique effectif élèves par classe/école/DREN | Haute |

## EF-PR — Présences

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-PR-01 | Appel manuel par enseignant (P/A/R, justifié/non) | Critique | US-PR-02 ✅ |
| EF-PR-02 | Scan QR code élève à l'entrée école | Haute | US-PR-01 |
| EF-PR-03 | QR code élève avec TTL 24h | Haute | US-PR-01 |
| EF-PR-04 | Alerte automatique parent à H+30min si retard | Critique | US-PR-03 |
| EF-PR-05 | Alerte automatique parent à fin journée si absence | Critique | US-PR-03 |
| EF-PR-06 | Opt-out parent par canal (push, SMS, email) | Critique | US-PR-03 |
| EF-PR-07 | Justification absence par parent (canal app/SMS) | Haute | US-PR-03 |
| EF-PR-08 | Tableau présences pour direction | Haute | (transverse) |
| EF-PR-09 | Export présences au format DPS (mensuel) | Haute | US-SIGE-01 |

## EF-CN — Carnet de compétences

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-CN-01 | Saisie compétences par enseignant (Atteint/En cours/Non atteint) | Haute | US-CN-01 |
| EF-CN-02 | Référentiel compétences PEC maternelle | Haute | US-CN-01 |
| EF-CN-03 | Référentiel compétences primaire (matières) | Haute | US-CN-01 |
| EF-CN-04 | Consultation parent (lecture seule) | Haute | US-CN-02 |
| EF-CN-05 | Export PDF format DECO/MENA | Moyenne | US-CN-03 |
| EF-CN-06 | Historique évaluations conservé (cycle complet) | Haute | (transverse) |

## EF-JV — Journal de vie

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-JV-01 | Publication texte + photo(s) par enseignant | Haute | US-JV-01 |
| EF-JV-02 | Workflow validation par direction avant publication | Critique | US-JV-02 |
| EF-JV-03 | Diffusion limitée aux parents de la classe | Critique | (transverse) |
| EF-JV-04 | Vérification consentement image par enfant à la publication | Critique | US-SEC-01 |
| EF-JV-05 | Historique consultable par classe (parent) | Moyenne | US-JV-03 |
| EF-JV-06 | Marquer "lu" automatique au scroll | Basse | (à US) |
| EF-JV-07 | Réaction parent (👍 émojis simples) | Basse | (à US) |

## EF-MSG — Messagerie

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-MSG-01 | Messages 1-1 enseignant ↔ parent | Haute |
| EF-MSG-02 | Messages 1-n (classe entière) | Haute |
| EF-MSG-03 | Pièces jointes (PDF, image, audio) | Moyenne |
| EF-MSG-04 | Notification push à réception | Haute |
| EF-MSG-05 | Recherche dans historique messages | Moyenne |
| EF-MSG-06 | Modération direction (signaler abus) | Haute |
| EF-MSG-07 | Audio messages voix (parents illettrés) | Haute |

## EF-AG — Agenda

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-AG-01 | Événements école / classe / section | Haute |
| EF-AG-02 | Cloisonnement par section (cf. mémoire RBAC enseignant) | Critique |
| EF-AG-03 | Sync calendrier scolaire officiel | Haute |
| EF-AG-04 | RSVP parent | Moyenne |
| EF-AG-05 | Rappels automatiques | Moyenne |
| EF-AG-06 | Export ICS | Basse |

## EF-CAN — Cantine

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-CAN-01 | Inscription cantine par enfant | Haute |
| EF-CAN-02 | Suivi présence repas (pointage) | Haute |
| EF-CAN-03 | Allergies / régimes spéciaux liés au PAI | Haute |
| EF-CAN-04 | Menu hebdomadaire publié | Moyenne |
| EF-CAN-05 | Facturation parent (intégration paiement) | Moyenne |

## EF-BULL — Bulletins

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-BULL-01 | Génération bulletin trimestriel format DECO | Critique |
| EF-BULL-02 | PDF + QR code authenticité | Haute |
| EF-BULL-03 | Validation direction avant publication parent | Critique |
| EF-BULL-04 | Notifications parent à publication | Haute |
| EF-BULL-05 | Archivage légal multi-années | Haute |

## EF-TB — Tableau de bord institutionnel

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-TB-01 | Vue MINISTRE : KPI nationaux temps réel | Haute | US-TB-01 |
| EF-TB-02 | Vue DREN : restreinte à région | Haute | US-TB-02 |
| EF-TB-03 | Vue IEPP : restreinte à circonscription | Haute | (à US) |
| EF-TB-04 | Vue DIRECTEUR : restreinte à son école | Haute | US-TB-03 |
| EF-TB-05 | Drill-down national → DREN → IEPP → école → classe | Haute | US-TB-01 |
| EF-TB-06 | Export PDF / Excel des dashboards | Moyenne | US-TB-01 |
| EF-TB-07 | Comparaison historique (année N vs N-1) | Moyenne | (à US) |

## EF-SIGE — Interopérabilité SIGE

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-SIGE-01 | Export CSV/Excel format DPS | Critique | US-SIGE-01 |
| EF-SIGE-02 | API REST SIGE (OpenAPI 3.0) | Critique | US-SIGE-04, US-SIGE-05, US-SIGE-07 |
| EF-SIGE-03 | Auth machine SIGE (JWT machine) | Critique | US-SIGE-02 |
| EF-SIGE-04 | Versionning API (`/api/sige/v1/`) | Critique | US-SIGE-07 |
| EF-SIGE-05 | Synchronisation incrémentale (delta) | Haute | US-SIGE-03 |
| EF-SIGE-06 | Webhook DPS pour notifications événements | Moyenne | US-SIGE-06 |

## EF-MOB — Mobile / PWA

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-MOB-01 | PWA installable Android & iOS | Haute | US-MOB-01 |
| EF-MOB-02 | App parent allégée (priorité notifications) | Haute | US-MOB-01 |
| EF-MOB-03 | App enseignant (appel + journal) | Haute | US-MOB-02 |
| EF-MOB-04 | Mode hors-ligne : lecture + saisies queue | Critique | US-MOB-03 |
| EF-MOB-05 | Sync automatique au retour réseau | Critique | US-MOB-03 |
| EF-MOB-06 | Push FCM (Android) & APNs (iOS) | Haute | (transverse) |
| EF-MOB-07 | Capacitor wrapper pour app native (option) | Moyenne | (à US) |

## EF-NOTIF — Notifications

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-NOTIF-01 | Push (FCM / APNs) | Critique |
| EF-NOTIF-02 | SMS (Orange, MTN, Moov) | Critique |
| EF-NOTIF-03 | E-mail (transactionnel SMTP / SES) | Haute |
| EF-NOTIF-04 | Préférences canal par utilisateur (opt-in/opt-out) | Critique |
| EF-NOTIF-05 | File d'attente résilient (retry exponentiel) | Haute |
| EF-NOTIF-06 | Audit logs envois | Haute |
| EF-NOTIF-07 | Audio TTS pour parents illettrés (canal SMS audio) | Moyenne |

## EF-IA — IA / Alertes intelligentes

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-IA-01 | Détection absences anormales (3 jours consécutifs) | Haute | US-IA-01 |
| EF-IA-02 | Détection décrochage (notes + présences) | Moyenne | US-IA-02 |
| EF-IA-03 | Humain dans la boucle (pas de décision auto sur enfant) | Critique | US-IA-01 |
| EF-IA-04 | Calibration calendrier scolaire (pas d'alerte vacances) | Haute | US-IA-01 |
| EF-IA-05 | Suggestions enseignants (ressources pédagogiques) | Basse | (R2.0) |

## EF-PAY — Paiement (Mobile Money)

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-PAY-01 | Paiement Wave | Haute |
| EF-PAY-02 | Paiement Orange Money | Haute |
| EF-PAY-03 | Paiement MTN Money | Haute |
| EF-PAY-04 | Frais scolarité (échéancier) | Haute |
| EF-PAY-05 | Frais cantine | Moyenne |
| EF-PAY-06 | Reçu PDF auto | Haute |
| EF-PAY-07 | Suivi impayés (vue direction) | Haute |

## EF-ADM — Administration plateforme

| ID | Exigence | Priorité |
|----|---------|----------|
| EF-ADM-01 | Console admin globale (DISI uniquement) | Critique |
| EF-ADM-02 | Gestion écoles (création, désactivation, fusion) | Haute |
| EF-ADM-03 | Audit logs lecture | Haute |
| EF-ADM-04 | Monitoring SLO temps réel | Haute |
| EF-ADM-05 | Feature flags (rollout progressif) | Moyenne |

## EF-SEC — Sécurité & conformité

Détaillé dans [POLITIQUE_SECURITE](../10-conformite/POLITIQUE_SECURITE.md) et [RGPD](../10-conformite/RGPD.md). Synthèse :

| ID | Exigence | Priorité | Trace US |
|----|---------|----------|---------|
| EF-SEC-01 | Chiffrement AES-256 PII au repos | Critique | US-SEC-03 |
| EF-SEC-02 | Consentement image traçable par enfant | Critique | US-SEC-01 |
| EF-SEC-03 | Espace utilisateur "Mes données" (RGPD art. 15) | Critique | (à US) |
| EF-SEC-04 | Export portabilité (JSON/CSV) | Haute | (à US) |
| EF-SEC-05 | Audit logs 1 an minimum | Haute | US-SEC-03 |
| EF-SEC-06 | Procédure suppression compte | Haute | (à US) |
| EF-SEC-07 | Procédure notification violation 72h | Critique | (à US) |

## Traçabilité

| EF | NFR | US | Risque | Persona |
|----|-----|-----|--------|---------|
| EF-MT-01 à 05 | NFR-SEC-01 | (transverse) | R-007 | Tous |
| EF-PR-04, EF-PR-05 | NFR-PERF, NFR-DISP | US-PR-03 | R-006 | Parent |
| EF-MOB-04, EF-MOB-05 | NFR-DISP | US-MOB-03 | R-008 | Tous mobiles |

## Statut

- ⚪ À spécifier en détail
- 🟡 Spécifié
- 🟢 Développé
- ✅ Recetté

## Liens

- [CAHIER_DES_CHARGES](CAHIER_DES_CHARGES.md)
- [EXIGENCES_NON_FONCTIONNELLES](EXIGENCES_NON_FONCTIONNELLES.md)
- [REGLES_DE_GESTION](REGLES_DE_GESTION.md)
- [CONTRAINTES](CONTRAINTES.md)
- [Backlog INDEX](../04-backlog/INDEX.md)
