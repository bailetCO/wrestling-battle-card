// WBC-RELAIS (23/12/2026) : le fil du Tapis à deux par la base en direct de Firebase, l'équivalent de `filRelais` (tapis-fil.ts).
// ESSAI, derrière une option éteinte (fil-option.ts). Ce fichier embarque la bibliothèque officielle de Firebase, lourde : il est
// construit à part (fil-firebase.js, vite.config.ts) et n'est téléchargé que si l'essai est allumé.
//
// Dans la base (règles : firebase/database.rules.json, `sallesTapis`) :
//   sallesTapis/<code>/j/h et j/i : qui tient chaque place (l'identifiant Firebase de l'hôte, de l'invité) ;
//   sallesTapis/<code>/h et i     : le dernier message de chacun, un texte. Seul celui qui tient la place l'écrit, seul l'autre le lit.
// Rien n'est gardé : en partant, chacun efface sa place et son message ; si le téléphone coupe, le serveur le fait à sa place.
//
// Une connexion peut tomber à tout moment (Wi-Fi vers 4G, écran verrouillé) : à chaque retour, on reprend sa place, PUIS on écoute
// (sans place, le serveur refuse l'écoute). Les messages perdus ne se renvoient pas : le dialogue du combat est fait pour.
import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import * as interne from 'firebase/app';
import { child, connectDatabaseEmulator, forceWebSockets, getDatabase, goOffline, goOnline, onDisconnect, onValue, ref, set, update } from 'firebase/database';
import { FileEnvois } from '../moteur/fil-essai';
import type { Role } from './enligne';
import type { FilTapis } from './tapis-fil';

export interface OptionsFilFirebase {
  code: string; role: Role;
  /** L'adresse de la base. */ base: string;
  /** Pour les essais sur le Mac : le serveur imité (« 127.0.0.1:9000 »), à la place de la vraie base. */ local?: string;
  /** La connexion du jeu (src/page/firebase.ts) : le joueur garde le même identifiant que partout ailleurs. */
  connexion: () => Promise<{ uid: string; jeton: string }>;
  reglages: { enRouteMax: number; confirmationMaxS: number; battementS: number; reessaiS: number; refusMax: number; jetonVerifieS: number };
  /** Ce que l'écran d'attente dit quand le serveur refuse la place plusieurs fois de suite. */ texteRefus: string;
}

type EcouteJeton = (jeton: string | null) => void;
/** La bibliothèque Firebase demande son jeton à un service « auth-internal », d'habitude fourni par firebase/auth. Le jeu a déjà sa
 *  connexion (par de simples appels web) : on lui branche la nôtre. Sinon, il faudrait un deuxième compte anonyme par joueur, et
 *  100 Ko de plus. C'est une porte interne de la bibliothèque : tests/fil-firebase.test.ts casse si une mise à jour la ferme. */
function brancherConnexion(app: FirebaseApp, connexion: OptionsFilFirebase['connexion'], ecoutes: Set<EcouteJeton>): void {
  const service = {
    getToken: async () => { const s = await connexion(); return { accessToken: s.jeton }; },
    getUid: () => null,
    addAuthTokenListener: (f: EcouteJeton) => { ecoutes.add(f); },
    removeAuthTokenListener: (f: EcouteJeton) => { ecoutes.delete(f); },
  };
  const { _addComponent } = interne as unknown as { _addComponent: (a: FirebaseApp, c: object) => void };
  _addComponent(app, { name: 'auth-internal', instanceFactory: () => service, type: 'PRIVATE', multipleInstances: false, serviceProps: {}, instantiationMode: 'LAZY', onInstanceCreated: null });
}

let numero = 0;
const heure = () => performance.now() / 1000;

