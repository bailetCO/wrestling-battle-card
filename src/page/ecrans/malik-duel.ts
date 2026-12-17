// Malik au club, en duel éclair (Corentin, 17/12/2026, QCM : le duel remplace son combat de cartes, ouvert à tous). « Lutter » près
// de lui : un souffle de sable, puis le duel au dojo de la Maison du club (src/monde/club-duel.ts), avec « Mon lutteur ». Ses 5 paliers
// du jour deviennent les niveaux du duel (REGLES.combat3d.duel.malik) et sa carte gagne en rareté comme avant. Les gains ne changent
// pas : 25 pièces par victoire, 5 victoires payées par jour (src/moteur/malik.ts), la Montre, l'expérience de Mon lutteur, les quêtes.
// L'écran : ../duel/ecran-duel.ts (le même que la maquette et le duel en ligne).
import { REGLES } from '../../moteur/config';
import { creerHasard } from '../../moteur/hasard';
import { atoutsDeCarte, duelNeuf, NIVEAUX_DUEL, STYLES_DUEL, type EtatDuel, type Reglement, type StyleDuel } from '../../moteur/duel-eclair';
import { defMalik, finMalik, niveauDuelMalik, palierMalik, restantsMalik } from '../../moteur/malik';
import { debloquerTenues } from '../../moteur/tenues';
import { sauver } from '../collection';
import { conseilApresDefaite, monterDuel, PRISES_DU_DUEL, type EcranDuel, type FinDuel } from '../duel/ecran-duel';
import { piloteSolo } from '../duel/pilote-solo';
import { defCombattantMonde, finCombatEquipeMonde, lutteurParDefaut } from '../equipe-monde';
import { coachDe } from '../mon-equipe';
import { reperesLutteur, texteGain } from '../mon-lutteur';
import { objetRareCombat } from '../objets-rares';
import { noterResultat } from '../stats-joueur';
import { S, app, nouvelleGraine } from './commun';
import { charger, monProfil } from './duel-eclair';
import { histoire, quete } from './progression';
import { ecranMonde, majAffichageMonde } from './monde';
import { jourDe } from '../club';

const D = REGLES.combat3d.duel, M = REGLES.malik;
let style: StyleDuel = 'technicien', reglement: Reglement = 'olympique', enCours: { arreter: () => void } | null = null;

/** La carte de Malik pour le prochain duel du jour (ses atouts, son style), et le niveau du duel. null : il est rincé pour aujourd'hui. */
export function duelMalikDuJour(): { niveau: number; atouts: ReturnType<typeof atoutsDeCarte>; style: StyleDuel; victoire: number } | null {
  const jour = jourDe(), p = palierMalik(S.collection.malik, jour);
  if (!p) return null;
  return { niveau: niveauDuelMalik(S.collection.malik, jour), atouts: atoutsDeCarte(defMalik(p.grade)), style: REGLES.cerveau.stylesMonde.personnages.malik as StyleDuel, victoire: M.parJour - restantsMalik(S.collection.malik, jour) + 1 };
}

