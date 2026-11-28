#!/usr/bin/env python3
"""Importe les illustrations d'une délégation exportée par WBC Studio dans le jeu.

Par défaut : SIMULATION. Le script lit tout, vérifie tout, et dit ce qu'il ferait,
sans rien écrire. Avec --ecrire, il écrit les images WebP et met à jour le registre.

Utilisation (depuis le dossier du projet) :
  python3 outils/importer_studio.py LIVRAISON --ids usa,usa-6            (simulation)
  python3 outils/importer_studio.py LIVRAISON --ids usa,usa-6 --ecrire   (écriture)
  ... --planche planche.png    (planche de contrôle : visages et cartes, à regarder avant d'écrire)

LIVRAISON : l'archive de livraison (ex. WBC_USA_INTEGRATION_V1.zip) ou son dossier décompressé.
Elle contient manifeste_<DELEGATION>.json, 01_Exports/*.zip, 02_Registres_*/*.csv.

Réglages faits à la main : direction-artistique/studio/reglages.json
  - « noms » : les noms du jeu qui diffèrent volontairement du studio (ex. usa-10) ;
  - « cadrages » : par lutteur, le visage dans la présentation (x, y = centre, en part de la
    largeur et de la hauteur ; taille = côté du carré, en part de la hauteur) et, si besoin,
    le cadrage des scènes sur la carte (« scene », position CSS).

Contrôles avant toute écriture : empreintes des archives (manifeste) et des images (métadonnées),
identifiant connu et unique, rareté de départ identique, aucune image sous la rareté de départ,
scénarios = registre de répartition, format 1536 × 1024, nom du jeu = nom du studio sauf écart
validé, même image en double, lutteur déjà importé (--remplacer pour le refaire).
Jamais : renommer, toucher aux chiffres ou aux PNG originaux, copier une fiche REF.
Les personnages actifs (cartes verticales, expressions) ont une phase à part.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import re
import sys
import tempfile
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

RACINE = Path(__file__).resolve().parent.parent
CONFIG = RACINE / 'src/moteur/config.ts'
REGISTRE = RACINE / 'direction-artistique/studio/registre-illustrations.json'
REGLAGES = RACINE / 'direction-artistique/studio/reglages.json'
GENERE = RACINE / 'src/page/illustrations-studio.ts'
PUBLIC = RACINE / 'public/lutteurs'

NIVEAUX = ['commune', 'rare', 'epique', 'legendaire', 'champion']
RARETE_STUDIO = {'Commune': 'commune', 'Rare': 'rare', 'Épique': 'epique', 'Légendaire': 'legendaire', 'Champion': 'champion'}

# Formats produits pour le jeu (les PNG originaux restent dans le Drive du studio).
FORMAT_COLLECTION = (1536, 1024)  # illustrations horizontales de collection (3:2)
GRAND = (1152, 768)      # la carte ouverte (zone d'image ~360 px de large × 3 sur téléphone)
MINI = (600, 400)        # présentation : mini-cartes de collection, face-à-face, fin de combat
VISAGE = (200, 200)      # visage et épaules, découpé dans la présentation : petites vignettes
QUALITE = {'grand': 85, 'mini': 82, 'visage': 90}
CADRAGE_SCENE = '50% 25%'  # la zone de la carte (16:11) ne coupe que ~2 % de la hauteur
VISAGE_DEFAUT = {'x': 0.5, 'y': 0.2, 'taille': 0.42}
SEUIL_QUALITE_DB = 32.0    # en dessous : compression peut-être visible, à revoir à l'œil


class Rapport:
    def __init__(self):
        self.erreurs: list[str] = []
        self.alertes: list[str] = []
        self.infos: list[str] = []

    def erreur(self, t): self.erreurs.append(t)
    def alerte(self, t): self.alertes.append(t)
    def info(self, t): self.infos.append(t)

    def afficher(self):
        for titre, liste in (('INFO', self.infos), ('ALERTE', self.alertes), ('ERREUR', self.erreurs)):
            for t in liste:
                print(f'[{titre}] {t}')


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def lire_json(chemin: Path, defaut):
    return json.loads(chemin.read_text(encoding='utf-8')) if chemin.exists() else defaut


def lire_csv(chemin: Path) -> list[dict]:
    with open(chemin, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def lutteurs_du_jeu() -> dict[str, dict]:
    """Identifiant -> nom, nation et rareté, lus dans config.ts (lignes des 120 lutteurs)."""
    texte = CONFIG.read_text(encoding='utf-8')
    debut = texte.index('const LIGNES: Ligne[] = [')
    fin = texte.index('];', debut)
    res: dict[str, dict] = {}
    motif = re.compile(r"^\s*\['([^']+)',\s*'((?:[^'\\]|\\.)*)',\s*'[^']*',\s*'([^']+)',.*?'(commune|rare|epique|legendaire)'", re.M)
    for m in motif.finditer(texte[debut:fin]):
        ident = m.group(1)
        if ident in res:
            raise SystemExit(f'Identifiant en double dans config.ts : {ident}')
        res[ident] = {'nom': m.group(2).replace("\\'", "'"), 'nation': m.group(3), 'rarete': m.group(4)}
    return res


def ouvrir_livraison(chemin: Path, tmp: Path) -> Path:
    if chemin.is_dir():
        return chemin
    with zipfile.ZipFile(chemin) as z:
        z.extractall(tmp / 'livraison')
    return tmp / 'livraison'


def qualite_db(source: Image.Image, webp: bytes) -> float:
    """Écart entre l'image réduite (sans compression) et sa version WebP, en dB (PSNR).
    Au-dessus de ~35 dB, la différence ne se voit pas."""
    b = Image.open(io.BytesIO(webp)).convert('RGB')
    diff = ImageChops.difference(source.convert('RGB'), b)
    mse = sum(v * v for v in ImageStat.Stat(diff).rms) / 3
    return 99.0 if mse == 0 else 10 * math.log10(255 * 255 / mse)


def encoder(im: Image.Image, taille: tuple[int, int], qualite: int) -> tuple[bytes, float]:
    if im.size[0] * taille[1] != im.size[1] * taille[0]:
        raise ValueError(f'proportions {im.size} différentes de {taille} : refus de déformer')
    petit = im.convert('RGB').resize(taille, Image.LANCZOS)
    tampon = io.BytesIO()
    petit.save(tampon, 'WEBP', quality=qualite, method=6)
    return tampon.getvalue(), qualite_db(petit, tampon.getvalue())


def carre_visage(im: Image.Image, v: dict) -> Image.Image:
    """Carré autour du visage (simple découpe, sans déformation), gardé dans l'image."""
    w, h = im.size
    s = round(v['taille'] * h)
    g = min(max(round(v['x'] * w - s / 2), 0), w - s)
    t = min(max(round(v['y'] * h - s / 2), 0), h - s)
    return im.crop((g, t, g + s, t + s))


