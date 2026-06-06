---
id: EPIC-MVOC
titre: Messagerie vocale inclusive parents
priorité: Haute
statut: En cours
owner: PO Doniso + Lead Front + Lead Backend
date_creation: 2026-06-06
date_cible: 2026-09-30
stories_count: 6
points_total: 34
---

# [EPIC-MVOC] Messagerie vocale inclusive parents

## Description

Permettre à l'école de communiquer avec les parents peu ou pas instruits au moyen de messages vocaux courts, simples à écouter sur smartphone. La messagerie vocale doit reprendre les usages familiers de WhatsApp tout en gardant le cadre scolaire Doniso : RBAC, audit, stockage maîtrisé, notifications et suivi de lecture.

## Personas impactés

- [PERSONA-01 Parent](../../03-personas-parcours/personas/PERSONA-01-parent.md)
- [PERSONA-02 Enseignant](../../03-personas-parcours/personas/PERSONA-02-enseignant.md)
- [PERSONA-03 Directeur](../../03-personas-parcours/personas/PERSONA-03-directeur.md)

## Objectifs métier

- Rendre les communications école-famille compréhensibles sans lecture longue.
- Réduire les parents non atteints lors des absences, réunions, devoirs, urgences et rappels.
- Donner aux enseignants et directions un canal vocal simple, traçable et compatible smartphone.
- Renforcer l'inclusion, argument clé pour les partenaires éducatifs et sociaux.

## Critères de succès (KPI)

| KPI | Cible | Mesure |
|-----|-------|--------|
| Message vocal créé | < 60 secondes | Analytics composer |
| Lecture parent | 1 action principale | Audit UX mobile |
| Taux d'écoute | ≥ 80% des vocaux ouverts | Statuts message |
| Durée moyenne | ≤ 90 secondes | Métadonnées audio |
| Échec upload | < 2% | Logs backend |
| Satisfaction parents pilotes | ≥ 4/5 | UAT terrain |

## Stories

| ID | Titre | Priorité | Points | Statut |
|----|-------|----------|--------|--------|
| [US-MVOC-01](../user-stories/US-MVOC-01-envoi-lecture-vocal.md) | Envoi et lecture d'un message vocal | Haute | 8 | En cours |
| [US-MVOC-02](../user-stories/US-MVOC-02-envoi-groupe-classe-ecole.md) | Envoi vocal par groupe | Haute | 5 | À démarrer |
| [US-MVOC-03](../user-stories/US-MVOC-03-ux-parent-audio-first.md) | UX parent audio-first | Haute | 5 | À démarrer |
| [US-MVOC-04](../user-stories/US-MVOC-04-reponse-vocale-parent.md) | Réponse vocale parent | Moyenne | 5 | À démarrer |
| [US-MVOC-05](../user-stories/US-MVOC-05-validation-audit-direction.md) | Validation et audit direction | Haute | 8 | À démarrer |
| [US-MVOC-06](../user-stories/US-MVOC-06-bas-debit-hors-ligne.md) | Bas débit et hors-ligne | Moyenne | 3 | À démarrer |

## Dépendances

- Module messages existant : boîte de réception, envoyés, statuts lus.
- Module notifications existant : notification in-app/push.
- Module upload MinIO existant : stockage et URLs signées.
- EPIC-ENS : communication WhatsApp-like.
- EPIC-MOB : mobile-first et réseau faible.
- EPIC-SEC : sécurité, rétention, audit.

## Risques

- Fichiers trop lourds sur Android bas/moyen de gamme.
- Formats audio variables selon navigateurs mobiles.
- Messages de masse non validés par la direction.
- Confidentialité des vocaux si le téléphone est partagé dans le foyer.

## Notes

MVP recommandé : enregistrer, envoyer, écouter, marquer comme écouté. Les transcriptions IA et traductions vocales doivent rester en phase ultérieure.
