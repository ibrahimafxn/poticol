# Interoperabilite SIGE / STATMEN - Doniso

Date de reference : 2026-05-20

Statut : document de travail a valider avec les equipes techniques MENA-CI, DTSI, DSPS et les responsables SIGE / STATMEN.

## 1. Positionnement

Doniso ne doit pas etre presente comme un systeme concurrent du SIGE. Doniso doit etre presente comme une couche de collecte, controle et preparation de donnees au niveau etablissement.

Flux cible :

```text
Etablissement -> Doniso -> controle qualite -> export STATMEN / payload SIGE -> validation institutionnelle
```

## 2. Regles de conception

- Le niveau national doit recevoir prioritairement des donnees agregees ou strictement necessaires.
- Les donnees nominatives doivent rester limitees au cadre ecole ou a un cadre legal explicite.
- Tout export doit etre journalise.
- Tout format d'export doit etre versionne.
- Les mappings doivent etre valides par les services ministeriels avant annonce publique.
- Les exports doivent etre reproductibles : meme periode, meme donnees, meme resultat.

## 3. Mappings Doniso vers STATMEN

| Domaine Doniso | Champs Doniso | Usage STATMEN cible | Sensibilite |
|----------------|---------------|---------------------|-------------|
| Ecole | nom, code, ville, DRENA, IEPP, statut, type gestion | fiche signaletique | faible a moderee |
| Locaux | salles, bureaux, sanitaires, equipements | inventaire locaux | faible |
| Classes | niveau, cycle, capacite, enseignant | structure pedagogique | moderee |
| Eleves | genre, age, nationalite, niveau, statut actif | effectifs agregees | moderee |
| Enseignants | role, diplome, affectation | personnel enseignant | moderee |
| Presences | statut, date, session | assiduite agregee | moderee |
| Evaluations | moyenne, matiere, cycle | resultats agregees | moderee |

## 4. Mappings Doniso vers SIGE

| Objet SIGE potentiel | Source Doniso | Niveau recommande | Commentaire |
|----------------------|---------------|-------------------|-------------|
| Etablissement | `School` | nominatif ecole | identifiant SIGE a ajouter si fourni |
| Circonscription | DRENA / IEPP | structure administrative | referentiel ministeriel a importer |
| Effectifs | `Eleve` + `Section` | agrege par genre, age, niveau | eviter nominatif national |
| Enseignants | `User` / profil enseignant | agrege ou nominatif selon cadre | a valider ministere |
| Classes | `Section` | structure ecole | utile pour carte scolaire |
| Locaux | fiche ecole | agrege ecole | utile planification |
| Presence | `Presence` | agrege par jour / periode | utile alertes assiduite |
| Resultats | `Evaluation` | agrege par classe / matiere | attention comparaisons publiques |

## 5. Controle qualite avant export

Controle bloquant :

- ecole sans DRENA ;
- ecole sans IEPP ;
- niveau de classe manquant ;
- eleve actif sans classe ;
- genre eleve manquant ;
- enseignant sans ecole ;
- doublon identifiant ecole ;
- annee scolaire manquante ;
- locaux non renseignes si export STATMEN exige.

Controle non bloquant :

- telephone manquant ;
- email manquant ;
- photo manquante ;
- information parent incomplete ;
- evaluation absente.

## 6. Versionnement des exports

Nom de format recommande :

- `STATMEN-MENA-CI-v1`
- `SIGE-MENA-CI-v1`

Chaque export doit contenir :

- version format ;
- date generation ;
- annee scolaire ;
- periode ;
- ecole ou zone ;
- role demandeur ;
- hash ou identifiant export ;
- mode : test / pilote / production.

## 7. Journalisation

Chaque export doit journaliser :

- utilisateur ;
- role ;
- date ;
- format ;
- perimetre ;
- nombre de lignes ;
- presence ou absence de donnees nominatives ;
- resultat : succes / erreur.

## 8. Donnees a ne pas envoyer au niveau national sans cadre explicite

- donnees de sante ;
- messages familles ;
- photos ;
- documents justificatifs ;
- notes nominatives individuelles ;
- contacts parents ;
- donnees de paiement individuelles ;
- logs applicatifs detailles.

## 9. Atelier technique recommande

Objectif : valider le format pilote.

Participants :

- DTSI / equipe SIGE ;
- DSPS / STATMEN ;
- point focal DRENA ou IEPP ;
- ADAMA SYSTEMS ;
- point focal donnees / protection des donnees.

Ordre du jour :

1. Presenter les objets Doniso.
2. Comparer avec les champs SIGE / STATMEN.
3. Identifier les champs manquants.
4. Decider donnees nominatives vs agregees.
5. Valider le format v1 pilote.
6. Definir les criteres de rejet export.
7. Definir la frequence de transmission.

## 10. Message ministeriel recommande

> Doniso ne revendique pas une compatibilite officielle SIGE sans validation. Nous proposons un atelier technique pour valider un format pilote, limiter les donnees au strict necessaire et journaliser toute remontee.

