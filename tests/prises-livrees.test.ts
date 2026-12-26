// Les prises livrées (plan « Nouvelles prises et danses », étape 1 ; Corentin, 25/12/2026) : le renversement arrière et le suplex. Les règles
// n'en savent rien ; à l'image, les corps ne se traversent pas, ne s'enfoncent pas, tombent quand les points tombent et finissent à leur place.
import { ecartMax, lancerSansEcran, traverse, type Corps } from './scene-sans-ecran';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { avanceesAction } from '../src/moteur/action-monde';
import { dureeFichier, imageFichier, type FichierClip } from '../src/moteur/clip-fichier';
import { REGLES } from '../src/moteur/config';
import { boudins, type Boudin } from '../src/moteur/corps-solides';
import { BOUTONS_PRISES, CHOIX_ESSAI, choisirPrise, clipChoisi, clipsChoisis, lirePrises, nomVu, prisePour, secondeChoisie } from '../src/moteur/prises-choisies';
import { InviteLibre, encoderLigne, lireMessageInviteLibre, type Profil } from '../src/moteur/tapis-libre-ligne';
import { depuisSauvegarde } from '../src/page/collection';
import { attaqueDe, avancer, chuteDe, horlogeScene, placesFin, tapisNeuf, type EtatTapis, type Mode, type Scene } from '../src/moteur/tapis-libre';

const P = REGLES.combat3d.prisesChoisies, G = REGLES.combat3d.clips.gabarit, CLIPS = Object.keys(P.clips), CM = 178;
const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const fichiers = Object.fromEntries(CLIPS.map((c) => [c, JSON.parse(lire(`public/clips/${c}.json`)) as FichierClip]));
/** Les deux corps du clip à la seconde `t` (en mètres environ : la taille du gabarit vaut 1,78 m). */
function corpsClip(clip: string, t: number): [Boudin[], Boudin[]] {
  const f = fichiers[clip], p = imageFichier(f, 'reussie', t)!, av = avanceesAction(p, f.ecartDepart), m = (b: Boudin[]) => b.map((x) => ({ ...x, r: x.r * CM / 100, a: x.a.map((v) => v * CM / 100), b: x.b.map((v) => v * CM / 100) }) as unknown as Boudin);
  return [m(boudins(p.attaquant, av.attaquant, 0, G)), m(boudins(p.defenseur, f.ecartDepart - av.defenseur, Math.PI, G))];
}

// Sous le tapis : la même limite que l'Arraché déjà en jeu (4 cm d'avant-bras, trois images).
test('dans chaque clip livré, les corps ne se traversent pas et ne passent pas sous le tapis', () => {
  for (const c of CLIPS) for (let t = 0; t <= dureeFichier(fichiers[c], 'reussie'); t += 1 / 40) {
    const [A, D] = corpsClip(c, t), w = traverse({ b: A } as Corps, { b: D } as Corps);
    assert.ok(w.cm <= 2.7, `${c} à ${t.toFixed(2)} s : ${w.ou} de ${w.cm.toFixed(1)} cm`);
    for (const x of [...A, ...D]) { const bas = (Math.min(x.a[1], x.b[1]) - x.r) * 100; assert.ok(bas > -4.5, `${c} à ${t.toFixed(2)} s : ${x.nom} à ${bas.toFixed(1)} cm sous le tapis`); }
  }
});

test('raccourcies : l’autre est en l’air avant le choc, le haut du dos au tapis juste après, et tout tient dans la prise des règles', () => {
  for (const c of CLIPS) {
    // À 2 points, il ne tombe pas de haut : il pose les mains au tapis.
    if (P.boutons.simple.clips.includes(c)) { const { choc } = P.clips[c], mains = (t: number) => Math.min(...corpsClip(c, t)[1].filter((b) => b.nom.startsWith('avantBras')).map((b) => b.b[1])); assert.ok(mains(choc + 0.1) < 0.12, `${c} : les mains à ${mains(choc + 0.1).toFixed(2)} m après le choc`); assert.ok(mains(choc - 0.6) > 0.25, `${c} : ${mains(choc - 0.6).toFixed(2)} m avant`); assert.ok(dureeFichier(fichiers[c], 'reussie') < 5, c); continue; }
    const { choc } = P.clips[c], dos = (t: number) => { const D = corpsClip(c, t)[1]; return c === 'bras-tete' ? D.find((b) => b.nom === 'bassin')!.a[1] : D.find((b) => b.nom === 'buste')!.b[1]; }; // (bras-tête : il tombe sur le bassin, les épaules tenues sur le buste de l'autre)
    assert.ok(dos(choc + 0.1) < 0.3, `${c} : le dos à ${dos(choc + 0.1).toFixed(2)} m après le choc`); assert.ok(dos(choc - 0.5) > 0.6, `${c} : ${dos(choc - 0.5).toFixed(2)} m avant le choc`);
    assert.ok(dureeFichier(fichiers[c], 'reussie') < 5, c);
  }
});

