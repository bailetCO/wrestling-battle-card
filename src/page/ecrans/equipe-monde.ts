// L'équipe du monde et les cartes à niveaux, ce qu'on voit (Corentin, 10/12/2026 ; règles : src/moteur/cartes-niveaux.ts,
// lien avec la sauvegarde : src/page/equipe-monde.ts) :
// - dans le sac à dos : le Coach du monde (ou Darius, qui tient la place) et les Lutteurs, chacun avec son niveau et
//   sa barre d'expérience ; un appui sur une place ouvre le choix d'une carte ;
// - à la fin d'un combat du monde : l'expérience gagnée par chacun ;
// - les explications derrière un « Comment ça marche ? ».
// Les cartes gardent leur patron habituel (mini-carte) : le niveau est une pastille posée dessus. Styles : préfixe `em-`.
import { REGLES, bonusCoach, estCarteCoach, trouverLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { niveauClub, sauver } from '../collection';
import { bonusMonde, contenuEquipeMonde, ficheCarteMonde, ficheCoachMonde, poserEquipeMonde, rareteMonde, reserveMonde, retirerEquipeMonde, type GainEquipeMonde } from '../equipe-monde';
import { jouer } from '../son';
import { miniCarteLutteur } from './club';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap, vignette } from './commun';
import { blocMonLutteur, fenetreMonLutteur, fenetreSkin, pastilleSkin } from './mon-lutteur';

const N = REGLES.cartesNiveaux;
interface Progres { niveau: number; fait: number; aFaire: number; max: boolean; plafond: number }

/** La barre d'expérience d'une carte (pleine à son plafond). */
export function barreNiveau(p: Progres): string {
  const part = p.max ? 100 : Math.max(0, Math.min(100, Math.round((p.fait / Math.max(1, p.aFaire)) * 100)));
  return `<span class="em-barre${p.max ? ' em-max' : ''}" role="img" aria-label="${p.max ? `Niveau le plus haut pour cette carte (${p.plafond})` : `Expérience : ${p.fait} sur ${p.aFaire}`}"><i style="width:${part}%"></i></span>`;
}
const pastilleNiveau = (p: Progres) => `<span class="em-niv" aria-label="Niveau ${p.niveau} sur ${p.plafond}"><small>niv.</small><b>${p.niveau}</b></span>`;

/** La petite carte d'un Lutteur (ou d'un Coach) du monde : sa carte habituelle, son niveau et sa barre d'expérience. */
export function miniNiveau(id: string): string {
  const l = trouverLutteur(id), r = rareteMonde(S.collection, id), p = ficheCarteMonde(S.collection, id);
  return `<span class="em-carte">${miniCarteLutteur(l, `Niv. ${p.niveau} / ${p.plafond}`, '', r)}${pastilleNiveau(p)}${barreNiveau(p)}</span>`;
}

