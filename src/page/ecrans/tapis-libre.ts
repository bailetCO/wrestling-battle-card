// Le Tapis Libre dans le jeu (combats 3D, lot 5 ; Corentin, 17/12/2026) : lancé par son stand du Nexus, en lutte libre ou en Folkstyle,
// contre l'ordinateur, ouvert à tous (Corentin, 17/12/2026). L'écran et sa logique sont ceux de la maquette (src/page/tapis-libre/) ; le monde s'efface derrière, comme pour un duel,
// et « Retour » ramène devant le stand. Gain : 1 booster pour chacune des 3 premières victoires en solo du jour (Corentin, 25/12/2026).
import { monBadge } from './tag-club';
import type { Atouts, Mode } from '../../moteur/tapis-libre';
import type { OptionsScene, TapisLance } from '../../monde/scene-tapis-libre';
import { GABARIT_TAPIS } from '../tapis-libre/gabarit';
import { demarrerTapisLibre, type OptionsTapis } from '../tapis-libre/jeu';
import { garderChargement } from '../tapis-libre/garde-chargement';
import { niveauTapisLibre } from '../../moteur/premier-lancement';
import '../tapis-libre/tapis-libre.css';
import { S, app } from './commun';
import { ecranMonde, majAffichageMonde } from './monde';
import { ouvrirPause } from '../pause';
import { diagnosticPause } from '../diagnostic-pause';
import { optionsAnim, prisesMontrees } from '../anim-option';
import { coachTapisMonde } from '../../moteur/tapis-monde';
import { modeleJoueurTapis, photoJoueurTapis } from './skins';
import { boosterTapisSolo, sauver, sortirBoostersTapis, texteBoostersDuJour } from '../collection';
import { revelerPaquet } from './fin';

export interface Module3D { lancerTapisLibre: (c: HTMLElement, o?: OptionsScene) => TapisLance }
// Le module 3D du monde (monde.js), comme pour le duel : le fichier source en développement et dans l'aperçu.
export function charger(): Promise<Module3D> {
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene') as Promise<Module3D>;
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<Module3D>;
}

let enCours: { arreter: () => void } | null = null;

/** Mon lutteur, étape 7 : ton tag de Mon Club et sa couleur sur ta licence (rien sans tag). */
export function tagLicence(): { tag?: { badge: string; couleur: string } } {
  const id = S.collection.identiteClub;
  return id?.tag ? { tag: { badge: monBadge(), couleur: id.couleurs[0] } } : {};
}

/** Un adversaire choisi (un coach du Nexus) : son modèle 3D, son nom, son niveau, et ce que la fin du combat lui fait dire. */
export interface AdversaireTapis { modele: string; nom: string; niveau: number; fin: (gagne: boolean, raison?: string, score?: [number, number]) => string;
  /** Le modèle 3D de mon lutteur (classé sur le tapis, 19/12/2026) ; absent : le skin ou la tenue choisis dans Mon lutteur. */
  joueur?: string;
  /** Un combat du monde (D1, 22/12/2026) : les atouts de mon lutteur (le petit avantage de son niveau) ; absents : neutres. */
  atouts?: Atouts;
  /** Un combat imposé par une mission (Cocoach au bunker) : ni règles ni niveau à choisir, pas de revanche après une victoire ;
   *  `phrase` : une ligne de plus sur la carte d'accueil. */
  impose?: { phrase?: string; revanche?: 'defaite' | 'jamais' };
  /** Le nom de la sortie dans la Pause (« Retour au bunker ») ; absent : « Quitter le tapis » ou « Retour au stand ». */
  sortie?: string;
  /** L'entraîneur du bord du tapis (absent : Cocoach). */
  coach?: string }

/**
 * Ouvre le Tapis Libre par-dessus le monde (`mode` : les règles proposées d'abord ; `contre` : un adversaire choisi ;
 * `retour` : où l'on revient en le quittant, devant le stand par défaut, le menu principal depuis sa tuile Entraînement ;
 * `reglages` : ceux de l'écran Entraînement, et le combat part sans la carte d'accueil).
 */
