// Le Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026) : la lutte libre en déplacement libre, contre l'ordinateur, téléphone à
// l'horizontale. Ce fichier relie les règles (src/moteur/tapis-libre.ts) à la scène (src/monde/scene-tapis-libre.ts) et tient l'écran :
// score, endurance, équilibre, joystick, trois gros boutons à voyants (Jambes, Projection, Pré-action), conseil d'une ligne, jauge au sol,
// annonces. Une seule version pour la maquette privée (outils/tapis-libre/main.ts) et le jeu (src/page/ecrans/tapis-libre.ts, depuis le
// stand du Nexus) : l'écran (./gabarit.ts) est posé dans `page`, la scène 3D est donnée par l'appelant (`scene` : dans le jeu, elle vient
// du module 3D chargé à part). Clavier (ordinateur) : flèches pour bouger ; K jambes, L projection, J pré-action ; U sprawl et I bloquer
// (défense à la main) ; au sol : K ou Espace.
import { suivreTension } from '../musique-combat';
import { REGLES } from '../../moteur/config';
import { creerHasard } from '../../moteur/hasard';
import {
  avancer, attaqueDe, chanceAttaque, chancePreparer, conseil, conseilReflexe, coupDEnvoi, gesteReflexe, signalDefense, type BoutonReflexe, curseurSol, dansLaZone, dansLeCoeur, gesteDuBouton, grandePrete, viseSol, niveauEffet, peutLancer, pointsDanger, tapisNeuf, zoneEndurance, zoneSol,
  type Atouts, type Bouton, type Commande, type EtatTapis, type Evenement, type Mode, type Qui,
} from '../../moteur/tapis-libre';
import { atoutsIA, commandeIA, elanIA, memoireIA, NIVEAUX_REFLEXE, NIVEAUX_TAPIS, type MemoireIA } from '../../moteur/tapis-libre-ia';
import { avancerGuide, commandePartenaire, ETAPES, guideNeuf, hasardGuide, sauterEtape, texteEtape, type Guide } from '../../moteur/tapis-libre-guide';
import { nomVu, type ChoixPrises } from '../../moteur/prises-choisies';
import { sonsDe } from '../../moteur/tapis-libre-sons';
import { positionAVenir } from '../../moteur/sol-positions';
import { commandePartenaireEssai, entretenirEssai, entretenirEssaiSol, essaiNeuf, FICHES, THEMES, type Fiche } from '../../moteur/tapis-libre-glossaire';
import { CLE_REVANCHE, commandeDeCle, type PhaseLigne, type Places } from '../../moteur/tapis-libre-ligne';
import { deplacer, lacher, mancheNeuf, neutre, poser } from './manche';
import { auPlus } from './attente';
import { surAppui } from '../appui-fiable';
import { compteurAllume, diagnosticPermis } from '../perf-admin';
import type { BaseDiagnostic } from '../diagnostic-pause';
import { bilanImages, mesureNeuve, noterImage, oublierProchaine, texteDiagnostic } from '../mesure-images';
import { avancerMesure, commandesMesure, etatMesure, hasardMesure, sequenceNeuve, TRANCHES_MESURE, type SequenceMesure } from '../../moteur/tapis-libre-mesure';
import { entrerTranche, finirSuivi, gelerTranche, noterTranche, oublierTranche, reelTotal, suiviNeuf, texteTranches, type SuiviTranches } from '../mesure-sequence';
import type { MesuresScene, TapisLance } from '../../monde/scene-tapis-libre';
import { jouer, preparerSon, sonFin, vibrer } from '../son';

/** Le combat à deux, en ligne (19/12/2026) : l'écran ne fait plus tourner les règles ni l'ordinateur, il suit ce meneur
 *  (src/page/ecrans/tapis-libre-ligne.ts, qui tient le fil entre les deux téléphones). */
export interface MeneurLigne {
  /** Ce téléphone est l'invité (il regarde le combat en miroir, que le meneur lui donne déjà retourné). */
  invite: boolean;
  nomAdverse: string;
  /** La célébration de l'adversaire (sa victoire, sa provocation). */
  celebrationAdverse?: string;
  /** Le tag de son club, en badge déjà prêt (HTML sûr : src/page/ecrans/tag-club.ts). */
  badgeAdverse?: string;
  /** L'écran est prêt (la scène 3D est chargée). */
  pret: () => void;
  /** À chaque image : le joystick (dans la vue du joueur) et les boutons touchés ; rend où en est le combat. `muet` : l'autre ne répond plus. */
  /** Chez l'invité : où montrer les deux lutteurs à cette image (le mien suit mon joystick sans attendre l'hôte). */
  places?: (e: EtatTapis, dt: number, moi: { x: number; z: number }) => Places;
  image: (x: number, z: number, touches: string[]) => { etat: EtatTapis | null; faits: Evenement[]; phase: PhaseLigne; dans: number; partie: number; muet: boolean };
  /** Le combat est fini : qui a gagné, et comment (`abandon` : l'un des deux a quitté ; `coupure` : la connexion est perdue).
   *  `parti` (F3 bis, J8, J9) : c'est ce joueur qui a quitté l'appli trop longtemps. */
  resultat: () => { gagne: boolean; raison: 'combat' | 'abandon' | 'coupure'; parti?: boolean };
  /** Qui demande la revanche (moi, lui), et si elle est encore possible. */
  revanche: () => { moi: boolean; lui: boolean; possible: boolean };
}

export interface OptionsTapis {
  /** À deux, en ligne. */
  ligne?: MeneurLigne;
  /** La scène 3D, posée dans le conteneur donné. */
  scene: (conteneur: HTMLElement) => TapisLance;
  /** Les règles proposées d'abord (lutte libre ou Folkstyle). */
  mode?: Mode;
  /** Dans le jeu : rentrer (les boutons « Retour » et « Quitter le tapis » apparaissent). */
  quitter?: () => void;
  /** L'adversaire : son nom sur la licence (sinon le niveau de l'ordinateur) et le niveau proposé d'abord (0 à 2). */
  nom?: string;
  niveau?: number;
  /** La fin d'un combat (pas de l'entraînement) : rend une phrase ajoutée à la carte de fin (les gains, par exemple). */
  fin?: (gagne: boolean, info?: { score: [number, number]; raison: string }) => string | void;
  /**
   * Ce qu'une victoire en solo rapporte (Corentin, 25/12/2026) : `avant`, la ligne ajoutée à la carte d'accueil ; `victoire`, la
   * phrase de la carte de fin et, s'il y a un booster à ouvrir, son bouton. À part de `fin` : la séquence de mesure reste possible.
   */
  gains?: { avant: () => string; victoire: () => { texte: string; bouton?: string; ouvrir?: () => void } };
  /**
   * Dans le jeu : la Pause commune (src/page/pause.ts) au lieu de la fenêtre de la maquette. Le combat est déjà figé ; elle
   * reçoit de quoi le reprendre, montrer les règles (le combat reste figé jusqu'à leur fermeture) et recommencer.
   */
  /** `diagnostic` : seulement pour l'administrateur (lot F2.1d) ; la page y ajoute la version et l'appareil. */
  pause?: (p: { reprendre: () => void; regles: () => void; recommencer: () => void; diagnostic?: { texte: (base: BaseDiagnostic) => string; mesurer?: () => void }; surDiagnostic?: boolean }) => void;
  /**
   * Le premier lancement (17/12/2026) : l'entraînement guidé part tout de suite, sans la carte d'accueil, avec « Passer
   * l'étape » et « Passer le tuto » ; `court` : les phrases courtes de Cocoach ; `fini` : à la fin du guide (fini ou passé).
   */
  guideDirect?: { court: boolean; fini: () => void };
  /**
   * Lancé de l'Entraînement (19/12/2026) : le combat part tout de suite, sans la carte d'accueil, avec ces réglages
   * (`niveauReflexe` : de 0 à 12 ; `expert` : la défense à la main ; `sol` : le sol du style Réflexe).
   */
  direct?: boolean;
  /** Lot F2.2b (22/12/2026) : la séquence de mesure de 90 s part tout de suite, sans la carte d'accueil (adresse ?mesure,
   *  administrateur ou Mac seulement : src/page/perf-admin.ts). */
  mesure?: boolean;
  /** Les durées des périodes choisies à l'Entraînement (pour le style `mode` seulement). */
  periodesS?: readonly number[];
  /** Style Réflexe : l'aide « signal ralenti » (la fenêtre de défense du joueur multipliée). */
  aideSignal?: number;
  niveauReflexe?: number;
  expert?: boolean;
  sol?: boolean;
  /** Mon lutteur, étape 7 : le tag de Mon Club sur ta licence (badge déjà prêt) et la couleur de son liseré. */
  tag?: { badge: string; couleur: string };
  /** La photo de ta licence : la personne du skin porté, ou ton personnage (absente : l'image par défaut). */
  photo?: string;
  /** La célébration du joueur, jouée à sa victoire et par le bouton Provocation (une de REGLES.primeTime.lutteur.celebrations). Sans elle : chacune à son tour. */
  celebration?: string;
  /** Les animations choisies dans Mon lutteur, les miennes et celles de l'adversaire (en ligne) : chaque prise est annoncée sous son vrai nom ; à l'essai du Hanché, la Grande Prise est toujours prête. */
  prises?: ChoixPrises; prisesAdverses?: ChoixPrises;
  /** Un combat du monde (D1, 22/12/2026) : les atouts de mon lutteur en combat (le petit avantage de son niveau,
   *  src/moteur/tapis-monde.ts) ; absents : neutres (1), comme partout ailleurs. L'entraînement reste neutre. */
  atoutsJoueur?: Atouts;
  /**
   * Un combat du monde imposé par une mission (Cocoach au bunker) : ni le choix des règles ni celui du niveau sur la carte
   * d'accueil, et pas de revanche après une victoire (comme le combat BD : la mission est réussie). `phrase` : une ligne de plus
   * sous le texte d'accueil (l'avantage de mon lutteur).
   */
  impose?: { phrase?: string; /** Quand la revanche est proposée : après une défaite (absent), ou jamais (un combat par jour). */ revanche?: 'defaite' | 'jamais' };
}

