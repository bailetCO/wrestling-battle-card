// La fiche d'un stand du Nexus WBC (Corentin, 16/12/2026), style « Minuit Doré » (GUIDE-DE-STYLE § 9) : un aperçu
// du mode (sur-titre or, nom, étiquette, cases de chiffres, texte), un seul bloc de choix du mode, puis le bouton
// d'action or. Règles : src/moteur/nexus.ts ; styles : src/page/nexus.css. Un mode « Bientôt » est grisé et n'ouvre rien.
import { REGLES } from '../../moteur/config';
import { imageStand, lancementNexus, modeDeDepart, modesDuStand, modesGlissants, standNexus, standOuvert, type Lancement } from '../../moteur/nexus';

const IMG = import.meta.env?.BASE_URL ?? './';
import { echap } from './commun';

export interface ActionsFiche {
  /** Ouvrir l'écran du mode choisi (`direct` : le classé cherche tout de suite un adversaire). */
  lancer: (l: { ecran: string; direct: boolean; titre: string; lance?: Lancement; arg?: string }) => void;
  /** L'administrateur ou l'aperçu d'essai : les modes réservés sont ouverts. */
  admin?: boolean;
  fermer: () => void;
  son: (quoi: 'clic' | 'pop') => void;
}

/** Le contenu de la fiche, pour le mode choisi. */
export function htmlFicheNexus(standId: string, choisi: string | null, admin = false): string {
  const s = standNexus(standId);
  if (!s) return '';
  const T = REGLES.hall.online.nexus.textes, modes = modesDuStand(standId, admin), ouvert = standOuvert(standId, admin);
  const pret = !!(choisi && lancementNexus(standId, choisi, admin));
  return `<div class="nx-lisere" aria-hidden="true"></div>
    <button type="button" class="nx-croix" data-nx-fermer aria-label="Fermer">✕</button>
    ${imageStand(standId) ? `<img class="nx-image" src="${IMG}ui/nexus/${echap(imageStand(standId)!)}.webp" alt="">` : ''}
    <div class="nx-tete"><div><p class="nx-sur">${echap(s.sur)}</p><h2 class="nx-nom">${echap(s.nom)}</h2></div>
    ${ouvert ? '' : `<span class="nx-bientot">${echap(T.bientot)}</span>`}</div>
    ${s.chiffres.length ? `<div class="nx-chiffres">${s.chiffres.map(([v, n]) => `<div><b>${echap(v)}</b><small>${echap(n)}</small></div>`).join('')}</div>` : ''}
    <p class="nx-texte">${echap(s.texte)}</p>
    ${modes.length > 1 ? `<div class="nx-modes${modesGlissants(modes.length) ? ' nx-glisse' : ''}" role="radiogroup" aria-label="Choisis ton mode">${modes.map((m) => `<button type="button" role="radio" class="nx-mode${m.pret ? '' : ' nx-gris'}" data-nx-mode="${echap(m.mode.id)}" aria-checked="${m.mode.id === choisi}">${echap(m.mode.titre)}${m.pret ? '' : `<small>${echap(T.bientot)}</small>`}</button>`).join('')}</div>` : ''}
    <button type="button" class="nx-entrer" data-nx-entrer ${pret ? '' : 'disabled'}>${echap(pret ? T.entrer : T.bientot)}</button>
    ${pret ? '' : `<p class="nx-note">${echap(T.bientotTexte)}</p>`}`;
}

/** Ouvre la fiche par-dessus le monde ; rend l'élément (retiré à la fermeture). */
export function ouvrirFicheNexus(parent: HTMLElement, standId: string, a: ActionsFiche): HTMLElement | null {
  const s = standNexus(standId);
  if (!s) return null;
  const voile = document.createElement('div');
  voile.className = 'nx-voile';
  const fiche = document.createElement('div');
  fiche.className = 'nx-fiche';
  fiche.setAttribute('role', 'dialog');
  fiche.setAttribute('aria-label', s.nom);
  voile.append(fiche);
  const admin = !!a.admin;
  let choisi = modeDeDepart(standId, admin);
  const fermer = () => { voile.remove(); a.fermer(); };
  const dessiner = () => {
    const glisse = fiche.querySelector<HTMLElement>('.nx-glisse')?.scrollLeft ?? 0;
    fiche.innerHTML = htmlFicheNexus(standId, choisi, admin);
    // Le menu glissant garde sa place quand la fiche se redessine.
    const menu = fiche.querySelector<HTMLElement>('.nx-glisse'); if (menu) menu.scrollLeft = glisse;
    fiche.querySelector('[data-nx-fermer]')?.addEventListener('click', () => { a.son('clic'); fermer(); });
    fiche.querySelectorAll<HTMLElement>('[data-nx-mode]').forEach((b) => b.addEventListener('click', () => { a.son('clic'); choisi = b.dataset.nxMode ?? choisi; dessiner(); }));
    fiche.querySelector('[data-nx-entrer]')?.addEventListener('click', () => {
      const l = choisi ? lancementNexus(standId, choisi, admin) : null;
      if (!l) return; // « Bientôt » : rien ne s'ouvre
      a.son('pop');
      voile.remove();
      a.lancer(l);
    });
  };
  voile.addEventListener('click', (e) => { if (e.target === voile) fermer(); });
  dessiner();
  parent.append(voile);
  return voile;
}
