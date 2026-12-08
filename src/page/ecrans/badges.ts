// Mes stats et badges (0.93.0) : affichage commun au profil et à la fiche d'un ami. Logique : ../stats-joueur.ts.
import { beachVisible } from '../beach';
import { BADGES, prochainBadge, type StatsPubliques } from '../stats-joueur';
import { DIVISIONS } from '../classement';
import { trouverLutteur } from '../../moteur';
import { cartesATrouver } from '../collection';
import { marquesVisibles } from '../marques';
import { jourDe } from '../club';
import { estAdmin } from '../dev';
import { echap } from './commun';

const BASE = import.meta.env?.BASE_URL ?? './';
// Icône de la série (provisoire : l'insigne « combo » en attendant la flamme de la planche G1).
const ICO_SERIE = 'insignes/combo';
const nomCarte = (id: string | null) => { if (!id) return '—'; try { return trouverLutteur(id).nom; } catch { return '—'; } };

// Audit du 05/12/2026 (fiche 5) : chaque chiffre devient un « trophée » (icône peinte à gauche, chiffre très gras).
export function blocStats(s: StatsPubliques, titre = 'Mes stats'): string {
  const div = DIVISIONS[s.dm];
  const t = (ico: string, nom: string, val: string) => `<div class="trophee"><img src="${BASE}ui/${ico}.webp" alt="" width="40" height="40"><span><b>${val}</b><small>${nom}</small></span></div>`;
  return `<section class="bloc pf-mes-stats"><h2><img class="titre-ico" src="${BASE}ui/icones/stats.webp" alt="" aria-hidden="true">${echap(titre)}</h2><div class="grille-stats trophees">
    ${t('icones/medaille', 'Victoires', String(s.v))}
    ${t(ICO_SERIE, 'Série actuelle', String(s.s))}
    ${t(ICO_SERIE, 'Meilleure série', String(s.ms))}
    ${t('icones/collection', 'Cartes trouvées', `${s.ca}/${cartesATrouver(marquesVisibles(jourDe(), estAdmin()), beachVisible(jourDe(), estAdmin())).length}`)}
    ${t(div ? `divisions/${div.id}` : 'icones/badge-division', 'Division max', echap(div?.nom ?? '—'))}
    ${t('icones/combat', 'Carte préférée', echap(nomCarte(s.cp)))}
  </div></section>`;
}

// Badges gagnés en couleur, les autres en gris ; toucher un badge montre comment l'obtenir.
export function blocBadges(gagnes: string[], titre = 'Badges', prochain: ReturnType<typeof prochainBadge> = null): string {
  const ok = new Set(gagnes);
  return `<section class="bloc pf-badges"><h2>${echap(titre)} <small>${BADGES.filter((b) => ok.has(b.id)).length}/${BADGES.length}</small></h2>
    <div class="grille-badges">${BADGES.map((b) => `<button type="button" class="badge-profil${ok.has(b.id) ? '' : ' off'}" data-badge="${b.id}" title="${echap(b.nom)}">
      <img src="${BASE}ui/${b.ico}.webp" alt="" width="48" height="48"><span>${echap(b.nom)}</span></button>`).join('')}</div>
    ${prochain ? `<div class="prochain-badge"><img src="${BASE}ui/${prochain.badge.ico}.webp" alt="" width="36" height="36"><span><small>Prochain badge : <b>${echap(prochain.badge.nom)}</b> · ${prochain.a}/${prochain.but}</small>
      <span class="pj-barre"><i style="width:${Math.round((prochain.a / prochain.but) * 100)}%"></i></span></span></div>` : ''}
    <p class="note badge-texte" aria-live="polite">Touche un badge pour savoir comment l'obtenir.</p></section>`;
}

export function brancherBadges(racine: ParentNode, gagnes: string[]) {
  const ok = new Set(gagnes);
  racine.querySelectorAll<HTMLElement>('[data-badge]').forEach((el) => el.addEventListener('click', () => {
    const b = BADGES.find((x) => x.id === el.dataset.badge);
    const txt = el.closest('.pf-badges')?.querySelector('.badge-texte');
    if (b && txt) txt.textContent = `${b.nom} : ${b.texte}${ok.has(b.id) ? ' ✔ Gagné !' : ''}`;
  }));
}
