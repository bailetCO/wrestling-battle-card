// Le déroulé d'une partie contre l'ordinateur, sans affichage.
// La page appelle ces fonctions ; toutes les règles restent dans src/moteur.

import {
  apercuInitiative, choixCerveau, choixOrdinateur, creerCombat, creerHasard, jouerSequence, jouerTour, occasionDos, ordiPrendLeDos, prendreLeDos, reactionCerveau, reactionOrdinateur, reactionSequence,
  sequenceOrdinateur, trouverLutteur,
  type Choix, type DefLutteur, type EtatCombat, type Face, type Hasard, type IdAction, type Niveau, type NiveauCerveau, type OptionsTour, type ResultatSequence, type Sequence, type StyleLutte,
} from '../moteur';

export const HUMAIN = 0;
export const ORDI = 1;

// Le hasard du moteur, avec un compteur de tirages : on peut revenir en arrière
// et rejouer exactement les mêmes tirages (utile pour le pile ou face).
export class HasardRejouable {
  private tirages = 0;
  private source: Hasard;
  constructor(readonly graine: number) {
    this.source = creerHasard(graine);
  }
  readonly fn: Hasard = () => {
    this.tirages++;
    return this.source();
  };
  marque(): number {
    return this.tirages;
  }
  revenirA(n: number) {
    this.source = creerHasard(this.graine);
    for (let i = 0; i < n; i++) this.source();
    this.tirages = n;
  }
}

class BesoinFace extends Error {}

export interface TourJoue {
  avant: EtatCombat;
  choixHumain: Choix;
  choixOrdi: Choix;
  ordiAChange: boolean;
  lignes: string[];
  sequence?: number; // mode Enchaînement : numéro de la séquence (les 3 duels d'une séquence ont le même)
  rupture?: ResultatSequence['rupture']; // mode Enchaînement : la chaîne a été brisée à ce duel (sinon null)
}

// Une séquence jouée (mode Enchaînement) : ses duels, et l'éventuelle rupture de chaîne.
export interface SequenceJouee { tours: TourJoue[]; rupture: ResultatSequence['rupture']; ordiAChange: boolean }

// De quoi rejouer un combat contre l'ordinateur coup par coup (signalement de bug) : les lutteurs,
// le numéro de hasard, et pour chaque tour (ou séquence) les choix et le nombre de tirages du hasard
// déjà faits à ce moment-là. Tout le hasard passe par une seule fonction : c'est suffisant.
export interface RapportCombat {
  v: 1;
  idHumain: string; idOrdi: string; graine: number; niveau: Niveau;
  defHumain: DefLutteur; defOrdi: DefLutteur;
  // `monde` : combat du monde ouvert (règle « Prendre le dos »). `dos` : après ce tour, ce joueur (0 : le joueur,
  // 1 : l'ordinateur) a pris le dos, `ms` millisecondes après l'apparition du bouton.
  // `style` : le style de lutte de l'adversaire du monde (pour information : le rejeu reprend les choix notés).
  // `expert` : l'adversaire du monde lutte au niveau expert (Toto, le dernier gardien) ; `niveau` reste alors « fort ».
  options: { rapide: boolean; enchainement: boolean; infini: boolean; epuisement?: number; debutant?: boolean; monde?: boolean; style?: StyleLutte; expert?: boolean };
  tours: { m: number; h: Choix; o: Choix; f?: Face; dos?: { j: 0 | 1; ms: number } }[];
  sequences: { m: number; h: Sequence; o: Sequence; f: Face[] }[];
}

