// Championnat par équipe entre joueurs (étape 4, choix de Corentin du 04/12/2026). Règles communes au jeu :
// src/page/championnat.ts.
//
// Une seule fonction « championnat », avec une action :
//   creer / arreter / inscrits : administrateur seulement (même double vérification que « tournoi ») ;
//   lire : le championnat en cours, mon équipe, mon adversaire du tour (le serveur avance d'abord le
//     calendrier : tirage, clôture des tours finis, nouveaux matchs) ;
//   inscrire : compte non anonyme, pendant les inscriptions, avec son équipe (5 lutteurs + coach) vérifiée ;
//   changer : remplace un lutteur pour le prochain tour (3 changements au plus) ;
//   rapport : les choix du joueur pour un duel du tour en cours (jamais remplacés) ; rejoués à la clôture ;
//   recuperer : à la fin, ajoute sa récompense de classement à son portefeuille (une seule fois), ou rembourse
//     l'inscription si le championnat est annulé (pas assez d'équipes).
// Le calendrier avance aussi tout seul toutes les 15 minutes (avancerChampionnats), et JARVIS annonce dans le
// chat la fin de chaque tour (qui passe, qui est éliminé).
// Firestore (écrit seulement ici) : championnats/<id> et championnats/<id>/joueurs/<uid>.

import { randomInt, randomUUID } from 'node:crypto';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ajouterCredit, estAdminComplet, type Credit } from './regles.js';
import { OPTIONS } from './options.js';
import { connaitreCreateurs } from './createurs.js';
import { verifierCoach } from './clans-regles.js';
import { PSEUDO_JARVIS } from './chat-general-regles.js';
import { CHAMPIONNAT } from '../../src/moteur/index.js';
import {
  blessesSuivants, classer, clore, enCourse, finTour, formatDe, idCreditChampionnat, nomTour, phaseChampionnat, prochainTour,
  classerCoachs, equipeOrdi, estOrdi, nomOrdi, placeRecompense, recompenseCoach, PREFIXE_ORDI, type NiveauOrdi, recompensePlace, remplacer, texteRecompense, tirer, toursEchus, verifierCalendrier, verifierCarte, verifierEquipe,
  type Championnat, type EquipeInscrite, type Rapport, type TourChamp,
} from '../../src/page/championnat.js';

const db = () => getFirestore();
const ID = /^[A-Za-z0-9-]{1,60}$/;
const C = CHAMPIONNAT;

