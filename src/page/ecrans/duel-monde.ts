// Un duel éclair contre un personnage du monde (17/12/2026) : Malik au dojo du club (malik-duel.ts), et les lutteurs de plage près du
// sable (duel-plage.ts). Un souffle de sable, l'écran du duel (../duel/ecran-duel.ts) sur son décor, la carte d'accueil (style, et le
// règlement quand il y a le choix), le duel contre l'ordinateur, la carte de fin, et le retour dans le monde, là où on était.
import { REGLES } from '../../moteur/config';
import { creerHasard } from '../../moteur/hasard';
import { niveauDuel3d } from '../../moteur/premier-lancement';
import { sauver } from '../collection';
import { atoutsDeCarte, duelNeuf, STYLES_DUEL, type Atouts, type EtatDuel, type Reglement, type StyleDuel } from '../../moteur/duel-eclair';
import { conseilApresDefaite, monterDuel, PRISES_DU_DUEL, type EcranDuel, type FinDuel } from '../duel/ecran-duel';
import { piloteSolo } from '../duel/pilote-solo';
import { defCombattantMonde, lutteurParDefaut } from '../equipe-monde';
import { coachDe } from '../mon-equipe';
import { S, app, nouvelleGraine } from './commun';
import { charger, monProfil } from './duel-eclair';
import { ecranMonde, majAffichageMonde } from './monde';
import { ouvrirPause } from '../pause';

const D = REGLES.combat3d.duel;

/** Qui lutte dans le monde : Mon lutteur, sinon le premier lutteur de l'équipe du monde, sinon le coach (comme les combats du monde). */
export const quiLutte = (): string | null => lutteurParDefaut(S.collection) ?? coachDe(S.collection);
/** Ce que le joueur apporte au duel : les chiffres de sa carte telle qu'elle lutte dans le monde, et son style. */
export function monProfilMonde(style: StyleDuel): { atouts: Atouts; style: StyleDuel } {
  const id = quiLutte(), def = id ? defCombattantMonde(S.collection, id) : undefined;
  return def ? { atouts: atoutsDeCarte(def), style } : monProfil(style);
}
/** Une durée lisible : « 1 min 30 », « 45 secondes ». */
export const minutes = (d: number) => (d < 60 ? `${d} secondes` : `${Math.floor(d / 60)} min${d % 60 ? ` ${String(d % 60).padStart(2, '0')}` : ''}`);
/** Le règlement en une phrase : « Lutte olympique : 10 points d'écart ou 1 min 30 ». */
export function texteReglement(r: Reglement, dureeS?: number): string {
  const R = D.reglements[r], S2 = REGLES.combat3d.styles[R.style], d = dureeS ?? R.dureeS;
  return R.points ? `${R.nom} : ${S2.ecart} points d'écart ou ${minutes(d)}` : `${R.nom} : ${S2.victoirePoints} points ou ${minutes(d)}`;
}

/** Ce qu'il faut savoir d'un adversaire du monde pour lui proposer un duel. */
export interface DuelDuMonde {
  nom: string;
  /** Son modèle 3D (null : celui du jeu par défaut pour l'adversaire). */ modele: string | null;
  decor: 'club' | 'plage';
  /** Au-dessus du titre de la carte : le lieu. */ lieu: string;
  /** Les règlements proposés ; le premier est celui par défaut (un seul : pas de choix). */ reglements: readonly Reglement[];
  /** Le prochain duel : son niveau, la carte de l'adversaire et ce qu'on gagne (une phrase) ; null : il ne lutte plus aujourd'hui. */
  prochain: () => { niveau: number; atouts: Atouts; style: StyleDuel; texte: string } | null;
  /** Les gains de la fin du duel ; rend la phrase de la carte de fin. */ fin: (gagne: boolean, e: EtatDuel) => string;
  /** Le bouton pour rentrer (« Retour au club »). */ retour: string;
  /** Où l'on rentre : le monde par défaut ; l'écran Aventure quand le duel y a été lancé (17/12/2026). */ sortie?: () => void;
  /** La durée choisie à l'Entraînement (19/12/2026), en secondes. */ dureeS?: number;
  /** Le niveau de `prochain` est pris tel quel (choisi à l'Entraînement, 19/12/2026), sans l'ajuster à la prise en main. */ niveauFixe?: boolean;
}

let enCours: { arreter: () => void } | null = null;
let style: StyleDuel = 'technicien';

