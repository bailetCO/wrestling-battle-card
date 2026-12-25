// Le Contrôle jambe du style Olympique (Corentin, 25/12/2026) : il entre dans les jambes, se relève en gardant la jambe entre les siennes ; Single
// leg finit l'action ; l'Impact attrape la deuxième jambe et le soulève. Joué en vrai, sans écran : ni saut, ni corps qui se traversent.
import { ecartMax, lancerSansEcran, traverse, type Corps } from './scene-sans-ecran';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHOIX_ESSAI, clipChoisi, nomVu } from '../src/moteur/prises-choisies';
import { avancer, tapisNeuf, type Commande, type Evenement } from '../src/moteur/tapis-libre';

const X = await lancerSansEcran();
interface Image { t: number; c: [Corps, Corps]; cle: [string, string]; phase: string }
/** Le lutteur `qui` attrape la jambe à `d` mètres, puis lance `suite` après `apres` secondes ; l'autre fait `defense` après `quand` secondes de prise de l'élan. */
function jouer(o: { suite?: string; apres?: number; d?: number; qui?: 0 | 1; cap?: number; pas?: number; marche?: boolean; degage?: number; sprawl?: boolean; duree?: number }) {
  const { suite, apres = 1.5, d = 1.7, qui = 0, cap = 0.4, pas = 1 / 60 } = o, lui = qui === 0 ? 1 : 0, e = tapisNeuf({ mode: 'reflexe', sol: true, manuel: [true, true] }), images: Image[] = [], evs: Evenement[] = [];
  e.l[0].pos = { x: -d / 2 * Math.cos(cap), z: -d / 2 * Math.sin(cap) }; e.l[1].pos = { x: d / 2 * Math.cos(cap), z: d / 2 * Math.sin(cap) };
  X.S.recommencer(); let lance = false;
  for (let t = pas; t < (o.duree ?? 9); t += pas) {
    const c: [Commande, Commande] = [{ x: 0, z: 0 }, { x: 0, z: 0 }], a = e.accroche, g = e.l[qui].geste;
    if (t > 0.6 && t < 0.6 + 1.5 * pas) c[qui].geste = 'controle-jambe';
    if (a && o.marche) c[qui].x = 1;
    if (a && !lance && suite && a.age >= apres) c[qui].geste = suite;
    if (a && o.degage && a.age >= o.degage) c[lui].geste = 'sprawl';
    if (g?.id === suite) { lance = true; if (o.sprawl && g!.age > g!.duree - 0.2 && !e.l[lui].geste) c[lui].geste = 'sprawl'; }
    evs.push(...avancer(e, pas, c, () => 0.5)); X.S.montrer(e, pas);
    images.push({ t, c: X.corps(), cle: [X.voulues[0].cle, X.voulues[1].cle], phase: e.phase });
  }
  return { e, evs, images, pas, qui, lui };
}
const pire = (v: ReturnType<typeof jouer>) => {
  let w = { cm: 0, ou: '', t: 0, cle: '' }, s = { ms: 0, ou: '', t: 0, cle: '' };
  v.images.forEach((x, i) => { const a = traverse(x.c[0], x.c[1]); if (a.cm > w.cm) w = { ...a, t: x.t, cle: x.cle.join(' / ') }; if (i) for (const j of [0, 1]) { const b = ecartMax(v.images[i - 1].c[j], x.c[j]), ms = b.cm / 100 / v.pas; if (ms > s.ms) s = { ms, ou: `${j} ${b.nom}`, t: x.t, cle: x.cle.join(' / ') }; } });
  return { w, s };
};

const cles = (v: ReturnType<typeof jouer>) => v.images.map((x) => x.cle[v.qui]).filter((x, i, l) => x !== l[i - 1]);
/** De combien le pied de la jambe tenue est entre les jambes de l'autre : ses deux pieds de part et d'autre, vus de face. */
function entreLesJambes(v: ReturnType<typeof jouer>, x: Image): boolean {
  const a = x.c[v.qui], d = x.c[v.lui], de = (c: Corps, n: string) => c.b.find((b) => b.nom === n)!, dir = { x: d.bassin.x - a.bassin.x, z: d.bassin.z - a.bassin.z }, l = Math.hypot(dir.x, dir.z);
  const cote = (p: ArrayLike<number>) => ((p[0] - a.bassin.x) * dir.z - (p[2] - a.bassin.z) * dir.x) / l, [g, dr] = ['Gauche', 'Droit'].map((c) => cote(de(a, `pied${c}`).a)), tenu = ['Gauche', 'Droit'].map((c) => de(d, `pied${c}`).a).sort((p, q) => q[1] - p[1])[0];
  return tenu[1] > 0.3 && cote(tenu) > Math.min(g, dr) && cote(tenu) < Math.max(g, dr);
}

