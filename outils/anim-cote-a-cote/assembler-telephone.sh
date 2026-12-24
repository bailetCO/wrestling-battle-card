#!/bin/bash
# WBC-ANIM (23/12/2026) : un film avant / après pour le téléphone (1080×1920), AVANT en haut, APRÈS en bas, fait de plusieurs passages mis
# bout à bout (vitesse réelle, puis ralentis). Les images viennent de filmer.mjs (1080×1080). Style Prime Time, comme assembler.sh.
# Usage : AVANT="titre du haut" APRES="titre du bas" outils/anim-cote-a-cote/assembler-telephone.sh <sortie.mp4> <avant> <après> <images/s> <légende> [<avant> <après> <images/s> <légende> …]
#   images/s : 31.25 pour des images prises toutes les 32 ms (vitesse réelle) ; 15.625 avec PAS_MS=16 (ralenti ×0,25).
#   CADRE=l:h:x:y : la partie de l'image gardée (rapport 1080:796) ; FFMPEG=<chemin> pour un autre ffmpeg.
set -euo pipefail
SORTIE=$1; shift
FF=${FFMPEG:-/Users/coco/Outils/ffmpeg/ffmpeg}; POLICE="/System/Library/Fonts/Supplemental/Arial Bold.ttf"; CADRE=${CADRE:-760:560:190:270}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
printf '%s' "${AVANT:-AVANT}" > "$T/haut.txt"; printf '%s' "${APRES:-APRÈS}" > "$T/bas.txt"; printf '%s' "Wrestling Battle Card · Studio Cocoach" > "$T/pied.txt"
txt() { echo "drawtext=fontfile='$POLICE':textfile='$T/$1.txt':fontcolor=$2:fontsize=$3:x=(w-text_w)/2:y=$4"; }
n=0
while [ $# -ge 4 ]; do
  n=$((n + 1)); printf '%s' "$4" > "$T/l$n.txt"
  "$FF" -hide_banner -loglevel error -y -framerate "$3" -i "$1/images/%05d.jpg" -framerate "$3" -i "$2/images/%05d.jpg" -filter_complex "[0:v]crop=$CADRE,scale=1080:796:flags=lanczos,pad=1080:886:0:90:0x0b1f45[a];[1:v]crop=$CADRE,scale=1080:796:flags=lanczos,pad=1080:1034:0:90:0x0b1f45[b];[a][b]vstack=inputs=2,drawbox=x=0:y=87:w=1080:h=3:color=0xf6d27a:t=fill,drawbox=x=0:y=973:w=1080:h=3:color=0xf6d27a:t=fill,drawbox=x=0:y=1772:w=1080:h=3:color=0xf6d27a:t=fill,$(txt haut white 38 26),$(txt bas 0xf6d27a 38 912),$(txt "l$n" white 38 1800),$(txt pied 0xf6d27a 24 1866),fps=30,scale=out_range=tv,format=yuv420p[v]" \
    -map '[v]' -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -color_range tv -r 30 -shortest "$T/p$n.mp4"
  echo "file '$T/p$n.mp4'" >> "$T/liste.txt"; shift 4
done
"$FF" -hide_banner -loglevel error -y -f concat -safe 0 -i "$T/liste.txt" -c copy -movflags +faststart "$SORTIE"
echo "Film : $SORTIE"