export function ouvrirTapisLibre(mode: Mode = 'libre', contre?: AdversaireTapis, retour?: () => void, guideDirect?: OptionsTapis['guideDirect'],
  reglages?: Pick<OptionsTapis, 'niveau' | 'niveauReflexe' | 'expert' | 'sol' | 'direct' | 'periodesS' | 'aideSignal' | 'mesure'>): void {
  enCours?.arreter();
  S.tapisLigne = true; // le monde s'efface, comme pour un combat (ecrans/monde.ts)
  majAffichageMonde();
  document.documentElement.classList.add('tl-ouvert'); // on joue à l'horizontale : pas de « Remets ton téléphone droit » (tapis-libre.css)
  app.innerHTML = GABARIT_TAPIS.replace('<main class="tl"', '<main class="tl tl-jeu"');
  const page = app.querySelector<HTMLElement>('main.tl')!;
  let jeu: { arreter: () => void } | null = null, ferme = false;
  const sortir = () => {
    if (ferme) return; ferme = true;
    garde.arreter(); jeu?.arreter(); enCours = null; S.tapisLigne = false; document.documentElement.classList.remove('tl-ouvert'); window.removeEventListener('hashchange', sortir);
    if (app.querySelector('main.tl')) app.innerHTML = '';
    majAffichageMonde();
  };
  // Le retour : le monde est resté derrière ; on le rouvre s'il le faut.
  const suite = () => { if (retour) retour(); else if (location.hash === '#monde') ecranMonde(); else location.hash = '#monde'; };
  const rentrer = () => { sortir(); suite(); };
  // Les boosters du jour : « Lutter en solo » seulement (ni un adversaire choisi, ni l'Entraînement et ses réglages, ni le guide).
  const compteur = () => `${texteBoostersDuJour(S.collection, { type: 'tapis' })}.`;
  const ouvrirGains = () => {
    const boosters = sortirBoostersTapis(S.collection); sauver(S.collection);
    if (!boosters.length) return rentrer();
    const note = compteur(); sortir();
    revelerPaquet({ titre: 'Victoire au Tapis Libre', boosters, ouvert: false, note }, suite);
  };
  const gains: OptionsTapis['gains'] = contre || reglages || guideDirect ? undefined : {
    avant: compteur,
    victoire: () => {
      const gagne = boosterTapisSolo(S.collection, Math.random);
      if (gagne) sauver(S.collection); // il attend dans la boîte à récompenses, même si l'on quitte sans l'ouvrir
      const n = S.collection.aOuvrir.filter((r) => r.source === 'tapis').length;
      return { texte: `${gagne ? 'Tu gagnes un booster ! ' : ''}${compteur()}`, ...(n ? { bouton: n > 1 ? `Ouvrir mes ${n} boosters` : 'Ouvrir mon booster', ouvrir: ouvrirGains } : {}) };
    },
  };
  enCours = { arreter: sortir };
  window.addEventListener('hashchange', sortir);
  // WBC-05 : jamais sans sortie (« Retour » après 10 s de chargement ; si la 3D ne démarre pas, « Réessayer » et « Retour »).
  const garde = garderChargement(page, { retour: rentrer, reessayer: () => ouvrirTapisLibre(mode, contre, retour, guideDirect, reglages) });
  // Mon lutteur, dans les trois modes (Corentin, 25/12/2026 : les cartes gagnées servent au Tapis Libre) : le skin porté, sinon ma
  // tenue. La séquence de mesure garde le lutteur par défaut : deux téléphones se comparent sur la même scène.
  const joueur = contre?.joueur ?? (reglages?.mesure ? undefined : modeleJoueurTapis());
  // Je porte le skin de Cocoach : un autre coach au bord du tapis, pas deux Cocoach.
  const coach = contre?.coach ?? (joueur === 'cocoach' ? coachTapisMonde('cocoach') : undefined);
  const prises = prisesMontrees(S.collection.prises);
  void charger().then((m) => {
    if (ferme) return;
    try { jeu = demarrerTapisLibre(page, { ...tagLicence(), ...(joueur ? { photo: photoJoueurTapis() } : {}), scene: (c) => m.lancerTapisLibre(c, { ...(contre ? { adversaire: contre.modele } : {}), ...(joueur ? { joueur } : {}), ...(coach ? { coach } : {}), ...optionsAnim(), ...prises }), ...prises, mode, quitter: rentrer,
      // La célébration choisie dans Mon lutteur (absente : chacune à son tour) : jouée à la victoire et par le bouton Provocation.
      ...(S.collection.celebration ? { celebration: S.collection.celebration } : {}),
      // Le bouton pause : la Pause commune (Reprendre · Réglages · Menu principal), « Retour » vers d'où l'on vient en lien discret.
      pause: (p) => ouvrirPause({ mode: 'Tapis Libre', reprendre: p.reprendre, sortie: { nom: contre?.sortie ?? (retour ? 'Quitter le tapis' : 'Retour au stand'), faire: rentrer },
        reglages: [{ nom: 'Règles du combat', faire: p.regles }, { nom: 'Recommencer', faire: p.recommencer }], diagnostic: diagnosticPause(p.diagnostic), ...(p.surDiagnostic ? { surDiagnostic: true } : {}) }),
      // Le niveau proposé d'abord : celui de l'adversaire choisi, sinon celui de la réponse du premier lancement.
      ...(contre ? { nom: contre.nom, niveau: contre.niveau, fin: (g: boolean, info?: { score: [number, number]; raison: string }) => contre.fin(g, info?.raison, info?.score) } : { niveau: niveauTapisLibre(S.collection.experienceLutte, S.collection.duels3d ?? 0) }),
      ...(contre?.atouts ? { atoutsJoueur: contre.atouts } : {}), ...(contre?.impose ? { impose: contre.impose } : {}), // un combat du monde (D1)
      ...(gains ? { gains } : {}),
      ...(reglages ?? {}), // l'Entraînement (19/12/2026) : ses réglages passent avant le niveau proposé
      ...(guideDirect ? { guideDirect: { court: guideDirect.court, fini: () => { sortir(); guideDirect.fini(); } } } : {}) }); // le tapis s'arrête, la page prend la suite
    } catch (erreur) { garde.echec(erreur); } // la 3D refusée (WebGL) : le message au lieu d'un écran bloqué
  }, (erreur) => garde.echec(erreur, 'reseau'));
}