test('le choix ne change que la réussite du bon bouton ; sans choix, rien ne change', () => {
  const s = (action: string, version = 'reussie', titre = 'x') => ({ action, version, titre }) as Pick<Scene, 'action' | 'version' | 'titre'>, G_ = P.titreGrande;
  assert.deepEqual(clipsChoisis(CHOIX_ESSAI), ['renversement-arriere', 'suplex']); assert.deepEqual(clipsChoisis({ impact: 'inconnue' }), []);
  for (const [mode, impact] of [['reflexe', 'double-jambe'], ['libre', 'tour-de-hanche'], ['folk', 'tour-de-hanche']] as [Mode, string][]) {
    assert.equal(clipChoisi(CHOIX_ESSAI, mode, s(impact)), 'renversement-arriere'); assert.equal(clipChoisi(CHOIX_ESSAI, mode, s('arrache', 'reussie', G_)), 'suplex');
    for (const v of ['bloquee', 'ecrasee', 'contree']) assert.equal(clipChoisi(CHOIX_ESSAI, mode, s(impact, v)), null, 'une attaque ratée garde son animation');
    for (const c of [null, undefined, {}, { impact: 'inconnue', grande: 'inconnue' }]) assert.equal(clipChoisi(c, mode, s(impact)) ?? clipChoisi(c, mode, s('arrache', 'reussie', G_)), null);
  }
  // Une double jambe à 2 ou 3 points (à plat ventre) n'est jamais montrée comme une prise à 4 points.
  assert.equal(clipChoisi(CHOIX_ESSAI, 'libre', s('double-jambe-ventre')), null); assert.equal(clipChoisi(CHOIX_ESSAI, 'folk', s('double-jambe-ventre')), null);
  // L'attaque simple, elle, ne change que les amenées à 2 points ; l'Impact du style Olympique garde la sienne, et la jambe déjà tenue aussi.
  const D = { simple: 'double-jambe-derriere' };
  for (const [mode, a] of [['reflexe', 'simple-jambe-ventre'], ['libre', 'simple-jambe-ventre'], ['libre', 'double-jambe-ventre'], ['folk', 'double-jambe-ventre']] as [Mode, string][]) { assert.equal(clipChoisi(D, mode, s(a)), D.simple); assert.equal(clipChoisi(D, mode, s(a, 'ecrasee')), null); }
  assert.equal(clipChoisi(D, 'reflexe', s('double-jambe')), null); assert.equal(clipChoisi(D, 'libre', s('tour-de-hanche')), null); assert.equal(clipChoisi(D, 'reflexe', { ...s('simple-jambe-ventre'), tenue: true }), null); assert.equal(clipChoisi({ simple: 'suplex' }, 'libre', s('double-jambe-ventre')), null);
});

