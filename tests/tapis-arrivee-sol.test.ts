// De la prise au sol, d'un seul tenant (Corentin, 24/12/2026 : « l'enchaînement des prises ») : la vraie scène, jouée sans écran. Une fois
// l'autre tombé, les corps vont à leur position au sol sans se traverser ni sauter ; un soulevé bloqué ne ramène plus l'attaquant en arrière.
import { ecartMax, lancerSansEcran, traverse, type Corps } from './scene-sans-ecran';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { empruntDe, placesEmprunt } from '../src/moteur/emprunt';
import { arriveeSol } from '../src/moteur/raccords';
import { cheminScene } from '../src/moteur/sol-positions';
import { InviteLibre, encoderLigne, lisserPlaces, miroir, type Places } from '../src/moteur/tapis-libre-ligne';
import { attaqueDe, avancer, bassinsEnDirect, chuteDe, clipPour, horlogeScene, placesScene, tapisNeuf, type EtatTapis, type Mode, type Scene } from '../src/moteur/tapis-libre';

const C = REGLES.combat3d.tapisLibre, K = C.raccords, RIEN = { x: 0, z: 0 };
const { S, corps, voulues } = await lancerSansEcran();
type Issue = 'reussie' | 'bloquee' | 'ecrasee' | 'contree';
const TIRAGE: Record<Issue, number[]> = { reussie: [0], bloquee: [0.9999, 0.9], ecrasee: [0.9999, 0.3], contree: [0.9999, 0] };
interface Vu { scene: Scene; e: EtatTapis; arrive: ReturnType<typeof arriveeSol>; sol: EtatTapis['sol']; images: { t: number; phase: string; tClip: number; c: [Corps, Corps]; x: number[] }[] }
/** Le lutteur 1 lance `id`, qui finit en `issue` ; on garde chaque image depuis le début de la prise jusqu'à `apres` secondes après elle. */
function jouer(id: string, issue: Issue, o: { S?: typeof S; corps?: typeof corps; mode?: Mode; pas?: number; apres?: number; grande?: boolean; cap?: number } = {}): Vu {
  const { mode = 'libre', pas = 1 / 60, apres = 1.6, cap = 0.4 } = o, scene = o.S ?? S, lire = o.corps ?? corps, d = attaqueDe(id)!.famille === 'jambes' ? 1.5 : 1.3, e = tapisNeuf({ mode, sol: true });
  e.l[0].pos = { x: (-d / 2) * Math.cos(cap), z: (-d / 2) * Math.sin(cap) }; e.l[1].pos = { x: (d / 2) * Math.cos(cap), z: (d / 2) * Math.sin(cap) }; if (o.grande) e.l[0].grande = 100;
  if (id === 'ceinture-arriere' || mode === 'reflexe') { e.l[1].ouvert = 9; e.l[1].dos = id === 'ceinture-arriere'; e.l[1].ouvertPar = 'controle-nuque'; }
  scene.recommencer(); const v: Vu = { scene: null as unknown as Scene, e, arrive: null, sol: null, images: [] }; let lance = false, fin = -1;
  for (let t = pas; t < 14; t += pas) {
    const g = e.l[0].geste, file = g && attaqueDe(g.id) && g.age + pas >= g.duree ? (mode === 'reflexe' ? [issue === 'reussie' ? 0.9999 : 0] : [...TIRAGE[issue]]) : [];
    avancer(e, pas, [{ ...RIEN, ...(!lance && t > 0.8 ? { geste: id } : {}) }, RIEN], () => (file.length ? file.shift()! : 0.5)); if (e.l[0].geste) lance = true;
    if (e.scene) { v.scene ??= { ...e.scene }; v.arrive ??= arriveeSol(e); } else if (v.scene && fin < 0) { fin = t; v.sol = structuredClone(e.sol); }
    scene.montrer(e, pas); const s = e.scene; if (v.scene) v.images.push({ t, phase: e.phase, tClip: s ? horlogeScene(s.action, s.version, s.age, s.de, s.jusqua, s.lent !== false).tClip : 99, c: lire(), x: e.l.map((l) => l.pos.x) });
    if (fin > 0 && t > fin + apres) return v;
  }
  assert.fail(`${id} ${issue} : la prise n'a pas eu lieu`);
}
const AU_SOL: [string, Issue, Mode?][] = [...Object.keys(C.attaques).map((id): [string, Issue] => [id, 'reussie']), ['simple-jambe', 'ecrasee'], ['double-jambe', 'ecrasee'], ...C.contres.map((id): [string, Issue] => [id, 'contree']), ['double-jambe', 'reussie', 'reflexe'], ['tour-de-hanche', 'reussie', 'reflexe'], ['bras-roule', 'reussie', 'reflexe'], ['tour-de-hanche', 'reussie', 'folk']];

