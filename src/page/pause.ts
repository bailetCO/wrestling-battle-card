// La Pause « Prime Time », la même dans tous les modes (Corentin, 17/12/2026 ; guide de style § 10 ; plan :
// docs/monde-ouvert/plan-menu-principal.md § 6). Reprendre · Réglages · Menu principal. Les choses propres au mode (carte,
// sac, quêtes) restent dans le mode ; seuls ses réglages entrent dans « Réglages ». Une seule Pause à la fois, et rien
// d'autre ne s'y empile : un réglage ferme la Pause avant d'ouvrir sa fenêtre.
import { REGLES } from '../moteur/config';
import { versionApercu } from './canal';
import { jouer } from './son';
import { echap } from './ecrans/commun';
import { fenetreReglagesSon } from './ecrans/reglages-son';
import { fenetreNotifications } from './ecrans/notifications';
import { fenetreCompte } from './ecrans/compte';
import { ouvrirMenuPrincipal } from './ecrans/menu-principal';
import { copierTexte } from './presse-papiers';

const T = REGLES.primeTime.pause;

export interface ChoixPause { nom: string; faire: () => void }
export interface OptionsPause {
  /** Le nom du mode, en titre (« Aventure », « Hall », « Tapis Libre »…). */
  mode: string;
  /** Une phrase sous le titre (« Le duel ne compte pas si tu le quittes. »). */
  phrase?: string;
  /** Appelée quand le joueur reprend (bouton Reprendre, ou fermeture sans autre choix). */
  reprendre?: () => void;
  /** Les réglages propres au mode, après le son, les notifications et le compte. */
  reglages?: ChoixPause[];
  /** Le retour vers le lieu d'où l'on vient (« Retour au stand »), en lien discret sous les trois boutons. */
  sortie?: ChoixPause;
  /** Ce que le mode doit arrêter avant le menu principal (le duel en ligne prévient l'adversaire…). */
  avantMenu?: () => void;
  /** Hors combat (le monde, le Hall) : « Réglages » mène à l'écran Réglages (#reglages, 19/12/2026) ; un mode qui a ses
   * propres réglages les garde dans le panneau, sous « Tous les réglages ». Absent (un combat) : le panneau du combat. */
  horsCombat?: boolean;
  /** Le diagnostic de l'administrateur (lot F2.1d, 22/12/2026) : seulement si la porte est ouverte (src/page/perf-admin.ts).
   *  Une page DANS la Pause (Réglages › Diagnostic), pas une fenêtre : elle tourne avec la Pause quand le téléphone est debout,
   *  et la toucher ne ferme pas la Pause. */
  diagnostic?: DiagnosticPause;
  /** La Pause s'ouvre directement sur la page Diagnostic (lot F2.2b : la fin de la séquence de mesure, pour copier son bilan). */
  surDiagnostic?: boolean;
}
export interface DiagnosticPause {
  /** Le texte à copier, calculé au moment où on l'affiche. */
  texte: () => string;
  /** L'interrupteur du compteur (gardé sur ce téléphone). */
  allume: () => boolean;
  regler: (oui: boolean) => void;
  /** Lance la séquence de mesure de 90 s (lot F2.2b) : la Pause se ferme, la séquence part. Absent : pas de bouton. */
  mesurer?: () => void;
}

let ouverte: { el: HTMLElement; o: OptionsPause } | null = null;

export const pauseOuverte = (): boolean => !!ouverte;

/** Ferme la Pause sans rien faire d'autre (`reprendre` : le mode repart). */
export function fermerPause(reprendre = false): void {
  if (!ouverte) return;
  const { el, o } = ouverte;
  ouverte = null;
  el.remove();
  document.removeEventListener('keydown', clavier);
  if (reprendre) o.reprendre?.();
}
const clavier = (e: KeyboardEvent) => { if (e.key === 'Escape') { jouer('clic'); fermerPause(true); } };

/** L'écran Réglages en onglets (#reglages, Corentin, 19/12/2026) : la Pause se ferme, l'écran s'ouvre. */
export function ouvrirEcranReglages(): void { fermerPause(false); location.hash = REGLES.primeTime.reglagesEcran.adresse; }

