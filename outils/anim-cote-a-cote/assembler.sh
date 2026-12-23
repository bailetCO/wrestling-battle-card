#!/bin/bash
# WBC-ANIM (23/12/2026) : met côte à côte les films de filmer.mjs en un MP4 1920×1080 à 30 images/s : à gauche AVANT (déplacements
# actuels), à droite APRÈS (prototype), un bandeau de titre et, en bas, la tranche de la séquence avec ce qu'il faut regarder. Style
# Prime Time : bandeaux émail nuit, texte or.
# 1. La vitesse réelle : images 1080×1080, une toutes les 32 ms de jeu (filmer.mjs, réglage par défaut), jouées à 31,25 i/s.
# 2. Le ralenti ×0,5 (facultatif, grille de la réunion 0 : « à vitesse réelle, puis au ralenti ») : images filmées toutes les 16 ms de
#    jeu (PAS_MS=16, DEBUT_S=…), jouées elles aussi à 31,25 i/s, donc deux fois plus lentement.
# Usage : outils/anim-cote-a-cote/assembler.sh <avant> <après> <sortie.mp4> [<ralenti avant> <ralenti après>]
#         (FFMPEG=<chemin> pour un autre ffmpeg ; RALENTI_TEXTE=… pour la légende du ralenti)
set -euo pipefail
AVANT=$1; APRES=$2; SORTIE=$3; R_AVANT=${4:-}; R_APRES=${5:-}
FF=${FFMPEG:-/Users/coco/Outils/ffmpeg/ffmpeg}
POLICE="/System/Library/Fonts/Supplemental/Arial Bold.ttf"
T=$(mktemp -d)
ecrire() { printf '%s' "$2" > "$T/$1.txt"; }
ecrire gauche "AVANT · déplacements actuels"
ecrire droite "APRÈS · prototype WBC-ANIM (3 couches)"
ecrire rgauche "AVANT · RALENTI ×0,5"
ecrire rdroite "APRÈS · RALENTI ×0,5"
ecrire s1 "Garde · respiration, mains qui cherchent le contact, garde plus basse quand l’autre est près"
ecrire s2 "Marche et recul · penché à l’accélération, en arrière au freinage, pieds qui accrochent le tapis"
ecrire s3 "Déplacements circulaires · pivot : le bassin tourne vers où il va, le buste reste face à l’autre"
ecrire s4 "Feintes · l’autre sursaute (bassin plus bas, buste en arrière), puis se remet"
ecrire s5 "Double jambe · la prise elle-même ne change pas (la simple jambe à trois finitions : étape suivante)"
ecrire r1 "${RALENTI_TEXTE:-Ralenti · marche et recul : regarder les pieds (ils glissent à gauche, ils accrochent à droite), le départ et le freinage}"
ecrire pied "Même séquence de mesure, même combat au bit près (score final 10-2) · Wrestling Battle Card · Studio Cocoach"
txt() { echo "drawtext=fontfile='$POLICE':textfile='$T/$1.txt':fontcolor=$2:fontsize=$3:x=$4:y=$5${6:+:enable='$6'}"; }
# Le cadre commun : les deux moitiés, les bandeaux, les titres (gauche, droite), puis les légendes du bas données en paramètre.
cadre() {
  echo "[0:v]crop=960:1080:60:0[a];[1:v]crop=960:1080:60:0[b];[a][b]hstack=inputs=2,
drawbox=x=0:y=0:w=1920:h=100:color=0x0b1f45:t=fill,drawbox=x=0:y=98:w=1920:h=3:color=0xf6d27a:t=fill,
drawbox=x=958:y=0:w=4:h=1080:color=0xf6d27a:t=fill,
$(txt "$1" 0xf6d27a 40 '(960-text_w)/2' '66-ascent'),$(txt "$2" 0xf6d27a 40 '960+(960-text_w)/2' '66-ascent'),
drawbox=x=0:y=1000:w=1920:h=80:color=0x0b1f45:t=fill,drawbox=x=0:y=998:w=1920:h=3:color=0xf6d27a:t=fill,
$3,$(txt pied 0xf6d27a 20 '(1920-text_w)/2' 1052),
fps=30,scale=out_range=tv,format=yuv420p[v]" | tr -d '\n'
}
film() { # <avant> <après> <filtre> <sortie>
  "$FF" -hide_banner -loglevel error -y -framerate 31.25 -i "$1/images/%05d.jpg" -framerate 31.25 -i "$2/images/%05d.jpg" \
    -filter_complex "$3" -map '[v]' -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -color_range tv -r 30 -movflags +faststart -shortest "$4"
}
LEGENDES="$(txt s1 white 30 '(1920-text_w)/2' 1012 'lt(t,10)'),$(txt s2 white 30 '(1920-text_w)/2' 1012 'between(t,10,20)'),$(txt s3 white 30 '(1920-text_w)/2' 1012 'between(t,20,30)'),$(txt s4 white 30 '(1920-text_w)/2' 1012 'between(t,30,40)'),$(txt s5 white 30 '(1920-text_w)/2' 1012 'gte(t,40)')"
if [ -z "$R_AVANT" ]; then
  film "$AVANT" "$APRES" "$(cadre gauche droite "$LEGENDES")" "$SORTIE"
else
  film "$AVANT" "$APRES" "$(cadre gauche droite "$LEGENDES")" "$T/reel.mp4"
  film "$R_AVANT" "$R_APRES" "$(cadre rgauche rdroite "$(txt r1 white 28 '(1920-text_w)/2' 1014)")" "$T/ralenti.mp4"
  printf "file '%s'\nfile '%s'\n" "$T/reel.mp4" "$T/ralenti.mp4" > "$T/liste.txt"
  "$FF" -hide_banner -loglevel error -y -f concat -safe 0 -i "$T/liste.txt" -c copy -movflags +faststart "$SORTIE"
fi
rm -rf "$T"
echo "Film : $SORTIE"
