---
id: PLAN_SPRINTS_V2_MINISTERIEL
titre: Plan de sprints V2 stratégique et ministériel
version: 1.0
date: 2026-05-28
horizon: 8 semaines
owner: PO + Chef de projet
status: DRAFT
---

# Plan de sprints V2 — Stratégique & Ministériel

> Objectif : transformer le backlog V2 en séquence livrable de 8 semaines, alignée MENET-FP, SIGE/STATMEN, ARTCI et usages terrain mobile-first.

## Principes d'exécution

- **Priorité sécurité et conformité** : aucune donnée sensible nationale, élève, santé, photo ou audit ne doit être exposée sans RBAC, journalisation et justification métier.
- **Compatibilité SIGE prudente** : Doniso prépare des exports et API pilotes, sans revendiquer une compatibilité officielle avant validation DISI / DPS.
- **Mobile-first terrain** : les parcours enseignants, parents, élèves et étudiants partent du smartphone ; les vues DREN / Ministère restent responsives tablette et desktop.
- **Données vérifiables** : chaque indicateur national doit être traçable à son périmètre, sa période, son mode de calcul et son niveau d'agrégation.
- **Profils institutionnels par mission** : DRH, DAFP, DESPS, DPFC, DECO, DELC, DOB, DMOSS, DVS, DTSI et DREN disposent de profils fonctionnels séparés, avec droits limités à leurs missions.
- **Humain dans la boucle IA** : les alertes et guides IA orientent l'attention, ils ne déclenchent pas seuls une décision administrative, sociale ou pédagogique visible parent.
- **IA au service des apprentissages fondamentaux** : les premiers cas d'usage IA doivent aider lecture, écriture, numération, assiduité et continuité école-maison.

## Vue synthétique

| Sprint | Thème | Stories principales | Sortie attendue |
|--------|-------|---------------------|-----------------|
| V2-S1 | Architecture & Sécurité | US-GOV-01, US-GOV-02, US-GOV-03, US-SEC-02, US-SEC-03, base US-SIGE-02 | Profils MENANET, comptes démo, RBAC institutionnel, audit exportable, cadrage hébergement CI. |
| V2-S2 | Présences numériques | US-PR-01, US-PR-02, US-PR-03 | Appel QR + manuel robuste, alertes parents, exports absentéisme. |
| V2-S3 | Journal de vie enrichi | US-JV-01, US-JV-02, US-JV-03, US-SEC-01 | Publication média avec validation direction et consentement appliqué. |
| V2-S4 | Carnet numérique | US-CN-01, US-CN-02, US-CN-03 | Carnet élève exploitable parent/enseignant avec export PDF. |
| V2-S5 | Tableau de bord national | US-GOV-04, US-TB-01, US-TB-02, US-TB-03 | Portail institutionnel, vues école, DREN et directions centrales avec KPI clés et drill-down. |
| V2-S6 | Cartographie & infrastructures | US-CART-01, US-CART-02, US-CART-03 | Carte nationale/DREN, indicateurs infrastructures, alertes surcharge/bâtiment. |
| V2-S7 | IA & aide maison | US-IA-03, US-IA-04, US-IA-05 | Diagnostic pédagogique, guides validés par la direction, espace parent mobile-first. |
| V2-S8 | Documentation, impact & stabilisation | US-IA-06, US-SIGE-01 à US-SIGE-07 + guides | Mesure d'impact, API docs, guides écoles/DREN/Ministère, tests et recette pilote. |

## Sprint V2-S1 — Architecture & Sécurité

**Objectif** : poser le socle institutionnel avant d'ouvrir les flux nationaux.

Livrables :
- Namespace API v2 ou stratégie de versionning documentée.
- Référentiel profils MENANET : DRH, DAFP, DESPS, DPFC, DECO, DELC, DOB, DMOSS, DVS, DTSI, DREN.
- Comptes fonctionnels de démonstration : `drh@doniso.demo`, `dafp@doniso.demo`, `desps@doniso.demo`, `dpfc@doniso.demo`, `deco@doniso.demo`, `delc@doniso.demo`, `dob@doniso.demo`, `dmoss@doniso.demo`, `dvs@doniso.demo`, `dtsi@doniso.demo`, `dren.{region}@doniso.demo`.
- Rôles institutionnels opérationnels : DREN, DGPE, DPS, DISI, MINISTRE + profils directions centrales.
- Journal d'audit enrichi pour connexions, exports, lectures sensibles et modifications de données.
- Première matrice RBAC ministère / DREN / école.
- Décision d'architecture hébergement Côte d'Ivoire et exigences d'exploitation associées.

Critères de sortie :
- Tests cross-tenant incluant au moins deux DREN et une école hors périmètre.
- Tests cross-role : DRH ne voit pas santé scolaire, DAFP ne voit pas dossiers pédagogiques nominaux, DTSI audite sans accès métier inutile.
- Export audit DISI au format CSV/JSON documenté.
- Aucun endpoint v2 sensible sans authentification, rôle et audit.

