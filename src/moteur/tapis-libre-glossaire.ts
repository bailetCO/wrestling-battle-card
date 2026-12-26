// Le glossaire des prises du style Réflexe (Corentin, 18/12/2026) : une fiche par bouton (ce qu'il fait, les étapes, comment s'en
// défendre), rangées par thème, et de quoi l'essayer contre un partenaire d'entraînement. Règles et textes seulement : aucun affichage
// (l'écran : src/page/tapis-libre/jeu.ts). Les chiffres : REGLES.combat3d.tapisLibre.reflexe.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { autre, capVers, distance, mettreAuSol, peutLancer, tapisNeuf, type BoutonReflexe, type Commande, type EtatTapis, type Qui } from './tapis-libre';

const RX = REGLES.combat3d.tapisLibre.reflexe;
export type Theme = 'attaquer' | 'preparer' | 'defendre' | 'sol';
export const THEMES: readonly { id: Theme; nom: string }[] = [{ id: 'attaquer', nom: 'Attaquer' }, { id: 'preparer', nom: 'Préparer' }, { id: 'defendre', nom: 'Défendre' }, { id: 'sol', nom: 'Au sol' }];
export interface Fiche {
  /** Le bouton de la fiche, son nom, son thème, et ce qu'il fait en une phrase. */ id: BoutonReflexe; nom: string; theme: Theme; resume: string;
  /** Les étapes, dans l'ordre, et comment s'en défendre. */ etapes: readonly string[]; defendre: string;
  /** Pendant l'essai : le partenaire attaque (les jambes debout ; une action du sol) au lieu de rester immobile. */ partenaire?: 'jambes' | 'sol-bascule' | 'sol-switch' | 'sol-echapper';
  /** Une fiche du sol : la place du joueur pendant l'essai. */ sol?: 'dessus' | 'dessous';
}
export const FICHES: readonly Fiche[] = [
  { id: 'impact', nom: 'Impact 2 jambes', theme: 'attaquer', resume: 'Tu plonges sur ses deux jambes : il tombe sur le dos, 4 points.',
    etapes: ['Fais d’abord baisser sa barre : Matraquage, Feinte ou Contrôle jambe.', 'Approche-toi à moins de 3 mètres.', 'Touche Impact 2 jambes : s’il ne sprawle pas, il tombe.'],
    defendre: 'Sprawl au signal « Maintenant ». Garde ta barre haute : le signal dure plus longtemps.' },
  { id: 'single', nom: 'Single leg', theme: 'attaquer', resume: 'Tu attrapes une seule jambe, d’un peu plus loin : 2 points.',
    etapes: ['Reste à longueur de bras, un peu plus loin que pour l’Impact.', 'Touche Single leg quand sa barre est basse.', 'S’il ne sprawle pas, tu l’amènes au sol.'],
    defendre: 'Sprawl au signal « Maintenant », comme pour l’Impact.' },
  { id: 'hanche', nom: 'Hanché', theme: 'attaquer', resume: 'Tu le charges sur ta hanche et tu le projettes : 4 points.',
    etapes: ['Viens au contact.', 'Touche Contrôle nuque : tu tiens sa nuque et son poignet.', 'Touche Hanché avant qu’il ne se dégage : il passe à coup sûr.'],
    defendre: 'Dégage-toi dès qu’il te tient. Au signal : Contrôle nuque. Le Sprawl l’empêche aussi, mais il peut passer dans ton dos.' },
  { id: 'matraquage', nom: 'Matraquage', theme: 'preparer', resume: 'Au contact, tu tires fort sa tête et son bras vers le bas : sa barre baisse beaucoup.',
    etapes: ['Viens au contact.', 'Touche Matraquage : sa barre d’équilibre chute.', 'Attaque tout de suite : son signal de sprawl est plus court.'],
    defendre: 'Ne sprawle pas dessus : c’est un piège, tu offrirais ton dos. Écarte-toi pour laisser remonter ta barre.' },
  { id: 'feinte', nom: 'Feinte', theme: 'preparer', resume: 'Tu fais semblant d’attaquer ses jambes : s’il sprawle, il a mordu.',
    etapes: ['Reste à distance d’attaque.', 'Touche Feinte : son signal de sprawl s’allume, comme pour une vraie attaque.', 'S’il mord, sa barre baisse et tu peux passer dans son dos : Hanché.'],
    defendre: 'Regarde bien : une feinte s’arrête vite. Si tu sprawles dessus, tu as mordu.' },
  { id: 'jambe', nom: 'Contrôle jambe', theme: 'preparer', resume: 'Tu entres dans ses jambes et tu gardes sa jambe entre les tiennes, debout, 5 secondes au plus.',
    etapes: ['Approche-toi à longueur de bras.', 'Touche Contrôle jambe : c’est toi qui diriges, tu peux l’emmener hors du tapis.', 'Single leg : 2 points, à coup sûr. Impact : tu le soulèves, 4 points, s’il ne sprawle pas.'],
    defendre: 'Touche Sprawl dès qu’il vient ou qu’il te tient : tu te dégages en une demi-seconde.' },
  { id: 'nuque', nom: 'Contrôle nuque', theme: 'preparer', resume: 'Une main sur sa nuque, l’autre sur son poignet : vous êtes accrochés, et ton Hanché est prêt.',
    etapes: ['Viens au contact.', 'Touche Contrôle nuque : vous êtes accrochés. Le plus endurant pousse plus fort.', 'Touche Hanché avant qu’il ne se dégage : 4 points.'],
    defendre: 'Touche Contrôle nuque pour te dégager. Si tu as plus d’endurance que lui, tu peux contrer : Hanché !' },
  { id: 'sprawl', nom: 'Sprawl', theme: 'defendre', resume: 'Tu jettes tes hanches en arrière : son attaque aux jambes est arrêtée.', partenaire: 'jambes',
    etapes: ['Il attaque : ton bouton Sprawl s’entoure de blanc.', 'Attends le signal « Maintenant ».', 'Touche Sprawl à ce moment-là. Trop tôt, ça ne marche pas.'],
    defendre: 'Contre un Sprawl : feinte ou matraque d’abord. S’il sprawle pour rien, il a mordu.' },
  // Au sol (le sol aux boutons) : les mêmes boutons changent de nom. Dessous d'abord, dessus ensuite.
  { id: 'impact', nom: 'Échapper', theme: 'sol', sol: 'dessous', resume: 'Dessous, tu te relèves et tu refais face. Aucun point, mais tu n’es plus dessous.',
    etapes: ['Feinte d’abord : s’il mord, il est ouvert.', 'Touche Échapper (le gros bouton).', 'S’il ne te retient pas au signal, tu es debout.'],
    defendre: 'Dessus : Retenir au signal « Maintenant ». Ne mords pas à sa Feinte.' },
  { id: 'matraquage', nom: 'Switch', theme: 'sol', sol: 'dessous', resume: 'Dessous, tu passes derrière lui et tu prends le dessus : 1 point.',
    etapes: ['Attends que sa barre baisse, ou feinte d’abord.', 'Touche Switch.', 'S’il ne recule pas ses hanches au signal, tu es dessus.'],
    defendre: 'Dessus : Recul au signal « Maintenant ».' },
  { id: 'feinte', nom: 'Feinte', theme: 'sol', sol: 'dessous', resume: 'Dessous, tu fais mine de te relever : son signal « Retenir » s’allume pour rien.',
    etapes: ['Touche Feinte.', 'S’il touche Retenir, il a mordu : sa barre baisse, il est ouvert.', 'Pars tout de suite : Échapper ou Switch.'],
    defendre: 'Dessus : une feinte est courte. Attends le vrai signal avant de toucher Retenir.' },
  { id: 'sprawl', nom: 'Verrou', theme: 'sol', sol: 'dessous', partenaire: 'sol-bascule', resume: 'Dessous, tu serres le coude et tu restes à plat ventre : sa Bascule et sa Ceinture sont arrêtées.',
    etapes: ['Il tente la Bascule ou la Ceinture : ton bouton Verrou s’entoure de blanc.', 'Attends le signal « Maintenant ».', 'Touche Verrou. Raté contre la Bascule, tu es sur le dos : suis ta flèche, fais le pont.'],
    defendre: 'Contre un Verrou : Pression d’abord. Sa barre basse, son signal est plus court.' },
  { id: 'hanche', nom: 'Bascule', theme: 'sol', sol: 'dessus', resume: 'Dessus, tu le retournes sur le dos : 2 points, puis tu peux le tenir pour le tombé.',
    etapes: ['Pression d’abord : sa barre baisse.', 'Touche Bascule : s’il ne verrouille pas, il est sur le dos.', 'Pousse ton joystick dans le sens de la flèche : 2,6 secondes tenues, tombé.'],
    defendre: 'Dessous : Verrou au signal. Sur le dos, suis ta flèche pour faire le pont.' },
  { id: 'impact', nom: 'Ceinture', theme: 'sol', sol: 'dessus', resume: 'Dessus, tu enserres sa taille, tu fais le pont et tu roules avec lui : 2 points. Il revient à plat ventre.',
    etapes: ['Pression d’abord : sa barre baisse.', 'Touche Ceinture (le gros bouton) : s’il ne verrouille pas, il passe par-dessus toi.', 'Tu es toujours dessus : une deuxième Ceinture, ou la Bascule pour le tombé.'],
    defendre: 'Dessous : Verrou au signal, le même que contre la Bascule.' },
  { id: 'matraquage', nom: 'Pression', theme: 'sol', sol: 'dessus', resume: 'Dessus, tu pèses sur lui et tu l’aplatis : sa barre baisse, il se défend moins bien.',
    etapes: ['Touche Pression.', 'Sa barre d’équilibre chute et il est figé un instant.', 'Enchaîne tout de suite avec la Bascule ou la Ceinture.'],
    defendre: 'Dessous : bouge avant lui. Une Échappée ou un Switch lancé le premier l’oblige à défendre.' },
  { id: 'sprawl', nom: 'Recul', theme: 'sol', sol: 'dessus', partenaire: 'sol-switch', resume: 'Dessus, tu recules tes hanches : son Switch échoue et tu gardes le dessus.',
    etapes: ['Il tente le Switch : ton bouton Recul s’entoure de blanc.', 'Attends le signal « Maintenant ».', 'Touche Recul à ce moment-là.'],
    defendre: 'Contre un Recul : feinte d’abord, puis pars quand il a mordu.' },
  { id: 'nuque', nom: 'Retenir', theme: 'sol', sol: 'dessus', partenaire: 'sol-echapper', resume: 'Dessus, tu ramènes au tapis celui qui se relève : son Échappée est arrêtée.',
    etapes: ['Il tente de s’échapper : ton bouton Retenir s’entoure de blanc.', 'Attends le signal « Maintenant ».', 'Touche Retenir. Attention à sa Feinte : elle allume le même signal.'],
    defendre: 'Contre Retenir : la Feinte. S’il mord, il ne peut plus te retenir à temps.' },
];
export const ficheDe = (id: BoutonReflexe, sol?: 'dessus' | 'dessous'): Fiche => FICHES.find((f) => f.id === id && f.sol === sol)!;

