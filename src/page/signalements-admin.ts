// Signalements des joueurs vus par l'administrateur (tableau de bord, 02/12/2026) : lecture et suivi.
// Écrits par le serveur (fonction « signaler ») ; JARVIS les lit par sa propre porte (fonction « signalements »).

import { FIREBASE, connexion } from './firebase';
import { THEMES_SIGNALEMENT, type StatutSignalement } from '../../functions/src/signalements-regles';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
type Champs = Record<string, { stringValue?: string; bytesValue?: string; timestampValue?: string; booleanValue?: boolean }>;

export interface SignalementVu {
  id: string; statut: StatutSignalement; theme: string; texte: string; pseudo: string; version: string; ecranJeu: string;
  appareil: string; ecran: string; envoye: number; note: string; email: string; capture: string | null; capture2: string | null; compte: boolean;
}

export const nomTheme = (id: string) => THEMES_SIGNALEMENT.find((t) => t.id === id)?.nom ?? id;

export function lireSignalement(nom: string, f: Champs): SignalementVu | null {
  const statut = f.statut?.stringValue as StatutSignalement | undefined;
  if (!statut || !['nouveau', 'en-cours', 'traite'].includes(statut)) return null;
  const t = (k: string) => f[k]?.stringValue ?? '';
  return {
    id: nom.split('/').pop() ?? '', statut, theme: t('theme'), texte: t('texte'), pseudo: t('pseudo'), version: t('version'), ecranJeu: t('ecranJeu'),
    appareil: t('appareil'), ecran: t('ecran'), envoye: Date.parse(f.envoye?.timestampValue ?? '') || 0, note: t('note'), email: t('email'),
    capture: f.capture?.bytesValue ?? null, capture2: f.capture2?.bytesValue ?? null, compte: f.compte?.booleanValue === true,
  };
}

// Les signalements à traiter (nouveaux et en cours), les plus récents d'abord.
export async function lireSignalements(): Promise<SignalementVu[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'signalements' }], where: { fieldFilter: { field: { fieldPath: 'statut' }, op: 'IN', value: { arrayValue: { values: [{ stringValue: 'nouveau' }, { stringValue: 'en-cours' }] } } } }, limit: 30 } }),
  });
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  const l = ((await r.json()) as { document?: { name: string; fields?: Champs } }[]).flatMap((x) => {
    const v = x.document ? lireSignalement(x.document.name, x.document.fields ?? {}) : null;
    return v ? [v] : [];
  });
  return l.sort((a, b) => b.envoye - a.envoye);
}

export async function suivreSignalement(id: string, statut: StatutSignalement, note: string): Promise<boolean> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}/signalements/${encodeURIComponent(id)}?updateMask.fieldPaths=statut&updateMask.fieldPaths=note&currentDocument.exists=true`, {
    method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ fields: { statut: { stringValue: statut }, note: { stringValue: note.slice(0, 500) } } }),
  }).catch(() => null);
  return !!r?.ok;
}
