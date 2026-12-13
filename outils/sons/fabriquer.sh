#!/usr/bin/env bash
# Sons du jeu (lot son de l'audit premium du 13/12/2026) : fabrique les fichiers légers de public/sons/ à partir des sons
# bruts générés sur Higgsfield (bruitages et bruits du monde : modèle Mirelo SFX ; musiques : ElevenLabs Music v2.5,
# instrumental). Les fichiers bruts ne sont pas dans le dépôt : ils se régénèrent avec les prompts de
# outils/sons/prompts.md (même nom de fichier que la colonne « brut »).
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

# ---------- Boucles sans couture : la fin de la boucle se fond dans son début ----------
# Après la boucle, une copie de son début (RECOUVREMENT, en secondes) : le jeu la fond dans le début au chargement
# (src/moteur/ambiance-sonore.ts, refermerBoucle), ce qui efface les petits défauts des bords d'un MP3. Doit valoir
# REGLES.son.boucle.recouvrementMs.
RECOUVREMENT=0.05
# Le morceau A (de debut à debut + longueur + fondu) devient : [fin de A fondue dans le début de A] + [milieu de A].
# Rejoué en boucle, chaque raccord tombe sur un son continu (aucun trou, aucun clic).
boucle() { # entree sortie debut longueur fondu courbe canaux debit gain_ou_vide
  local e=$1 s=$2 d=$3 lb=$4 c=$5 courbe=$6 ac=$7 debit=$8
  local fin; fin=$(calc "$d + $lb + $c")
  local fin_t; fin_t=$(calc "$lb + $c")
  ffmpeg -nostdin -v error -y -i "$e" -ac "$ac" -ar 44100 -filter_complex \
    "[0:a]atrim=start=$d:end=$fin,asetpts=PTS-STARTPTS,asplit=3[a1][a2][a3];[a1]atrim=0:$c,asetpts=PTS-STARTPTS[h];[a2]atrim=$c:$lb,asetpts=PTS-STARTPTS[m];[a3]atrim=$lb:$fin_t,asetpts=PTS-STARTPTS[t];[t]afade=t=out:d=$c:curve=$courbe[t2];[h]afade=t=in:d=$c:curve=$courbe[h2];[t2][h2]amix=inputs=2:normalize=0[x];[x][m]concat=n=2:v=0:a=1[b];[b]asplit=2[b1][b2];[b2]atrim=0:$RECOUVREMENT,asetpts=PTS-STARTPTS[r];[b1][r]concat=n=2:v=0:a=1[o]" \
    -map "[o]" -c:a pcm_f32le "$TMP/boucle.wav"
  if [ -n "${9:-}" ]; then # bruits du monde : même niveau moyen pour tous, crêtes limitées
    local moy; moy=$(moyenne "$TMP/boucle.wav")
    local g; g=$(calc "$9 - ($moy)")
    ffmpeg -nostdin -v error -y -i "$TMP/boucle.wav" -af "volume=${g}dB,alimiter=limit=0.79:level=disabled" -c:a libmp3lame -b:a "$debit" "$s"
  else
    ffmpeg -nostdin -v error -y -i "$TMP/boucle.wav" -af "alimiter=limit=0.79:level=disabled" -c:a libmp3lame -b:a "$debit" "$s"
  fi
}
# Bruits du monde (12A) : 30 s générées, boucle de 26,9 s, fondu de 3 s (puissance constante).
for a in plage nuit salle ville; do
  boucle "$BRUTS/amb-$a.mp3" "$SORTIE/fond-$a.mp3" 0.05 26.9 3 qsin 1 48k -22
done

# Musiques (12B) : points de boucle choisis sur le rythme (là où la fin ressemble le plus au début, en mesures entières),
# fondu de 2 s.
# Monde/Hall : 100 battements par minute, 22 mesures (52,80 s). Combat : 128 bpm, 16 mesures (30,00 s).
boucle "$BRUTS/mus-monde.mp3" "$SORTIE/musique-monde.mp3" 0.5341 52.8023 2 tri 2 80k
boucle "$BRUTS/mus-combat.mp3" "$SORTIE/musique-combat.mp3" 0.9056 30.0024 2 tri 2 80k
# Victoire : fanfare jouée une fois (5 s, fondu final).
ffmpeg -nostdin -v error -y -i "$BRUTS/mus-victoire.mp3" -ac 2 -ar 44100 -af "atrim=0:5.2,asetpts=PTS-STARTPTS,afade=t=out:st=4.2:d=1,alimiter=limit=0.79:level=disabled" -c:a libmp3lame -b:a 80k "$SORTIE/musique-victoire.mp3"

du -ch "$SORTIE"/*.mp3 | tail -1