/** Le combat d'essai d'une fiche : style Réflexe, le joueur défend à la main, le partenaire ne défend presque pas et attaque lentement. */
export function essaiNeuf(f?: Fiche, h: Hasard = () => 0.5): EtatTapis {
  const e = tapisNeuf({ mode: 'reflexe', manuel: [true, false], sol: !!f?.sol, elan: [1, RX.essai.elan], atouts: [{ attaque: 1, defense: 1 }, { attaque: 1, defense: RX.essai.defense }] });
  if (f?.sol) mettreAuSol(e, f.sol === 'dessus' ? 0 : 1, h);
  return e;
}
/** Ce que fait le partenaire d'entraînement (lutteur `j`) : immobile, sauf dans les fiches de défense où il attaque les jambes toutes
 *  les `attaqueS` secondes (il s'approche d'abord s'il est trop loin). `m.dans` : secondes avant sa prochaine attaque. */
export function commandePartenaireEssai(e: EtatTapis, j: Qui, f: Fiche, m: { dans: number }, dt: number): Commande {
  const rien: Commande = { x: 0, z: 0 };
  // Au sol : dans les fiches de défense, il tente son action toutes les `attaqueS` secondes ; sur le dos, il ne fait rien.
  if (f.sol) {
    if (!f.partenaire || e.phase !== 'sol' || e.sol!.danger !== null || e.l[j].geste || e.l[j].fige > 0) return rien;
    m.dans -= dt; if (m.dans > 0 || !peutLancer(e, j, f.partenaire)) return rien;
    m.dans = RX.essai.attaqueS; return { ...rien, geste: f.partenaire };
  }
  if (f.partenaire !== 'jambes' || e.phase !== 'debout' || e.l[j].geste || e.l[j].fige > 0) return rien;
  m.dans -= dt;
  const d = distance(e), cap = capVers(e, j);
  if (d > 1.9) return { x: Math.sin(cap) * 0.7, z: Math.cos(cap) * 0.7 };
  if (m.dans > 0 || e.l[autre(j)].geste || !peutLancer(e, j, 'double-jambe')) return rien;
  m.dans = RX.essai.attaqueS; return { ...rien, geste: 'double-jambe' };
}
/** À chaque pas d'un essai : pas de score, pas de fin de période, la barre du partenaire remonte : on recommence autant qu'on veut. */
/** Une fiche du sol : dès qu'on se retrouve debout (échappée, arbitre), on revient au sol à la même place. */
export function entretenirEssaiSol(e: EtatTapis, f: Fiche, h: Hasard): void { if (f.sol && e.phase === 'debout') mettreAuSol(e, f.sol === 'dessus' ? 0 : 1, h); if (e.sol) e.sol.sansAction = 0; }
export function entretenirEssai(e: EtatTapis): void { e.score = [0, 0]; e.temps = RX.periodesS[0]; e.periode = 1; e.orPoint = false; for (const l of e.l) { l.endurance = REGLES.combat3d.tapisLibre.endurance.max; l.provoc = 0; } }
