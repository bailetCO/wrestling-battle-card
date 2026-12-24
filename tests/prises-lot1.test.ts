// Les prises relevées sur les vidéos de Corentin (combats 3D, lot 1, 16/12/2026) : chacune finit comme sur la vidéo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { clipsDesFinitions } from '../src/moteur/finitions';
import { ACTIONS } from '../src/moteur/clips-releves';
import { boudins, jambeMonde } from '../src/moteur/corps-solides';
import { doigts, dureeClip, estSolo, imageClip, versionsDe, VERSIONS, type Version } from '../src/moteur/clip-a-deux';

const C = REGLES.combat3d.clips, G = C.gabarit;
const PRISES = ['double-jambe', 'simple-jambe', 'ceinture-arriere', 'arrache', 'tour-de-hanche', 'bras-roule', 'sprawl'];
/** Les autres finitions d'une prise (WBC-ANIM, 23/12/2026) : la réussie seulement. */
const FINITIONS = clipsDesFinitions();
const GESTES = ['poussee-tirer', 'poussee-rotation', 'poussee-repousser', 'poussee-subir', 'poussee-bras', 'poussee-bas'];
/** La garde (Corentin, 16/12/2026) : immobile, puis deux déplacements ; les trois commencent et finissent à la même place. */
const GARDES = ['garde-base', 'garde-avancer', 'garde-tourner'];
/** Lot 2 : la fin de la simple jambe contrée, rôles échangés, jouée depuis la garde. */
const TIREES = ['souleve'];
const DEBOUT = ['entree-salut', 'entree-bras', 'entree-doigt', 'entree-roue', 'entree-double-roue', 'victoire-bras', 'victoire-sol', 'victoire-poings', 'victoire-appel', 'victoire-acrobatie',
  'laamb-entree', 'laamb-danse', 'laamb-frappe'];
const BAS = ['sumo-shiko', 'sumo-shiko-haut', 'sumo-depart', 'sumo-poussees']; // jambes pliées, buste haut
const AU_SOL = ['defaite-dos', 'defaite-genoux', 'defaite-effondre'];
/** Le combat au sol selon la situation (Corentin, 24/12/2026) : ses propres règles et mesures sont dans tapis-sol-positions.test.ts. */
const SOL = ['sol-cote', 'sol-arbitre', 'sol-plaque', 'sol-ceinture', 'sol-basculer', 'sol-sortie', 'sol-ecraser', 'sol-switch', 'double-jambe-ventre', 'simple-jambe-ventre', 'sol-lever',
  'sol-tombe', 'sol-pousser', 'sol-tirer', 'sol-presser', 'sol-ponter', 'sol-peser', 'sol-redresser', 'sol-casser']; // le poids des corps : tapis-poids-des-corps.test.ts
const SOLOS = [...DEBOUT, ...BAS, ...AU_SOL];
/** La hauteur du milieu du buste de chacun, et l'écart entre les deux, à la fin d'une version (en tailles). */
function fin(action: string, version: Version) {
  const p = imageClip(action, version, dureeClip(action, version), 1.25)!;
  const milieu = (bs: ReturnType<typeof boudins>) => { const b = bs.find((x) => x.nom === 'buste')!; return b.a.map((x, i) => (x + b.b[i]) / 2); };
  const A = milieu(boudins(p.attaquant, 0, 0, G)), D = milieu(boudins(p.defenseur, p.ecart, Math.PI, G));
  return { A: A[1], D: D[1], ecart: Math.hypot(A[0] - D[0], A[2] - D[2]) };
}

test('toutes les scènes du lot 1 sont là : sept prises en 4 versions, six gestes de poussée, trois gardes, 19 scènes du sol et 20 scènes solo en une', () => {
  assert.deepEqual(Object.keys(ACTIONS).sort(), [...PRISES, ...FINITIONS, ...GESTES, ...GARDES, ...TIREES, ...SOL, ...SOLOS].sort());
  for (const p of PRISES) assert.deepEqual([...versionsDe(p)], [...VERSIONS], p);
  for (const p of [...FINITIONS, ...GESTES, ...GARDES, ...TIREES, ...SOL, ...SOLOS]) assert.deepEqual([...versionsDe(p)], ['reussie'], p);
  for (const p of Object.keys(ACTIONS)) assert.equal(estSolo(p), SOLOS.includes(p) || p === 'sol-lever', p);
});

