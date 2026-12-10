// Communauté (02/12/2026, demande de Corentin) : toutes les 10 minutes, le serveur compte les joueurs ayant
// déjà joué (un appareil = un joueur, fiches appareils/) et les joueurs en ligne (présences des dernières
// minutes), et range ces deux nombres dans reglages/communaute, lisible par tous. Les fiches elles-mêmes
// restent lisibles seulement par l'administrateur.

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore';
import { REGLES } from '../../src/moteur/config.js';
import { totalPublie } from '../../src/moteur/beta-testeurs.js';
import { OPTIONS } from './options.js';

export const compterJoueurs = onSchedule({ ...OPTIONS, schedule: `every ${REGLES.communaute.majMin} minutes` }, async () => {
  const db = getFirestore();
  const depuis = Timestamp.fromMillis(Date.now() - REGLES.presence.actifMin * 60_000);
  const [joueurs, enLigne] = await Promise.all([
    db.collection('appareils').count().get(),
    db.collection('presences').where('vu', '>', depuis).count().get(),
  ]);
  await db.doc('reglages/communaute').set({ joueurs: joueurs.data().count, enLigne: enLigne.data().count, testeursBeta: await compterTesteursBeta(), maj: FieldValue.serverTimestamp() });
});

// Compteur « joueurs qui ont testé la bêta 2.0 » (10/12/2026) : le nombre de fiches betaTesteurs/ (une par
// identifiant, déposée par le jeu au premier appui sur l'entrée de la bêta ; les règles Firestore n'en acceptent
// qu'une par identifiant). Tout le monde compte, l'administrateur aussi. Selon REGLES.betaTesteurs.sansCompte : toutes
// les fiches, ou seulement celles d'un vrai compte (champ « compte », vérifié par les règles). Personne d'autre que ce
// programme n'écrit le total. En cas d'erreur : le total précédent, plutôt que de bloquer la Communauté ou de retomber à 0.
async function compterTesteursBeta(): Promise<number> {
  const db = getFirestore();
  try {
    const fiches = db.collection('betaTesteurs');
    const [tous, vrais] = await Promise.all([fiches.count().get(), fiches.where('compte', '==', true).count().get()]);
    return totalPublie(tous.data().count, vrais.data().count);
  } catch (e) {
    console.error('compterTesteursBeta', e);
    const avant = (await db.doc('reglages/communaute').get().catch(() => null))?.get('testeursBeta');
    return typeof avant === 'number' ? avant : 0;
  }
}