/** Ouvre la Pause du mode. Une Pause déjà ouverte est remplacée (jamais deux à la fois). */
export function ouvrirPause(o: OptionsPause, reglagesSeuls = false): void {
  fermerPause(false);
  const el = document.createElement('div');
  el.className = 'pt-pause';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', `${T.titre} · ${o.mode}`);
  document.body.append(el);
  ouverte = { el, o };
  document.addEventListener('keydown', clavier);
  // Toucher le voile, à côté du panneau : on reprend.
  el.addEventListener('click', (e) => { if (e.target === el) { jouer('clic'); fermerPause(true); } });
  if (reglagesSeuls) dessinerReglages(el, o, true); else if (o.surDiagnostic && o.diagnostic) dessinerDiagnostic(el, o, false); else dessinerAccueil(el, o);
  jouer('pop');
}

function haut(o: OptionsPause, phrase = o.phrase): string {
  return `<div class="pt-pause-haut"><div class="pt-etiquettes"><span class="pt-vif">${echap(T.titre)}</span></div>
    <h2 class="pt-titre">${echap(o.mode)}</h2>${phrase ? `<p>${echap(phrase)}</p>` : ''}</div>`;
}

function dessinerAccueil(el: HTMLElement, o: OptionsPause): void {
  el.innerHTML = `<div class="pt-pause-panneau">${haut(o)}
    <button type="button" class="pt-gros vif" data-pause="reprendre">${echap(T.reprendre)}</button>
    <button type="button" class="pt-gros clair" data-pause="reglages">${echap(T.reglages)}</button>
    <button type="button" class="pt-gros contour" data-pause="menu">${echap(T.menu)}</button>
    ${o.sortie ? `<button type="button" class="pt-sortie" data-pause="sortie">${echap(o.sortie.nom)}</button>` : ''}
  </div>`;
  const choix = (q: string) => el.querySelector<HTMLElement>(`[data-pause="${q}"]`);
  choix('reprendre')!.addEventListener('click', () => { jouer('clic'); fermerPause(true); });
  choix('reglages')!.addEventListener('click', () => {
    jouer('clic');
    // Hors combat : l'écran Réglages (les réglages du mode, s'il en a, restent dans le panneau sous « Tous les réglages »).
    if (o.horsCombat && !o.reglages?.length) return ouvrirEcranReglages();
    dessinerReglages(el, o);
  });
  choix('menu')!.addEventListener('click', () => {
    jouer('clic');
    fermerPause(false);
    o.avantMenu?.();
    ouvrirMenuPrincipal();
  });
  choix('sortie')?.addEventListener('click', () => { jouer('clic'); fermerPause(false); o.sortie!.faire(); });
  choix('reprendre')!.focus({ preventScroll: true });
}

function dessinerReglages(el: HTMLElement, o: OptionsPause, seuls = false): void {
  // Les réglages communs ouvrent une fenêtre du jeu : le mode repart quand elle se ferme. Ceux du mode s'en chargent eux-mêmes.
  const commun = (f: () => unknown): (() => void) => () => { void f(); reprendreApres(o); };
  const communs: ChoixPause[] = [
    { nom: T.son, faire: commun(fenetreReglagesSon) },
    { nom: T.notifications, faire: commun(() => fenetreNotifications()) },
    ...(versionApercu ? [] : [{ nom: T.compte, faire: commun(() => fenetreCompte()) }]),
  ];
  const tous = o.horsCombat ? [{ nom: REGLES.primeTime.reglagesEcran.tous, faire: ouvrirEcranReglages }, ...(o.reglages ?? [])] : [...communs, ...(o.reglages ?? [])];
  el.innerHTML = `<div class="pt-pause-panneau">${seuls ? haut({ mode: T.reglages }) : haut(o, T.reglages)}
    <div class="pt-liste">${tous.map((c, i) => `<button type="button" data-reglage="${i}">${echap(c.nom)}</button>`).join('')}${o.diagnostic ? `<button type="button" data-pause="diagnostic">${echap(T.diagnostic.titre)}</button>` : ''}</div>
    <button type="button" class="pt-retour" data-pause="retour">${echap(T.retour)}</button>
  </div>`;
  el.querySelectorAll<HTMLElement>('[data-reglage]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    const c = tous[Number(b.dataset.reglage)];
    // Une seule couche : la Pause se ferme, la fenêtre du réglage s'ouvre ; le mode reste figé tant qu'elle est là.
    fermerPause(false);
    c?.faire();
  }));
  // Le diagnostic reste DANS la Pause (une page de plus, pas une fenêtre : la Pause ne se ferme pas).
  el.querySelector('[data-pause="diagnostic"]')?.addEventListener('click', () => { jouer('clic'); dessinerDiagnostic(el, o, seuls); });
  el.querySelector('[data-pause="retour"]')!.addEventListener('click', () => { jouer('clic'); if (seuls) fermerPause(true); else dessinerAccueil(el, o); });
}

