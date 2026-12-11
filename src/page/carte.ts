// La carte d'un lutteur : portrait, stats, actions et cadre selon la rareté.

import { ACTIONS, NIVEAUX, REGLES, coutAction, niveauCarte, nomLocal, type DefLutteur, type IdAction, type NiveauCarte, type Rarete } from '../moteur';
import { APPARENCE, COULEURS_NATION, PHOTOS_CARTES, portraitSVG } from './portrait';
import { EFFET_SPECIALE, ICONE, NOM_FAMILLE, effetAction } from './textes';
import { puissanceDe } from './ecrans/filtres';
import { faceSerie, recapHTML } from './carte-serie';
import { habillageClassique, serieDe, type IdStyle } from './series';

export const NOM_RARETE: Record<NiveauCarte, string> = {
  commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire', champion: 'Champion du Monde',
};
// Styles de carte d'un Champion du Monde (0 = cadre classique, puis 4 styles à débloquer).
export const STYLES_CARTE = ['Ceinture', 'Or massif', 'Nuit étoilée', 'Couleurs de la nation', 'Panthéon'];

// (29/11/2026) L'emblème dessiné de chaque style est remplacé par les coins et le tampon peints (ornementsStyle).

export const ORDRE_RARETE: Rarete[] = ['legendaire', 'epique', 'rare', 'commune'];
const GEMMES: Record<NiveauCarte, number> = { commune: 1, rare: 2, epique: 3, legendaire: 4, champion: 5 };

const echap = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let compteur = 0;

// ---------- Refonte visuelle v1, étape 2 (29/11/2026) : la nouvelle face de carte ----------
// Cadre de rareté peint (public/ui/cadres/<rareté>.webp, fenêtre transparente) posé sur l'illustration.
// Positions en % de la largeur (x) et de la hauteur (y) du cadre, recopiées de public/ui/cadres/gabarit.json :
// win = fenêtre de l'illustration, med = médaillon de puissance [centre x, centre y, diamètre en % de la
// largeur], nom = bandeau du nom, info = zone des stats, lab = étiquette de rareté. Tout le texte est en code.
type Boite = [number, number, number, number];
const GABARIT: Record<NiveauCarte, { win: Boite; med: [number, number, number]; nom: Boite; info: Boite; lab: Boite; etiquette: string }> = {
  commune: { win: [10.2, 89.8, 19.2, 57.3], med: [17, 11.8, 29], nom: [32, 90, 7, 17], info: [10, 90, 59, 85.5], lab: [21, 79, 86.5, 95.5], etiquette: '#2a1406' },
  rare: { win: [9.6, 90.8, 19.5, 57.9], med: [17.9, 12.1, 28], nom: [33.5, 90.5, 6.4, 17.5], info: [10, 90, 59.5, 85.5], lab: [21, 79, 86.5, 95.5], etiquette: '#1b2533' },
  epique: { win: [9.4, 90.7, 18.9, 57.9], med: [16.5, 11.1, 29], nom: [33, 90.5, 7, 16.8], info: [10, 90, 60, 84.5], lab: [21, 79, 86, 95], etiquette: '#ffffff' },
  legendaire: { win: [9.2, 91, 18.5, 57.2], med: [16, 11.1, 27.5], nom: [31, 91, 7, 16.5], info: [16, 84, 59.5, 85], lab: [21, 79, 86.5, 95.5], etiquette: '#3a2200' },
  champion: { win: [11.2, 88.7, 27.3, 61.4], med: [17.5, 19.5, 24.5], nom: [31, 90, 16.2, 24.6], info: [11, 89, 63, 85], lab: [22.6, 78.3, 86.5, 95.5], etiquette: '#3a2200' },
};
const RATIO_CADRE = 1484 / 1060; // hauteur / largeur des cadres
const IMAGES_UI = import.meta.env?.BASE_URL ?? './';
const boite = (b: Boite) => `left:${b[0]}%;top:${b[2]}%;width:${b[1] - b[0]}%;height:${b[3] - b[2]}%`;
// Couleur de la pastille de nation : ses couleurs (bandeau sombre lisible).
const COULEUR_FAMILLE: Record<string, string> = { attaque: '#ff8a5c', defense: '#7fd18b', contre: '#c79bff', feinte: '#ffd166', lutte: '#b3c3dc', souffle: '#b3c3dc' };

// La face de carte, grande (stats et actions) ou mini (nom, puissance, nation, rareté).
// `puissance` : note sur 100 calculée par l'ordinateur (null : pas de médaillon chiffré).
// Styles du Champion du Monde (29/11/2026) : le cadre reste le même ; chaque style débloqué ajoute ses
// coins (haut du cadre) et son tampon (bas droit de l'illustration), public/ui/styles/. « Couleurs de
// la nation » est en émail blanc : le jeu le teinte aux couleurs de la nation de la carte.
const FICHIER_STYLE = ['', 'or', 'nuit', 'nation', 'pantheon'];
function ornementsStyle(style: number, teinte: string): string {
  const f = FICHIER_STYLE[style];
  if (!f) return '';
  const img = (n: string, classe: string) => {
    const src = `${IMAGES_UI}ui/styles/${n}-${f}.webp`;
    return `<img class="${classe}" src="${src}" alt="" aria-hidden="true" decoding="async">${f === 'nation' ? `<span class="${classe} cf-teinte" style="--teinte:${teinte};-webkit-mask-image:url(${src});mask-image:url(${src})" aria-hidden="true"></span>` : ''}`;
  };
  return img('coins', 'cf-coins') + img('tampon', 'cf-tampon');
}

