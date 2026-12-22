// Les modèles 3D du monde ouvert (Corentin, 10/12/2026) : quel personnage, quel objet a un modèle, et lequel.
// Aucun affichage ici : le chargement et le dessin sont dans src/monde/modeles.ts et src/monde/scene.ts.
// Chiffres et listes : REGLES.monde.modeles (src/moteur/config.ts).
import { REGLES } from './config';

const M = REGLES.monde.modeles;
// Les personnages du Nexus WBC (Darius, les coachs en ligne) : leur modèle est rangé avec eux (REGLES.hall.online.nexus).
const NX = REGLES.hall.online.nexus;
const modeleNexus = (id: string): string | null => (id === NX.darius.id ? NX.darius.modele : NX.promeneurs.liste.find((p) => p.id === id)?.modele ?? null);

/** L'identifiant réservé au joueur (ce n'est pas un personnage d'un lieu). */
export const MODELE_JOUEUR = '@joueur';

/** Les noms génériques des pièces d'un personnage → le nom du nœud dans le fichier (six pièces rigides). */
export const PIECES_PERSONNAGE = ['Body', 'Head', 'LeftArm', 'RightArm', 'LeftLeg', 'RightLeg'] as const;
/** Le gabarit à 15 pièces (annoncé le 10/12/2026) : chaque pièce et celle qui la porte. */
export const PIECES_ARTICULEES: Record<string, string | null> = {
  Hips: null, Body: 'Hips', Head: 'Body',
  LeftArm: 'Body', LeftForeArm: 'LeftArm', LeftHand: 'LeftForeArm', RightArm: 'Body', RightForeArm: 'RightArm', RightHand: 'RightForeArm',
  LeftLeg: 'Hips', LeftShin: 'LeftLeg', LeftFoot: 'LeftShin', RightLeg: 'Hips', RightShin: 'RightLeg', RightFoot: 'RightShin',
};
/** Les pièces d'un meuble qui s'ouvre (le casier n° 13). */
export const PIECES_OBJET = ['Body', 'Door'] as const;

/** Le modèle prévu pour un personnage, un objet ou le joueur ; null : il n'en a pas. */
export function modelePrevu(id: string): string | null {
  if (id === MODELE_JOUEUR) return M.joueur;
  return M.personnages[id] ?? M.objets[id]?.modele ?? modeleNexus(id);
}

/**
 * Le modèle à dessiner. `fichiers` : les modèles réellement rangés dans le jeu. Si le fichier manque, le personnage
 * garde sa silhouette provisoire (et l'objet son meuble en formes simples) : on renvoie null.
 */
export function modeleDe(id: string, fichiers: readonly string[]): string | null {
  const nom = modelePrevu(id);
  return nom !== null && fichiers.includes(nom) ? nom : null;
}

/** La carte d'un lieu : le lieu de plein air où il se trouve (une salle, une gare → l'île ou la ville dehors). */
export function carteDuLieu(id: string | null | undefined, lieux: Readonly<Record<string, { dehors?: { lieu: string } }>>): string | null {
  let ici = id ?? null;
  for (let i = 0; i < 8 && ici && lieux[ici]?.dehors; i++) ici = lieux[ici].dehors!.lieu; // 8 : garde-fou contre une boucle
  return ici;
}

/**
 * Le personnage du joueur sans skin : l'aventurier ou l'aventurière (son choix du début ; pas encore choisi : l'aventurier),
 * dans la tenue de l'aventure où il se trouve (`carte` : voir carteDuLieu ; l'archipel par défaut), sinon la tenue de base.
 * `casier` : la tenue portée au casier « Mes tenues » (src/moteur/tenues.ts) ; Sport ou Beach s'impose partout, la tenue
 * d'aventure (ou rien) laisse le monde décider (Corentin, 17/12 et 22/12/2026).
 */
export function modeleAventurier(avatar: 'lutteur' | 'lutteuse' | undefined, carte?: string | null, casier?: string | null): string {
  const aventure = M.aventureParCarte[carte ?? ''] ?? M.aventureDefaut;
  const tenue = M.tenues[M.tenueDuCasier[casier ?? ''] ?? M.tenueParAventure[aventure] ?? M.tenueDefaut] ?? M.tenues[M.tenueDefaut];
  return tenue[avatar === 'lutteuse' ? 'lutteuse' : 'lutteur'];
}

/** Un objet du décor (pas un personnage) : il ne marche pas, ne se tourne pas vers le joueur, ne subit pas d'action de lutte. */
export const estObjetModele = (id: string): boolean => id in M.objets;

/** La hauteur à l'écran, en mètres du monde : celle des personnages, ou celle réglée pour l'objet. */
export const hauteurModele = (id: string): number => M.objets[id]?.hauteur ?? REGLES.monde.personnage.hauteur;

/** Tous les modèles dont le jeu a besoin (sans doublon) : un fichier chacun, ni plus ni moins. */
export function modelesUtiles(): string[] {
  return [...new Set([M.joueur, ...Object.values(M.tenues).flatMap((t) => [t.lutteur, t.lutteuse]), ...Object.values(M.personnages), ...Object.values(M.objets).map((o) => o.modele), ...M.enReserve])].sort();
}

/**
 * Les modèles à charger pour un lieu : ceux de ses éléments, sans doublon. Le reste n'est pas chargé (un modèle
 * n'est lu que là où son personnage apparaît).
 */
export function modelesDuLieu(ids: readonly string[], fichiers: readonly string[]): string[] {
  return [...new Set(ids.map((id) => modeleDe(id, fichiers)).filter((n): n is string => n !== null))].sort();
}

/**
 * Le balancement de la marche : l'angle de chaque pièce (radians, positif : vers l'avant) à la phase `pas`.
 * Bras et jambes opposés, comme le joueur. À l'arrêt : tout au repos (aucun angle).
 */
export function balancement(pas: number, enMarche: boolean): Record<string, number> {
  if (!enMarche) return {};
  const A = REGLES.monde.personnage.marche, s = Math.sin(pas);
  return { jambeGauche: s * A.jambes, jambeDroite: -s * A.jambes, brasGauche: -s * A.bras, brasDroit: s * A.bras };
}
