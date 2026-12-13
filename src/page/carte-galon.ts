// La carte « Le galon » : la carte de Mon lutteur DANS LE MONDE OUVERT (Corentin, 10/12/2026, design 1 de la
// maquette). Elle suit le patron des cartes (illustration sur toute la carte), mais elle n'a pas de rareté : un cadre
// orange à galons, un écusson de niveau à la place du médaillon de puissance, une barre d'expérience sous le nom.
// Hors du monde, la carte Personnage garde son dessin habituel (carte.ts, carte-serie.ts).
// Le cadre, l'écusson et la barre sont dessinés en code en attendant les images peintes (liste :
// docs/monde-ouvert/decisions-suite.md, 10/12/2026). Styles : préfixe `gl-` (style.css).
import { ACTIONS, REGLES, coutAction, galons, nomLocal, type DefLutteur } from '../moteur';
import { apparenceDe, portraitSVG } from './portrait';

const echap = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const COULEUR: Record<string, string> = { attaque: '#ff8a5c', defense: '#7fd18b', contre: '#c79bff', feinte: '#ffd166' };
let compteur = 0;

/** Ce que la carte montre de la progression. */
export interface ProgresGalon { niveau: number; fait: number; aFaire: number; max: boolean }

/** L'écusson de niveau (un bouclier bleu nuit bordé d'or, le chiffre écrit par le jeu). */
export function ecussonNiveau(niveau: number, classe = ''): string {
  return `<span class="gl-ecusson${classe ? ` ${classe}` : ''}" role="img" aria-label="Niveau ${niveau}"><svg viewBox="0 0 60 72" aria-hidden="true"><path d="M3 3h54v44L30 69 3 47z" fill="#0b1f47" stroke="#f2a33a" stroke-width="5" stroke-linejoin="round"/></svg><small>NIV.</small><b>${niveau}</b></span>`;
}

/** La barre d'expérience (pleine au niveau maximum). */
export function barreExperience(p: ProgresGalon, classe = ''): string {
  const part = p.max ? 100 : Math.max(0, Math.min(100, Math.round((p.fait / Math.max(1, p.aFaire)) * 100)));
  return `<span class="gl-barre${classe ? ` ${classe}` : ''}" role="img" aria-label="${p.max ? 'Niveau maximum' : `Expérience : ${p.fait} sur ${p.aFaire}`}"><i style="width:${part}%"></i></span>`;
}

// Les galons du bas du cadre : un chevron de plus tous les `galonTousLes` niveaux.
const coins = (niveau: number): string => {
  const n = Math.max(1, galons(niveau) + 1);
  const chevrons = Array.from({ length: Math.min(4, n) }, (_, k) => `<path d="M${3 + k * 6} ${3 + k * 6}V${27 - k * 6}H${27 - k * 6}"/>`).join('');
  return `<svg class="gl-coin gl-coin-g" viewBox="0 0 30 30" aria-hidden="true">${chevrons}</svg><svg class="gl-coin gl-coin-d" viewBox="0 0 30 30" aria-hidden="true">${chevrons}</svg>`;
};

function illustration(def: DefLutteur): string {
  const a = apparenceDe(def);
  const image = (def.illustration && a.images?.[def.illustration]) || a.images?.[def.niveau ?? def.rarete] || a.image || null;
  return image ? `<img class="gl-img" src="${image}" alt="" loading="lazy" decoding="async" style="object-position:${a.cadrage ?? '50% 25%'}">`
    : `<span class="gl-img gl-dessin">${portraitSVG(def, `gl${compteur++}`, { niveau: def.niveau ?? def.rarete, scene: true })}</span>`;
}

/**
 * La carte en grand. `def` : Mon lutteur tel qu'il combat dans le monde (chiffres de son niveau).
 */
export function carteGalon(def: DefLutteur, p: ProgresGalon): string {
  const rec = Math.round(def.recuperation * 100);
  const tailleNom = def.nom.length > 12 ? Math.max(5.4, 8.4 * 12 / def.nom.length) : 8.4;
  const actions = def.actions.map((x) => `<li><i style="--c:${COULEUR[ACTIONS[x].famille] ?? '#b3c3dc'}">${coutAction(def, x)}</i><span>${echap(nomLocal(def.nation, x))}</span></li>`).join('');
  return `
    <div class="gl-carte" data-galon aria-label="Mon lutteur : ${echap(def.nom)}, niveau ${p.niveau}">
      <div class="gl-int">
        ${illustration(def)}
        <div class="gl-ombre" aria-hidden="true"></div>
        <div class="gl-tete"><span class="gl-etiq">Mon lutteur</span><span class="gl-nom" style="font-size:${tailleNom.toFixed(2)}cqw">${echap(def.nom)}</span></div>
        ${ecussonNiveau(p.niveau)}
        <div class="gl-bas">
          <div class="gl-xp"><span>Expérience</span><b>${p.max ? 'Niveau maximum' : `${p.fait} / ${p.aFaire}`}</b></div>
          ${barreExperience(p)}
          <div class="gl-bande">${echap(def.origine)} · ${echap(def.style)}</div>
          <div class="gl-stats"><span><b>${def.force}</b><small>Force</small></span><span><b>${rec} %</b><small>Récup.</small></span><span><b>${Math.round(def.enduranceMax)}</b><small>Endurance</small></span></div>
          <ul class="gl-actions">${actions}</ul>
          <div class="gl-pied">Player Collection</div>
        </div>
        ${coins(p.niveau)}
      </div>
    </div>`;
}

/** La carte en petit (sac à dos, choix du lutteur) : l'illustration, le cadre orange, l'écusson, le nom, la barre. */
export function miniGalon(def: DefLutteur, p: ProgresGalon): string {
  return `<span class="gl-carte gl-mini" data-galon aria-label="Mon lutteur, niveau ${p.niveau}"><span class="gl-int">${illustration(def)}<span class="gl-ombre" aria-hidden="true"></span>${ecussonNiveau(p.niveau)}<span class="gl-mini-bas"><span class="gl-nom">${echap(def.nom)}</span>${barreExperience(p)}</span></span></span>`;
}

/** Le niveau maximum (pour les textes). */
export const NIVEAU_MAX_LUTTEUR = REGLES.monLutteur.niveauMax;
