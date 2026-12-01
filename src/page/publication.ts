// Mise à jour du soir (01/12/2026, demande de Corentin). Voir aussi canal.ts et .github/workflows/pages.yml.
//
// Le jour, chaque fusion sur main met à jour la version de test (…/test/), réservée à l'administrateur.
// Dans le tableau de bord de la version de test, « Valider cette version » note son numéro dans Firebase
// (publication/etat). Chaque soir à 20 h (heure de Paris), GitHub publie pour tout le monde la dernière
// version validée (jeu et serveur). Rien de validé : rien ne change. « Publier maintenant » valide et
// publie tout de suite (corrections urgentes) : la fonction du serveur publierMaintenant demande à GitHub
// de lancer la publication (jeton GitHub rangé dans les secrets, voir firebase/LISEZ-MOI.md).

import { FIREBASE, connexion } from './firebase';

const DOCS = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export interface VersionPubliee { version: string; build: string }
export interface EtatPublication {
  enLigne: VersionPubliee | null; // version normale, celle des joueurs
  test: VersionPubliee | null; // version de test, la plus récente
  valide: VersionPubliee | null; // dernière version validée (publiée au prochain 20 h)
  valideLe: number; // date de la validation (ms)
}

// Même construction : les numéros (« build », début de l'identifiant du commit) se recouvrent.
export const memeBuild = (a: string | undefined, b: string | undefined) =>
  !!a && !!b && (a.startsWith(b) || b.startsWith(a)) && Math.min(a.length, b.length) >= 7;

export type Situation =
  | 'a-jour' // la version de test est déjà celle des joueurs
  | 'validee' // version de test validée : publiée ce soir à 20 h
  | 'a-valider' // version de test plus récente que celle des joueurs, pas encore validée
  | 'inconnue'; // lecture impossible

// Où en est la version de test (texte et boutons du tableau de bord).
export function situation(e: EtatPublication): Situation {
  if (!e.test) return 'inconnue';
  if (e.enLigne && memeBuild(e.test.build, e.enLigne.build)) return 'a-jour';
  if (e.valide && memeBuild(e.test.build, e.valide.build)) return 'validee';
  return 'a-valider';
}

// Lecture du document Firestore publication/etat (lisible par tous, écrit par l'administrateur).
type Champs = Record<string, { stringValue?: string; timestampValue?: string }>;
export function lireDocEtat(f: Champs | undefined): { valide: VersionPubliee | null; valideLe: number } {
  const build = f?.valide?.stringValue ?? '';
  return {
    valide: /^[0-9a-f]{7,40}$/.test(build) ? { build, version: f?.versionValide?.stringValue ?? '' } : null,
    valideLe: Date.parse(f?.valideLe?.timestampValue ?? '') || 0,
  };
}

const lireVersion = async (adresse: string): Promise<VersionPubliee | null> => {
  try {
    const r = await fetch(`${adresse}version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return null;
    const j = (await r.json()) as { version?: unknown; build?: unknown };
    return typeof j.build === 'string' ? { build: j.build, version: typeof j.version === 'string' ? j.version : '' } : null;
  } catch { return null; }
};

export async function lireEtatPublication(adresseNormale: string, adresseTest: string): Promise<EtatPublication> {
  const [enLigne, test, doc] = await Promise.all([
    lireVersion(adresseNormale), lireVersion(adresseTest),
    fetch(`https://firestore.googleapis.com/v1/${DOCS}/publication/etat`).then(async (r) => (r.ok ? ((await r.json()) as { fields?: Champs }).fields : undefined)).catch(() => undefined),
  ]);
  return { enLigne, test, ...lireDocEtat(doc) };
}

// « Valider cette version » : écrit par l'administrateur (règle Firestore publication/etat).
export async function validerVersion(v: VersionPubliee): Promise<void> {
  const s = await connexion();
  const corps = { writes: [{
    update: { name: `${DOCS}/publication/etat`, fields: { valide: { stringValue: v.build }, versionValide: { stringValue: v.version } } },
    updateTransforms: [{ fieldPath: 'valideLe', setToServerValue: 'REQUEST_TIME' }],
  }] };
  const r = await fetch(`https://firestore.googleapis.com/v1/${DOCS}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify(corps),
  }).catch(() => null);
  if (!r) throw new Error('Pas de réseau.');
  if (!r.ok) throw new Error(r.status === 403 ? 'Refusé : réservé à l\'administrateur (ou règles pas encore en ligne).' : `Erreur ${r.status}`);
}

// « Publier maintenant » : la fonction du serveur valide cette version et lance la publication.
export async function publierMaintenant(v: VersionPubliee): Promise<void> {
  const s = await connexion();
  const r = await fetch(`${FONCTIONS}/publierMaintenant`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ data: v }),
  }).catch(() => null);
  if (!r) throw new Error('Impossible de joindre le serveur (pas de réseau ?).');
  const rep = (await r.json().catch(() => ({}))) as { result?: unknown; error?: { message?: string } };
  if (!r.ok || !rep.result) throw new Error(rep.error?.message ?? (r.status === 404 ? 'La fonction « publierMaintenant » n\'est pas encore en ligne (elle le sera après la prochaine publication du soir).' : `Erreur ${r.status}`));
}