/** Lance le Tapis Libre dans `page` (l'élément `main.tl` de ./gabarit.ts). Rend de quoi l'arrêter (la scène, les écoutes, la boucle). */
export function demarrerTapisLibre(page: HTMLElement, o: OptionsTapis): { arreter: () => void } {
  let fini = false, boucle = 0;
  const ecoutes: [EventTarget, string, EventListener][] = [];
  const ecouter = (cible: EventTarget, type: string, f: (x: never) => void) => { cible.addEventListener(type, f as EventListener); ecoutes.push([cible, type, f as EventListener]); };
  const C = REGLES.combat3d.tapisLibre, PAS = 1 / 60;
  const id = <T extends HTMLElement = HTMLElement>(n: string) => (n === 'page' ? page : page.querySelector(`#${n}`)) as T;
  const annonce = id('annonce'), aide = id('aide'), points = [id('points0'), id('points1')], temps = id('temps'), periode = id('periode');
  const souffles = [id('souffle0'), id('souffle1')], tetes = [id('tete0'), id('tete1')], alerte = id('alerte');
  const scene = o.scene(id('scene'));
  type Etape = 'charge' | 'accueil' | 'combat' | 'fin';
  // WBC-11 (gel de départ, 22/12/2026) : des repères sans affichage (`performance.mark`, lus par outils/mesure-f2 et la trace
  // Chrome) : la fin du chargement, la première image de chaque combat, le premier pas des règles (les commandes répondent).
  // `reperes` : 1 = première image notée, 2 = premier pas noté ; remis à zéro à chaque combat.
  let reperes = 0;
  const etape = (x: Etape) => { if (x === 'combat') reperes = 0; page.dataset.etape = x; };

  // Style Réflexe : 13 niveaux (0 à 12). Un adversaire du jeu réglé sur 3 niveaux (coach du Nexus…) prend le niveau correspondant.
  let niveauR: number = o.niveauReflexe !== undefined ? Math.min(Math.max(Math.round(o.niveauReflexe), 0), NIVEAUX_REFLEXE.length - 1)
    : o.niveau === undefined ? C.reflexe.niveauDepart : C.reflexe.niveauxDuJeu[Math.min(Math.max(o.niveau, 0), 2)];
  const niv = (m: Mode) => (m === 'reflexe' ? niveauR : niveau);
  // Style Réflexe : le sol est en option (éteint par défaut), retenu sur ce téléphone si c'est possible.
  const CLE_SOL = 'wbc-tapis-libre-sol'; let solR: boolean = C.reflexe.sol; try { const v = localStorage.getItem(CLE_SOL); if (v) solR = v === 'oui'; } catch { /* pas de mémoire */ }
  if (o.sol !== undefined) solR = o.sol;
  let niveau = Math.min(Math.max(o.niveau ?? 0, 0), NIVEAUX_TAPIS.length - 1), expert = !!o.expert, mode: Mode = o.mode ?? 'libre', graine = Date.now() % 2 ** 31, hasard = creerHasard(graine);
  // Style Réflexe : la défense est toujours à la main (au signal).
  // Un combat du monde (D1) : les atouts de mon lutteur (le petit avantage de son niveau) ; l'entraînement reste neutre.
  const neutres: Atouts = { attaque: 1, defense: 1 };
  const neuf = (m: Mode = mode, combat = true) => tapisNeuf({ elan: [1, elanIA(niv(m), m)], atouts: [combat ? o.atoutsJoueur ?? neutres : neutres, atoutsIA(niv(m), m)], manuel: [expert || m === 'reflexe', false], mode: m, ...(m === 'reflexe' ? { sol: solR } : {}),
    ...(o.periodesS && m === o.mode ? { periodesS: o.periodesS } : {}), ...(o.aideSignal && m === 'reflexe' ? { aideSignal: o.aideSignal } : {}) }); // la durée choisie à l'Entraînement, pour son style seulement
  /** Le premier combat guidé (l'entraînement), quand il est en cours. */
  let guide: Guide | null = null;
  let e: EtatTapis = neuf(), memoire: MemoireIA = memoireIA(hasard, niv(mode), mode);
  let demande: string | null = null, enPause = false, partie = 0;
  const essai = { ia: true }; // pour les essais : l'ordinateur peut être mis au repos

  // ---------- Les annonces ----------
  // Les infos du combat (« Luttez ! », « Au centre », « 2e période »…) s'écrivent au centre de l'écran ; les actions d'un lutteur
  // (sa prise, ses points, « Raté », « Bloque ! »…) sous sa licence, dans son coin.
  let numero = 0;
  const dire = (titre: string, sous = '', ton = '', duree = 1500) => {
    const n = ++numero;
    annonce.replaceChildren(); annonce.dataset.ton = ton; annonce.classList.remove('montre');
    if (!titre) return;
    const a = document.createElement('strong'); a.textContent = titre; annonce.append(a);
    if (sous) { const b = document.createElement('em'); b.textContent = sous; annonce.append(b); }
    void annonce.offsetWidth; annonce.classList.add('montre');
    if (duree) setTimeout(() => { if (n === numero) dire(''); }, duree);
  };
  const actions = [id('action0'), id('action1')], numeros = [0, 0], points_el = [id('points0'), id('points1')];
  /** Une action de ce lutteur, sous sa licence. `ton` : or (réussi), rouge (raté), bleu (bloqué), points, ou rien. */
  const agir = (qui: Qui, titre: string, ton = '', sous = '', duree = 1700) => {
    const x = actions[qui], n = ++numeros[qui];
    x.replaceChildren(); x.dataset.ton = ton; x.classList.remove('montre');
    if (!titre) return;
    const a = document.createElement('strong'); a.textContent = titre; x.append(a);
    if (sous) { const b = document.createElement('em'); b.textContent = sous; x.append(b); }
    void x.offsetWidth; x.classList.add('montre');
    setTimeout(() => { if (n === numeros[qui]) agir(qui, ''); }, duree);
  };
  const FK = C.folk, FINS_FOLK: Record<string, string> = { ecart: '15 points d’écart', criteres: 'À égalité : le temps de contrôle, puis le dernier point', or: 'En mort subite' };
  const FINS: Record<string, string> = { abandon: 'Sur abandon', coupure: 'Le combat s’arrête là', parti: 'Appli quittée trop longtemps', 'parti-abandon': 'Appli quittée trop longtemps', ecart: '10 points d’écart', tombe: 'Par tombé', temps: 'Aux points', criteres: 'À égalité : la plus grosse prise, puis le dernier point', or: 'Au point en or' };
  /** La réponse du défenseur à une prise, selon son issue. */
  const REPONSES: Record<string, [string, string]> = { bloquee: ['Bloque !', 'bleu'], ecrasee: ['Écrase !', 'bleu'], contree: ['Contre !', 'or'] };
  /** Les annonces d'un lutteur écrites sous sa licence : [texte, ton]. Les autres vont au centre. */
  const SOUS_LICENCE: Record<string, [string, string]> = { 'Dans le vide': ['Dans le vide', 'rouge'], 'Raté': ['Raté', 'rouge'], 'Passivité': ['Passivité', 'rouge'], 'Feinte !': ['Feinte réussie', 'or'], 'Debout !': ['Relevé !', 'or'], 'Dégagé !': ['Dégagé !', 'bleu'], 'Sorti !': ['Sorti !', 'or'], 'Fuite du tapis': ['Fuite du tapis', 'rouge'], 'Provocation': ['Provocation !', 'or'] };
  // ---------- Une prise réussie : l'arrêt doré, l'éclaboussure, le coup de projecteur ----------
  const EF = C.effets, sceneEl = id('scene'), eclair = id('eclair'), claque = id('claque');
  const calme = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  /** Secondes d'arrêt sur image encore à tenir : le combat ne bouge pas, les effets continuent. */
  let gel = 0, cinema = 0;
  /** Quand le joueur a raté son dernier geste au sol (« Raté : attends un instant » ne se dit que là). */
  let rateA = -Infinity;
  /** La place d'un élément dans la page (qu'elle soit couchée ou non). */
  const placeDe = (x: HTMLElement) => { let l = x.offsetWidth / 2, t = x.offsetHeight / 2; for (let o: HTMLElement | null = x; o && o !== page; o = o.offsetParent as HTMLElement | null) { l += o.offsetLeft; t += o.offsetTop; } return { x: l, y: t }; };
  function frapper(qui: Qui, points: number, raison: string) {
    const n = niveauEffet(points, raison); if (!n) return;
    scene.impact(qui, n); gel = EF.arretS[n];
    const p = scene.lieuImpact(), X = `${p.x.toFixed(0)}px`, Y = `${p.y.toFixed(0)}px`;
    eclair.style.setProperty('--x', X); eclair.style.setProperty('--y', Y);
    if (!calme) {
      // L'éclair et l'image qui tremble : de plus en plus fort avec le niveau (pas de rayons : seul l'avatar du lutteur s'illumine).
      eclair.animate([{ opacity: 0.25 + 0.2 * n }, { opacity: 0 }], { duration: 160 + 90 * n, easing: 'ease-out' });
      const A = EF.secoussePx[n], pas = 9, images = Array.from({ length: pas + 1 }, (_, i) => { const k = 1 - i / pas, a = i * 2.4; return { transform: `translate(${(Math.sin(a) * A * k).toFixed(1)}px, ${(Math.cos(a * 1.3) * A * k * 0.8).toFixed(1)}px)` }; });
      sceneEl.animate(images, { duration: EF.secousseS[n] * 1000, easing: 'linear' });
    }
    if (EF.projecteur[n] && !calme) { cinema = EF.sombreS[n]; page.classList.add('cinema'); }
    // Les points claquent en grand au point de chute, tiennent un instant, puis filent vers la licence de celui qui marque.
    if (points > 0) {
      const but = placeDe(points_el[qui]), taille = 0.62 + 0.19 * n;
      claque.textContent = `+${points}`; claque.dataset.qui = String(qui);
      const ici = (x: number, y: number, e: number) => `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) translate(-50%, -50%) scale(${e})`; let x0 = p.x, y0 = Math.max(110, p.y - 70);
      // Une annonce est à l'écran (elle arrive en même temps) : les points claquent à côté d'elle (en dessous si la place manque), jamais par-dessus.
      // (Places dans la page, jamais dans la fenêtre : téléphone debout, la page est tournée. L'annonce est remontée de sa demi-hauteur.)
      queueMicrotask(() => { const T = annonce.querySelector('strong'), h = annonce.offsetHeight / 2, y = placeDe(annonce).y - h; if (T?.offsetWidth && y0 < y + h + 44) { const droite = placeDe(T).x + T.offsetWidth / 2; if (droite + 120 < page.offsetWidth) { x0 = droite + 62; y0 = y; } else y0 = y + h + 44; }
      claque.animate([
        { opacity: 0, transform: ici(x0, y0, taille * 2.6), offset: 0 }, { opacity: 1, transform: ici(x0, y0, taille * 0.9), offset: 0.13 }, { opacity: 1, transform: ici(x0, y0, taille), offset: 0.2 },
        { opacity: 1, transform: ici(x0, y0 - 8, taille * 1.04), offset: 0.66 }, { opacity: 0.9, transform: ici(but.x, but.y, 0.3), offset: 0.97 }, { opacity: 0, transform: ici(but.x, but.y, 0.25), offset: 1 },
      ], { duration: 1150 + 220 * n, easing: 'ease-in-out' }); });
    }
  }
  /** Le nom de la prise que l'on voit (annonce, points) : celui de l'animation choisie, si c'est elle qui se joue ; sinon `texte`, celui des règles. */
  const nomme = (texte: string, siVrai: boolean): string => (siVrai ? nomVu(e.scene?.meneur === 1 ? o.prisesAdverses : o.prises, e.mode, e.scene, texte) : texte);
  function raconter(ev: Evenement[]) {
    // Le son (sifflet, impacts, public : src/moteur/tapis-libre-sons.ts) et la vibration des points.
    for (const x of sonsDe(ev)) jouer(x.nom, x.apres);
    for (const x of ev) if (x.type === 'points' || (x.type === 'annonce' && x.texte === 'Plaqué !')) vibrer(x.qui === 0 ? 'marque' : 'encaisse'); else if (x.type === 'annonce' && x.texte === 'Tombé !') vibrer('tombe');
    for (const x of ev) if (x.type === 'annonce' && x.texte === 'Raté' && x.qui === 0) rateA = performance.now();
    let dit = false; // une annonce est à l'écran : « Au centre », qui arrive en même temps, ne la cache pas
    for (const x of ev) {
      if (x.type === 'scene') { agir(x.qui!, nomme(x.texte ?? '', e.scene?.titre === x.texte), '', '', 2200); const r = REPONSES[x.sous ?? '']; if (r) agir(x.qui === 0 ? 1 : 0, r[0], r[1], '', 2200); }
      else if (x.type === 'points') { agir(x.qui!, `+${x.n}`, 'points', nomme(x.texte ?? '', e.scene?.meneur === x.qui), 2600); frapper(x.qui!, x.n ?? 0, x.texte ?? ''); }
      else if (x.type === 'annonce') { if (x.texte === 'Tombé !') frapper(x.qui!, 0, 'Tombé'); else if (x.texte === 'Plaqué !') frapper(x.qui!, REGLES.combat3d.tapisLibre.points.retournement, ''); const s = x.qui !== undefined ? SOUS_LICENCE[x.texte ?? ''] : undefined; if (s) agir(x.qui!, s[0], s[1]); else { dit = true; dire(x.texte ?? '', x.sous ?? '', x.ton ?? '', 1500); } }
      else if (x.type === 'centre') { if (!dit) dire('Au centre', '', '', 1400); }
      else if (x.type === 'erreur') { if (x.qui === 0) dire(x.texte ?? '', x.sous ?? '', 'rouge', 1300); }
      else if (x.type === 'effet') scene.effet(x.qui!, x.ton ?? '');
      else if (x.type === 'signal') scene.signal();
      // Pendant l'essai d'une prise, un tombé ne finit rien : on recommence à la même place.
      else if (x.type === 'fin') { if (ficheEssai) { e = essaiNeuf(ficheEssai, hasard); dire('Tombé !', 'On recommence', 'or', 1400); } else finir(x.qui!, x.texte ?? ''); }
    }
  }

  // ---------- Le joystick et les boutons ----------
  const manche = id('manche'), socle = id('socle'), pouce = id('pouce'), baton = mancheNeuf(), RAYON = 46, touches = new Set<string>();
  // Téléphone debout : la page est couchée d'un quart de tour (on joue toujours à l'horizontale, même si l'application ne tourne pas).
  let couche = false;
  function orienter() {
    const L = document.body.clientWidth, H = document.body.clientHeight, avant = couche;
    couche = L < H && L <= 600; document.documentElement.classList.toggle('couche', couche);
    // Le téléphone a vraiment tourné : l'ancien repère du doigt ne vaut plus (WBC-01). Une simple barre du navigateur qui bouge ne coupe rien.
    if (couche !== avant) neutraliser();
    page.style.width = couche ? `${H}px` : ''; page.style.height = couche ? `${L}px` : ''; page.style.transform = couche ? `translateX(${L}px) rotate(90deg)` : '';
    // L'arc des huit boutons tient dans la hauteur de l'écran (sous les licences) : il rétrécit sur un écran bas, téléphone couché.
    const haut = couche ? L : H; page.style.setProperty('--echelle', String(Math.max(0.66, Math.min(1, (haut - 146) / 218))));
  }
  ecouter(window, 'resize', orienter); orienter();
  /** Le doigt, dans le repère de la page (couchée ou non). */
  const lieu = (x: PointerEvent) => { const b = document.body.getBoundingClientRect(); return couche ? { x: x.clientY - b.top, y: document.body.clientWidth - (x.clientX - b.left) } : { x: x.clientX - b.left, y: x.clientY - b.top }; };
  /** Le centre du joystick, dans le repère de la page. */
  const centreSocle = () => { let l = socle.offsetWidth / 2, t = socle.offsetHeight / 2; for (let o: HTMLElement | null = socle; o && o !== page; o = o.offsetParent as HTMLElement | null) { l += o.offsetLeft; t += o.offsetTop; } return { x: l, y: t }; };
  // Le joystick (règles sans affichage : ./manche.ts, ticket WBC-01 du 21/12/2026). Un doigt qui se pose prend toujours la main,
  // même si l'ancien n'a jamais été relâché ; tout doigt perdu (capture perdue, relâché ailleurs, appli cachée, pause) remet au neutre.
  const dessiner = (d: { x: number; y: number } | null) => { if (d) pouce.style.transform = `translate(${d.x}px, ${d.y}px)`; };
  function auNeutre() { pouce.style.transform = ''; socle.classList.remove('tenu'); }
  manche.addEventListener('pointerdown', (x) => {
    x.preventDefault();
    // Le joystick reste à sa place (Corentin, 18/12/2026) : le pouce part de son centre, où qu'il se pose.
    dessiner(poser(baton, x.pointerId, centreSocle(), lieu(x), RAYON)); socle.classList.add('tenu');
    try { manche.setPointerCapture(x.pointerId); } catch { /* capture refusée : les écoutes de la fenêtre prennent le relais */ }
  });
  manche.addEventListener('pointermove', (x) => dessiner(deplacer(baton, x.pointerId, lieu(x), RAYON)));
  // Un doigt encore posé sur la zone reprend la main au neutre : le joystick reste « tenu », le pouce revient au centre.
  const lacherDoigt = (x: PointerEvent) => { if (lacher(baton, x.pointerId)) { if (baton.doigt === -1) auNeutre(); else pouce.style.transform = ''; } };
  manche.addEventListener('pointerup', lacherDoigt); manche.addEventListener('pointercancel', lacherDoigt);
  manche.addEventListener('lostpointercapture', lacherDoigt as EventListener);
  // Relâché hors du joystick sans capture : la fenêtre l'entend quand même.
  ecouter(window, 'pointerup', lacherDoigt); ecouter(window, 'pointercancel', lacherDoigt);
  /** Tout au neutre : joystick et touches du clavier tenues (appli cachée, fenêtre quittée, pause, téléphone tourné). */
  function neutraliser() { neutre(baton); auNeutre(); touches.clear(); }
  ecouter(document, 'visibilitychange', () => { if (document.hidden) neutraliser(); });
  ecouter(window, 'blur', neutraliser); ecouter(window, 'pagehide', neutraliser);
  const CLAVIER: Record<string, Bouton> = { k: 'jambes', l: 'projection', j: 'preparer' }, CLAVIER_EXPERT: Record<string, string> = { u: 'sprawl', i: 'post' };
  // Style Réflexe : K impact 2 jambes, O single leg, P contrôle jambe, L hanché, J matraquage, H feinte, U sprawl, I contrôle nuque.
  const CLAVIER_R: Record<string, BoutonReflexe> = { k: 'impact', o: 'single', p: 'jambe', l: 'hanche', j: 'matraquage', h: 'feinte', u: 'sprawl', i: 'nuque' };
  ecouter(window, 'keydown', (x: KeyboardEvent) => {
    if (x.repeat) return; const t = x.key.length === 1 ? x.key.toLowerCase() : x.key; touches.add(t);
    if (page.dataset.etape !== 'combat') return;
    if (e.phase === 'choix') { const p = ({ 1: 'debout', 2: 'dessus', 3: 'dessous' } as Record<string, string>)[t]; if (p) appuyer(`g:choix-${p}`); return; }
    if (t === 'g') provoquer(); else if (e.phase === 'sol' && e.mode !== 'reflexe') { if (t === 'k' || t === ' ') appuyer('g:sol'); } else if (e.mode === 'reflexe') { if (CLAVIER_R[t]) appuyer(`r:${CLAVIER_R[t]}`); } else if (CLAVIER[t]) toucher(CLAVIER[t]); else if (expert && CLAVIER_EXPERT[t]) appuyer(`g:${CLAVIER_EXPERT[t]}`);
  });
  ecouter(window, 'keyup', (x: KeyboardEvent) => { touches.delete(x.key.length === 1 ? x.key.toLowerCase() : x.key); });
  const direction = (): { x: number; y: number } => {
    let x = baton.x, y = baton.y;
    if (touches.has('ArrowLeft')) x -= 1; if (touches.has('ArrowRight')) x += 1; if (touches.has('ArrowUp')) y += 1; if (touches.has('ArrowDown')) y -= 1;
    const n = Math.hypot(x, y); return n > 1 ? { x: x / n, y: y / n } : { x, y };
  };
  const demander = (g: string | null) => { if (g && page.dataset.etape === 'combat' && !enPause) demande = g; };
  /** Un des trois boutons : le geste qui part dépend de la distance. */
  /** Un bouton, par son nom (`r:impact`, `b:jambes`, `g:sol`… : src/moteur/tapis-libre-ligne.ts). Contre l'ordinateur, il devient
   *  tout de suite le geste de la situation ; à deux, il part chez le meneur (l'invité joint ce qu'il a visé sur sa jauge du sol). */
  const touchesLigne: string[] = [];
  const appuyer = (cle: string) => {
    if (!o.ligne) return demander(commandeDeCle(e, 0, cle).geste ?? null);
    if (page.dataset.etape === 'combat' && touchesLigne.length < 8) touchesLigne.push(cle === 'g:sol' && o.ligne.invite ? `s:${viseSol(e, 0, 0)}` : cle);
  };
  const toucher = (b: Bouton) => appuyer(`b:${b}`);
  const gros = [...page.querySelectorAll<HTMLButtonElement>('#gestes [data-bouton]')], defenses = [...page.querySelectorAll<HTMLButtonElement>('#gestes [data-geste]')], bProjection = id<HTMLButtonElement>('projection');
  const huit = [...page.querySelectorAll<HTMLButtonElement>('#gestes-r [data-r]')], bProjectionR = id<HTMLButtonElement>('projection-r'), maintenantBouton = id('maintenant-bouton');
  // La Provocation (les trois styles) : la célébration choisie du joueur ; sans choix, chacune à son tour.
  const bProvoc = id<HTMLButtonElement>('provoc'), CELEBRATIONS = REGLES.primeTime.lutteur.celebrations.map((c) => c.id); let rangProvoc = 0;
  const provoquer = () => { if (guide || !peutLancer(e, 0, 'provocation')) return; scene.celebrer?.(0, o.celebration ?? CELEBRATIONS[rangProvoc++ % CELEBRATIONS.length]); appuyer('g:provocation'); };
  bProvoc.addEventListener('pointerdown', (x) => { x.preventDefault(); provoquer(); });
  const fleche = id('fleche'), flecheTexte = id('fleche-texte'), flecheBarre = id('fleche-barre');
  for (const b of huit) b.addEventListener('pointerdown', (x) => { x.preventDefault(); appuyer(`r:${b.dataset.r}`); });
  // Au premier contact du doigt (pas au relâché) : c'est une question de moment.
  for (const b of gros) b.addEventListener('pointerdown', (x) => { x.preventDefault(); toucher(b.dataset.bouton as Bouton); });
  for (const b of defenses) b.addEventListener('pointerdown', (x) => { x.preventDefault(); appuyer(`g:${b.dataset.geste}`); });
  const bSol = id<HTMLButtonElement>('sol-bouton'), jauge = id('jauge'), jaugeZone = id('jauge-zone'), jaugeCurseur = id('jauge-curseur'), jaugeCoeur = id('jauge-coeur'), controle = id('controle'), compte = id('compte');
  // Les choix au sol répondent aussi au second doigt (lot F1).
  for (const b of page.querySelectorAll<HTMLButtonElement>('#position button')) surAppui(b, () => appuyer(`g:choix-${b.dataset.position}`));
  bSol.addEventListener('pointerdown', (x) => { x.preventDefault(); appuyer('g:sol'); });

  // ---------- L'écran ----------
  const ecrire = (x: HTMLElement, t: string) => { if (x.textContent !== t) x.textContent = t; };
  const barre = (x: HTMLElement, part: number) => { (x.firstElementChild as HTMLElement).style.transform = `scaleX(${Math.max(0, Math.min(1, part))})`; };
  const NOMS: Record<string, string> = { ...Object.fromEntries(Object.entries(C.attaques).map(([k, v]) => [k, v.nom])), ...Object.fromEntries(Object.entries(C.preparer).map(([k, v]) => [k, v.nom])) };
  /** L'élan d'une attaque au-dessus d'une tête : la barre se remplit ; sa fin dorée est le moment du contre (défense à la main). */
  function elan(x: HTMLElement, g: { age: number; duree: number } | null | undefined, orPart: number) {
    x.classList.toggle('montre', !!g); if (!g) { x.classList.remove('dore'); return false; }
    const part = g.age / g.duree; const main = expert || e.mode === 'reflexe'; x.style.setProperty('--or', `${(main ? orPart : 0) * 100}%`); barre(x, part);
    const dore = main && part >= 1 - orPart; x.classList.toggle('dore', dore); return dore;
  }
  function afficher() {
    points.forEach((p, i) => { const v = String(e.score[i]); if (p.textContent !== v) { p.textContent = v; p.classList.remove('gagne'); void p.offsetWidth; if (v !== '0') p.classList.add('gagne'); } });
    const s = Math.ceil(e.temps), boite = temps.parentElement!, replace = e.phase === 'replace';
    ecrire(temps, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); ecrire(periode, replace || e.phase === 'choix' ? 'Chrono arrêté' : e.orPoint ? (e.mode === 'folk' ? 'Mort subite' : 'Point en or') : (e.periode === 1 ? '1re période' : `${e.periode}e période`));
    // Folkstyle : le temps de contrôle d'avance, de la couleur de celui qui mène ; le choix de la position ; le décompte du danger.
    const avance = e.controle[0] - e.controle[1], sec = Math.floor(Math.abs(avance));
    ecrire(controle, e.mode === 'folk' && sec >= 1 ? `Contrôle ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : ''); controle.dataset.qui = avance >= 0 ? '0' : '1';
    page.classList.toggle('attend-choix', e.phase === 'choix' && e.choix!.qui === 1);
    page.classList.toggle('choisir', e.phase === 'choix' && e.choix!.qui === 0 && page.dataset.etape === 'combat');
    const danger = e.phase === 'sol' && e.mode !== 'reflexe' ? e.sol!.danger : null;
    if (danger === null || (!pointsDanger(danger) && annonce.firstChild)) /* l'annonce d'abord, le décompte ensuite, à la même place */ { compte.replaceChildren(); compte.dataset.t = ''; } else { const n = pointsDanger(danger), t = n ? `+${n}` : `${Math.floor(danger)} s`; /* les secondes tenues, puis les points acquis */ if (compte.dataset.t !== t + n) { compte.dataset.t = t + n; compte.dataset.qui = String(e.sol!.dessus); compte.innerHTML = `<strong>${t}</strong><em>${n ? 'Mise en danger' : e.sol!.dessus === 0 ? 'Tiens-le 2 secondes' : 'Dégage-toi avant 2 secondes'}</em>`; } }
    boite.classList.toggle('presse', s <= 10 && !e.orPoint); boite.classList.toggle('or', e.orPoint); boite.classList.toggle('arret', replace || e.phase === 'choix');
    souffles.forEach((x, i) => { barre(x, e.l[i].endurance / C.endurance.max); x.dataset.zone = zoneEndurance(e.l[i].endurance); x.setAttribute('aria-valuenow', String(Math.round(e.l[i].endurance))); });
    page.dataset.mode = e.phase === 'sol' ? 'sol' : e.phase === 'debout' ? 'debout' : 'scene';
    const debout = e.phase === 'debout', K = conseil(e, 0), reflexe = e.mode === 'reflexe';
    // Style Réflexe : le compte à rebours du départ, au centre.
    const rebours = replace && e.replace!.rebours && e.replace!.arrives ? String(Math.max(1, Math.ceil(e.replace!.signal))) : '';
    if (rebours !== dernierRebours) { dernierRebours = rebours; if (rebours) dire(rebours, '', 'rebours', 950); }
    // Au-dessus des têtes : l'équilibre, et l'élan des attaques. L'adversaire à prendre brille (anneau d'or sous lui, « Attaque ! »).
    const lieux = scene.tetes();
    let menace = false, dore = false, famille = '';
    tetes.forEach((x, i) => {
      const l = e.l[i], p = lieux[i]; x.style.transform = `translate(${p.x.toFixed(1)}px, ${Math.max(8, p.y - 30).toFixed(1)}px)`;
      barre(x.querySelector<HTMLElement>('.tl-equilibre')!, l.equilibre / C.equilibre.max); x.classList.toggle('bas', l.equilibre < C.malus.equilibreBas);
      // Une feinte de l'adversaire se montre comme une attaque aux jambes : c'est le piège.
      const feinte = i === 1 && debout && l.geste?.id === 'feinte', g = debout && l.geste && (attaqueDe(l.geste.id) || feinte) ? l.geste : null, d = elan(x.querySelector<HTMLElement>('.tl-elan')!, g, e.mode === 'reflexe' && g ? Math.min(1, C.reflexe.fenetreS / g.duree) : C.defense.orPart);
      if (i === 1 && g) { menace = true; dore = d && !feinte; famille = feinte ? 'jambes' : l.geste!.grande ? 'grande' : attaqueDe(g.id)!.famille; }
    });
    // Les boutons de défense (à la main) n'apparaissent que pendant un assaut de l'adversaire, feinte comprise, et un court instant après.
    page.classList.toggle('assaut', debout && (menace || e.l[1].feinteS < C.defense.mordS));
    const ouverture = debout && K.ouverture && !menace;
    scene.briller(ouverture ? 1 : null); tetes[1].classList.toggle('ouvert', ouverture);
    page.classList.toggle('menace', menace);
    ecrire(alerte, menace ? (famille === 'grande' ? 'Grande Prise !' : famille === 'jambes' ? 'Jambes !' : 'Projection !') : ouverture ? 'Attaque !' : '');
    // Les trois boutons : le geste qui partirait, la lumière de sa chance, et le conseil qui s'entoure d'or.
    const moi = e.l[0], prete = grandePrete(moi);
    for (const b of gros) {
      const bouton = b.dataset.bouton as Bouton, g = gesteDuBouton(e, 0, bouton);
      b.disabled = !debout || !peutLancer(e, 0, g); b.dataset.couleur = debout ? K.couleurs[bouton] : 'gris'; b.classList.toggle('conseil', debout && (guide ? ETAPES[guide.rang].bouton : K.bouton) === bouton);
      ecrire(b.querySelector('span')!, bouton === 'projection' && prete ? 'Grande Prise' : g ? nomVu(o.prises, e.mode, { action: g, version: 'reussie', titre: NOMS[g] }, NOMS[g]) : 'Trop loin');
    }
    bProjection.style.setProperty('--grande', `${(moi.grande / C.grande.max) * 100}%`); bProjection.classList.toggle('prete', prete);
    // La défense à la main : le bon bouton s'entoure de blanc quand il attaque, puis d'or au moment du contre.
    // Style Réflexe : les huit boutons. Le voyant d'une attaque dit sa chance ; le bon bouton de défense s'entoure de blanc quand il
    // attaque, puis d'or avec « Maintenant » dans la fenêtre ; le bouton conseillé s'entoure d'or.
    // Au sol (sol aux boutons), les mêmes boutons changent de nom et de rôle ; sur le dos, il ne reste que le joystick et la flèche.
    const solR = reflexe && e.phase === 'sol', actif = debout || solR, SBn = C.reflexe.solBoutons.noms;
    const S = reflexe && actif ? signalDefense(e, 0) : null, KR = reflexe ? conseilReflexe(e, 0) : null, parade = S ? (solR ? gesteReflexe(e, 0, S.bouton) : S.bouton === 'nuque' ? 'post' : 'sprawl') : '';
    page.classList.toggle('maintenant', !!S?.maintenant && peutLancer(e, 0, parade));
    if (S) ecrire(maintenantBouton, solR ? SBn[parade] ?? '' : S.bouton === 'sprawl' ? 'Sprawl' : 'Contrôle nuque');
    const dos = solR && e.sol!.danger !== null && !!e.sol!.fleches; page.classList.toggle('dos', dos);
    if (dos) {
      // La flèche du joueur, tournée dans le sens de l'écran, et sa barre : le tombé qui monte (dessus) ou le pont (dessous).
      const f = e.sol!.fleches![0], av = scene.avant(), dessus = e.sol!.dessus === 0, K = C.reflexe.solBoutons;
      fleche.style.setProperty('--tour', `${Math.atan2(f.x * -av.z + f.z * av.x, f.x * av.x + f.z * av.z)}rad`);
      ecrire(flecheTexte, dessus ? 'Tiens-le !' : 'Le pont !'); fleche.dataset.role = dessus ? 'dessus' : 'dessous';
      flecheBarre.style.transform = `scaleX(${Math.min(1, dessus ? (e.sol!.tenu ?? 0) / K.tombeS : (e.sol!.pont ?? 0) / K.pontS)})`;
    }
    if (reflexe) for (const b of huit) {
      const r = b.dataset.r as BoutonReflexe, g = gesteReflexe(e, 0, r), A = attaqueDe(g), defense = solR ? ['sol-verrou', 'sol-recul', 'sol-retenir'].includes(g) : r === 'sprawl' || g === 'post', ok = actif && peutLancer(e, 0, g);
      // Au sol : le nom du rôle ; un bouton sans rôle s'efface.
      b.dataset.nom ??= b.querySelector('span')!.textContent ?? ''; b.classList.toggle('vide', solR && g === 'rien');
      if (r !== 'hanche' || solR) ecrire(b.querySelector('span')!, solR ? SBn[g] ?? '' : b.dataset.nom);
      // Un bouton hors de portée reste touchable : le jeu répond « Trop loin ». Il ne s'éteint que quand le lutteur est occupé.
      b.disabled = !actif || (solR && (g === 'rien' || dos)) || (!!moi.geste && moi.geste.id !== 'provocation') || moi.fige > 0 || (!defense && moi.repli > 0);
      const p = !ok || defense ? -1 : solR ? (g === 'sol-pression' ? C.reflexe.solBoutons.pression.chance : g === 'sol-feinte' ? 0.6 : chanceAttaque(e, 0, g)) : A ? (r === 'hanche' && prete ? 1 : chanceAttaque(e, 0, g)) : C.reflexe.controles[g] ? 1 : chancePreparer(e, 0, g as 'feinte');
      b.dataset.couleur = p < 0 ? 'gris' : p >= C.conseil.vert ? 'vert' : p >= C.conseil.orange ? 'orange' : 'rouge';
      b.classList.toggle('appel', !!S && S.bouton === r); b.classList.toggle('dore', !!S && S.bouton === r && S.maintenant);
      b.classList.toggle('conseil', !S && KR!.bouton === r);
      // Visibilité (Corentin, 18/12/2026) : seuls les boutons utilisables maintenant sont bien affichés ; les autres (trop loin, pas de
      // contrôle, lutteur occupé, attaque arrêtée) s'estompent pour laisser voir le tapis. Une pure défense (Sprawl ; au sol Verrou,
      // Recul, Retenir) ne s'affiche en plein que lorsqu'il y a quelque chose à défendre.
      const pureDefense = solR ? defense : r === 'sprawl';
      b.classList.toggle('repos', !ok || b.disabled || (pureDefense && !(S && S.bouton === r)));
      if (r === 'hanche' && !solR) ecrire(b.querySelector('span')!, prete ? 'Grande Prise' : g === 'tour-de-hanche' ? 'Hanché' : NOMS[g] ?? 'Hanché');
    }
    bProvoc.disabled = !peutLancer(e, 0, 'provocation');
    bProjectionR.style.setProperty('--grande', `${(moi.grande / C.grande.max) * 100}%`); bProjectionR.classList.toggle('prete', prete);
    for (const b of defenses) {
      const g = b.dataset.geste!, bon = menace && ((famille === 'jambes' && g === 'sprawl') || (famille === 'projection' && g === 'post'));
      b.disabled = !peutLancer(e, 0, g); b.classList.toggle('appel', bon); b.classList.toggle('dore', bon && dore);
    }
    if (e.phase === 'sol' && !reflexe) {
      // La jauge : la zone dorée du joueur, le curseur qui va et vient ; le bouton s'illumine quand c'est le moment.
      const dessus = e.sol!.dessus === 0, z = zoneSol(e, 0), dans = dansLaZone(e, 0), pret = peutLancer(e, 0, 'sol'), roule = e.sol!.roule > 0 || e.sol!.tombe !== undefined || e.sol!.verdict !== undefined || e.sol!.corps?.mouv?.type === 'lever';
      jaugeZone.style.left = `${(z.centre - z.largeur / 2) * 100}%`; jaugeZone.style.width = `${z.largeur * 100}%`;
      jaugeCurseur.style.transform = `translateX(${(curseurSol(e.sol!) * jauge.clientWidth).toFixed(1)}px)`;
      jauge.classList.toggle('dans', dans && pret); bSol.classList.toggle('dans', dans && pret); bSol.classList.toggle('conseil', !!guide && ETAPES[guide.rang].bouton === 'sol' && dans && pret); bSol.disabled = !pret; jauge.style.opacity = roule ? '0' : pret ? '1' : '0.6';
      const folk = e.mode === 'folk', tenu = danger !== null, surLeDos = !!e.sol!.corps && positionAVenir(e.sol!.corps) === 'dos', coeur = folk ? !tenu : !dessus && surLeDos;
      // Le cœur de la zone (la bande blanche) : en Folkstyle, le renversement dessous, la bascule sur le dos dessus ; sur le dos en lutte
      // libre, il se relève d'un coup.
      jauge.classList.toggle('coeur', coeur); if (coeur) { const l = z.largeur * FK.coeur; jaugeCoeur.style.left = `${(z.centre - l / 2) * 100}%`; jaugeCoeur.style.width = `${l * 100}%`; }
      jauge.classList.toggle('renverse', coeur && pret && dansLeCoeur(e, 0));
      ecrire(bSol.querySelector('span')!, !folk ? (dessus ? (surLeDos ? 'Plaquer' : 'Ceinture') : surLeDos ? 'Sortir' : 'Se relever') : dessus ? (tenu ? 'Tiens !' : dansLeCoeur(e, 0) ? 'Bascule' : 'Ceinture') : tenu ? 'Se dégager' : 'S’échapper');
      const attente = roule || (!pret && e.sol!.age < C.solPositions.installeS) ? '' : !pret && !(folk && dessus && tenu) ? (performance.now() - rateA < 2500 ? 'Raté : attends un instant' : '') : null;
      ecrire(aide, attente ?? (!folk ? (dessus ? (surLeDos ? 'Il est sur le dos : le doré le plaque, pour le tombé' : 'Tu es dessus : le doré le ceinture et le roule (2)') : surLeDos ? 'Sur le dos : le doré te retourne, le blanc te relève' : 'Tu es dessous : touche dans le doré pour te relever')
        : dessus ? (tenu ? 'Tu le tiens : 2, 3, 4 secondes…' : 'Dessus : le doré le ceinture (2), le blanc le met sur le dos') : tenu ? 'En danger : touche dans le doré pour te dégager !' : 'Dessous : le doré t’échappe (1), le blanc le renverse (2)'));
    } else ecrire(aide, guide ? '' : debout || solR ? (KR ? KR.phrase : menace && !expert ? 'Il attaque : écarte-toi, ou tiens bon' : K.phrase) : replace ? (rebours ? '' : 'Retour au centre') : e.phase === 'choix' && e.choix!.qui === 1 ? `${id('nom-lui').textContent || 'Il'} choisit sa position…` : '');
    if (guide && e.phase === 'sol') ecrire(aide, '');
    socle.classList.toggle('conseil', !!guide && debout && ETAPES[guide.rang].bouton === 'joystick');
  }

  // ---------- Le combat ----------
  function commandeJoueur(): Commande {
    const d = direction(), av = scene.avant(), dr = { x: -av.z, z: av.x };
    const c: Commande = { x: dr.x * d.x + av.x * d.y, z: dr.z * d.x + av.z * d.y, geste: demande };
    demande = null; return c;
  }
  // ---------- Le compteur de performances (administrateur, lot F2.1c, 22/12/2026 ; src/page/perf-admin.ts) ----------
  // Éteint (null) pour tous les joueurs : alors la boucle ne fait rien de plus qu'avant. Allumé : l'écart BRUT entre deux
  // images (avant le plafond de 0,1 s), le temps de calcul (règles, 3D, écran), et un encart mis à jour 2 fois par seconde.
  // Les compteurs de la 3D sont cumulés depuis son chargement (et communs au Nexus, au duel…) : on ne garde que ce qu'elle a
  // fait PENDANT les images mesurées, d'une image mesurée à la suivante (relecture du 22/12/2026).
  type Ecart3D = { attente: number; apresEchec: number; ms: number; rendusMs: number; rendus: number };
  const zero3D = (): Ecart3D => ({ attente: 0, apresEchec: 0, ms: 0, rendusMs: 0, rendus: 0 });
  const perfNeuf = () => ({ m: mesureNeuve(), el: creerEncart(), prochain: 0, prec: null as MesuresScene | null, d3: zero3D() });
  // La séquence de mesure (lot F2.2b) l'allume pour elle-même, même éteint.
  let perf = compteurAllume() ? perfNeuf() : null, perfDeMesure = false;
  function creerEncart(): HTMLElement {
    const d = document.createElement('div'); d.className = 'tl-perf'; d.setAttribute('aria-hidden', 'true'); page.append(d); return d;
  }
  /** Un nouveau combat (départ, essai d'une prise, nouvelle partie à deux) : la mesure repart de zéro. */
  function perfRepartir(pourMesure = false) {
    // Le compteur allumé par la séquence de mesure (interrupteur éteint) s'éteint au combat suivant (relecture du 22/12/2026).
    if (perfDeMesure && !pourMesure) { perf?.el.remove(); perf = null; perfDeMesure = false; }
    if (!perf) return; perf.m = mesureNeuve(); perf.prec = null; perf.d3 = zero3D(); oublierProchaine(perf.m);
  }
  /** Après une image : si elle est mesurée, ajoute ce que la 3D a fait depuis l'image mesurée d'avant. */
  function noter3D(compter: boolean) {
    if (!perf) return;
    const s = compter ? scene.mesures?.() ?? null : null, p = perf.prec, d = perf.d3;
    if (s && p) {
      d.attente += s.secours.attente - p.secours.attente; d.apresEchec += s.secours.apresEchec - p.secours.apresEchec; d.ms += s.secours.ms - p.secours.ms;
      d.rendusMs += s.rendu.ms - p.rendu.ms; d.rendus += s.rendu.images - p.rendu.images;
    }
    perf.prec = s;
  }
  function majEncart(maintenant: number) {
    if (!perf || maintenant < perf.prochain) return;
    perf.prochain = maintenant + REGLES.combat3d.diagnostic.rafraichissementMs;
    const b = bilanImages(perf.m, maintenant), ko = perf.prec ? perf.prec.prises.echecs.length : 0, secours = perf.d3.attente + perf.d3.apresEchec;
    const v = (x: number | string, mauvais: boolean) => `<b${mauvais ? ' class="ko"' : ''}>${String(x).replace('.', ',')}</b>`; // des nombres seulement, virgule française
    perf.el.innerHTML = `<span>${v(b.ipsInstant, b.ipsInstant < 50)} i/s · moy ${v(b.ipsMoyen, b.ipsMoyen < 50)} · P95 ${v(`${b.p95Plafond ? '≥' : ''}${b.p95Ms} ms`, b.p95Ms > 33)}</span>`
      + `<span>retards ${v(`${b.partRetard[0]} %`, b.partRetard[0] > 5)} · secours ${v(secours, secours > 0)} · prises KO ${v(ko, ko > 0)}</span>`;
  }
  /** Le diagnostic de la Pause (lot F2.1d) : seulement si la porte est ouverte ; le texte est calculé quand on ouvre la page. */
  // La séquence de mesure (lot F2.2b) : seul ce téléphone-ci, en solo, et jamais par-dessus un combat qui compte (o.fin : classé,
  // défi) ni le tutoriel du premier lancement : il serait abandonné sans le dire (relecture du 22/12/2026).
  const mesurable = !o.ligne && !o.fin && !o.guideDirect;
  const diag = diagnosticPermis() ? { texte: (base: BaseDiagnostic) => texteDuCombat(base), ...(mesurable ? { mesurer: () => mesurer() } : {}) } : undefined;
  function texteDuCombat(base: BaseDiagnostic): string {
    if (!perf) return `${REGLES.primeTime.pause.diagnostic.eteintTexte}\nVersion ${base.version} (${base.build}, ${base.canal}) · ${base.appareil}`;
    const s = scene.mesures?.(), maintenant = performance.now();
    const texte = texteDiagnostic(bilanImages(perf.m, maintenant), {
      ...base, dpr: s?.dpr ?? (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1), ...(s ? { toile: s.toile, prises: s.prises, animCalculee: s.couches ?? null } : {}),
      secours: { attente: perf.d3.attente, apresEchec: perf.d3.apresEchec, ms: perf.d3.ms },
    });
    // Après (ou pendant) la séquence de mesure : son bilan tranche par tranche, sous le diagnostic du combat.
    const t = suivi ?? suiviFini;
    return t ? `${texte}\n${texteTranches(TRANCHES_MESURE, t, maintenant)}` : texte;
  }
  // ---------- La séquence de mesure (lot F2.2, 22/12/2026 ; src/moteur/tapis-libre-mesure.ts) ----------
  // 90 s de jeu écrites à l'avance, en lutte libre, les deux lutteurs pilotés par le script : identiques à chaque passage, sur
  // tous les appareils (les règles avancent par pas fixes). Elle suit les 9 tranches de la grille de ChatGPT ; le compteur
  // s'allume pour elle et note, tranche par tranche, les images et le temps réel (src/page/mesure-sequence.ts).
  let seqMesure: SequenceMesure | null = null, suivi: SuiviTranches | null = null, suiviFini: SuiviTranches | null = null;
  function mesurer() {
    if (!mesurable || !diagnosticPermis()) return;
    partie++; guide = null; ficheEssai = null; page.classList.remove('essai', 'guide', 'spectacle', 'cinema'); page.classList.add('tl-combat');
    if (!perf) { perf = perfNeuf(); perfDeMesure = true; }
    perfRepartir(true); veiller(true);
    e = etatMesure(); seqMesure = sequenceNeuve(e); suivi = suiviNeuf(TRANCHES_MESURE.length); suiviFini = null;
    demande = null; reste = 0; enPause = false; gel = 0; cinema = 0; dernier = performance.now(); compte.replaceChildren(); agir(0, ''); agir(1, ''); dire('');
    page.dataset.style = 'libre'; page.dataset.defense = 'auto'; dernierRebours = ''; id('nom-lui').textContent = 'Mesure'; scene.recommencer();
    etape('combat'); raconter(seqMesure.depart); // le coup d'envoi : l'arbitre fait signe, puis le chrono part
  }
  /** La séquence est finie : la carte d'accueil donne le temps réel ; le détail se copie depuis la Pause (Réglages › Diagnostic). */
  function finMesure(quand: number) {
    if (!suivi) return;
    finirSuivi(suivi, quand); suiviFini = suivi; suivi = null; seqMesure = null;
    const reel = reelTotal(suiviFini), M = REGLES.primeTime.pause.diagnostic;
    partie++; accueil(M.mesureFin, M.mesureSur, `${M.mesureJeu.replace('{reel}', reel === null ? '?' : String(Math.round(reel * 10) / 10).replace('.', ','))} ${M.mesureCopier}`);
    // Sur la carte de fin, le bouton Pause est caché : la Pause s'ouvre seule, sur le Diagnostic, prête à copier (relecture).
    if (o.pause && diag) { enPause = true; o.pause({ reprendre: repartir, regles: () => { montrerReglesPause(); regles.addEventListener('close', repartir, { once: true }); }, recommencer: () => { repartir(); partie++; accueil(); }, diagnostic: diag, surDiagnostic: true }); }
  }
  /** ?mesure : la séquence attend que le jeu ait fini de s'ouvrir (l'écran de chargement, toutes les prises), pour que ses
   *  premières tranches se comparent à une séquence lancée depuis la Pause (relecture du 22/12/2026). Au plus `attenteMaxS`. */
  function attendreMesure() {
    const p = partie, A = REGLES.combat3d.tapisLibre.mesure.ouverture, M = REGLES.primeTime.pause.diagnostic;
    accueil(M.mesureSur, '', M.mesureAttente);
    const ecranOuvert = new Promise<void>((ok) => { const voir = () => (document.getElementById('chargement') ? setTimeout(voir, A.pasMs) : ok()); voir(); });
    const plafond = new Promise<void>((ok) => setTimeout(ok, A.attenteMaxS * 1000));
    void Promise.race([Promise.all([ecranOuvert, scene.toutCharge?.() ?? Promise.resolve()]), plafond])
      .then(() => new Promise((ok) => setTimeout(ok, A.calmeMs)))
      .then(() => { if (p === partie && !fini && page.dataset.etape === 'accueil') mesurer(); });
  }
  /** L'écran reste allumé pendant la séquence (sinon le téléphone se verrouille et la fige). Sans l'API : rien, sans erreur. */
  let veille: { release: () => Promise<void> } | null = null;
  function veiller(oui: boolean) {
    if (!oui) { const v = veille; veille = null; void v?.release().catch(() => undefined); return; }
    const n = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    void n.wakeLock?.request('screen').then((v) => { veille = v; }, () => undefined);
  }

  let reste = 0, dernier = performance.now(), dernierRebours = '', rebourSalle = '', placesAvant = [e.l[0].pos, e.l[1].pos];
  function image() {
    if (fini) return;
    boucle = requestAnimationFrame(image);
    const maintenant = performance.now(), brut = maintenant - dernier, dt = Math.min(0.1, brut / 1000); dernier = maintenant;
    if (cinema > 0 && !enPause) { cinema -= dt; if (cinema <= 0) page.classList.remove('cinema'); }
    // L'arrêt doré : le combat se fige un court instant ; la scène, elle, continue de dessiner ses effets.
    if (o.ligne) { if (gel > 0) gel -= dt; imageLigne(dt); } // à deux : le combat ne s'arrête jamais sur un seul téléphone
    else if (gel > 0 && !enPause) { gel -= dt; if (suivi) gelerTranche(suivi, dt * 1000); } // figé exprès : pas du retard
    else if (page.dataset.etape === 'combat' && !enPause) {
      reste += dt;
      while (reste >= PAS && e.phase !== 'fin') {
        reste -= PAS; placesAvant = [e.l[0].pos, e.l[1].pos];
        if (!(reperes & 2)) { reperes |= 2; performance.mark('wbc:tapis-commandes'); }
        if (seqMesure) {
          // La séquence de mesure (lot F2.2) : les deux lutteurs suivent le script, pas après pas.
          const ev = avancer(e, PAS, commandesMesure(seqMesure, e), hasardMesure(seqMesure)); raconter(ev); avancerMesure(seqMesure, e, ev, PAS);
          if (suivi) entrerTranche(suivi, seqMesure.tranche, maintenant);
          if (seqMesure.fini) { finMesure(maintenant); break; }
        } else if (guide) {
          // L'entraînement : le partenaire suit l'étape, les gestes du joueur passent à coup sûr.
          const ev = avancer(e, PAS, [commandeJoueur(), commandePartenaire(guide, e)], hasardGuide(guide)); raconter(ev);
          if (avancerGuide(guide, e, ev, PAS)) { if (guide.fini) { finGuide(); break; } bulle(); }
        } else if (ficheEssai) { raconter(avancer(e, PAS, [commandeJoueur(), commandePartenaireEssai(e, 1, ficheEssai, memoireEssai, PAS)], hasard)); if (ficheEssai) { entretenirEssai(e); if (o.prises?.grande && ficheEssai.id === 'hanche' && !ficheEssai.sol) e.l[0].grande = C.grande.max; entretenirEssaiSol(e, ficheEssai, hasard); } }
        else raconter(avancer(e, PAS, [commandeJoueur(), essai.ia ? commandeIA(e, 1, niv(e.mode), memoire, PAS, hasard) : { x: 0, z: 0 }], hasard));
      }
    }
    if (fini) return; // l'écran vient de se fermer (fin de l'entraînement) : plus rien à montrer, et la musique garde son réglage normal
    // Fluidité (18/12/2026) : les règles avancent par pas de 1/60 s ; entre deux pas, on montre les lutteurs à la place qu'ils
    // auraient à cet instant (entre celle d'avant le dernier pas et la nouvelle), puis on remet la vraie.
    const vraies = [e.l[0].pos, e.l[1].pos], k = Math.min(1, reste / PAS);
    if (!o.ligne && !enPause && gel <= 0 && (e.phase === 'debout' || e.phase === 'replace')) e.l.forEach((l, j) => { const p = placesAvant[j], d = Math.hypot(l.pos.x - p.x, l.pos.z - p.z); if (d > 1e-6 && d < 0.2) l.pos = { x: p.x + (l.pos.x - p.x) * k, z: p.z + (l.pos.z - p.z) * k }; });
    const tRegles = perf ? performance.now() : 0;
    if (!(reperes & 1) && page.dataset.etape === 'combat') { reperes |= 1; performance.mark('wbc:tapis-garde'); }
    scene.montrer(e, enPause ? 0 : dt);
    suivreTension(page.dataset.etape === 'combat' && !guide && !ficheEssai ? e : null); // sans chrono (entraînement, essai d'une prise), la musique est la normale
    const tScene = perf ? performance.now() : 0;
    afficher();
    e.l[0].pos = vraies[0]; e.l[1].pos = vraies[1];
    if (perf) {
      // On ne mesure que le combat qui se joue : ni l'accueil, ni la pause, ni un onglet caché (l'image d'après ne compte pas) ;
      // à deux, ni l'attente de l'adversaire ni le compte à rebours, et pas de « ralenti » (le jeu ne suit pas le plafond du solo).
      const compter = (o.ligne ? phaseLigneVue === 'combat' : page.dataset.etape === 'combat' && !enPause) && !document.hidden;
      const calcul = { regles: tRegles - maintenant, scene: tScene - tRegles, ecran: performance.now() - tScene };
      if (compter) { noterImage(perf.m, maintenant, brut, calcul, !o.ligne); if (suivi) noterTranche(suivi, maintenant, brut, calcul); }
      else { oublierProchaine(perf.m); if (suivi) oublierTranche(suivi); }
      noter3D(compter);
      majEncart(maintenant);
    }
  }
  // ---------- À deux, en ligne : l'écran suit le meneur ----------
  let partieLigne = -1, muetVu = false;
  /** La phase de la salle à la dernière image (compteur de performances : à deux, seul le combat se mesure). */
  let phaseLigneVue: PhaseLigne | '' = '';
  /** Un nouveau combat dans la salle (le premier, ou une revanche) : l'écran repart de zéro. */
  function departLigne() {
    partie++; perfRepartir(); page.classList.remove('spectacle', 'cinema'); page.classList.add('tl-combat'); demande = null; gel = 0; cinema = 0;
    compte.replaceChildren(); agir(0, ''); agir(1, ''); dire(''); dernierRebours = ''; bLancer.hidden = false; scene.recommencer(); etape('combat');
  }
  function imageLigne(dt: number) {
    const M = o.ligne!, c = commandeJoueur(), r = M.image(c.x, c.z, touchesLigne.splice(0));
    phaseLigneVue = page.dataset.etape === 'charge' ? '' : r.phase;
    if (page.dataset.etape === 'charge') return; // la scène charge encore
    if (r.partie !== partieLigne && r.phase !== 'attente') { partieLigne = r.partie; departLigne(); }
    if (r.etat && !M.invite) e = r.etat;
    else if (r.etat) {
      const g = M.places?.(r.etat, dt, c) ?? [r.etat.l[0].pos, r.etat.l[1].pos];
      e = { ...r.etat, l: [{ ...r.etat.l[0], pos: g[0] }, { ...r.etat.l[1], pos: g[1] }] };
    }
    raconter(r.faits);
    // Le compte à rebours de la salle, au centre.
    if (r.phase === 'depart') { const t = String(Math.max(1, Math.ceil(r.dans))); if (t !== rebourSalle) { rebourSalle = t; dire(t, '', 'rebours', 950); } }
    else rebourSalle = '';
    page.classList.toggle('attend', r.phase === 'depart'); // les commandes s'éteignent : le combat n'a pas commencé
    // L'autre ne répond plus : on le dit tant que ça dure (le combat reprend tout seul si le lien revient).
    // F3 bis (J7) : chez l'hôte, l'ordinateur joue alors à la place de l'invité ; chez l'invité, le combat attend l'hôte.
    if (r.muet !== muetVu && page.dataset.etape === 'combat') { muetVu = r.muet; dire(r.muet ? `${M.nomAdverse} ne répond plus…` : '', r.muet ? (M.invite ? 'On attend' : 'L’ordinateur joue à sa place') : '', '', 0); }
    // La fin sans dernière prise : un départ, une connexion perdue (ou l'annonce de la fin s'est perdue en route).
    if (r.phase === 'fin' && page.dataset.etape === 'combat') { const x = M.resultat(); finir(x.gagne ? 0 : 1, x.parti ? (x.raison === 'abandon' ? 'parti-abandon' : 'parti') : x.raison === 'combat' ? e.fin ?? '' : x.raison); }
    if (page.dataset.etape === 'fin') {
      const v = M.revanche(); bLancer.hidden = !v.possible;
      ecrire(bLancer, v.moi ? 'Revanche demandée…' : v.lui ? `${M.nomAdverse} veut sa revanche !` : 'Revanche');
    }
  }
  function finir(gagnant: Qui, raison: string) {
    const n = ++partie; etape('fin'); claque.getAnimations?.().forEach((a) => a.cancel()); compte.replaceChildren();
    if (!calme) sceneEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' }); // un fondu vers le podium, pas une coupe sèche
    scene.finir(gagnant, gagnant === 0 ? o.celebration : o.ligne?.celebrationAdverse);
    // La musique du combat se tait (le chef d'orchestre lit `tl-combat`) ; le public puis la fanfare pour une victoire.
    page.classList.remove('tl-combat'); sonFin(`tapis-libre-${Date.now()}`, gagnant === 0, raison === 'tombe');
    const comment = (e.mode === 'folk' ? FINS_FOLK[raison] : raison === 'criteres' && !e.score[0] && !e.score[1] ? '0 à 0 : la meilleure endurance' : undefined) ?? FINS[raison] ?? '';
    // F3 bis (J8, J9) : ce joueur a quitté l'appli plus de 10 s en plein combat (en classé, combat commencé : un abandon).
    const PARTI = REGLES.combat3d.tapisLibre.ligne.parti, abandonParti = !!o.ligne && raison === 'parti-abandon', parti = abandonParti || (!!o.ligne && raison === 'parti');
    const titre = parti ? (abandonParti ? PARTI.titreClasse : PARTI.titre) : raison === 'coupure' ? 'Connexion perdue' : gagnant === 0 ? 'Victoire !' : 'Défaite';
    dire(titre, comment, gagnant === 0 ? 'or' : 'bleu', 0);
    id('sur').textContent = comment; id('titre').textContent = titre;
    id('texte').textContent = `${e.score[0]} à ${e.score[1]}. ${gagnant === 0 ? 'L’arbitre lève ton bras.' : 'Il lève le bras de ton adversaire. Demande ta revanche.'}`;
    if (o.ligne && raison === 'abandon') id('texte').textContent = gagnant === 0 ? `${o.ligne.nomAdverse} a quitté le combat.` : 'Tu as quitté le combat.';
    if (o.ligne && raison === 'coupure') id('texte').textContent = `${o.ligne.nomAdverse} ne répond plus.`;
    if (parti) id('texte').textContent = abandonParti ? PARTI.texteClasse : PARTI.texte;
    // Le décompte (classement, quêtes) ; un combat interrompu le dit déjà (« il ne compte pas ») : rien à ajouter.
    const plus = o.fin?.(gagnant === 0, { score: [e.score[0], e.score[1]], raison }); if (plus && !(parti && !abandonParti)) id('texte').textContent += ` ${plus}`;
    const gain = gagnant === 0 && !o.ligne ? o.gains?.victoire() : undefined;
    if (gain) id('texte').textContent += ` ${gain.texte}`;
    ouvrirGain = gain?.ouvrir; montrerGain(gain?.bouton);
    id('lancer').textContent = 'Revanche';
    boutonsAccueil(); if (gain?.ouvrir) bLancer.className = 'tl-secondaire'; // un seul bouton orange : le booster
    // Un combat imposé par une mission (Cocoach au bunker) : gagné, pas de revanche (comme le combat BD ; la mission est réussie).
    if (o.impose && (gagnant === 0 || o.impose.revanche === 'jamais')) gagneImpose = true;
    bLancer.hidden = gagneImpose;
    page.classList.add('spectacle');
    // La carte de fin arrive après la scène (bras levé, puis les deux danses) ; un toucher l'appelle plus tôt.
    const montrer = () => { if (n !== partie || !page.classList.contains('spectacle')) return; page.classList.remove('spectacle'); dire(''); window.removeEventListener('pointerdown', tot); };
    const tot = () => setTimeout(montrer, 50);
    setTimeout(() => { if (!fini) window.addEventListener('pointerdown', tot, { once: true }); }, 1800); setTimeout(montrer, 9000);
  }
  // L'entraînement est proposé d'abord tant qu'il n'a pas été fait sur ce téléphone (retenu par le navigateur, si c'est possible).
  const CLE = 'wbc-tapis-libre-entrainement';
  const dejaEntraine = () => { try { return localStorage.getItem(CLE) === 'fait'; } catch { return false; } };
  const bLancer = id<HTMLButtonElement>('lancer'), bEntrainer = id<HTMLButtonElement>('entrainer'), bGain = id<HTMLButtonElement>('gain');
  let ouvrirGain: (() => void) | undefined;
  const montrerGain = (nom?: string) => { bGain.hidden = !nom; bGain.textContent = nom ?? ''; page.classList.toggle('gagne', !!nom); };
  const TEXTES: Record<Mode, string> = {
    libre: 'Déplace ton lutteur, prépare, attaque. 10 points d’écart, ou le plus de points après deux périodes de 3 minutes.',
    folk: 'La lutte universitaire des États-Unis : amenée 3 points, puis tout se joue au sol. Trois périodes courtes, 15 points d’écart.',
    reflexe: 'Fais baisser sa barre, puis attaque. Défends au signal « Maintenant ». 10 points d’écart, ou le plus de points après deux périodes de 3 minutes.',
  };
  /** Les règles en une phrase, l'avantage d'un combat du monde, et les boosters du jour en solo. */
  const phraseAccueil = () => [TEXTES[mode], o.impose?.phrase, o.gains?.avant()].filter(Boolean).join(' ');
  let texteFixe = false, gagneImpose = false;
  // Style Réflexe : pas d'entraînement guidé (le bouton « Prises » le remplace), « Lutter » est le bouton orange.
  function boutonsAccueil() { const premier = !dejaEntraine() && mode !== 'reflexe'; bEntrainer.className = premier ? 'tl-gemme' : 'tl-secondaire'; bLancer.className = premier ? 'tl-secondaire' : 'tl-gemme'; id('boutons').classList.toggle('premier', premier); }
  function accueil(titre = o.nom ? `Contre ${o.nom}` : 'Tapis Libre', sur = '', texte = '') {
    page.classList.remove('tl-combat'); texteFixe = !!texte; id('sur').textContent = sur || { libre: 'Lutte libre', folk: 'Folkstyle', reflexe: 'Olympique' }[mode]; id('titre').textContent = titre; id('texte').textContent = texte || phraseAccueil();
    bLancer.textContent = 'Lutter'; bLancer.hidden = gagneImpose; montrerGain();
    // Un seul bouton orange : l'entraînement la première fois, le combat ensuite.
    boutonsAccueil();
    guide = null; ficheEssai = null; seqMesure = null; suivi = null; veiller(false); page.classList.remove('guide', 'essai'); page.dataset.choix = mode; etape('accueil');
  }
  function depart(entrainement: boolean) {
    ficheEssai = null; seqMesure = null; suivi = null; suiviFini = null; page.classList.remove('essai');
    partie++; page.classList.remove('spectacle'); page.classList.add('tl-combat'); graine = (graine * 16807 + 1) % 2147483647; hasard = creerHasard(graine);
    perfRepartir();
    e = neuf(entrainement ? 'libre' : mode, !entrainement); memoire = memoireIA(hasard, niv(e.mode), e.mode); demande = null; reste = 0; enPause = false; gel = 0; cinema = 0; compte.replaceChildren(); page.classList.remove('cinema'); agir(0, ''); agir(1, ''); dire('');
    if (entrainement) e.manuel = [false, false];
    guide = entrainement ? guideNeuf(e) : null; page.classList.toggle('guide', entrainement); if (entrainement) bulle();
    page.dataset.style = e.mode; dernierRebours = '';
    id('nom-lui').textContent = entrainement ? 'Partenaire' : o.nom ?? (e.mode === 'reflexe' ? NIVEAUX_REFLEXE[niveauR].nom : NIVEAUX_TAPIS[niveau].nom); page.dataset.defense = expert && !entrainement ? 'expert' : 'auto'; scene.recommencer();
    // Le coup d'envoi : l'arbitre fait signe, puis le chrono et les boutons partent ensemble.
    etape('combat'); raconter(coupDEnvoi(e));
  }
  // À deux : « Revanche » la demande (ou la retire) ; elle part quand les deux la veulent.
  const lancer = () => (o.ligne ? void touchesLigne.push(CLE_REVANCHE) : depart(false));
  // ---------- Le glossaire des prises (style Réflexe) et l'essai d'une prise contre le partenaire ----------
  let ficheEssai: Fiche | null = null, ficheVue: Fiche = FICHES[0]; const memoireEssai = { dans: 2 };
  const prises = id<HTMLDialogElement>('prises');
  function montrerFiche(f: Fiche) {
    ficheVue = f;
    const liste = id('liste-prises'); liste.replaceChildren(); liste.parentElement!.dataset.theme = f.theme;
    for (const x of FICHES.filter((y) => y.theme === f.theme)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = x.sol ? `${x.sol === 'dessus' ? 'Dessus' : 'Dessous'} · ${x.nom}` : x.nom; b.setAttribute('aria-pressed', String(x === f)); b.addEventListener('click', () => montrerFiche(x)); liste.append(b); }
    [...id('themes').children].forEach((b, i) => b.setAttribute('aria-pressed', String(THEMES[i].id === f.theme)));
    const a = id('fiche-prise'); a.replaceChildren();
    const el = (balise: string, texte: string) => { const x = document.createElement(balise); x.textContent = texte; return x; };
    const ol = document.createElement('ol'); for (const t of f.etapes) ol.append(el('li', t));
    const d = document.createElement('p'); d.append(el('b', 'Comment s’en défendre. '), f.defendre);
    a.append(el('h3', f.nom), el('p', f.resume), ol, d);
  }
  choix(id('themes'), THEMES.map((t) => t.nom), 0, (i) => montrerFiche(FICHES.find((f) => f.theme === THEMES[i].id)!));
  id('ouvrir-prises').addEventListener('click', () => { montrerFiche(ficheVue); prises.showModal(); });
  id('fermer-prises').addEventListener('click', () => prises.close());
  /** L'essai : la fiche reste affichée ; le partenaire ne défend presque pas ; ni score ni chrono. */
  function essayer(f: Fiche) {
    prises.close(); partie++; page.classList.remove('spectacle', 'guide'); page.classList.add('tl-combat', 'essai');
    perfRepartir();
    e = essaiNeuf(f, hasard); ficheEssai = f; seqMesure = null; suivi = null; suiviFini = null; memoireEssai.dans = 2; guide = null; demande = null; reste = 0; enPause = false; gel = 0; cinema = 0; compte.replaceChildren(); page.classList.remove('cinema'); agir(0, ''); agir(1, ''); dire('');
    page.dataset.style = 'reflexe'; page.dataset.defense = 'auto'; dernierRebours = ''; id('nom-lui').textContent = 'Partenaire'; scene.recommencer();
    id('essai-nom').textContent = f.nom; const ol = id('essai-etapes'); ol.replaceChildren(); for (const t of f.etapes) { const li = document.createElement('li'); li.textContent = t; ol.append(li); }
    etape('combat'); if (!f.sol) raconter(coupDEnvoi(e));
  }
  id('essayer').addEventListener('click', () => essayer(ficheVue));
  id('essai-quitter').addEventListener('click', () => { partie++; accueil(); montrerFiche(ficheVue); prises.showModal(); });
  /** La bulle de l'entraîneur : la phrase de l'étape, et où l'on en est. */
  function bulle() {
    if (!guide) return;
    const x = id('guide-texte'); x.textContent = texteEtape(guide.rang, !!o.guideDirect?.court); id('guide-rang').textContent = `${guide.rang + 1} / ${ETAPES.length}`;
    const b = id('guide'); b.classList.remove('montre'); void b.offsetWidth; b.classList.add('montre');
  }
  function finGuide() {
    try { localStorage.setItem(CLE, 'fait'); } catch { /* pas de mémoire : il sera proposé de nouveau */ }
    if (o.guideDirect) { partie++; guide = null; page.classList.remove('guide'); return o.guideDirect.fini(); } // premier lancement : la page prend la suite
    partie++; accueil('Tu es prêt !', 'Entraînement terminé', 'Prépare, attaque quand il brille, vise le doré au sol, et reste dans le cercle. Choisis ton adversaire.');
  }

  /** Une rangée de choix (un seul allumé). */
  function choix(boite: HTMLElement, noms: readonly string[], depart: number, choisir: (i: number) => void) {
    noms.forEach((nom, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = nom; b.setAttribute('aria-pressed', String(i === depart));
      b.addEventListener('click', () => { [...boite.children].forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); choisir(i); });
      boite.append(b);
    });
  }
  const PHRASES_DEFENSE = ['Ton lutteur se défend seul : garde ton équilibre et ton endurance.', 'Pour les experts : Sprawl contre les jambes, Bloquer contre les projections.'];
  const MODES: readonly Mode[] = ['libre', 'folk', 'reflexe'], NOMS_MODES: Record<Mode, string> = { libre: 'Lutte libre', folk: 'Folkstyle', reflexe: 'Olympique' };
  const reglesDe = (m: Mode) => { for (const x of MODES) id(`regles-${x}`).hidden = x !== m; };
  const montrerRegles = () => reglesDe(mode);
  // Style Réflexe : la défense est toujours à la main, le choix « Ta défense » ne sert pas.
  // Un combat imposé par une mission : ni le choix des règles ni celui du niveau (la mission les donne) ; le choix de la défense reste.
  const reglerDefense = () => { id('modes').style.display = o.impose ? 'none' : ''; id('defenses').parentElement!.style.display = mode === 'reflexe' ? 'none' : ''; id('niveaux').parentElement!.style.display = mode === 'reflexe' || o.impose ? 'none' : ''; id('boite-niveaux-r').style.display = mode === 'reflexe' ? '' : 'none'; id('phrase-defense').textContent = mode === 'reflexe' ? 'Huit boutons. Tu défends toi-même, au signal « Maintenant ».' : PHRASES_DEFENSE[expert ? 1 : 0]; };
  choix(id('modes'), MODES.map((m) => NOMS_MODES[m]), MODES.indexOf(mode), (i) => { mode = MODES[i]; page.dataset.choix = mode; boutonsAccueil(); montrerRegles(); reglerDefense(); if (!texteFixe) { id('sur').textContent = NOMS_MODES[mode]; id('texte').textContent = phraseAccueil(); } });
  choix(id('niveaux'), NIVEAUX_TAPIS.map((n) => n.nom), niveau, (i) => { niveau = i; });
  const direNiveauR = () => { id('niveau-r').textContent = String(niveauR); id('phrase-niveau').textContent = NIVEAUX_REFLEXE[niveauR].phrase; };
  choix(id('niveaux-r'), NIVEAUX_REFLEXE.map((_, i) => String(i)), niveauR, (i) => { niveauR = i; direNiveauR(); });
  direNiveauR();
  choix(id('sols'), ['Non', 'Oui'], solR ? 1 : 0, (i) => { solR = i === 1; try { localStorage.setItem(CLE_SOL, solR ? 'oui' : 'non'); } catch { /* tant pis */ } });
  choix(id('defenses'), ['Automatique', 'À la main'], expert ? 1 : 0, (i) => { expert = i === 1; id('phrase-defense').textContent = PHRASES_DEFENSE[i]; });
  reglerDefense();
  bLancer.addEventListener('click', lancer); bGain.addEventListener('click', () => ouvrirGain?.()); bEntrainer.addEventListener('click', () => depart(true));
  surAppui(id('guide-passer'), () => { partie++; finGuide(); }); // touché pendant le tutoriel, pouce sur le joystick (lot F1)
  const regles = id<HTMLDialogElement>('regles'), menu = id<HTMLDialogElement>('menu');
  id('ouvrir-regles').addEventListener('click', () => { montrerRegles(); regles.showModal(); }); id('fermer-regles').addEventListener('click', () => regles.close());
  const repartir = () => { enPause = false; dernier = performance.now(); };
  const montrerReglesPause = () => { reglesDe(e.mode); regles.showModal(); };
  // La pause répond au second doigt, pouce posé sur le joystick (lot F1 : Safari n'envoie pas de clic dans ce cas).
  surAppui(id('pause'), () => {
    neutraliser(); // une direction tenue avant la pause ne repart pas toute seule à la reprise (WBC-01)
    // À deux, pas de pause : le combat continue ; la fenêtre propose les règles et de quitter.
    if (o.ligne) { o.pause?.({ reprendre: () => undefined, regles: montrerReglesPause, recommencer: () => undefined, ...(diag ? { diagnostic: diag } : {}) }); return; }
    enPause = true;
    if (!o.pause) return menu.showModal();
    o.pause({
      reprendre: repartir,
      regles: () => { montrerReglesPause(); regles.addEventListener('close', repartir, { once: true }); },
      recommencer: () => { repartir(); partie++; accueil(); },
      ...(diag ? { diagnostic: diag } : {}),
    });
  });
  menu.addEventListener('close', repartir);
  id('reprendre').addEventListener('click', () => menu.close()); id('regles-pause').addEventListener('click', montrerReglesPause);
  id('abandon').addEventListener('click', () => { menu.close(); partie++; accueil(); });
  ecouter(document, 'visibilitychange', () => { dernier = performance.now(); if (perf) oublierProchaine(perf.m); if (suivi) oublierTranche(suivi); });
  ecouter(window, 'contextmenu', (x: Event) => x.preventDefault());

  // Dans le jeu : « Retour » sur la carte, « Quitter le tapis » dans la pause.
  if (o.quitter) {
    const q = o.quitter;
    id('quitter').hidden = false; id('quitter-pause').hidden = false;
    id('quitter').addEventListener('click', () => q());
    id('quitter-pause').addEventListener('click', () => { menu.close(); q(); });
  }
  image();
  // Premier lancement : l'entraînement guidé part dès que la scène est prête ; ailleurs, la carte d'accueil.
  /** À deux : la scène est prête, on le dit au meneur ; le tapis s'affiche en attendant le compte à rebours. */
  function attendreLigne() {
    const M = o.ligne!;
    page.classList.add('tl-ligne', 'tl-combat'); page.dataset.style = mode; page.dataset.defense = 'auto'; id('nom-lui').textContent = M.nomAdverse; if (M.badgeAdverse) id('nom-lui').insertAdjacentHTML('afterbegin', M.badgeAdverse);
    if (M.celebrationAdverse) scene.celebrer?.(1, M.celebrationAdverse);
    scene.recommencer(); etape('combat'); dire('Prêt ?', `On attend ${M.nomAdverse}`, '', 0); M.pret();
  }
  const ouvrir = () => { performance.mark('wbc:tapis-fin-chargement'); return o.ligne ? attendreLigne() : o.mesure ? attendreMesure() : o.guideDirect ? depart(true) : o.direct ? depart(false) : accueil(); };
  if (o.guideDirect) {
    const bEtape = id<HTMLButtonElement>('guide-etape');
    bEtape.hidden = false; id('guide-passer').textContent = 'Passer le tuto';
    surAppui(bEtape, () => { if (!guide) return; sauterEtape(guide); if (guide.fini) finGuide(); else bulle(); });
  }
  if (o.photo) page.querySelector<HTMLElement>('.tl-toi .tl-photo')!.style.backgroundImage = `url("${o.photo}")`;
  if (o.tag) { id('nom-toi').innerHTML = `${o.tag.badge}Toi`; page.style.setProperty('--licence-club', o.tag.couleur); page.classList.add('avec-club'); }
  // J11 (Corentin, 22/12/2026) : « Le tapis se déroule… » attend aussi les 39 prises (aucune n'arrive en plein combat), au plus
  // `prisesMaxS` de plus ; au-delà, le combat s'ouvre et les prises manquantes continuent d'arriver en fond.
  const prisesMax = REGLES.combat3d.tapisLibre.chargement.prisesMaxS * 1000;
  void scene.prets().then(() => auPlus(scene.toutCharge?.() ?? Promise.resolve(), prisesMax)).then(ouvrir, ouvrir);
  // WBC-11 (gel de départ, 22/12/2026) : le haut-parleur s'ouvre pendant « Le tapis se déroule… », une fois l'écran dessiné,
  // et plus au coup d'envoi (son ouverture bloquait la page 0,6 s quand personne n'avait encore touché l'écran ; voir son.ts).
  requestAnimationFrame(() => setTimeout(() => { if (!fini) preparerSon(); }, 0));
  // Pour les essais (robot, captures) : l'état du combat et la scène.
  Object.assign(window, { __tapis: { etat: () => e, guide: () => guide, entrainer: () => depart(true), scene, lancer, essai, ...(diagnosticPermis() ? { mesurer, mesure: () => ({ enCours: !!seqMesure, t: seqMesure?.t ?? null, tranche: seqMesure?.tranche ?? null, texte: suivi ?? suiviFini ? texteTranches(TRANCHES_MESURE, (suivi ?? suiviFini)!, performance.now()) : null }) } : {}), hasard: (h: () => number) => { hasard = h; } } });
  return {
    arreter: () => {
      if (fini) return; fini = true; partie++;
      cancelAnimationFrame(boucle);
      for (const [cible, type, f] of ecoutes) cible.removeEventListener(type, f);
      document.documentElement.classList.remove('couche');
      suivreTension(null); scene.arreter(); veiller(false);
    },
  };
}