def cadrage_mini(v: dict) -> str:
    """Position de la présentation dans les cadres carrés (object-position), d'après le centre du visage."""
    return f"{round(min(max(3 * v['x'] - 1, 0), 1) * 100)}% 0%"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('livraison', type=Path)
    ap.add_argument('--ids', help='identifiants à importer, séparés par des virgules (défaut : tous les lutteurs de collection)')
    ap.add_argument('--ecrire', action='store_true', help='écrire vraiment (sinon : simulation)')
    ap.add_argument('--remplacer', action='store_true', help="autoriser le remplacement d'un lutteur déjà importé")
    ap.add_argument('--planche', type=Path, help='écrire une planche de contrôle (visages et cartes) dans ce fichier PNG')
    args = ap.parse_args()

    rapport = Rapport()
    jeu = lutteurs_du_jeu()
    registre = lire_json(REGISTRE, {'version': 1, 'lutteurs': {}})
    reglages = lire_json(REGLAGES, {'noms': {}, 'cadrages': {}})
    # Empreintes déjà dans le jeu : une même image ne doit pas servir à deux lutteurs ou niveaux.
    deja = {s['sha256']: (i, n) for i, e in registre['lutteurs'].items() for n, s in e['sources'].items()}

    with tempfile.TemporaryDirectory() as t:
        racine = ouvrir_livraison(args.livraison, Path(t))
        manifestes = list(racine.glob('manifeste_*.json'))
        if len(manifestes) != 1:
            print('ERREUR : il faut exactement un fichier manifeste_*.json dans la livraison.')
            return 2
        manifeste = json.loads(manifestes[0].read_text(encoding='utf-8'))
        delegation = manifeste['delegation']
        rapport.info(f'Livraison {delegation}, studio {manifeste.get("studio")}, version {manifeste.get("version_livraison")}, {len(manifeste["archives"])} archives.')

        dossier_reg = next(racine.glob('02_Registres_*'))
        repart = {r['id']: r for r in lire_csv(next(dossier_reg.glob('*repartition*.csv')))}
        profils = {r['id']: r for r in lire_csv(next(dossier_reg.glob('*profils*.csv')))}
        ids_manifeste = manifeste['ids']
        if len(set(ids_manifeste)) != len(ids_manifeste):
            rapport.erreur(f'Identifiants en double dans le manifeste : {ids_manifeste}')

        demandes = [x.strip() for x in args.ids.split(',')] if args.ids else None
        for d in demandes or []:
            if d not in ids_manifeste:
                rapport.erreur(f'« {d} » n\'est pas dans cette livraison.')

        plan = []  # (id, écritures, entrée de registre, images pour la planche)
        vues: dict[str, tuple[str, str]] = {}  # empreintes vues dans cette livraison
        for arch in manifeste['archives']:
            chemin_zip = racine / '01_Exports' / arch['fichier']
            if not chemin_zip.exists():
                rapport.erreur(f'Archive manquante : {arch["fichier"]}')
                continue
            if sha256(chemin_zip.read_bytes()) != arch['sha256']:
                rapport.erreur(f'Empreinte différente du manifeste : {arch["fichier"]} (archive abîmée ou modifiée)')
                continue
            z = zipfile.ZipFile(chemin_zip)
            noms = set(z.namelist())
            if set(arch['contenu']) != noms:
                rapport.erreur(f'{arch["fichier"]} : contenu différent du manifeste ({sorted(set(arch["contenu"]) ^ noms)})')
            meta = json.loads(z.read('metadata.json'))
            ident = meta['id']
            if ident not in ids_manifeste:
                rapport.erreur(f'{arch["fichier"]} : identifiant {ident} absent de la liste du manifeste.')
            if demandes and ident not in demandes:
                continue
            profil = profils.get(ident, {}).get('profil')
            if profil != 'collection':
                rapport.alerte(f'{ident} ({meta["nom"]}) : profil « {profil} », traité dans une phase à part, laissé de côté.')
                continue
            if ident not in jeu:
                rapport.erreur(f'{ident} : identifiant inconnu dans le jeu (aucune création automatique de lutteur).')
                continue
            ancienne = registre['lutteurs'].get(ident)
            if ancienne and not args.remplacer:
                rapport.erreur(f'{ident} : déjà importé le {ancienne["date_import"]} (ajouter --remplacer pour le refaire).')
                continue
            g = jeu[ident]
            rarete = RARETE_STUDIO.get(meta['rarete_de_depart'])
            if rarete != g['rarete']:
                rapport.erreur(f'{ident} : rareté de départ {meta["rarete_de_depart"]} au studio, {g["rarete"]} dans le jeu.')
                continue

            ecart_nom = reglages['noms'].get(ident)
            if ecart_nom:
                if ecart_nom.get('studio') != meta['nom'] or ecart_nom.get('jeu') != g['nom']:
                    rapport.erreur(f'{ident} : écart de nom validé ({ecart_nom.get("studio")} → {ecart_nom.get("jeu")}) mais studio « {meta["nom"]} », jeu « {g["nom"]} ».')
                else:
                    rapport.info(f'{ident} : nom du studio « {meta["nom"]} », nom du jeu « {g["nom"]} » (écart validé : {ecart_nom.get("raison", "")}).')
            elif meta['nom'] != g['nom']:
                rapport.alerte(f'{ident} : nom « {g["nom"]} » dans le jeu, « {meta["nom"]} » au studio (le script ne renomme pas).')

            attendus = NIVEAUX[NIVEAUX.index(rarete):]
            scen_meta = meta.get('scenarios', {})
            r = repart.get(ident, {})
            for n in NIVEAUX:
                code_reg = r.get(f'design_{n}', '') or None
                code_meta = scen_meta.get(n)
                if n in attendus and not code_meta:
                    rapport.erreur(f'{ident} : pas de scénario {n} dans les métadonnées.')
                if n not in attendus and (code_meta or f'{n}.png' in noms):
                    rapport.erreur(f'{ident} : illustration {n} présente alors que la carte commence {rarete} (interdit).')
                if code_meta != code_reg:
                    rapport.erreur(f'{ident} : scénario {n} = {code_meta} (métadonnées) mais {code_reg} (registre de répartition).')

            illus_meta = meta.get('illustrations') or {}
            if not illus_meta:
                rapport.alerte(f'{ident} : métadonnées sans liste d\'illustrations (empreintes) : contrôle par le manifeste seulement.')
            shas_meta = {v['fichier']: v.get('sha256') for v in illus_meta.values()}

            cad = reglages['cadrages'].get(ident, {})
            v = {**VISAGE_DEFAUT, **cad.get('visage', {})}
            if 'visage' not in cad:
                rapport.alerte(f'{ident} : pas de cadrage visage réglé, cadrage par défaut (vérifier la planche).')
            ecritures, sources, planche = [], {}, {}
            for cible in attendus + ['presentation']:
                nom_png = f'{cible}.png'
                if nom_png not in noms:
                    rapport.erreur(f'{ident} : fichier manquant {nom_png}.')
                    continue
                data = z.read(nom_png)
                empreinte = sha256(data)
                if shas_meta.get(nom_png) and shas_meta[nom_png] != empreinte:
                    rapport.erreur(f'{ident} : {nom_png} ne correspond pas à son empreinte dans les métadonnées.')
                    continue
                autre = vues.get(empreinte) or deja.get(empreinte)
                if autre and autre != (ident, cible):
                    rapport.erreur(f'{ident} : {nom_png} est la même image que {autre[0]} / {autre[1]} (doublon).')
                vues[empreinte] = (ident, cible)
                im = Image.open(io.BytesIO(data))
                im.load()
                if im.size != FORMAT_COLLECTION:
                    rapport.erreur(f'{ident} : {nom_png} mesure {im.size}, attendu {FORMAT_COLLECTION} (collection, horizontal).')
                    continue
                sources[cible] = {'fichier': nom_png, 'sha256': empreinte, 'scenario': scen_meta.get(cible, 'PRE')}
                planche[cible] = im
                if cible == 'presentation':
                    sorties = [('presentation-mini', im, MINI, QUALITE['mini']),
                               ('visage', carre_visage(im, v), VISAGE, QUALITE['visage'])]
                else:
                    sorties = [(cible, im, GRAND, QUALITE['grand'])]
                for nom, img, taille, q in sorties:
                    webp, db = encoder(img, taille, q)
                    if db < SEUIL_QUALITE_DB:
                        rapport.alerte(f'{ident} : {nom} qualité {db:.1f} dB (sous {SEUIL_QUALITE_DB} dB), à vérifier à l\'œil.')
                    ecritures.append((PUBLIC / g['nation'] / ident / f'{nom}.webp', webp, taille, db))
                    if nom == 'visage':
                        planche['visage'] = Image.open(io.BytesIO(webp)).convert('RGB')
            if 'reference.png' in noms:
                rapport.info(f'{ident} : fiche REF reconnue, jamais copiée dans le jeu.')

            entree = {
                'nom_studio': meta['nom'], 'nom_jeu': g['nom'], 'delegation': delegation, 'rarete_de_depart': rarete,
                'version_studio': meta.get('version'), 'archive': arch['fichier'], 'archive_sha256': arch['sha256'],
                'sources': sources, 'niveaux': attendus,
                'cadrage': cad.get('scene', CADRAGE_SCENE), 'cadrage_vignette': cadrage_mini(v), 'visage': v,
                'fichiers_jeu': {dest.name: len(webp) for dest, webp, _, _ in ecritures},
                'date_import': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
            }
            if ecart_nom:
                entree['ecart_nom'] = ecart_nom
            plan.append((ident, ecritures, entree, planche))

        total = 0
        for ident, ecritures, _, _ in plan:
            poids = sum(len(w) for _, w, _, _ in ecritures)
            total += poids
            rapport.info(f'{ident} ({jeu[ident]["nom"]}) : {len(ecritures)} images WebP, {poids / 1024:.0f} Ko.')
            for dest, webp, taille, db in ecritures:
                rapport.info(f'   {dest.relative_to(RACINE)}  {taille[0]}×{taille[1]}  {len(webp) / 1024:.0f} Ko  qualité {db:.1f} dB')
        if plan:
            rapport.info(f'TOTAL : {sum(len(e) for _, e, _, _ in plan)} images WebP, {total / 1024:.0f} Ko ({total / 1048576:.2f} Mo).')

        rapport.afficher()
        if args.planche and plan:
            faire_planche(plan, jeu, args.planche)
            print(f'Planche de contrôle : {args.planche}')
        if rapport.erreurs:
            print(f'\n{len(rapport.erreurs)} erreur(s) : rien n\'a été écrit.')
            return 1
        if not args.ecrire:
            print(f'\nSIMULATION : {len(plan)} lutteur(s) prêt(s). Relancer avec --ecrire pour écrire.')
            return 0

        for ident, ecritures, entree, _ in plan:
            dossier = PUBLIC / jeu[ident]['nation'] / ident
            if dossier.exists():  # remplacement : retirer les images qui ne servent plus
                for f in dossier.glob('*.webp'):
                    if f.name not in entree['fichiers_jeu']:
                        f.unlink()
            for dest, webp, _, _ in ecritures:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(webp)
            registre['lutteurs'][ident] = entree
        REGISTRE.parent.mkdir(parents=True, exist_ok=True)
        REGISTRE.write_text(json.dumps(registre, ensure_ascii=False, indent=2, sort_keys=True) + '\n', encoding='utf-8')
        generer_ts(registre, jeu)
        print(f'\nÉCRIT : {len(plan)} lutteur(s). Registre et {GENERE.relative_to(RACINE)} mis à jour.')
        return 0


