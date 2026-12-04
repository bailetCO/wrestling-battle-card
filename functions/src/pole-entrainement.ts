// Entraînement du jour et Stage de la semaine du pôle (étape 6, 04/12/2026) : points des membres et récompenses.
// Règles communes au jeu : src/page/entrainement-pole.ts. Une fiche par pôle et par quête :
// entrainementsPole/<pôle>_<jour ou lundi de la semaine>_<j|s>, lisible par les joueurs connectés, écrite par le
// serveur seulement. Les points arrivent par l'action « progresPole » de la fonction « clan » (et les dons, comptés
// directement par le serveur) ; la tâche « recompenserPole » règle chaque quête finie juste après minuit.

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, getFirestore, type DocumentReference, type Transaction } from 'firebase-admin/firestore';
import { OPTIONS } from './options.js';
import { ajouterCredit, type Credit } from './regles.js';
import { PSEUDO_JARVIS } from './chat-general-regles.js';
import {
  ajouterPoint, classerPole, compte, entrainementDuJour, plafondDe, recompensesPole, stageDeLaSemaine, texteQuetePole, texteRecompensePole,
  type EvPole, type PointsPole, type QueteDuPole,
} from '../../src/page/entrainement-pole.js';
import { ENTRAINEMENT_POLE, STAGE_POLE } from '../../src/moteur/index.js';

const db = () => getFirestore();

export interface FichePole extends QueteDuPole { clan: string; journee: boolean; points: Record<string, PointsPole>; aRegler: boolean }

interface Lu { ref: DocumentReference; q: QueteDuPole; journee: boolean; fiche: FichePole | null }

// Lit (dans la transaction, avant toute écriture) les deux fiches en cours du pôle.
export async function lirePole(tx: Transaction, clan: string, ms: number): Promise<Lu[]> {
  const res: Lu[] = [];
  for (const [q, journee] of [[entrainementDuJour(ms), true], [stageDeLaSemaine(ms), false]] as [QueteDuPole, boolean][]) {
    const ref = db().doc(`entrainementsPole/${clan}_${q.id}_${journee ? 'j' : 's'}`);
    const s = await tx.get(ref);
    res.push({ ref, q, journee, fiche: s.exists ? (s.data() as FichePole) : null });
  }
  return res;
}

// Ajoute le point de cet événement aux quêtes qu'il fait avancer. Renvoie les nouveaux points du membre.
export function ecrirePole(tx: Transaction, clan: string, lus: Lu[], uid: string, pseudo: string, ev: EvPole, ms: number): { jour: number; semaine: number } {
  const res = { jour: 0, semaine: 0 };
  for (const l of lus) {
    const avant = l.fiche?.points?.[uid];
    const apres = compte(l.q, ev) ? ajouterPoint(avant, pseudo, plafondDe(l.q, l.journee), ms) : null;
    res[l.journee ? 'jour' : 'semaine'] = (apres ?? avant)?.p ?? 0;
    if (!apres) continue;
    if (l.fiche) tx.update(l.ref, { [`points.${uid}`]: apres });
    else tx.set(l.ref, { ...l.q, clan, journee: l.journee, points: { [uid]: apres }, aRegler: true } satisfies FichePole);
  }
  return res;
}

// Juste après minuit (heure de Paris) : récompenses des quêtes finies, et podium annoncé par JARVIS dans le chat.
export const recompenserPole = onSchedule({ ...OPTIONS, schedule: '5 0 * * *', timeZone: 'Europe/Paris' }, async () => {
  const maintenant = Date.now();
  const docs = (await db().collection('entrainementsPole').where('aRegler', '==', true).get()).docs;
  for (const d of docs) {
    if (Number(d.data().fin) > maintenant) continue;
    await db().runTransaction(async (tx) => {
      const s = await tx.get(d.ref);
      const f = s.data() as FichePole | undefined;
      if (!f?.aRegler) return;
      const lignes = classerPole(f.points ?? {}, f.but);
      const prix = recompensesPole(lignes, f.journee);
      const refs = prix.map((x) => db().doc(`portefeuilles/${x.uid}`));
      const portes: FirebaseFirestore.DocumentSnapshot[] = [];
      for (const r of refs) portes.push(await tx.get(r));
      const quand = new Date(maintenant);
      const titre = f.journee ? 'Entraînement du jour' : (f.nom ?? 'Stage de la semaine');
      prix.forEach((x, i) => {
        const p = portes[i].exists ? (portes[i].data() as { credits?: Credit[]; passJusqua?: string }) : null;
        const motif = `${titre} du pôle : ${x.place <= 3 ? `${x.place === 1 ? '1re' : `${x.place}e`} place` : 'quête réussie'}`;
        tx.set(refs[i], { ...ajouterCredit(p, { pieces: x.r.pieces ?? 0, passJours: 0, motif, ...(x.r.epiques ? { epiques: x.r.epiques } : {}), ...(x.r.rares ? { rares: x.r.rares } : {}) }, `pole-${d.id}`, quand), maj: FieldValue.serverTimestamp() });
      });
      tx.update(d.ref, { aRegler: false, classement: lignes.slice(0, 10) });
      if (lignes.length) {
        const podium = lignes.filter((l) => l.fini).slice(0, 3).map((l) => `${['🥇', '🥈', '🥉'][l.place - 1]} ${l.pseudo} (${l.p})`).join(' · ');
        const texte = `${titre} terminé (${texteQuetePole(f)}) : ${podium || 'personne n\'a fini la quête'}. ${prix.length ? `${prix.length} membre${prix.length > 1 ? 's' : ''} récompensé${prix.length > 1 ? 's' : ''} (pour tous : ${texteRecompensePole(f.journee ? ENTRAINEMENT_POLE.tous : STAGE_POLE.tous)}).` : ''}`.slice(0, 300);
        tx.set(db().collection(`clans/${f.clan}/messages`).doc(), { uid: 'jarvis', pseudo: PSEUDO_JARVIS, texte, quand: maintenant, type: 'texte' });
      }
    });
  }
});
