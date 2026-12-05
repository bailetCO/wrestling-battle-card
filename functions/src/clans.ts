// Fonction du serveur « clan » (étape C1, 29/11/2026) : toutes les actions qui modifient un clan passent
// par ici, dans une transaction (deux personnes ne peuvent pas changer le même clan en même temps). Les
// joueurs ne font que lire (voir firebase/firestore.rules). Règles dans clans-regles.ts.
//
// Documents :
//   clans/<id>                    le clan : nom, clé du nom, code d'invitation, membres (par uid), date
//   clans/<id>/demandes/<uid>     demande pour entrer (pseudo, identifiant de coach, fiche du lutteur)
//   clanNoms/<clé du nom>         { id } : un nom n'existe qu'une fois
//   clanCodes/<code>              { id } : code du lien d'invitation
//   clanSecrets/<id>              { code } : le code du clan, lu seulement par le serveur (30/11/2026)
//   joueursClan/<uid>             { clan, guerre } : le clan du joueur (un seul à la fois), sa dernière semaine de guerre
//   guerresClans/<semaine>_<id>   points du clan pour la guerre de la semaine (étape C3) et ses participants
//   guerresClansMois/<mois>_<id>  total du clan pour le mois (étape C4 : classement et récompenses du mois)
//   invitationsPole/<uid>         { recues : { <id du pôle> : { nom, de, quand } } } : invitations reçues (03/12/2026)

import { reactionDe } from './reactions-regles.js';
import { randomInt } from 'node:crypto';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { getFirestore, type Transaction } from 'firebase-admin/firestore';
import {
  ajouterMembre, cleNom, codeValide, guerreTropRapide, limiter, type Limites, nbMembres, nouveauClan, nouveauCode, peutExclure, peutGerer, promouvoir, retirerMembre,
  verifierNom, verifierProfil, MAX_MEMBRES, suiteParfaites, verifierMessage, verifierTransfert, peutSupprimer, DELAI_MESSAGE, MAX_MESSAGES,
  proposerLutteur, retirerDeLInterclub, peutRetirerLutteur, choisirVolontaire, interclubDe, semaineDe, peutJouerGuerre, pointsGuerre, DUELS_GUERRE, phaseGuerre, semaineInterclub, inscriptionsOuvertes, moisGuerre, ajouterAuMois, dernierDimancheDuMois, equipeCreateurs,
  refusInvitation, invitationsValables, type InvitationPole,
  type Clan, type Demande, type MessageClan, type GuerreClan, type MoisClan,
} from './clans-regles.js';
import { ajouterCredit, type Credit } from './regles.js';
import { lirePole, ecrirePole } from './pole-entrainement.js';
import { verifierEvPole } from '../../src/page/entrainement-pole.js';
import { jourDons, nouvelleDemande, peutDonner, piecesDuDon, type DemandeCarte } from '../../src/page/dons-pole.js';
import { OPTIONS } from './options.js';
import { createursActifs } from './createurs.js';
import { FieldValue } from 'firebase-admin/firestore';
import { buffAdverseGuerre, equipeOrdinateur, DONS_POLE } from '../../src/moteur/index.js';
const DONS_PAR_JOUR = DONS_POLE.donsParJour;
import { bonusGuerreClan, puissanceClan } from './puissance-clan.js';
import { duelsGagnes, equipesGuerre, type AdversaireGuerre, type GuerreEnCours } from './verif-guerre.js';


// Classement par puissance (1er/12/2026) : à chaque écriture d'un pôle (clan), une petite fiche à part
// puissanceClans/<id> (nom, puissance, nombre de membres) que tout joueur connecté peut lire et trier,
// sans charger les fiches des lutteurs des membres.
function ecrireClan(tx: Transaction, id: string, c: Clan) {
  tx.set(db().doc(`clans/${id}`), c);
  tx.set(db().doc(`puissanceClans/${id}`), { nom: c.nom, puissance: puissanceClan(c.membres), membres: nbMembres(c) });
}

const db = () => getFirestore();
const erreur = (message: string): never => { throw new HttpsError('failed-precondition', message); };
const hasard = () => randomInt(0, 1_000_000) / 1_000_000;

