// Règles et grand tutoriel.

import { brancherGlissants } from './glissant';
import { trouverLutteur, NIVEAUX, REGLES } from '../../moteur';
import { Partie } from '../partie';
import { activerReflets, faceCarte } from '../carte';
import { puissanceDe } from './filtres';
import { icone } from './icones';
import { possede, sauver } from '../collection';
import { etapeArene } from '../arene';
import { ETAPES } from '../histoire';
import { ETAPES_GUIDEES, TEXTE_LIBRE, TEXTE_LIBRE_SUITE, TUTO_COMBAT, ecransTutoriel, reglesHTML, type EtapeGuidee } from '../aide';
import { commencerPriseEnMain } from '../prise-en-main';
import { jourParis } from '../phrases-chargement';
import { FOND_AVENIR, FOND_RENFORT, etapesPremierCombat, lutteurRenfort, sceneAvenir, sceneRenfort, sparringDarius } from '../premier-combat';
import { creerHasard } from '../../moteur';
import { montrerScene } from './progression';
import { niveauDe } from './accueil';
import { cartes } from './collection';
import { ecranCombat, lancerArene, ouvrirFenetre } from './combat';
import { tourGuideEssai } from './tutos-courts';
import { S, app, echap, enTete } from './commun';
import { portraitPersonnage } from '../portrait';
import { quete } from './progression';
import { poserFond } from '../fonds';
import { noterParcours } from './stats';
import { ID_PERSONNAGE } from '../personnage';

// ---------- Règles et tutoriel ----------

// Refonte v1 (étape 7, 29/11/2026) : l'essentiel en 3 panneaux inclinés, puis « Qui bat qui » en
// schéma (les 4 familles en pastilles et des flèches), tiré des règles actuelles (src/page/aide.ts).
// Le détail complet reste en dessous, dans un accordéon.
function resumeRegles(): string {
  const R = REGLES;
  const fam = (f: 'attaque' | 'defense' | 'contre' | 'feinte', t: string) => `<span class="qbq-fam f-${f}">${t}</span>`;
  const lien = (a: string, verbe: string, b: string, pointille = false) => `<li${pointille ? ' class="pointille"' : ''}>${a}<span class="qbq-fleche"><small>${verbe}</small></span>${b}</li>`;
  return `
    <div class="regles-panneaux">
      <section class="rp rp-1"><b class="wbc-o">Gagne ${R.periodesPourGagner} périodes sur 3</b><p>${R.toursParPeriode} tours par période. Le plus de points gagne la période ; un tombé gagne tout le combat.</p></section>
      <section class="rp rp-2"><b class="wbc-o">Choisis en secret</b><p>Toi et l'adversaire choisissez une action en même temps, puis on les dévoile.</p></section>
      <section class="rp rp-3"><b class="wbc-o">Gère ton endurance</b><p>Chaque action coûte de l'endurance. Ta barre a 3 zones : verte, tout réussit ; orange, ${Math.round(R.precision.chanceOrange * 100)} % ; rouge, ${Math.round(R.precision.chanceRouge * 100)} %.</p></section>
    </div>
    <section class="bloc qui-bat-qui">
      <h2 class="ruban or">Qui bat qui</h2>
      <ul>
        ${lien(fam('defense', 'Défense'), 'bloque', fam('attaque', 'Attaque'))}
        ${lien(fam('feinte', 'Feinte'), 'bat', fam('defense', 'Défense'))}
        ${lien(fam('feinte', 'Feinte'), 'bat', fam('contre', 'Contre'))}
        ${lien(fam('contre', 'Contre'), 'bat', fam('defense', 'Défense'))}
        ${lien(fam('contre', 'Contre'), 'prend', fam('attaque', 'Attaque'), true)}
      </ul>
      <p class="note">Deux actions de la même famille s'annulent (sauf si l'un des deux lutteurs est bien plus frais). Le contre qui prend une attaque renvoie ses points.</p>
    </section>`;
}