/** Les sections « Mon coach » et « Mon équipe du monde » du sac à dos. */
export function htmlEquipeMonde(): string {
  const c = S.collection, k = contenuEquipeMonde(c), coach = ficheCoachMonde(c), b = bonusMonde(c);
  const prochain = coach.bonus >= N.coach.max ? 'bonus au plus haut' : `prochain bonus au niveau ${(Math.floor(coach.niveau / N.coach.tousLes) + 1) * N.coach.tousLes}`;
  const carteCoach = coach.carte
    ? `<span class="sac-place"><button data-em-place="coach" aria-label="Changer de coach : ${echap(coach.nom)}, niveau ${coach.niveau}">${miniNiveau(coach.carte)}</button>${pastilleSkin(coach.carte, true)}</span>`
    : `<button class="em-darius" data-em-place="coach" aria-label="Darius tient la place de coach, niveau ${coach.niveau} : choisir une carte Coach">
        <span class="vignette">${vignette(trouverLutteur(N.darius.carte), 'champion')}</span>${pastilleNiveau(coach)}${barreNiveau(coach)}</button>`;
  return `
    <h3 class="sac-titre">Mon coach <small class="em-role">au bord du tapis</small></h3>
    <div class="em-coach">${carteCoach}
      <p class="em-coach-texte"><b>${echap(coach.nom)} · niv. ${coach.niveau}</b>
        <span>${coach.darius ? echap(N.textes.darius) : 'Il ne lutte pas, il fait progresser l’équipe.'}</span>
        <span class="em-bonus">+${coach.bonus} % de Force pour l’équipe <small>(${prochain})</small></span></p></div>
    <h3 class="sac-titre sac-equipe"><span>Mon équipe du monde ${k.lutteurs.length} / ${k.lutteurs.length + k.vides}</span><span class="em-total">+${b.total} % de Force</span></h3>
    <div class="liste-recrues choix-lutteur em-liste">${k.lutteurs.map((id) => `<span class="sac-place"><button data-em-place="${echap(id)}" aria-label="Changer ${echap(trouverLutteur(id).nom)}, niveau ${ficheCarteMonde(c, id).niveau}">${miniNiveau(id)}</button>${pastilleSkin(id, true)}</span>`).join('')}${
      Array.from({ length: k.vides }, () => '<button class="place-vide" data-em-place="">+ Ajouter</button>').join('')}</div>
    <details class="em-aide"><summary>Comment ça marche ?</summary>
      <p>${echap(N.textes.aide)}</p><p>${echap(N.textes.coach)}</p>
      <p>Niveau le plus haut : ${(Object.keys(N.plafonds) as (keyof typeof N.plafonds)[]).map((r) => `${NOM_RARETE[r]} ${N.plafonds[r]}`).join(', ')}.</p>
      <p>Bonus de Force de l’équipe : +${b.equipe} % (bonus d’équipe, coach compris) et +${b.coach} % (niveau du coach).</p>
      <p>Cette équipe ne sert que dans le monde. Ton équipe des tournois et des combats en ligne se règle à part : sur le tapis de la Maison du club, bouton « ${echap(N.textes.tournois)} ».</p></details>`;
}

/** Branche les places de l'équipe du monde dans le sac. `retour` : rouvre le sac (avec un message). `texteRetour` : le bouton du choix. */
export function brancherEquipeMonde(f: HTMLElement, retour: (message?: string) => void, texteRetour = 'Retour au sac'): void {
  f.querySelectorAll<HTMLButtonElement>('[data-em-place]').forEach((b) => b.addEventListener('click', () => fenetreChoixMonde(b.dataset.emPlace === 'coach' ? 'coach' : b.dataset.emPlace || null, retour, texteRetour)));
}

/**
 * L'écran de l'équipe du monde, ouvert par le tapis « Mon équipe » du monde (Corentin, 10/12/2026 : le tapis ne règle
 * plus l'équipe des tournois). Mon lutteur, le Coach (ou Darius) et les Lutteurs, comme dans le sac à dos.
 * `tournois` : ouvre l'équipe des tournois (le tapis à cinq places), qui reste accessible d'ici.
 */
export function fenetreEquipeMondeTapis(tournois: () => void, message = ''): void {
  const ici = (m?: string) => fenetreEquipeMondeTapis(tournois, m ?? '');
  const f = ouvrirFenetre(`
    <h2>${echap(N.textes.titre)}</h2>
    <p class="note">${message ? `<b>${echap(message)}</b> ` : ''}${echap(N.textes.tapis)}</p>
    ${blocMonLutteur()}
    ${htmlEquipeMonde()}
    <button class="secondaire" data-em-tournois>${echap(N.textes.tournois)}</button>
    <button class="lien" data-em-fermer>Fermer</button>`, true);
  f.dataset.ecranEquipeMonde = '';
  f.querySelector('[data-em-fermer]')!.addEventListener('click', fermerFenetre);
  f.querySelector('[data-em-tournois]')!.addEventListener('click', () => { fermerFenetre(); tournois(); });
  f.querySelector('[data-ml-ouvrir]')?.addEventListener('click', () => fenetreMonLutteur(() => ici()));
  f.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach((b) => b.addEventListener('click', () => fenetreSkin(b.dataset.skin!, () => ici())));
  brancherEquipeMonde(f, ici, 'Retour à l’équipe');
}

