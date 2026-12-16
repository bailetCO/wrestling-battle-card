#!/usr/bin/env python3
"""Inventaire des vidéos du club (lot 1 des combats 3D, 15/12/2026).

Les vidéos montrent des membres du club : elles ne vont JAMAIS dans le dépôt. Le dossier de sortie doit être
hors du dépôt (par exemple ~/Projects/wbc-lot1-travail/inventaire).

Usage :
    python3 outils/videos-club/inventaire.py <dossier des vidéos> <dossier de sortie> [images par planche]

Produit dans le dossier de sortie :
    inventaire.json   une ligne par vidéo, triée par date d'enregistrement (creation_time) :
                      numéro, fichier, date, durée, images/s, largeur, hauteur, rotation, sens (debout / couché)
    inventaire.csv    la même chose, à ouvrir dans un tableur
    planches/NN-<nom>.jpg    une planche de N images (8 par défaut) prises à intervalles réguliers
    vignettes/NN-<nom>.jpg   une image au milieu de la vidéo

ffmpeg et ffprobe sont cherchés dans le PATH, puis dans ~/Outils/ffmpeg.
"""
import csv
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

EXTENSIONS = {'.mov', '.mp4', '.m4v'}


def outil(nom: str) -> str:
    chemin = shutil.which(nom)
    if chemin:
        return chemin
    repli = Path.home() / 'Outils' / 'ffmpeg' / nom
    if repli.exists():
        return str(repli)
    sys.exit(f'{nom} introuvable (ni dans le PATH, ni dans ~/Outils/ffmpeg)')


FFPROBE, FFMPEG = outil('ffprobe'), outil('ffmpeg')


def sonder(video: Path) -> dict:
    sortie = subprocess.run(
        [FFPROBE, '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', str(video)],
        capture_output=True, text=True, check=True).stdout
    donnees = json.loads(sortie)
    image = next((s for s in donnees.get('streams', []) if s.get('codec_type') == 'video'), {})
    tags = {**donnees.get('format', {}).get('tags', {}), **image.get('tags', {})}
    rotation = 0
    for d in image.get('side_data_list', []) or []:
        if 'rotation' in d:
            rotation = int(round(float(d['rotation'])))
    if 'rotate' in tags:
        rotation = int(tags['rotate'])
    num, _, den = (image.get('avg_frame_rate') or '0/1').partition('/')
    ips = round(float(num) / float(den or 1), 2) if float(den or 1) else 0
    largeur, hauteur = int(image.get('width', 0)), int(image.get('height', 0))
    if abs(rotation) % 180 == 90:
        largeur, hauteur = hauteur, largeur
    date = tags.get('com.apple.quicktime.creationdate') or tags.get('creation_time') or ''
    return {
        'fichier': video.name,
        'date': date,
        'duree_s': round(float(donnees.get('format', {}).get('duration', 0)), 2),
        'images_par_s': ips,
        'largeur': largeur,
        'hauteur': hauteur,
        'rotation': rotation,
        'sens': 'debout' if hauteur > largeur else 'couché',
        'taille_mo': round(int(donnees.get('format', {}).get('size', 0)) / 1e6, 1),
    }


def planche(video: Path, duree: float, n: int, cible: Path) -> None:
    colonnes = 4 if n > 4 else n
    lignes = -(-n // colonnes)
    # n images réparties sur la durée (en évitant tout début et toute fin exacts)
    filtre = f'fps={n}/{max(duree, 0.1):.3f},scale=360:-2,tile={colonnes}x{lignes}:padding=4:color=black'
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(video), '-vf', filtre, '-frames:v', '1', '-q:v', '4',
                    str(cible)], check=True)


def vignette(video: Path, duree: float, cible: Path) -> None:
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-ss', f'{duree / 2:.2f}', '-i', str(video), '-frames:v', '1',
                    '-vf', 'scale=480:-2', '-q:v', '4', str(cible)], check=True)


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    source, sortie = Path(sys.argv[1]).expanduser(), Path(sys.argv[2]).expanduser()
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 8
    depot = Path(__file__).resolve().parents[2]
    if depot in sortie.resolve().parents or sortie.resolve() == depot:
        sys.exit('Le dossier de sortie doit être HORS du dépôt (les vidéos du club ne vont jamais sur GitHub).')
    videos = sorted(p for p in source.iterdir() if p.suffix.lower() in EXTENSIONS and not p.name.startswith('.'))
    if not videos:
        sys.exit(f'Aucune vidéo dans {source}')
    (sortie / 'planches').mkdir(parents=True, exist_ok=True)
    (sortie / 'vignettes').mkdir(parents=True, exist_ok=True)
    lignes = []
    for v in videos:
        try:
            lignes.append({**sonder(v), 'chemin': str(v)})
        except subprocess.CalledProcessError as e:
            lignes.append({'fichier': v.name, 'chemin': str(v), 'erreur': (e.stderr or '').strip()[:200]})
    lignes.sort(key=lambda l: (l.get('date') or '~', l['fichier']))
    for i, l in enumerate(lignes, 1):
        l['numero'] = i
        if 'erreur' in l:
            print(f'{i:02d} {l["fichier"]} : ERREUR {l["erreur"]}')
            continue
        base = f'{i:02d}-{Path(l["fichier"]).stem}.jpg'
        planche(Path(l['chemin']), l['duree_s'], n, sortie / 'planches' / base)
        vignette(Path(l['chemin']), l['duree_s'], sortie / 'vignettes' / base)
        l['planche'], l['vignette'] = f'planches/{base}', f'vignettes/{base}'
        print(f'{i:02d} {l["fichier"]:<20} {l["date"]:<26} {l["duree_s"]:>6} s {l["images_par_s"]:>6} i/s '
              f'{l["largeur"]}x{l["hauteur"]} {l["sens"]}')
    (sortie / 'inventaire.json').write_text(json.dumps(lignes, ensure_ascii=False, indent=1), encoding='utf-8')
    champs = ['numero', 'fichier', 'date', 'duree_s', 'images_par_s', 'largeur', 'hauteur', 'rotation', 'sens',
              'taille_mo', 'erreur']
    with open(sortie / 'inventaire.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=champs, extrasaction='ignore')
        w.writeheader()
        w.writerows(lignes)
    print(f'{len(lignes)} vidéos → {sortie}')


if __name__ == '__main__':
    main()
