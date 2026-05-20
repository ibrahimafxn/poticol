#!/usr/bin/env bash
set -euo pipefail

# Use '|' as delimiter so label names can contain ':' safely
labels=(
"phase-1|1d76db|Phase 1 — Fondations UX & Navigation Parent"
"phase-2|1d76db|Phase 2 — Notifications intelligentes"
"phase-3|1d76db|Phase 3 — Journal de vie enrichi"
"phase-4|1d76db|Phase 4 — Rewind mensuel + PDF"
"phase-5|1d76db|Phase 5 — Confidentialité & Sécurité Parent"
"phase-6|1d76db|Phase 6 — Messagerie enrichie"
"phase-7|1d76db|Phase 7 — Modules Premium"
"phase-8|1d76db|Phase 8 — Innovation (Assistant IA)"
"prio:haute|b60205|Haute priorité"
"prio:moyenne|e99600|Priorité moyenne"
"prio:basse|0e8a16|Basse priorité"
)

for entry in "${labels[@]}"; do
  IFS='|' read -r name color desc <<< "$entry"
  # use --force to create or replace existing labels
  gh label create "$name" --color "$color" --description "$desc" --force || true
  echo "Synced label: $name"
done

exit 0