test('une fois tombés, ils vont à leur position au sol sans se traverser ni sauter, à toutes les cadences', () => {
  for (const [id, issue, mode] of AU_SOL) for (const pas of [1 / 60, 1 / 47, 1 / 30]) {
    const v = jouer(id, issue, { mode, pas }), chute = chuteDe(v.scene.action, v.scene.version)!, nom = `${id} ${issue} ${mode ?? ''} à ${Math.round(1 / pas)} images/s`; let avant: [Corps, Corps] | null = null;
    assert.equal(v.scene.version, issue, nom);
    for (const x of v.images) if (x.tClip > chute + 0.15) {
      const w = traverse(x.c[0], x.c[1]); assert.ok(w.cm <= 3.2, `${nom} : ${w.ou} se traversent de ${w.cm.toFixed(1)} cm`);
      // Aucun bout du corps plus vite que 9 m/s : au-delà, on voit un membre claquer.
      if (avant) for (const j of [0, 1]) { const s = ecartMax(avant[j], x.c[j]); assert.ok(s.cm / 100 / pas < 9, `${nom} : ${s.nom} à ${(s.cm / 100 / pas).toFixed(1)} m/s`); }
      avant = x.c;
    }
  }
});

test('chaque prise qui finit au sol a son instant réglé ; ce qu’on montre d’avance est bien le sol des règles', () => {
  for (const [id, issue, mode] of [...AU_SOL, ['arrache', 'reussie', 'libre']] as typeof AU_SOL) {
    const v = jouer(id, issue, { mode, apres: 0.1, grande: id === 'arrache' && mode === 'libre' }); assert.ok(K.arrivee[`${v.scene.action}|${v.scene.version}`] !== undefined, `${v.scene.action} ${v.scene.version}`);
    assert.ok(v.arrive && v.sol, `${id} ${issue}`); assert.equal(v.arrive.dessus, v.sol.dessus);
    const a = v.arrive.corps, b = v.sol.corps!; if (b.mouv) b.mouv = null; // (sur le dos en Réflexe : il roule tout de suite)
    assert.equal(a.pos, b.pos); assert.equal(a.place.cote, b.place.cote); for (const n of ['x', 'z', 'cap'] as const) assert.ok(Math.abs(a.place[n] - b.place[n]) < 0.02, `${id} ${issue} : ${n}`);
  }
});

test('hors du tapis, ou sans combat au sol : la prise va au bout de sa scène, comme avant', () => {
  const e = tapisNeuf({ mode: 'libre' }), v = jouer('tour-de-hanche', 'reussie', { apres: 0 }), s = { ...v.scene, age: v.scene.duree - 0.05 };
  assert.ok(arriveeSol({ phase: 'scene', scene: s, solActif: true })); assert.equal(arriveeSol({ phase: 'scene', scene: { ...s, hors: true }, solActif: true }), null);
  assert.equal(arriveeSol({ phase: 'scene', scene: s, solActif: false }), null); assert.equal(arriveeSol({ phase: 'scene', scene: { ...s, age: 0 }, solActif: true }), null); assert.equal(arriveeSol(e), null);
});

