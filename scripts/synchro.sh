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
exit 0