export function ouvrirFilFirebase(o: OptionsFilFirebase): FilTapis {
  const R = o.reglages, moi = o.role === 'hote' ? 'h' : 'i', lui = o.role === 'hote' ? 'i' : 'h';
  const app = initializeApp({ databaseURL: o.base }, `wbc-fil-${++numero}`);
  const ecoutesJeton = new Set<EcouteJeton>();
  brancherConnexion(app, o.connexion, ecoutesJeton);
  forceWebSockets(); // sinon, après un essai raté, la bibliothèque repart par des requêtes répétées, bien plus lentes
  const db = getDatabase(app);
  if (o.local) { const [hote, port] = o.local.split(':'); connectDatabaseEmulator(db, hote, Number(port)); }
  const salle = ref(db, `sallesTapis/${o.code}`), partir = { [moi]: null, [`j/${moi}`]: null };

  let ecoute: (texte: string) => void = () => undefined;
  let fini = false, enLigne = false, enPlace = false, enPrise = false, refus = 0, vie = 0, bascule = heure(), ecrit = 0, demande: number | null = null;
  // `vie` : une par connexion ; `bascule` : heure du dernier changement (en ligne ou non) ; `ecrit` : dernière écriture ;
  // `demande` : depuis quand le serveur doit répondre pour la place (null : rien demandé).
  let arreterEcoute: (() => void) | null = null, reessai: ReturnType<typeof setTimeout> | null = null;

  const lacher = () => { enPlace = false; arreterEcoute?.(); arreterEcoute = null; };
  const plusTard = () => { if (fini) return; if (reessai) clearTimeout(reessai); reessai = setTimeout(() => void prendrePlace(), R.reessaiS * 1000); };
  /** Prendre sa place (en effaçant un vieux message resté là), demander au serveur de l'effacer si on coupe, puis écouter l'autre. */
  async function prendrePlace(): Promise<void> {
    if (fini || !enLigne || enPlace || enPrise) return;
    const v = vie;
    enPrise = true;
    try {
      const { uid } = await o.connexion();
      if (fini || v !== vie) return;
      ecrit = demande = heure();
      await update(salle, { [`j/${moi}`]: uid, [moi]: null }).finally(() => { if (v === vie) demande = null; });
      if (fini || v !== vie) return;
      void onDisconnect(salle).update(partir).catch(() => undefined);
      refus = 0; enPlace = true;
      arreterEcoute = onValue(child(salle, lui), (s) => { const t: unknown = s.val(); if (typeof t === 'string' && t) ecoute(t); }, () => { lacher(); plusTard(); });
    } catch { refus++; plusTard(); } finally {
      enPrise = false;
      if (v !== vie) void prendrePlace(); // la connexion a changé pendant qu'on prenait la place : à refaire sur la nouvelle
    }
  }

  // Refusé alors qu'on se croit en place : le serveur a cru le téléphone parti et a effacé sa place. On la reprend.
  const refuse = (v: number) => { if (!fini && enPlace && v === vie) { lacher(); void prendrePlace(); } };
  const file = new FileEnvois(R.enRouteMax, (texte) => { const v = vie; ecrit = heure(); return set(child(salle, moi), texte).catch((e: unknown) => { refuse(v); throw e; }); }, heure);
  /** Rien à dire (l'hôte qui attend son ami) : on redit sa place de temps en temps. Si le serveur l'avait effacée, elle revient ; si
   *  la connexion est morte sans le dire, la garde le voit à l'absence de réponse. */
  async function battre(): Promise<void> {
    const v = vie;
    ecrit = heure();
    const s = await o.connexion().catch(() => null); // le renouvellement du jeton peut traîner : ce n'est pas la base qui se tait
    if (!s || fini || !enPlace || v !== vie) return;
    ecrit = demande = heure();
    try { await set(child(salle, `j/${moi}`), s.uid); } catch { refuse(v); } finally { if (v === vie) demande = null; }
  }

  const arreterInfo = onValue(ref(db, '.info/connected'), (s) => {
    if (enLigne !== (s.val() === true)) bascule = heure();
    enLigne = s.val() === true; vie++; demande = null;
    lacher();
    if (enLigne) void prendrePlace();
  });
  // Connexion morte sans le dire (tunnel, changement de réseau) : plus rien n'est confirmé. On la refait au lieu d'attendre. Hors
  // ligne, on redemande aussi, de plus en plus rarement (un réseau très lent doit avoir le temps d'aboutir).
  let refaite = -R.confirmationMaxS, essais = 0;
  const garde = setInterval(() => {
    const t = heure();
    if (enLigne) essais = 0;
    if (enPlace && demande === null && t - ecrit > R.battementS) void battre();
    // En ligne, on compte depuis le retour au plus : les messages d'avant la coupure ne disent rien de la nouvelle connexion.
    const attendu = enLigne ? Math.min(t - bascule, Math.max(file.silence(), demande === null ? 0 : t - demande)) : t - bascule;
    if (attendu < R.confirmationMaxS || t - refaite < R.confirmationMaxS * 2 ** essais) return;
    refaite = t; if (!enLigne) essais++;
    goOffline(db); goOnline(db);
  }, 500);
  // Le jeton de connexion dure une heure : le jeu le renouvelle 5 minutes avant la fin ; on le donne à la base sans rien couper.
  let jeton = '';
  const verifierJeton = () => void o.connexion().then((s) => {
    if (jeton && s.jeton !== jeton) for (const f of ecoutesJeton) f(s.jeton);
    jeton = s.jeton;
  }).catch(() => undefined);
  verifierJeton();
  const renouveler = setInterval(verifierJeton, R.jetonVerifieS * 1000);

  return {
    envoyer(texte) { if (!fini && enPlace) file.envoyer(texte); },
    surMessage(fn) { ecoute = fn; },
    connecte: () => enLigne && enPlace,
    note: () => (refus >= R.refusMax ? o.texteRefus : null),
    fermer() {
      if (fini) return;
      fini = true;
      clearInterval(garde); clearInterval(renouveler); if (reessai) clearTimeout(reessai);
      const place = enPlace || enPrise, dernier = file.prendreAttente();
      arreterInfo(); lacher();
      // Le dernier mot part d'abord, puis la place s'efface ; au bout de 3 s, on ferme quand même (le serveur fera le ménage).
      const menage = place ? Promise.all([dernier ? set(child(salle, moi), dernier) : null, update(salle, partir)]).catch(() => undefined) : Promise.resolve();
      void Promise.race([menage, new Promise((r) => setTimeout(r, 3000))]).then(() => deleteApp(app)).catch(() => undefined);
    },
  };
}
