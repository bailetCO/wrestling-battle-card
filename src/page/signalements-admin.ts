// Signalements des joueurs vus par l'administrateur (tableau de bord, 02/12/2026) : lecture et suivi.
// Écrits par le serveur (fonction « signaler ») ; JARVIS les lit par sa propre porte (fonction « signalements »).

import { FIREBASE, connexion } from './firebase';
import { DECISIONS_JARVIS, NOTE_REFUS, SUJETS_AMELIORATION, THEMES_SIGNALEMENT, type DecisionJarvis, type StatutSignalement } from '../../functions/src/signalements-regles';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
type Champs = Record<string, { stringValue?: string; bytesValue?: string; timestampValue?: string; booleanValue?: boolean; arrayValue?: { values?: { stringValue?: string }[] } }>;

export interface SignalementVu {
  id: string; statut: StatutSignalement; theme: string; texte: string; pseudo: string; version: string; ecranJeu: string;
  appareil: string; ecran: string; envoye: number; note: string; email: string; capture: string | null; capture2: string | null; compte: boolean;
  sujets: string[]; combat: string;
  uid: string; admin: boolean | null; jarvis: DecisionJarvis | null; // 03/12/2026 : auteur administrateur, accord pour JARVIS
}

export const nomTheme = (id: string) => THEMES_SIGNALEMENT.find((t) => t.id === id)?.nom ?? id;
export const nomSujet = (id: string) => SUJETS_AMELIORATION.find((t) => t.id === id)?.nom ?? id;

export function lireSignalement(nom: string, f: Champs): SignalementVu | null {
  const statut = f.statut?.stringValue as StatutSignalement | undefined;
  if (!statut || !['nouveau', 'en-cours', 'traite'].includes(statut)) return null;
  const t = (k: string) => f[k]?.stringValue ?? '';
  return {
    id: nom.split('/').pop() ?? '', statut, theme: t('theme'), texte: t('texte'), pseudo: t('pseudo'), version: t('version'), ecranJeu: t('ecranJeu'),
    appareil: t('appareil'), ecran: t('ecran'), envoye: Date.parse(f.envoye?.timestampValue ?? '') || 0, note: t('note'), email: t('email'),
    capture: f.capture?.bytesValue ?? null, capture2: f.capture2?.bytesValue ?? null, compte: f.compte?.booleanValue === true,
    sujets: (f.sujets?.arrayValue?.values ?? []).map((v) => v.stringValue ?? '').filter(Boolean), combat: t('combat'),
    uid: t('uid'), admin: typeof f.admin?.booleanValue === 'boolean' ? f.admin.booleanValue : null,
    jarvis: (DECISIONS_JARVIS as string[]).includes(t('jarvis')) ? t('jarvis') as DecisionJarvis : null,
  };
}

// « Copier pour Claude » (Corentin, 02/12/2026) : tout le signalement en texte, à coller dans une discussion Claude.
// Sans l'e-mail du joueur ni les captures (la capture s'envoie à part si besoin). Dernier combat coupé à 3 000 caractères.
export const COPIE_COMBAT_MAX = 3000;
export function texteCopiePourClaude(x: SignalementVu): string {
  const combat = x.combat.length > COPIE_COMBAT_MAX ? `${x.combat.slice(0, COPIE_COMBAT_MAX)}… (coupé)` : x.combat;
  return [
    `🐞 Signalement à traiter (Wrestling Battle Card) — id ${x.id}`,
    `Statut : ${x.statut === 'nouveau' ? 'nouveau' : x.statut === 'en-cours' ? 'en cours' : 'traité'}`,
    `Thème : ${nomTheme(x.theme)}`,
    `Envoyé le : ${x.envoye ? new Date(x.envoye).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }) : '?'} (heure de Paris)`,
    `Joueur : ${x.pseudo || '?'}${x.compte ? ' (avec compte)' : ' (sans compte)'}`,
    `Version : ${x.version} · écran du jeu : ${x.ecranJeu}`,
    `Appareil : ${x.appareil} · taille d'écran : ${x.ecran}`,
    x.sujets.length ? `À améliorer selon le joueur : ${x.sujets.map(nomSujet).join(', ')}` : '',
    '', 'Commentaire du joueur :', x.texte,
    x.note ? `\nNote : ${x.note}` : '',
    combat ? `\nDernier combat :\n${combat}` : '',
    '', `Captures : ${[x.capture ? 'capture du jeu' : '', x.capture2 ? 'capture du téléphone' : ''].filter(Boolean).join(' + ') || 'aucune'} (dans le tableau de bord).`,
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n').trim();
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

// Ce que les joueurs veulent voir s'améliorer (02/12/2026) : nombre de signalements par sujet (tous statuts).
export async function compterSujets(): Promise<{ id: string; nom: string; n: number }[]> {
  const s = await connexion();
  const compter = async (id: string) => {
    const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runAggregationQuery`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: { from: [{ collectionId: 'signalements' }], where: { fieldFilter: { field: { fieldPath: 'sujets' }, op: 'ARRAY_CONTAINS', value: { stringValue: id } } } } } }),
    });
    if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
    return Number(((await r.json()) as { result?: { aggregateFields?: { n?: { integerValue?: string } } } }[])[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
  };
  const l = await Promise.all(SUJETS_AMELIORATION.map(async (t) => ({ id: t.id, nom: t.nom, n: await compter(t.id) })));
  return l.sort((a, b) => b.n - a.n);
}

// Signalement envoyé par l'administrateur lui-même (03/12/2026) : champ « admin » du serveur, ou, pour les anciens,
// envoyé depuis son propre compte. Seulement pour l'affichage : le serveur refait sa propre vérification.
export const deLAdmin = (x: Pick<SignalementVu, 'admin' | 'uid' | 'compte'>, monUid: string | undefined) =>
  x.admin ?? (x.compte && !!monUid && x.uid === monUid);

// Accord de Corentin pour JARVIS (03/12/2026). Refus : le signalement est clos avec une note polie pour le joueur.
export async function deciderPourJarvis(id: string, decision: DecisionJarvis): Promise<boolean> {
  const s = await connexion();
  const champs = decision === 'refuse'
    ? { jarvis: { stringValue: decision }, statut: { stringValue: 'traite' }, note: { stringValue: NOTE_REFUS } }
    : { jarvis: { stringValue: decision } };
  const masque = Object.keys(champs).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}/signalements/${encodeURIComponent(id)}?${masque}&currentDocument.exists=true`, {
    method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ fields: champs }),
  }).catch(() => null);
  return !!r?.ok;
}