/** Une durée lisible : « 1 min 30 », « 45 secondes ». */
const minutes = (d: number) => (d < 60 ? `${d} secondes` : `${Math.floor(d / 60)} min${d % 60 ? ` ${String(d % 60).padStart(2, '0')}` : ''}`);
/** Qui lutte au club : Mon lutteur, sinon le premier lutteur de l'équipe du monde, sinon le coach (comme les combats du monde). */
const quiLutte = (): string | null => lutteurParDefaut(S.collection) ?? coachDe(S.collection);
/** Ce que le joueur apporte au duel : les chiffres de sa carte telle qu'elle lutte dans le monde, et son style. */
function monProfilClub(style: StyleDuel) {
  const id = quiLutte(), def = id ? defCombattantMonde(S.collection, id) : undefined;
  return def ? { atouts: atoutsDeCarte(def), style } : monProfil(style);
}
/** Ce qu'un duel contre Malik change dans la partie : comme son ancien combat de cartes. Rend le message de fin. */
export function finDuelMalik(gagne: boolean, e: EtatDuel): string {
  const c = S.collection, jour = jourDe(), avant = reperesLutteur(c), moi = e.score.points[0], lui = e.score.points[1];
  const tombe = e.echanges.some((x) => x.issue === 'plaque' && x.qui === 0);
  const moiId = quiLutte(), moiDef = moiId ? defCombattantMonde(c, moiId) ?? null : null;
  c.combatsOrdi++;
  noterResultat(c, { gagne, carte: moiId, tombe, jour });
  c.tenues = debloquerTenues(c.tenues, { gagne, tutoriel: false, lieu: S.lieuMonde }).etat;
  if (gagne) { if (moiId) c.derniereVictoire = { lutteur: moiId, adversaire: 'Malik', moi, lui, tombe }; }
  const r = finMalik(c.malik, jour, gagne);
  c.malik = r.etat; c.dollars += r.pieces;
  const reste = restantsMalik(r.etat, jour);
  let texte = gagne
    ? `Victoire contre Malik : +${r.pieces} pièces ! ${reste ? `Encore ${reste} affrontement${reste > 1 ? 's' : ''} aujourd'hui, et il sera plus fort.` : 'C\'était le dernier d\'aujourd\'hui : reviens demain.'}`
    : 'Malik a gagné cette fois. Une défaite ne compte pas : retente ta chance !';
  if (gagne) texte += objetRareCombat(c, jour, Math.random);
  // Mon lutteur a lutté lui-même : il gagne de l'expérience, gagné ou perdu (comme les autres combats du monde).
  if (moiId) { const g = texteGain(finCombatEquipeMonde(c, avant, gagne, moiId).monLutteur); if (g) texte += ` ${g}`; }
  // Les quêtes et le mode histoire : un combat d'entraînement gagné ou perdu, comme avant (la carte de Mon lutteur, comme dans le monde).
  if (moiDef) quete({ type: 'combat', mode: 'rapide', gagne, niveau: null, auto: false, tombe, ecart: moi - lui, points: moi, nation: moiDef.nation, niveauCarte: moiDef.niveau ?? moiDef.rarete, feintes: 0, contres: e.echanges.filter((x) => x.issue === 'contre' && x.qui === 1).length, champion: false, combos: 0 /* les combos des quêtes sont ceux du combat de cartes : une combinaison du duel n'en est pas un */, ruptures: 0, souffle: false, enchainement: false, infini: false, rival: false, tours: e.echanges.length, epuisement: 0, lutteur: moiId!, periodesPerdues: 0 });
  histoire({ type: 'combat', gagne, combos: 0, enchainement: false, infini: false, auto: false });
  sauver(c);
  return texte;
}

/** « Lutter » près de Malik : le duel éclair au dojo. Sans effet quand il est rincé pour aujourd'hui. */
export function ouvrirDuelMalik() {
  if (!duelMalikDuJour()) return;
  enCours?.arreter();
  S.tapisLigne = true; // le monde s'efface derrière le duel, comme pour un combat
  majAffichageMonde();
  app.innerHTML = '<main class="cp" data-etape="charge"></main>';
  const page = app.querySelector<HTMLElement>('main.cp')!;
  let ecran: EcranDuel | null = null, ferme = false, premier = true;
  // Retour au club : le monde revient tel qu'on l'a laissé.
  const sortir = () => {
    if (ferme) return; ferme = true;
    ecran?.arreter(); enCours = null; S.tapisLigne = false; window.removeEventListener('hashchange', sortir);
    if (app.querySelector('main.cp')) app.innerHTML = '';
    majAffichageMonde();
  };
  // « Retour au club » : on ferme le duel, et le monde revient (déjà là derrière ; sinon, on l'ouvre).
  const auClub = () => { sortir(); if (location.hash === '#monde') ecranMonde(); else location.hash = '#monde'; };
  enCours = { arreter: sortir };
  window.addEventListener('hashchange', sortir);
  void charger().then(async (m) => {
    if (ferme) return;
    const hasard = creerHasard(nouvelleGraine());
    ecran = monterDuel(page, {
      adversaire: 'Malik', scene: (c) => m.lancerDuel(c, { decor: 'club' }), hasard,
      fin: (f: FinDuel) => {
        // Une erreur dans les gains ne doit pas laisser le joueur sans carte de fin (elle est signalée dans la console).
        let texte = '';
        try { texte = finDuelMalik(f.gagne, f.e); } catch (erreur) { console.error(erreur); }
        const encore = duelMalikDuJour();
        ecran!.carte({ sur: `Toi ${f.e.score.points[0]} – ${f.e.score.points[1]} Malik`, titre: f.gagne ? 'Victoire' : 'Défaite', texte: f.gagne ? texte : `${texte} ${conseilApresDefaite(f)}`, bouton: encore ? 'Revanche' : null, second: 'Retour au club', regles: false });
        ecran!.surSecond(auClub);
        ecran!.quitter(null);
      },
    });
    const montrerStyles = ecran.groupe('styles', STYLES_DUEL.map((s) => ({ nom: D.styles[s].nom, valeur: s })), () => style, (s) => { style = s; ecran!.el('phrase').textContent = D.styles[s].phrase; });
    // Le règlement (Corentin, 17/12/2026) : la lutte olympique par défaut au club, la lutte de plage en option.
    ecran.el('nom-niveau').textContent = 'Le règlement';
    const montrerReglements = ecran.groupe('niveaux', (['olympique', 'plage'] as Reglement[]).map((r) => ({ nom: r === 'olympique' ? 'Olympique' : 'Plage', valeur: r })), () => reglement, (r) => { reglement = r; accueil(); });
    const accueil = () => {
      const j = duelMalikDuJour(); if (!j) return auClub();
      const R = D.reglements[reglement], regle = R.points ? `${R.nom} : ${REGLES.combat3d.styles[R.style].ecart} points d'écart ou ${minutes(R.dureeS)}` : `${R.nom} : ${REGLES.combat3d.styles[R.style].victoirePoints} points ou ${R.dureeS} secondes`;
      ecran!.carte({ sur: 'Maison du club · le dojo', titre: 'Malik', texte: `${regle}. Victoire ${j.victoire} sur ${M.parJour} aujourd'hui : +${M.pieces} pièces. Malik est ${NIVEAUX_DUEL[j.niveau].nom.toLowerCase()}.`, bouton: 'Lutter', second: 'Retour au club' });
      montrerReglements();
      ecran!.el('phrase').textContent = D.styles[style].phrase; montrerStyles();
      ecran!.quitter(auClub, null);
    };
    const lutter = () => {
      const j = duelMalikDuJour(); if (!j) return sortir();
      const moi = monProfilClub(style);
      const pilote = piloteSolo(duelNeuf(hasard, { reglement, niveau: j.niveau, style, atouts: moi.atouts, adversaire: { atouts: j.atouts, style: j.style } }), hasard);
      ecran!.quitter(() => { pilote.mettre({ phase: 'fini' }); auClub(); }, 'Quitter le duel ? Il ne compte pas.');
      void ecran!.commencer(pilote, premier); premier = false;
    };
    ecran.surBouton(lutter); ecran.surSecond(auClub);
    accueil();
    await ecran.scene.prets(); if (ferme) return;
    if (page.dataset.etape === 'charge') ecran.etape('accueil');
    for (const a of PRISES_DU_DUEL()) { if (ferme) return; await m.prechargerPrise(a); }
  });
}

// Essais automatiques de l'aperçu : ouvrir le duel contre Malik sans marcher jusqu'au club, lire les pièces et ses victoires du jour.
import { versionApercu } from '../canal';
if (versionApercu) Object.assign(window, { __duelMalik: () => ouvrirDuelMalik(), __malikEtat: () => ({ pieces: S.collection.dollars, malik: S.collection.malik, monde: !S.tapisLigne }) });
