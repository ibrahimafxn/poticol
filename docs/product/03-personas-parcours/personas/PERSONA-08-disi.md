---
id: PERSONA-08
nom: Direction Informatique MENET (DISI)
role: DISI
priorité: Haute
date: 2026-05-27
---

# 💻 PERSONA-08 — DISI (Direction Informatique MENET)

## 🪪 Carte d'identité

- **Acteurs** : Directeur DISI, chefs de projets, architectes, équipe SIGE.
- **Outils** : SIGE (existant), ORACLE, plateformes propriétaires.
- **Mission** : assurer l'intégrité, la sécurité et l'interopérabilité du SI éducatif national.

## 🎯 Objectifs

- **Garantir** la qualité des données du SIGE.
- **Sécuriser** les échanges et l'accès aux données.
- **Assurer** l'interopérabilité entre les systèmes (SIGE, ENT régionaux, bailleurs).
- **Contrôler** la conformité technique des solutions tierces.

## 😣 Frustrations

- Solutions tierces souvent non-conformes au schéma SIGE.
- Doublons / incohérences difficiles à résoudre.
- Difficulté à imposer des standards (manque de gouvernance).
- Risques de sécurité (multi-sources, fournisseurs étrangers).

## 💡 Besoins prioritaires

| # | Besoin | Story |
|---|--------|-------|
| 1 | API conforme aux standards SIGE | US-SIGE-02 à US-SIGE-07 |
| 2 | Synchronisation maître/esclave | US-SIGE-03 |
| 3 | Audit logs accessibles pour conformité | EPIC-SEC |
| 4 | Documentation technique exhaustive | V2-81 |
| 5 | Garanties sécurité (chiffrement, RBAC) | US-SEC-03 |

## 📱 Contexte d'usage

- Bureau, accès admin, environnement contrôlé.
- Sessions longues d'audit.
- Documents techniques denses (OpenAPI, schémas, ADR).

## 🧠 Citations

> « Pas de mise en prod nationale tant que l'audit DISI n'a pas validé. »

> « Si vos données ne sont pas conformes au schéma SIGE, on ne pourra pas les intégrer. »

> « Sécurité = condition non-négociable. »

## 🔑 Critères de succès

- Conformité 100% schéma SIGE.
- Documentation OpenAPI publique.
- Pentest annuel validé.
- Audit log accessible en lecture seule pour la DISI.
