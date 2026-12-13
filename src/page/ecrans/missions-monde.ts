// Les missions à l'écran (guidage « comme Pokémon », Corentin, 12/12/2026 ; règles : src/moteur/missions.ts ; textes :
// MOTS_MISSIONS ; styles : src/page/montre.css). La même liste dans la montre (onglet « Missions ») et au Tableau des
// quêtes (QCM de Corentin du 12/12/2026 : « les deux ») : la mission principale (étoile dorée, « Y aller »), les quêtes
// secondaires suivies (étoiles argentées, « Ne plus suivre ») et les autres (« Suivre »).
// L'écran du monde (monde.ts) prête ce qu'il faut par `brancherMissions`.
import { MOTS_MISSIONS, REGLES, nePlusSuivre, suivreMission, type EtatMissions, type Mission, type Pastille } from '../../moteur';
import { sauver } from '../collection';
import { jouer } from '../son';
import { S, echap } from './commun';

const T = MOTS_MISSIONS;

/** Ce que voit le joueur : la principale, les suivies, les autres disponibles, les pastilles. */
export interface VueMissions { principale: Mission; suivies: Mission[]; autres: Mission[]; dispo: Mission[]; pastilles: Pastille[] }

/** Ce que l'écran du monde prête aux missions. */
export interface HoteMissions {
  vue: () => VueMissions;
  /** « Y aller » : ferme la fenêtre et pose la flèche (avec son petit mot). */
  aller: (cible: string) => void;
  note: (texte: string) => void;
  /** La sauvegarde a changé : la bande du haut et les signes se mettent à jour. */
  rafraichir: () => void;
}
let hote: HoteMissions | null = null;
export function brancherMissions(h: HoteMissions): void { hote = h; }
export const vueMissions = (): VueMissions | null => hote?.vue() ?? null;
export const allerMission = (cible: string): void => hote?.aller(cible);

const etoile = (type: 'principale' | 'secondaire') => `<i class="mi-etoile mi-${type === 'principale' ? 'or' : 'argent'}" aria-hidden="true">★</i>`;
const aller = (m: Mission) => (m.cible ? `<button type="button" class="${m.type === 'principale' ? 'principal' : 'secondaire'}" data-mi-aller="${echap(m.cible)}">Y aller</button>` : '');

/** Le dessin de la liste (sans les gestes : `brancherGestesMissions`). */
export function dessinMissions(v: VueMissions): string {
  const p = v.principale;
  const carte = (m: Mission, bouton: string) => `<li class="mi-quete${m.rendre ? ' mi-rendre' : ''}">
      ${etoile('secondaire')}<span class="mi-texte"><b>${echap(m.titre)}</b><span>${echap(m.texte)}</span></span>
      <span class="mi-boutons">${aller(m)}${bouton}</span></li>`;
  return `<section class="mi-principale" aria-label="${T.principale}">
      <p class="mt-etiquette">${etoile('principale')} ${T.principale}</p>
      <h3>${echap(p.titre)}</h3>
      <p class="mt-texte">${echap(p.texte)}</p>
      ${aller(p)}
    </section>
    ${v.pastilles.length ? `<p class="mt-etiquette">${T.pastilles}</p><div class="mi-pastilles">${v.pastilles.map((x) => `<button type="button" class="mi-pastille mi-p-${x.id}" data-mi-aller="${echap(x.cible)}">${echap(x.court)}</button>`).join('')}</div>` : ''}
    <p class="mt-etiquette">${T.secondaires} (${v.suivies.length}/${REGLES.missions.suiviesMax})</p>
    <ul class="mi-liste">${v.suivies.map((m) => carte(m, `<button type="button" class="lien" data-mi-retirer="${echap(m.id)}">${T.nePlusSuivre}</button>`)).join('') || `<li class="note">${T.aucune}</li>`}</ul>
    ${v.autres.length ? `<p class="mt-etiquette">${T.autres}</p>
    <ul class="mi-liste mi-autres">${v.autres.map((m) => carte(m, `<button type="button" class="secondaire" data-mi-suivre="${echap(m.id)}">${T.suivre}</button>`)).join('')}</ul>` : ''}`;
}

const garder = (e: EtatMissions) => { S.collection.missions = e; sauver(S.collection); hote?.rafraichir(); };

/** Les gestes de la liste. `refaire` redessine la fenêtre qui la porte (après un choix). */
export function brancherGestesMissions(boite: HTMLElement, refaire: () => void): void {
  const sur = (sel: string, f: (b: HTMLElement) => void) => boite.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => f(b)));
  sur('[data-mi-aller]', (b) => hote?.aller(b.dataset.miAller!));
  sur('[data-mi-suivre]', (b) => {
    const v = hote?.vue();
    if (!v) return;
    const r = suivreMission(S.collection.missions, b.dataset.miSuivre!, v.dispo);
    if (r === 'plein') { hote?.note(T.plein.replace('{n}', String(REGLES.missions.suiviesMax))); return; }
    if (r === 'inconnue') return refaire();
    jouer('pop');
    garder(r);
    hote?.note(T.suivie.replace('{titre}', v.dispo.find((m) => m.id === b.dataset.miSuivre)?.titre ?? ''));
    refaire();
  });
  sur('[data-mi-retirer]', (b) => {
    const v = hote?.vue();
    if (!v) return;
    garder(nePlusSuivre(S.collection.missions, b.dataset.miRetirer!, v.dispo));
    hote?.note(T.retiree.replace('{titre}', v.dispo.find((m) => m.id === b.dataset.miRetirer)?.titre ?? ''));
    refaire();
  });
}
