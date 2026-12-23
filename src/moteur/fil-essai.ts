// WBC-RELAIS (23/12/2026) : ce que l'essai du fil Firebase a de calculable, sans affichage ni réseau. Trois choses :
//   - l'option (`?fil=firebase`, `?fil=relais`, `?fil=non`), éteinte par défaut ;
//   - la file des envois : jamais plus de `enRouteMax` écritures pas encore confirmées ; au-delà, seul le DERNIER message attend
//     (chaque message du Tapis à deux est complet : en sauter un ne perd rien, en empiler ferait arriver du vieux) ;
//   - la mesure d'un fil (relais ou Firebase) : aller-retour, commandes arrivées trop tard, envois par seconde, données.
// Chiffres : REGLES.combat3d.tapisLibre.ligne (filFirebase, commandeMaxS).
import { REGLES } from './config';

const L = REGLES.combat3d.tapisLibre.ligne, F = L.filFirebase;

export type FilEssai = 'firebase' | 'relais';

/** Ce que demande l'adresse : allumer un essai, tout éteindre (« non »), ou rien (null : on ne change rien). */
export function demandeFil(recherche: string): FilEssai | 'non' | null {
  let v: string | null = null;
  try { v = new URLSearchParams(recherche).get(F.parametre); } catch { return null; }
  const x = (v ?? '').trim().toLowerCase();
  return x === 'firebase' || x === 'relais' || x === 'non' ? x : null;
}
/** Le réglage gardé sur l'appareil. Toute autre valeur : éteint. */
export const lireFil = (memorise: string | null | undefined): FilEssai | null => (memorise === 'firebase' || memorise === 'relais' ? memorise : null);

/** Le fil d'une salle : l'essai demandé, seulement si l'appareil y a droit, et jamais pour un combat classé. */
export const filDeSalle = (o: { memorise: string | null | undefined; permis: boolean; classe: boolean }): FilEssai | null =>
  (o.permis && !o.classe ? lireFil(o.memorise) : null);

/** Les envois vers le serveur : `ecrire` rend une promesse, tenue quand le serveur a confirmé. */
export class FileEnvois {
  private enRoute: number[] = []; // heures de départ (secondes) des écritures pas encore confirmées
  private attente: string | null = null;
  /** Messages remplacés par un plus récent avant d'être partis. */ sautes = 0;
  constructor(private readonly max: number, private readonly ecrire: (texte: string) => Promise<unknown>, private readonly heure: () => number) {}

  envoyer(texte: string): void {
    if (this.enRoute.length >= this.max) { if (this.attente !== null) this.sautes++; this.attente = texte; return; }
    const a = this.heure();
    this.enRoute.push(a);
    const fini = () => {
      const i = this.enRoute.indexOf(a);
      if (i >= 0) this.enRoute.splice(i, 1);
      const t = this.attente;
      if (t !== null && this.enRoute.length < this.max) { this.attente = null; this.envoyer(t); }
    };
    this.ecrire(texte).then(fini, fini);
  }
  /** Le message qui attend encore son tour (il sort de la file) : à la fermeture, il part quand même. */
  prendreAttente(): string | null { const t = this.attente; this.attente = null; return t; }
  /** Depuis combien de secondes la plus vieille écriture attend sa confirmation (0 : rien en route). */
  silence(): number { return this.enRoute.length ? Math.max(0, this.heure() - this.enRoute[0]) : 0; }
}

// ---------- La mesure ----------

export interface BilanFil {
  dureeS: number;
  /** Messages par seconde. */ envois: number; recus: number;
  /** Texte des messages (sans l'emballage du réseau), en octets. */ octetsEnvoyes: number; octetsRecus: number;
  /** Aller-retour entre les deux téléphones, en millisecondes. Mesuré par l'hôte seulement (null chez l'invité). */
  allerRetour: { n: number; mediane: number; p95: number; max: number } | null;
  /** Fois où rien n'est arrivé pendant plus de `commandeMaxS` : chez l'hôte, le lutteur de l'invité s'arrête. */ trous: number;
  /** La plus longue attente entre deux messages reçus, en millisecondes. */ pireTrou: number;
}

/** Le quantile `q` (0 à 1) d'une liste, au rang le plus proche (0 si elle est vide). */
export function quantile(valeurs: readonly number[], q: number): number {
  if (!valeurs.length) return 0;
  const l = [...valeurs].sort((a, b) => a - b);
  return l[Math.min(l.length - 1, Math.max(0, Math.ceil(q * l.length) - 1))];
}
const octets = (texte: string): number => new TextEncoder().encode(texte).length;

