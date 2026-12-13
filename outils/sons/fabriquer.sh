#!/usr/bin/env bash
# Sons du jeu (lot son de l'audit premium du 13/12/2026) : fabrique les fichiers légers de public/sons/ à partir des sons
# bruts générés sur Higgsfield (bruitages : modèle Mirelo SFX). Les fichiers bruts ne sont pas dans le dépôt : ils se
# régénèrent avec les prompts de outils/sons/prompts.md (même nom de fichier que la colonne « brut »).
# Usage : bash outils/sons/fabriquer.sh <dossier des bruts> [dossier de sortie, par défaut public/sons]
# Il faut ffmpeg (avec libmp3lame).
set -euo pipefail
BRUTS=${1:?dossier des sons bruts}
SORTIE=${2:-public/sons}
mkdir -p "$SORTIE"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

crete() { ffmpeg -nostdin -hide_banner -nostats -i "$1" -af astats -f null - 2>&1 | awk '/Overall/ {o = 1} o && /Peak level dB/ {print $NF; exit}'; } # crête réelle (même au-dessus de 0 dB)
calc() { awk "BEGIN { printf \"%.5f\", $1 }"; }
moyenne() { ffmpeg -nostdin -hide_banner -nostats -i "$1" -af volumedetect -f null - 2>&1 | awk '/mean_volume/ {print $5}'; }

# ---------- Bruitages : un son court, mono, coupé, fondu à la fin, crête réglée ----------
# nom | brut | début (s) | fin (s) | fondu de fin (s) | crête voulue (dB)
EFFETS="
clic|clic2|0|0.12|0.06|-6
action|action3|0|0.55|0.2|-4
marque|marque|0|1.4|0.5|-2
encaisse|encaisse3|0|0.5|0.2|-2
bloque|bloque3|0|0.35|0.15|-4
rate|rate|0|0.8|0.3|-5
periode|periode|0|1.9|0.25|-3
alerte|alerte|0|1.0|0.1|-4
tombe|tombe|0|3.0|0.8|-1
victoire|victoire|0|3.0|1.0|-3
defaite|defaite|0.45|2.0|0.4|-3
niveau|niveau|0|1.6|0.5|-3
palier|palier|0|2.0|0.4|-3
booster|booster|0|0.45|0.15|-3
gain|gain|0|1.0|0.2|-4
pop|pop3|0|0.22|0.1|-6
commune|commune2|0|0.3|0.15|-4
epique|epique2|0|1.0|0.4|-3
legendaire|legendaire2|0|3.0|0.8|-2
champion|champion|0|3.0|0.8|-1
"
effet() { # nom brut debut fin fondu crete
  local n=$1 b=$2 d=$3 f=$4 fo=$5 c=$6
  local duree; duree=$(calc "$f - $d")
  local fd; fd=$(calc "$duree - $fo")
  ffmpeg -nostdin -v error -y -i "$BRUTS/$b.mp3" -ac 1 -ar 44100 -af "atrim=start=$d:end=$f,asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st=$fd:d=$fo" -c:a pcm_f32le "$TMP/$n.wav"
  local m; m=$(crete "$TMP/$n.wav")
  local g; g=$(calc "$c - ($m)")
  ffmpeg -nostdin -v error -y -i "$TMP/$n.wav" -af "volume=${g}dB" -c:a libmp3lame -b:a 64k "$SORTIE/$n.mp3"
}
while IFS='|' read -r n b d f fo c; do
  [ -z "$n" ] && continue
  effet "$n" "$b" "$d" "$f" "$fo" "$c"
done <<< "$EFFETS"

# Carte rare : le claquement de la carte commune, puis une petite cloche claire.
ffmpeg -nostdin -v error -y -i "$BRUTS/commune2.mp3" -i "$BRUTS/cloche3.mp3" -filter_complex \
  "[0]aformat=channel_layouts=mono,atrim=0:0.3,asetpts=PTS-STARTPTS,afade=t=out:st=0.15:d=0.15,volume=12dB[a];[1]aformat=channel_layouts=mono,atrim=0.1:1.6,asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=1.0:d=0.5,volume=22dB,adelay=60[b];[a][b]amix=inputs=2:normalize=0,atrim=0:1.56" \
  -ar 44100 -c:a pcm_f32le "$TMP/rare.wav"
m=$(crete "$TMP/rare.wav"); g=$(calc "-3 - ($m)")
ffmpeg -nostdin -v error -y -i "$TMP/rare.wav" -af "volume=${g}dB" -c:a libmp3lame -b:a 64k "$SORTIE/rare.mp3"

du -ch "$SORTIE"/*.mp3 | tail -1