test('réussie : l’attaquant finit plus haut que l’autre, tout contre lui', () => {
  for (const p of [...PRISES, ...TIREES]) { const f = fin(p, 'reussie'); assert.ok(f.A > f.D + 0.03 && f.ecart < 0.6, `${p} : ${JSON.stringify(f)}`); }
  for (const p of FINITIONS) { const f = fin(p, 'reussie'); assert.ok(f.A > f.D + 0.03 && f.ecart < 0.8, `${p} : ${JSON.stringify(f)}`); }
});

test('écrasée et contrée : le défenseur finit plus haut que l’attaquant, tout contre lui', () => {
  for (const p of PRISES) for (const v of ['ecrasee', 'contree'] as const) { const f = fin(p, v); assert.ok(f.D > f.A + 0.03 && f.ecart < 0.6, `${p}, ${v} : ${JSON.stringify(f)}`); }
});

test('bloquée, gestes de poussée et gardes : les deux finissent debout', () => {
  for (const [p, v] of [...PRISES.map((x) => [x, 'bloquee']), ...[...GESTES, ...GARDES].map((x) => [x, 'reussie'])] as [string, Version][]) {
    const f = fin(p, v);
    assert.ok(Math.min(f.A, f.D) > 0.45, `${p}, ${v} : ${JSON.stringify(f)}`);
  }
});

test('les mains : fermées sur l’autre, à plat sur le tapis, à demi fermées en garde', () => {
  const D = C.doigts;
  assert.deepEqual(doigts('double-jambe', 'reussie', 0).attaquant, { Gauche: D.garde, Droit: D.garde });
  assert.equal(doigts('double-jambe', 'reussie', 2.5).attaquant.Gauche, D.serre);
  assert.equal(doigts('double-jambe', 'ecrasee', 3).attaquant.Gauche, D.tapis);
  for (const p of Object.keys(ACTIONS)) for (const v of versionsDe(p)) for (let t = 0; t <= dureeClip(p, v); t += 0.1)
    for (const m of Object.values(doigts(p, v, t))) for (const k of Object.values(m)) assert.ok(k >= 0 && k <= 1, `${p}, ${v}, ${t}`);
});

test('scènes solo : courtes, et finies comme sur la vidéo', () => {
  for (const p of SOLOS) {
    const d = dureeClip(p, 'reussie'), b = boudins(imageClip(p, 'reussie', d, 1.25)!.attaquant, 0, 0, G).find((x) => x.nom === 'buste')!, y = (b.a[1] + b.b[1]) / 2;
    assert.ok(d >= 3 && d <= (p === 'laamb-danse' ? 15 : 7.5), `${p} : ${d} s`); // la danse du laamb est d’une seule traite, comme sur la vidéo
    if (DEBOUT.includes(p)) assert.ok(y > 0.45, `${p} finit debout : ${y}`);
    if (BAS.includes(p)) assert.ok(y > 0.38, `${p} finit bas sur ses jambes : ${y}`);
    if (AU_SOL.includes(p)) assert.ok(y < 0.3, `${p} finit au sol : ${y}`);
  }
});

