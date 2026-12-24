// La simple jambe vivante (essai n° 1 du combat 3D) : le dos, les épaules et le poids du corps bougent, sans rien changer de ce que
// les règles lisent (durées, chocs, places des bassins). Les chiffres « avant » sont ceux de la prise d'origine, mesurés de la même façon.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { ACTIONS } from '../src/moteur/clips-releves';
import { boudins, enfoncement, jambeMonde } from '../src/moteur/corps-solides';
import { dureeClip, imageClip, poseClip, type Version } from '../src/moteur/clip-a-deux';
import { instantsForts } from '../src/moteur/impact';
import { bassinsCalcules, elanClip } from '../src/moteur/tapis-libre';

const G = REGLES.combat3d.clips.gabarit, E = REGLES.combat3d.fichiers.ecartDepart, SJ = 'simple-jambe', DEG = 180 / Math.PI;
type Qui = 'attaquant' | 'defenseur';
type Cote = 'Gauche' | 'Droit';

interface Avant { duree: number; chocs: number[]; fin: [number, number][]; jambes: number; pousse: number; glisse: number }
/** La prise d'origine : bassins de la fin en mètres (attaquant, défenseur) ; jambes emmêlées (moyenne), poussée et glissement des pieds en tailles, à 20 images par seconde. */
const AVANT: Record<string, Avant> = {
  'simple-jambe reussie': { duree: 6.1, chocs: [1.3, 5.2], fin: [[-0.14, 2.065], [0.175, 1.488]], jambes: 0.0127, pousse: 0.0221, glisse: 3.89 },
  'simple-jambe bloquee': { duree: 4.11, chocs: [2], fin: [[0, 0.175], [0, 2.38]], jambes: 0, pousse: 0, glisse: 2.84 },
  'simple-jambe contree': { duree: 6.95, chocs: [4.9, 6.18], fin: [[-0.14, 0.455], [0.035, 0.98]], jambes: 0.0067, pousse: 0, glisse: 4.26 },
  'simple-jambe ecrasee': { duree: 4.8, chocs: [3.25], fin: [[-0.07, 1.155], [0.35, 0.7]], jambes: 0.0004, pousse: 0, glisse: 2.89 },
  'simple-jambe-tourner reussie': { duree: 6.1, chocs: [1.3, 5.2], fin: [[-0.263, 1.995], [0.28, 1.558]], jambes: 0.0105, pousse: 0.0221, glisse: 3.83 },
  'simple-jambe-renverser reussie': { duree: 6.1, chocs: [1.3, 5.2], fin: [[-0.228, 2.012], [0.262, 1.558]], jambes: 0.0061, pousse: 0.062, glisse: 3.29 },
};
const TOUTES = Object.entries(AVANT).map(([nom, avant]) => { const [clip, version] = nom.split(' ') as [string, Version]; return { nom, clip, version, avant }; });

/** Les deux corps à la seconde `t`, dans le repère du clip : leurs parties dures, et leurs chevilles. */
function corps(clip: string, version: Version, t: number) {
  const p = imageClip(clip, version, t, E)!, zD = E + p.recul, place = { attaquant: [zD - p.ecart, 0], defenseur: [zD, Math.PI] } as const;
  const un = (qui: Qui) => { const [z, face] = place[qui], c = (cote: Cote) => jambeMonde(p[qui], z, face, G, cote).cheville; return { parties: boudins(p[qui], z, face, G).filter((b) => !b.nom.includes('ras')), Gauche: c('Gauche'), Droit: c('Droit') }; };
  return { p, attaquant: un('attaquant'), defenseur: un('defenseur') };
}
const instants = (de: number, a: number, pas: number) => Array.from({ length: Math.round((a - de) / pas) + 1 }, (_, k) => Math.min(a, de + k * pas));
/** Toute une version, 20 images par seconde, calculée une seule fois pour tous les tests. */
const faites = new Map<string, { t: number; c: ReturnType<typeof corps> }[]>();
function images(clip: string, version: Version) {
  const cle = `${clip} ${version}`, fin = dureeClip(clip, version), deja = faites.get(cle) ?? Array.from({ length: Math.round(fin * 20) + 1 }, (_, k) => Math.min(fin, k / 20)).map((t) => ({ t, c: corps(clip, version, t) }));
  faites.set(cle, deja); return deja;
}

test('ce que les règles lisent ne change pas : durées, branche, chocs, bassins à l’élan et à la fin', () => {
  assert.equal(ACTIONS[SJ].branche, 1.3);
  assert.equal(elanClip(SJ), 0.9);
  for (const { nom, clip, version, avant } of TOUTES) {
    assert.equal(dureeClip(clip, version), avant.duree, nom); assert.deepEqual(instantsForts(clip, version), avant.chocs, nom);
    const pres = (t: number, attendu: [number, number][], marge: number, quand: string) => bassinsCalcules(clip, version, t).forEach((b, i) => { const e = Math.hypot(b.x - attendu[i][0], b.z - attendu[i][1]); assert.ok(e < marge, `${nom}, ${quand} : ${i ? 'le défenseur' : 'l’attaquant'} à ${(e * 100).toFixed(1)} cm de sa place`); });
    pres(0.9, [[0.194, 0.986], [-0.08, 1.89]], 0.03, 'à l’élan'); pres(avant.duree, avant.fin, 0.01, 'à la fin');
  }
});

