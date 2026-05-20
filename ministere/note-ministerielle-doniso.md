# Note ministerielle - Doniso

Date de reference : 2026-05-20

Destinataire cible : Ministere de l'Education Nationale et de l'Alphabetisation de Cote d'Ivoire

Objet : proposition d'un pilote institutionnel Doniso pour fiabiliser la donnee produite dans les etablissements scolaires et renforcer le pilotage local, territorial et national.

## 1. Message central

Doniso ne remplace pas le SIGE. Doniso est une brique terrain complementaire : elle aide les etablissements a produire une donnee plus complete, plus reguliere et plus exploitable, avant consolidation par les services administratifs.

Formulation recommandee :

> Doniso fiabilise la donnee produite dans les etablissements pour mieux alimenter le pilotage local, territorial et national.

## 2. Probleme public adresse

Les directions d'etablissement, enseignants, inspections et services centraux ont besoin d'informations fiables sur les effectifs, les presences, les enseignants, les locaux, les resultats, les situations de vulnerabilite et les remontes statistiques. Sur le terrain, ces informations sont souvent dispersees entre cahiers, fichiers bureautiques, messageries et outils locaux.

Cette fragmentation cree quatre consequences :

- delai dans la remontee des donnees ;
- risque d'erreur ou de doublon ;
- difficulte a detecter rapidement les alertes ;
- faible reutilisation des donnees pour le pilotage quotidien.

Doniso repond a ce probleme en structurant la donnee au niveau de l'etablissement, avec des controles de completude et des exports prepares pour les circuits institutionnels.

## 3. Ce que Doniso apporte au ministere

Doniso donne une lecture consolidee du terrain sans imposer une generalisation immediate :

- vue nationale, DRENA et IEPP sur les etablissements raccordes ;
- indicateurs effectifs, parite, presence, enseignants, cycles, locaux et resultats ;
- controle de completude des fiches ecole et dossiers eleves ;
- export STATMEN par etablissement ;
- connecteur SIGE provisoire a valider avec les equipes techniques du ministere ;
- journalisation des exports et acces sensibles ;
- segmentation des droits par role : ministere, DRENA, IEPP, direction, enseignant, parent.

La valeur n'est pas seulement applicative. La valeur principale est la qualite de la donnee de terrain.

## 4. Ce que Doniso apporte aux etablissements

Pour une direction :

- fiche ecole structuree ;
- gestion des eleves, classes, enseignants, locaux et inscriptions ;
- presences et suivi d'assiduite ;
- preparation des exports administratifs ;
- alertes sur donnees incompletes.

Pour un enseignant :

- liste classe ;
- presence matin/apres-midi ;
- evaluations et bulletins ;
- suivi journalier ;
- communication ecole-famille.

Pour les familles :

- messages et notifications ;
- informations sur presence, agenda, bulletin et vie quotidienne ;
- consentements et droits sur les donnees personnelles.

## 5. Maturite actuelle

Le projet dispose deja d'une base operationnelle :

- backend NestJS, MongoDB, RBAC, JWT, MFA, isolation multi-tenant ;
- frontend Angular avec espaces direction, enseignant, parent et supervision ;
- module pilotage national ;
- module pilotage territorial DRENA / IEPP ;
- module STATMEN ;
- connecteur SIGE ;
- seed de demonstration MENA-CI avec DRENA, IEPP, ecoles, eleves, enseignants et presences ;
- tests backend et frontend documentes dans `CHECKLIST_MINISTERE.md`.

## 6. Garanties attendues avant pilote

Avant un pilote officiel, Doniso doit etre presente comme une experimentation encadree :

- donnees de demonstration anonymes ;
- aucune donnee reelle sans convention ecrite ;
- registre des traitements ;
- base legale et responsabilites clarifiees ;
- procedure de suppression a la fin du pilote ;
- hebergement cible documente ;
- sauvegarde, restauration et reponse incident ;
- audit accessibilite a planifier.

## 7. Proposition de pilote

Pilote recommande :

- perimetre : 5 a 20 etablissements ;
- zone : une IEPP ou une DRENA pilote ;
- duree : 3 a 6 mois ;
- utilisateurs : directions, enseignants, supervision IEPP/DRENA, point focal ministeriel ;
- donnees : fiches ecoles, effectifs, classes, enseignants, locaux, presences, exports ;
- canaux familles : SMS prioritaire, application en complement ;
- gouvernance : comite de suivi mensuel ;
- reversibilite : export et suppression des donnees a la fin du pilote si demande.

## 8. Indicateurs de succes

Indicateurs a mesurer pendant le pilote :

- taux de completude des fiches etablissement ;
- taux de completude des dossiers eleves ;
- delai moyen de remontee des effectifs ;
- taux d'utilisation hebdomadaire par les directions ;
- taux d'utilisation par les enseignants ;
- nombre d'anomalies detectees ;
- nombre d'exports generes ;
- disponibilite technique ;
- temps de resolution support ;
- satisfaction directions et supervision.

## 9. Demande au ministere

La demande doit etre precise et raisonnable :

- accord de principe pour cadrer un pilote ;
- designation d'un point focal metier ;
- designation d'un point focal technique ;
- choix d'une zone pilote ;
- atelier de validation SIGE / STATMEN ;
- validation du cadre de protection des donnees ;
- autorisation d'une experimentation limitee, mesurable et reversible.

## 10. Sources institutionnelles utiles

- Strategie numerique pour l'education 2023-2027 : pilotage, indicateurs, donnees et gouvernance.
- Tableau de suivi de la strategie numerique : tableaux de bord, echanges de donnees, gouvernance territoriale.
- RGAA : accessibilite des services numeriques.
- Doctrine Cloud au centre / SecNumCloud : securite, souverainete et hebergement des donnees sensibles dans les services publics.