export class Partie {
  etat: EtatCombat;
  readonly hasard: HasardRejouable;
  toursJoues = 0;
  /** L'aide « Conseils du coach » choisie à l'Entraînement (19/12/2026) : l'action conseillée est surlignée. */
  conseils = false;
  readonly debut = Date.now(); // pour la durée du combat (statistiques)
  // Premier combat de Carrière d'un débutant (0.69.7, choix de Corentin) : l'ordinateur rate tout, la
  // première victoire est garantie (moteur : option `rateTout`).
  private debutant = false;
  rendreDebutant() { this.debutant = true; this.depart.options.debutant = true; }
  get estDebutant() { return this.debutant; }
  private get opts(): OptionsTour { return this.debutant ? { rateTout: ORDI } : {}; }
  private readonly depart: Omit<RapportCombat, 'tours' | 'sequences'>;
  private readonly rejeu: Pick<RapportCombat, 'tours' | 'sequences'> = { tours: [], sequences: [] };

  // `script` : choix imposés à l'ordinateur pour les premiers tours (tutoriel).
  constructor(
    readonly idHumain: string, readonly idOrdi: string, graine: number,
    readonly niveau: Niveau = 'normal', defHumain?: DefLutteur, readonly script: Choix[] = [], rapide = false,
    defOrdi?: DefLutteur, enchainement = false, infini = false, epuisement?: number,
    monde = false, // combat lancé depuis le monde ouvert (règle « Prendre le dos ») ; éteint partout ailleurs
    // Monde ouvert : le style de lutte de l'adversaire (src/moteur/styles.ts). Sans style : un cerveau équilibré.
    readonly style: StyleLutte | null = null,
    // Monde ouvert : l'adversaire lutte au niveau expert, le cerveau à pleine puissance (REGLES.cerveau.niveauExpert).
    readonly expert = false,
  ) {
    this.etat = creerCombat(defHumain ?? trouverLutteur(idHumain), defOrdi ?? idOrdi, { rapide, enchainement, infini, epuisement, monde });
    this.hasard = new HasardRejouable(graine);
    this.depart = {
      v: 1, idHumain, idOrdi, graine, niveau, defHumain: this.etat.joueurs[HUMAIN].def, defOrdi: this.etat.joueurs[ORDI].def,
      options: { rapide, enchainement, infini, ...(epuisement !== undefined ? { epuisement } : {}), ...(monde ? { monde: true } : {}), ...(monde && style ? { style } : {}), ...(monde && expert ? { expert: true } : {}) },
    };
  }

  // Le combat tel qu'il a été joué jusqu'ici, pour le rejouer à l'identique.
  rapport(): RapportCombat {
    return structuredClone({ ...this.depart, ...this.rejeu });
  }

  // Rejoue un combat à partir de son rapport et rend l'état final.
  static rejouer(r: RapportCombat): EtatCombat {
    const o = r.options;
    const p = new Partie(r.idHumain, r.idOrdi, r.graine, r.niveau, r.defHumain, [], o.rapide, r.defOrdi, o.enchainement, o.infini, o.epuisement, !!o.monde, o.style ?? null, !!o.expert);
    if (o.debutant) p.rendreDebutant();
    for (const t of r.tours) {
      p.hasard.revenirA(t.m);
      if (p.resoudre(t.h, t.o, false, t.f) === 'pileOuFace') throw new Error('Rapport incomplet : annonce de pile ou face manquante.');
      if (t.dos) p.etat = prendreLeDos(p.etat, t.dos.j, t.dos.ms);
    }
    for (const s of r.sequences) {
      p.hasard.revenirA(s.m);
      if (p.resoudreSequence(s.h, s.o, false, s.f) === 'pileOuFace') throw new Error('Rapport incomplet : annonce de pile ou face manquante.');
    }
    return p.etat;
  }

