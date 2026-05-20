# Dossier conformite ARTCI - Doniso

Date de reference : 2026-05-20

Statut : trame operationnelle a valider avec conseil juridique, DPO ou point focal donnees du ministere.

## 1. Objectif

Ce document prepare le cadrage de protection des donnees personnelles pour un pilote Doniso en Cote d'Ivoire.

Doniso manipule potentiellement des donnees d'enfants, de parents, d'enseignants, de presences, d'evaluations, de sante, de consentements et de logs. Ces donnees doivent etre minimisables, tracables, securisees et supprimables.

## 2. Acteurs a clarifier

| Acteur | Role possible | Point a valider |
|--------|---------------|-----------------|
| Ministere | Responsable de traitement ou co-responsable | Si pilote public ministeriel |
| DRENA / IEPP | Utilisateur institutionnel | Perimetre d'acces aux donnees |
| Etablissement | Responsable local ou contributeur | Selon convention pilote |
| ADAMA SYSTEMS | Sous-traitant technique | Obligations de securite, support, confidentialite |
| Parents / responsables | Personnes concernees ou representants legaux | Information et droits |
| Eleves | Personnes concernees | Protection renforcee car mineurs |

## 3. Principes applicables

Principes a respecter :

- minimisation : collecter uniquement les donnees necessaires au pilote ;
- finalite : ne pas reutiliser les donnees pour un autre usage sans cadre ;
- transparence : informer etablissements et familles ;
- securite : authentification, RBAC, chiffrement, logs ;
- conservation limitee : durees explicites par type de donnee ;
- droits : acces, rectification, opposition, suppression, portabilite si applicable ;
- reversibilite : export puis suppression ou anonymisation en fin de pilote.

## 4. Cartographie des traitements

| Traitement | Donnees | Finalite | Base a valider | Conservation pilote | Mesures |
|------------|---------|----------|----------------|---------------------|---------|
| Gestion ecole | nom, code, localisation, DRENA, IEPP, statut, locaux | fiche signaletique et pilotage | mission educative / convention | duree pilote + archivage contractuel | RBAC, audit |
| Gestion eleves | identite, classe, genre, date naissance, statut | suivi scolarite et effectifs | mission educative / consentement selon donnees | duree pilote | isolation ecole, export controle |
| Presences | date, session, statut, motif | assiduite et alertes | mission educative | duree pilote puis agrégation | RBAC, logs |
| Enseignants | identite pro, affectation, role | gestion pedagogique | mission educative / contrat | duree pilote | RBAC |
| Evaluations | notes, matiere, trimestre, bulletin | suivi pedagogique | mission educative | duree pilote | controle role |
| Sante / PAI | allergies, pathologies, traitements | securite enfant | cadre specifique obligatoire | minimisee, duree reduite | chiffrement AES-256-GCM, acces limite |
| Consentements image | accord/refus, date, responsable | gestion droit a l'image | consentement | jusqu'a retrait ou fin pilote | revocation, suppression photos |
| Messages | expediteur, destinataire, contenu | communication ecole-famille | mission educative / convention | duree pilote + purge | chiffrement, RBAC |
| Exports STATMEN/SIGE | agregats ou donnees structurees | remontee administrative | mission educative | journalisation 12 mois | audit export |
| Logs d'acces | utilisateur, action, ressource, date | audit et securite | obligation securite | 12 mois cible | TTL, acces admin limite |

## 5. Donnees sensibles

Donnees a traiter avec prudence maximale :

- donnees de sante ;
- photos et documents ;
- identite des enfants ;
- donnees de vulnerabilite ;
- informations sociales ;
- messages famille ;
- donnees de paiement, si activees.

Pour le rendez-vous ministeriel, utiliser exclusivement des donnees de demonstration ou anonymisees.

## 6. Mesures techniques deja presentes

Mesures indiquees par le projet :

- authentification JWT ;
- MFA disponible ;
- RBAC par roles ;
- isolation multi-tenant par ecole ;
- chiffrement AES-256-GCM des donnees medicales ;
- logs d'acces ;
- purge automatique ;
- CORS strict ;
- Helmet, CSP, HSTS ;
- health checks ;
- metriques Prometheus ;
- export RGPD ;
- blocklist de refresh tokens.

Points a verrouiller avant pilote officiel :

- MFA obligatoire pour roles sensibles ;
- test de restauration sauvegarde ;
- politique mot de passe finale ;
- rotation des secrets ;
- separation environnement demo / pilote ;
- suppression de tout secret dans captures et logs ;
- revue RGAA accessibilite ;
- hebergement cible et localisation des donnees.

## 7. Hebergement

Le dossier ministeriel doit repondre sans ambiguite :

- ou sont hebergees les donnees ;
- qui administre l'infrastructure ;
- ou sont stockees les sauvegardes ;
- comment les secrets sont proteges ;
- quel est le plan de reprise ;
- comment les donnees sont detruites en fin de pilote.

Options a presenter :

- hebergement souverain local ;
- cloud prive ivoirien ;
- infrastructure ministerielle ;
- cloud de confiance si disponible et valide ;
- mode hybride pour demonstration uniquement.

## 8. Procedure droits des personnes

Procedure minimale :

1. Reception demande par direction ou point focal.
2. Verification identite du demandeur.
3. Qualification : acces, rectification, suppression, opposition, portabilite.
4. Extraction ou correction via espace habilite.
5. Journalisation de l'action.
6. Reponse au demandeur dans le delai fixe par le cadre pilote.

## 9. Procedure incident

En cas d'incident donnees :

1. Isoler le service ou le compte concerne.
2. Preserver les logs.
3. Qualifier les donnees impactees.
4. Notifier le point focal ministeriel.
5. Corriger la cause.
6. Documenter l'incident.
7. Decider notification utilisateurs / autorite selon obligation applicable.

## 10. Pieces a produire avant signature pilote

- convention pilote ;
- registre des traitements ;
- clause sous-traitance ;
- politique de confidentialite ;
- note hebergement ;
- note securite ;
- procedure droits utilisateurs ;
- procedure incident ;
- procedure fin de pilote ;
- matrice d'acces par role ;
- plan de sauvegarde et restauration.