## Sprint V2-S2 — Présences numériques

**Objectif** : renforcer la lutte contre l'absentéisme avec un parcours enseignant rapide et vérifiable.

Livrables :
- Génération QR élève signée et limitée dans le temps.
- Scan QR mobile enseignant avec fallback appel manuel.
- Alertes parents en cas d'absence ou retard selon règles école.
- Export statistiques d'absentéisme par classe, école et DREN.

Critères de sortie :
- Scan refusé si l'élève appartient à une autre école.
- Parcours d'appel utilisable au pouce sur smartphone.
- Déduplication des alertes parents validée.

## Sprint V2-S3 — Journal de vie enrichi

**Objectif** : publier des activités pédagogiques multimédia sans affaiblir la conformité photo enfant.

Livrables :
- Upload photos et vidéos courtes avec compression.
- Association activité → compétences.
- Workflow validation direction avant publication parent.
- Historique par classe et filtrage par période.

Critères de sortie :
- Consentement image appliqué côté backend avant diffusion.
- Toute publication, modification et validation est auditée.
- UX enseignant mobile-first validée sur écran étroit.

## Sprint V2-S4 — Carnet numérique

**Objectif** : unifier le suivi pédagogique dans un carnet exploitable par enseignants, parents et direction.

Livrables :
- Compétences par cycle et période.
- Observations enseignant structurées.
- Vue parent lisible sans jargon.
- Export PDF du carnet numérique.

Critères de sortie :
- Export PDF lisible mobile et imprimable.
- Accès parent strictement limité à ses enfants.
- Alignement référentiel CI documenté ou identifié comme dépendance.

## Sprint V2-S5 — Tableau de bord national

**Objectif** : fournir une lecture consolidée de la situation scolaire à l'école, la DREN, au Ministère et aux directions centrales selon leurs missions.

Livrables :
- Portail institutionnel commun avec accueil adapté au profil connecté.
- Widgets métier par direction : RH, finances/patrimoine, statistiques, pédagogie, examens, établissements, orientation/bourses, santé sociale, vie scolaire, SI.
- Vue école : effectifs, présences, alertes, complétude données.
- Vue DREN : agrégation par IEPP/école, filtres, export.
- Vue Ministère : KPI nationaux, tendances, alertes majeures.
- Drill-down national → DREN → IEPP → école → classe.

Critères de sortie :
- Chaque KPI expose période, source et périmètre.
- Les vues DREN sont cloisonnées par région/circonscription.
- Chaque direction centrale voit uniquement les widgets et exports autorisés par US-GOV-02.
- Chargement initial cible < 5 s sur données pilote.

## Sprint V2-S6 — Cartographie & infrastructures

**Objectif** : rendre visible la couverture territoriale, les surcharges et les besoins d'infrastructures.

Livrables :
- Géolocalisation école avec qualité de donnée indiquée.
- Carte DREN / Ministère avec filtres effectifs, cycles, infrastructures.
- Inventaire bâtiments, salles, état, besoins urgents, photos justificatives.
- Alertes classes surchargées et bâtiments dégradés.

Critères de sortie :
- Carte utilisable sur tablette et desktop, avec fallback liste sur mobile.
- Aucune donnée nominative élève affichée sur carte nationale.
- Photos justificatives soumises aux règles de stockage et audit.

## Sprint V2-S7 — IA & aide maison

**Objectif** : introduire un copilote parental utile, explicable et juridiquement cadré, qui transforme les acquis, évaluations et observations en guides maison validés par l'école.

Livrables :
- Diagnostic pédagogique personnalisé sur acquis, évaluations, appréciations et observations.
- Bibliothèque "Aide maison" avec guides par cycle, matière, compétence, langue et statut.
- Workflow de validation direction avant envoi parent.
- Espace parent mobile-first : guide court, activité du jour, pack vacances, feedback parent.
- Note de cadrage IA : biais, limites, validation humaine, libellés non stigmatisants.

Critères de sortie :
- Aucun guide visible parent sans validation école.
- Les recommandations affichent leurs motifs aux enseignants/directions.
- Les parents ne voient pas de score interne ni de libellé stigmatisant.
- Les guides reçus restent consultables en faible connectivité selon le périmètre offline disponible.
- Les modèles utilisent des données minimisées et auditées.

## Sprint V2-S8 — Documentation & Stabilisation

**Objectif** : rendre la V2 présentable, mesurable, testable et transférable à une équipe ministère/pilote.

Livrables :
- Tableau d'impact anonymisé "Aide maison" : consultation, activités réalisées, progression, équité d'accès.
- Export partenaire PDF/CSV sans données nominatives.
- Documentation API SIGE/OpenAPI et exemples JSON/CSV.
- Guides écoles, DREN et Ministère.
- Plan de recette ministère et jeux de données démo.
- Correction bugs P1/P2, optimisation performance, revue sécurité.

