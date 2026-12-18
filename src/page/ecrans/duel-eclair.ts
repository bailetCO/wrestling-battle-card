// Le duel éclair à deux, en ligne (Cercle de Poussière ; Corentin, QCM du 16/12/2026) : l'écran du jeu. Adresse : `ouvrirDuelEclair()`
// (la tuile de la porte Online du Hall l'appelle). Entre amis, sans gain : une salle à code de 5 lettres, chacun joue « Mon lutteur »,
// la largeur des zones suit sa division. Le dialogue : src/moteur/duel-ligne.ts ; le fil : ../tapis-fil.ts (sujet « duel ») ;
// l'écran : ../duel/ecran-duel.ts (le même que la maquette contre Malik).
import { REGLES } from '../../moteur/config';
import { creerHasard } from '../../moteur/hasard';
import { statsMonLutteur } from '../../moteur';
import { atoutsDeCarte, niveauDeDivision, STYLES_DUEL, type StyleDuel } from '../../moteur/duel-eclair';
import {
  HoteDuel, InviteDuel, encoderMessageDuel, lireMessageHoteDuel, lireMessageInviteDuel, type GesteDuel, type ProfilDuel,
} from '../../moteur/duel-ligne';
import type { Cote } from '../../moteur/combat3d-regles';
import type { DuelLance } from '../../monde/scene-duel';
import { versionApercu } from '../canal';
import type { Role } from '../enligne';
import { codeTapisValide, filLocal, filRelais, filRobot, nouveauCodeTapis, type FilTapis } from '../tapis-fil';
import { conseilApresDefaite, monterDuel, PRISES_DU_DUEL, type EcranDuel, type FinDuel, type PiloteDuel } from '../duel/ecran-duel';
import { piloteLigne } from '../duel/pilote-ligne';
import { acces, relaisPerso } from './amis';
import { S, app, moiNom, nouvelleGraine } from './commun';
import { majAffichageMonde } from './monde';
import { ouvrirPause } from '../pause';

const D = REGLES.combat3d.duel;
const maintenant = () => performance.now() / 1000;
const SUJET = 'duel';

export interface Module3D { lancerDuel: (c: HTMLElement, o?: { joueur?: string; adversaire?: string; decor?: 'plage' | 'club' }) => DuelLance; prechargerPrise: (a: string) => Promise<boolean> }
// Le module 3D du monde (monde.js), comme pour le tapis : le fichier source en développement et dans l'aperçu.
export function charger(): Promise<Module3D> {
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene') as Promise<Module3D>;
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<Module3D>;
}

/** Ce que j'apporte au duel : « Mon lutteur » (ses chiffres du monde), mon style, le niveau de ma division. */
export function monProfil(style: StyleDuel): ProfilDuel {
  const s = statsMonLutteur(S.collection.monLutteur), division = REGLES.classement.divisions[S.collection.classement?.division ?? 0]?.id ?? 'bronze';
  return { atouts: atoutsDeCarte({ enduranceMax: s.endurance, force: s.force, recuperation: s.recuperation }), style, niveau: niveauDeDivision(division) };
}

let enCours: { arreter: () => void } | null = null, salleCourante: Salle | null = null;
// Où l'on revient en quittant le duel : l'écran d'où on l'a ouvert (le Nexus, dans le monde), sinon le Hall.
let retourDuel = '#hall';
let style: StyleDuel = 'technicien';

