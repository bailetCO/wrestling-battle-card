// Fonction du serveur « clan » (étape C1, 29/11/2026) : toutes les actions qui modifient un clan passent
// par ici, dans une transaction (deux personnes ne peuvent pas changer le même clan en même temps). Les
// joueurs ne font que lire (voir firebase/firestore.rules). Règles dans clans-regles.ts.
//
// Documents :
//   clans/<id>                    le clan : nom, clé du nom, code d'invitation, membres (par uid), date
//   clans/<id>/demandes/<uid>     demande pour entrer (pseudo, identifiant de coach, fiche du lutteur)
//   clanNoms/<clé du nom>         { id } : un nom n'existe qu'une fois
//   clanCodes/<code>              { id } : code du lien d'invitation
//   joueursClan/<uid>             { clan, guerre } : le clan du joueur (un seul à la fois), sa dernière semaine de guerre
//   guerresClans/<semaine>_<id>   points du clan pour la guerre de la semaine (étape C3) et ses participants
//   guerresClansMois/<mois>_<id>  total du clan pour le mois (étape C4 : classement et récompenses du mois)

import { randomInt } from 'node:crypto';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { getFirestore, type Transaction } from 'firebase-admin/firestore';
import {
  ajouterMembre, cleNom, codeValide, nbMembres, nouveauClan, nouveauCode, peutExclure, peutGerer, promouvoir, retirerMembre,
  verifierNom, verifierProfil, MAX_MEMBRES, verifierMessage, verifierTransfert, peutSupprimer, DELAI_MESSAGE, MAX_MESSAGES,
  proposerLutteur, retirerDeLInterclub, peutRetirerLutteur, choisirVolontaire, interclubDe, semaineDe, verifierResultat, peutJouerGuerre, DUELS_GUERRE, phaseGuerre, semaineInterclub, inscriptionsOuvertes, moisGuerre, ajouterAuMois, dernierDimancheDuMois, COCOACH,
  type Clan, type Demande, type MessageClan, type GuerreClan, type MoisClan,
} from './clans-regles.js';
import { OPTIONS } from './options.js';

const db = () => getFirestore();
const erreur = (message: string): never => { throw new HttpsError('failed-precondition', message); };
const hasard = () => randomInt(0, 1_000_000) / 1_000_000;

async function clanDe(tx: Transaction, id: string): Promise<Clan> {
  const s = await tx.get(db().doc(`clans/${id}`));
  if (!s.exists) erreur('Ce clan n\'existe plus.');
  return s.data() as Clan;
}
async function monClan(tx: Transaction, uid: string): Promise<string | null> {
  const s = await tx.get(db().doc(`joueursClan/${uid}`));
  return s.exists ? ((s.data() as { clan?: string }).clan ?? null) : null;
}
const texte = (x: unknown) => (typeof x === 'string' ? x : '');

// Ne garde que les MAX_MESSAGES derniers messages du clan (après chaque envoi).
async function nettoyerChat(id: string) {
  const vieux = await db().collection(`clans/${id}/messages`).orderBy('quand', 'desc').offset(MAX_MESSAGES).limit(50).get();
  if (vieux.empty) return;
  const lot = db().batch();
  vieux.docs.forEach((d) => lot.delete(d.ref));
  await lot.commit();
}