// Style de série posé sur une carte (branché par le jeu au démarrage : la collection du joueur).
let stylePose: (id: string) => IdStyle | null = () => null;
export function brancherStylesSerie(f: (id: string) => IdStyle | null) { stylePose = f; }

export function faceCarte(def: DefLutteur, niveau: NiveauCarte, opts: { mini?: boolean; puissance?: number | null; uid?: string; style?: number; recap?: boolean } = {}): string {
  // Séries (02/12/2026) : carte de la série Noël ou carte habillée d'un style : nouvelle mise en page.
  const st = stylePose(def.id);
  // Image stylisée d'un joueur (02/12/2026) : même mise en page que la série Noël, illustration sur toute la carte.
  // Cartes Créateur (Corentin, 05/12/2026) : même patron que les séries, thème « Creator Collection ».
  if (st || serieDe(def.id) === 'noel' || serieDe(def.id) === 'createurs' || serieDe(def.id) === 'marques' || serieDe(def.id) === 'beach' || serieDe(def.id) === 'ny' || habillageClassique(def.id) || PHOTOS_CARTES[def.id]?.pleine) return faceSerie(def, niveau, { mini: opts.mini, puissance: opts.puissance, style: st, uid: opts.uid, recap: opts.recap });
  const g = GABARIT[niveau];
  const uid = opts.uid ?? `f${compteur++}`;
  const col = COULEURS_NATION[def.nation];
  const r = (n: number) => `${n.toFixed(2)}cqw`;
  // Noms longs (audit B7, 30/11/2026) : la police rétrécit au lieu de couper le nom par « … ».
  const tailleNom = (nom: string, base: number, seuil: number) => (nom.length > seuil ? Math.max(base * 0.68, base * seuil / nom.length) : base);
  const med = `left:${g.med[0] - g.med[2] / 2}%;top:${g.med[1] - g.med[2] / 2 / RATIO_CADRE}%;width:${g.med[2]}%;height:${g.med[2] / RATIO_CADRE}%`;
  const stats = opts.mini ? '' : `
      <div class="cf-stats">
        <span><small>ENDURANCE</small><b>${String(Math.round(def.enduranceMax * 10) / 10).replace('.', ',')}</b></span>
        <span><small>FORCE</small><b>${def.force}</b></span>
        <span><small>RÉCUP.</small><b>${Math.round(def.recuperation * 100)} %</b></span>
      </div>
      <ul class="cf-actions">${def.actions.map((a) => `<li><i style="background:${COULEUR_FAMILLE[ACTIONS[a].famille] ?? '#b3c3dc'}"></i>${echap(nomLocal(def.nation, a))}</li>`).join('')}</ul>`;
  return `
    <div class="cf-face${opts.mini ? ' cf-mini' : ''}" data-rarete="${niveau}" style="--n1:${col.fond};--n2:${col.fond2}">
      <div class="cf-fenetre" style="${boite(g.win)}">${portraitSVG(def, uid, { niveau, scene: true })}</div>
      ${niveau === 'commune' ? '' : `<div class="cf-reflet" style="${boite(g.win)}" aria-hidden="true"></div>`}
      <img class="cf-cadre" src="${IMAGES_UI}ui/cadres/${niveau}.webp" alt="" aria-hidden="true" decoding="async">
      ${niveau === 'champion' && opts.style ? ornementsStyle(opts.style, col.fond) : ''}
      <div class="cf-nom" style="${boite(g.nom)};font-size:${r(tailleNom(def.nom, opts.mini ? 8.4 : 6.2, opts.mini ? 13 : 20))}">${echap(def.nom)}</div>
      <div class="cf-med" style="${med};font-size:${r(8.6)}"><img src="${IMAGES_UI}ui/icones/puissance.webp" alt="" aria-hidden="true">${opts.puissance ?? '·'}</div>
      <div class="cf-info${opts.mini ? ' cf-mini' : ''}" style="${boite(g.info)}">
        ${opts.mini && opts.recap !== false ? recapHTML(def, true) : `<div class="cf-ligne"><span class="cf-pays">${echap(def.origine)}</span>${opts.mini ? '' : `<span class="cf-style" style="font-size:${r(tailleNom(def.style, 3.6, 32))}">${echap(def.style)}</span>`}</div>`}
        ${stats}
      </div>
      <div class="cf-etiquette" style="${boite(g.lab)};color:${g.etiquette};font-size:${r(opts.mini ? 5.8 : niveau === 'champion' ? 3.6 : 4.4)}">${NOM_RARETE[niveau].toUpperCase()}</div>
    </div>`;
}