test('un soulevé bloqué : il serre, tire, lâche et recule ; personne ne saute en arrière, et il finit là où les règles le mettent', () => {
  // Les limites sont celles des autres prises bloquées, mesurées le 25/12/2026 : bassin jusqu'à 3,7 m/s, membres jusqu'à 10,8 m/s.
  for (const pas of [1 / 60, 1 / 47, 1 / 30]) for (const cap of [0.4, 2]) {
    const v = jouer('souleve', 'bloquee', { pas, cap, apres: 1 }), s = v.scene; assert.equal(empruntDe(s), 'souleve'); let avant: [Corps, Corps] | null = null;
    for (const x of v.images) { if (avant) for (const j of [0, 1]) { const w = ecartMax(avant[j], x.c[j]); assert.ok(w.cm / 100 / pas < 7.5, `${w.nom} à ${(w.cm / 100 / pas).toFixed(1)} m/s`); assert.ok(avant[j].bassin.distanceTo(x.c[j].bassin) / pas < 3.7, 'le bassin saute'); } const w = traverse(x.c[0], x.c[1]); assert.ok(w.cm <= 3.2, `${w.ou} : ${w.cm.toFixed(1)} cm`); avant = x.c; }
    const fin = placesScene(s, s.duree), ici = placesEmprunt({ ...s, age: s.duree }).places; for (const j of [0, 1]) assert.ok(Math.hypot(fin[j].x - ici[j].x, fin[j].z - ici[j].z) < 1e-6);
  }
});

test('le bord pendant un soulevé bloqué : on juge les places que l’on voit (au contact), pas celles de la scène empruntée', () => {
  const { scene: s } = jouer('souleve', 'bloquee', { apres: 0 }), ecart = (age: number) => { const [a, b] = cheminScene({ ...s, age }).places; return Math.hypot(a.x - b.x, a.z - b.z); };
  assert.ok(ecart(0) < 1, `${ecart(0).toFixed(2)} m au départ`); assert.ok(ecart(K.emprunt.souleve.lacheS) < 1); assert.ok(ecart(s.duree) > 1.9); assert.equal(cheminScene(s).debout, true);
  for (const id of Object.keys(C.attaques)) assert.equal(empruntDe({ action: clipPour(id, 'reussie'), version: 'reussie', de: 0 }), null);
});

test('une provocation coupée par un geste : ses bras redescendent, ils ne claquent pas', () => {
  for (const clip of ['victoire-poings', 'victoire-bras', 'victoire-appel']) for (const suite of ['simple-jambe', 'feinte', 'snap']) for (const quand of [0.6, 0.9, 1.2]) {
    const e = tapisNeuf({ mode: 'reflexe', manuel: [true, true] }), PAS = 1 / 60; e.l[0].pos = { x: -0.7, z: 0 }; e.l[1].pos = { x: 0.7, z: 0 }; S.recommencer(); S.celebrer!(0, clip); let avant: Corps | null = null;
    for (let i = 0; i < 20; i++) { avancer(e, PAS, [RIEN, RIEN], () => 0.5); S.montrer(e, PAS); }
    avancer(e, PAS, [{ ...RIEN, geste: 'provocation' }, RIEN], () => 0.5); assert.equal(e.l[0].geste?.id, 'provocation');
    for (let t = 0; t < quand + 0.4; t += PAS) { const coupe = t >= quand && t < quand + PAS; avancer(e, PAS, [{ ...RIEN, ...(coupe ? { geste: suite } : {}) }, RIEN], () => 0.5); if (e.phase !== 'debout') break; S.montrer(e, PAS); const c = corps()[0]; if (coupe) assert.notEqual(voulues[0].cle, 'provocation'); if (avant && t >= quand) { const x = ecartMax(avant, c); assert.ok(x.cm < 32, `${clip}, ${suite} à ${quand} s : ${x.nom} de ${x.cm.toFixed(0)} cm`); } avant = c; }
  }
});

