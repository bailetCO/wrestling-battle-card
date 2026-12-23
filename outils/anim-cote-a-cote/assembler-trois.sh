#!/bin/bash
# WBC-ANIM, étape 2 (23/12/2026) : les trois finitions de la simple jambe côte à côte, en un MP4 1920×1080 à 30 images/s, à vitesse
# réelle puis au ralenti ×0,5. Trois films de filmer.mjs du même combat, une image toutes les 16 ms de jeu, en 1080×1080 :
#   PAS_MS=16 DEBUT_S=49.5 SANS_FIN=1 … filmer.mjs "<adresse ?mesure&anim=couches&finition=0|1|2>" <dossier 0|1|2> 10.5
# Usage : outils/anim-cote-a-cote/assembler-trois.sh <dossier 0> <dossier 1> <dossier 2> <sortie.mp4>   (FFMPEG=<chemin> pour un autre ffmpeg)
set -euo pipefail
SORTIE=$4; D=("$1" "$2" "$3"); FF=${FFMPEG:-/Users/coco/Outils/ffmpeg/ffmpeg}; POLICE="/System/Library/Fonts/Supplemental/Arial Bold.ttf"
T=$(mktemp -d); ecrire() { printf '%s' "$2" > "$T/$1.txt"; }
ecrire t0 "FAUCHER"; ecrire t1 "TOURNER"; ecrire t2 "RENVERSER"
ecrire s0 "déjà dans le jeu"; ecrire s1 "nouvelle"; ecrire s2 "nouvelle"
ecrire l0 "Il lève la jambe, se colle à lui et balaie l’appui"
ecrire l1 "Il serre la cuisse, pèse de l’épaule et tourne : l’autre s’assoit"
ecrire l2 "Il repasse dessous, prend les deux jambes et tombe avec lui"
ecrire v1 "VITESSE RÉELLE"; ecrire v2 "RALENTI ×0,5"
txt() { echo "drawtext=fontfile='$POLICE':textfile='$T/$1.txt':fontcolor=$2:fontsize=$3:x=$4:y=$5"; }
partie() { # <première image> <nombre d'images> <une sur> <texte de vitesse> <sortie>
  local f="" i x
  for i in 0 1 2; do f+="[$i:v]select='not(mod(n\,$3))',setpts=N/31.25/TB,crop=650:894:200:110,scale=640:880[c$i];"; done
  f+="[c0][c1][c2]hstack=inputs=3,pad=1920:1080:0:100:color=0x0b1f45,drawbox=x=0:y=98:w=1920:h=3:color=0xf6d27a:t=fill,drawbox=x=0:y=979:w=1920:h=3:color=0xf6d27a:t=fill,drawbox=x=638:y=0:w=4:h=1080:color=0xf6d27a:t=fill,drawbox=x=1278:y=0:w=4:h=1080:color=0xf6d27a:t=fill"
  for i in 0 1 2; do x=$((i * 640)); f+=",$(txt t$i 0xf6d27a 42 "$x+(640-text_w)/2" 14),$(txt s$i white 22 "$x+(640-text_w)/2" 64),$(txt l$i white 19 "$x+(640-text_w)/2" 1000)"; done
  f+=",$(txt "$4" 0xf6d27a 24 '(1920-text_w)/2' 1042),fps=30,scale=out_range=tv,format=yuv420p[v]"
  "$FF" -hide_banner -loglevel error -y -start_number "$1" -framerate 62.5 -i "${D[0]}/images/%05d.jpg" -start_number "$1" -framerate 62.5 -i "${D[1]}/images/%05d.jpg" -start_number "$1" -framerate 62.5 -i "${D[2]}/images/%05d.jpg" \
    -filter_complex "$f" -map '[v]' -frames:v $(($2 / $3 * 30 * 4 / 125)) -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -color_range tv -r 30 -movflags +faststart "$5"
}
partie "${REEL_DE:-30}" "${REEL_N:-480}" 2 v1 "$T/reel.mp4"
partie "${LENT_DE:-90}" "${LENT_N:-340}" 1 v2 "$T/lent.mp4"
printf "file '%s'\nfile '%s'\n" "$T/reel.mp4" "$T/lent.mp4" > "$T/liste.txt"
"$FF" -hide_banner -loglevel error -y -f concat -safe 0 -i "$T/liste.txt" -c copy -movflags +faststart "$SORTIE"
rm -rf "$T"; echo "Film : $SORTIE"
