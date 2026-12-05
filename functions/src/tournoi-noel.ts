// Tournoi de Noël (03/12/2026, choix de Corentin). Règles communes au jeu : src/page/tournoi-noel.ts.
//
// Une seule fonction « tournoi », avec une action :
//   creer / arreter / inscrits : administrateur seulement (même double vérification que « evenement ») ;
//   lire : le tournoi en cours (et, après la fin des inscriptions, le tableau, tiré ici la première fois) ;
//   inscrire : compte non anonyme, pendant les inscriptions ; la carte Personnage est lue dans
//     personnagesPublics/<uid> (pas dans la demande) et figée ;
//   commencer : le joueur lance son combat k ; le serveur note l'heure. Un 2e « commencer » sans rapport = perdu ;
//   rapport : les choix du joueur pour un de ses combats ; le serveur rejoue toute sa route, et l'inscrit au
//     « Résultat du Tournoi » quand tous ses combats sont joués ;
//   recuperer : après la fin des combats, ajoute sa récompense à son portefeuille (une seule fois).
// Firestore (écrit seulement ici) : tournois/<id> et tournois/<id>/joueurs/<uid>.

import { randomInt, randomUUID } from 'node:crypto';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ajouterCredit, estAdminComplet, type Credit } from './regles.js';
import { OPTIONS } from './options.js';
import { verifierCoach } from './clans-regles.js';
import { TOURNOI_NOEL } from '../../src/moteur/index.js';
import {
  classerNoel, decisionCommencer, idCreditNoel, rapportAccepte, phaseNoel, recompenseNoel, routeNoel, texteRecompense, tirerTableau, verifierCalendrier,
  type Inscrit, type Rapport, type ResultatNoel, type TournoiNoel,
} from '../../src/page/tournoi-noel.js';

const db = () => getFirestore();
const ID = /^[A-Za-z0-9-]{1,60}$/;