export function ecranRegles() {
  S.partie = null;
  app.innerHTML = `
    <main class="sous-menu regles">
      ${enTete('Règles', 'Le combat en quelques minutes', '#combat')}
      ${resumeRegles()}
      <div class="regles-actions">
        <button type="button" class="secondaire" data-regles-detail>Toutes les règles en détail</button>
        <a class="principal lien-bouton" href="#tutoriel">Essayer avec le tutoriel</a>
      </div>
    </main>`;
  // Une page (19/12/2026) : le détail s'ouvre dans une fenêtre qui défile, au lieu d'allonger l'écran.
  app.querySelector('[data-regles-detail]')?.addEventListener('click', () => {
    const f = ouvrirFenetre(`<h2>Toutes les règles</h2><div class="regles-corps regles-fenetre">${reglesHTML()}</div><button class="secondaire" data-fermer>Fermer</button>`, true);
    brancherGlissants(f);
  });
  brancherGlissants(app);
  window.scrollTo(0, 0);
}

// Refonte 2 (06/12/2026) : un visuel par étape, comme la maquette (Tutoriel.dc.html). Étape 1 : la même
// carte à trois raretés (le médaillon montre la puissance qui monte) ; étape 2 : le schéma des familles
// (déjà dans le texte) ; avant le combat express : les deux lutteurs face à face.
type Niv = Parameters<typeof faceCarte>[1];
function miniTuto(id: string, niveau: Niv, cls = ''): string {
  const def = trouverLutteur(id);
  return `<div class="tv-carte ${cls}">${faceCarte(def, niveau, { mini: true, puissance: puissanceDe(def, niveau) })}</div>`;
}
function visuelTuto(i: number, dernier: boolean): string {
  if (i === 0) return `<div class="tuto-visuel tv-eventail" aria-hidden="true">${miniTuto(TUTO_COMBAT.moi, 'rare', 'g')}${miniTuto(TUTO_COMBAT.moi, 'epique', 'm')}${miniTuto(TUTO_COMBAT.moi, 'legendaire', 'd')}</div>`;
  if (dernier) {
    const moi = trouverLutteur(TUTO_COMBAT.moi), adv = trouverLutteur(TUTO_COMBAT.adversaire);
    return `<div class="tuto-visuel tv-duel" aria-label="${echap(moi.nom)} contre ${echap(adv.nom)}">${miniTuto(moi.id, moi.rarete as Niv, 'rouge')}${icone('combat', 'tv-vs')}${miniTuto(adv.id, adv.rarete as Niv, 'bleu')}</div>`;
  }
  return '';
}

export function ecranTutoriel(i = 0) {
  S.partie = null;
  S.tuto = false;
  const ecrans = ecransTutoriel();
  const n = ecrans.length;
  const ec = ecrans[i];
  const points = ecrans.map((_, k) => `<span class="${k === i ? 'actif' : ''}"></span>`).join('');
  app.innerHTML = `
    <main class="sous-menu tuto">
      ${enTete('Tutoriel', `Étape ${i + 1} sur ${n + 1}`, '#combat')}
      <section class="darius-bulle">
        <span class="db-medaillon">${portraitPersonnage('darius', i === 0 ? 'content' : 'neutre')}</span>
        <p class="db-texte"><b>Darius</b>${i === 0 ? 'Je vais t\'apprendre l\'essentiel en quelques écrans. Ensuite, un combat express !' : `Étape ${i + 1} : ${echap(ec.titre.replace(/<[^>]+>/g, ''))}.`}</p>
      </section>
      ${i === 0 ? visuelTuto(0, false) : ''}
      <section class="bloc tuto-ecran">
        <h2>${ec.titre}</h2>
        ${ec.html}
      </section>
      ${i > 0 && i === n - 1 ? visuelTuto(i, true) : ''}
      <div class="tuto-points" aria-hidden="true">${points}<span></span></div>
      <div class="tuto-nav marge">
        ${i > 0 ? '<button class="secondaire" data-precedent>Précédent</button>' : '<span></span>'}
        ${i < n - 1
          ? '<button class="principal" data-suivant>SUIVANT</button>'
          : '<button class="principal" data-combat-guide>Jouer le combat express</button>'}
      </div>
    </main>`;
  activerReflets(app);
  app.querySelector('[data-precedent]')?.addEventListener('click', () => ecranTutoriel(i - 1));
  app.querySelector('[data-suivant]')?.addEventListener('click', () => ecranTutoriel(i + 1));
  app.querySelector('[data-combat-guide]')?.addEventListener('click', lancerTutoriel);
  window.scrollTo(0, 0);
}

