// La carte d'un lutteur : portrait, stats, actions et cadre selon la rareté.

import { ACTIONS, NIVEAUX, REGLES, coutAction, niveauCarte, nomLocal, type DefLutteur, type IdAction, type NiveauCarte, type Rarete } from '../moteur';
import { APPARENCE, COULEURS_NATION, portraitSVG } from './portrait';
import { EFFET_SPECIALE, ICONE, NOM_FAMILLE, effetAction } from './textes';
import { puissanceDe } from './ecrans/filtres';

export const NOM_RARETE: Record<NiveauCarte, string> = {
  commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire', champion: 'Champion du Monde',
};
// Styles de carte d'un Champion du Monde (0 = cadre classique, puis 4 styles à débloquer).
export const STYLES_CARTE = ['Ceinture', 'Or massif', 'Nuit étoilée', 'Couleurs de la nation', 'Panthéon'];

// Emblème de chaque style, au premier plan d'une carte Champion du Monde : dessiné avec des
// dégradés métalliques, semi-transparent pour laisser voir la carte dessous.
// `u` rend les identifiants de dégradés uniques pour chaque carte affichée.
function emblemeSVG(style: number, u: string): string {
  const or = `url(#${u}or)`, rouge = `url(#${u}rouge)`, lune = `url(#${u}lune)`, marbre = `url(#${u}marbre)`;
  const defs = `<defs>
    <linearGradient id="${u}or" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff7cf"/><stop offset=".35" stop-color="#ffd76a"/>
      <stop offset=".6" stop-color="#b8860b"/><stop offset="1" stop-color="#ffe9a0"/></linearGradient>
    <linearGradient id="${u}rouge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff5a6e"/><stop offset="1" stop-color="#8e0a1e"/></linearGradient>
    <radialGradient id="${u}lune" cx=".35" cy=".35" r=".8">
      <stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffe38a"/><stop offset="1" stop-color="#c99a2e"/></radialGradient>
    <linearGradient id="${u}marbre" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e8e6f2"/><stop offset="1" stop-color="#b9b6cc"/></linearGradient>
  </defs>`;
  const etoile = (x: number, y: number, r: number, fill: string) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      return `${(x + rr * Math.cos(ang)).toFixed(1)},${(y + rr * Math.sin(ang)).toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="${fill}"/>`;
  };
  const trait = 'stroke="#2a1a00" stroke-opacity=".55" stroke-width="1.5"';
  const dessins = [
    // Ceinture de champion : sangle de cuir, plaques dorées, pierre rouge et étoile.
    `<rect x="2" y="41" width="96" height="18" rx="5" fill="#1b1b22" ${trait}/>
     <path d="M2 45h96M2 55h96" stroke="#ffd76a" stroke-opacity=".5" stroke-dasharray="2 3"/>
     <rect x="8" y="35" width="18" height="30" rx="5" fill="${or}" ${trait}/>
     <rect x="74" y="35" width="18" height="30" rx="5" fill="${or}" ${trait}/>
     <ellipse cx="50" cy="50" rx="26" ry="23" fill="${or}" ${trait}/>
     <ellipse cx="50" cy="50" rx="18" ry="16" fill="${rouge}" ${trait}/>
     ${etoile(50, 50, 11, or)}
     <ellipse cx="42" cy="38" rx="8" ry="3" fill="#fff" opacity=".55"/>`,
    // Or : médaille d'or, ruban rouge, couronne de laurier et « 1 ».
    `<path d="M28 2h16l10 34H38z" fill="${rouge}" ${trait}/><path d="M72 2H56L46 36h16z" fill="${rouge}" ${trait}/>
     <path d="M34 2h4l9 32h-4z M62 2h4l-9 32h-4z" fill="#fff" opacity=".7"/>
     <circle cx="50" cy="64" r="32" fill="${or}" ${trait}/>
     <circle cx="50" cy="64" r="24" fill="none" stroke="#7a5a00" stroke-opacity=".6" stroke-width="2"/>
     ${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${33 + k * 0.5}" cy="${78 - k * 7}" rx="5" ry="2.4" transform="rotate(${-60 + k * 12} ${33 + k * 0.5} ${78 - k * 7})" fill="#7a5a00" opacity=".55"/>
       <ellipse cx="${67 - k * 0.5}" cy="${78 - k * 7}" rx="5" ry="2.4" transform="rotate(${60 - k * 12} ${67 - k * 0.5} ${78 - k * 7})" fill="#7a5a00" opacity=".55"/>`).join('')}
     <text x="50" y="74" text-anchor="middle" font-size="26" font-weight="800" fill="#7a5a00" fill-opacity=".75" font-family="Georgia, serif">1</text>
     <path d="M30 50a24 24 0 0 1 22-14" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`,
    // Nuit étoilée : lune dorée avec cratères, entourée d'étoiles.
    `<path d="M60 12a38 38 0 1 0 30 60A32 32 0 1 1 60 12z" fill="${lune}" ${trait}/>
     <circle cx="34" cy="48" r="4" fill="#c99a2e" opacity=".5"/><circle cx="44" cy="72" r="6" fill="#c99a2e" opacity=".45"/><circle cx="28" cy="66" r="2.5" fill="#c99a2e" opacity=".5"/>
     ${etoile(80, 20, 8, or)}${etoile(92, 46, 5, '#fffbe6')}${etoile(70, 6, 4, '#fffbe6')}${etoile(86, 82, 4, or)}`,
    // Couleurs de la nation : drapeau flottant sur un mât doré.
    `<rect x="13" y="12" width="5" height="84" rx="2" fill="${or}" ${trait}/>
     <circle cx="15.5" cy="9" r="5" fill="${or}" ${trait}/>
     <path d="M18 16c14-8 26 8 40 0s24-6 36 0v44c-12-6-22-8-36 0s-26-8-40 0z" fill="var(--n1)" ${trait}/>
     <path d="M18 31c14-8 26 8 40 0s24-6 36 0v14c-12-6-22-8-36 0s-26-8-40 0z" fill="var(--n2)"/>
     <path d="M18 16c14-8 26 8 40 0s24-6 36 0v44c-12-6-22-8-36 0s-26-8-40 0z" fill="url(#${u}pli)" opacity=".5"/>
     <defs><linearGradient id="${u}pli" x1="0" y1="0" x2="1" y2="0">
       <stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".3" stop-color="#fff" stop-opacity=".5"/>
       <stop offset=".5" stop-color="#000" stop-opacity=".3"/><stop offset=".75" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>`,
    // Panthéon : temple de marbre, fronton doré, colonnes cannelées, marches.
    `<path d="M50 6L4 30h92z" fill="${or}" ${trait}/>
     <path d="M50 13L20 27h60z" fill="#fff" opacity=".35"/>
     <rect x="8" y="31" width="84" height="7" fill="${marbre}" ${trait}/>
     ${[14, 31, 59, 76].map((x) => `<rect x="${x}" y="40" width="10" height="40" fill="${marbre}" ${trait}/>
       <path d="M${x + 3} 42v36M${x + 7} 42v36" stroke="#9a96b0" stroke-width="1"/>`).join('')}
     <rect x="6" y="81" width="88" height="6" fill="${marbre}" ${trait}/>
     <rect x="2" y="88" width="96" height="7" rx="1.5" fill="${or}" ${trait}/>`,
  ];
  return `<svg class="cl-filigrane" viewBox="0 0 100 100" aria-hidden="true">${defs}${dessins[style] ?? dessins[0]}</svg>`;
}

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
export function faceCarte(def: DefLutteur, niveau: NiveauCarte, opts: { mini?: boolean; puissance?: number | null; uid?: string } = {}): string {
  const g = GABARIT[niveau];
  const uid = opts.uid ?? `f${compteur++}`;
  const col = COULEURS_NATION[def.nation];
  const r = (n: number) => `${n.toFixed(2)}cqw`;
  const med = `left:${g.med[0] - g.med[2] / 2}%;top:${g.med[1] - g.med[2] / 2 / RATIO_CADRE}%;width:${g.med[2]}%;height:${g.med[2] / RATIO_CADRE}%`;
  const stats = opts.mini ? '' : `
      <div class="cf-stats">
        <span><small>ENDURANCE</small><b>${def.enduranceMax}</b></span>
        <span><small>FORCE</small><b>${def.force}</b></span>
        <span><small>RÉCUP.</small><b>${Math.round(def.recuperation * 100)} %</b></span>
      </div>
      <ul class="cf-actions">${def.actions.map((a) => `<li><i style="background:${COULEUR_FAMILLE[ACTIONS[a].famille] ?? '#b3c3dc'}"></i>${echap(nomLocal(def.nation, a))}</li>`).join('')}</ul>`;
  return `
    <div class="cf-face${opts.mini ? ' cf-mini' : ''}" data-rarete="${niveau}" style="--n1:${col.fond};--n2:${col.fond2}">
      <div class="cf-fenetre" style="${boite(g.win)}">${portraitSVG(def, uid, { niveau, scene: true })}</div>
      ${niveau === 'commune' ? '' : `<div class="cf-reflet" style="${boite(g.win)}" aria-hidden="true"></div>`}
      <img class="cf-cadre" src="${IMAGES_UI}ui/cadres/${niveau}.webp" alt="" aria-hidden="true" decoding="async">
      <div class="cf-nom" style="${boite(g.nom)};font-size:${r(opts.mini ? 8.4 : 6.2)}">${echap(def.nom)}</div>
      <div class="cf-med" style="${med};font-size:${r(8.6)}"><img src="${IMAGES_UI}ui/icones/puissance.webp" alt="" aria-hidden="true">${opts.puissance ?? '·'}</div>
      <div class="cf-info${opts.mini ? ' cf-mini' : ''}" style="${boite(g.info)}">
        <div class="cf-ligne"><span class="cf-pays">${echap(def.origine)}</span>${opts.mini ? '' : `<span class="cf-style">${echap(def.style)}</span>`}</div>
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
      <button type="button" class="cf-toucher" aria-label="${echap(def.nom)} : voir la fiche détaillée" data-fiche="${uid}">${faceCarte(def, niveau, { puissance: puissanceDe(def, niveau), uid: pleine ? `${uid}p` : uid })}</button>
      <details class="cl-fiche" id="fiche-${uid}">
        <summary>Fiche détaillée · ${NOM_RARETE[niveau]} ${'◆'.repeat(GEMMES[niveau])}</summary>
        <p class="cl-style">${echap(def.style)}</p>
        <ul class="cl-actions">${actions}</ul>
        <p class="cl-deblocages">${def.deblocages.map((a, k) => `<span class="${k < rang + grade - 1 ? 'ouvert' : ''}">${NOM_RARETE[NIVEAUX[k + 1]]} : ${echap(nomLocal(def.nation, a))}</span>`).join('')}${def.actionChampion ? `<span class="${niveau === 'champion' ? 'ouvert' : ''} action-champion">★ Action de Champion : ${echap(nomLocal(def.nation, def.actionChampion))}</span>` : ''}</p>
        <p class="cl-spe"><b>★ Spéciale ${NOM_FAMILLE[def.familleSpeciale].toLowerCase()}</b> ${EFFET_SPECIALE[def.familleSpeciale]}
          Dès le tour ${REGLES.speciale.premierTour}, recharge ${REGLES.speciale.toursRecharge} tours.</p>
      </details>
      ${bouton ? `<div class="cl-boutons">${bouton}</div>` : ''}
      ${niveau === 'champion' ? emblemeSVG(opts.style ?? 0, uid) : ''}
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
