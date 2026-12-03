// Questions de JARVIS à l'administrateur (03/12/2026) : lecture et réponse dans Firestore (questionsJarvis/),
// réservées à l'administrateur par les règles. Règles communes : functions/src/questions-jarvis-regles.ts.

import { FIREBASE, connexion } from './firebase';
import { type QuestionJarvis, type StatutQuestion, STATUTS_QUESTION } from '../../functions/src/questions-jarvis-regles';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
type Valeur = { stringValue?: string; integerValue?: string; nullValue?: null; booleanValue?: boolean; timestampValue?: string; arrayValue?: { values?: { stringValue?: string }[] } };

export function lireQuestion(nom: string, f: Record<string, Valeur>): QuestionJarvis | null {
  const statut = f.statut?.stringValue as StatutQuestion | undefined;
  if (!statut || !STATUTS_QUESTION.includes(statut)) return null;
  const t = (k: string) => f[k]?.stringValue ?? '';
  const n = f.reponseChoix?.integerValue;
  return {
    id: nom.split('/').pop() ?? '', signalement: t('signalement'), titre: t('titre'), question: t('question'),
    choix: (f.choix?.arrayValue?.values ?? []).map((v) => v.stringValue ?? '').filter(Boolean), statut,
    reponseChoix: n === undefined ? null : Number(n), reponseTexte: t('reponseTexte'), resultat: t('resultat'), version: t('version'),
    creee: Date.parse(f.creee?.timestampValue ?? '') || 0, vu: f.vu?.booleanValue === true,
  };
}

// Les questions récentes (toutes, les plus récentes d'abord).
export async function lireQuestions(): Promise<QuestionJarvis[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'questionsJarvis' }], orderBy: [{ field: { fieldPath: 'creee' }, direction: 'DESCENDING' }], limit: 40 } }),
  });
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  return ((await r.json()) as { document?: { name: string; fields?: Record<string, Valeur> } }[]).flatMap((x) => {
    const q = x.document ? lireQuestion(x.document.name, x.document.fields ?? {}) : null;
    return q ? [q] : [];
  });
}

async function ecrire(id: string, fields: Record<string, Valeur>, heure?: string): Promise<boolean> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:commit`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ writes: [{
      update: { name: `${RACINE}/questionsJarvis/${id}`, fields }, updateMask: { fieldPaths: Object.keys(fields) },
      currentDocument: { exists: true }, ...(heure ? { updateTransforms: [{ fieldPath: heure, setToServerValue: 'REQUEST_TIME' }] } : {}),
    }] }),
  }).catch(() => null);
  return !!r?.ok;
}

// Réponse de Corentin (choix, ou AUTRE = -1 avec son texte). Modifiable tant que JARVIS ne l'a pas prise.
export const repondreQuestion = (id: string, choix: number, texte: string) =>
  ecrire(id, { statut: { stringValue: 'repondu' }, reponseChoix: { integerValue: String(choix) }, reponseTexte: { stringValue: texte } }, 'reponduLe');

// Modification en ligne vue par Corentin : la fenêtre ne revient plus.
export const marquerVue = (id: string) => ecrire(id, { vu: { booleanValue: true } });