// Tours guidés du combat en cours : ceux du grand tutoriel, ou ceux du premier combat d'un nouveau joueur.
let etapesEnCours: EtapeGuidee[] = ETAPES_GUIDEES;
let lutteurPrete = ''; // lutteur prêté par Darius pour le premier combat
let premierCombat = false; // premier combat d'un nouveau joueur (guidé par Darius, toute la période)

export function lancerTutoriel() {
  premierCombat = false;
  etapesEnCours = ETAPES_GUIDEES;
  demarrerGuide(TUTO_COMBAT.moi, TUTO_COMBAT.adversaire, TUTO_COMBAT.graine);
}

// Premier combat d'un nouveau joueur (06/12/2026) : Darius cherche du renfort, prête un lutteur de son équipe
// (carte Créateur au hasard), puis guide une période entière contre son sparring-partner.
export function lancerPremierCombat() {
  if (location.hash) history.replaceState(null, '', location.pathname);
  const moi = lutteurRenfort(creerHasard(Date.now() % 2147483647)());
  const adv = sparringDarius();
  premierCombat = true;
  lutteurPrete = moi;
  etapesEnCours = etapesPremierCombat(moi, adv);
  noterParcours('premier_combat', moi, true);
  // Fonds des deux scènes (06/12/2026, Corentin) : la salle d'entraînement de Darius pour le renfort ;
  // pour « tu as de l'avenir », son illustration (salle → club → pôle, public/ui/fonds/avenir.webp).
  poserFond(FOND_RENFORT);
  app.innerHTML = '';
  montrerScene(['premier-renfort'], sceneRenfort(moi), () => demarrerGuide(moi, adv, REGLES.premierCombat.graine));
  document.querySelector('.scene-dialogue')?.classList.add('scene-fond');
}

function demarrerGuide(moi: string, adv: string, graine: number) {
  if (location.hash) history.replaceState(null, '', location.pathname);
  S.mode = 'solo';
  S.HUMAIN = 0;
  S.ORDI = 1;
  S.partie = new Partie(moi, adv, graine, 'normal', trouverLutteur(moi), etapesEnCours.map((e) => e.ordi));
  S.tours = [];
  S.scoresPeriodes = [];
  S.enAttente = false;
  S.endurancesAvant = null;
  S.recompenseDonnee = true; // pas de récompense pour le combat guidé
  S.paquetSolo = null;
  S.messageSolo = '';
  S.tuto = true;
  S.enTournoi = null;
  S.bonusEnCours = null;
  S.bonusCeCombat = false;
  ecranCombat();
}

// Étape guidée du tour en cours (null quand le joueur joue librement).
export function etapeGuidee(): EtapeGuidee | null {
  return S.tuto && S.partie?.scripte ? etapesEnCours[S.partie.toursJoues] ?? null : null;
}

export function bulleCoach(): string {
  if (!S.tuto || !S.partie) return '';
  const g = etapeGuidee();
  const texte = g ? g.texte : S.partie.toursJoues === ETAPES_GUIDEES.length ? TEXTE_LIBRE : TEXTE_LIBRE_SUITE;
  return `<div class="bulle-coach" role="status"><span class="bc-qui">${premierCombat ? 'Darius' : 'Coach'}</span><p>${texte}</p></div>`;
}

// Pendant les tours guidés (grand tutoriel, ou parties d'essai des tutoriels courts) : seule l'action
// conseillée reste jouable. En format Enchaînement : l'action suivante de la séquence guidée.
export function guiderBoutons(racine: ParentNode) {
  const g = etapeGuidee();
  const ge = tourGuideEssai();
  if (!g && !ge) return;
  const attendue = g ? g.conseil.action : S.partie?.etat.enchainement ? ge!.joueur[S.sequenceHumain.length] ?? null : ge!.joueur[0];
  racine.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((b) => {
    const bon = b.dataset.action === attendue; // spéciale ou non : demandé ensuite
    b.disabled = !bon;
    b.classList.toggle('conseille', bon);
  });
}