async function estAdmin(requete: CallableRequest): Promise<boolean> {
  const jeton = requete.auth?.token;
  const fiche = requete.auth ? (await db().doc(`admins/${requete.auth.uid}`).get()).data() : undefined;
  return !!jeton && estAdminComplet(jeton.email, jeton.email_verified, fiche);
}
function compteReel(requete: CallableRequest): string {
  const jeton = requete.auth?.token;
  if (!requete.auth || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Connecte-toi à ton compte pour participer au championnat.');
  return requete.auth.uid;
}

interface JoueurDoc {
  uid: string; nom: string; inscrit: string; coach?: { pseudo: string; idCoach: string };
  equipe: EquipeInscrite; // l'équipe à jour (changements compris), figée au début de chaque tour
  changements: number;
  figees?: Record<string, EquipeInscrite>; // tour → équipe figée
  rapports?: Record<string, (Rapport | null)[]>; // tour → choix de chaque duel
  recupere?: boolean;
  classe?: number; // victoires en combat classé en ligne avec le coach pendant la D1
  classeQuand?: number;
  ordi?: boolean; // équipe de l'ordinateur ajoutée par l'administrateur
}
// Le championnat tel que gardé : les équipes figées vivent dans les fiches des joueurs (taille du document).
type ChampDoc = Championnat & { annule?: boolean };

const versChamp = (id: string, d: FirebaseFirestore.DocumentData): ChampDoc => ({
  id, titre: d.titre, ouverture: d.ouverture, finInscriptions: d.finInscriptions, dureeTour: Number(d.dureeTour) || 10080,
  arrete: d.arrete === true, nbInscrits: Number(d.nbInscrits) || 0, ...(d.tirage ? { tirage: d.tirage } : {}),
  tours: (d.tours ?? []).map((t: TourChamp) => ({ ...t, equipes: {}, blesses: t.blesses ?? {} })),
  defaites: d.defaites ?? {}, ...(d.classement ? { classement: d.classement } : {}), ...(d.coachs ? { coachs: d.coachs } : {}), ...(d.annule ? { annule: true } : {}),
});
const sansEquipes = (tours: TourChamp[]) => tours.map(({ equipes: _e, ...t }) => t);

// Le championnat à montrer : le plus récent encore visible.
async function championnatActuel(maintenant: Date): Promise<ChampDoc | null> {
  const docs = (await db().collection('championnats').where('visibleJusqua', '>', maintenant.toISOString()).get()).docs;
  return docs.map((d) => versChamp(d.id, d.data())).sort((a, b) => b.ouverture.localeCompare(a.ouverture))[0] ?? null;
}

// Fait avancer le calendrier jusqu'à maintenant (dans une transaction) : tirage à la fin des inscriptions,
// clôture de chaque tour fini (duels rejoués, blessures), matchs du tour suivant, classement final.
async function avancer(id: string, maintenant: Date): Promise<ChampDoc> {
  await connaitreCreateurs(); // cartes des créateurs (matchs rejoués à la clôture d'un tour)
  const ref = db().doc(`championnats/${id}`);
  // Rien à faire (cas le plus courant) : pas de transaction.
  const vite = versChamp(id, (await ref.get()).data() ?? {});
  if (vite.arrete || vite.classement || maintenant.toISOString() < vite.finInscriptions
    || (vite.tirage && vite.tours!.length - 1 >= toursEchus(vite, maintenant))) return vite;
  const annonces: [number, string][] = [];
  const c = await db().runTransaction(async (tx) => {
    const c = versChamp(id, (await tx.get(ref)).data() ?? {});
    if (c.arrete || c.classement || maintenant.toISOString() < c.finInscriptions) return c;
    const docs = (await tx.get(ref.collection('joueurs'))).docs;
    const joueurs = new Map(docs.map((d) => [d.id, d.data() as JoueurDoc]));
    const echus = toursEchus(c, maintenant);
    let change = false;
    const majJoueurs = new Map<string, Record<string, unknown>>();
    const nouveauTour = (p: NonNullable<ReturnType<typeof prochainTour>>, blessesAvant: Record<string, number[]>) => {
      const r = c.tours!.length;
      const t: TourChamp = { graine: randomInt(1, 2 ** 31 - 1), ...p, equipes: {}, blesses: {} };
      for (const [a, b] of p.matchs) for (const u of [a, b]) {
        if (!u || b === null) continue;
        const j = joueurs.get(u)!;
        const avant = r > 0 ? j.figees?.[String(r - 1)] : undefined;
        t.equipes[u] = j.equipe;
        const bl = avant && blessesAvant[u] ? blessesSuivants(avant, j.equipe, blessesAvant[u]) : [];
        if (bl.length) t.blesses[u] = bl;
        j.figees = { ...(j.figees ?? {}), [String(r)]: j.equipe };
        majJoueurs.set(u, { ...(majJoueurs.get(u) ?? {}), [`figees.${r}`]: j.equipe });
      }
      c.tours!.push(t);
    };
    if (!c.tirage) {
      change = true;
      const inscrits = [...joueurs.values()].sort((a, b) => a.inscrit.localeCompare(b.inscrit)).map((j) => ({ uid: j.uid, nom: j.nom }));
      if (inscrits.length < C.minimum) {
        c.annule = true;
        c.classement = [];
      } else {
        c.tirage = { graine: randomInt(1, 2 ** 31 - 1), equipes: tirer(inscrits, randomInt(1, 2 ** 31 - 1)) };
        nouveauTour(prochainTour(c.tirage.equipes.map((e) => e.uid), [])!, {});
      }
    }
    // Clôture des tours finis.
    while (c.tirage && !c.classement && c.tours!.length && c.tours!.length - 1 < echus) {
      change = true;
      const r = c.tours!.length - 1;
      const t = c.tours![r];
      for (const [uid] of joueurs) { const f = joueurs.get(uid)!.figees?.[String(r)]; if (f && t.matchs.some((m) => m.includes(uid))) t.equipes[uid] = f; }
      const blesses = clore(c, r, (uid) => joueurs.get(uid)?.rapports?.[String(r)] ?? []);
      const ordre = c.tirage.equipes.map((e) => e.uid);
      annonces.push([r, texteAnnonce(c, r)]);
      const p = prochainTour(ordre, c.tours!);
      if (p) nouveauTour(p, blesses);
      else {
        c.classement = classer(c, Object.fromEntries([...joueurs].map(([u, j]) => [u, j.classe ?? 0])));
        c.coachs = classerCoachs(c.classement);
      }
    }
    if (!change) return c;
    const doc: Record<string, unknown> = { tours: sansEquipes(c.tours!), defaites: c.defaites ?? {} };
    if (c.tirage) doc.tirage = c.tirage;
    if (c.annule) doc.annule = true;
    if (c.classement) {
      doc.classement = c.classement;
      doc.coachs = c.coachs ?? [];
      doc.visibleJusqua = new Date(maintenant.getTime() + C.visibleApres * 3_600_000).toISOString();
    }
    tx.update(ref, doc);
    for (const [u, m] of majJoueurs) tx.update(ref.collection('joueurs').doc(u), m);
    return c;
  });
  for (const [r, texte] of annonces) await annoncer(`championnat-${id}-${r}`, texte);
  return c;
}

// Ce que JARVIS dit dans le chat à la fin d'un tour.
function texteAnnonce(c: ChampDoc, r: number): string {
  const noms = new Map(c.tirage!.equipes.map((e) => [e.uid, e.nom]));
  const ordre = c.tirage!.equipes.map((e) => e.uid);
  const t = c.tours![r];
  const nom = nomTour(ordre, c.tours!, r);
  const res = t.matchs.flatMap(([a, b], i) => {
    if (b === null) return [];
    const g = t.gagnants![i], p = g === a ? b : a;
    return [`${noms.get(g)} bat ${noms.get(p)} (${t.scores![g].duels}-${t.scores![p].duels})`];
  });
  const fin = formatDe(ordre.length) === 'tableau' && !t.finale ? ' Les équipes à 2 défaites sont éliminées ; les autres jouent le tour suivant.' : '';
  return `🏆 ${c.titre} · ${nom} terminé : ${res.join(', ')}.${fin}`.slice(0, 900);
}
async function annoncer(id: string, texte: string) {
  try {
    await db().doc(`chatGeneral/${id}`).create({ uid: 'jarvis', pseudo: PSEUDO_JARVIS, texte, quand: Date.now(), type: 'jarvis' });
  } catch { /* déjà annoncé */ }
}

export const avancerChampionnats = onSchedule({ ...OPTIONS, schedule: '*/15 * * * *', timeZone: 'Europe/Paris' }, async () => {
  const maintenant = new Date();
  const docs = (await db().collection('championnats').where('visibleJusqua', '>', maintenant.toISOString()).get()).docs;
  for (const d of docs) if (!d.data().classement && !d.data().arrete) await avancer(d.id, maintenant);
});

// Ce que le joueur voit : son inscription, son équipe, son match du tour en cours (adversaire et ses cartes,
// figées), ses duels déjà envoyés, ses matchs gagnés (pour les médailles), sa place et sa récompense.
function monEtat(c: ChampDoc, j: JoueurDoc | undefined, joueurs: Map<string, JoueurDoc> | null) {
  if (!j) return { inscrit: false };
  const r = (c.tours?.length ?? 0) - 1;
  const t = r >= 0 ? c.tours![r] : null;
  const m = t ? t.matchs.findIndex((x) => x.includes(j.uid)) : -1;
  let match = null;
  if (t && m >= 0 && !c.classement) {
    const [a, b] = t.matchs[m];
    const lui = a === j.uid ? b : a;
    const fl = lui ? joueurs?.get(lui) : undefined;
    match = {
      tour: r, m, cote: a === j.uid ? 0 : 1, graine: t.graine, fin: finTour(c, r),
      mienne: j.figees?.[String(r)] ?? j.equipe, mesBlesses: t.blesses[j.uid] ?? [],
      adversaire: lui ? { nom: c.tirage!.equipes.find((e) => e.uid === lui)?.nom ?? 'Équipe', equipe: fl?.figees?.[String(r)] ?? null, blesses: t.blesses[lui] ?? [] } : null,
      envoyes: (j.rapports?.[String(r)] ?? []).map((x) => !!x),
    };
  }
  const gagnes = (c.tours ?? []).flatMap((x, k) => x.matchs.map((mm, i) => (mm[1] !== null && x.gagnants?.[i] === j.uid ? k : -1))).filter((k) => k >= 0);
  const place = c.classement?.find((l) => l.uid === j.uid)?.place ?? null;
  const placeCoach = c.coachs?.find((l) => l.uid === j.uid)?.place ?? null;
  const rc = recompenseCoach(placeCoach);
  const pr = c.classement ? placeRecompense(c.classement, j.uid) : null;
  const re = c.annule ? { pieces: C.inscription } : pr ? recompensePlace(pr) : null;
  // Une seule récompense à récupérer : celle de l'équipe et celle du coach additionnées.
  const recompense = re && rc ? { epiques: (re.epiques ?? 0) + (rc.epiques ?? 0), rares: (re.rares ?? 0) + (rc.rares ?? 0), pieces: (re.pieces ?? 0) + (rc.pieces ?? 0) } : re ?? rc;
  return {
    classe: j.classe ?? 0, placeCoach, recompenseCoach: rc,
    inscrit: true, equipe: j.equipe, changements: j.changements, enCourse: enCourse(c, j.uid), match, gagnes,
    defaites: c.defaites?.[j.uid] ?? {}, place, recompense, recupere: !!j.recupere,
  };
}

export const championnat = onCall(OPTIONS, async (requete) => {
  const data = (requete.data ?? {}) as Record<string, unknown>;
  const action = String(data.action ?? '');
  const maintenant = new Date();
  await connaitreCreateurs(); // cartes des créateurs obtenues par code : sinon « Carte inconnue » (05/12/2026)

  // ---------- Administrateur ----------
  if (action === 'creer' || action === 'arreter' || action === 'inscrits' || action === 'ajouterOrdi' || action === 'retirerOrdi') {
    if (!(await estAdmin(requete))) throw new HttpsError('permission-denied', 'Réservé à l\'administrateur du jeu.');
    if (action === 'creer') {
      const erreur = verifierCalendrier(data);
      if (erreur) throw new HttpsError('invalid-argument', erreur);
      const c = {
        titre: String(data.titre).trim(), ouverture: new Date(String(data.ouverture)).toISOString(),
        finInscriptions: new Date(String(data.finInscriptions)).toISOString(), dureeTour: Number(data.dureeTour),
        visibleJusqua: '9999-12-31T00:00:00.000Z', arrete: false, nbInscrits: 0, tours: [], defaites: {}, cree: maintenant.toISOString(),
      };
      const id = randomUUID();
      await db().doc(`championnats/${id}`).set(c);
      return { ok: true, id };
    }
    const id = String(data.id ?? '');
    if (!ID.test(id)) throw new HttpsError('invalid-argument', 'Championnat inconnu.');
    const ref = db().doc(`championnats/${id}`);
    if (action === 'arreter') {
      if (!(await ref.get()).exists) throw new HttpsError('not-found', 'Championnat inconnu.');
      await ref.update({ arrete: true, visibleJusqua: new Date(maintenant.getTime() + C.visibleApres * 3_600_000).toISOString() });
      return { ok: true };
    }
    // « Compléter avec ordi » : ajoute ou retire des équipes de l'ordinateur, avant la fin des inscriptions.
    if (action === 'ajouterOrdi' || action === 'retirerOrdi') {
      const n = action === 'ajouterOrdi' ? Number(data.nombre) : 0;
      const niveau = String(data.niveau ?? 'moyen') as NiveauOrdi;
      if (action === 'ajouterOrdi' && (!Number.isInteger(n) || n < 1 || n > C.maximum || !['facile', 'moyen', 'fort'].includes(niveau))) throw new HttpsError('invalid-argument', 'Nombre ou niveau impossible.');
      const fait = await db().runTransaction(async (tx) => {
        const d = (await tx.get(ref)).data();
        if (!d) throw new HttpsError('not-found', 'Championnat inconnu.');
        if (maintenant.toISOString() >= d.finInscriptions || d.arrete) throw new HttpsError('failed-precondition', 'Les inscriptions sont fermées.');
        const docs = (await tx.get(ref.collection('joueurs'))).docs;
        const ordis = docs.filter((x) => estOrdi(x.id));
        if (action === 'retirerOrdi') {
          ordis.forEach((x) => tx.delete(x.ref));
          tx.update(ref, { nbInscrits: FieldValue.increment(-ordis.length) });
          return ordis.length;
        }
        if (docs.length + n > C.maximum) throw new HttpsError('resource-exhausted', `${C.maximum} équipes au plus (${docs.length} déjà inscrites).`);
        let k = ordis.reduce((m, x) => Math.max(m, Number(x.id.slice(PREFIXE_ORDI.length)) + 1 || 0), 0);
        for (let i = 0; i < n; i++, k++) {
          const doc: JoueurDoc = { uid: `${PREFIXE_ORDI}${k}`, nom: nomOrdi(k), inscrit: maintenant.toISOString(), equipe: equipeOrdi(niveau, randomInt(1, 2 ** 31 - 1)), changements: 0, ordi: true };
          tx.set(ref.collection('joueurs').doc(doc.uid), doc);
        }
        tx.update(ref, { nbInscrits: FieldValue.increment(n) });
        return n;
      });
      return { ok: true, fait };
    }
    const joueurs = (await ref.collection('joueurs').get()).docs.map((x) => x.data() as JoueurDoc);
    return { ok: true, inscrits: joueurs.map((j) => ({ nom: j.nom, inscrit: j.inscrit, changements: j.changements, ordi: !!j.ordi })) };
  }

  // ---------- Joueurs ----------
  if (!requete.auth) throw new HttpsError('unauthenticated', 'Connexion nécessaire.');
  let c = await championnatActuel(maintenant);
  if (action === 'lire') {
    if (!c) return { ok: true, championnat: null };
    c = await avancer(c.id, maintenant);
    const ref = db().doc(`championnats/${c.id}`);
    const j = (await ref.collection('joueurs').doc(requete.auth.uid).get()).data() as JoueurDoc | undefined;
    // L'équipe adverse du tour en cours.
    const r = (c.tours?.length ?? 0) - 1;
    const m = r >= 0 && j ? c.tours![r].matchs.find((x) => x.includes(j.uid)) : undefined;
    const lui = m ? (m[0] === j!.uid ? m[1] : m[0]) : null;
    const joueurs = new Map<string, JoueurDoc>();
    if (lui) { const d = (await ref.collection('joueurs').doc(lui).get()).data() as JoueurDoc | undefined; if (d) joueurs.set(lui, d); }
    const { defaites: _d, ...public_ } = c;
    return { ok: true, championnat: public_, moi: monEtat(c, j, joueurs) };
  }
  if (!c) throw new HttpsError('not-found', 'Aucun championnat en cours.');
  const uid = compteReel(requete);
  const refC = db().doc(`championnats/${c.id}`);
  const refJ = refC.collection('joueurs').doc(uid);
  const phase = phaseChampionnat(c, maintenant).phase;

  if (action === 'inscrire') {
    if (phase !== 'inscriptions') throw new HttpsError('failed-precondition', 'Les inscriptions sont fermées.');
    const equipe = verifierEquipe(data.equipe);
    if (typeof equipe === 'string') throw new HttpsError('invalid-argument', equipe);
    if (JSON.stringify(equipe).length > 20_000) throw new HttpsError('invalid-argument', 'Équipe trop lourde.');
    const nom = String(data.nom ?? '').trim().slice(0, 20) || 'Équipe';
    const coach = verifierCoach(data.coach);
    const nouveau = await db().runTransaction(async (tx) => {
      const avant = await tx.get(refJ);
      const dc = await tx.get(refC);
      if (avant.exists) { tx.update(refJ, { equipe, nom }); return false; } // équipe mise à jour avant la fin des inscriptions
      if ((Number(dc.data()?.nbInscrits) || 0) >= C.maximum) throw new HttpsError('resource-exhausted', 'Le championnat est complet.');
      const doc: JoueurDoc = { uid, nom, inscrit: maintenant.toISOString(), equipe, changements: 0, ...(coach ? { coach } : {}) };
      tx.set(refJ, doc);
      tx.update(refC, { nbInscrits: FieldValue.increment(1) });
      return true;
    });
    return { ok: true, nouveau };
  }

  if (action === 'changer') {
    if (phase !== 'tour') throw new HttpsError('failed-precondition', 'Les changements se font pendant le championnat (avant : modifie ton inscription).');
    const carte = verifierCarte(data.carte);
    if (typeof carte === 'string') throw new HttpsError('invalid-argument', carte);
    const reste = await db().runTransaction(async (tx) => {
      const j = (await tx.get(refJ)).data() as JoueurDoc | undefined;
      if (!j) throw new HttpsError('permission-denied', 'Tu n\'es pas inscrit à ce championnat.');
      if (!enCourse(c!, uid)) throw new HttpsError('failed-precondition', 'Ton équipe est éliminée.');
      if (j.changements >= C.changements) throw new HttpsError('failed-precondition', `Tu as déjà fait tes ${C.changements} changements.`);
      const eq = remplacer(j.equipe, Number(data.index), carte);
      if (typeof eq === 'string') throw new HttpsError('invalid-argument', eq);
      tx.update(refJ, { equipe: eq, changements: j.changements + 1 });
      return C.changements - j.changements - 1;
    });
    return { ok: true, reste };
  }

  if (action === 'rapport') {
    if (phase !== 'tour') throw new HttpsError('failed-precondition', 'Pas de match en cours.');
    c = await avancer(c.id, maintenant);
    const r = Number(data.tour), i = Number(data.duel);
    if (r !== c.tours!.length - 1 || c.classement) throw new HttpsError('failed-precondition', 'Ce tour est terminé.');
    if (!Number.isInteger(i) || i < 0 || i > 4) throw new HttpsError('invalid-argument', 'Duel inconnu.');
    const tours = Array.isArray(data.tours) ? (data.tours as Rapport).slice(0, 500) : [];
    if (JSON.stringify(tours).length > 60_000) throw new HttpsError('invalid-argument', 'Combat trop long.');
    const t = c.tours![r];
    if (!t.matchs.some(([a, b]) => b !== null && (a === uid || b === uid))) throw new HttpsError('failed-precondition', 'Pas de match pour ton équipe à ce tour.');
    await db().runTransaction(async (tx) => {
      const j = (await tx.get(refJ)).data() as JoueurDoc | undefined;
      if (!j) throw new HttpsError('permission-denied', 'Tu n\'es pas inscrit à ce championnat.');
      const liste = [...(j.rapports?.[String(r)] ?? [])];
      while (liste.length < 5) liste.push(null);
      if (liste[i]) return; // jamais remplacé
      liste[i] = tours;
      tx.update(refJ, { [`rapports.${r}`]: liste });
    });
    return { ok: true };
  }

  // Victoire en combat classé en ligne (contre un joueur) avec le coach de l'équipe inscrite, pendant la D1.
  // Une par minute au plus (même limite que le classement en ligne).
  if (action === 'classe') {
    if (phase !== 'tour') return { ok: true, compte: false };
    const compte = await db().runTransaction(async (tx) => {
      const j = (await tx.get(refJ)).data() as JoueurDoc | undefined;
      if (!j || String(data.carte ?? '') !== j.equipe.coach.id) return false;
      if (Date.now() - (j.classeQuand ?? 0) < 60_000) return false;
      tx.update(refJ, { classe: (j.classe ?? 0) + 1, classeQuand: Date.now() });
      return true;
    });
    return { ok: true, compte };
  }

  if (action === 'recuperer') {
    if (phase !== 'fini' || (!c.classement && !c.annule)) throw new HttpsError('failed-precondition', 'Les récompenses arrivent à la fin du championnat.');
    const refP = db().doc(`portefeuilles/${uid}`);
    const recu = await db().runTransaction(async (tx) => {
      const j = (await tx.get(refJ)).data() as JoueurDoc | undefined;
      const etat = monEtat(c!, j, null);
      if (!etat.inscrit || !etat.recompense) throw new HttpsError('failed-precondition', 'Pas de récompense pour toi dans ce championnat.');
      const avant = await tx.get(refP);
      const p = avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null;
      const id = idCreditChampionnat(c!.id);
      const r = etat.recompense;
      const motif = (c!.annule ? `${c!.titre} : annulé, inscription remboursée` : `${c!.titre} : ${etat.place === 1 ? '1re' : `${etat.place}e`} place${etat.placeCoach ? `, coach ${etat.placeCoach === 1 ? '1er' : `${etat.placeCoach}e`}` : ''}`).slice(0, 100);
      if (!p?.credits?.some((x) => x.id === id)) {
        const nouveau = ajouterCredit(p, { pieces: r.pieces ?? 0, passJours: 0, motif, ...(r.epiques ? { epiques: r.epiques } : {}), ...(r.rares ? { rares: r.rares } : {}) }, id, maintenant);
        tx.set(refP, { ...nouveau, maj: FieldValue.serverTimestamp() });
      }
      tx.update(refJ, { recupere: true });
      return texteRecompense(r);
    });
    return { ok: true, recu };
  }
  throw new HttpsError('invalid-argument', 'Action inconnue.');
});
