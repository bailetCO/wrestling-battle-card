#!/bin/bash
# Essai de l'application sur un iPhone simulé (Mac de GitHub, voir .github/workflows/app-iphone.yml).
# Coupe les serveurs du jeu (aucune fausse visite chez les joueurs, et preuve que le jeu s'ouvre sans eux),
# installe l'application, l'ouvre, prend des captures. Échoue si l'application se ferme ou si l'écran reste vide.
set -euo pipefail
APP="$1"; SORTIE="$2"; ID=com.studiococoach.wrestlingbattlecard
mkdir -p "$SORTIE"

for h in firestore.googleapis.com identitytoolkit.googleapis.com securetoken.googleapis.com accounts.google.com \
  europe-west1-wrestling-battle-card.cloudfunctions.net wrestling-battle-card-default-rtdb.europe-west1.firebasedatabase.app \
  broker.emqx.io broker.hivemq.com bailetco.github.io firebaseinstallations.googleapis.com fcmregistrations.googleapis.com; do
  echo "0.0.0.0 $h"; echo ":: $h"
done | sudo tee -a /etc/hosts > /dev/null
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder || true
if curl -s -m 5 -o /dev/null https://firestore.googleapis.com; then echo "Le serveur répond encore : essai arrêté"; exit 1; fi
echo "Serveurs du jeu coupés"

TEL=$(xcrun simctl list devices available -j | python3 -c '
import json,sys,re
d=json.load(sys.stdin)["devices"]; l=[(tuple(map(int,re.findall(r"\d+",k.split("iOS-")[1]))),x["name"],x["udid"]) for k,v in d.items() if "iOS-" in k for x in v if x["name"].startswith("iPhone")]
v=max(a for a,_,_ in l); c=[x for x in l if x[0]==v]
c.sort(key=lambda x:(not re.fullmatch(r"iPhone \d+ Pro",x[1]),x[1])); print(c[0][2],c[0][1].replace(" ","_"),".".join(map(str,v)))')
set -- $TEL; UDID=$1; echo "iPhone simulé : $2, iOS $3" | tee "$SORTIE/telephone.txt"
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b > /dev/null
xcrun simctl install "$UDID" "$APP"
xcrun simctl launch --console-pty --terminate-running-process "$UDID" "$ID" > "$SORTIE/journal.txt" 2>&1 &
DEBUT=$(date +%s)
for t in 3 8 15 25 40; do
  while [ $(( $(date +%s) - DEBUT )) -lt $t ]; do sleep 0.5; done
  xcrun simctl io "$UDID" screenshot "$SORTIE/$(printf %02d $t)s.png" > /dev/null 2>&1
done
xcrun simctl spawn "$UDID" launchctl list | grep -q "$ID" || { echo "L'application s'est fermée"; tail -40 "$SORTIE/journal.txt"; exit 1; }
python3 - "$SORTIE/40s.png" <<'P'
import os,sys
t=os.path.getsize(sys.argv[1]); print("dernière capture :",t//1024,"Ko")
sys.exit("Écran vide ou presque" if t<150_000 else 0)
P
echo "Le jeu est ouvert, serveurs coupés."