export function ecranFinTutoriel() {
  if (!S.partie) return;
  const e = S.partie.etat;
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];
  const score = S.scoresPeriodes[0] ?? [h.score, o.score];
  const gagne = e.termine ? e.vainqueur === S.HUMAIN : h.periodesGagnees > 0 || (e.periode === 1 && h.score > o.score);
  S.tuto = false;
  S.partie = null;
  S.collection.bonusTutoriel = true;
  S.collection.tutorielFini = true;
  sauver(S.collection);
  quete({ type: 'tutoriel' });
  noterParcours('tutoriel_fini', '', true);
  if (premierCombat) {
    // Nouveau joueur : Darius le félicite, puis il crée son lutteur (écran suivant, par la navigation).
    premierCombat = false;
    etapesEnCours = ETAPES_GUIDEES;
    commencerPriseEnMain(S.collection, jourParis(Date.now())); // les combats suivants : sans tutoriel ni annonce (prise-en-main.ts)
    sauver(S.collection);
    poserFond(FOND_AVENIR);
    app.innerHTML = ''; // le fond se voit (il est caché derrière l'écran de combat)
    montrerScene(['premier-avenir'], sceneAvenir(lutteurPrete), () => window.dispatchEvent(new HashChangeEvent('hashchange')));
    document.querySelector('.scene-dialogue')?.classList.add('scene-fond');
    return;
  }
  finTutoriel(gagne, score);
}

function finTutoriel(gagne: boolean, score: number[]) {
  // Premier vrai combat : le personnage du joueur (sinon son meilleur lutteur) contre le premier adversaire de la Carrière.
  const adv = etapeArene(S.collection).adversaire;
  const meilleur = [...cartes()].filter((l) => possede(S.collection, l.id)).sort((x, y) => NIVEAUX.indexOf(niveauDe(y.id)) - NIVEAUX.indexOf(niveauDe(x.id)))[0] ?? null;
  const premier = adv ? (possede(S.collection, ID_PERSONNAGE) ? trouverLutteur(ID_PERSONNAGE) : meilleur) : null;
  app.innerHTML = `
    <main class="sous-menu tuto">
      ${enTete('Tutoriel terminé', '', '#combat')}
      <section class="bloc tuto-ecran">
        <h2>${gagne ? 'Combat express gagné !' : 'Combat express perdu, mais tu as compris le principe !'}</h2>
        <p class="tuto-score">${score[0]} - ${score[1]}</p>
        <p>Un vrai combat se joue en 3 périodes : gagne-en 2, ou fais un tombé. Sans le coach, tu ne verras pas le choix de l'adversaire : à toi de deviner son jeu.</p>
        <p><b>Bonus :</b> ta prochaine victoire en Carrière rapporte 2 boosters en plus.</p>
        <p><b>Et maintenant ?</b> ${premier ? `Ton premier vrai combat : <b>${echap(premier.nom)}</b> contre <b>${echap(trouverLutteur(adv!).nom)}</b>, premier adversaire de la Carrière. ` : ''}Le mode histoire te guide ensuite pas à pas. Première étape : ${echap(ETAPES[0].objectif.toLowerCase())}.</p>
      </section>
      <div class="fin-boutons marge">
        ${premier ? '<button class="principal gros" data-premier-combat>Ton premier vrai combat</button>' : '<a class="principal lien-bouton" href="#arene">Combattre l\'ordinateur</a>'}
        <a class="secondaire lien-bouton" href="#histoire">Voir le mode histoire</a>
        <a class="lien" href="#">Retour au menu</a>
      </div>
    </main>`;
  app.querySelector('[data-premier-combat]')?.addEventListener('click', () => premier && lancerArene(premier.id));
  window.scrollTo(0, 0);
}