async function estAdmin(requete: CallableRequest): Promise<boolean> {
  const jeton = requete.auth?.token;
  const fiche = requete.auth ? (await db().doc(`admins/${requete.auth.uid}`).get()).data() : undefined;
  return !!jeton && estAdminComplet(jeton.email, jeton.email_verified, fiche);
}
function compteReel(requete: CallableRequest): string {
  const jeton = requete.auth?.token;
  if (!requete.auth || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Connecte-toi à ton compte pour participer au tournoi.');
  return requete.auth.uid;
}

// coach : pseudo et identifiant de coach (03/12/2026), pour « Ajouter en ami » depuis la liste des inscrits.
interface JoueurDoc { uid: string; nom: string; fiche: unknown; grade: number; inscrit: string; coach?: { pseudo: string; idCoach: string }; rapports?: Record<string, Rapport>; commences?: Record<string, string>; fini?: boolean; place?: number; points?: number; tours?: number; tombes?: number; periodes?: number; recupere?: boolean }

const versTournoi = (id: string, d: FirebaseFirestore.DocumentData): TournoiNoel => ({
  id, titre: d.titre, ouverture: d.ouverture, finInscriptions: d.finInscriptions, finCombats: d.finCombats,
  arrete: d.arrete === true, nbInscrits: Number(d.nbInscrits) || 0, ...(d.tableau ? { tableau: d.tableau } : {}), resultats: d.resultats ?? [],
});

// Le tournoi à montrer : le plus récent encore visible (fin des combats + 7 jours).
async function tournoiActuel(maintenant: Date): Promise<TournoiNoel | null> {
  const docs = (await db().collection('tournois').where('visibleJusqua', '>', maintenant.toISOString()).get()).docs;
  const liste = docs.map((d) => versTournoi(d.id, d.data())).sort((a, b) => b.ouverture.localeCompare(a.ouverture));
  return liste[0] ?? null;
}

// Tirage du tableau, une seule fois, à la première lecture après la fin des inscriptions.
async function tirerSiBesoin(t: TournoiNoel, maintenant: Date): Promise<TournoiNoel> {
  if (t.tableau || phaseNoel(t, maintenant) === 'inscriptions' || phaseNoel(t, maintenant) === 'avant') return t;
  const ref = db().doc(`tournois/${t.id}`);
  return db().runTransaction(async (tx) => {
    const d = await tx.get(ref);
    const actuel = versTournoi(t.id, d.data() ?? {});
    if (actuel.tableau) return actuel;
    const joueurs = (await tx.get(ref.collection('joueurs'))).docs.map((x) => x.data() as JoueurDoc)
      .sort((a, b) => a.inscrit.localeCompare(b.inscrit));
    const inscrits: Inscrit[] = joueurs.map((j) => ({ uid: j.uid, nom: j.nom, fiche: j.fiche, grade: j.grade }));
    const tableau = tirerTableau(inscrits, randomInt(1, 2 ** 31 - 1));
    tx.update(ref, { tableau });
    return { ...actuel, tableau };
  });
}

export const tournoi = onCall(OPTIONS, async (requete) => {
  const data = (requete.data ?? {}) as Record<string, unknown>;
  const action = String(data.action ?? '');
  const maintenant = new Date();

  // ---------- Administrateur ----------
  if (action === 'creer' || action === 'arreter' || action === 'inscrits') {
    if (!(await estAdmin(requete))) throw new HttpsError('permission-denied', 'Réservé à l\'administrateur du jeu.');
    if (action === 'creer') {
      const erreur = verifierCalendrier(data);
      if (erreur) throw new HttpsError('invalid-argument', erreur);
      const fin = new Date(String(data.finCombats));
      const t = {
        titre: String(data.titre).trim(), ouverture: new Date(String(data.ouverture)).toISOString(),
        finInscriptions: new Date(String(data.finInscriptions)).toISOString(), finCombats: fin.toISOString(),
        visibleJusqua: new Date(fin.getTime() + TOURNOI_NOEL.recompenseVisible * 3_600_000).toISOString(),
        arrete: false, nbInscrits: 0, resultats: [], cree: maintenant.toISOString(),
      };
      const id = randomUUID();
      await db().doc(`tournois/${id}`).set(t);
      return { ok: true, id };
    }
    const id = String(data.id ?? '');
    if (!ID.test(id)) throw new HttpsError('invalid-argument', 'Tournoi inconnu.');
    const ref = db().doc(`tournois/${id}`);
    if (action === 'arreter') {
      if (!(await ref.get()).exists) throw new HttpsError('not-found', 'Tournoi inconnu.');
      await ref.update({ arrete: true });
      return { ok: true };
    }
    const joueurs = (await ref.collection('joueurs').get()).docs.map((x) => x.data() as JoueurDoc);
    return { ok: true, inscrits: joueurs.map((j) => ({ nom: j.nom, inscrit: j.inscrit, fini: !!j.fini, place: j.place ?? null })) };
  }

  // ---------- Joueurs ----------
  if (!requete.auth) throw new HttpsError('unauthenticated', 'Connexion nécessaire.');
  let t = await tournoiActuel(maintenant);
  if (action === 'lire') {
    if (!t) return { ok: true, tournoi: null };
    t = await tirerSiBesoin(t, maintenant);
    const j = (await db().doc(`tournois/${t.id}/joueurs/${requete.auth.uid}`).get()).data() as JoueurDoc | undefined;
    return { ok: true, tournoi: t, moi: monEtat(t, j) }; // fiches des cartes : déjà publiques (personnagesPublics)
  }
  if (!t) throw new HttpsError('not-found', 'Aucun tournoi en cours.');
  const uid = compteReel(requete);
  const refT = db().doc(`tournois/${t.id}`);
  const refJ = refT.collection('joueurs').doc(uid);
  const phase = phaseNoel(t, maintenant);

  if (action === 'inscrire') {
    if (phase !== 'inscriptions') throw new HttpsError('failed-precondition', 'Les inscriptions sont fermées.');
    const p = (await db().doc(`personnagesPublics/${uid}`).get()).data() as { fiche?: { no?: string }; grade?: number } | undefined;
    if (!p?.fiche) throw new HttpsError('failed-precondition', 'Crée d\'abord ton lutteur (carte Personnage), puis réessaie.');
    await db().runTransaction(async (tx) => {
      const avant = await tx.get(refJ);
      const dt = await tx.get(refT);
      const fiche = { ...p.fiche };
      const coach = verifierCoach(data.coach);
      const doc: JoueurDoc = { uid, nom: String(p.fiche?.no ?? 'Lutteur').slice(0, 16), fiche, grade: Math.max(1, Math.min(5, Number(p.grade) || 1)), inscrit: maintenant.toISOString(), ...(coach ? { coach } : {}) };
      if (avant.exists) { tx.update(refJ, { nom: doc.nom, fiche, grade: doc.grade, ...(coach ? { coach } : {}) }); return; } // carte mise à jour avant la fin des inscriptions
      if ((Number(dt.data()?.nbInscrits) || 0) >= TOURNOI_NOEL.maximum) throw new HttpsError('resource-exhausted', 'Le tableau est complet.');
      tx.set(refJ, doc);
      tx.update(refT, { nbInscrits: FieldValue.increment(1) });
    });
    return { ok: true };
  }

  // Liste des inscrits, pour un inscrit (Corentin, 03/12/2026) : nom de la carte, pseudo et identifiant de coach
  // (pour « Ajouter en ami »), position (pour « Inviter dans mon pôle ») ; jamais l'uid des autres joueurs.
  if (action === 'participants') {
    const joueurs = (await refT.collection('joueurs').orderBy('inscrit').get()).docs.map((x) => x.data() as JoueurDoc);
    if (!joueurs.some((j) => j.uid === uid)) throw new HttpsError('permission-denied', 'Inscris-toi pour voir les autres inscrits.');
    return { ok: true, participants: joueurs.map((j, n) => ({ n, nom: j.nom, pseudo: j.coach?.pseudo ?? null, idCoach: j.coach?.idCoach ?? null, moi: j.uid === uid })) };
  }

  if (action === 'commencer') {
    if (phase !== 'combats') throw new HttpsError('failed-precondition', phase === 'fini' ? 'Les combats sont terminés.' : 'Les combats n\'ont pas commencé.');
    t = await tirerSiBesoin(t, maintenant);
    const k = Number(data.k);
    if (!Number.isInteger(k) || k < 0 || k > 500) throw new HttpsError('invalid-argument', 'Combat inconnu.');
    const r = await db().runTransaction(async (tx) => {
      const j = (await tx.get(refJ)).data() as JoueurDoc | undefined;
      if (!j) throw new HttpsError('permission-denied', 'Tu n\'es pas inscrit à ce tournoi.');
      const rapports = { ...(j.rapports ?? {}) };
      const commences = { ...(j.commences ?? {}) };
      const avant = routeNoel(t!.tableau!, uid, rapports);
      if (!avant) throw new HttpsError('failed-precondition', 'Ta carte n\'est pas dans le tableau.');
      const d = decisionCommencer(avant.prochain, k, rapports, commences);
      if (d === 'deja-joue' || d === 'pas-ton-tour') throw new HttpsError('failed-precondition', d === 'deja-joue' ? 'Ce combat est déjà joué.' : 'Ce n\'est pas ce combat-là.');
      if (d === 'commencer') { tx.update(refJ, { [`commences.${k}`]: maintenant.toISOString() }); return { perdu: false, prochain: k }; }
      // Combat déjà commencé, jamais rapporté : il compte perdu (comme un abandon), puis la route avance.
      rapports[String(k)] = [];
      const route = routeNoel(t!.tableau!, uid, rapports)!;
      const maj: Partial<JoueurDoc> = { rapports };
      if (route.place !== null && !j.fini) {
        Object.assign(maj, { fini: true, place: route.place, points: route.points, tours: route.tours, tombes: route.tombes, periodes: route.periodes });
        const res: ResultatNoel = { uid, nom: j.nom, place: route.place, points: route.points, tours: route.tours, tombes: route.tombes, periodes: route.periodes };
        tx.update(refT, { resultats: FieldValue.arrayUnion(res) });
      }
      tx.update(refJ, maj);
      return { perdu: true, prochain: route.prochain };
    });
    return { ok: true, ...r };
  }

  if (action === 'rapport') {
    if (phase !== 'combats') throw new HttpsError('failed-precondition', phase === 'fini' ? 'Les combats sont terminés.' : 'Les combats n\'ont pas commencé.');
    t = await tirerSiBesoin(t, maintenant);
    const k = Number(data.k);
    if (!Number.isInteger(k) || k < 0 || k > 500) throw new HttpsError('invalid-argument', 'Combat inconnu.');
    const tours = Array.isArray(data.tours) ? (data.tours as Rapport).slice(0, 500) : [];
    if (JSON.stringify(tours).length > 60_000) throw new HttpsError('invalid-argument', 'Combat trop long.');
    const resultat = await db().runTransaction(async (tx) => {
      const dj = await tx.get(refJ);
      const j = dj.data() as JoueurDoc | undefined;
      if (!j) throw new HttpsError('permission-denied', 'Tu n\'es pas inscrit à ce tournoi.');
      const rapports = { ...(j.rapports ?? {}) };
      const avant = routeNoel(t!.tableau!, uid, rapports);
      if (!avant) throw new HttpsError('failed-precondition', 'Ta carte n\'est pas dans le tableau.');
      if (avant.prochain === k && !(String(k) in rapports)) {
        if (!rapportAccepte(k, j.commences ?? {})) throw new HttpsError('failed-precondition', 'Ce combat n\'a pas été commencé : mets le jeu à jour.');
        rapports[String(k)] = tours; // jamais remplacé
      }
      const route = routeNoel(t!.tableau!, uid, rapports)!;
      const maj: Partial<JoueurDoc> = { rapports };
      if (route.place !== null && !j.fini) {
        Object.assign(maj, { fini: true, place: route.place, points: route.points, tours: route.tours, tombes: route.tombes, periodes: route.periodes });
        const r: ResultatNoel = { uid, nom: j.nom, place: route.place, points: route.points, tours: route.tours, tombes: route.tombes, periodes: route.periodes };
        tx.update(refT, { resultats: FieldValue.arrayUnion(r) });
      }
      tx.update(refJ, maj);
      return { prochain: route.prochain, place: route.place, points: route.points, tours: route.tours };
    });
    return { ok: true, ...resultat };
  }

  if (action === 'recuperer') {
    if (phase !== 'fini') throw new HttpsError('failed-precondition', 'Les récompenses arrivent à la fin des combats.');
    const refP = db().doc(`portefeuilles/${uid}`);
    const recu = await db().runTransaction(async (tx) => {
      const j = (await tx.get(refJ)).data() as JoueurDoc | undefined;
      const dt = versTournoi(t!.id, (await tx.get(refT)).data() ?? {});
      const etat = monEtat(dt, j);
      if (!etat.recompense || !etat.rang) throw new HttpsError('failed-precondition', 'Pas de récompense pour toi dans ce tournoi.');
      const avant = await tx.get(refP);
      const p = avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null;
      const id = idCreditNoel(dt.id);
      const r = etat.recompense;
      const motif = `${dt.titre} : ${etat.rang === 1 ? '1re' : `${etat.rang}e`} place`.slice(0, 100);
      if (!p?.credits?.some((x) => x.id === id)) {
        const nouveau = ajouterCredit(p, { pieces: r.pieces ?? 0, passJours: 0, motif, ...(r.cartesNoel ? { cartesNoel: r.cartesNoel } : {}), ...(r.stylesNoel ? { stylesNoel: r.stylesNoel } : {}), ...(r.epiques ? { epiques: r.epiques } : {}) }, id, maintenant);
        tx.set(refP, { ...nouveau, maj: FieldValue.serverTimestamp() });
      }
      tx.update(refJ, { recupere: true });
      return texteRecompense(r);
    });
    return { ok: true, recu };
  }
  throw new HttpsError('invalid-argument', 'Action inconnue.');
});

// Ce que le joueur voit de lui-même : inscription, ses choix déjà envoyés, son rang et sa récompense.
function monEtat(t: TournoiNoel, j: JoueurDoc | undefined) {
  const classes = classerNoel(t.resultats ?? []);
  const rang = j?.fini ? classes.findIndex((r) => r.uid === j.uid) + 1 : 0;
  const inscrits = t.tableau ? t.tableau.entrants.length : t.nbInscrits;
  const recompense = rang > 0 && phaseNoel(t, new Date()) === 'fini' ? recompenseNoel(rang, inscrits) : null;
  return { inscrit: !!j, rapports: j?.rapports ?? {}, fini: !!j?.fini, rang: rang || null, recompense, recupere: !!j?.recupere };
}
