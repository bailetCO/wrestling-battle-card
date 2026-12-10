// « Mon lutteur » dans le monde ouvert (Corentin, 10/12/2026 ; règles : src/moteur/mon-lutteur.ts, lien avec la
// sauvegarde : src/page/mon-lutteur.ts, carte : src/page/carte-galon.ts). Ici, ce qu'on voit :
// - le bloc « Mon lutteur » en tête du sac à dos (niveau, expérience, Force, Récup., Endurance) ;
// - la fenêtre « Mon lutteur » : placer ses points (avec confirmation), ce qui donne de l'expérience ;
// - sa carte « Le galon » en grand ;
// - le skin de combattant : la pastille irisée sur les petites cartes, la silhouette bleutée qui tourne sur la carte
//   en grand (figée si le téléphone demande de réduire les animations).
// Styles : préfixes `ml-` (bloc et fenêtre), `gl-` (carte), `holo-` (skin) dans style.css.
import { REGLES, STATS_LUTTEUR, pointsMaxSur, statsAvec, trouverLutteur, versProchainGain, type DefLutteur, type PointsLutteur, type StatLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { barreExperience, carteGalon, ecussonNiveau, miniGalon } from '../carte-galon';
import { sauver } from '../collection';
import { aMonLutteur, defMonLutteurMonde, ficheMonLutteur, galonEnCombat, porteSkin, reprendreMesPoints, validerPoints } from '../mon-lutteur';
import { ID_PERSONNAGE } from '../personnage';
import { jouer } from '../son';
import { carteJoueur, niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';

const M = REGLES.monLutteur;
const pourcent = (x: number) => `${Math.round(x * 100)} %`;
const valeur = (s: StatLutteur, v: number) => (s === 'recuperation' ? pourcent(v) : String(v));
const gain = (s: StatLutteur) => (s === 'recuperation' ? `+${Math.round(M.pas[s].gain * 100)} %` : `+${M.pas[s].gain}`);
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const zero = (): PointsLutteur => ({ force: 0, recuperation: 0, endurance: 0 });

// ---------- Le skin de combattant ----------

/** La pastille irisée d'une petite carte : le lutteur porte un skin (rien sinon). `bouton` : elle ouvre la carte en grand. */
export function pastilleSkin(id: string, bouton = false): string {
  if (!porteSkin(S.collection, id)) return '';
  const dessin = '<span class="holo-rond" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="6.2" r="3"/><path d="M7.2 11h9.6l-1 6.2h-1.6l-.5 4.3h-3.4l-.5-4.3H8.2z"/></svg></span><small aria-hidden="true">Skin</small>';
  return bouton ? `<button type="button" class="holo-pastille" data-skin="${echap(id)}" aria-label="${echap(trouverLutteur(id).nom)} porte un skin : le voir en grand">${dessin}</button>`
    : `<span class="holo-pastille" role="img" aria-label="Porte un skin de combattant">${dessin}</span>`;
}

/** La silhouette 3D du skin, bleutée et translucide, qui tourne sur son socle lumineux, posée sur une carte en grand. */
export function hologramme(): string {
  return `<span class="holo-scene" role="img" aria-label="Skin de combattant, en hologramme"><span class="holo-faisceau"></span><span class="holo-corps"><svg viewBox="0 0 60 120" aria-hidden="true">
    <circle cx="30" cy="13" r="9"/><path d="M19 26h22q7 0 8 7l3 23q0 4-4 4t-4-4l-2-16v20l4 45q0 5-5 5t-5-5l-5-36h-2l-5 36q0 5-5 5t-5-5l4-45V40l-2 16q0 4-4 4t-4-4l3-23q1-7 8-7z"/></svg></span><span class="holo-socle"></span><span class="holo-titre">Skin 3D</span></span>`;
}

/** Une carte en grand avec, si elle porte un skin, sa silhouette en hologramme. `retour` : où revenir. */
export function fenetreSkin(id: string, retour: () => void): void {
  const f = ouvrirFenetre(`<div class="fenetre-carte holo-porte">${carteJoueur(trouverLutteur(id))}${porteSkin(S.collection, id) ? hologramme() : ''}</div>
    <p class="note">${echap(M.textes.skin)}</p><button class="secondaire" data-holo-retour>Retour</button>`, true);
  f.dataset.fenetreSkin = '';
  f.querySelector('[data-holo-retour]')!.addEventListener('click', (ev) => { ev.stopPropagation(); retour(); });
}

// ---------- Les petites cartes du monde (sac à dos, choix du lutteur) ----------

/** Mon lutteur tel qu'il combat dans le monde. */
export const defMonde = (): DefLutteur => defMonLutteurMonde(S.collection);

// Le combat en cours est-il un combat du monde où Mon lutteur joue avec les chiffres de son niveau ? Noté par
// l'écran de combat au lancement (les repères S.gardien, S.malik… ne sont posés qu'après le premier affichage).
let combatGalon = false;
export function noterCombatGalon(oui: boolean) { combatGalon = oui; }
/**
 * La carte de Mon lutteur pendant un combat du monde : le cadre « Le galon » et son niveau, à la place de la rareté et
 * du médaillon de puissance. null : ce n'est pas lui, ou pas un combat du monde (la carte habituelle est gardée).
 */
export function galonCombat(def: DefLutteur): string | null {
  if (!galonEnCombat(S.collection, def.id, combatGalon && S.mode !== 'ligne')) return null;
  return `<span class="gl-combat">${miniGalon(def, ficheMonLutteur(S.collection))}</span>`;
}

/** La petite carte d'un lutteur dans le monde : « Le galon » pour Mon lutteur, sinon sa carte habituelle. */
export function miniMonde(id: string): string {
  if (id === ID_PERSONNAGE && aMonLutteur(S.collection)) {
    const f = ficheMonLutteur(S.collection);
    return `<span class="mini-carte nouvelle ml-mini">${miniGalon(defMonde(), f)}<span class="mc-bas">Mon lutteur · niv. ${f.niveau}</span></span>`;
  }
  const l = trouverLutteur(id);
  return miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(id)]}`, '', niveauDe(id));
}

// ---------- Le bloc en tête du sac à dos ----------

const puces = (s: { force: number; recuperation: number; endurance: number }, plus: PointsLutteur = zero()) =>
  STATS_LUTTEUR.map((k) => `<span${plus[k] ? ' class="plus"' : ''}><b>${valeur(k, s[k])}</b><small>${M.courts[k]}</small></span>`).join('');

/** Le bloc « Mon lutteur » du sac : un bouton qui ouvre sa fenêtre. Sans lutteur : où le créer. */
export function blocMonLutteur(): string {
  if (!aMonLutteur(S.collection)) {
    return `<div class="ml-bloc ml-vide" data-ml-bloc><p><b>Mon lutteur</b> Tu n’as pas encore ton lutteur. Crée-le devant le miroir de la Maison du lutteur.</p><a class="principal lien-bouton" href="#personnage" data-fermer>Créer mon lutteur</a></div>`;
  }
  const f = ficheMonLutteur(S.collection), def = defMonde();
  return `<button type="button" class="ml-bloc" data-ml-bloc data-ml-ouvrir aria-label="Mon lutteur, niveau ${f.niveau} : voir et améliorer">
      ${miniGalon(def, f)}
      <span class="ml-corps">
        <span class="ml-etiq">Mon lutteur · niv. ${f.niveau}</span>
        <span class="ml-nom">${echap(def.nom)}</span>
        ${barreExperience(f)}
        <span class="ml-xp">${f.max ? 'Niveau maximum' : `Expérience ${f.fait} / ${f.aFaire}`}</span>
        <span class="ml-puces">${puces(f.stats)}</span>
      </span>
      ${f.points ? `<span class="ml-apoints">${pluriel(f.points, 'point')} à placer</span>` : ''}
    </button>`;
}

// ---------- La fenêtre « Mon lutteur » : ses chiffres, ses points ----------

/**
 * La fenêtre de Mon lutteur. Avec des points à placer : un « + » par chiffre, puis « Valider » et une confirmation
 * (les points validés restent placés). `retour` : où revenir (le sac à dos) ; sans lui, « Fermer ».
 */
export function fenetreMonLutteur(retour?: () => void): void {
  if (!aMonLutteur(S.collection)) return;
  let ajout = zero(), confirme = false, reprise = false, message = '';
  const dessiner = () => {
    const f = ficheMonLutteur(S.collection), def = defMonde();
    const pris = STATS_LUTTEUR.reduce((t, k) => t + ajout[k], 0), reste = f.points - pris;
    const total: PointsLutteur = { force: f.places.force + ajout.force, recuperation: f.places.recuperation + ajout.recuperation, endurance: f.places.endurance + ajout.endurance };
    const apres = statsAvec(total);
    const ligne = (k: StatLutteur) => {
      const max = pointsMaxSur(k), plein = total[k] >= max, v = versProchainGain(k, total[k]);
      const part = Math.round(((apres[k] - M.depart[k]) / Math.max(1e-9, M.plafonds[k] - M.depart[k])) * 100);
      const plus = apres[k] - f.stats[k];
      const regle = `${M.pas[k].points > 1 ? `${M.pas[k].points} points` : '1 point'} = ${gain(k)} · plafond ${valeur(k, M.plafonds[k])}`;
      const crans = v.sur > 1 && !plein ? `<span class="ml-crans" aria-label="${v.faits} sur ${v.sur} vers le prochain gain">${Array.from({ length: v.sur }, (_, i) => `<i${i < v.faits ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
      return `<div class="ml-stat${ajout[k] ? ' touche' : ''}" data-ml-stat="${k}">
        <div class="ml-stat-tete"><span>${M.noms[k]}</span><b>${valeur(k, apres[k])}${plus > 1e-9 ? `<em>${k === 'recuperation' ? `+${Math.round(plus * 100)} %` : `+${plus}`}</em>` : ''}</b></div>
        <span class="ml-jauge" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, part))}%"></i></span>
        <small>${plein ? `Plafond atteint : ${valeur(k, M.plafonds[k])}` : regle}${ajout[k] ? ` · ${pluriel(ajout[k], 'point')} posé${ajout[k] > 1 ? 's' : ''}` : ''}</small>${crans}
        ${f.points ? `<button type="button" class="ml-plus" data-ml-plus="${k}" aria-label="Ajouter un point en ${M.noms[k]}"${reste <= 0 || plein || confirme || reprise ? ' disabled' : ''}>+</button>` : ''}
      </div>`;
    };
    const X = M.experience;
    const aRepris = M.reprise && STATS_LUTTEUR.some((k) => f.places[k] > 0);
    const bas = reprise
      ? `<p class="ml-confirme" role="alert">${echap(M.textes.confirmationReprise)}</p><div class="ml-boutons"><button class="secondaire" data-ml-annuler>Non, je les garde</button><button class="principal" data-ml-reprendre-oui>Oui, reprendre</button></div>`
      : confirme
      ? `<p class="ml-confirme" role="alert">${echap(M.textes.confirmation)}</p><div class="ml-boutons"><button class="secondaire" data-ml-annuler>Non, je réfléchis</button><button class="principal" data-ml-confirmer>Oui, valider</button></div>`
      : pris ? `<div class="ml-boutons"><button class="secondaire" data-ml-zero>Remettre à zéro</button><button class="principal" data-ml-valider>Valider</button></div>`
      : `<div class="ml-boutons"><button class="secondaire" data-ml-carte>Voir ma carte</button><button class="principal" data-ml-retour>${retour ? 'Retour au sac' : 'Fermer'}</button></div>${aRepris ? `<button type="button" class="ml-reprendre" data-ml-reprendre>${echap(M.textes.reprendre)}</button>` : ''}`;
    const fen = ouvrirFenetre(`
      <div class="ml-fenetre">
        <div class="ml-entete">${ecussonNiveau(f.niveau)}<div><h2>Mon lutteur</h2><p class="ml-nom">${echap(def.nom)}</p>${barreExperience(f)}<p class="ml-xp">${f.max ? `Niveau maximum (${M.niveauMax})` : `Expérience ${f.fait} / ${f.aFaire} avant le niveau ${f.niveau + 1}`}</p></div></div>
        ${message ? `<p class="note"><b>${echap(message)}</b></p>` : ''}
        ${STATS_LUTTEUR.map(ligne).join('')}
        ${f.points ? `<p class="ml-reste">Il te reste <b>${reste}</b> ${reste > 1 ? 'points' : 'point'}</p><p class="ml-conseil"><i>${echap(M.textes.conseil)}</i><small>Darius, ton coach</small></p>`
          : `<p class="ml-conseil"><i>${f.max ? 'Niveau maximum atteint : bravo, Coach !' : 'Pas de point à placer pour l’instant. Chaque niveau gagné t’en donne ' + M.pointsParNiveau + '.'}</i><small>Darius, ton coach</small></p>`}
        ${confirme || reprise ? '' : `<p class="ml-sources-titre">Ce qui donne de l’expérience</p>
        <p class="ml-sources"><span>Victoire <b>+${X.victoire}</b></span><span>Défaite <b>+${X.defaite}</b></span><span>Quête <b>+${X.queteJour}</b></span><span>Île finie <b>+${X.ileFinie}</b></span></p>
        <details class="ml-aide"><summary>Comment ça marche ?</summary><p>${echap(M.textes.aide)}</p></details>`}
        ${bas}
      </div>`, true);
    fen.dataset.fenetreMonLutteur = '';
    // Petit écran : la question et ses deux boutons sont amenés sous les yeux.
    if (confirme || reprise) fen.querySelector('[data-ml-confirmer], [data-ml-reprendre-oui]')?.scrollIntoView({ block: 'end' });
    const sur = (sel: string, f2: () => void) => fen.querySelector(sel)?.addEventListener('click', (ev) => { ev.stopPropagation(); f2(); });
    fen.querySelectorAll<HTMLButtonElement>('[data-ml-plus]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ajout = { ...ajout, [b.dataset.mlPlus as StatLutteur]: ajout[b.dataset.mlPlus as StatLutteur] + 1 }; message = ''; jouer('pop'); dessiner();
    }));
    sur('[data-ml-zero]', () => { ajout = zero(); dessiner(); });
    sur('[data-ml-valider]', () => { confirme = true; dessiner(); });
    sur('[data-ml-annuler]', () => { confirme = false; reprise = false; dessiner(); });
    // Reprendre ses points (Corentin, 10/12/2026) : gratuit, quand on veut, avec une confirmation.
    sur('[data-ml-reprendre]', () => { reprise = true; message = ''; dessiner(); });
    sur('[data-ml-reprendre-oui]', () => {
      const refus = reprendreMesPoints(S.collection);
      if (!refus) { sauver(S.collection); jouer('pop'); }
      message = refus ?? M.textes.repris;
      ajout = zero(); reprise = false; dessiner();
    });
    sur('[data-ml-confirmer]', () => {
      const refus = validerPoints(S.collection, ajout);
      if (!refus) { sauver(S.collection); jouer('niveau', 1.1); }
      message = refus ?? M.textes.places;
      ajout = zero(); confirme = false; dessiner();
    });
    sur('[data-ml-carte]', () => fenetreCarteMonLutteur(() => fenetreMonLutteur(retour)));
    sur('[data-ml-retour]', () => (retour ? retour() : fermerFenetre()));
  };
  dessiner();
}

/** Sa carte « Le galon » en grand (avec son hologramme s'il porte un skin). */
export function fenetreCarteMonLutteur(retour: () => void): void {
  const f = ouvrirFenetre(`<div class="fenetre-carte holo-porte ml-grande">${carteGalon(defMonde(), ficheMonLutteur(S.collection))}${porteSkin(S.collection, ID_PERSONNAGE) ? hologramme() : ''}</div>
    <p class="note">Dans le monde, ton lutteur n’a pas de rareté : son niveau fait sa force.</p><button class="secondaire" data-ml-retour>Retour</button>`, true);
  f.dataset.fenetreCarteLutteur = '';
  f.querySelector('[data-ml-retour]')!.addEventListener('click', (ev) => { ev.stopPropagation(); retour(); });
}