def faire_planche(plan, jeu, chemin: Path):
    """Une ligne par lutteur : le visage dans un rond, puis la présentation et chaque niveau
    dans le cadre réel de la carte (16:11, même cadrage que le jeu)."""
    L, H = 330, 227
    img = Image.new('RGB', (180 + L * 6, len(plan) * (H + 30) + 10), (12, 28, 69))
    d = ImageDraw.Draw(img)
    for i, (ident, _, entree, pl) in enumerate(plan):
        y = 10 + i * (H + 30)
        d.text((8, y + H + 6), f'{ident} : {jeu[ident]["nom"]}', fill='white')
        if 'visage' in pl:
            v = pl['visage'].resize((156, 156), Image.LANCZOS)
            m = Image.new('L', (156, 156), 0)
            ImageDraw.Draw(m).ellipse((0, 0, 155, 155), fill=255)
            img.paste(v, (10, y + 30), m)
        x = 180
        for cible in ['presentation'] + entree['niveaux']:
            src = pl.get(cible)
            if src is None:
                continue
            w, h = src.size
            vh = round(w * 11 / 16)
            top = round((h - vh) * 0.25)
            img.paste(src.crop((0, top, w, top + vh)).resize((L - 8, H - 8), Image.LANCZOS), (x, y))
            d.text((x + 4, y + H - 4), f'{cible} {entree["sources"][cible]["scenario"]}', fill='white')
            x += L
    img.save(chemin)