/** Le choix d'une carte pour une place de l'équipe du monde (`'coach'`, une carte de l'équipe, ou null : place libre). */
function fenetreChoixMonde(place: 'coach' | string | null, retour: (message?: string) => void, texteRetour = 'Retour au sac'): void {
  const c = S.collection, ids = reserveMonde(c, place), k = contenuEquipeMonde(c), club = niveauClub(c) > 0;
  const occupee = place === 'coach' ? k.coach : place;
  const quoi = place === 'coach' ? (k.coach ? trouverLutteur(k.coach).nom : N.darius.nom) : place ? trouverLutteur(place).nom : 'la place libre';
  const vide = place === 'coach' ? 'Tu n’as pas encore de carte Coach (Coach David, Sensei Tony, Micka, Eric, Aldric ou Pedro). En attendant, Darius tient la place.'
    : club ? 'Aucun autre Lutteur disponible. Recrute d’abord à la Maison du club.' : 'Aucune autre carte pour l’instant.';
  const f = ouvrirFenetre(`
    <h2>${place === 'coach' ? 'Choisir mon coach' : 'Choisir un lutteur'}</h2>
    <p class="note">${ids.length ? `Qui prend la place de ${echap(quoi)} ? ${place === 'coach' ? 'Seules les cartes Coach peuvent s’asseoir au bord du tapis.' : 'Les cartes Coach ne luttent pas. Une personne, une seule place.'}` : vide}</p>
    <div class="liste-recrues choix-lutteur em-liste">${ids.map((id) => `<button data-em-choix="${echap(id)}" aria-label="Prendre ${echap(trouverLutteur(id).nom)}">${miniNiveau(id)}</button>`).join('')}</div>
    ${occupee ? `<button class="secondaire" data-em-retirer>${place === 'coach' ? 'Laisser la place à Darius' : `Retirer ${echap(quoi)} de l’équipe`}</button>` : ''}
    <button class="lien" data-em-retour>${echap(texteRetour)}</button>`, true);
  f.dataset.fenetreEquipeMonde = '';
  f.querySelector('[data-em-retour]')!.addEventListener('click', () => retour());
  f.querySelector('[data-em-retirer]')?.addEventListener('click', () => {
    retirerEquipeMonde(c, occupee!); sauver(c); jouer('pop');
    retour(place === 'coach' ? 'Darius reprend la place de coach.' : 'Carte retirée de l’équipe : elle garde son niveau.');
  });
  f.querySelectorAll<HTMLButtonElement>('[data-em-choix]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.emChoix!, refus = poserEquipeMonde(c, place, id);
    if (!refus) { sauver(c); jouer('pop'); }
    retour(refus ?? (estCarteCoach(id) ? `${trouverLutteur(id).nom} est ton coach.` : 'Équipe du monde changée.'));
  }));
}

/** L'expérience gagnée par l'équipe du monde, à la fin d'un combat du monde. */
export function blocGainsMonde(g: GainEquipeMonde | null): string {
  if (!g || !g.cartes.length) return '';
  const c = S.collection, coach = ficheCoachMonde(c);
  const ROLE = { lutte: 'a lutté', equipe: 'équipe', coach: 'coach' } as const;
  const lignes = g.cartes.map((x) => {
    const p = x.role === 'coach' ? coach : ficheCarteMonde(c, x.id), nom = x.darius ? N.darius.nom : trouverLutteur(x.id).nom;
    const monte = x.apres > x.avant, bonus = x.role === 'coach' && bonusCoach(x.apres) > bonusCoach(x.avant) ? ` · +${bonusCoach(x.apres)} % de Force pour l’équipe` : '';
    return `<li class="${monte ? 'em-monte' : ''}"><span class="em-g-nom"><b>${echap(nom)}</b><small>${ROLE[x.role]} · niv. ${x.apres}${monte ? ' ↑' : ''}${bonus}</small></span>${barreNiveau(p)}<span class="em-g-xp">${x.gain ? `+${x.gain}` : p.max ? 'max' : '+0'}</span></li>`;
  }).join('');
  return `<section class="booster em-gains" data-em-gains><h2>Expérience de l’équipe</h2><ul>${lignes}</ul>
    <p class="note">La carte qui lutte reçoit tout, les autres la moitié. Les cartes restées au Club : rien.</p></section>`;
}