/** Ouvre l'écran du duel éclair en ligne : créer une salle, ou entrer le code d'un ami. */
export function ouvrirDuelEclair() {
  enCours?.arreter();
  S.tapisLigne = true; // le monde ouvert s'efface, comme pour un combat (ecrans/monde.ts)
  majAffichageMonde();
  retourDuel = location.hash && location.hash !== '#' ? location.hash : '#hall';
  if (location.hash) history.replaceState(null, '', location.pathname);
  app.innerHTML = '<main class="cp" data-etape="charge"></main>';
  const page = app.querySelector<HTMLElement>('main.cp')!;
  let ecran: EcranDuel | null = null, salle: Salle | null = null, ferme = false;
  const sortir = () => {
    if (ferme) return; ferme = true;
    salle?.fermer(); ecran?.arreter(); enCours = null; S.tapisLigne = false; window.removeEventListener('hashchange', sortir);
    if (!location.hash) location.hash = retourDuel;
  };
  enCours = { arreter: sortir };
  window.addEventListener('hashchange', sortir);

  void charger().then(async (m) => {
    if (ferme) return;
    ecran = monterDuel(page, { adversaire: 'Ton ami', scene: (c) => m.lancerDuel(c), fin: (f) => salle?.fin(f),
      // Le ✕ pendant le duel : la Pause commune (le duel en ligne continue derrière : « Reprendre » referme).
      pause: (p) => ouvrirPause({ mode: 'Duel éclair', phrase: p.phrase, sortie: { nom: 'Quitter le duel', faire: p.quitter } }) });
    const montrerStyles = ecran.groupe('styles', STYLES_DUEL.map((s) => ({ nom: D.styles[s].nom, valeur: s })), () => style, (s) => { style = s; ecran!.el('phrase').textContent = D.styles[s].phrase; });
    ecran.el('niveaux').hidden = true; ecran.el('nom-niveau').hidden = true;
    const accueil = (message = '') => {
      salle?.fermer(); salle = null;
      ecran!.carte({ sur: 'Duel éclair · entre amis', titre: 'Cercle de Poussière', texte: message || `Toi contre un ami, chacun sur son téléphone : ${REGLES.combat3d.styles[D.style].victoirePoints} points ou ${D.dureeS} secondes. Sans gain : pour le plaisir.`, bouton: 'Créer une salle', second: 'Rejoindre' });
      ecran!.el('phrase').textContent = D.styles[style].phrase; montrerStyles();
      ecran!.el('extra').hidden = true;
      ecran!.quitter(sortir, null); // le ✕ : retour là d'où l'on vient (le Nexus, ou le Hall)
      ecran!.surBouton(() => ouvrir(nouveauCodeTapis(), 'hote'));
      ecran!.surSecond(saisir);
      ecran!.etape('accueil');
    };
    const saisir = () => {
      ecran!.carte({ sur: 'Duel éclair · entre amis', titre: 'Rejoindre', texte: 'Tape le code de 5 lettres que ton ami voit sur son écran.', bouton: 'Entrer', second: 'Annuler' });
      const extra = ecran!.el('extra'); extra.hidden = false;
      extra.innerHTML = '<input class="cp-saisie" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Code de la salle" inputmode="text">';
      const champ = extra.querySelector('input')!;
      const entrer = () => { const c = champ.value.trim().toLowerCase(); if (codeTapisValide(c)) ouvrir(c, 'invite'); else ecran!.el('texte').textContent = 'Le code a 5 lettres (sans I, O ni L).'; };
      champ.addEventListener('keydown', (x) => { if (x.key === 'Enter') entrer(); });
      ecran!.surBouton(entrer); ecran!.surSecond(() => accueil());
      setTimeout(() => champ.focus(), 50);
    };
    const ouvrir = (code: string, role: Role) => {
      const a = acces();
      if (a === 'ailleurs') return accueil('Le duel en ligne ne marche que dans la version du jeu sur internet.');
      const perso = relaisPerso();
      const fil: FilTapis = (versionApercu ? filRobot() : null) ?? (a === 'local' ? filLocal(code, role, SUJET) : filRelais(code, role, perso ? [perso] : undefined, SUJET));
      salle = salleCourante = new Salle(ecran!, code, role, fil, monProfil(style), accueil);
    };
    accueil();
    await ecran.scene.prets(); if (ferme) return;
    if (page.dataset.etape === 'charge') ecran.etape('accueil');
    for (const a of PRISES_DU_DUEL()) { if (ferme) return; await m.prechargerPrise(a); }
  });
}