  // ---------- Prendre le dos (monde ouvert seulement) ----------
  // Qui peut prendre le dos maintenant : HUMAIN, ORDI ou null (toujours null hors du monde ouvert).
  occasionDos(): 0 | 1 | null { return occasionDos(this.etat); }
  // `qui` prend le dos, `ms` millisecondes après l'apparition du bouton. Rend les lignes du récit, ou null (trop tard, pas d'occasion).
  private dos(qui: 0 | 1, ms: number): string[] | null {
    const avant = this.etat;
    this.etat = prendreLeDos(avant, qui, ms);
    const lignes = this.etat.journal.slice(avant.journal.length);
    if (!lignes.length) return null;
    const t = this.rejeu.tours[this.rejeu.tours.length - 1];
    if (t) t.dos = { j: qui, ms };
    return lignes;
  }
  prendreLeDos(ms: number): string[] | null { return this.dos(HUMAIN, ms); }
  // L'ordinateur décide tout de suite, selon son niveau (REGLES.priseDeDos.chanceOrdi ; facile : jamais, rien n'est tiré).
  dosOrdi(): string[] | null { return ordiPrendLeDos(this.etat, ORDI, this.hasard.fn, this.niveauCerveau) ? this.dos(ORDI, 0) : null; }

  // Le tour en cours suit-il le script ?
  get scripte(): boolean {
    return this.toursJoues < this.script.length;
  }

  // Monde ouvert (10/12/2026) : l'adversaire est dirigé par le cerveau (src/moteur/cerveau.ts), à son niveau et avec
  // son style. Partout ailleurs (et en format Enchaînement) : l'ancien ordinateur, inchangé.
  private get cerveau(): boolean { return !!this.etat.monde && !this.etat.enchainement; }
  // Le niveau du cerveau : celui du combat, ou l'expert pour les quelques adversaires du monde qui y ont droit.
  // Hors du monde, il n'y a pas d'expert : le niveau du combat, toujours.
  get niveauCerveau(): NiveauCerveau { return this.expert && !!this.etat.monde ? 'expert' : this.niveau; }

  // L'ordinateur choisit en secret.
  choixOrdi(): Choix {
    if (this.scripte) return this.script[this.toursJoues];
    if (this.cerveau) return choixCerveau(this.etat, ORDI, this.hasard.fn, this.niveauCerveau, this.style);
    return choixOrdinateur(this.etat, ORDI, this.hasard.fn, this.niveau);
  }

  // Si le joueur a l'initiative : 2 actions possibles de l'ordinateur, dont la vraie.
  apercuPourHumain(actionOrdi: IdAction | 'lutte' | 'souffle'): (IdAction | 'lutte' | 'souffle')[] | null {
    return apercuInitiative(this.etat, HUMAIN, actionOrdi, this.hasard.fn);
  }

  // Si l'ordinateur a l'initiative, il regarde 2 actions du joueur et peut changer.
  reactionOrdi(choixHumain: Choix, choixOrdi: Choix): Choix {
    if (this.scripte || !this.etat.joueurs[ORDI].initiative) return choixOrdi;
    const vues = apercuInitiative(this.etat, ORDI, choixHumain.action as IdAction | 'lutte' | 'souffle', this.hasard.fn);
    // Le cerveau ne reçoit que ce que la Vision de jeu montre : 2 actions, dont la vraie, sans savoir laquelle.
    // (Une Fuite stratégique du joueur ne se montre pas : il garde son action.)
    if (this.cerveau) return vues && choixHumain.action !== 'fuite' ? reactionCerveau(this.etat, ORDI, choixOrdi, vues, this.hasard.fn, this.niveauCerveau, this.style) : choixOrdi;
    return reactionOrdinateur(this.etat, ORDI, choixOrdi, choixHumain, this.hasard.fn, this.niveau);
  }

  // ---------- Mode Enchaînement ----------
  sequencesJouees = 0;

  // Séquences imposées à l'ordinateur pour les premières séquences (tutoriel du format Enchaînement).
  scriptSequences: Sequence[] = [];
  get sequenceScriptee(): boolean {
    return this.sequencesJouees < this.scriptSequences.length;
  }

