// Mon lutteur, étape 7 (Corentin, 19/12/2026) : le badge du tag de Mon Club, aux deux couleurs du club, devant le pseudo.
// Le même partout : Mon lutteur, le profil, le menu, le classement et les amis (le tag des autres vient du serveur).
import { REGLES } from '../../moteur/config';
import { erreurTag, lireIdentiteClub, rangerTag, type IdentiteClub } from '../../moteur/identite-club';
import { S, echap } from './commun';

const I = REGLES.primeTime.lutteur.identite;

/** L'identité de mon club (lue une fois, ramenée dans les règles). */
export function monIdentite(): IdentiteClub {
  if (!S.collection.identiteClub) S.collection.identiteClub = lireIdentiteClub(undefined);
  return S.collection.identiteClub;
}

/** Un badge « [WBC] » aux couleurs données (fond, bord) ; rien si le tag est vide ou refusé. */
export function badgeTag(tag: string | undefined, couleurs: readonly string[] = I.couleursDepart): string {
  if (!tag || erreurTag(tag)) return '';
  const [fond, bord] = couleurs;
  // Texte clair sur un fond foncé, foncé sur un fond clair.
  const clair = /^#(f|e|d)/i.test(fond ?? '');
  return `<span class="tag-club" style="--tag-fond:${echap(fond ?? I.couleursDepart[0])};--tag-bord:${echap(bord ?? I.couleursDepart[1])};--tag-texte:${clair ? '#0b0e14' : '#fff'}">${echap(rangerTag(tag))}</span>`;
}

/** Mon badge (vide si je n'ai pas encore de tag). */
export const monBadge = () => { const id = monIdentite(); return badgeTag(id.tag, id.couleurs); };