def generer_ts(registre: dict, jeu: dict):
    """Écrit le fichier lu par le jeu (src/page/illustrations-studio.ts), à partir du registre."""
    lignes = [
        '// FICHIER GÉNÉRÉ par outils/importer_studio.py : ne pas modifier à la main.',
        '// Réglages (cadrages, écarts de nom) : direction-artistique/studio/reglages.json,',
        '// puis relancer le script avec --ecrire --remplacer.',
        "import type { NiveauCarte } from '../moteur';",
        '',
        'export interface IllustrationsStudio {',
        '  dossier: string; // sous public/, sans la base du site',
        '  niveaux: NiveauCarte[]; // une image grand format par niveau, dès la rareté de départ',
        '  cadrage: string; // carte ouverte (object-position CSS)',
        '  cadrageVignette: string; // présentation dans les cadres carrés (mini-cartes, face-à-face)',
        '}',
        '',
        '// Fichiers de chaque dossier : <niveau>.webp, presentation-mini.webp, visage.webp.',
        'export const ILLUSTRATIONS_STUDIO: Record<string, IllustrationsStudio> = {',
    ]
    for ident in sorted(registre['lutteurs']):
        e = registre['lutteurs'][ident]
        niveaux = ', '.join(f"'{n}'" for n in e['niveaux'])
        lignes.append(f"  '{ident}': {{ dossier: 'lutteurs/{jeu[ident]['nation']}/{ident}/', niveaux: [{niveaux}], cadrage: '{e['cadrage']}', cadrageVignette: '{e['cadrage_vignette']}' }},")
    lignes += ['};', '']
    GENERE.write_text('\n'.join(lignes), encoding='utf-8')


if __name__ == '__main__':
    sys.exit(main())
