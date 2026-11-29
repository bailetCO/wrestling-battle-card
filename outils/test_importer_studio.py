#!/usr/bin/env python3
"""Tests de l'importateur WBC Studio, sur un faux projet et de fausses archives (rien du vrai jeu
n'est touché). Lancer : python3 outils/test_importer_studio.py   (ou npm run tester-import)."""
from __future__ import annotations

import contextlib
import hashlib
import importlib
import io
import json
import os
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

from PIL import Image

ICI = Path(__file__).resolve().parent

CONFIG = """// faux config
const LIGNES: Ligne[] = [
  ['ru-1', 'Ivan Test', 'Russie', 'russie', 'Style', 50, 150, 0.3, 'rare', 'attaque', 'a b c d', 'e f g h', true],
  ['ru-2', 'Oleg Test', 'Russie', 'russie', 'Style', 50, 150, 0.3, 'legendaire', 'attaque', 'a b c d', 'e f g h', false],
  ['ru-3', 'Kwame Test', 'Côte d\\'Ivoire', 'russie', 'Défenseur, réserve d\\'énergie', 50, 150, 0.3, 'commune', 'defense', 'a b c d', 'e f g h', true],
];
"""


def png(taille, couleur) -> bytes:
    b = io.BytesIO()
    Image.new('RGB', taille, couleur).save(b, 'PNG')
    return b.getvalue()


def export(ident, nom, rarete, niveaux, couleur=0, version='3.1', sans_sha=False, extra=None, profil=None, actif=False):
    """Une fausse archive de lutteur (horizontal pour la collection, vertical + expressions si actif)."""
    fichiers, illus = {}, {}
    taille = (1024, 1536) if actif else (1536, 1024)
    base = 'illustrations/' if actif else ''
    for i, n in enumerate(niveaux + ['presentation']):
        fichiers[f'{base}{n}.png'] = png(taille, (couleur, 10 * i, 50))
        illus[n.upper()] = {'fichier': f'{base}{n}.png', 'dimensions': f'{taille[0]}x{taille[1]}' if version == '3.3' else list(taille),
                            **({} if sans_sha else {'sha256': hashlib.sha256(fichiers[f'{base}{n}.png']).hexdigest()})}
    if actif:
        for j, h in enumerate(['neutre', 'content', 'malin', 'vaincu', 'vainqueur', 'arrogant', 'mefiant']):
            fichiers[f'expressions/{h}.png'] = png((1024, 1024), (couleur, j * 20, 200))
    fichiers['reference.png'] = png((1024, 1536), (1, 2, 3))
    fichiers.update(extra or {})
    meta = {'id': ident, 'nom': nom, 'delegation': 'RUSSIE', 'rarete_de_depart': rarete, 'version': version,
            'scenarios': {n: f'{n[0].upper()}01' for n in niveaux}, 'illustrations': illus}
    if profil:
        meta['profil'] = profil
    if actif:
        meta['personnage_actif'] = True
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w') as z:
        z.writestr('metadata.json', json.dumps(meta))
        for k, v in fichiers.items():
            z.writestr(k, v)
    return b.getvalue()


