#!/usr/bin/env bash
# Mise à jour du soir (01/12/2026) : décide quelle version du jeu publier pour les joueurs (version
# normale) à chaque lancement de « Publier le jeu » (.github/workflows/pages.yml). La version de test
# (…/test/) est toujours la plus récente de main.
#
#   - fusion sur main : les joueurs gardent la version en ligne ; seule la version de test change ;
#   - 20 h à Paris (programmé) ou « Publier maintenant » : la dernière version validée dans le tableau
#     de bord (Firestore publication/etat) devient celle des joueurs. Rien de validé : rien ne change.
#   - passage à ce système : la version en ligne n'a pas encore de « canal » (ancien système) : la
#     fusion est publiée pour tous une dernière fois, à l'ancienne.
#
# Entrées (variables) : EVENEMENT (push, schedule, workflow_dispatch), PROGRAMME (heure cron du lancement
# programmé), PUBLIER (oui/non, lancement à la main). Sorties (GITHUB_OUTPUT) : publier, normal (commit
# de la version des joueurs), serveur (oui : mettre aussi le serveur en ligne à ce commit).
set -euo pipefail

SITE="${SITE:-https://bailetco.github.io/wrestling-battle-card}"
DOC="${DOC:-https://firestore.googleapis.com/v1/projects/wrestling-battle-card/databases/(default)/documents/publication/etat}"
SORTIE="${GITHUB_OUTPUT:-/dev/stdout}"
TETE=$(git rev-parse HEAD)
sortir() { { echo "publier=$1"; echo "normal=${2:-}"; echo "serveur=${3:-non}"; } >> "$SORTIE"; exit 0; }

# 1. Lancement programmé : seulement celui qui tombe à 20 h à Paris (été : 18 h UTC, hiver : 19 h UTC).
if [ "$EVENEMENT" = schedule ]; then
  if [ "$(TZ=Europe/Paris date +%z)" = "+0200" ]; then ATTENDU="0 18 * * *"; else ATTENDU="0 19 * * *"; fi
  if [ "${PROGRAMME:-}" != "$ATTENDU" ]; then echo "Ce lancement ne correspond pas à 20 h à Paris : rien à faire."; sortir non; fi
fi

# 2. Version actuellement en ligne pour les joueurs.
EN_LIGNE_JSON=$(curl -fsS "$SITE/version.json?t=$(date +%s)") || { echo "::error::Lecture de $SITE/version.json impossible : rien n'est publié."; exit 1; }
EN_LIGNE=$(jq -r '.build // ""' <<< "$EN_LIGNE_JSON")
CANAL_EN_LIGNE=$(jq -r '.canal // ""' <<< "$EN_LIGNE_JSON")
EN_LIGNE_SHA=$(git rev-parse --verify -q "${EN_LIGNE}^{commit}" 2>/dev/null || true)
echo "En ligne : $EN_LIGNE_JSON"

serveur_change() { # oui si les fichiers du serveur ont changé entre la version en ligne et $1
  [ -z "$EN_LIGNE_SHA" ] && { echo oui; return; }
  git diff --quiet "$EN_LIGNE_SHA" "$1" -- functions firebase firebase.json .firebaserc src/moteur src/page/partie.ts src/page/personnage.ts src/page/illustrations-studio.ts && echo non || echo oui
}

if [ -z "$CANAL_EN_LIGNE" ]; then
  echo "Ancien système en ligne : publication pour tous de $TETE (une dernière fois à l'ancienne)."
  sortir oui "$TETE" "$(serveur_change "$TETE")"
fi
[ -n "$EN_LIGNE_SHA" ] || { echo "::error::Version en ligne « $EN_LIGNE » introuvable dans l'historique : rien n'est publié."; exit 1; }

SOIR=non
[ "$EVENEMENT" = schedule ] && SOIR=oui
[ "$EVENEMENT" = workflow_dispatch ] && [ "${PUBLIER:-oui}" = oui ] && SOIR=oui

if [ "$SOIR" = non ]; then
  echo "Fusion : les joueurs gardent $EN_LIGNE ; la version de test passe à $TETE."
  sortir oui "$EN_LIGNE_SHA" non
fi

# 3. Publication du soir : la dernière version validée.
VALIDE=$(curl -fsS "$DOC" 2>/dev/null | jq -r '.fields.valide.stringValue // ""' || true)
VALIDE_SHA=""
if [[ "$VALIDE" =~ ^[0-9a-f]{7,40}$ ]]; then VALIDE_SHA=$(git rev-parse --verify -q "${VALIDE}^{commit}" 2>/dev/null || true); fi
if [ -n "$VALIDE_SHA" ] && ! git merge-base --is-ancestor "$VALIDE_SHA" "$TETE"; then
  echo "::warning::Version validée $VALIDE absente de main : ignorée."; VALIDE_SHA=""
fi
if [ -z "$VALIDE_SHA" ]; then echo "Rien de validé : les joueurs gardent $EN_LIGNE."; [ "$EVENEMENT" = schedule ] && sortir non; sortir oui "$EN_LIGNE_SHA" non; fi
if [ "$VALIDE_SHA" = "$EN_LIGNE_SHA" ]; then echo "La version validée est déjà en ligne : rien de nouveau."; [ "$EVENEMENT" = schedule ] && sortir non; sortir oui "$EN_LIGNE_SHA" non; fi
echo "Publication pour tous de la version validée $VALIDE_SHA (à la place de $EN_LIGNE)."
sortir oui "$VALIDE_SHA" "$(serveur_change "$VALIDE_SHA")"