test('le tronc vit : le dos s’arrondit et se redresse, les épaules tournent et penchent, chez les deux', () => {
  // [chemin en degrés, amplitude en degrés] : la courbure faisait 40 et 33° de chemin sur 18° d'amplitude, la torsion et l'inclinaison 0.
  const mini: Record<string, [number, number]> = { buste: [100, 20], tourneBuste: [100, 20], inclineBuste: [80, 12] };
  for (const qui of ['attaquant', 'defenseur'] as const) for (const [piece, [chemin, amplitude]] of Object.entries(mini)) {
    const v = images(SJ, 'reussie').map(({ c }) => (c.p[qui].pieces[piece as 'buste'] ?? 0) * DEG);
    const fait = v.reduce((s, x, i) => s + (i ? Math.abs(x - v[i - 1]) : 0), 0), ampleur = Math.max(...v) - Math.min(...v);
    assert.ok(fait > chemin && ampleur > amplitude, `${qui}, ${piece} : ${fait.toFixed(0)}° de chemin, ${ampleur.toFixed(0)}° d’amplitude`);
  }
  for (const { nom, clip, version } of TOUTES) for (const qui of ['attaquant', 'defenseur'] as const) {
    const v = images(clip, version).filter(({ t }) => t >= 1.3).map(({ c }) => (c.p[qui].pieces.tourneBuste ?? 0) * DEG);
    assert.ok(Math.max(...v) - Math.min(...v) > 8, `${nom}, ${qui} : les épaules ne tournent pas`);
  }
});

test('le poids passe sur le pied qui reste avant que l’autre parte', () => {
  // La place du bassin entre les deux chevilles : 0 sur la gauche, 1 sur la droite. Avant, il restait au milieu (0,46 à 0,61).
  const part = (t: number) => {
    const { attaquant: a } = corps(SJ, 'reussie', t), b = a.parties.find((x) => x.nom === 'bassin')!, ux = a.Droit[0] - a.Gauche[0], uz = a.Droit[2] - a.Gauche[2];
    return (((b.a[0] + b.b[0]) / 2 - a.Gauche[0]) * ux + ((b.a[2] + b.b[2]) / 2 - a.Gauche[2]) * uz) / (ux * ux + uz * uz);
  };
  assert.ok(part(2.7) > 0.7, `le pied gauche part à 2,7 s : ${part(2.7).toFixed(2)}`);
  assert.ok(part(3.12) < 0.45, `le pied droit part à 3,1 s : ${part(3.12).toFixed(2)}`);
  assert.ok(part(3.4) > 0.6, `le pied gauche part à 3,4 s : ${part(3.4).toFixed(2)}`);
});

test('le défenseur sautille sur sa jambe libre, puis tombe sur le dos à l’instant du choc', () => {
  const cheville = (t: number) => corps(SJ, 'reussie', t).defenseur.Gauche[1], vols = instants(2.36, 4.6, 0.02).map(cheville);
  const sauts = vols.filter((h, i) => i > 0 && i < vols.length - 1 && h > 0.12 && h >= vols[i - 1] && h > vols[i + 1]).length;
  assert.ok(sauts >= 4, `${sauts} sauts`);
  const bassin = (t: number) => corps(SJ, 'reussie', t).defenseur.parties.find((x) => x.nom === 'bassin')!.a[1];
  assert.ok(bassin(4.95) > bassin(5.2) + 0.15 && Math.abs(bassin(5.2) - bassin(5.35)) < 0.03, 'il touche le tapis à 5,2 s, pas avant');
  for (const { nom, clip, version } of TOUTES.filter((x) => x.version === 'reussie')) assert.ok(imageClip(clip, version, 6.1, E)!.defenseur.penche < -1.4, `${nom} : le défenseur finit sur le dos`);
});

test('les corps ne se traversent pas plus qu’avant, et les pieds glissent moins', () => {
  for (const { nom, clip, version, avant } of TOUTES) {
    const film = images(clip, version), jambe = (n: string) => /^(cuisse|tibia|pied)/.test(n);
    let dur = 0, jambes = 0, pousse = 0, glisse = 0, hier: number[][] | null = null;
    for (const { t, c } of film) {
      const brut = poseClip(clip, version, t, E)!;
      let emmele = 0;
      for (const x of c.attaquant.parties) for (const y of c.defenseur.parties) { const e = enfoncement(x, y).de; if (jambe(x.nom) && jambe(y.nom)) emmele = Math.max(emmele, e); else dur = Math.max(dur, e); }
      jambes += emmele / film.length; pousse = Math.max(pousse, Math.hypot((c.p.defenseur.cote ?? 0) - (brut.defenseur.cote ?? 0), c.p.recul - brut.recul));
      const pieds = [c.attaquant.Gauche, c.attaquant.Droit, c.defenseur.Gauche, c.defenseur.Droit];
      if (hier) pieds.forEach((x, i) => { const y = hier![i]; if (x[1] < 0.115 && y[1] < 0.115) glisse += Math.hypot(x[0] - y[0], x[2] - y[2]); });
      hier = pieds;
    }
    assert.ok(dur < REGLES.monde.action.solide.tolerance + 0.002, `${nom} : corps enfoncés de ${dur.toFixed(4)}`);
    assert.ok(jambes < avant.jambes + 0.001, `${nom} : jambes emmêlées ${jambes.toFixed(4)}, avant ${avant.jambes}`);
    assert.ok(pousse < avant.pousse + 0.001, `${nom} : corps poussés de ${pousse.toFixed(4)}, avant ${avant.pousse}`);
    assert.ok(glisse < avant.glisse, `${nom} : les pieds glissent de ${glisse.toFixed(2)}, avant ${avant.glisse}`);
  }
});