test('il entre dans les jambes, puis reste debout, la jambe de l’autre entre les siennes, jusqu’à ce qu’on lâche', () => {
  for (const qui of [0, 1] as const) for (const d of [1.7, 1.2]) for (const pas of [1 / 60, 1 / 30]) {
    const v = jouer({ d, qui, pas, cap: qui ? 2.3 : 0.4, duree: 7 }), nom = `lutteur ${qui}, à ${d} m, ${Math.round(1 / pas)} images/s`;
    assert.deepEqual(cles(v), ['garde-base', 'elan-controle-jambe', 'jambe-tenue', 'garde-base'], nom);
    const de = v.images.findIndex((x) => x.cle[qui] === 'jambe-tenue'), tenue = v.images.filter((x) => x.cle[qui] === 'jambe-tenue' && x.t > v.images[de].t + 1.1), haut = (x: Image) => x.c[qui].bassin.y;
    assert.ok(tenue.length > 60, nom); assert.ok(Math.min(...v.images.map(haut)) < Math.min(...tenue.map(haut)) - 0.15, `${nom} : il descend chercher la jambe, puis se relève`);
    for (const x of tenue) assert.ok(entreLesJambes(v, x), `${nom} : la jambe n'est pas entre les siennes à ${x.t.toFixed(2)} s`);
  }
});

test('Single leg et Impact partent de la jambe tenue, sans repasser par la garde ; l’Impact le soulève et porte son nom', () => {
  for (const qui of [0, 1] as const) for (const apres of [0, 1.5]) {
    const cap = qui ? 2.3 : 0.4, s = jouer({ suite: 'simple-jambe', qui, apres, cap }), i = jouer({ suite: 'double-jambe', qui, apres, cap });
    assert.deepEqual(cles(s).slice(1, 4), ['elan-controle-jambe', 'jambe-tenue', `scene-simple-jambe-ventre-reussie-${qui}`]); assert.equal(s.e.score[qui], 2);
    assert.deepEqual(cles(i).slice(1, 5), ['elan-controle-jambe', 'jambe-tenue', `scene-double-jambe-soulevee-reussie-${qui}`, 'sol']); assert.equal(i.e.score[qui], 4);
    // Soulevé : les deux pieds de l'autre quittent le tapis, celui qui l'a pris est debout.
    assert.ok(i.images.some((x) => x.cle[qui].startsWith('scene') && x.c[qui].bassin.y > 0.7 && ['Gauche', 'Droit'].every((c) => x.c[i.lui].b.find((b) => b.nom === `pied${c}`)!.a[1] > 0.35)), 'soulevé');
  }
  const S = { action: 'double-jambe', version: 'reussie' as const, titre: 'Impact 2 jambes' };
  for (const c of [undefined, CHOIX_ESSAI]) { assert.equal(nomVu(c, 'reflexe', { ...S, tenue: true }, S.titre), 'Double jambe soulevée'); assert.equal(clipChoisi(c, 'reflexe', { ...S, tenue: true, version: 'bloquee' }), null); }
  assert.equal(clipChoisi(undefined, 'reflexe', S), null, 'une double jambe lancée de loin ne change pas');
});

test('l’Impact depuis la jambe tenue se défend au Sprawl ; dégagé ou défendu, ils reviennent en garde', () => {
  const v = jouer({ suite: 'double-jambe', sprawl: true }); assert.deepEqual(v.e.score, [0, 0]); assert.deepEqual(cles(v).slice(2), ['jambe-tenue', 'scene-double-jambe-bloquee-0', 'garde-base']);
  assert.deepEqual(cles(jouer({ degage: 1.4, duree: 5 })).slice(1), ['elan-controle-jambe', 'jambe-tenue', 'garde-base']);
});

test('ni membre qui claque, ni corps qui se traversent, dans aucun de ces enchaînements', () => {
  const cas: Parameters<typeof jouer>[0][] = [{}, { marche: true }, { suite: 'simple-jambe' }, { suite: 'simple-jambe', apres: 0 }, { suite: 'double-jambe' }, { suite: 'double-jambe', apres: 0 }, { suite: 'double-jambe', sprawl: true }, { degage: 1.4 }, { degage: 0.1 }];
  for (const o of cas) for (const qui of [0, 1] as const) for (const pas of [1 / 60, 1 / 30]) {
    const v = jouer({ ...o, qui, pas, cap: qui ? 2.3 : 0.4, duree: o.marche ? 3 : 8 }), p = pire(v), nom = `${JSON.stringify(o)} lutteur ${qui} à ${Math.round(1 / pas)} images/s`;
    assert.ok(p.w.cm <= 3.2, `${nom} : ${p.w.ou} de ${p.w.cm.toFixed(1)} cm à ${p.w.t.toFixed(2)} s (${p.w.cle})`);
    // Single leg demandée à peine la jambe attrapée : il se relève et la monte dans le même élan, un avant-bras va plus vite.
    assert.ok(p.s.ms < (o.apres === 0 ? 14.5 : 10.5), `${nom} : ${p.s.ou} à ${p.s.ms.toFixed(1)} m/s à ${p.s.t.toFixed(2)} s (${p.s.cle})`);
  }
});
