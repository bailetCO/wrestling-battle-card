// Tableau de bord des abandons (point 18, 28/11/2026), sans affichage : calcule, à partir des fiches de
// parcours anonymes (statistiques de la bêta), où et quand les joueurs arrêtent de jouer.
// Fiches utilisées (champ `evenement`, détails dans `valeur`) :
// - « ouverture » (une par jour d'ouverture du jeu) : « j3|q14|n4|s2 » = 3e jour depuis l'arrivée
//   (0 = premier jour), quête 14 de l'Histoire en cours, niveau de compte 4, 2 jours sur cette quête ;
// - « depart » (jeu mis en arrière-plan ou fermé) : « collection|420 » = écran, secondes de jeu ;
// - « quete_passee » : identifiant de la quête passée.

export interface FicheLue { uid: string; jour: string; evenement: string; valeur: string }

export interface Ouverture { j: number; q: number; n: number; s: number }
export function lireOuverture(v: string): Ouverture | null {
  const m = /^j(\d+)\|q(\d+)\|n(\d+)\|s(\d+)$/.exec(v);
  return m ? { j: Number(m[1]), q: Number(m[2]), n: Number(m[3]), s: Number(m[4]) } : null;
}
export const valeurOuverture = (o: Ouverture) => `j${o.j}|q${o.q}|n${o.n}|s${o.s}`;

const JOUR_MS = 86_400_000;
const date = (j: string) => Date.UTC(Number(j.slice(0, 4)), Number(j.slice(5, 7)) - 1, Number(j.slice(8, 10)));
const compter = <K>(m: Map<K, number>, k: K, n = 1) => m.set(k, (m.get(k) ?? 0) + n);
const trier = <K>(m: Map<K, number>) => [...m].sort((a, b) => b[1] - a[1]);

export interface Tableau {
  joueurs: number;
  retours: { jours: number; revenus: number; possibles: number }[]; // revenus au jour J ou après, parmi ceux arrivés il y a au moins J jours
  arretes: number; // joueurs sans ouverture depuis `inactifApres` jours
  quetesArret: [number, number][]; // quête en cours au dernier passage des joueurs arrêtés → nombre
  quetesActuelles: [number, number][]; // quête en cours de tous les joueurs (dernier passage)
  quetesLentes: { q: number; jours: number; joueurs: number }[]; // jours passés en moyenne sur chaque quête
  quetesPassees: [string, number][];
  ecransDepart: [string, number][];
  sessionMoyenne: number; // secondes
}

export function analyser(fiches: FicheLue[], aujourdhui: string, inactifApres = 7): Tableau {
  const parJoueur = new Map<string, { arrivee: number; dernier: number; maxJ: number; q: number; jour: number }>();
  const lent = new Map<number, Map<string, number>>(); // quête → joueur → jours max passés dessus
  const passees = new Map<string, number>(), ecrans = new Map<string, number>();
  let sessions = 0, duree = 0;
  for (const f of fiches) {
    if (f.evenement === 'ouverture') {
      const o = lireOuverture(f.valeur);
      if (!o) continue;
      const t = date(f.jour);
      const p = parJoueur.get(f.uid) ?? { arrivee: t - o.j * JOUR_MS, dernier: -Infinity, maxJ: 0, q: o.q, jour: -Infinity };
      p.arrivee = Math.min(p.arrivee, t - o.j * JOUR_MS);
      p.maxJ = Math.max(p.maxJ, o.j);
      if (t >= p.dernier) { p.dernier = t; p.q = o.q; }
      parJoueur.set(f.uid, p);
      const m = lent.get(o.q) ?? new Map<string, number>();
      m.set(f.uid, Math.max(m.get(f.uid) ?? 0, o.s));
      lent.set(o.q, m);
    } else if (f.evenement === 'depart') {
      const [ecran, s] = f.valeur.split('|');
      compter(ecrans, ecran || 'menu');
      if (Number(s) > 0) { sessions++; duree += Number(s); }
    } else if (f.evenement === 'quete_passee') compter(passees, f.valeur);
  }
  const auj = date(aujourdhui);
  const joueurs = [...parJoueur.values()];
  const retours = [1, 7, 30].map((jours) => {
    const possibles = joueurs.filter((p) => auj - p.arrivee >= jours * JOUR_MS);
    return { jours, possibles: possibles.length, revenus: possibles.filter((p) => p.maxJ >= jours).length };
  });
  const arretes = joueurs.filter((p) => auj - p.dernier >= inactifApres * JOUR_MS);
  const qArret = new Map<number, number>(), qActu = new Map<number, number>();
  for (const p of arretes) compter(qArret, p.q);
  for (const p of joueurs) compter(qActu, p.q);
  const quetesLentes = [...lent].map(([q, m]) => ({ q, joueurs: m.size, jours: Math.round(([...m.values()].reduce((a, b) => a + b, 0) / m.size) * 10) / 10 }))
    .sort((a, b) => b.jours - a.jours || b.joueurs - a.joueurs);
  return {
    joueurs: joueurs.length, retours, arretes: arretes.length,
    quetesArret: trier(qArret), quetesActuelles: [...qActu].sort((a, b) => a[0] - b[0]),
    quetesLentes, quetesPassees: trier(passees), ecransDepart: trier(ecrans),
    sessionMoyenne: sessions ? Math.round(duree / sessions) : 0,
  };
}

// ---------- Lecture en ligne (administrateur seulement) ----------

import { FIREBASE, connexion } from './firebase';

export class PasAdmin extends Error { constructor(public uid: string) { super('pas administrateur'); } }

// Lit les fiches de parcours utiles (au plus `limite`). PasAdmin : le compte n'a pas le droit de les lire.
export async function lireFiches(limite = 20_000, evenements: readonly string[] = ['ouverture', 'depart', 'quete_passee']): Promise<FicheLue[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'stats' }],
      where: { fieldFilter: { field: { fieldPath: 'evenement' }, op: 'IN', value: { arrayValue: { values: evenements.map((x) => ({ stringValue: x })) } } } },
      select: { fields: ['uid', 'jour', 'evenement', 'valeur'].map((fieldPath) => ({ fieldPath })) },
      limit: limite,
    } }),
  });
  if (r.status === 403) throw new PasAdmin(s.uid);
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  type Doc = { fields?: Record<string, { stringValue?: string }> };
  return ((await r.json()) as { document?: Doc }[]).flatMap((x) => {
    const f = x.document?.fields;
    return f ? [{ uid: f.uid?.stringValue ?? '', jour: f.jour?.stringValue ?? '', evenement: f.evenement?.stringValue ?? '', valeur: f.valeur?.stringValue ?? '' }] : [];
  });
}
