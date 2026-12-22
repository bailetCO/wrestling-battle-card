// WBC-10 (Corentin, 22/12/2026, choix a) : à l'ouverture du jeu, un seul message d'accueil.
// - Un message n'ouvre que sur un écran vraiment libre : aucune fenêtre, aucune scène, ni la fenêtre « Rafraîchir » (ni les
//   autres blocages, comme « Jeu ouvert ailleurs »), ni l'écran de chargement. Avant, l'annonce de la bêta s'ouvrait sous
//   « Rafraîchir », comptait comme vue, et le joueur ne la lisait jamais.
// - Une seule fenêtre d'accueil par ouverture (l'annonce de la bêta, « Bon retour » en fenêtre, la décision sur la photo) : la
//   première venue passe, les autres attendent la prochaine ouverture du jeu. « Débloqué ! » tombé pendant l'ouverture compte
//   comme elle ; ensuite (le joueur a quitté le menu, ou 45 s ont passé : il joue peut-être au tapis lancé du menu, sans changer
//   d'adresse), il passe dès que l'écran est libre, comme avant.
// - Pendant l'ouverture, les petites bulles (« Bon retour », abandon compté, invitation…) passent après les fenêtres, une par une.
// Sans import : testable avec un faux document.

/** Ce qui occupe l'écran. */
export const OCCUPE = '.voile, .hall-voile, .scene-dialogue, .scene-traces, .revelation, .annonce-evt, .blocage-appareil, .monde-presentoir, body > .scene-montre, #chargement';

type Doc = Pick<Document, 'querySelector'>;
const doc = (): Doc | undefined => (typeof document === 'undefined' ? undefined : document);

/** Rien n'est à l'écran par-dessus le jeu. */
export const ecranLibre = (d: Doc | undefined = doc()): boolean => !d || !d.querySelector(OCCUPE);

/** L'ouverture dure au plus ce temps (le joueur qui lutte depuis le menu ne change pas d'adresse). */
export const OUVERTURE_MS = 45_000;
let prise: string | null = null, ouverte = true, debut = Date.now();

/** Une fenêtre d'accueil : la première qui la demande l'a (et la garde si elle redemande) ; les autres attendent la prochaine ouverture. */
export function fenetreAccueil(nom: string): boolean {
  if (prise !== null && prise !== nom) return false;
  prise = nom;
  return true;
}

/** Un message du jeu qui peut aussi tomber à l'ouverture (« Débloqué ! ») : pendant l'ouverture, il compte comme la fenêtre
 *  d'accueil ; ensuite, il passe toujours. */
export const messageDuJeu = (nom: string, maintenant = Date.now()): boolean => !pendantOuverture(maintenant) || fenetreAccueil(nom);

/** L'ouverture est finie quand le joueur quitte le menu (navigation.ts). */
export function finirOuverture(): void { ouverte = false; }
export const pendantOuverture = (maintenant = Date.now()): boolean => ouverte && maintenant - debut < OUVERTURE_MS;

// ---------- Les bulles de l'ouverture : après les fenêtres, une par une ----------
const file: (() => void)[] = [];
let minuteur: ReturnType<typeof setTimeout> | null = null;
const ATTENTE_MS = 500;

function passer(d: Doc | undefined = doc()): void {
  minuteur = null;
  if (!file.length) return;
  if (!ecranLibre(d) || d?.querySelector('.bulle-histoire')) { minuteur = setTimeout(() => passer(), ATTENTE_MS); return; }
  file.shift()!();
  if (file.length) minuteur = setTimeout(() => passer(), ATTENTE_MS);
}

/** Montre une bulle : tout de suite après l'ouverture ; pendant l'ouverture, quand l'écran est libre et la bulle d'avant partie. */
export function bulleAccueil(montrer: () => void): void {
  if (!pendantOuverture()) { montrer(); return; }
  file.push(montrer);
  if (minuteur === null) passer();
}

/** Pour les essais : tout remettre comme au lancement. */
export function reinitialiserAccueil(): void {
  prise = null; ouverte = true; debut = Date.now(); file.length = 0;
  if (minuteur !== null) clearTimeout(minuteur);
  minuteur = null;
}
