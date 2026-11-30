// Fin de la guerre de clan (étape C3, 30/11/2026) : chaque lundi à 0 h 05 (heure de Paris), le serveur
// classe les clans de la semaine passée et crédite les récompenses de chaque participant dans son
// portefeuille (le jeu les ajoute à sa prochaine visite de l'accueil) : 50 pièces et un booster rare,
// un booster épique en plus pour les 10 meilleurs clans, un autre pour le 1er. Règles : clans-regles.ts.

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { classerGuerre, recompenseGuerre, semaineDe, JOUR, FUSEAU_CLANS, type GuerreClan } from './clans-regles.js';
import { ajouterCredit, type Credit } from './regles.js';
import { OPTIONS } from './options.js';

export async function recompenser(semaine: string) {
  const db = getFirestore();
  const docs = (await db.collection('guerresClans').where('semaine', '==', semaine).get()).docs;
  const lignes = new Map(docs.map((d) => [(d.data() as GuerreClan).clan, { ref: d.ref, l: d.data() as GuerreClan }]));
  for (const { clan, place } of classerGuerre(docs.map((d) => d.data() as GuerreClan))) {
    const x = lignes.get(clan)!;
    if (x.l.recompense) continue;
    const r = recompenseGuerre(place);
    for (const uid of Object.keys(x.l.participants)) {
      const ref = db.doc(`portefeuilles/${uid}`);
      await db.runTransaction(async (tx) => {
        const avant = await tx.get(ref);
        const apres = ajouterCredit(avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null,
          { pieces: r.pieces, passJours: 0, rares: r.rares, epiques: r.epiques, motif: `Guerre de clan : ${x.l.nom}, ${place === 1 ? '1er' : `${place}e`}` },
          `guerre-${semaine}`, new Date());
        tx.set(ref, { ...apres, maj: FieldValue.serverTimestamp() });
      });
    }
    await x.ref.update({ recompense: true, place });
  }
}

export const recompenserGuerres = onSchedule({ ...OPTIONS, schedule: '5 0 * * 1', timeZone: FUSEAU_CLANS }, async () => {
  await recompenser(semaineDe(Date.now() - JOUR)); // le dimanche qui vient de finir
});