/** Une salle ouverte : le dialogue avec l'autre téléphone, le pilote de l'écran, la carte d'attente et de fin. */
class Salle {
  private hote: HoteDuel | null;
  private invite: InviteDuel | null;
  private gestes: GesteDuel[] = [];
  private partie = 0;
  private fini = false;
  private image = 0;
  private finVue: FinDuel | null = null;
  readonly moi: Cote;

  constructor(private readonly ecran: EcranDuel, private readonly codeSalle: string, role: Role, private readonly fil: FilTapis, profil: ProfilDuel, private readonly retour: (m?: string) => void) {
    this.moi = role === 'hote' ? 0 : 1;
    this.hote = role === 'hote' ? new HoteDuel(profil, creerHasard(nouvelleGraine()), moiNom()) : null;
    this.invite = role === 'invite' ? new InviteDuel(profil, moiNom()) : null;
    fil.surMessage((texte) => {
      const t = maintenant();
      if (this.hote) { const m = lireMessageInviteDuel(texte); if (m) this.hote.recevoir(m, t); }
      if (this.invite) { const m = lireMessageHoteDuel(texte); if (m) this.invite.recevoir(m, t); }
    });
    ecran.carte({ sur: role === 'hote' ? 'Ta salle' : 'Salle', titre: role === 'hote' ? 'En attente' : 'Recherche…', texte: '', bouton: null, second: 'Annuler', regles: true });
    const extra = ecran.el('extra'); extra.hidden = false;
    extra.innerHTML = `<p class="cp-code">${codeSalle.toUpperCase()}</p>`;
    ecran.surSecond(() => retour());
    ecran.etape('accueil');
    const tic = () => { if (this.fini) return; this.reseau(); this.image = requestAnimationFrame(tic); };
    this.image = requestAnimationFrame(tic);
  }

  private get phase() { return this.hote ? this.hote.phase : this.invite!.phase; }
  private get nomAdverse() { return (this.hote ? this.hote.nomInvite : this.invite!.noms[0]) || 'Ton ami'; }
  private get partieEnCours() { return this.hote ? this.hote.partie : this.invite!.partie; }

  /** Pour les essais : le duel vu de ce téléphone, le code, la phase. */
  essai() { const t = maintenant(); return { vu: this.hote ? this.hote.vu() : this.invite!.vu(t), phase: this.phase, code: this.codeSalle, partie: this.partieEnCours }; }
  /** À chaque image : le dialogue avance, l'écran suit (attente, départ, fin). */
  private reseau() {
    const t = maintenant();
    if (this.hote) { this.hote.avancer(t, this.gestes.splice(0)); const m = this.hote.message(t); if (m) this.fil.envoyer(encoderMessageDuel(m)); }
    else { const m = this.invite!.message(t); if (m) this.fil.envoyer(encoderMessageDuel(m)); }
    const phase = this.phase;
    if (phase === 'attente') {
      const texte = this.hote ? `Donne ce code à ton ami : il appuie sur « Rejoindre » et le tape.` : this.fil.connecte() ? 'Recherche de la salle de ton ami…' : 'Connexion…';
      if (this.ecran.el('texte').textContent !== texte) this.ecran.el('texte').textContent = texte;
      return;
    }
    // Une nouvelle partie (la première, ou une revanche) : le duel commence sur cet écran.
    if ((phase === 'depart' || phase === 'duel') && this.partieEnCours !== this.partie) {
      this.partie = this.partieEnCours; this.finVue = null;
      this.ecran.nommer(this.nomAdverse);
      this.ecran.quitter(() => this.quitter());
      void this.ecran.commencer(this.pilote(), this.partie === 1);
    }
    // L'autre ne répond plus, ou a quitté : le duel s'arrête là (l'écran de fin le dit).
    const perdu = this.invite ? this.invite.hotePerdu(t) : false, abandon = this.hote ? this.hote.abandon : this.invite!.abandon;
    if ((perdu || abandon !== null) && !this.finVue && this.ecran.page.dataset.etape !== 'fin') this.finSansDuel(perdu);
    if (this.ecran.page.dataset.etape === 'fin' && this.finVue) this.majRevanche();
  }