/** L'état comme l'invité le reçoit : en miroir, arrondi au millième par le vrai encodage. */
const recu = (e: EtatTapis): EtatTapis => (JSON.parse(encoderLigne({ etat: miroir(e) } as unknown as Parameters<typeof encoderLigne>[0])) as { etat: EtatTapis }).etat;
/** Joue `id` chez l'hôte et montre à l'invité ce qu'il voit : un état dix fois par seconde, les places lissées. */
function chezInvite(id: string, issue: Issue, qui: 0 | 1): { bassin: number; direct: number } {
  const e = tapisNeuf({ sol: true }), PAS = 1 / 60, d = attaqueDe(id)!.famille === 'jambes' ? 0.75 : 0.65; e.l[0].pos = { x: -d, z: 0 }; e.l[1].pos = { x: d, z: 0 }; S.recommencer();
  if (id === 'ceinture-arriere') { e.l[1 - qui].ouvert = 9; e.l[1 - qui].dos = true; e.l[1 - qui].ouvertPar = 'controle-nuque'; }
  let lance = false, vu = false, fin = -1, etat: EtatTapis | null = null, a = 0, garde: Places | null = null, avant: [Corps, Corps] | null = null, bassin = 0, i = 0; const direct = bassinsEnDirect();
  for (let t = PAS; t < 9; t += PAS, i++) {
    const g = e.l[qui].geste, file = g && attaqueDe(g.id) && g.age + PAS >= g.duree ? [...TIRAGE[issue]] : [], c: [{ x: number; z: number; geste?: string }, { x: number; z: number; geste?: string }] = [{ ...RIEN }, { ...RIEN }]; if (!lance && t > 0.8) c[qui].geste = id;
    avancer(e, PAS, c, () => (file.length ? file.shift()! : 0.5)); if (e.l[qui].geste) lance = true; if (e.scene) vu = true; else if (vu && fin < 0) fin = t;
    if (i % 6 === 0) { etat = recu(e); a = t; } const I = Object.assign(Object.create(InviteLibre.prototype) as object, { recu: etat, recuA: a, phase: 'combat' }) as unknown as { etat: (t: number) => EtatTapis }, r = I.etat(t), L = lisserPlaces(garde, r, PAS); garde = L.garde;
    S.montrer({ ...r, l: [{ ...r.l[0], pos: L.places[0] }, { ...r.l[1], pos: L.places[1] }] }, PAS); const k = corps();
    if (avant && fin > 0 && t >= fin - 0.05) for (const j of [0, 1]) bassin = Math.max(bassin, avant[j].bassin.distanceTo(k[j].bassin) / PAS); avant = k; if (fin > 0 && t > fin + 1) { assert.ok(vu); return { bassin, direct: bassinsEnDirect() - direct }; }
  }
  assert.fail(`${id} ${issue} : la prise n'a pas eu lieu`);
}
test('en ligne, chez l’invité : aucun bassin n’est calculé pendant le combat, et rien ne repart en arrière à la fin d’une prise bloquée', () => {
  for (const [id, issue] of AU_SOL.filter((x) => !x[2])) assert.equal(chezInvite(id, issue, 0).direct, 0, `${id} ${issue} : des bassins calculés en direct`);
  for (const id of Object.keys(C.attaques)) for (const qui of [0, 1] as const) { const r = chezInvite(id, 'bloquee', qui); assert.equal(r.direct, 0, id); assert.ok(r.bassin < 1.5, `${id} bloquée, attaquant ${qui} : le bassin à ${r.bassin.toFixed(1)} m/s`); }
});

test('les finitions d’une prise (option d’essai) : ni saut, ni corps qui se traversent en allant au sol', async () => {
  for (const finition of [0, 1, 2]) {
    const X = await lancerSansEcran({ couches: true, finition });
    for (const pas of [1 / 60, 1 / 30]) for (const cap of [0.4, 1.4]) {
      X.S.recommencer(); const v = jouer('simple-jambe', 'reussie', { S: X.S, corps: X.corps, pas, cap }), chute = chuteDe(v.scene.action, v.scene.version)!; let avant: [Corps, Corps] | null = null;
      for (const x of v.images) if (x.tClip > chute + 0.15) {
        const w = traverse(x.c[0], x.c[1]); assert.ok(w.cm <= 3.2, `finition ${finition} : ${w.ou} de ${w.cm.toFixed(1)} cm`);
        if (avant) for (const j of [0, 1]) { const s = ecartMax(avant[j], x.c[j]); assert.ok(s.cm / 100 / pas < 9, `finition ${finition} : ${s.nom} à ${(s.cm / 100 / pas).toFixed(1)} m/s`); } avant = x.c;
      }
    }
  }
});
