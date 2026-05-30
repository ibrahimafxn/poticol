# Skills & Mémoire Projet Doniso

## Contexte
Projet : **Doniso**
Branche principale de développement : `claude/setup-docs-backlog-HonHT`

## Compétences techniques mobilisées
- Gestion de dépôt Git (branches, commits, push)
- Création et organisation de la documentation projet
- Rédaction de Backlog produit
- Structuration de projet logiciel
- Développement frontend mobile first, en priorité pour les comptes parents, enseignants, élèves et étudiants
- Maintenance d'une documentation dynamique (scripts de sync + workflow CI sur la doc produit)

## Consignes UX/UI permanentes
- Coder les interfaces en mobile first par défaut : concevoir d'abord l'expérience smartphone, puis enrichir tablette et desktop.
- Prioriser cette règle pour les parcours parents, enseignants, élèves et étudiants : navigation simple, boutons accessibles au pouce, contenus pliables, listes paginées ou groupées, formulaires courts et lisibles.
- Ne pas valider une page frontend seulement sur desktop ; vérifier que le rendu mobile reste utilisable avant de considérer la tâche terminée.

## Documentation produit dynamique

### Référentiel
- Structure PO/CdP complète dans `docs/product/` (14 sections, 160+ fichiers MD, méthodologie PMP + Scrum + cycle en V).
- Sommaire : `docs/product/README.md`. Punch-list à jour : `docs/product/FICHIERS_MANQUANTS.md`.
- 12 ADRs documentés (`docs/product/06-conception/adr/INDEX.md`).
- 8 personas + 5 user journeys + empathy maps consolidées (`docs/product/03-personas-parcours/`).
- 8 épics + 26 user stories + DoR/DoD (`docs/product/04-backlog/`).
- 3 BPMN workflows critiques (publication JV, bulletin, inscription).
- C4 (4 diagrammes) + UML (séquences + class diagram).

### Automatisation (`scripts/docs/`)

| Script | Rôle |
|--------|------|
| `sync-backlog.ts` | Régénère `04-backlog/INDEX.generated.md` depuis les frontmatters YAML |
| `openapi-to-md.ts` | Injecte la liste des endpoints (depuis controllers NestJS) dans `06-conception/INTEGRATIONS.md` |
| `check-docs-coherence.ts` | Vérifie liens MD internes + références ADR + frontmatter + drift modèle données |

Exécutables avec Node ≥ 22 sans dépendances (`--experimental-strip-types`). Détail : `scripts/docs/README.md`.

### Workflow CI
- `.github/workflows/docs-check.yml` déclenché sur push/PR touchant `docs/product/**`, controllers backend, ou les scripts.
- 4 jobs : cohérence (liens/ADRs/frontmatter), index backlog à jour, annexe endpoints à jour, stats compté.
- Bloque la PR si liens cassés, ADR fantôme, frontmatter manquant, INDEX/annexe désynchronisés.

### Consignes pour les agents
- Avant commit : `node --experimental-strip-types scripts/docs/check-docs-coherence.ts`.
- Modif backlog (`04-backlog/`) → lancer `sync-backlog.ts` et committer `INDEX.generated.md`.
- Modif d'un `*.controller.ts` → lancer `openapi-to-md.ts` et committer `INTEGRATIONS.md`.
- Toute nouvelle décision d'architecture → créer un ADR + mettre à jour `adr/INDEX.md`.
- Suppression d'une story / épic / persona → retirer aussi les références depuis tous les autres documents (sinon CI bloquante sur liens cassés).

## Notes de mémoire
- Dépôt initialisé, aucun commit au démarrage
- Fichiers créés : `skills.md`, `BACKLOG.md`
- Branche `dev` créée localement pour le développement parallèle
- Préférence produit ajoutée : mobile first obligatoire pour les espaces parents, enseignants, élèves et étudiants.

## Historique des actions
| Date       | Action                                      |
|------------|---------------------------------------------|
| 2026-03-20 | Initialisation du projet Doniso           |
| 2026-03-20 | Création de skills.md et BACKLOG.md         |
| 2026-03-20 | Création de la branche `dev`                |
| 2026-05-28 | Création de la structure documentaire PO/CdP `docs/product/` (14 sections) |
| 2026-05-29 | Livraison Vagues 1+2+3 : 12 ADRs, 3 BPMN, C4, UML, AIPD, business model, benchmark, tag plan, intégrations, mentions légales/CGU, empathy maps, roadmap 2027 |
| 2026-05-29 | Vague 4 : scripts d'automatisation `scripts/docs/` + workflow CI `.github/workflows/docs-check.yml` (sync backlog, openapi-to-md, check cohérence) |
| 2026-05-29 | Création du registre des demandes de changement `00-pilotage-projet/CHANGE_REQUESTS.md` |