/** Regarde passer les messages d'un combat, sans les changer. Les heures sont en secondes (celles du combat). */
export class MesureFil {
  private debut = -1;
  private fin = -1;
  private partis = new Map<number, number>();
  private ar: number[] = [];
  private nEnvoyes = 0; private nRecus = 0; private oEnvoyes = 0; private oRecus = 0;
  private dernier = -1; private nTrous = 0; private pire = 0;

  /** Le combat commence : on repart de zéro (l'attente dans la salle ne compte pas). */
  commencer(t: number): void {
    this.debut = t; this.fin = -1; this.partis.clear(); this.ar = [];
    this.nEnvoyes = this.nRecus = this.oEnvoyes = this.oRecus = this.nTrous = this.pire = 0; this.dernier = t;
  }
  /** Le combat est fini : le dernier silence compte aussi, puis plus rien. */
  arreter(t: number): void { if (this.debut < 0 || this.fin >= 0) return; this.trou(t); this.fin = t; }
  private get active(): boolean { return this.debut >= 0 && this.fin < 0; }
  private trou(t: number): void { const d = t - this.dernier; if (d > L.commandeMaxS) this.nTrous++; this.pire = Math.max(this.pire, d); this.dernier = t; }

  envoye(texte: string, t: number): void {
    if (!this.active) return;
    this.nEnvoyes++; this.oEnvoyes += octets(texte);
    const n = /^\{"t":"h","n":(\d+)/.exec(texte); // l'hôte numérote ses états ; l'invité répète ce numéro (`vu`) et son âge (`depuis`)
    if (n) { this.partis.set(Number(n[1]), t); if (this.partis.size > 200) this.partis.delete(this.partis.keys().next().value!); }
  }
  recu(texte: string, t: number): void {
    if (!this.active) return;
    this.trou(t); this.nRecus++; this.oRecus += octets(texte);
    if (!texte.startsWith('{"t":"i"')) return;
    try {
      const { vu, depuis } = JSON.parse(texte) as { vu?: unknown; depuis?: unknown };
      const parti = typeof vu === 'number' ? this.partis.get(vu) : undefined;
      if (parti !== undefined && typeof depuis === 'number') this.ar.push(Math.max(0, t - parti - depuis));
    } catch { /* message illisible : le jeu l'ignore aussi */ }
  }
  /** null : aucun combat mesuré. */
  bilan(t: number): BilanFil | null {
    if (this.debut < 0) return null;
    const dureeS = Math.max(0.001, (this.fin >= 0 ? this.fin : t) - this.debut), ms = (s: number) => Math.round(s * 1000);
    return {
      dureeS, envois: this.nEnvoyes / dureeS, recus: this.nRecus / dureeS, octetsEnvoyes: this.oEnvoyes, octetsRecus: this.oRecus,
      allerRetour: this.ar.length ? { n: this.ar.length, mediane: ms(quantile(this.ar, 0.5)), p95: ms(quantile(this.ar, 0.95)), max: ms(quantile(this.ar, 1)) } : null,
      trous: this.nTrous, pireTrou: ms(this.pire),
    };
  }
}

const virgule = (x: number, n = 1) => x.toFixed(n).replace('.', ',');
/** Le bilan en quelques lignes, à recopier ou à photographier pendant la séance sur deux iPhone. */
export function lignesBilan(b: BilanFil, fil: FilEssai, role: 'hote' | 'invite'): string[] {
  const min = Math.floor(b.dureeS / 60), s = Math.round(b.dureeS % 60);
  return [
    `Mesure · ${fil === 'firebase' ? 'Firebase' : 'relais publics'} · ${role === 'hote' ? 'téléphone qui invite' : 'téléphone invité'} · ${min} min ${String(s).padStart(2, '0')} s`,
    ...(b.allerRetour ? [`Aller-retour : ${b.allerRetour.mediane} ms en général, ${b.allerRetour.p95} ms dans les mauvais moments (95 %), ${b.allerRetour.max} ms au pire`] : []),
    `Coupures de plus de ${virgule(L.commandeMaxS)} s : ${b.trous} (la plus longue : ${virgule(b.pireTrou / 1000, 2)} s)`,
    `Par seconde : ${virgule(b.envois)} envoyés, ${virgule(b.recus)} reçus`,
    `Données : ${virgule(b.octetsEnvoyes / 1e6, 2)} Mo envoyés, ${virgule(b.octetsRecus / 1e6, 2)} Mo reçus`,
  ];
}