export const clan = onCall(OPTIONS, async (requete) => {
  const jeton = requete.auth?.token;
  const uid = requete.auth?.uid;
  if (!uid || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Connecte-toi à ton compte pour rejoindre ou créer un clan.');
  }
  const d = (requete.data ?? {}) as Record<string, unknown>;
  const action = texte(d.action);
  const maintenant = Date.now();
  const profil = () => {
    const p = verifierProfil(d.profil);
    if (typeof p === 'string') erreur(p);
    return p as Exclude<ReturnType<typeof verifierProfil>, string>;
  };

  // Adversaire de la guerre (étapes C3 et C4) :
  //   - la dernière semaine du mois : l'équipe des créateurs (les cartes créateur existantes, Cocoach compris) ;
  //   - sinon, en priorité 5 lutteurs de l'Interclub d'un autre clan inscrit cette semaine (pris au hasard),
  //     joués par l'ordinateur ; s'il n'y en a aucun : null (le jeu tire une équipe de l'ordinateur).
  if (action === 'adversaire') {
    const maintenant2 = Date.now();
    const semaine = semaineDe(maintenant2);
    if (dernierDimancheDuMois(maintenant2)) {
      const fiches = (await db().collection('createurs').get()).docs
        .map((x) => ({ code: x.id, ...(x.data() as { nom?: string; nation?: string; image?: string; actif?: boolean }) }))
        .filter((x) => x.actif !== false && x.code !== COCOACH.code && x.nom && x.nation)
        .map((x) => ({ code: x.code, nom: String(x.nom), nation: String(x.nation).trim().toLowerCase(), image: String(x.image ?? '').trim() }));
      const equipe = [COCOACH];
      while (equipe.length < DUELS_GUERRE && fiches.length) equipe.push(fiches.splice(randomInt(0, fiches.length), 1)[0]);
      if (equipe.length === DUELS_GUERRE) return { ok: true, adversaire: null, createurs: equipe };
    }
    const lien = await db().doc(`joueursClan/${uid}`).get();
    const monId = lien.exists ? ((lien.data() as { clan?: string }).clan ?? '') : '';
    // Seulement les clans dont l'Interclub est inscrit cette semaine (requête exacte, pas un échantillon).
    const docs = (await db().collection('clans').where('interclubSemaine', '==', semaine).limit(200).get()).docs;
    const possibles = docs.filter((x) => x.id !== monId && interclubDe(x.data() as Clan, semaine).length >= DUELS_GUERRE);
    if (!possibles.length) return { ok: true, adversaire: null };
    const choisi = possibles[randomInt(0, possibles.length)];
    const c = choisi.data() as Clan;
    const ic = [...interclubDe(c, semaine)];
    const pris: string[] = [];
    while (pris.length < DUELS_GUERRE) pris.push(ic.splice(randomInt(0, ic.length), 1)[0]);
    return { ok: true, adversaire: { nom: c.nom, fiches: pris.map((u) => c.membres[u].perso) } };
  }

  const resultat = await db().runTransaction(async (tx) => {
    switch (action) {
      case 'creer': {
        const p = profil();
        const nom = texte(d.nom);
        const pb = verifierNom(nom);
        if (pb) erreur(pb);
        if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un clan : quitte-le d\'abord.');
        const refNom = db().doc(`clanNoms/${cleNom(nom)}`);
        if ((await tx.get(refNom)).exists) erreur('Ce nom de clan est déjà pris.');
        let code = nouveauCode(hasard);
        for (let i = 0; i < 5 && (await tx.get(db().doc(`clanCodes/${code}`))).exists; i++) code = nouveauCode(hasard);
        const ref = db().collection('clans').doc();
        const c = nouveauClan(uid, nom, p, code, maintenant);
        tx.set(ref, c);
        tx.set(refNom, { id: ref.id });
        tx.set(db().doc(`clanCodes/${code}`), { id: ref.id });
        tx.set(db().doc(`joueursClan/${uid}`), { clan: ref.id });
        return { ok: true, id: ref.id };
      }
      case 'demander': {
        const p = profil();
        const id = texte(d.id);
        if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un clan.');
        const c = await clanDe(tx, id);
        if (nbMembres(c) >= MAX_MEMBRES) erreur(`Ce clan est complet (${MAX_MEMBRES} membres).`);
        const dem: Demande = { ...p, quand: maintenant };
        tx.set(db().doc(`clans/${id}/demandes/${uid}`), dem);
        return { ok: true, id };
      }
      case 'annulerDemande': {
        tx.delete(db().doc(`clans/${texte(d.id)}/demandes/${uid}`));
        return { ok: true };
      }
      case 'accepter':
      case 'refuser': {
        const id = texte(d.id);
        const cible = texte(d.uid);
        const c = await clanDe(tx, id);
        if (!peutGerer(c, uid)) erreur('Seuls le Coach et ses adjoints gèrent les demandes.');
        const refDem = db().doc(`clans/${id}/demandes/${cible}`);
        const dem = await tx.get(refDem);
        if (!dem.exists) erreur('Cette demande n\'existe plus.');
        if (action === 'accepter') {
          if (await monClan(tx, cible)) { tx.delete(refDem); erreur('Ce joueur a déjà rejoint un autre clan.'); }
          const { quand: _q, ...p } = dem.data() as Demande;
          const pb = ajouterMembre(c, cible, p, maintenant);
          if (pb) erreur(pb);
          tx.set(db().doc(`clans/${id}`), c);
          tx.set(db().doc(`joueursClan/${cible}`), { clan: id });
        }
        tx.delete(refDem);
        return { ok: true };
      }
      case 'rejoindre': {
        const p = profil();
        const code = texte(d.code).toUpperCase();
        if (!codeValide(code)) erreur('Ce lien d\'invitation n\'est pas valide.');
        const lien = await tx.get(db().doc(`clanCodes/${code}`));
        if (!lien.exists) erreur('Ce lien d\'invitation n\'est plus valide : demande-en un nouveau.');
        const id = (lien.data() as { id: string }).id;
        if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un clan : quitte-le d\'abord.');
        const c = await clanDe(tx, id);
        const pb = ajouterMembre(c, uid, p, maintenant);
        if (pb) erreur(pb);
        tx.set(db().doc(`clans/${id}`), c);
        tx.set(db().doc(`joueursClan/${uid}`), { clan: id });
        tx.delete(db().doc(`clans/${id}/demandes/${uid}`));
        return { ok: true, id };
      }
      case 'quitter':
      case 'exclure': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const c = await clanDe(tx, id!);
        const cible = action === 'quitter' ? uid : texte(d.uid);
        if (action === 'exclure') { const pb = peutExclure(c, uid, cible); if (pb) erreur(pb); }
        if (!c.membres[cible]) erreur('Ce joueur ne fait pas partie du clan.');
        const reste = retirerMembre(c, cible);
        tx.delete(db().doc(`joueursClan/${cible}`));
        if (reste) tx.set(db().doc(`clans/${id}`), c);
        else {
          tx.delete(db().doc(`clans/${id}`));
          tx.delete(db().doc(`clanNoms/${c.nomCle}`));
          tx.delete(db().doc(`clanCodes/${c.code}`));
        }
        return { ok: true, dissous: !reste };
      }
      case 'promouvoir': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const c = await clanDe(tx, id!);
        const pb = promouvoir(c, uid, texte(d.uid), d.adjoint === true);
        if (pb) erreur(pb);
        tx.set(db().doc(`clans/${id}`), c);
        return { ok: true };
      }
      case 'changerCode': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const c = await clanDe(tx, id!);
        if (!peutGerer(c, uid)) erreur('Seuls le Coach et ses adjoints changent le lien d\'invitation.');
        let code = nouveauCode(hasard);
        for (let i = 0; i < 5 && (await tx.get(db().doc(`clanCodes/${code}`))).exists; i++) code = nouveauCode(hasard);
        tx.delete(db().doc(`clanCodes/${c.code}`));
        c.code = code;
        tx.set(db().doc(`clanCodes/${code}`), { id });
        tx.set(db().doc(`clans/${id}`), c);
        return { ok: true, code };
      }
      case 'profil': {
        // Pseudo ou carte Personnage changés : mis à jour dans la liste des membres.
        const p = profil();
        const id = await monClan(tx, uid);
        if (!id) return { ok: true };
        const c = await clanDe(tx, id);
        if (!c.membres[uid]) return { ok: true };
        c.membres[uid] = { ...c.membres[uid], ...p };
        tx.set(db().doc(`clans/${id}`), c);
        return { ok: true };
      }
      // ----- Chat (étape C2) : réservé aux 15 ans et plus (déclaré dans le jeu) -----
      case 'message': {
        if (d.age15 !== true) erreur('Le chat du clan est réservé aux 15 ans et plus.');
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = await tx.get(refLien);
        const id = lien.exists ? ((lien.data() as { clan?: string }).clan ?? null) : null;
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const c = await clanDe(tx, id!);
        const moi = c.membres[uid];
        if (!moi) erreur('Tu ne fais partie d\'aucun clan.');
        const dernier = Number((lien.data() as { dernierMessage?: number }).dernierMessage ?? 0);
        if (maintenant - dernier < DELAI_MESSAGE) erreur('Doucement : attends quelques secondes entre deux messages.');
        let msg: MessageClan;
        if (d.type === 'transfert') {
          const tr = verifierTransfert(d.carte, d.code);
          if (typeof tr === 'string') erreur(tr);
          msg = { uid, pseudo: moi.pseudo, texte: 'propose un transfert', quand: maintenant, type: 'transfert', ...(tr as { carte: string; code: string }) };
        } else {
          const m = verifierMessage(d.texte);
          if (typeof m === 'string') erreur(m);
          msg = { uid, pseudo: moi.pseudo, texte: (m as { texte: string }).texte, quand: maintenant, type: 'texte' };
        }
        tx.set(db().collection(`clans/${id}/messages`).doc(), msg);
        tx.set(refLien, { dernierMessage: maintenant }, { merge: true });
        return { ok: true, id };
      }
      case 'supprimerMessage':
      case 'signaler': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const c = await clanDe(tx, id!);
        const ref = db().doc(`clans/${id}/messages/${texte(d.message)}`);
        const s = await tx.get(ref);
        if (!s.exists) erreur('Ce message n\'existe plus.');
        const m = s.data() as MessageClan;
        if (action === 'supprimerMessage') {
          if (!peutSupprimer(c, uid, m)) erreur('Seuls son auteur, le Coach et les adjoints suppriment un message.');
          tx.delete(ref);
        } else {
          // Signalement : lu par l'administrateur dans la console Firebase (collection signalements).
          tx.set(db().collection('signalements').doc(), { type: 'chat-clan', clan: id, nomClan: c.nom, message: s.id, auteur: m.uid, pseudoAuteur: m.pseudo, texte: m.texte, par: uid, quand: maintenant });
        }
        return { ok: true };
      }
      // ----- Interclub et guerre de clan (étape C3) -----
      case 'proposerLutteur':
      case 'retirerLutteur':
      case 'choisirLutteur': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const c = await clanDe(tx, id!);
        const ferme = inscriptionsOuvertes(maintenant); // lundi et mardi seulement
        if (ferme) erreur(ferme);
        semaineInterclub(c, semaineDe(maintenant)); // nouvelle semaine : l'Interclub repart de zéro
        let etat = '';
        if (action === 'proposerLutteur') {
          const r = proposerLutteur(c, uid);
          if (r !== 'interclub' && r !== 'volontaire') erreur(r);
          etat = r;
        } else if (action === 'retirerLutteur') {
          const cible = texte(d.uid) || uid;
          const pb = peutRetirerLutteur(c, uid, cible);
          if (pb) erreur(pb);
          retirerDeLInterclub(c, cible);
        } else {
          const pb = choisirVolontaire(c, uid, texte(d.uid));
          if (pb) erreur(pb);
        }
        tx.set(db().doc(`clans/${id}`), c);
        return { ok: true, etat };
      }
      case 'guerre': {
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = await tx.get(refLien);
        const id = lien.exists ? ((lien.data() as { clan?: string }).clan ?? null) : null;
        if (!id) erreur('Tu ne fais partie d\'aucun clan.');
        const semaine = semaineDe(maintenant);
        if ((lien.data() as { guerre?: string }).guerre === semaine) erreur('Tu as déjà joué ta guerre cette semaine.');
        const c = await clanDe(tx, id!);
        if (!c.membres[uid]) erreur('Tu ne fais partie d\'aucun clan.');
        const r = verifierResultat(d.resultat, c, semaine);
        if (typeof r === 'string') erreur(r);
        const res = r as Exclude<typeof r, string>;
        const refG = db().doc(`guerresClans/${semaine}_${id}`);
        const g = await tx.get(refG);
        const mois = moisGuerre(maintenant);
        const refM = db().doc(`guerresClansMois/${mois}_${id}`);
        const gm = await tx.get(refM);
        const ligne: GuerreClan = g.exists ? (g.data() as GuerreClan) : { semaine, clan: id!, nom: c.nom, points: 0, participants: {} };
        const interdit = peutJouerGuerre(c, uid, ligne.participants, semaine, phaseGuerre(maintenant));
        if (interdit) erreur(interdit);
        ligne.participants[uid] = { pseudo: c.membres[uid].pseudo, points: res.points, gagnes: res.gagnes, quand: maintenant };
        ligne.points += res.points;
        ligne.nom = c.nom;
        tx.set(refG, ligne);
        tx.set(refM, ajouterAuMois(gm.exists ? (gm.data() as MoisClan) : null, mois, id!, c.nom, uid, c.membres[uid].pseudo, res.points, maintenant));
        tx.set(refLien, { guerre: semaine }, { merge: true });
        return { ok: true, points: res.points, total: ligne.points };
      }
      default:
        throw new HttpsError('invalid-argument', 'Action inconnue.');
    }
  });
  if (action === 'message' && typeof resultat.id === 'string') await nettoyerChat(resultat.id).catch(() => undefined);
  return resultat;
});
