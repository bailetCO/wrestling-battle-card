// Les actions rapides d'un bâtiment du Nexus WBC (Corentin, 17/12/2026), style « Minuit Doré » (GUIDE-DE-STYLE § 9) :
// sur-titre or, nom du bâtiment, les essentielles, puis « Utilisées récemment » (avec « il y a 2 h »), et le bouton or
// « Entrer ». Règles : src/moteur/nexus-interieurs.ts ; styles : src/page/nexus.css.
import { REGLES } from '../../moteur/config';
import { actionsRapides, ilYa, salleNexus, type ActionNexus, type RecentsNexus } from '../../moteur/nexus-interieurs';
import { echap } from './commun';

export interface ActionsRapides {
  /** Faire l'action choisie (la fenêtre est déjà retirée). */
  agir: (a: ActionNexus) => void;
  entrer: () => void;
  fermer: () => void;
  son: (quoi: 'clic' | 'pop') => void;
}

// Les pictogrammes (traits sombres sur le rond d'or), dessinés sur 24 × 24.
const PICTOS: Record<string, string> = {
  objets: 'M7 9h10l-1 11H8zM9 9V7a3 3 0 0 1 6 0v2',
  pieces: 'M12 4a8 8 0 1 0 0.01 0zM12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4',
  mercato: 'M5 9h12l-3-3M19 15H7l3 3',
  boosters: 'M7 5h8v14H7zM11 3h8v14',
  offre: 'M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z',
  buffs: 'M13 3L6 13h5l-1 8 7-10h-5z',
  tenues: 'M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z',
  perso: 'M12 4a3.5 3.5 0 1 0 0.01 0zM5 20a7 7 0 0 1 14 0',
  skins: 'M4 12a8 7 0 0 1 16 0zM4 12l8 8 8-8M9 12l3 8 3-8',
  son: 'M4 10h4l5-4v12l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
  compte: 'M4 6h16v12H4zM9 10a2 2 0 1 0 0.01 0zM6.5 16a2.5 2.5 0 0 1 5 0M14 10h4M14 13h3',
  notifs: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4',
  vue: 'M4 8h11v9H4zM15 11l5-3v9l-5-3',
  club: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  equipe: 'M8 7a2.5 2.5 0 1 0 0.01 0zM16 7a2.5 2.5 0 1 0 0.01 0zM3 19a5 5 0 0 1 10 0M11 19a5 5 0 0 1 10 0',
  paliers: 'M4 20h5v-5h5v-5h5V5',
};
const picto = (id: string) => `<span class="nxr-picto" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${PICTOS[id] ?? PICTOS.offre}"/></svg></span>`;
const tuile = (a: ActionNexus, ligne: string) =>
  `<button type="button" class="nxr-tuile" data-nxr-action="${echap(a.id)}">${picto(a.icone)}<span class="nxr-mots"><b>${echap(a.nom)}</b><small>${echap(ligne)}</small></span><span class="nxr-fleche" aria-hidden="true">›</span></button>`;

/** Le contenu du panneau, pour ce bâtiment. */
export function htmlActionsRapides(batiment: string, nom: string, etat: RecentsNexus | undefined, maintenant: number, verbe: string): string {
  const M = REGLES.hall.online.nexus.interieurs.mots, r = actionsRapides(batiment, etat);
  return `<div class="nx-lisere" aria-hidden="true"></div>
    <button type="button" class="nx-croix" data-nx-fermer aria-label="Fermer">✕</button>
    <div class="nx-tete"><div><p class="nx-sur">${echap(M.sur)}</p><h2 class="nx-nom">${echap(nom)}</h2></div></div>
    <p class="nxr-titre">${echap(M.essentiels)}</p>
    <div class="nxr-liste">${r.essentiels.map((a) => tuile(a, a.ligne)).join('')}</div>
    <p class="nxr-titre">${echap(M.recents)}</p>
    ${r.recents.length ? `<div class="nxr-liste">${r.recents.map((x) => tuile(x.action, ilYa(x.quand, maintenant))).join('')}</div>` : `<p class="nxr-vide">${echap(M.vide)}</p>`}
    <button type="button" class="nx-entrer" data-nxr-entrer>${echap(verbe)}</button>`;
}

/** Ouvre le panneau par-dessus le monde ; rend l'élément (retiré à la fermeture). */
export function ouvrirActionsRapides(parent: HTMLElement, batiment: string, nom: string, etat: RecentsNexus | undefined, verbe: string, a: ActionsRapides): HTMLElement | null {
  const s = salleNexus(batiment);
  if (!s) return null;
  const voile = document.createElement('div');
  voile.className = 'nx-voile';
  const fiche = document.createElement('div');
  fiche.className = 'nx-fiche nxr-fiche';
  fiche.setAttribute('role', 'dialog');
  fiche.setAttribute('aria-label', `${REGLES.hall.online.nexus.interieurs.mots.sur} · ${nom}`);
  fiche.innerHTML = htmlActionsRapides(batiment, nom, etat, Date.now(), verbe);
  voile.append(fiche);
  const fermer = () => { voile.remove(); a.fermer(); };
  fiche.querySelector('[data-nx-fermer]')?.addEventListener('click', () => { a.son('clic'); fermer(); });
  fiche.querySelectorAll<HTMLElement>('[data-nxr-action]').forEach((b) => b.addEventListener('click', () => {
    const action = s.actions.find((x) => x.id === b.dataset.nxrAction);
    if (!action) return;
    a.son('clic');
    voile.remove();
    a.agir(action);
  }));
  fiche.querySelector('[data-nxr-entrer]')?.addEventListener('click', () => { a.son('pop'); voile.remove(); a.entrer(); });
  voile.addEventListener('click', (e) => { if (e.target === voile) fermer(); });
  parent.append(voile);
  return voile;
}