class Importateur(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.racine = Path(self.tmp.name)
        (self.racine / 'src/moteur').mkdir(parents=True)
        (self.racine / 'src/page').mkdir(parents=True)
        (self.racine / 'src/moteur/config.ts').write_text(CONFIG, encoding='utf-8')
        d = self.racine / 'direction-artistique/studio'
        d.mkdir(parents=True)
        (d / 'reglages.json').write_text(json.dumps({'noms': {}, 'cadrages': {'ru-1': {'visage': {'x': 0.5, 'y': 0.3, 'taille': 0.4}}},
                                                     'speciaux': {'mentor': {'niveaux_jeu': ['champion'], 'dossier': 'personnages/mentor/'}}}), encoding='utf-8')
        os.environ['WBC_RACINE'] = str(self.racine)
        sys.path.insert(0, str(ICI))
        import importer_studio
        self.m = importlib.reload(importer_studio)
        self.archives = self.racine / 'arch'
        self.archives.mkdir()

    def tearDown(self):
        os.environ.pop('WBC_RACINE', None)
        self.tmp.cleanup()

    def archive(self, nom, data) -> Path:
        p = self.archives / nom
        p.write_bytes(data)
        return p

    def lancer(self, *args) -> tuple[int, str]:
        sortie = io.StringIO()
        with contextlib.redirect_stdout(sortie):
            code = self.m.main([str(a) for a in args])
        return code, sortie.getvalue()

    def images(self):
        return sorted(str(p.relative_to(self.racine / 'public')) for p in (self.racine / 'public').rglob('*.webp')) if (self.racine / 'public').exists() else []

    def test_simulation_n_ecrit_rien(self):
        a = self.archive('ru-1_Ivan.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion']))
        code, out = self.lancer(a)
        self.assertEqual(code, 0, out)
        self.assertIn('SIMULATION', out)
        self.assertEqual(self.images(), [])

    def test_ecriture_formats_et_ref_jamais_copiee(self):
        a = self.archive('ru-1_Ivan.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'], version='3.3'))
        code, out = self.lancer(a, '--ecrire')
        self.assertEqual(code, 0, out)
        d = 'lutteurs/russie/ru-1/'
        self.assertEqual(self.images(), sorted(d + f for f in ['rare.webp', 'epique.webp', 'legendaire.webp', 'champion.webp', 'presentation-mini.webp', 'visage.webp']))
        self.assertEqual(Image.open(self.racine / 'public' / d / 'rare.webp').size, (1152, 768))
        self.assertEqual(Image.open(self.racine / 'public' / d / 'visage.webp').size, (200, 200))
        self.assertIn("'ru-1': { dossier: 'lutteurs/russie/ru-1/'", (self.racine / 'src/page/illustrations-studio.ts').read_text(encoding='utf-8'))

    def test_reexecution_sans_doublon_ni_reecriture(self):
        a = self.archive('ru-1_Ivan.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion']))
        self.lancer(a, '--ecrire')
        avant = {p: (self.racine / 'public' / p).stat().st_mtime_ns for p in self.images()}
        code, out = self.lancer(a, '--ecrire')
        self.assertEqual(code, 0, out)
        self.assertIn('déjà à jour', out)
        self.assertEqual(avant, {p: (self.racine / 'public' / p).stat().st_mtime_ns for p in self.images()})

    def test_nouvelles_images_demandent_remplacer(self):
        self.lancer(self.archive('a.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])), '--ecrire')
        b = self.archive('b.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'], couleur=99))
        code, out = self.lancer(b, '--ecrire')
        self.assertEqual(code, 1)
        self.assertIn('--remplacer', out)
        code, out = self.lancer(b, '--ecrire', '--remplacer')
        self.assertEqual(code, 0, out)

    def test_rarete_inferieure_interdite(self):
        a = self.archive('x.zip', export('ru-2', 'Oleg Test', 'Légendaire', ['legendaire', 'champion'], extra={'epique.png': png((1536, 1024), (5, 5, 5))}))
        code, out = self.lancer(a)
        self.assertEqual(code, 1)
        self.assertIn('interdit', out)

    def test_rarete_differente_du_jeu(self):
        code, out = self.lancer(self.archive('x.zip', export('ru-2', 'Oleg Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])))
        self.assertEqual(code, 1)
        self.assertIn('rareté de départ', out)

    def test_empreinte_fausse_et_ressource_manquante(self):
        data = export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])
        b = io.BytesIO()
        with zipfile.ZipFile(io.BytesIO(data)) as src, zipfile.ZipFile(b, 'w') as z:
            for n in src.namelist():
                if n == 'epique.png':
                    z.writestr(n, png((1536, 1024), (200, 0, 0)))
                elif n != 'champion.png':
                    z.writestr(n, src.read(n))
        code, out = self.lancer(self.archive('x.zip', b.getvalue()))
        self.assertEqual(code, 1)
        self.assertIn('empreinte', out)
        self.assertIn('ressource manquante champion.png', out)

    def test_export_ancien_sans_empreintes_accepte(self):
        code, out = self.lancer(self.archive('x.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'], sans_sha=True)))
        self.assertEqual(code, 0, out)
        self.assertIn('sans liste', out)

    def test_nom_different_signale(self):
        code, out = self.lancer(self.archive('x.zip', export('ru-1', 'Ivan Autre', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])))
        self.assertEqual(code, 0)
        self.assertIn('ne renomme pas', out)

    def test_personnages_proteges_et_inconnus(self):
        code, out = self.lancer(self.archive('c.zip', export('cocoach', 'Cocoach', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])),
                                self.archive('d.zip', export('champion-russie', 'X', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])),
                                self.archive('e.zip', export('ru-99', 'Y', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])))
        self.assertEqual(code, 1)
        self.assertEqual(out.count('personnage protégé'), 2)
        self.assertIn('identifiant inconnu', out)

    def test_meme_image_pour_deux_lutteurs(self):
        a = export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])
        b = export('ru-2', 'Oleg Test', 'Légendaire', ['legendaire', 'champion'])  # mêmes couleurs : mêmes images
        code, out = self.lancer(self.archive('a.zip', a), self.archive('b.zip', b))
        self.assertEqual(code, 1)
        self.assertIn('doublon', out)

    def test_personnage_special_actif(self):
        a = self.archive('m.zip', export('mentor', 'Mentor', 'Épique', ['epique', 'legendaire', 'champion'], actif=True, profil='actif_nouveau'))
        code, out = self.lancer(a, '--ecrire')
        self.assertEqual(code, 0, out)
        d = 'personnages/mentor/'
        self.assertIn(d + 'champion.webp', self.images())
        self.assertNotIn(d + 'epique.webp', self.images())
        self.assertEqual(len([p for p in self.images() if '/expressions/' in p]), 7)
        self.assertEqual(Image.open(self.racine / 'public' / d / 'champion.webp').size, (1024, 1536))
        self.assertIn('PERSONNAGES_STUDIO', (self.racine / 'src/page/illustrations-studio.ts').read_text(encoding='utf-8'))

    def test_livraison_complete_avec_manifeste(self):
        liv = self.racine / 'liv'
        (liv / '01_Exports').mkdir(parents=True)
        (liv / '02_Registres_RUSSIE').mkdir()
        data = export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'])
        (liv / '01_Exports/ru-1_Ivan.zip').write_bytes(data)
        (liv / 'manifeste_RUSSIE.json').write_text(json.dumps({'delegation': 'RUSSIE', 'ids': ['ru-1'], 'archives': [
            {'fichier': 'ru-1_Ivan.zip', 'sha256': hashlib.sha256(data).hexdigest()}]}), encoding='utf-8')
        (liv / '02_Registres_RUSSIE/WBC_V3_repartition_RUSSIE.csv').write_text(
            'id;design_commune;design_rare;design_epique;design_legendaire;design_champion\nru-1;;R01;E01;L02;C01\n', encoding='utf-8')
        code, out = self.lancer(liv)
        self.assertEqual(code, 1)  # L02 au registre, L01 dans les métadonnées
        self.assertIn('registre de répartition', out)

    def test_apostrophe_dans_le_pays(self):
        # Non-régression : « Côte d'Ivoire » (afrique-10) faisait disparaître le lutteur de la liste du jeu.
        jeu = self.m.lutteurs_du_jeu()
        self.assertEqual(sorted(jeu), ['ru-1', 'ru-2', 'ru-3'])
        self.assertEqual(jeu['ru-3'], {'nom': 'Kwame Test', 'nation': 'russie', 'rarete': 'commune'})
        a = self.archive('ru-3_Kwame.zip', export('ru-3', 'Kwame Test', 'Commune', ['commune', 'rare', 'epique', 'legendaire', 'champion']))
        code, out = self.lancer(a)
        self.assertEqual(code, 0, out)
        self.assertNotIn('identifiant inconnu', out)

    def test_annuler_revient_a_l_etat_precedent(self):
        a = self.archive('a.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion']))
        self.lancer(a, '--ecrire')
        registre = (self.racine / 'direction-artistique/studio/registre-illustrations.json').read_text(encoding='utf-8')
        b = self.archive('b.zip', export('ru-1', 'Ivan Test', 'Rare', ['rare', 'epique', 'legendaire', 'champion'], couleur=77))
        self.lancer(b, '--ecrire', '--remplacer')
        code, out = self.lancer('--annuler')
        self.assertEqual(code, 0, out)
        self.assertEqual(registre, (self.racine / 'direction-artistique/studio/registre-illustrations.json').read_text(encoding='utf-8'))
        code, out = self.lancer('--annuler')  # premier import annulé : plus rien
        self.assertEqual(self.images(), [])


if __name__ == '__main__':
    unittest.main(verbosity=2)
