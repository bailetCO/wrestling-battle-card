// Fin de la guerre de clan (étape C3, 30/11/2026) : chaque dimanche à 12 h 05 (heure de Paris), juste
// après la fin des combats (dimanche midi), le serveur classe les clans de la semaine et crédite les récompenses de chaque participant dans son
// portefeuille (le jeu les ajoute à sa prochaine visite de l'accueil) : 50 pièces et un booster rare,
// un booster épique en plus pour les 10 meilleurs clans, un autre pour le 1er. Règles : clans-regles.ts.

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { coffreClan, palierPuissance, puissanceClan } from './puissance-clan.js';
import { classerGuerre, recompenseGuerre, recompenseMois, semaineDe, moisGuerre, dernierDimancheDuMois, FUSEAU_CLANS, type Clan, type GuerreClan, type MoisClan } from './clans-regles.js';
import { ajouterCredit, type Credit } from './regles.js';
import { OPTIONS } from './options.js';
import { recompenserPoles, recompenserSemaineJoueurs } from './createurs-gagnes.js';
import { TOP_POLES_MOIS, TOP_POLES_SEMAINE } from './createurs-gagnes-regles.js';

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
          { pieces: r.pieces, passJours: 0, rares: r.rares, epiques: r.epiques, motif: `Championnat par équipe : ${x.l.nom}, ${place === 1 ? '1er' : `${place}e`}` },
          `guerre-${semaine}`, new Date());
        tx.set(ref, { ...apres, maj: FieldValue.serverTimestamp() });
      });
    }
    await x.ref.update({ recompense: true, place });
    // Créateur gagné (02/12/2026) : membres des pôles du top 5 de la semaine.
    if (place <= TOP_POLES_SEMAINE) await recompenserPoles(Object.keys(x.l.participants), `createur-${semaine}-pole`, `Championnat par équipe, top ${TOP_POLES_SEMAINE} de la semaine : un créateur à débloquer`);
  }
}

// Fin du mois (étape C4) : le dernier dimanche du mois, après la semaine, les membres des 10 meilleurs
// clans du mois qui ont joué au moins une guerre reçoivent la récompense de la place.
export async function recompenserMois(mois: string) {
  const db = getFirestore();
  const docs = (await db.collection('guerresClansMois').where('mois', '==', mois).get()).docs;
  const lignes = new Map(docs.map((d) => [(d.data() as MoisClan).clan, { ref: d.ref, l: d.data() as MoisClan }]));
  for (const { clan, place } of classerGuerre(docs.map((d) => d.data() as MoisClan))) {
    const x = lignes.get(clan)!;
    if (x.l.recompense) continue;
    const r = recompenseMois(place);
    // Créateur gagné (02/12/2026) : membres des pôles du top 3 du mois.
    if (place <= TOP_POLES_MOIS) await recompenserPoles(Object.keys(x.l.participants), `createur-mois-${mois}-pole`, `Championnat par équipe, top ${TOP_POLES_MOIS} du mois : un créateur à débloquer`);
    if (r) {
      for (const uid of Object.keys(x.l.participants)) {
        const ref = db.doc(`portefeuilles/${uid}`);
        await db.runTransaction(async (tx) => {
          const avant = await tx.get(ref);
          const apres = ajouterCredit(avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null,
            { pieces: r.pieces, passJours: 0, epiques: r.epiques, champions: r.champions, legendaires: r.legendaires, motif: `Championnat par équipe, mois : ${x.l.nom}, ${place === 1 ? '1er' : `${place}e`}` },
            `guerre-mois-${mois}`, new Date());
          tx.set(ref, { ...apres, maj: FieldValue.serverTimestamp() });
        });
      }
    }
    await x.ref.update({ recompense: true, place });
  }
}

// Coffre du clan (1er/12/2026, choix de Corentin) : chaque semaine, avec les récompenses de la guerre,
// chaque membre d'un clan qui a atteint un palier de puissance reçoit le coffre de ce palier (pièces ;
// booster rare au palier 4, booster épique au palier 5). Une seule fois par semaine (identifiant du crédit).
export async function recompenserCoffres(semaine: string) {
  const db = getFirestore();
  for (const d of (await db.collection('clans').get()).docs) {
    const clan = d.data() as Clan;
    const coffre = coffreClan(puissanceClan(clan.membres ?? {}));
    if (!coffre) continue;
    for (const uid of Object.keys(clan.membres ?? {})) {
      const ref = db.doc(`portefeuilles/${uid}`);
      await db.runTransaction(async (tx) => {
        const avant = await tx.get(ref);
        const apres = ajouterCredit(avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null,
          { pieces: coffre.pieces, passJours: 0, ...(coffre.rares ? { rares: coffre.rares } : {}), ...(coffre.epiques ? { epiques: coffre.epiques } : {}), motif: `Coffre du pôle ${clan.nom} (palier ${palierPuissance(puissanceClan(clan.membres))})` },
          `coffre-${semaine}`, new Date());
        tx.set(ref, { ...apres, maj: FieldValue.serverTimestamp() });
      });
    }
  }
}

export const recompenserGuerres = onSchedule({ ...OPTIONS, schedule: '5 12 * * 0', timeZone: FUSEAU_CLANS }, async () => {
  const maintenant = Date.now();
  await recompenser(semaineDe(maintenant));
  await recompenserSemaineJoueurs(semaineDe(maintenant)); // créateurs gagnés : top 5 des classements de la semaine (02/12/2026)
  await recompenserCoffres(semaineDe(maintenant)); // coffre du clan selon sa puissance (1er/12/2026)
  if (dernierDimancheDuMois(maintenant)) await recompenserMois(moisGuerre(maintenant));
});
