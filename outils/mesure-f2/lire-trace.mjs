// WBC-11 (gel de départ du Tapis Libre, 22/12/2026) : lit une trace Chrome de `TRACE=1 node outils/mesure-f2/mesurer.mjs …`
// et liste les longues tâches (plus de SEUIL ms, 50 par défaut) du fil principal de la page et de la carte graphique, avec ce
// qu'elles font (temps propre de chaque étape, les fonctions du jeu les plus lentes). Les temps sont comptés depuis le repère
// « wbc:tapis-garde » (la première image de la garde) quand la trace l'a.
//   node outils/mesure-f2/lire-trace.mjs <passage-N-trace.json> [seuil-ms]
import { readFileSync } from 'node:fs';

const [FICHIER, SEUIL = '50'] = process.argv.slice(2);
if (!FICHIER) { console.error('Usage : node outils/mesure-f2/lire-trace.mjs <trace.json> [seuil-ms]'); process.exit(1); }
const brut = JSON.parse(readFileSync(FICHIER, 'utf8')), evs = Array.isArray(brut) ? brut : brut.traceEvents;
const fils = new Map();
for (const e of evs) if (e.ph === 'M' && e.name === 'thread_name') fils.set(`${e.pid}:${e.tid}`, e.args.name);
const marques = evs.filter((e) => typeof e.name === 'string' && e.name.startsWith('wbc:') && (e.ph === 'R' || e.ph === 'I' || e.ph === 'i' || e.ph === 'b' || e.ph === 'n'));
const ref = marques.find((m) => m.name === 'wbc:tapis-garde')?.ts ?? 0, r = (us) => `${((us - ref) / 1e6).toFixed(3)} s`;
console.log(`Trace ${FICHIER} · ${evs.length} événements · repères : ${[...new Set(marques.map((m) => `${m.name} ${r(m.ts)}`))].join(' · ') || 'aucun'}\n`);

const VISES = ['CrRendererMain', 'CrGpuMain', 'VizCompositorThread', 'Compositor'];
const parFil = new Map();
for (const e of evs) {
  if (e.ph !== 'X' || typeof e.dur !== 'number') continue;
  const nom = fils.get(`${e.pid}:${e.tid}`);
  if (!nom || !VISES.includes(nom)) continue;
  const cle = `${nom} (${e.pid}:${e.tid})`;
  (parFil.get(cle) ?? parFil.set(cle, []).get(cle)).push(e);
}
const TACHES = /^(RunTask|ThreadControllerImpl::RunTask|ThreadPool_RunTask|TaskQueueManager::ProcessTaskFromWorkQueue)$/;
for (const [fil, liste] of parFil) {
  liste.sort((a, b) => a.ts - b.ts || b.dur - a.dur);
  // Une tâche peut en contenir une autre du même genre (RunTask dans ThreadControllerImpl::RunTask) : on garde la plus large.
  const longues = liste.filter((e) => TACHES.test(e.name) && e.dur > Number(SEUIL) * 1000)
    .filter((e, i, l) => !l.some((p, j) => j !== i && p.ts <= e.ts && p.ts + p.dur >= e.ts + e.dur && (p.dur > e.dur || j < i)));
  if (!longues.length) continue;
  console.log(`== ${fil} : ${longues.length} tâche(s) de plus de ${SEUIL} ms`);
  for (const t of longues) {
    const fin = t.ts + t.dur, dedans = liste.filter((e) => e !== t && e.ts >= t.ts && e.ts + e.dur <= fin);
    // Le temps propre de chaque étape : sa durée moins celle des étapes qu'elle contient (une pile, dans l'ordre du temps).
    const propre = new Map(), pile = [], fonctions = new Map();
    const fermer = (x) => { propre.set(x.name, (propre.get(x.name) ?? 0) + x.reste); };
    for (const e of dedans) {
      while (pile.length && pile.at(-1).ts + pile.at(-1).dur <= e.ts) fermer(pile.pop());
      if (pile.length) pile.at(-1).reste -= e.dur;
      pile.push({ ...e, reste: e.dur });
      if (e.name === 'FunctionCall' && e.args?.data) {
        const d = e.args.data, cle = `${d.functionName || '(anonyme)'} ${String(d.url ?? '').split('/').pop()}:${d.lineNumber ?? '?'}`;
        fonctions.set(cle, (fonctions.get(cle) ?? 0) + e.dur);
      }
    }
    while (pile.length) fermer(pile.pop());
    // Les étapes de premier niveau ; deux étapes de mêmes bornes : la première compte, la seconde est dedans (relecture du 23/12).
    const sous = dedans.filter((e, i) => !dedans.some((p, j) => j !== i && p.ts <= e.ts && p.ts + p.dur >= e.ts + e.dur
      && (p.dur > e.dur || p.ts < e.ts || j < i))).reduce((s, e) => s + e.dur, 0);
    propre.set('(dans la tâche, hors étapes notées)', t.dur - sous);
    const top = [...propre].filter(([, us]) => us > 1000).sort((a, b) => b[1] - a[1]).slice(0, 12);
    console.log(`  ${r(t.ts)} · ${(t.dur / 1000).toFixed(1)} ms`);
    for (const [nom, us] of top) console.log(`      ${(us / 1000).toFixed(1).padStart(7)} ms  ${nom}`);
    const fs = [...fonctions].sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (fs.length) console.log(`      fonctions : ${fs.map(([k, us]) => `${k} ${(us / 1000).toFixed(1)} ms`).join(' · ')}`);
  }
  console.log('');
}
