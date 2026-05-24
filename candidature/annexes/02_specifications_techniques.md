# Annexe 2 - Specifications techniques detaillees

## Projet
Doniso - Plateforme numerique de gestion scolaire.

## Contact
Ibrahima Coulibaly
Telephone : +33 6 63 71 91 68
Email : ibrahima.fxn@gmail.com

## 1. Objectif technique
Fournir une plateforme web et mobile first permettant aux etablissements scolaires de gerer les eleves, presences, notes, bulletins, familles, messages, tableaux de bord et exports institutionnels.

## 2. Architecture cible
| Couche | Technologie | Role |
|---|---|---|
| Frontend | Angular | Interface web responsive et PWA |
| Backend | NodeJS / NestJS | API metier, securite, workflows |
| Base de donnees | MongoDB / PostgreSQL selon deploiement | Stockage applicatif et reporting |
| Stockage fichiers | MinIO ou stockage compatible S3 | Photos, documents, portfolios |
| Authentification | JWT, bcrypt, RBAC | Connexion, roles, permissions |
| Observabilite | Health checks, logs, metriques | Supervision et diagnostic |
| Deploiement | Docker, cloud hybride | Scalabilite et portabilite |

## 3. Modules fonctionnels
| Module | Fonctionnalites |
|---|---|
| Authentification | Connexion, roles, permissions, securisation des routes |
| Eleves | CRUD, dossiers, photos, inscriptions |
| Familles | Responsables legaux, contacts, consentements |
| Presences | Saisie quotidienne, absences, retards, statistiques |
| Notes et acquis | Evaluations, competences, syntheses |
| Bulletins | Calculs, generation, export PDF |
| Messages | Communication ecole-famille |
| Notifications | Alertes in-app et extensions SMS possibles |
| Dashboard | Indicateurs direction et pilotage |
| Exports | Donnees structurees compatibles supervision/SIGE |

## 4. Exigences non fonctionnelles
- Interface mobile first.
- Temps de prise en main court pour enseignants et secretariats.
- Donnees sensibles protegees par roles et chiffrement quand necessaire.
- Sauvegardes et restauration documentees.
- API documentee et testable.
- Journalisation des acces sensibles.
- Deploiement possible en cloud ou serveur local.

## 5. Securite
| Domaine | Mesures |
|---|---|
| Authentification | JWT, hash bcrypt, expiration de session |
| Autorisations | RBAC par profil : admin, direction, enseignant, parent, eleve |
| Donnees sensibles | Chiffrement des champs critiques, separation des acces |
| Audit | Logs d'acces et traces de mutation |
| Transport | HTTPS en production |
| Conformite | Alignement RGPD, bonnes pratiques ARTCI |

## 6. API et interop
Les endpoints sont organises par modules metier. Les exports institutionnels peuvent etre produits sous formats standardises : CSV, JSON ou structure d'echange specifique selon cahier des charges SIGE.

## 7. Mode degrade
La strategie PWA permet de conserver une experience mobile legere. Les modules critiques peuvent etre prepares pour une saisie temporaire avec synchronisation lorsque le reseau revient, notamment presences, brouillons et formulaires courts.

## 8. Tests et qualite
- Tests unitaires backend.
- Tests e2e API.
- Validation TypeScript.
- Controle des roles sur les actions sensibles.
- Tests responsive sur smartphone, tablette et desktop.

## 9. Roadmap technique
| Phase | Travaux |
|---|---|
| Pilote | Stabilisation demo, retours terrain, correction UX |
| Extension | Optimisation performance, reporting, exports avances |
| Echelle | Multi-tenant avance, supervision, automatisation de deploiement |
| Region | Localisation, adaptation reglementaire, partenariats |