export function ouvrirDuelMonde(d: DuelDuMonde) {
  if (!d.prochain()) return;
  enCours?.arreter();
  let reglement: Reglement = d.reglements[0];
  S.tapisLigne = true; // le monde s'efface derrière le duel, comme pour un combat
  majAffichageMonde();
  app.innerHTML = '<main class="cp" data-etape="charge"></main>';
  const page = app.querySelector<HTMLElement>('main.cp')!;
  let ecran: EcranDuel | null = null, ferme = false, premier = true;
  const sortir = () => {
    if (ferme) return; ferme = true;
    ecran?.arreter(); enCours = null; S.tapisLigne = false; window.removeEventListener('hashchange', sortir);
    if (app.querySelector('main.cp')) app.innerHTML = '';
    majAffichageMonde();
  };
  // Le retour : on ferme le duel, et le monde revient (déjà là derrière ; sinon, on l'ouvre).
  const rentrer = () => { sortir(); if (d.sortie) d.sortie(); else if (location.hash === '#monde') ecranMonde(); else location.hash = '#monde'; };
  enCours = { arreter: sortir };
  window.addEventListener('hashchange', sortir);
  void charger().then(async (m) => {
    if (ferme) return;
    const hasard = creerHasard(nouvelleGraine());
    ecran = monterDuel(page, {
      adversaire: d.nom, scene: (c) => m.lancerDuel(c, { decor: d.decor, ...(d.modele ? { adversaire: d.modele } : {}) }), hasard,
      // Le ✕ pendant le duel : la Pause commune ; « Retour au club » (ou au lieu) reste sur la carte de fin.
      pause: (p) => ouvrirPause({ mode: `Duel · ${d.nom}`, phrase: p.phrase, sortie: { nom: 'Quitter le duel', faire: p.quitter } }),
      fin: (f: FinDuel) => {
        // Une erreur dans les gains ne doit pas laisser le joueur sans carte de fin (elle est signalée dans la console).
        let texte = '';
        S.collection.duels3d = (S.collection.duels3d ?? 0) + 1; sauver(S.collection); // la prise en main (niveauDuel3d)
        try { texte = d.fin(f.gagne, f.e); } catch (erreur) { console.error(erreur); }
        ecran!.carte({ sur: `Toi ${f.e.score.points[0]} – ${f.e.score.points[1]} ${d.nom}`, titre: f.gagne ? 'Victoire' : 'Défaite', texte: f.gagne ? texte : `${texte} ${conseilApresDefaite(f)}`.trim(), bouton: d.prochain() ? 'Revanche' : null, second: d.retour, regles: false });
        ecran!.surSecond(rentrer); ecran!.quitter(null);
      },
    });
    const montrerStyles = ecran.groupe('styles', STYLES_DUEL.map((s) => ({ nom: D.styles[s].nom, valeur: s })), () => style, (s) => { style = s; ecran!.el('phrase').textContent = D.styles[s].phrase; });
    // Le règlement, quand il y a le choix (Malik : olympique par défaut, plage en option).
    let montrerReglements = () => {};
    if (d.reglements.length > 1) {
      ecran.el('nom-niveau').textContent = 'Le règlement';
      montrerReglements = ecran.groupe('niveaux', d.reglements.map((r) => ({ nom: r === 'olympique' ? 'Olympique' : 'Plage', valeur: r })), () => reglement, (r) => { reglement = r; accueil(); });
    } else { ecran.el('niveaux').hidden = true; ecran.el('nom-niveau').hidden = true; }
    const accueil = () => {
      const j = d.prochain(); if (!j) return rentrer();
      ecran!.carte({ sur: d.lieu, titre: d.nom, texte: `${texteReglement(reglement, d.dureeS)}. ${j.texte}`.trim(), bouton: 'Lutter', second: d.retour });
      montrerReglements(); ecran!.el('phrase').textContent = D.styles[style].phrase; montrerStyles();
      ecran!.quitter(rentrer, null);
    };
    const lutter = () => {
      const j = d.prochain(); if (!j) return rentrer();
      const moi = monProfilMonde(style);
      const pilote = piloteSolo(duelNeuf(hasard, { reglement, ...(d.dureeS ? { dureeS: d.dureeS } : {}), niveau: d.niveauFixe ? j.niveau : niveauDuel3d(j.niveau, S.collection.experienceLutte, S.collection.duels3d ?? 0, REGLES.combat3d.duel.niveaux.length - 1), style, atouts: moi.atouts, adversaire: { atouts: j.atouts, style: j.style } }), hasard);
      ecran!.quitter(() => { pilote.mettre({ phase: 'fini' }); rentrer(); }, 'Quitter le duel ? Il ne compte pas.');
      void ecran!.commencer(pilote, premier); premier = false;
    };
    ecran.surBouton(lutter); ecran.surSecond(rentrer);
    accueil();
    await ecran.scene.prets(); if (ferme) return;
    if (page.dataset.etape === 'charge') ecran.etape('accueil');
    for (const a of PRISES_DU_DUEL()) { if (ferme) return; await m.prechargerPrise(a); }
  });
}
