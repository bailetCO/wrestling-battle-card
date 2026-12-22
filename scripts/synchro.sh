#!/usr/bin/env bash
# Synchronisation entre sessions Claude Code qui travaillent en parallèle (30/11/2026).
# Lancé à chaque message de l'utilisateur (hook UserPromptSubmit, .claude/settings.json) : récupère
# l'état de GitHub (lecture seule, ne modifie aucune branche) et signale à Claude ce qui est nouveau
# sur main et sur les autres branches actives. C'est Claude qui fusionne ensuite, s'il le faut.
cd "$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
timeout 20 git fetch -q --all --prune 2>/dev/null || { echo "Synchro GitHub : récupération impossible (réseau), état local seulement."; }
ici=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
main=$(git log --oneline HEAD..origin/main 2>/dev/null | head -8)
if [ -n "$main" ]; then
  echo "Synchro GitHub : main a avancé ($(git rev-list --count HEAD..origin/main) commit(s) absents de $ici) → fusionner origin/main dans $ici avant de travailler :"
  echo "$main"
fi
# Autres branches modifiées depuis moins de 3 heures (travail d'une autre session).
limite=$(( $(date +%s) - ${SYNCHRO_HEURES:-3}*3600 ))
git for-each-ref --format='%(committerdate:unix) %(refname:short)' refs/remotes/origin | while read -r quand ref; do
  [ "$quand" -ge "$limite" ] || continue
  case "$ref" in origin/HEAD|origin/main|"origin/$ici") continue;; esac
  n=$(git rev-list --count "HEAD..$ref" 2>/dev/null)
  [ "${n:-0}" -gt 0 ] || continue
  echo "Synchro GitHub : la branche $ref (autre session) a $n commit(s) absents de $ici (ne pas la modifier) :"
  git log --oneline -3 "HEAD..$ref"
  git diff --name-only "HEAD...$ref" | head -15 | sed 's/^/    fichier touché : /'
done
# Alerte de taille (22/12/2026, décision n° 29 de Corentin, question 10) : silencieuse tant que tout est sous son
# plafond ; sinon une ligne par document « à lire en arrivant » trop lourd (le ranger : résumé + archive mot pour mot,
# méthode dans studio-commun, protocoles/rangement.md partie 1). Lecture seule.
alerte() { # fichier plafond_en_octets
  [ -f "$1" ] || return 0
  t=$(wc -c < "$1" | tr -d ' ')
  if [ "$t" -gt "$2" ]; then echo "Alerte de taille : $1 fait $t octets (plafond $2) : à ranger (résumé + archive mot pour mot)."; fi
  return 0
}
alerte CLAUDE.md 8000
alerte docs/studio/JOURNAL-DE-BORD.md 60000
alerte docs/monde-ouvert/decisions-suite.md 40000
sc="${STUDIO_COMMUN:-$HOME/Projects/studio-commun}"
if [ -d "$sc" ]; then
  alerte "$sc/A-LIRE-EN-ARRIVANT.md" 8000
  find "$sc" -name '*.md' -not -path '*/.git/*' -size +20000c | while read -r f; do alerte "$f" 20000; done
  pieces=$(cat "$sc"/agents/*.md "$sc"/competences/README.md "$sc"/competences/textes-perimes.md "$sc"/protocoles/direction.md \
    "$sc"/protocoles/ecran-aujourdhui.md "$sc"/protocoles/rangement*.md 2>/dev/null | wc -c | tr -d ' ')
  if [ "${pieces:-0}" -gt 110000 ]; then echo "Alerte de taille : les pièces du Studio font $pieces octets (plafond environ 110 000)."; fi
fi
exit 0