test('le mouvement change, son nom change avec lui (Corentin, 25/12/2026) : annonce, points et bouton', () => {
  const C = REGLES.combat3d.tapisLibre, pris = new Set([...Object.values(C.attaques).map((a) => a.nom), ...Object.values(C.reflexe.noms), P.titreGrande]), noms = CLIPS.filter((c) => !Object.values(P.depuisTenue).includes(c)).map((c) => P.clips[c].nom); // (partie de la jambe tenue ou lancée de loin, la double jambe soulevée est le même mouvement : un seul nom)
  assert.equal(P.clips['double-jambe-entree'].nom, P.clips['double-jambe-soulevee'].nom);
  for (const n of noms) assert.ok(n && !pris.has(n), `« ${n} » est déjà le nom d'un autre mouvement`); assert.equal(new Set(noms).size, noms.length);
  const s = (action: string, version: string, titre: string) => ({ action, version, titre }) as Pick<Scene, 'action' | 'version' | 'titre'>;
  assert.equal(nomVu(CHOIX_ESSAI, 'reflexe', s('arrache', 'reussie', P.titreGrande), 'Grande Prise'), 'Suplex'); assert.equal(nomVu(CHOIX_ESSAI, 'libre', s('tour-de-hanche', 'reussie', 'Hanché'), 'Projection'), 'Renversement arrière');
  // Ce que l'on voit reste la prise d'aujourd'hui : son nom aussi.
  assert.equal(nomVu(CHOIX_ESSAI, 'reflexe', s('double-jambe', 'bloquee', 'Impact 2 jambes'), 'Impact 2 jambes'), 'Impact 2 jambes'); assert.equal(nomVu(undefined, 'reflexe', s('arrache', 'reussie', P.titreGrande), 'Grande Prise'), 'Grande Prise'); assert.equal(nomVu(CHOIX_ESSAI, 'libre', null, 'Projection'), 'Projection');
  const j = lire('src/page/tapis-libre/jeu.ts'); assert.match(j, /agir\(x\.qui!, nomme\(/); assert.match(j, /'points', nomme\(/); assert.match(j, /g \? nomVu\(o\.prises/);
});

test('les deux prises commencent, tombent et finissent ensemble', () => {
  const s = { action: 'arrache', version: 'reussie' as const, de: 0.9, jusqua: 6.7 }, chute = chuteDe(s.action, s.version)!;
  assert.equal(secondeChoisie('suplex', 4, s, s.de), 0); assert.ok(Math.abs(secondeChoisie('suplex', 4, s, chute) - P.clips.suplex.choc) < 1e-9);
  let avant = -1; for (let t = s.de; t <= s.jusqua; t += 0.05) { const x = secondeChoisie('suplex', 4, s, t); assert.ok(x >= avant && x <= 4); avant = x; }
});

const RIEN = { x: 0, z: 0 }, CAS: [string, Mode, boolean, string][] = [['double-jambe', 'reflexe', false, 'renversement-arriere'], ['tour-de-hanche', 'libre', false, 'renversement-arriere'], ['tour-de-hanche', 'folk', false, 'renversement-arriere'], ['arrache', 'reflexe', true, 'suplex'], ['arrache', 'libre', true, 'suplex'], ['arrache', 'folk', true, 'suplex']];
/** Un vrai combat, joué sans écran : le lutteur `qui` réussit la prise. Rend chaque image et l'état final. */
function jouer(X: Awaited<ReturnType<typeof lancerSansEcran>>, id: string, mode: Mode, grande: boolean, pas: number, cap: number, qui: 0 | 1) {
  const e = tapisNeuf({ mode, sol: true }), d = attaqueDe(id)!.famille === 'jambes' ? 0.75 : 0.65, lui = e.l[qui === 0 ? 1 : 0], images: { t: number; tClip: number; c: [Corps, Corps]; cle: string }[] = [];
  e.l[0].pos = { x: -d * Math.cos(cap), z: -d * Math.sin(cap) }; e.l[1].pos = { x: d * Math.cos(cap), z: d * Math.sin(cap) }; if (grande) e.l[qui].grande = 100; if (mode === 'reflexe') { lui.ouvert = 9; lui.ouvertPar = 'controle-nuque'; }
  X.S.recommencer(); let lance = false, fin = -1, scene: Scene | null = null;
  for (let t = pas; t < 14; t += pas) {
    const g = e.l[qui].geste, file = g && attaqueDe(g.id) && g.age + pas >= g.duree ? [mode === 'reflexe' ? 0.9999 : 0] : [], c: [{ x: number; z: number; geste?: string }, { x: number; z: number; geste?: string }] = [{ ...RIEN }, { ...RIEN }]; if (!lance && t > 0.8) c[qui].geste = id;
    avancer(e, pas, c, () => (file.length ? file.shift()! : 0.5)); if (e.l[qui].geste) lance = true; X.S.montrer(e, pas);
    const s = e.scene; if (s) scene ??= { ...s }; else if (scene && fin < 0) fin = t;
    if (scene) images.push({ t, tClip: s ? horlogeScene(s.action, s.version, s.age, s.de, s.jusqua, s.lent !== false).tClip : 99, c: X.corps(), cle: X.voulues[qui]?.cle ?? '' });
    if (fin > 0 && t > fin + 1.6) return { e, scene: scene!, images };
  }
  assert.fail(`${id} ${mode} : la prise n'a pas eu lieu`);
}
// (La dernière lancée est celle dont on lit les clés.)
const sans = await lancerSansEcran(), avec = await lancerSansEcran({ prises: CHOIX_ESSAI, prisesAdverses: CHOIX_ESSAI });
// Les prises suivantes, une par une (étape 3) : celles du bouton Impact, celles de la Grande Prise, et l'attaque simple.
const SUITE = BOUTONS_PRISES.flatMap((b) => P.boutons[b].clips).filter((c) => !clipsChoisis(CHOIX_ESSAI).includes(c)), BOUTON = (c: string) => BOUTONS_PRISES.find((b) => P.boutons[b].clips.includes(c))!;
const SIMPLES: typeof CAS = [['simple-jambe', 'reflexe', false, ''], ['simple-jambe', 'libre', false, ''], ['double-jambe', 'libre', false, ''], ['double-jambe', 'folk', false, '']];
const TOUS: typeof CAS = [...CAS, ...SUITE.flatMap((c) => (BOUTON(c) === 'simple' ? SIMPLES : CAS.filter((x) => x[2] === (BOUTON(c) === 'grande'))).map(([id, m, g]) => [id, m, g, c] as (typeof CAS)[number]))];

test('en combat, dans les trois styles : la bonne animation, sans corps qui se traversent ni membre qui claque, jusqu’au sol', async () => {
  let X = avec, choix = '';
  for (const [id, mode, grande, clip] of TOUS) for (const pas of [1 / 60, 1 / 30]) for (const cap of [0.4, 2.3]) for (const qui of [0, 1] as const) {
    if (SUITE.includes(clip) && choix !== clip) { const p = { [BOUTON(clip)]: clip }; X = await lancerSansEcran({ prises: p, prisesAdverses: p }); choix = clip; }
    const v = jouer(X, id, mode, grande, pas, cap, qui), nom = `${clip} ${mode} à ${Math.round(1 / pas)} images/s, lutteur ${qui}`; let avant: [Corps, Corps] | null = null;
    assert.ok(v.images.some((x) => x.cle.startsWith(`scene-${clip}-`)), `${nom} : pas montrée`);
    for (const x of v.images) {
      const w = traverse(x.c[0], x.c[1]); assert.ok(w.cm <= 3.7, `${nom} : ${w.ou} de ${w.cm.toFixed(1)} cm à ${x.tClip.toFixed(2)}`);
      if (avant) for (const j of [0, 1]) { const s = ecartMax(avant[j], x.c[j]); assert.ok(s.cm / 100 / pas < 9.5, `${nom} : ${s.nom} à ${(s.cm / 100 / pas).toFixed(1)} m/s à ${x.tClip.toFixed(2)}`); }
      avant = x.c;
    }
    // Il tombe là où les règles le mettent.
    const chute = chuteDe(v.scene.action, v.scene.version)!, ici = v.images.find((x) => x.tClip >= chute)!.c[qui === 0 ? 1 : 0].bassin, la = placesFin(v.scene)[qui === 0 ? 1 : 0];
    assert.ok(Math.hypot(ici.x - la.x, ici.z - la.z) < 0.35, `${nom} : tombé à ${Math.hypot(ici.x - la.x, ici.z - la.z).toFixed(2)} m de sa place`);
  }
});

test('les règles ne voient aucune différence : même état, au bit près, avec et sans les nouvelles animations', () => {
  for (const [id, mode, grande] of CAS) { const etat = (X: typeof avec): EtatTapis => jouer(X, id, mode, grande, 1 / 60, 0.4, 0).e; assert.deepEqual(etat(avec), etat(sans), `${id} ${mode}`); }
  for (const f of ['tapis-libre.ts', 'tapis-libre-ia.ts', 'tapis-libre-ligne.ts']) assert.doesNotMatch(lire(`src/moteur/${f}`), /prisesChoisies|prises-choisies/, f);
});

test('Mon lutteur : un choix par bouton, dans sa catégorie seulement ; l’onglet reste à l’administrateur', async () => {
  // Le choix : une prise d'une autre catégorie est refusée ; revenir à l'origine efface le choix.
  assert.deepEqual(choisirPrise(undefined, 'impact', 'renversement-arriere'), { impact: 'renversement-arriere' });
  assert.deepEqual(choisirPrise({ impact: 'renversement-arriere' }, 'grande', 'suplex'), CHOIX_ESSAI); assert.deepEqual(choisirPrise(CHOIX_ESSAI, 'impact', null), { grande: 'suplex' });
  assert.equal(choisirPrise({ grande: 'suplex' }, 'grande', null), undefined); assert.equal(choisirPrise(undefined, 'impact', 'suplex'), undefined, 'une prise à 5 points sur le bouton Impact');
  assert.equal(prisePour({ impact: 'suplex' }, 'impact'), undefined); assert.equal(clipChoisi({ impact: 'suplex' }, 'reflexe', { action: 'double-jambe', version: 'reussie', titre: 'Impact 2 jambes' }), null, 'même reçue du réseau');
  for (const b of BOUTONS_PRISES) { const B = P.boutons[b]; for (const c of [...B.clips, ...B.base.clips]) assert.ok(existsSync(new URL(`../public/clips/${c}.json`, import.meta.url)), c); for (const i of [`${b}-origine`, ...B.clips]) assert.ok(existsSync(new URL(`../public/${P.textes.image.replace('{id}', i)}`, import.meta.url)), `image ${i}`); for (const c of B.clips) assert.ok(P.clips[c].texte, c); }
  // La sauvegarde : un nom d'une version plus récente est gardé, le reste est jeté.
  assert.deepEqual(lirePrises({ impact: 'renversement-arriere', defense: 'prise-de-demain', x: 3, 'A B': 'c' }), { impact: 'renversement-arriere', defense: 'prise-de-demain' }); for (const x of [null, [], 'a', {}, { impact: '<b>' }]) assert.equal(lirePrises(x), undefined);
  assert.deepEqual(depuisSauvegarde({ prises: { impact: 'prise-de-demain' } }).prises, { impact: 'prise-de-demain' }); assert.equal('prises' in depuisSauvegarde({}), false);
  // L'onglet : ouvert sur le Mac (et à l'administrateur), fermé à un joueur ordinaire, qui ne montre alors rien non plus.
  const g = globalThis as Record<string, unknown>, avant = { location: g.location }, hote = (h: string) => { g.location = { search: '', hostname: h, href: `https://${h}/` }; };
  try {
    hote('localhost'); const m = await import('../src/page/anim-option');
    assert.equal(m.prisesOuvertes(), true); assert.deepEqual(m.prisesMontrees(undefined), {}); assert.deepEqual(m.prisesMontrees({ impact: 'inconnue' }), {}); assert.deepEqual(m.prisesMontrees({ grande: 'suplex' }), { prises: { grande: 'suplex' } });
    hote('bailetco.github.io'); assert.equal(m.prisesOuvertes(), false); assert.deepEqual(m.prisesMontrees(CHOIX_ESSAI), {});
  } finally { Object.assign(g, avant); }
  assert.match(lire('src/page/ecrans/lutteur.ts'), /o\.id !== 'prises' \|\| prisesOuvertes\(\)/);
});

test('à deux en ligne : chacun montre ses propres prises, l’autre téléphone les reçoit', async () => {
  // Le profil voyage avec les choix ; une version d'avant n'en dit rien, un texte malveillant est nettoyé.
  const moi: Profil = { nom: 'Ana', modele: 'aventurier-sport', tag: '', couleurs: ['', ''], celebration: '', prises: { impact: 'renversement-arriere' } };
  const envoi = (p: unknown) => lireMessageInviteLibre(encoderLigne({ ...new InviteLibre(moi).message(1, 0, 0, true)!, moi: p as Profil }))!.moi;
  assert.deepEqual(envoi(moi), moi); const { prises: _, ...sansPrises } = moi; assert.deepEqual(envoi(sansPrises), sansPrises);
  assert.equal(envoi({ ...moi, prises: { impact: '../../x', '<b>': 'y' } }).prises, undefined);
  // Lui seul a choisi : sa prise change, la mienne reste celle d'origine ; l'annonce suit.
  const lui = await lancerSansEcran({ prisesAdverses: CHOIX_ESSAI }), vue = (qui: 0 | 1) => jouer(lui, 'double-jambe', 'reflexe', false, 1 / 60, 0.4, qui).images.map((x) => x.cle);
  assert.ok(vue(1).some((c) => c.startsWith('scene-renversement-arriere-'))); assert.ok(!vue(0).some((c) => c.includes('renversement-arriere')));
  assert.match(lire('src/page/tapis-libre/jeu.ts'), /nomVu\(e\.scene\?\.meneur === 1 \? o\.prisesAdverses : o\.prises/);
});

test('rien de privé dans le dépôt : ni adresse des livraisons, ni fichier d’origine', () => {
  for (const f of ['outils/clips/livrees.ts', 'outils/clips/livrees-glb.ts', ...CLIPS.map((c) => `public/clips/${c}.json`)]) assert.doesNotMatch(lire(f), /https?:\/\/|cloudfront/, f);
});
