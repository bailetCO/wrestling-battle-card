#!/usr/bin/env python3
"""Importe les illustrations d'une délégation exportée par WBC Studio dans le jeu.

Par défaut : SIMULATION. Le script lit tout, vérifie tout, et dit ce qu'il ferait,
sans rien écrire. Avec --ecrire, il écrit les images WebP et met à jour le registre.

Utilisation (depuis le dossier du projet) :
  python3 outils/importer_studio.py CHEMIN_LIVRAISON --ids usa            (simulation)
  python3 outils/importer_studio.py CHEMIN_LIVRAISON --ids usa --ecrire   (écriture)

CHEMIN_LIVRAISON : l'archive de livraison (ex. WBC_USA_INTEGRATION_V1.zip) ou son dossier
décompressé. Elle contient manifeste_<DELEGATION>.json, 01_Exports/*.zip, 02_Registres_*/*.csv.

Ce que le script vérifie avant toute écriture :
  - empreinte (sha256) de chaque archive par rapport au manifeste, et de chaque image par
    rapport aux métadonnées de son export quand elles la donnent ;
  - l'identifiant existe dans le jeu, une seule fois, et la rareté de départ est la même ;
  - le profil (collection / actif) et le format des images (horizontal 1536 × 1024 pour la
    collection) ;
  - une image pour chaque niveau à partir de la rareté de départ, aucune pour les niveaux
    inférieurs ;
  - les scénarios des métadonnées = ceux du registre de répartition ;
  - les identifiants déjà importés (rien n'est importé deux fois sans --remplacer).

Ce que le script ne fait jamais : changer un nom, une statistique ou une rareté dans le jeu
(il signale seulement les noms différents), toucher aux PNG originaux, afficher une fiche REF.
Les personnages actifs (cartes verticales, expressions) ont une phase à part : le script les
signale et les laisse de côté.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import re
import sys
import tempfile
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

RACINE = Path(__file__).resolve().parent.parent
CONFIG = RACINE / 'src/moteur/config.ts'
REGISTRE = RACINE / 'direction-artistique/studio/registre-illustrations.json'
GENERE = RACINE / 'src/page/illustrations-studio.ts'
PUBLIC = RACINE / 'public/lutteurs'

NIVEAUX = ['commune', 'rare', 'epique', 'legendaire', 'champion']
RARETE_STUDIO = {'Commune': 'commune', 'Rare': 'rare', 'Épique': 'epique', 'Légendaire': 'legendaire', 'Champion': 'champion'}

# Formats produits pour le jeu (les PNG originaux restent dans le Drive du studio).
# Illustrations horizontales de collection : proportions gardées (3:2), jamais étirées.
GRAND = (1152, 768)      # la carte ouverte (zone d'image jusqu'à ~360 px × 3 sur téléphone)
MINI = (600, 400)        # présentation : vignettes, mini-cartes de collection, face-à-face
QUALITE_GRAND = 85
QUALITE_MINI = 82
CADRAGE_SCENE = '50% 25%'  # les têtes sont souvent en haut des scènes
CADRAGE_VIGNETTE = '35% 0%'  # le visage de la présentation, dans un cadre carré
SEUIL_QUALITE_DB = 32.0      # en dessous : compression jugée visible, à revoir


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


def lire_csv(chemin: Path) -> list[dict]:
    with open(chemin, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def lutteurs_du_jeu() -> dict[str, dict]:
    """Identifiant -> nom et rareté, lus dans config.ts (lignes des 120 lutteurs)."""
    texte = CONFIG.read_text(encoding='utf-8')
    debut = texte.index('const LIGNES: Ligne[] = [')
    fin = texte.index('];', debut)
    res: dict[str, dict] = {}
    doublons = []
    motif = re.compile(r"^\s*\['([^']+)',\s*'((?:[^'\\]|\\.)*)',\s*'[^']*',\s*'([^']+)',.*?'(commune|rare|epique|legendaire)'", re.M)
    for m in motif.finditer(texte[debut:fin]):
        ident, nom, nation, rarete = m.group(1), m.group(2).replace("\\'", "'"), m.group(3), m.group(4)
        if ident in res:
            doublons.append(ident)
        res[ident] = {'nom': nom, 'nation': nation, 'rarete': rarete}
    if doublons:
        raise SystemExit(f'Identifiants en double dans config.ts : {doublons}')
    return res


def ouvrir_livraison(chemin: Path, tmp: Path) -> Path:
    if chemin.is_dir():
        return chemin
    with zipfile.ZipFile(chemin) as z:
        z.extractall(tmp / 'livraison')
    return tmp / 'livraison'


def niveaux_attendus(rarete: str) -> list[str]:
    return NIVEAUX[NIVEAUX.index(rarete):]


def qualite_db(source: Image.Image, webp: bytes) -> float:
    """Écart entre l'image réduite (sans compression) et la version WebP, en dB (PSNR).
    Plus c'est haut, plus c'est fidèle : au-dessus de ~35 dB, la différence ne se voit pas."""
    a = source.convert('RGB')
    b = Image.open(io.BytesIO(webp)).convert('RGB')
    diff = ImageChops.difference(a, b)
    mse = sum(v * v for v in ImageStat.Stat(diff).rms) / 3
    if mse == 0:
        return 99.0
    import math
    return 10 * math.log10(255 * 255 / mse)


def encoder(im: Image.Image, taille: tuple[int, int], qualite: int) -> tuple[bytes, Image.Image]:
    if im.size[0] * taille[1] != im.size[1] * taille[0]:
        raise ValueError(f'proportions {im.size} différentes de {taille} : refus de déformer')
    petit = im.convert('RGB').resize(taille, Image.LANCZOS)
    tampon = io.BytesIO()
    petit.save(tampon, 'WEBP', quality=qualite, method=6)
    return tampon.getvalue(), petit


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('livraison', type=Path)
    ap.add_argument('--ids', help='identifiants à importer, séparés par des virgules (défaut : tous les lutteurs de collection)')
    ap.add_argument('--ecrire', action='store_true', help='écrire vraiment (sinon : simulation)')
    ap.add_argument('--remplacer', action='store_true', help='autoriser le remplacement d\'un lutteur déjà importé')
    args = ap.parse_args()

    rapport = Rapport()
    jeu = lutteurs_du_jeu()
    registre = json.loads(REGISTRE.read_text(encoding='utf-8')) if REGISTRE.exists() else {'version': 1, 'lutteurs': {}}

    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        racine = ouvrir_livraison(args.livraison, tmp)
        manifestes = list(racine.glob('manifeste_*.json'))
        if len(manifestes) != 1:
            print('ERREUR : il faut exactement un fichier manifeste_*.json dans la livraison.')
            return 2
        manifeste = json.loads(manifestes[0].read_text(encoding='utf-8'))
        delegation = manifeste['delegation']
        rapport.info(f'Livraison {delegation}, studio {manifeste.get("studio")}, version {manifeste.get("version_livraison")}, {len(manifeste["archives"])} archives.')

        # Registres
        dossier_reg = next(racine.glob('02_Registres_*'))
        repart = {r['id']: r for r in lire_csv(next(dossier_reg.glob('*repartition*.csv')))}
        profils = {r['id']: r for r in lire_csv(next(dossier_reg.glob('*profils*.csv')))}
        ids_manifeste = manifeste['ids']
        if len(set(ids_manifeste)) != len(ids_manifeste):
            rapport.erreur(f'Identifiants en double dans le manifeste : {ids_manifeste}')

        demandes = [x.strip() for x in args.ids.split(',')] if args.ids else None
        if demandes:
            for d in demandes:
                if d not in ids_manifeste:
                    rapport.erreur(f'« {d} » n\'est pas dans cette livraison.')

        plan = []  # (id, fichiers à écrire, entrée de registre)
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
            if demandes and ident not in demandes:
                continue
            profil = profils.get(ident, {}).get('profil')
            if profil != 'collection':
                rapport.alerte(f'{ident} ({meta["nom"]}) : profil « {profil} », traité dans une phase à part, laissé de côté.')
                continue
            if ident not in jeu:
                rapport.erreur(f'{ident} : identifiant inconnu dans le jeu (aucune création automatique de lutteur).')
                continue
            if ident in registre['lutteurs'] and not args.remplacer:
                rapport.erreur(f'{ident} : déjà importé le {registre["lutteurs"][ident]["date_import"]} (ajouter --remplacer pour le refaire).')
                continue
            g = jeu[ident]
            rarete = RARETE_STUDIO.get(meta['rarete_de_depart'])
            if rarete != g['rarete']:
                rapport.erreur(f'{ident} : rareté de départ {meta["rarete_de_depart"]} au studio, {g["rarete"]} dans le jeu.')
                continue
            if meta['nom'] != g['nom']:
                rapport.alerte(f'{ident} : nom « {g["nom"]} » dans le jeu, « {meta["nom"]} » au studio (le script ne renomme pas).')

            attendus = niveaux_attendus(rarete)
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

            ecritures = []
            sources = {}
            for nom_png, cible in [(f'{n}.png', n) for n in attendus] + [('presentation.png', 'presentation')]:
                if nom_png not in noms:
                    rapport.erreur(f'{ident} : fichier manquant {nom_png}.')
                    continue
                data = z.read(nom_png)
                if shas_meta.get(nom_png) and shas_meta[nom_png] != sha256(data):
                    rapport.erreur(f'{ident} : {nom_png} ne correspond pas à son empreinte dans les métadonnées.')
                    continue
                im = Image.open(io.BytesIO(data))
                if im.size != (1536, 1024):
                    rapport.erreur(f'{ident} : {nom_png} mesure {im.size}, attendu 1536 × 1024 (collection, horizontal).')
                    continue
                sources[cible] = {'fichier': nom_png, 'sha256': sha256(data), 'scenario': scen_meta.get(cible, 'PRE')}
                tailles = [('', GRAND, QUALITE_GRAND)] if cible != 'presentation' else [('-mini', MINI, QUALITE_MINI)]
                for suffixe, taille, q in tailles:
                    webp, ref = encoder(im, taille, q)
                    db = qualite_db(ref, webp)
                    if db < SEUIL_QUALITE_DB:
                        rapport.alerte(f'{ident} : {cible}{suffixe} qualité {db:.1f} dB (sous {SEUIL_QUALITE_DB} dB), à vérifier à l\'œil.')
                    dest = PUBLIC / g['nation'] / ident / f'{cible}{suffixe}.webp'
                    ecritures.append((dest, webp, taille, db))
            if 'reference.png' in noms:
                rapport.info(f'{ident} : fiche REF reconnue, jamais copiée dans le jeu.')

            entree = {
                'nom_studio': meta['nom'], 'delegation': delegation, 'rarete_de_depart': rarete,
                'version_studio': meta.get('version'), 'archive': arch['fichier'], 'archive_sha256': arch['sha256'],
                'sources': sources,
                'niveaux': attendus,
                'cadrage': CADRAGE_SCENE, 'cadrage_vignette': CADRAGE_VIGNETTE,
                'date_import': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
            }
            ancienne = registre['lutteurs'].get(ident)
            if ancienne:  # garder un cadrage réglé à la main
                entree['cadrage'] = ancienne.get('cadrage', CADRAGE_SCENE)
                entree['cadrage_vignette'] = ancienne.get('cadrage_vignette', CADRAGE_VIGNETTE)
            plan.append((ident, ecritures, entree))

        for ident, ecritures, _ in plan:
            total = sum(len(w) for _, w, _, _ in ecritures)
            rapport.info(f'{ident} ({jeu[ident]["nom"]}) : {len(ecritures)} images WebP, {total / 1024:.0f} Ko au total.')
            for dest, webp, taille, db in ecritures:
                rapport.info(f'   {dest.relative_to(RACINE)}  {taille[0]}×{taille[1]}  {len(webp) / 1024:.0f} Ko  qualité {db:.1f} dB')

        rapport.afficher()
        if rapport.erreurs:
            print(f'\n{len(rapport.erreurs)} erreur(s) : rien n\'a été écrit.')
            return 1
        if not args.ecrire:
            print(f'\nSIMULATION : {len(plan)} lutteur(s) prêt(s). Relancer avec --ecrire pour écrire.')
            return 0

        for ident, ecritures, entree in plan:
            for dest, webp, _, _ in ecritures:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(webp)
            registre['lutteurs'][ident] = entree
        REGISTRE.parent.mkdir(parents=True, exist_ok=True)
        REGISTRE.write_text(json.dumps(registre, ensure_ascii=False, indent=2, sort_keys=True) + '\n', encoding='utf-8')
        generer_ts(registre, jeu)
        print(f'\nÉCRIT : {len(plan)} lutteur(s). Registre et {GENERE.relative_to(RACINE)} mis à jour.')
        return 0


def generer_ts(registre: dict, jeu: dict):
    """Écrit le fichier lu par le jeu (src/page/illustrations-studio.ts), à partir du registre."""
    lignes = [
        '// FICHIER GÉNÉRÉ par outils/importer_studio.py : ne pas modifier à la main.',
        '// Pour régler un cadrage : changer « cadrage » ou « cadrage_vignette » dans',
        '// direction-artistique/studio/registre-illustrations.json, puis relancer le script avec --remplacer.',
        "import type { NiveauCarte } from '../moteur';",
        '',
        'export interface IllustrationsStudio {',
        '  dossier: string; // sous public/, sans la base du site',
        '  niveaux: NiveauCarte[]; // une image grand format par niveau, dès la rareté de départ',
        '  cadrage: string; // carte ouverte (object-position CSS)',
        '  cadrageVignette: string; // présentation dans les cadres carrés et ronds',
        '}',
        '',
        'export const ILLUSTRATIONS_STUDIO: Record<string, IllustrationsStudio> = {',
    ]
    for ident in sorted(registre['lutteurs']):
        e = registre['lutteurs'][ident]
        nation = jeu[ident]['nation']
        niveaux = ', '.join(f"'{n}'" for n in e['niveaux'])
        lignes.append(f"  '{ident}': {{ dossier: 'lutteurs/{nation}/{ident}/', niveaux: [{niveaux}], cadrage: '{e['cadrage']}', cadrageVignette: '{e['cadrage_vignette']}' }},")
    lignes += ['};', '']
    GENERE.write_text('\n'.join(lignes), encoding='utf-8')


if __name__ == '__main__':
    sys.exit(main())
