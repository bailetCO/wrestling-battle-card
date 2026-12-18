// Le glossaire des prises du style Réflexe (Corentin, 18/12/2026) : une fiche par bouton (ce qu'il fait, les étapes, comment s'en
// défendre), rangées par thème, et de quoi l'essayer contre un partenaire d'entraînement. Règles et textes seulement : aucun affichage
// (l'écran : src/page/tapis-libre/jeu.ts). Les chiffres : REGLES.combat3d.tapisLibre.reflexe.
import { REGLES } from './config';
import { autre, capVers, distance, peutLancer, tapisNeuf, type BoutonReflexe, type Commande, type EtatTapis, type Qui } from './tapis-libre';

const RX = REGLES.combat3d.tapisLibre.reflexe;
export type Theme = 'attaquer' | 'preparer' | 'defendre';
export const THEMES: readonly { id: Theme; nom: string }[] = [{ id: 'attaquer', nom: 'Attaquer' }, { id: 'preparer', nom: 'Préparer' }, { id: 'defendre', nom: 'Défendre' }];
export interface Fiche {
  /** Le bouton de la fiche, son nom, son thème, et ce qu'il fait en une phrase. */ id: BoutonReflexe; nom: string; theme: Theme; resume: string;
  /** Les étapes, dans l'ordre, et comment s'en défendre. */ etapes: readonly string[]; defendre: string;
  /** Pendant l'essai : le partenaire attaque (les jambes, ou il prend la nuque puis hanche) au lieu de rester immobile. */ partenaire?: 'jambes';
}
export const FICHES: readonly Fiche[] = [
  { id: 'impact', nom: 'Impact 2 jambes', theme: 'attaquer', resume: 'Tu plonges sur ses deux jambes : il tombe sur le dos, 4 points.',
    etapes: ['Fais d’abord baisser sa barre : Matraquage, Feinte ou Contrôle jambe.', 'Approche-toi à moins de 3 mètres.', 'Touche Impact 2 jambes : s’il ne sprawle pas, il tombe.'],
    defendre: 'Sprawl au signal « Maintenant ». Garde ta barre haute : le signal dure plus longtemps.' },
  { id: 'single', nom: 'Single leg', theme: 'attaquer', resume: 'Tu attrapes une seule jambe, d’un peu plus loin : 2 points.',
    etapes: ['Reste à longueur de bras, un peu plus loin que pour l’Impact.', 'Touche Single leg quand sa barre est basse.', 'S’il ne sprawle pas, tu l’amènes au sol.'],
    defendre: 'Sprawl au signal « Maintenant », comme pour l’Impact.' },
  { id: 'hanche', nom: 'Hanché', theme: 'attaquer', resume: 'Tu le charges sur ta hanche et tu le projettes : 4 points.',
    etapes: ['Viens au contact.', 'Touche Contrôle nuque : tu tiens sa nuque et son poignet.', 'Touche Hanché tout de suite, pendant que tu le tiens.'],
    defendre: 'Contrôle nuque au signal « Maintenant ». Le Sprawl l’empêche aussi, mais il peut passer dans ton dos.' },
  { id: 'matraquage', nom: 'Matraquage', theme: 'preparer', resume: 'Au contact, tu tires fort sa tête et son bras vers le bas : sa barre baisse beaucoup.',
    etapes: ['Viens au contact.', 'Touche Matraquage : sa barre d’équilibre chute.', 'Attaque tout de suite : son signal de sprawl est plus court.'],
    defendre: 'Ne sprawle pas dessus : c’est un piège, tu offrirais ton dos. Écarte-toi pour laisser remonter ta barre.' },
  { id: 'feinte', nom: 'Feinte', theme: 'preparer', resume: 'Tu fais semblant d’attaquer ses jambes : s’il sprawle, il a mordu.',
    etapes: ['Reste à distance d’attaque.', 'Touche Feinte : son signal de sprawl s’allume, comme pour une vraie attaque.', 'S’il mord, sa barre baisse et tu peux passer dans son dos : Hanché.'],
    defendre: 'Regarde bien : une feinte s’arrête vite. Si tu sprawles dessus, tu as mordu.' },
  { id: 'jambe', nom: 'Contrôle jambe', theme: 'preparer', resume: 'Tu attrapes sa jambe et tu la tiens, sans le faire tomber. Aucun point.',
    etapes: ['Approche-toi à longueur de bras.', 'Touche Contrôle jambe : tu tiens sa jambe deux secondes.', 'Enchaîne aux jambes : Impact 2 jambes ou Single leg.'],
    defendre: 'Écarte-toi avant qu’il ne t’attrape. Tenu, prépare ton Sprawl : son attaque arrive.' },
  { id: 'nuque', nom: 'Contrôle nuque', theme: 'preparer', resume: 'Une main sur sa nuque, l’autre sur son poignet : tu prépares le Hanché. Aucun point.',
    etapes: ['Viens au contact.', 'Touche Contrôle nuque : tu le tiens deux secondes.', 'Touche Hanché tout de suite. Raté, tu restes ouvert un instant.'],
    defendre: 'Tenu à la nuque, garde ton pouce sur Contrôle nuque : c’est lui qui bloquera son Hanché, au signal.' },
  { id: 'sprawl', nom: 'Sprawl', theme: 'defendre', resume: 'Tu jettes tes hanches en arrière : son attaque aux jambes est arrêtée.', partenaire: 'jambes',
    etapes: ['Il attaque : ton bouton Sprawl s’entoure de blanc.', 'Attends le signal « Maintenant ».', 'Touche Sprawl à ce moment-là. Trop tôt, ça ne marche pas.'],
    defendre: 'Contre un Sprawl : feinte ou matraque d’abord. S’il sprawle pour rien, il a mordu.' },
];
export const ficheDe = (id: BoutonReflexe): Fiche => FICHES.find((f) => f.id === id)!;

