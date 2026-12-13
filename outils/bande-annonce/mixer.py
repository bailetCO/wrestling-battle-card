# Pose la musique et les bruitages du jeu sous l'image (monter.py d'abord). Usage : BANDE=… python3 mixer.py bande|reel
import os, sys, json, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sons')); B = os.environ.get('BANDE', '/tmp/wbc-bande')
quoi = sys.argv[1]
rep = json.load(open(f'{B}/{quoi}-reperes.json'))
if quoi == 'bande':
    musique, duree, sons = 'musique-combat', 30.0, [(6, 'marque', 0.0), (8, 'booster', 0.05), (9, 'legendaire', 0.0), (12, 'victoire', 0.1)]
else:
    musique, duree, sons = 'musique-monde', 15.0, [(2, 'marque', 0.6), (3, 'legendaire', 0.0), (6, 'victoire', 0.1)]
args = ['ffmpeg', '-v', 'error', '-y', '-i', f'{B}/{quoi}-image.mp4', '-i', f'{R}/{musique}.mp3']
filt = [f'[1:a]atrim=0:{duree},afade=t=in:d=0.3,afade=t=out:st={duree - 1.4}:d=1.4,volume=0.85[m]']
for k, (i, son, dec) in enumerate(sons):
    args += ['-i', f'{R}/{son}.mp3']; ms = int((rep[i] + dec) * 1000)
    filt.append(f'[{k + 2}:a]adelay={ms}|{ms},volume=0.9[s{k}]')
filt.append('[m]' + ''.join(f'[s{k}]' for k in range(len(sons))) + f'amix=inputs={len(sons) + 1}:normalize=0:duration=first,alimiter=limit=0.95[a]')
args += ['-filter_complex', ';'.join(filt), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-ar', '44100', '-movflags', '+faststart', '-t', str(duree), f'{B}/{quoi}-wbc.mp4']
subprocess.run(args, check=True)
print(quoi, 'ok')
