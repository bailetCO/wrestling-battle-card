// Mes stats et badges (0.93.0) : affichage commun au profil et à la fiche d'un ami. Logique : ../stats-joueur.ts.
import { BADGES, type StatsPubliques } from '../stats-joueur';
import { DIVISIONS } from '../classement';
import { LUTTEURS, trouverLutteur } from '../../moteur';
import { ICONE_DIVISION } from './classement';
import { echap } from './commun';

const BASE = import.meta.env?.BASE_URL ?? './';
const nomCarte = (id: string | null) => { if (!id) return '—'; try { return trouverLutteur(id).nom; } catch { return '—'; } };

export function blocStats(s: StatsPubliques, titre = 'Mes stats'): string {
  const div = DIVISIONS[s.dm];
  const t = (nom: string, val: string) => `<div><small>${nom}</small><b>${val}</b></div>`;
  return `<section class="bloc pf-mes-stats"><h2>${echap(titre)}</h2><div class="grille-stats">
    ${t('Victoires', String(s.v))}
    ${t('🔥 Série actuelle', String(s.s))}
    ${t('Meilleure série', String(s.ms))}
    ${t('Cartes trouvées', `${s.ca}/${LUTTEURS.length}`)}
    ${t('Division max', `${ICONE_DIVISION[div?.id ?? ''] ?? ''} ${echap(div?.nom ?? '—')}`)}
    ${t('Carte préférée', echap(nomCarte(s.cp)))}
  </div></section>`;
}

// Badges gagnés en couleur, les autres en gris ; toucher un badge montre comment l'obtenir.
export function blocBadges(gagnes: string[], titre = 'Badges'): string {
  const ok = new Set(gagnes);
  return `<section class="bloc pf-badges"><h2>${echap(titre)} <small>${BADGES.filter((b) => ok.has(b.id)).length}/${BADGES.length}</small></h2>
    <div class="grille-badges">${BADGES.map((b) => `<button type="button" class="badge-profil${ok.has(b.id) ? '' : ' off'}" data-badge="${b.id}" title="${echap(b.nom)}">
      <img src="${BASE}ui/${b.ico}.webp" alt="" width="48" height="48"><span>${echap(b.nom)}</span></button>`).join('')}</div>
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
