// Les sons du Tapis Libre (Corentin, 17/12/2026) : ce qu'on entend pour chaque événement du combat. Règles seules, sans
// affichage : la page (src/page/tapis-libre/jeu.ts) joue les sons nommés ici avec src/page/son.ts. Corentin a choisi : le sifflet
// de l'arbitre, les impacts et les chutes, le public ; la musique suit le réglage « Musique » du joueur (active par défaut).
import { niveauEffet, type Evenement, type Qui } from './tapis-libre';

export type SonTapis = 'sifflet' | 'action' | 'marque' | 'encaisse' | 'bloque' | 'rate' | 'tombe' | 'foule' | 'periode';
/** Un son à jouer, `apres` secondes plus tard (0 : tout de suite). */
export interface SonJoue { nom: SonTapis; apres: number }

/** Les annonces qui ont leur son. */
const ANNONCES: Record<string, SonTapis> = { 'Raté': 'rate', 'Dans le vide': 'rate', 'Passivité': 'sifflet', 'Fuite du tapis': 'sifflet', 'Tombé !': 'tombe',
  'En danger !': 'foule', 'Mort subite': 'periode', 'Point en or': 'periode' };

/** Les sons des événements d'un pas de combat, pour le joueur `moi` (ses points sonnent clair, ceux qu'il encaisse sonnent lourd). */
export function sonsDe(ev: readonly Evenement[], moi: Qui = 0): SonJoue[] {
  const s: SonJoue[] = [];
  const un = (nom: SonTapis, apres = 0) => { if (!s.some((x) => x.nom === nom)) s.push({ nom, apres }); };
  for (const x of ev) {
    // Le sifflet de l'arbitre : il fait signe de lutter, il arrête le combat (sortie, retour au centre), il siffle la fin.
    if (x.type === 'signal' || x.type === 'centre' || x.type === 'fin') un('sifflet');
    // Une prise part : le souffle de l'attaque ; arrêtée par le défenseur, le choc sourd.
    else if (x.type === 'scene') un(x.sous === 'bloquee' || x.sous === 'ecrasee' ? 'bloque' : 'action');
    else if (x.type === 'points') {
      const n = niveauEffet(x.n ?? 0, x.texte ?? '');
      un(x.qui === moi ? 'marque' : 'encaisse');
      if (n >= 2) un('foule', 0.15); // le public réagit aux belles prises (4 points, contre, grande prise)
      if (n >= 3) un('tombe');
    } else if (x.type === 'annonce') {
      if (x.texte === 'Plaqué !') un(x.qui === moi ? 'marque' : 'encaisse'); // sans point, mais le geste est réussi
      const a = ANNONCES[x.texte ?? ''];
      if (a) un(a);
      if (x.texte === 'Tombé !') un('foule', 0.15);
      if (/^\d+e période$/.test(x.texte ?? '')) un('periode'); // la cloche d'une nouvelle période
    }
  }
  return s;
}
