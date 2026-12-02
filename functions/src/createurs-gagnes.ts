// Créateurs gagnés aux classements (Corentin, 02/12/2026) : chaque dimanche à 12 h 05 (heure de Paris), le top 5
// de chaque classement de la semaine (combats classés, défis créateurs, progression du Personnage) et les
// membres des pôles du top 5 du Championnat de la semaine gagnent un créateur ; le dernier dimanche du mois,
// les membres des pôles du top 3 du mois aussi. Le gain est un crédit « createurs: 1 » du portefeuille : le jeu
// débloque alors un créateur que le joueur n'a pas encore (sa carte + un booster épique, comme son code), ou
// un booster épique s'il les a tous. Un seul crédit par joueur et par classement (identifiant du crédit).

import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ajouterCredit, type Credit } from './regles.js';

import { CLASSEMENTS_SEMAINE, TOP_SEMAINE, topN } from './createurs-gagnes-regles.js';

export async function crediterCreateur(uid: string, idCredit: string, motif: string) {
  const db = getFirestore();
  const ref = db.doc(`portefeuilles/${uid}`);
  await db.runTransaction(async (tx) => {
    const avant = await tx.get(ref);
    const apres = ajouterCredit(avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null,
      { pieces: 0, passJours: 0, createurs: 1, motif }, idCredit, new Date());
    tx.set(ref, { ...apres, maj: FieldValue.serverTimestamp() });
  });
}

// Top 5 de chaque classement de la semaine des joueurs.
export async function recompenserSemaineJoueurs(semaine: string) {
  const db = getFirestore();
  const docs = (await db.collection(`semaines/${semaine}/joueurs`).get()).docs;
  for (const k of CLASSEMENTS_SEMAINE) {
    const lignes = docs.map((d) => ({ uid: d.id, score: Number(d.get(k.champ)) || 0, maj: d.get('maj')?.toMillis?.() ?? 0 }));
    for (const [i, x] of topN(lignes, TOP_SEMAINE).entries()) {
      await crediterCreateur(x.uid, `createur-${semaine}-${k.champ}`, `Top 5 de la semaine (${k.nom}), ${i === 0 ? '1er' : `${i + 1}e`} : un créateur à débloquer`);
    }
  }
}

// Membres des pôles classés : uids → crédit (semaine : top 5 ; mois : top 3).
export async function recompenserPoles(uids: string[], idCredit: string, motif: string) {
  for (const uid of [...new Set(uids)]) await crediterCreateur(uid, idCredit, motif);
}