Critères de sortie :
- 100% cas critiques de recette passés.
- Aucun export impact contenant nom élève, nom parent, téléphone ou donnée individuelle.
- Guide d'exploitation et rollback disponibles.
- Liste claire des dépendances externes : schéma SIGE officiel, validation ARTCI, hébergement, points focaux DISI/DPS.

## Plan agile — Copilote parental Aide maison

| Cérémonie | Objectif | Participants | Sortie |
|-----------|----------|--------------|--------|
| Product discovery | Valider les difficultés prioritaires : lecture, numération, écriture, assiduité, vacances. | PO, direction pilote, enseignants, parents pilotes | Liste de guides prioritaires et seuils de recommandation. |
| Backlog refinement | Découper US-IA-03 à US-IA-06 en tâches backend, frontend, data, conformité, contenu. | PO, tech lead, devs, DPO, référent pédagogique | Stories prêtes selon DoR. |
| Sprint planning | Sélectionner un incrément démontrable par sprint. | Scrum team + PO | Sprint goal et plan de tests. |
| Daily | Lever les blocages contenu, IA, RBAC, mobile-first. | Scrum team | Actions quotidiennes. |
| Sprint review | Démontrer le parcours complet : diagnostic → validation → parent → feedback → impact. | École pilote, parents pilotes, partenaires invités | Retours terrain et décisions d'ajustement. |
| Rétrospective | Améliorer qualité des guides, adoption parentale et robustesse technique. | Scrum team | Actions d'amélioration sprint suivant. |

### Definition of Ready spécifique IA parentale

- Données sources identifiées : acquis, évaluations, appréciations, observations, absences.
- Seuils de recommandation validés par un référent pédagogique.
- Libellés parent relus pour éviter culpabilisation ou diagnostic abusif.
- Règle de validation humaine définie.
- Impact ARTCI/RGPD évalué avant développement.

### Definition of Done spécifique IA parentale

- Parcours testé sur smartphone 360px.
- Parent hors périmètre bloqué par test automatisé.
- Recommandation explicable et auditée.
- Guide validé par direction avant publication.
- Feedback parent enregistré sans exposer le détail sensible à des tiers.
- KPI d'adoption et progression alimentés en agrégé.

## Dépendances externes à obtenir

| Dépendance | Porteur cible | Impact si absente |
|------------|---------------|-------------------|
| Schéma SIGE / STATMEN officiel | DISI / DPS | Exports pilotes uniquement, pas de compatibilité officielle revendiquée. |
| Référentiel établissements national | MENET-FP / DREN | Cartographie et synchronisation limitées aux données internes Doniso. |
| Validation ARTCI / DPO | DPO + ARTCI | Blocage mise en production réelle avec données enfants. |
| Point focal métier | Cabinet / DGPE / DREN pilote | Risque de livrer des KPI non validés métier. |
| Point focal technique | DISI | Risque d'écart API, sécurité et exploitation. |

## Jalons de revue

| Jalon | Moment | Décision attendue |
|-------|--------|-------------------|
| Revue architecture | Fin V2-S1 | Go/no-go sur API v2, RBAC institutionnel et audit DISI. |
| Revue terrain | Fin V2-S3 | Validation parcours enseignant/parent mobile-first. |
| Revue pédagogique | Fin V2-S4 | Validation carnet numérique et référentiel. |
| Revue pilotage | Fin V2-S6 | Validation KPI, DREN, cartographie et niveau d'agrégation. |
| Revue conformité/IA | Fin V2-S7 | Go/no-go sur alertes IA en pilote. |
| Revue ministère | Fin V2-S8 | Décision pilote encadré et périmètre de déploiement. |

## Risques majeurs

| Risque | Niveau | Mitigation |
|--------|--------|------------|
| Absence de schéma SIGE officiel | 🔴 | Maintenir un format pilote clairement marqué non officiel et organiser un atelier DISI/DPS. |
| Exposition excessive de données enfants | 🔴 | Agrégation par défaut, RBAC strict, audit, minimisation, revue DPO. |
| Parcours enseignant trop lourd | 🟠 | Tester chaque sprint sur smartphone, limiter les formulaires, garder fallback manuel. |
| IA perçue comme décision automatique | 🟠 | Libellés explicables, confirmation humaine, journal de traitement. |
| Données infrastructures incomplètes | 🟠 | Qualité de donnée visible, collecte progressive, filtres par complétude. |

## Prochaines actions recommandées

1. Transformer V2-S1 en sprint planning avec tâches backend, frontend, sécurité et documentation.
2. Raffiner US-CART-01 à US-CART-03 avec les seuils métier DREN / Ministère.
3. Préparer un atelier DISI/DPS autour du document `ministere/interop-sige-statmen.md`.
4. Préparer une matrice de recette ministère pour V2-S5 à V2-S8.
