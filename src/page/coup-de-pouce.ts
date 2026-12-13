// Coup de pouce de Darius (Corentin, 06/12/2026) : règles sans affichage.
// - Actif pendant les REGLES.coupDePouce.joursNouveau premiers jours du joueur, puis selon son choix dans le Profil.
// - Le conseil : une seule phrase, sur ce qui compte le plus pour lui à ce moment (cadeau du jour, récompenses à
//   ouvrir, événement où il est inscrit, mode histoire, quête du jour), avec le bouton qui y mène.
import { REGLES, objectifMontre, type ObjectifMontre } from '../moteur';

export type ReglageCoupDePouce = 'auto' | 'oui' | 'non';
export const CLE_COUP_DE_POUCE = 'wbc-coup-de-pouce';

// Jours écoulés entre deux dates AAAA-MM-JJ (0 le premier jour).
export const joursEntre = (debut: string, jour: string) =>
  Math.round((Date.parse(`${jour}T12:00:00Z`) - Date.parse(`${debut}T12:00:00Z`)) / 86400000);

// premierJour : début de ses 10 jours (null : inconnu, pas de coup de pouce sans le réglage du Profil).
export function coupDePouceActif(premierJour: string | null, jour: string, reglage: ReglageCoupDePouce): boolean {
  if (reglage !== 'auto') return reglage === 'oui';
  return !!premierJour && joursEntre(premierJour, jour) < REGLES.coupDePouce.joursNouveau;
}

export interface EtatJoueur {
  ecran: string; // adresse de l'écran affiché (#collection…), '' pour l'accueil
  cadeau: boolean; // cadeau du jour pas encore pris
  aOuvrir: number; // récompenses fermées
  tournoiNoel: 'inscription' | 'combat' | 'recompense' | null; // ce qu'il reste à faire au Tournoi de Noël
  championnat: number; // duels du Championnat par équipe à jouer cette semaine (0 : rien, ou pas inscrit)
  histoire: { id?: string; titre: string; objectif: string; lien: string; bouton: string } | null; // quête en cours (null : finie) ; id : son identifiant (histoire.ts)
  quete: { texte: string; reste: number } | null; // première quête du jour pas encore réussie
}
export interface Conseil { texte: string; lien: string; bouton: string }

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export function conseilDarius(e: EtatJoueur): Conseil {
  const c = ((): Conseil => {
    if (e.cadeau) return { texte: 'Ton cadeau du jour t\'attend, Coach ! Prends-le vite sur l\'accueil.', lien: '#', bouton: 'Mon cadeau' };
    if (e.aOuvrir > 0) return { texte: `Tu as ${pluriel(e.aOuvrir, 'récompense')} à ouvrir : de nouvelles cartes pour renforcer ton équipe !`, lien: '#recompenses', bouton: 'Ouvrir' };
    if (e.tournoiNoel === 'combat') return { texte: 'Tu es inscrit au Tournoi de Noël : ton prochain combat t\'attend !', lien: '#tournoi-noel', bouton: 'Au tournoi' };
    if (e.tournoiNoel === 'recompense') return { texte: 'Le Tournoi de Noël est fini : ta récompense t\'attend.', lien: '#tournoi-noel', bouton: 'Ma récompense' };
    if (e.championnat > 0) return { texte: `Ton équipe est engagée au Championnat : ${pluriel(e.championnat, 'duel')} à jouer cette semaine.`, lien: '#championnat', bouton: 'Au championnat' };
    if (e.histoire) return { texte: `Mode histoire, « ${e.histoire.titre} » : ${e.histoire.objectif.charAt(0).toLowerCase()}${e.histoire.objectif.slice(1)}.`, lien: e.histoire.lien, bouton: e.histoire.bouton };
    if (e.tournoiNoel === 'inscription') return { texte: 'Les inscriptions au Tournoi de Noël sont ouvertes : inscris-toi pour gagner des cartes de Noël !', lien: '#tournoi-noel', bouton: 'M\'inscrire' };
    if (e.quete) return { texte: `Ta quête du jour : ${e.quete.texte.charAt(0).toLowerCase()}${e.quete.texte.slice(1)}${e.quete.reste > 1 ? ` (encore ${e.quete.reste})` : ''}.`, lien: '#quetes', bouton: 'Mes quêtes' };
    return { texte: 'Tout est à jour, bravo Coach ! Enchaîne les combats de Carrière pour faire grimper ton équipe.', lien: '#arene', bouton: 'En Carrière' };
  })();
  // Déjà sur le bon écran : pas besoin d'y aller.
  const ici = (x: string) => (x === '#' || x === '#menu' ? '' : x);
  // Espaces insécables de la typographie française : « Coach ! » ne se coupe pas avant le point d'exclamation.
  const texte = c.texte.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  return ici(c.lien) === ici(e.ecran) ? { texte, lien: '', bouton: 'Compris' } : { ...c, texte };
}

// Monde ouvert : le but du moment, affiché en haut du monde et dans la montre connectée (Corentin, 10/12/2026).
// Même ordre de priorité que le conseil de Darius, mais ici on ne parle plus d'onglets ni de menus : chaque but nomme
// un lieu du monde, où l'on va à pied, et donne sa cible (« Y aller » pose la flèche de la mini-carte). La règle et
// les phrases sont avec la montre : src/moteur/montre.ts (objectifMontre) et src/moteur/montre-textes.ts.
// `victoires` : les combats gagnés (aucun : le premier but est le premier combat, chez Malik).
export type ObjectifMonde = ObjectifMontre;
export function objectifMonde(e: EtatJoueur, victoires = 1): ObjectifMonde {
  return objectifMontre({ victoires, cadeau: e.cadeau, recompenses: e.aOuvrir, tournoiNoel: e.tournoiNoel, championnat: e.championnat,
    histoire: e.histoire ? { id: e.histoire.id ?? '', titre: e.histoire.titre, objectif: e.histoire.objectif } : null, quete: e.quete });
}