  private pilote(): PiloteDuel { return piloteLigne(this.hote, this.invite, this.gestes); }

  /** La fin d'un duel joué (appelée par l'écran, après la scène de victoire ou de défaite). */
  fin(f: FinDuel) {
    this.finVue = f;
    const [a, b] = f.e.score.points;
    this.ecran.quitter(null);
    this.ecran.carte({ sur: `Toi ${a} – ${b} ${this.nomAdverse}`, titre: f.gagne ? 'Victoire' : 'Défaite', texte: f.gagne ? `Tu as battu ${this.nomAdverse}.` : conseilApresDefaite(f), bouton: 'Revanche', second: 'Quitter', regles: false });
    this.ecran.el('extra').hidden = true;
    this.ecran.surBouton(() => { if (this.hote) this.hote.revanche(); else this.invite!.revanche(); this.majRevanche(); });
    this.ecran.surSecond(() => this.quitter());
  }

  private majRevanche() {
    const r = this.hote ? this.hote.revanchesVoulues() : this.invite!.revanches;
    const moi = r[this.moi], lui = r[this.moi === 0 ? 1 : 0];
    const texte = moi ? `En attente de ${this.nomAdverse}…` : lui ? `${this.nomAdverse} veut sa revanche !` : null;
    if (texte && this.ecran.el('texte').textContent !== texte) this.ecran.el('texte').textContent = texte;
  }

  /** L'autre a quitté, ou ne répond plus : pas de scène de fin, juste la carte. */
  private finSansDuel(perdu: boolean) {
    this.finVue = { gagne: true, passif: false, raison: null, passivites: 0, e: (this.hote ? this.hote.vu() : this.invite!.vu(maintenant()))! };
    const jeQuitte = (this.hote ? this.hote.abandon : this.invite!.abandon) === this.moi;
    this.ecran.quitter(null); this.ecran.etape('fin'); this.ecran.dire('');
    this.ecran.carte({ sur: 'Duel éclair · entre amis', titre: perdu ? 'Connexion perdue' : jeQuitte ? 'Duel quitté' : 'Victoire', texte: perdu ? `${this.nomAdverse} ne répond plus : le duel s'arrête là.` : jeQuitte ? 'Tu as quitté le duel.' : `${this.nomAdverse} a quitté le duel.`, bouton: 'Nouvelle salle', second: 'Quitter', regles: false });
    this.ecran.surBouton(() => this.retour()); this.ecran.surSecond(() => { this.fermer(); location.hash = retourDuel; });
  }

  private quitter() {
    const t = maintenant();
    if (this.phase !== 'fin') {
      if (this.hote) { this.hote.quitter(); const m = this.hote.message(t, true); if (m) for (let i = 0; i < 3; i++) this.fil.envoyer(encoderMessageDuel(m)); }
      else { this.invite!.quitter(); const m = encoderMessageDuel(this.invite!.message(t, true)!); for (let i = 0; i < 3; i++) this.fil.envoyer(m); }
    }
    this.fermer(); location.hash = retourDuel;
  }

  fermer() { if (this.fini) return; this.fini = true; cancelAnimationFrame(this.image); setTimeout(() => this.fil.fermer(), 500); }
}

// Essais automatiques de l'aperçu : ouvrir le duel sans passer par le Hall.
if (versionApercu) Object.assign(window, { __duelEclair: () => ouvrirDuelEclair(), __duelSalle: () => salleCourante?.essai() ?? null });