  // L'ordinateur compose sa séquence en secret.
  sequenceOrdi(): Sequence {
    if (this.sequenceScriptee) return this.scriptSequences[this.sequencesJouees];
    return sequenceOrdinateur(this.etat, ORDI, this.hasard.fn, this.niveau);
  }

  // Avec l'initiative, l'ordinateur voit la dernière action du joueur et peut changer la sienne.
  reactionSequenceOrdi(seqHumain: Sequence, seqOrdi: Sequence): Sequence {
    if (this.sequenceScriptee) return seqOrdi;
    return reactionSequence(this.etat, ORDI, seqOrdi, seqHumain, this.hasard.fn, this.niveau);
  }

  // Joue la séquence. Chaque tentative de tombé de l'ordinateur demande une annonce au joueur :
  // tant qu'il en manque, on renvoie 'pileOuFace' et la séquence sera rejouée à l'identique.
  resoudreSequence(seqHumain: Sequence, seqOrdi: Sequence, ordiAChange: boolean, faces: Face[] = []): SequenceJouee | 'pileOuFace' {
    const marque = this.hasard.marque();
    let n = 0;
    try {
      const r = jouerSequence(this.etat, seqHumain, seqOrdi, this.hasard.fn, {
        ...this.opts,
        choisirFace: (j) => {
          if (j !== HUMAIN) return undefined as unknown as Face;
          if (n >= faces.length) throw new BesoinFace();
          return faces[n++];
        },
      });
      this.etat = r.etat;
      this.rejeu.sequences.push({ m: marque, h: seqHumain, o: seqOrdi, f: faces.slice(0, n) });
      this.toursJoues += r.duels.length;
      const num = ++this.sequencesJouees;
      const tours = r.duels.map((d, k): TourJoue => ({
        avant: d.avant, choixHumain: d.choix[HUMAIN], choixOrdi: d.choix[ORDI], ordiAChange: ordiAChange && k === r.duels.length - 1,
        lignes: d.lignes, sequence: num, rupture: k === r.duels.length - 1 ? r.rupture : null,
      }));
      return { tours, rupture: r.rupture, ordiAChange };
    } catch (err) {
      if (err instanceof BesoinFace) {
        this.hasard.revenirA(marque);
        return 'pileOuFace';
      }
      throw err;
    }
  }

  // Joue le tour. Si l'ordinateur réussit sa tentative de tombé, le joueur doit
  // annoncer pile ou face : on renvoie 'pileOuFace', puis on rejoue le tour à
  // l'identique avec l'annonce.
  resoudre(choixHumain: Choix, choixOrdi: Choix, ordiAChange: boolean, face?: Face): TourJoue | 'pileOuFace' {
    const marque = this.hasard.marque();
    const avant = this.etat;
    try {
      const apres = jouerTour(avant, choixHumain, choixOrdi, this.hasard.fn, {
        ...this.opts,
        choisirFace: (j) => {
          if (j !== HUMAIN) return undefined as unknown as Face; // l'ordinateur annonce au hasard
          if (!face) throw new BesoinFace();
          return face;
        },
      });
      this.etat = apres;
      this.rejeu.tours.push({ m: marque, h: choixHumain, o: choixOrdi, ...(face ? { f: face } : {}) });
      this.toursJoues++;
      return { avant, choixHumain, choixOrdi, ordiAChange, lignes: apres.journal.slice(avant.journal.length) };
    } catch (err) {
      if (err instanceof BesoinFace) {
        this.hasard.revenirA(marque);
        return 'pileOuFace';
      }
      throw err;
    }
  }
}

// Premier combat de Carrière d'un débutant (0.69.7) : la quête 1 « Premier combat » n'est pas encore faite,
// combat de Carrière classique (pas rapide, pas une partie d'essai).
export const premierCombatCarriere = (c: { histoire: { etape: number } }, carriere: boolean, rapide: boolean, essai: boolean): boolean =>
  carriere && !rapide && !essai && c.histoire.etape === 0;