/** La page « Diagnostic » de la Pause (administrateur, lot F2.1d) : l'interrupteur du compteur, le texte, Copier (et Partager
 *  si le téléphone sait le faire). Le texte est préparé AVANT le toucher : Safari refuse une copie faite après une attente. */
function dessinerDiagnostic(el: HTMLElement, o: OptionsPause, seuls: boolean): void {
  const d = o.diagnostic!, D = T.diagnostic, texte = d.texte(), partage = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  el.innerHTML = `<div class="pt-pause-panneau pt-diagnostic">${haut({ mode: D.titre }, D.phrase)}
    <button type="button" class="pt-gros clair" data-diag="interrupteur" aria-pressed="${d.allume()}">${echap(d.allume() ? D.allume : D.eteint)}</button>
    <p>${echap(D.effet)}</p>
    ${d.mesurer ? `<button type="button" class="pt-gros contour" data-diag="mesurer">${echap(D.mesurer)}</button><p>${echap(D.mesurerPhrase)}</p>` : ''}
    <textarea class="pt-diag-texte" readonly rows="8" aria-label="${echap(D.titre)}">${echap(texte)}</textarea>
    <button type="button" class="pt-gros vif" data-diag="copier">${echap(D.copier)}</button>
    ${partage ? `<button type="button" class="pt-gros contour" data-diag="partager">${echap(D.partager)}</button>` : ''}
    <p class="pt-diag-etat" aria-live="polite"></p>
    <button type="button" class="pt-retour" data-pause="retour">${echap(T.retour)}</button>
  </div>`;
  const etat = el.querySelector<HTMLElement>('.pt-diag-etat')!, zone = el.querySelector<HTMLTextAreaElement>('.pt-diag-texte')!;
  el.querySelector('[data-diag="interrupteur"]')!.addEventListener('click', () => { jouer('clic'); d.regler(!d.allume()); dessinerDiagnostic(el, o, seuls); });
  el.querySelector('[data-diag="copier"]')!.addEventListener('click', () => {
    jouer('clic');
    void copierTexte(texte).then((ok) => { etat.textContent = ok ? D.copie : D.refuse; if (!ok) { zone.focus(); zone.select(); } });
  });
  // La séquence de mesure : la Pause se ferme sans « Reprendre » (la séquence remet elle-même le combat en route).
  el.querySelector('[data-diag="mesurer"]')?.addEventListener('click', () => { jouer('clic'); const m = d.mesurer!; fermerPause(false); m(); });
  el.querySelector('[data-diag="partager"]')?.addEventListener('click', () => { jouer('clic'); void navigator.share({ text: texte }).catch(() => undefined); });
  // Toucher le texte le sélectionne en entier (le repli quand la copie est refusée).
  zone.addEventListener('focus', () => zone.select());
  el.querySelector('[data-pause="retour"]')!.addEventListener('click', () => { jouer('clic'); dessinerReglages(el, o, seuls); });
}

/** Le mode repart quand la fenêtre du réglage (posée sur la page) s'est refermée et que rien d'autre ne couvre l'écran. */
const fenetreLa = () => !!document.querySelector('body > .voile, body > .scene-dialogue, body > .pt-pause');
function reprendreApres(o: OptionsPause): void {
  if (!o.reprendre) return;
  let vue = fenetreLa();
  const veille = new MutationObserver(() => {
    const la = fenetreLa();
    if (la) { vue = true; return; }
    if (!vue) return;
    veille.disconnect();
    o.reprendre?.();
  });
  veille.observe(document.body, { childList: true });
}