test('scènes solo : rien ne saute d’une image à l’autre (60 par seconde), et on ne quitte le tapis que pour un vrai bond', () => {
  const BONDS = ['victoire-bras', 'victoire-sol', 'victoire-acrobatie'], MAX: Record<string, number> = { bassin: 0.07, tete: 0.12, avantBrasGauche: 0.16, avantBrasDroit: 0.16 };
  for (const p of [...SOLOS, 'sol-lever']) {
    let avant: ReturnType<typeof boudins> | null = null, vol = 0;
    for (let t = 0; t <= dureeClip(p, 'reussie'); t += 1 / 60) {
      const ici = boudins(imageClip(p, 'reussie', t, 1.25)!.attaquant, 0, 0, G);
      ici.forEach((x, i) => { if (!avant || !MAX[x.nom]) return; const d = Math.hypot(...x.b.map((c, k) => c - avant![i].b[k])); assert.ok(d < MAX[x.nom], `${p} à ${t.toFixed(2)} s : ${x.nom} saute de ${d.toFixed(2)}`); });
      vol = Math.min(...ici.map((b) => Math.min(b.a[1], b.b[1]) - b.r)) > 0.04 ? vol + 1 / 60 : 0;
      assert.ok(vol < (BONDS.includes(p) ? 0.45 : 0.06), `${p} flotte à ${t.toFixed(2)} s`);
      avant = ici;
    }
  }
});

test('la garde : elle tourne en boucle sans raccord, face à face, jambe droite devant, mains ouvertes à hauteur du bassin, paumes vers le sol', () => {
  const pieds = (p: NonNullable<ReturnType<typeof imageClip>>, qui: 'attaquant' | 'defenseur') =>
    (['Gauche', 'Droit'] as const).map((q) => jambeMonde(p[qui], qui === 'attaquant' ? 0 : p.ecart, qui === 'attaquant' ? 0 : Math.PI, G, q).cheville);
  for (const a of GARDES) {
    const fin = dureeClip(a, 'reussie'), debut = imageClip(a, 'reussie', 0, 1.25)!, bout = imageClip(a, 'reussie', fin, 1.25)!;
    for (const qui of ['attaquant', 'defenseur'] as const) {
      for (const k of Object.keys(debut[qui].pieces)) assert.ok(Math.abs(debut[qui].pieces[k] - bout[qui].pieces[k]) < 0.05, `${a}, ${qui}, ${k} : la boucle saute`);
      for (let t = 0; t <= fin; t += 0.05) {
        const p = imageClip(a, 'reussie', t, 1.25)!, s = qui === 'attaquant' ? 1 : -1, angle = p[qui].tourne ?? 0, [g, d] = pieds(p, qui);
        // Dans le repère du lutteur : le pied droit reste devant le gauche, et jamais de l'autre côté de lui (pas chassés).
        const devant = (v: number[]) => s * (v[0] * Math.sin(angle) + v[2] * Math.cos(angle)), cote = (v: number[]) => s * (v[0] * Math.cos(angle) - v[2] * Math.sin(angle));
        assert.ok(devant(d) - devant(g) > 0.12, `${a}, ${qui}, ${t.toFixed(2)} s : les pieds se rejoignent`);
        assert.ok(cote(g) - cote(d) > 0.08, `${a}, ${qui}, ${t.toFixed(2)} s : les pieds se croisent`);
        // Les mains à la hauteur du bassin (Corentin), le dos penché.
        const b = boudins(p[qui], 0, 0, G), bassin = b.find((x) => x.nom === 'bassin')!, h = (bassin.a[1] + bassin.b[1]) / 2;
        for (const m of ['avantBrasGauche', 'avantBrasDroit']) assert.ok(Math.abs(b.find((x) => x.nom === m)!.b[1] - h) < 0.14, `${a}, ${qui}, ${t.toFixed(2)} s : ${m} à ${(b.find((x) => x.nom === m)!.b[1] - h).toFixed(2)} du bassin`);
        assert.ok(p[qui].penche > 0.5, `${a} : penché vers l’avant`);
        for (const c of [['vrilleAvantBrasGauche', 'vrilleMainGauche'], ['vrilleAvantBrasDroit', 'vrilleMainDroite']]) assert.ok(Math.abs(p[qui].pieces[c[0]] + p[qui].pieces[c[1]] - 1.88) < 0.1, `${a} : les paumes vers le sol`);
        assert.ok(p[qui].pieces.poingGauche < 0.2 && p[qui].pieces.poingDroit < 0.2, `${a} : mains ouvertes`);
      }
    }
  }
});
