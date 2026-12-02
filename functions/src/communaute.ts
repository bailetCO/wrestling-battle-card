// Communauté (02/12/2026, demande de Corentin) : toutes les 10 minutes, le serveur compte les joueurs ayant
// déjà joué (un appareil = un joueur, fiches appareils/) et les joueurs en ligne (présences des dernières
// minutes), et range ces deux nombres dans reglages/communaute, lisible par tous. Les fiches elles-mêmes
// restent lisibles seulement par l'administrateur.

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore';
import { REGLES } from '../../src/moteur/config.js';
import { OPTIONS } from './options.js';

export const compterJoueurs = onSchedule({ ...OPTIONS, schedule: `every ${REGLES.communaute.majMin} minutes` }, async () => {
  const db = getFirestore();
  const depuis = Timestamp.fromMillis(Date.now() - REGLES.presence.actifMin * 60_000);
  const [joueurs, enLigne] = await Promise.all([
    db.collection('appareils').count().get(),
    db.collection('presences').where('vu', '>', depuis).count().get(),
  ]);
  await db.doc('reglages/communaute').set({ joueurs: joueurs.data().count, enLigne: enLigne.data().count, maj: FieldValue.serverTimestamp() });
});