/** Le combat d'essai d'une fiche : style Réflexe, le joueur défend à la main, le partenaire ne défend presque pas et attaque lentement. */
export function essaiNeuf(): EtatTapis { return tapisNeuf({ mode: 'reflexe', manuel: [true, false], elan: [1, RX.essai.elan], atouts: [{ attaque: 1, defense: 1 }, { attaque: 1, defense: RX.essai.defense }] }); }
/** Ce que fait le partenaire d'entraînement (lutteur `j`) : immobile, sauf dans les fiches de défense où il attaque les jambes toutes
 *  les `attaqueS` secondes (il s'approche d'abord s'il est trop loin). `m.dans` : secondes avant sa prochaine attaque. */
export function commandePartenaireEssai(e: EtatTapis, j: Qui, f: Fiche, m: { dans: number }, dt: number): Commande {
  const rien: Commande = { x: 0, z: 0 };
  if (f.partenaire !== 'jambes' || e.phase !== 'debout' || e.l[j].geste || e.l[j].fige > 0) return rien;
  m.dans -= dt;
  const d = distance(e), cap = capVers(e, j);
  if (d > 1.9) return { x: Math.sin(cap) * 0.7, z: Math.cos(cap) * 0.7 };
  if (m.dans > 0 || e.l[autre(j)].geste || !peutLancer(e, j, 'double-jambe')) return rien;
  m.dans = RX.essai.attaqueS; return { ...rien, geste: 'double-jambe' };
}
/** À chaque pas d'un essai : pas de score, pas de fin de période, la barre du partenaire remonte : on recommence autant qu'on veut. */
export function entretenirEssai(e: EtatTapis): void { e.score = [0, 0]; e.manches = [0, 0]; e.temps = RX.periodesS[0]; e.periode = 1; e.orPoint = false; for (const l of e.l) { l.endurance = REGLES.combat3d.tapisLibre.endurance.max; l.provoc = 0; } }