// opts : le grade et les étoiles de la carte du joueur (pour afficher déblocages et étoiles).
export function carteHTML(def: DefLutteur, bouton = '', opts: { grade?: number; etoiles?: Partial<Record<IdAction, number>>; style?: number; cadre?: { texte: string; division: string } | null } = {}): string {
  const grade = opts.grade ?? 1;
  // Rareté affichée : celle atteinte par fusion.
  const niveau = opts.grade ? niveauCarte(def, opts.grade) : def.niveau ?? def.rarete;
  const rang = NIVEAUX.indexOf(def.rarete);
  const et = opts.etoiles ?? {};
  const uid = `c${compteur++}`;
  const actions = def.actions.map((a) => {
    const f = ACTIONS[a].famille;
    const spe = f === def.familleSpeciale ? ' spe' : '';
    const etoiles = et[a] ? `<i class="etoiles-action">${'★'.repeat(et[a]!)}</i>` : '';
    return `<li class="${spe}"><span class="ico f-${f}">${ICONE[f]}</span><span>${echap(nomLocal(def.nation, a))}${etoiles}<small class="cl-effet">${effetAction(a)}</small></span><b>${coutAction(def, a)}</b></li>`;
  }).join('');
  // Refonte v1 (étape 2) : la face de carte peinte, puis la fiche détaillée dans un volet qui s'ouvre
  // en touchant la carte (actions avec coûts et effets, étoiles, déblocages, action spéciale).
  const pleine = APPARENCE[def.id]?.pleine;
  return `
    <article class="carte-l nouvelle${opts.cadre ? ` cadre-saison d-${opts.cadre.division}` : ''}" data-rarete="${niveau}" ${niveau === 'champion' && opts.style ? `data-style="${opts.style}"` : ''}>
      ${opts.cadre ? `<span class="ruban-saison">${opts.cadre.texte}</span>` : ''}
      <button type="button" class="cf-toucher" aria-label="${echap(def.nom)} : voir la fiche détaillée" data-fiche="${uid}">${faceCarte(def, niveau, { puissance: puissanceDe(def, niveau), uid: pleine ? `${uid}p` : uid, style: opts.style })}</button>
      <details class="cl-fiche" id="fiche-${uid}">
        <summary>Fiche détaillée · ${NOM_RARETE[niveau]} ${'◆'.repeat(GEMMES[niveau])}</summary>
        <p class="cl-style">${echap(def.style)}</p>
        <ul class="cl-actions">${actions}</ul>
        <p class="cl-deblocages">${def.deblocages.map((a, k) => `<span class="${k < rang + grade - 1 ? 'ouvert' : ''}">${NOM_RARETE[NIVEAUX[k + 1]]} : ${echap(nomLocal(def.nation, a))}</span>`).join('')}${def.actionChampion ? `<span class="${niveau === 'champion' ? 'ouvert' : ''} action-champion">★ Action de Champion : ${echap(nomLocal(def.nation, def.actionChampion))}</span>` : ''}</p>
        <p class="cl-spe"><b>★ Spéciale ${NOM_FAMILLE[def.familleSpeciale].toLowerCase()}</b> ${EFFET_SPECIALE[def.familleSpeciale]}
          Dès le tour ${REGLES.speciale.premierTour}, recharge ${REGLES.speciale.toursRecharge} tours.</p>
      </details>
      ${bouton ? `<div class="cl-boutons">${bouton}</div>` : ''}
    </article>`;
}

// Reflets holographiques qui suivent le doigt ou la souris (cartes épiques et légendaires).
// Ancien branchement des reflets, écran par écran : l'inclinaison est maintenant déléguée à tout le
// document (demarrerCartes) ; gardé sans effet pour ne pas toucher les écrans qui l'appellent.
export function activerReflets(_racine: ParentNode) {}

// Toucher une carte ouvre ou ferme sa fiche détaillée (un seul écouteur pour tout le jeu).
export function demarrerCartes() {
  document.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-fiche]');
    if (!b) return;
    const d = document.getElementById(`fiche-${b.dataset.fiche}`) as HTMLDetailsElement | null;
    if (d) d.open = !d.open;
  });
  // Inclinaison 3D des grandes cartes, où qu'elles soient affichées (écouteurs uniques, délégués).
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calme) return;
  let derniere: HTMLElement | null = null;
  document.addEventListener('pointermove', (ev) => {
    const c = (ev.target as HTMLElement).closest?.<HTMLElement>('.cf-face:not(.cf-mini)') ?? null;
    if (derniere && derniere !== c) derniere.style.transform = '';
    derniere = c;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width;
    const y = (ev.clientY - r.top) / r.height;
    c.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 14}deg)`;
  });
  document.addEventListener('pointerleave', () => { if (derniere) derniere.style.transform = ''; });
}
