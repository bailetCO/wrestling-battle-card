// Adversaire de l'ordinateur en combat classé quand personne n'est trouvé (Corentin, 02/12/2026) : une seule
// pioche, sans priorité, entre les cartes de la collection du joueur (à son niveau atteint, sans buffs) et les
// cartes Personnage des joueurs venus dans la journée (jour de Paris).
// Chaque joueur qui a créé son lutteur dépose sa fiche (la même qu'en combat entre amis et en guerre de pôles)
// dans personnagesPublics/<uid> : { fiche, grade, jour, maj }, une fois par jour ou quand son lutteur change.

import { FIREBASE, connexion, sessionActuelle } from './firebase';
import { fichePersonnage, type FichePerso } from './personnage';
import { gradeDe, type Collection } from './collection';
import { ID_PERSONNAGE } from './personnage';
import { jourParis } from './phrases-chargement';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
export interface PersonnagePublic { uid: string; fiche: FichePerso; grade: number }
export type Tirage = { type: 'carte'; id: string } | { type: 'personnage'; p: PersonnagePublic };

// La pioche : une entrée par carte de la collection (sauf celle que joue le joueur) et par Personnage d'un autre joueur.
export function piocheOrdi(miennes: string[], idHumain: string, personnages: PersonnagePublic[], moi: string | null): Tirage[] {
  return [
    ...miennes.filter((id) => id !== idHumain).map((id): Tirage => ({ type: 'carte', id })),
    ...personnages.filter((p) => p.uid !== moi).map((p): Tirage => ({ type: 'personnage', p })),
  ];
}
export const tirer = (pioche: Tirage[], hasard: () => number): Tirage | null => (pioche.length ? pioche[Math.min(pioche.length - 1, Math.floor(hasard() * pioche.length))] : null);

const CLE = 'wbc-perso-public';
// Dépose ma fiche (une fois par jour, ou quand mon lutteur change). Un échec ne gêne jamais le jeu.
export async function publierMonPersonnage(c: Collection, maintenant = Date.now()) {
  const fiche = fichePersonnage(c.personnage, c.coach);
  if (!fiche) return;
  const grade = gradeDe(c, ID_PERSONNAGE);
  const jour = jourParis(maintenant);
  const signature = JSON.stringify({ fiche, grade, jour });
  try { if (localStorage.getItem(CLE) === signature) return; } catch { /* navigation privée */ }
  try {
    const s = await connexion();
    const liste = (l: string[]) => ({ arrayValue: { values: l.map((x) => ({ stringValue: x })) } });
    const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:commit`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ writes: [{ update: { name: `${RACINE}/personnagesPublics/${s.uid}`, fields: {
        fiche: { mapValue: { fields: { s: { stringValue: fiche.s }, n: { stringValue: fiche.n }, a: liste(fiche.a), d: liste(fiche.d), no: { stringValue: fiche.no.slice(0, 16) } } } },
        grade: { integerValue: String(grade) }, jour: { stringValue: jour },
      } }, updateTransforms: [{ fieldPath: 'maj', setToServerValue: 'REQUEST_TIME' }] }] }),
    });
    if (r.ok) try { localStorage.setItem(CLE, signature); } catch { /* navigation privée */ }
  } catch { /* pas de réseau : on réessaiera */ }
}

type V = { stringValue?: string; integerValue?: string; arrayValue?: { values?: { stringValue?: string }[] }; mapValue?: { fields?: Record<string, V> } };
export function lirePersonnagePublic(nom: string, f: Record<string, V> | undefined): PersonnagePublic | null {
  const x = f?.fiche?.mapValue?.fields;
  if (!x) return null;
  const l = (v?: V) => (v?.arrayValue?.values ?? []).map((y) => y.stringValue ?? '').filter(Boolean);
  const fiche = { s: x.s?.stringValue ?? '', n: x.n?.stringValue ?? '', a: l(x.a), d: l(x.d), no: x.no?.stringValue ?? '' } as FichePerso;
  if (!fiche.s || !fiche.n || !fiche.a.length) return null;
  return { uid: nom.split('/').pop() ?? '', fiche, grade: Math.max(1, Math.min(5, Number(f?.grade?.integerValue) || 1)) };
}

// Les Personnages des joueurs venus aujourd'hui (au plus 200) ; liste vide sans réseau.
export async function personnagesDuJour(maintenant = Date.now()): Promise<PersonnagePublic[]> {
  try {
    const s = await connexion();
    const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runQuery`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'personnagesPublics' }], where: { fieldFilter: { field: { fieldPath: 'jour' }, op: 'EQUAL', value: { stringValue: jourParis(maintenant) } } }, limit: 200 } }),
    });
    if (!r.ok) return [];
    return ((await r.json()) as { document?: { name: string; fields?: Record<string, V> } }[]).flatMap((d) => {
      const p = d.document ? lirePersonnagePublic(d.document.name, d.document.fields) : null;
      return p ? [p] : [];
    });
  } catch { return []; }
}

export const monUid = () => sessionActuelle()?.uid ?? null;
