#!/usr/bin/env python3
"""Mixage du son d'un Reel Vox : voix (phrase par phrase), musique (morceaux recollés), bruitages.

    python3 mixage.py sons.json sortie.wav

sons.json :
{
  "duree": 108,
  "voix":    [["voix/l01.wav", 0.2], ["voix/l02.wav", 3.4]],          # fichier, instant de départ (s)
  "musique": {"fichier": "musique.mp3", "gain": -14,                    # gain en dB sous la voix
              "morceaux": [[0, 60, 0], [72.5, 115, 60]],                # [début, fin] dans la musique, instant dans la vidéo
              "fondu": 0.6, "volumes": [[80.0, 81.2, -40]]},           # (option) creux : de t1 à t2, gain en dB
  "bruits":  [["sfx/tampon.wav", 4.1, -6]],                            # fichier, instant, gain en dB
  "fonduFin": 1.5                                                      # (option) fondu de sortie final
}
La musique baisse toute seule quand la voix parle (compresseur relié à la voix), puis tout est
normalisé à -14 LUFS (niveau conseillé pour Instagram, TikTok et YouTube).
"""
import json
import subprocess
import sys

cfg = json.load(open(sys.argv[1]))
sortie = sys.argv[2]
D = cfg['duree']
entrees, filtres, voix, bruits = [], [], [], []


def entree(f):
    entrees.extend(['-i', f])
    return len(entrees) // 2 - 1


def place(i, t, gain_db=0.0):
    """Décale l'entrée i à l'instant t (s) et applique un gain."""
    ms = max(0, round(t * 1000))
    lab = f'p{len(filtres)}'
    filtres.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gain_db}dB,adelay={ms}|{ms}[{lab}]')
    return f'[{lab}]'


for f, t in cfg['voix']:
    voix.append(place(entree(f), t))
for f, t, g in cfg.get('bruits', []):
    bruits.append(place(entree(f), t, g))

# Voix : un seul canal, copié en deux (une pour le mix, une pour piloter la baisse de la musique)
filtres.append(f'{"".join(voix)}amix=inputs={len(voix)}:normalize=0,apad=whole_dur={D},asplit=2[voix][cle]')

# Musique : morceaux recollés avec un fondu, puis creux éventuels
m = cfg['musique']
im = entree(m['fichier'])
fondu = m.get('fondu', 0.6)
mo = []
for k, (a, b, t) in enumerate(m['morceaux']):
    lab = f'm{k}'
    fin = b - a
    fi = f',afade=t=in:d={fondu}' if k > 0 else ''
    fo = f',afade=t=out:st={fin - fondu}:d={fondu}' if k < len(m['morceaux']) - 1 else ''
    ms = round(t * 1000)
    filtres.append(f'[{im}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo{fi}{fo},adelay={ms}|{ms}[{lab}]')
    mo.append(f'[{lab}]')
vol = ''.join(f",volume=enable='between(t,{a},{b})':volume={g}dB" for a, b, g in m.get('volumes', []))
filtres.append(f'{"".join(mo)}amix=inputs={len(mo)}:normalize=0,volume={m.get("gain", -14)}dB{vol},apad=whole_dur={D}[mus]')
# La musique s'efface sous la voix (environ -8 dB quand le narrateur parle)
filtres.append('[mus][cle]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=450:makeup=1[musd]')

tout = ['[voix]', '[musd]'] + bruits
ff = cfg.get('fonduFin', 0)  # (option) fondu de sortie de tout le son, en secondes
fondu_fin = f',afade=t=out:st={D - ff}:d={ff}' if ff else ''
filtres.append(f'{"".join(tout)}amix=inputs={len(tout)}:normalize=0,atrim=0:{D}{fondu_fin},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]')

cmd = ['ffmpeg', '-loglevel', 'error', '-y', *entrees, '-filter_complex', ';'.join(filtres), '-map', '[out]', '-ac', '2', sortie]
subprocess.run(cmd, check=True)
print('mixage ok :', sortie)
