# Plan pilote MENA-CI - Doniso

Date de reference : 2026-05-20

Objectif : cadrer une experimentation limitee, mesurable et reversible de Doniso avec le Ministere de l'Education Nationale et de l'Alphabetisation de Cote d'Ivoire.

## 1. Principe du pilote

Le pilote doit prouver une chose simple : Doniso ameliore la qualite, la disponibilite et l'exploitation de la donnee produite dans les etablissements scolaires.

Le pilote ne doit pas chercher a remplacer les systemes nationaux existants. Il doit demontrer une complementarite avec le SIGE, STATMEN et les circuits administratifs du ministere.

## 2. Perimetre recommande

Option de depart :

- 5 a 20 etablissements ;
- une IEPP ou une DRENA ;
- mix public / prive si le ministere le souhaite ;
- niveaux : prescolaire, primaire et un echantillon secondaire si disponible ;
- duree : 3 a 6 mois ;
- donnees familles limitees au strict necessaire ;
- donnees sante limitees a un jeu pilote anonymise, sauf convention specifique.

## 3. Gouvernance

Roles recommandes :

| Role | Responsabilite |
|------|----------------|
| Sponsor ministeriel | Valide le principe, arbitre les points institutionnels |
| Point focal metier | Suit les usages, les indicateurs et les retours terrain |
| Point focal technique | Valide interop, securite, export et hebergement |
| DRENA / IEPP pilote | Coordonne les etablissements |
| Direction ecole | Anime l'usage quotidien |
| ADAMA SYSTEMS | Support produit, corrections, reporting pilote |

Rythme :

- reunion de lancement ;
- point hebdomadaire court pendant les quatre premieres semaines ;
- comite mensuel de suivi ;
- rapport final avec decision : arret, prolongation, extension ou integration.

## 4. Phases

### Phase 0 - Cadrage, 2 semaines

Livrables :

- liste des etablissements ;
- convention pilote ;
- liste des utilisateurs ;
- responsabilites de traitement ;
- hebergement cible ;
- charte donnees ;
- plan de formation ;
- criteres de succes.

Decision de sortie : go / no-go pilote.

### Phase 1 - Installation et reprise de donnees, 2 semaines

Actions :

- creation des ecoles ;
- creation des comptes ;
- import eleves / enseignants ;
- verification des fiches ecole ;
- activation des roles supervision ;
- test export STATMEN ;
- test connecteur SIGE sur donnees non nominatives.

Decision de sortie : donnees suffisamment propres pour usage terrain.

### Phase 2 - Usage terrain, 8 a 12 semaines

Actions :

- saisie des presences ;
- mise a jour effectifs ;
- suivi des classes ;
- tableau de bord direction ;
- supervision IEPP / DRENA ;
- generation d'exports ;
- suivi des anomalies.

Decision de sortie : preuve d'usage et preuve de qualite.

### Phase 3 - Evaluation, 2 semaines

Livrables :

- rapport d'usage ;
- rapport qualite donnees ;
- rapport incidents ;
- bilan support ;
- recommandations produit ;
- decision d'extension.

## 5. Indicateurs

Indicateurs de qualite donnees :

- taux de fiches ecole completes ;
- taux de dossiers eleves complets ;
- taux de classes avec enseignant affecte ;
- taux de presences saisies dans les delais ;
- nombre d'anomalies detectees puis corrigees ;
- nombre d'exports generes sans erreur.

Indicateurs d'usage :

- directions actives par semaine ;
- enseignants actifs par semaine ;
- connexions supervision ;
- temps moyen de saisie des presences ;
- nombre de demandes support ;
- satisfaction direction / enseignant / supervision.

Indicateurs techniques :

- disponibilite ;
- temps de reponse ;
- incidents bloquants ;
- delai de resolution ;
- succes sauvegarde / restauration de test.

## 6. Donnees autorisees pendant pilote

Autorise par defaut :

- identifiants ecole ;
- classes ;
- effectifs ;
- enseignants ;
- presences ;
- locaux ;
- donnees statistiques agregees ;
- exports non nominatifs pour supervision.

A encadrer explicitement :

- donnees nominatives eleves ;
- contacts parents ;
- donnees de sante ;
- paiements ;
- photos ;
- messagerie famille.

Interdit sans accord ecrit :

- vrais documents medicaux ;
- donnees bancaires ;
- donnees personnelles non necessaires ;
- diffusion publique de captures contenant des noms d'enfants.

## 7. Reversibilite

A la fin du pilote, trois scenarios doivent etre possibles :

- prolongation : les donnees restent sous le cadre de la convention ;
- extension : migration vers un cadre plus large et validation technique ;
- arret : export des donnees utiles, suppression ou anonymisation des donnees personnelles.

La reversibilite doit etre testee avant le lancement officiel du pilote.

## 8. Budget a presenter

Eviter un prix commercial en premiere discussion. Presenter plutot les postes :

- parametrage initial ;
- formation ;
- hebergement ;
- support ;
- maintenance corrective ;
- adaptation SIGE / STATMEN ;
- audit securite / conformite ;
- evaluation du pilote.

## 9. Decision attendue

La bonne decision a obtenir n'est pas "deployer nationalement". La bonne decision est :

> Autoriser un pilote encadre, limite, mesurable et reversible sur une zone scolaire identifiee.