async function clanDe(tx: Transaction, id: string): Promise<Clan> {
  const s = await tx.get(db().doc(`clans/${id}`));
  if (!s.exists) erreur('Ce pôle n\'existe plus.');
  return s.data() as Clan;
}
async function monClan(tx: Transaction, uid: string): Promise<string | null> {
  const s = await tx.get(db().doc(`joueursClan/${uid}`));
  return s.exists ? ((s.data() as { clan?: string }).clan ?? null) : null;
}
const texte = (x: unknown) => (typeof x === 'string' ? x : '');

// Le code d'invitation du clan (audit S1, 30/11/2026) : dans clanSecrets/<id> (jamais lisible par le
// jeu), ou encore dans le document du clan pour un clan créé avant. À lire AVANT toute écriture.
async function codeDuClan(tx: Transaction, id: string, c: Clan): Promise<string | null> {
  const s = await tx.get(db().doc(`clanSecrets/${id}`));
  return s.exists ? (s.data() as { code: string }).code : (c.code ?? null);
}

// Déplace une fois (par copie du serveur) les codes encore rangés dans les documents des clans.
let codesDeplaces = false;
async function deplacerCodes() {
  if (codesDeplaces) return;
  codesDeplaces = true;
  const docs = (await db().collection('clans').get()).docs.filter((x) => typeof (x.data() as Clan).code === 'string');
  for (const x of docs) {
    await db().runTransaction(async (tx) => {
      const c = (await tx.get(x.ref)).data() as Clan | undefined;
      if (!c?.code) return;
      tx.set(db().doc(`clanSecrets/${x.id}`), { code: c.code });
      tx.update(x.ref, { code: FieldValue.delete() });
    });
  }
}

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
    throw new HttpsError('unauthenticated', 'Connecte-toi à ton compte pour rejoindre ou créer un pôle.');
  }
  const d = (requete.data ?? {}) as Record<string, unknown>;
  const action = texte(d.action);
  await deplacerCodes().catch(() => { codesDeplaces = false; });
  // Audit S4 (30/11/2026) : limite d'actions par joueur (le chat garde aussi sa propre limite).
  const refLimites = db().doc(`limitesClan/${uid}`);
  const limites = limiter((await refLimites.get()).data() as Partial<Limites> | undefined, action, Date.now());
  if (typeof limites === 'string') throw new HttpsError('resource-exhausted', limites);
  await refLimites.set(limites);
  const maintenant = Date.now();
  const profil = () => {
    const p = verifierProfil(d.profil);
    if (typeof p === 'string') erreur(p);
    return p as Exclude<ReturnType<typeof verifierProfil>, string>;
  };

  // Début de la guerre (30/11/2026, guerre vérifiée) : le serveur fixe les deux équipes et tire les 5
  // numéros de hasard ; il les garde (joueursClan/<uid>.guerreEnCours) pour rejouer les duels à la fin.
  // Une guerre déjà commencée cette semaine est rendue telle quelle (pas de nouveau tirage).
  // Adversaire : la dernière semaine du mois, l'équipe des créateurs ; sinon, en priorité 5 lutteurs de
  // l'Interclub d'un autre clan inscrit cette semaine (ordinateur fort) ; sinon une équipe de
  // l'ordinateur (niveau normal).
  if (action === 'debutGuerre') {
    const maintenant2 = Date.now();
    const semaine = semaineDe(maintenant2);
    const refLien = db().doc(`joueursClan/${uid}`);
    const lien = await refLien.get();
    const donneesLien = (lien.data() ?? {}) as { clan?: string; guerreEnCours?: GuerreEnCours };
    const monId = donneesLien.clan ?? '';
    if (!monId) erreur('Tu ne fais partie d\'aucun pôle.');
    if (donneesLien.guerreEnCours?.semaine === semaine) return { ok: true, guerre: donneesLien.guerreEnCours };
    const c = (await db().doc(`clans/${monId}`).get()).data() as Clan | undefined;
    if (!c) erreur('Ce pôle n\'existe plus.');
    const g0 = (await db().doc(`guerresClans/${semaine}_${monId}`).get()).data() as GuerreClan | undefined;
    const interdit = peutJouerGuerre(c!, uid, g0?.participants ?? {}, semaine, phaseGuerre(maintenant2));
    if (interdit) erreur(interdit);
    const uids = Array.isArray(d.uids) ? d.uids.filter((u): u is string => typeof u === 'string') : [];
    const ic = interclubDe(c!, semaine);
    if (uids.length !== DUELS_GUERRE || new Set(uids).size !== DUELS_GUERRE || !uids.every((u) => ic.includes(u))) erreur('Il faut 5 lutteurs différents de l\'équipe du Championnat.');
    let adversaire: AdversaireGuerre | null = null;
    let niveau: 'normal' | 'fort' = 'fort';
    let bonusEux = 0;
    if (dernierDimancheDuMois(maintenant2)) {
      // Sous leur nom public : les codes secrets ne partent jamais vers le jeu (30/11/2026).
      const fiches = await createursActifs();
      const equipe = equipeCreateurs(fiches, semaine);
      if (equipe) adversaire = { type: 'createurs', nom: 'l\'équipe des créateurs', createurs: equipe };
    }
    if (!adversaire) {
      // Seulement les clans dont l'Interclub est inscrit cette semaine (requête exacte, pas un échantillon).
      const docs = (await db().collection('clans').where('interclubSemaine', '==', semaine).limit(200).get()).docs;
      const possibles = docs.filter((x) => x.id !== monId && interclubDe(x.data() as Clan, semaine).length >= DUELS_GUERRE);
      if (possibles.length) {
        const autre = possibles[randomInt(0, possibles.length)].data() as Clan;
        const pool = [...interclubDe(autre, semaine)];
        const pris: string[] = [];
        while (pris.length < DUELS_GUERRE) pris.push(pool.splice(randomInt(0, pool.length), 1)[0]);
        adversaire = { type: 'clan', nom: `Pôle ${autre.nom}`, fiches: pris.map((u) => autre.membres[u].perso), uids: pris };
        bonusEux = bonusGuerreClan(puissanceClan(autre.membres)); // puissance du clan adverse (1er/12/2026) // uids : pour afficher leur photo acceptée (30/11/2026)
      }
    }
    if (!adversaire) {
      niveau = 'normal';
      adversaire = { type: 'ordinateur', ...equipeOrdinateur(DUELS_GUERRE, hasard) };
    }
    const fichesMoi = uids.map((u) => c!.membres[u].perso);
    const guerre: GuerreEnCours = {
      semaine, uids, fiches: fichesMoi, adversaire, niveau,
      graines: Array.from({ length: DUELS_GUERRE }, () => randomInt(1, 1_000_000)), debut: maintenant2,
      buffAdverse: buffAdverseGuerre(adversaire.type, fichesMoi.map((f) => Number((f as { gr?: unknown } | null)?.gr) || 1)),
      ...(bonusGuerreClan(puissanceClan(c!.membres)) ? { bonusClan: bonusGuerreClan(puissanceClan(c!.membres)) } : {}), // puissance de mon clan (1er/12/2026)
      ...(bonusEux ? { bonusEux } : {}),
    };
    if (!equipesGuerre(guerre)) erreur('Un lutteur de l\'équipe du Championnat n\'est pas valide : son propriétaire doit rouvrir le pôle pour le mettre à jour.');
    await refLien.set({ guerreEnCours: guerre }, { merge: true });
    return { ok: true, guerre };
  }

  // Fin de la guerre : le serveur rejoue les 5 duels (hors transaction : calcul pur) et compte lui-même
  // les duels gagnés ; la transaction ci-dessous enregistre ce résultat.
  let gagnesVerifies: number | null = null;
  if (action === 'guerre') {
    const enCours = ((await db().doc(`joueursClan/${uid}`).get()).data() as { guerreEnCours?: GuerreEnCours } | undefined)?.guerreEnCours;
    if (!enCours || enCours.semaine !== semaineDe(Date.now())) erreur('Cette rencontre n\'a pas été commencée cette semaine : relance-la depuis l\'onglet Championnat par équipe.');
    // Audit S6 (30/11/2026) : des duels joués plus vite qu'un humain ne le peut sont refusés.
    gagnesVerifies = duelsGagnes(enCours!, d.rapports) ?? 0;
    const parfaite = gagnesVerifies >= enCours!.graines.length;
    if (guerreTropRapide(enCours!.debut, Date.now(), d.rapports, parfaite)) erreur('Résultat refusé : ces duels ont été joués trop vite. Réessaie dans quelques minutes.');
    // T4 (0.70.2) : les rencontres parfaites de suite sont comptées ; l'administrateur les voit à partir de
    // PARFAITES_ALERTE (tableau de bord). Hors transaction : une simple trace, jamais bloquante.
    try {
      const refAlerte = db().doc(`alertes/${uid}`);
      const avant = ((await refAlerte.get()).data() as { parfaitesDeSuite?: number } | undefined)?.parfaitesDeSuite ?? 0;
      const suite = suiteParfaites(avant, gagnesVerifies, enCours!.graines.length);
      if (suite !== avant) await refAlerte.set({ parfaitesDeSuite: suite, ...(parfaite ? { parfaites: FieldValue.increment(1), derniere: Date.now() } : {}) }, { merge: true });
    } catch { /* trace seulement */ }
  }

  const resultat = await db().runTransaction(async (tx) => {
    switch (action) {
      case 'creer': {
        const p = profil();
        const nom = texte(d.nom);
        const pb = verifierNom(nom);
        if (pb) erreur(pb);
        if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un pôle : quitte-le d\'abord.');
        const refNom = db().doc(`clanNoms/${cleNom(nom)}`);
        if ((await tx.get(refNom)).exists) erreur('Ce nom de pôle est déjà pris.');
        let code = nouveauCode(hasard);
        for (let i = 0; i < 5 && (await tx.get(db().doc(`clanCodes/${code}`))).exists; i++) code = nouveauCode(hasard);
        const ref = db().collection('clans').doc();
        const c = nouveauClan(uid, nom, p, maintenant);
        ecrireClan(tx, ref.id, c);
        tx.set(refNom, { id: ref.id });
        tx.set(db().doc(`clanCodes/${code}`), { id: ref.id });
        tx.set(db().doc(`clanSecrets/${ref.id}`), { code });
        tx.set(db().doc(`joueursClan/${uid}`), { clan: ref.id });
        return { ok: true, id: ref.id };
      }
      case 'demander': {
        const p = profil();
        const id = texte(d.id);
        if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un pôle.');
        const c = await clanDe(tx, id);
        if (nbMembres(c) >= MAX_MEMBRES) erreur(`Ce pôle est complet (${MAX_MEMBRES} membres).`);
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
          if (await monClan(tx, cible)) { tx.delete(refDem); erreur('Ce joueur a déjà rejoint un autre pôle.'); }
          const { quand: _q, ...p } = dem.data() as Demande;
          const pb = ajouterMembre(c, cible, p, maintenant);
          if (pb) erreur(pb);
          ecrireClan(tx, id!, c);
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
        if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un pôle : quitte-le d\'abord.');
        const c = await clanDe(tx, id);
        const pb = ajouterMembre(c, uid, p, maintenant);
        if (pb) erreur(pb);
        ecrireClan(tx, id!, c);
        tx.set(db().doc(`joueursClan/${uid}`), { clan: id });
        tx.delete(db().doc(`clans/${id}/demandes/${uid}`));
        return { ok: true, id };
      }
      case 'quitter':
      case 'exclure': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, id!);
        const cible = action === 'quitter' ? uid : texte(d.uid);
        if (action === 'exclure') { const pb = peutExclure(c, uid, cible); if (pb) erreur(pb); }
        if (!c.membres[cible]) erreur('Ce joueur ne fait pas partie du pôle.');
        const codeActuel = await codeDuClan(tx, id!, c);
        const reste = retirerMembre(c, cible);
        tx.delete(db().doc(`joueursClan/${cible}`));
        if (reste) ecrireClan(tx, id!, c);
        else {
          tx.delete(db().doc(`clans/${id}`));
          tx.delete(db().doc(`puissanceClans/${id}`));
          tx.delete(db().doc(`clanNoms/${c.nomCle}`));
          if (codeActuel) tx.delete(db().doc(`clanCodes/${codeActuel}`));
          tx.delete(db().doc(`clanSecrets/${id}`));
        }
        return { ok: true, dissous: !reste };
      }
      case 'promouvoir': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, id!);
        const pb = promouvoir(c, uid, texte(d.uid), d.adjoint === true);
        if (pb) erreur(pb);
        ecrireClan(tx, id!, c);
        return { ok: true };
      }
      case 'changerCode': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, id!);
        if (!peutGerer(c, uid)) erreur('Seuls le Coach et ses adjoints changent le lien d\'invitation.');
        const ancien = await codeDuClan(tx, id!, c);
        let code = nouveauCode(hasard);
        for (let i = 0; i < 5 && (await tx.get(db().doc(`clanCodes/${code}`))).exists; i++) code = nouveauCode(hasard);
        if (ancien) tx.delete(db().doc(`clanCodes/${ancien}`));
        tx.set(db().doc(`clanCodes/${code}`), { id });
        tx.set(db().doc(`clanSecrets/${id}`), { code });
        if (c.code) { delete c.code; ecrireClan(tx, id!, c); }
        return { ok: true, code };
      }
      case 'monCode': {
        // Le code d'invitation, seulement pour un membre du clan (audit S1, 30/11/2026).
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, id!);
        if (!c.membres[uid]) erreur('Tu ne fais partie d\'aucun pôle.');
        const code = await codeDuClan(tx, id!, c);
        if (!code) erreur('Ce pôle n\'a pas de lien d\'invitation : demande au Coach d\'en créer un nouveau.');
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
        ecrireClan(tx, id!, c);
        return { ok: true };
      }
      // ----- Chat (étape C2) : réservé aux 15 ans et plus (déclaré dans le jeu) -----
      case 'message': {
        if (d.age15 !== true) erreur('Le chat du pôle est réservé aux 15 ans et plus.');
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = await tx.get(refLien);
        const id = lien.exists ? ((lien.data() as { clan?: string }).clan ?? null) : null;
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, id!);
        const moi = c.membres[uid];
        if (!moi) erreur('Tu ne fais partie d\'aucun pôle.');
        const dernier = Number((lien.data() as { dernierMessage?: number }).dernierMessage ?? 0);
        if (maintenant - dernier < DELAI_MESSAGE) erreur('Doucement : attends quelques secondes entre deux messages.');
        let msg: MessageClan;
        if (d.type === 'reaction') {
          // Réaction (0.97.0) : un visage et une phrase de la liste.
          const r = reactionDe(d.reaction);
          if (!r) erreur('Réaction inconnue.');
          msg = { uid, pseudo: moi.pseudo, texte: r!.phrase, quand: maintenant, type: 'texte', reaction: r!.id };
        } else if (d.type === 'transfert') {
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
      // ----- Demandes de cartes (étape 5, 04/12/2026) : une par jour et par joueur, dons contre des pièces -----
      case 'demanderCarte': {
        if (d.age15 !== true) erreur('Le chat du pôle est réservé aux 15 ans et plus.');
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = await tx.get(refLien);
        const l = (lien.data() ?? {}) as { clan?: string; demandeCarteJour?: string };
        if (!l.clan) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, l.clan!);
        const moi = c.membres[uid];
        if (!moi) erreur('Tu ne fais partie d\'aucun pôle.');
        const jour = jourDons(maintenant).jour;
        if (l.demandeCarteJour === jour) erreur('Tu as déjà demandé une carte aujourd\'hui : reviens demain !');
        const dem = nouvelleDemande(d.carte, maintenant);
        if (typeof dem === 'string') erreur(dem);
        const msg: MessageClan = { uid, pseudo: moi.pseudo, texte: 'demande une carte', quand: maintenant, type: 'demande', ...(dem as DemandeCarte), donneurs: [] };
        tx.set(db().collection(`clans/${l.clan}/messages`).doc(), msg);
        tx.set(refLien, { demandeCarteJour: jour, dernierMessage: maintenant }, { merge: true });
        return { ok: true };
      }
      case 'donnerCarte': {
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = await tx.get(refLien);
        const l = (lien.data() ?? {}) as { clan?: string; dons?: { jour?: string; n?: number } };
        if (!l.clan) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, l.clan!);
        const moi = c.membres[uid];
        if (!moi) erreur('Tu ne fais partie d\'aucun pôle.');
        const idMsg = texte(d.message);
        if (!/^[A-Za-z0-9]{5,40}$/.test(idMsg)) erreur('Demande introuvable.');
        const refMsg = db().doc(`clans/${l.clan}/messages/${idMsg}`);
        const sMsg = await tx.get(refMsg);
        const m = sMsg.data() as MessageClan | undefined;
        if (!m || m.type !== 'demande' || !m.carte) erreur('Demande introuvable.');
        const dem: DemandeCarte = { carte: m!.carte!, rarete: m!.rarete ?? 'commune', voulu: m!.voulu ?? 1, recus: m!.recus ?? 0, fin: m!.fin ?? 0, donneurs: m!.donneurs ?? [] };
        const jour = jourDons(maintenant).jour;
        const donsDuJour = l.dons?.jour === jour ? (l.dons.n ?? 0) : 0;
        const refus = peutDonner(dem, m!.uid, uid, maintenant, donsDuJour);
        if (refus) erreur(refus);
        const refPd = db().doc(`portefeuilles/${m!.uid}`), refPm = db().doc(`portefeuilles/${uid}`);
        const [sPd, sPm] = [await tx.get(refPd), await tx.get(refPm)];
        const pole = await lirePole(tx, l.clan!, maintenant); // étape 6 : le don compte pour l'Entraînement et le Stage
        const pieces = piecesDuDon(dem.rarete);
        const quand = new Date(maintenant);
        const pd = sPd.exists ? (sPd.data() as { credits?: Credit[]; passJusqua?: string }) : null;
        const pm = sPm.exists ? (sPm.data() as { credits?: Credit[]; passJusqua?: string }) : null;
        tx.set(refPd, { ...ajouterCredit(pd, { pieces: 0, passJours: 0, motif: `Don de ${moi.pseudo} (pôle)`.slice(0, 100), cartes: [dem.carte] }, `don-${idMsg}-${dem.recus}`, quand), maj: FieldValue.serverTimestamp() });
        tx.set(refPm, { ...ajouterCredit(pm, { pieces, passJours: 0, motif: 'JARVIS : merci pour ton don au pôle' }, `don-p-${idMsg}-${dem.recus}`, quand), maj: FieldValue.serverTimestamp() });
        tx.update(refMsg, { recus: dem.recus + 1, donneurs: [...(dem.donneurs ?? []), moi.pseudo].slice(-10) });
        tx.set(refLien, { dons: { jour, n: donsDuJour + 1 } }, { merge: true });
        ecrirePole(tx, l.clan!, pole, uid, moi.pseudo, { type: 'don' }, maintenant);
        return { ok: true, pieces, reste: Math.max(0, DONS_PAR_JOUR - donsDuJour - 1) };
      }
      // ----- Entraînement du jour et Stage de la semaine (étape 6, 04/12/2026) : un événement du jeu -----
      case 'progresPole': {
        const ev = verifierEvPole(d.ev);
        if (!ev) erreur('Événement inconnu.');
        const id = await monClan(tx, uid);
        if (!id) return { ok: true, points: null };
        const c = await clanDe(tx, id);
        const moi = c.membres[uid];
        if (!moi) return { ok: true, points: null };
        const pole = await lirePole(tx, id, maintenant);
        return { ok: true, points: ecrirePole(tx, id, pole, uid, moi.pseudo, ev!, maintenant) };
      }
      case 'supprimerMessage':
      case 'signaler': {
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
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
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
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
        ecrireClan(tx, id!, c);
        return { ok: true, etat };
      }
      case 'guerre': {
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = await tx.get(refLien);
        const dl = (lien.data() ?? {}) as { clan?: string; guerre?: string; guerreEnCours?: GuerreEnCours };
        const id = dl.clan ?? null;
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const semaine = semaineDe(maintenant);
        const enCours = dl.guerreEnCours;
        if (!enCours || enCours.semaine !== semaine) erreur('Cette rencontre n\'a pas été commencée cette semaine : relance-la depuis l\'onglet Championnat par équipe.');
        if (dl.guerre === semaine) erreur('Tu as déjà joué ta rencontre cette semaine.');
        const c = await clanDe(tx, id!);
        if (!c.membres[uid]) erreur('Tu ne fais partie d\'aucun pôle.');
        const refG = db().doc(`guerresClans/${semaine}_${id}`);
        const g = await tx.get(refG);
        const mois = moisGuerre(maintenant);
        const refM = db().doc(`guerresClansMois/${mois}_${id}`);
        const gm = await tx.get(refM);
        const ligne: GuerreClan = g.exists ? (g.data() as GuerreClan) : { semaine, clan: id!, nom: c.nom, points: 0, participants: {} };
        // Interclub pris au début de la guerre (verrouillé depuis mardi) ; phase vérifiée maintenant.
        const interdit = peutJouerGuerre(c, uid, ligne.participants, semaine, phaseGuerre(maintenant));
        if (interdit) erreur(interdit);
        const gagnes = gagnesVerifies ?? 0;
        const points = pointsGuerre(gagnes);
        ligne.participants[uid] = { pseudo: c.membres[uid].pseudo, points, gagnes, quand: maintenant };
        ligne.points += points;
        ligne.nom = c.nom;
        tx.set(refG, ligne);
        tx.set(refM, ajouterAuMois(gm.exists ? (gm.data() as MoisClan) : null, mois, id!, c.nom, uid, c.membres[uid].pseudo, points, maintenant));
        tx.set(refLien, { guerre: semaine, guerreEnCours: FieldValue.delete() }, { merge: true });
        return { ok: true, points, gagnes, total: ligne.points };
      }
      // ----- Invitations depuis la liste des inscrits d'un tournoi (Corentin, 03/12/2026) -----
      case 'inviterInscrit': {
        // Le joueur invité est désigné par sa position dans la liste des inscrits (son uid n'est jamais montré).
        const idT = texte(d.tournoi);
        const n = Number(d.n);
        if (!/^[0-9a-f-]{36}$/.test(idT) || !Number.isInteger(n) || n < 0 || n > 1000) erreur('Joueur inconnu.');
        const id = await monClan(tx, uid);
        if (!id) erreur('Tu ne fais partie d\'aucun pôle.');
        const c = await clanDe(tx, id!);
        if (!c.membres[uid]) erreur('Tu ne fais partie d\'aucun pôle.');
        const inscrits = (await tx.get(db().collection(`tournois/${idT}/joueurs`).orderBy('inscrit'))).docs.map((x) => x.id);
        if (!inscrits.includes(uid)) erreur('Inscris-toi d\'abord au tournoi.');
        const cible = inscrits[n];
        if (!cible) erreur('Joueur inconnu.');
        const refLien = db().doc(`joueursClan/${uid}`);
        const lien = (await tx.get(refLien)).data() as { invitations?: { jour: string; n: number } } | undefined;
        const refInv = db().doc(`invitationsPole/${cible}`);
        const inv = (await tx.get(refInv)).data() as { recues?: Record<string, InvitationPole> } | undefined;
        const jour = new Date(maintenant).toISOString().slice(0, 10);
        const envoyees = lien?.invitations?.jour === jour ? lien.invitations.n : 0;
        const pb = refusInvitation({
          soiMeme: cible === uid, pleins: nbMembres(c) >= MAX_MEMBRES, cibleDansPole: !!(await monClan(tx, cible!)),
          dejaInvite: invitationsValables(inv?.recues, maintenant).some((x) => x.id === id), envoyeesAujourdhui: envoyees,
        });
        if (pb) erreur(pb);
        const recues = Object.fromEntries(invitationsValables(inv?.recues, maintenant).map(({ id: k, ...v }) => [k, v]));
        recues[id!] = { nom: c.nom, de: c.membres[uid].pseudo, quand: maintenant };
        tx.set(refInv, { recues });
        tx.set(refLien, { invitations: { jour, n: envoyees + 1 } }, { merge: true });
        return { ok: true };
      }
      case 'mesInvitations': {
        const inv = (await tx.get(db().doc(`invitationsPole/${uid}`))).data() as { recues?: Record<string, InvitationPole> } | undefined;
        return { ok: true, invitations: invitationsValables(inv?.recues, maintenant) };
      }
      case 'accepterInvitation':
      case 'refuserInvitation': {
        const id = texte(d.id);
        const refInv = db().doc(`invitationsPole/${uid}`);
        const inv = (await tx.get(refInv)).data() as { recues?: Record<string, InvitationPole> } | undefined;
        const valables = invitationsValables(inv?.recues, maintenant);
        if (!valables.some((x) => x.id === id)) erreur('Cette invitation n\'existe plus.');
        const reste = Object.fromEntries(valables.filter((x) => x.id !== id).map(({ id: k, ...v }) => [k, v]));
        if (action === 'accepterInvitation') {
          const p = profil();
          if (await monClan(tx, uid)) erreur('Tu fais déjà partie d\'un pôle : quitte-le d\'abord.');
          const c = await clanDe(tx, id);
          const pb = ajouterMembre(c, uid, p, maintenant);
          if (pb) erreur(pb);
          ecrireClan(tx, id, c);
          tx.set(db().doc(`joueursClan/${uid}`), { clan: id });
          tx.delete(db().doc(`clans/${id}/demandes/${uid}`));
        }
        tx.set(refInv, { recues: reste });
        return { ok: true, id };
      }
      default:
        throw new HttpsError('invalid-argument', 'Action inconnue.');
    }
  });
  if (action === 'message' && typeof resultat.id === 'string') await nettoyerChat(resultat.id).catch(() => undefined);
  return resultat;
});
