// Face de carte « séries » (étape 2, 02/12/2026, maquette validée par Corentin : direction-artistique/noel/).
// Utilisée pour les cartes de la série Noël et pour toute carte habillée d'un style (aujourd'hui « noel »).
// Placement façon Pokémon, style du jeu : badge du type (famille spéciale), nom, puissance ; illustration
// (pleine carte en Légendaire et Champion du Monde, nom translucide) avec la catégorie de poids ; bande
// nation · style ; Force, Récup., Endurance (en or dans le quart supérieur des 120 lutteurs) ; 4 actions,
// coût aligné sous l'Endurance, badge du père Noël au centre ; spéciale ; crédit, n° de série, rareté.
// Puissance : médaillon doré en haut à droite (esquisse 1 choisie par Corentin, 03/12/2026).
// Style Noël : deux couches de neige qui tombent (fond noir posé en mode « éclaircir »).
// Thème « classique » (03/12/2026, collection classique, étape 2) : même mise en page, logo WBC au centre,
// « Classic Collection », petit logo WBC devant le numéro, sans neige ni étiquette de famille, cadre Champion
// habituel. Les cartes classique-* l'ont toujours (étape 3) ; l'option `theme: 'classique'` le force.
// Modèle « personnage » (04/12/2026) : carte Personnage avec l'image stylisée d'un joueur : badge Player au
// centre (logo WBC en attendant le badge de Corentin) et « Player Collection ». Avec le style Noël posé : badge du
// père Noël et neige, mais toujours « Player Collection ».
// Thème « créateur » (Corentin, 05/12/2026) : les cartes Créateur (createur-*) quittent l'ancien cadre pour ce
// patron : « Creator Collection » et logo WBC au centre en attendant le badge Créateur de Corentin
// (BADGE_CREATEUR). Avec le style Noël posé : badge du père Noël et neige, mais toujours « Creator Collection ».
// Thème « marques » (Corentin, 05/12/2026) : collection Marques & Sponsors, cadre noir, blanc et rouge, logo de la
// marque au centre (BADGES_MARQUES), « Sponsor Collection », illustration pleine carte à toutes les raretés, sans neige.
// Thème « beach » (Corentin, 07/12/2026) : série Beach Wrestling Summer, illustration sur toute la carte à toutes les
// raretés, jusqu'au bord ; un cadre posé par-dessus qui change avec la rareté (peint : public/ui/beach/cadre-<rareté>.webp
// s'il est dans CADRES_BEACH_PEINTS, sinon dessiné en CSS : sable et corde, sable et turquoise, vagues turquoise, or et
// soleil, or et coucher de soleil avec un reflet qui passe). Badge Beach au centre (logo WBC en attendant), « Summer
// Collection », sans neige.

import { ACTIONS, BADGE_BEACH_PEINT, BONUS_SERIE_NOEL, CADRES_BEACH_PEINTS, FAMILLES_NOEL, LUTTEURS, REGLES, SERIE_MARQUES, TEAM_BOXING_SQUAD, estFondateur, coutAction, nomLocal, type DefLutteur, type NiveauCarte } from '../moteur';
import { apparenceDe, portraitSVG } from './portrait';
import { recapCarte } from './recap-carte';
import { habillageClassique, numeroSerie, poidsDe, serieDe, texteNumero, type IdStyle } from './series';

const IMG = `${import.meta.env?.BASE_URL ?? './'}ui/noel/`;
const ICONES = `${import.meta.env?.BASE_URL ?? './'}ui/icones/`;
const RECAP = `${import.meta.env?.BASE_URL ?? './'}ui/recap/`;
const CLASSIQUE = `${import.meta.env?.BASE_URL ?? './'}ui/classique/`;
// Badge Player du modèle personnage (ChatGPT, 04/12/2026).
export const BADGE_PERSONNAGE = `${import.meta.env?.BASE_URL ?? './'}ui/personnage/badge-personnage.webp`;
// Badge Créateur : provisoire, le logo WBC (prompt dans direction-artistique/createurs/PROMPTS_PLEINE_CARTE.md).
export const BADGE_CREATEUR = `${import.meta.env?.BASE_URL ?? './'}ui/createurs/badge-createur.webp`; // badge peint par Corentin (05/12/2026)
// Team Boxing Squad (07/12/2026) : badge d'équipe sur leurs cartes Créateur, version dorée sur leurs cartes Grand Champion.
export const BADGE_BOXING_SQUAD = `${import.meta.env?.BASE_URL ?? './'}ui/createurs/badge-boxing-squad.webp`;
export const BADGE_BOXING_SQUAD_GC = `${import.meta.env?.BASE_URL ?? './'}ui/createurs/badge-boxing-squad-grand-champion.webp`;
const MARQUES = `${import.meta.env?.BASE_URL ?? './'}marques/`;
const BEACH = `${import.meta.env?.BASE_URL ?? './'}ui/beach/`;
export const badgeBeach = () => (BADGE_BEACH_PEINT ? `${BEACH}badge-beach.webp` : `${CLASSIQUE}badge-wbc.webp`);
// Cadre Beach posé par-dessus l'illustration : peint s'il existe, sinon dessiné (anneau + coins + reflet du Champion).
const cadreBeach = (niveau: NiveauCarte) => (CADRES_BEACH_PEINTS.includes(niveau)
  ? `<img class="cs-cadre-peint" src="${BEACH}cadre-${niveau}.webp" alt="" aria-hidden="true">`
  : `<div class="cs-cadre-beach" aria-hidden="true">${niveau === 'champion' ? '<i class="cb-reflet"></i>' : ''}</div><div class="cs-coins-beach" aria-hidden="true"></div>`);
// Thème New York : un cadre dessiné en code (néon), posé par-dessus l'illustration.
// Badge peint de la série New York (généré le 11/12/2026, détouré).
export const BADGE_NY = `${import.meta.env?.BASE_URL ?? './'}ui/ny/badge-ny.webp`;
const CADRE_NY = '<div class="cs-cadre-ny" aria-hidden="true"></div>';
export const BADGES_MARQUES: Record<string, string> = { Nemea: `${MARQUES}nemea-logo.webp` };
const NOM_FAMILLE: Record<string, string> = { attaque: 'Attaque', defense: 'Défense', contre: 'Contre', feinte: 'Feinte' };
const COULEUR: Record<string, string> = { attaque: '#f0643c', defense: '#4fcf7a', contre: '#b07cff', feinte: '#ffd24a' };

// Quart supérieur des 120 lutteurs (stat affichée en or au-dessus).
const quart = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length * 0.75)]; };
export const SEUILS_OR = {
  force: quart(LUTTEURS.map((l) => l.force)),
  recup: quart(LUTTEURS.map((l) => Math.round(l.recuperation * 100))),
  endurance: quart(LUTTEURS.map((l) => l.enduranceMax)),
};

// Récap des petites cartes (Corentin, 07/12/2026) : dans le dernier tiers, sur un voile un peu transparent,
// les chiffres de force, récupération et endurance (plus brillants pour les plus élevés) puis une bulle par
// action (couleur de sa famille, coût en endurance). Règle : src/page/recap-carte.ts.
const COULEUR_RECAP: Record<string, string> = { attaque: '#ff8a5c', defense: '#7fd18b', contre: '#c79bff', feinte: '#ffd166' };
const NOM_STAT: Record<string, string> = { force: 'Force', recup: 'Récupération', endurance: 'Endurance' };
// dans : dans le cadre sombre du bas de l'ancien modèle de carte (à la place de la nation).
export function recapHTML(def: DefLutteur, dans = false): string {
  const r = recapCarte(def);
  // Plaques et bulles peintes (Corentin, 07/12/2026) : le jeu écrit seulement le chiffre dessus.
  return `<div class="recap-c${dans ? ' recap-dans' : ''}" aria-hidden="true"><div class="rc-stats">${r.stats.map((x) => `<b class="rc-b${x.brillance}" style="background-image:url(${RECAP}plaque-${x.stat}-${x.brillance}.webp)" title="${NOM_STAT[x.stat]}"><span>${x.texte}</span></b>`).join('')}</div>`
    + `<div class="rc-act">${r.actions.map((a) => `<i style="--c:${COULEUR_RECAP[a.famille] ?? '#b3c3dc'};${COULEUR_RECAP[a.famille] ? `background-image:url(${RECAP}bulle-${a.famille}.webp)` : ''}">${a.cout}</i>`).join('')}</div></div>`;
}

const echap = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let compteur = 0;
// Étiquette « ❄ Famille · +3 % » d'une carte Noël, aux couleurs de sa famille (FAMILLES_NOEL).
export function etiquetteFamille(famille?: string): string {
  const f = FAMILLES_NOEL[famille ?? 'bleu'] ?? FAMILLES_NOEL.bleu;
  const style = `background:linear-gradient(135deg,${f.couleurs.fond[0]},${f.couleurs.fond[1]});color:${f.couleurs.texte}`;
  return `<span class="cs-bonus" data-famille="${famille ?? 'bleu'}" style="${style}" title="Famille de la série Noël ; bonus : endurance, force et récupération">❄ ${f.nom} · +${Math.round(BONUS_SERIE_NOEL * 100)} %</span>`;
}

export function faceSerie(def: DefLutteur, niveau: NiveauCarte, opts: { mini?: boolean; puissance?: number | null; style: IdStyle | null; uid?: string; theme?: 'classique'; recap?: boolean }): string {
  const a = apparenceDe(def);
  // Patron retenu (Corentin, 02/12/2026) : l'illustration couvre toute la carte (Légendaire et Champion, et
  // l'image stylisée d'un joueur à toutes les raretés).
  const serie = serieDe(def.id);
  const marque = serie === 'marques' ? SERIE_MARQUES.find((x) => x.id === def.id)?.marque ?? '' : null;
  const beach = serie === 'beach';
  const ny = serie === 'ny'; // thème New York (11/12/2026) : cadre néon, pastille « NY », « New York Collection »
  const plein = niveau === 'legendaire' || niveau === 'champion' || !!a.pleineCarte || marque !== null || serie === 'classique' || beach || ny; // classique : pleine carte aussi en Épique (07/12/2026)
  const classique = opts.theme === 'classique' || habillageClassique(def.id); // série de base habillée aussi (03/12/2026)
  const noel = !classique && marque === null && !beach && !ny && (opts.style === 'noel' || serie === 'noel');
  const serieNoel = !classique && serie === 'noel';
  const joueur = !classique && serie === 'personnage' && !!a.pleineCarte;
  const grandChampion = serie === 'grandchampion';
  const createur = !classique && (serie === 'createurs' || grandChampion);
  const boxing = TEAM_BOXING_SQUAD.includes(def.id);
  const badgeCreateur = grandChampion ? BADGE_BOXING_SQUAD_GC : boxing ? BADGE_BOXING_SQUAD : BADGE_CREATEUR;
  const nomCollection = grandChampion ? 'Grand Champion' : boxing ? 'Team Boxing Squad' : 'Creator Collection';
  // L'illustration choisie par le joueur (une par rareté atteinte) reste au choix même avec un style posé :
  // le style habille la carte, il ne remplace pas son illustration (Corentin, 02/12/2026).
  const image = (def.illustration && a.images?.[def.illustration]) || a.images?.[niveau] || a.image || null;
  const fond = image ? `<img class="cs-img" src="${image}" alt="" loading="lazy" decoding="async" style="object-position:${a.cadrage ?? '50% 25%'}">`
    : portraitSVG(def, opts.uid ?? `s${compteur++}`, { niveau, scene: true });
  const kg = poidsDe(def.id);
  const num = numeroSerie(def.id, niveau);
  const rec = Math.round(def.recuperation * 100);
  const cadre = serieNoel && niveau === 'champion' ? 'champion-noel' : niveau;
  const tailleNom = def.nom.length > 14 ? Math.max(5, 7 * 14 / def.nom.length) : 7;
  const neige = noel ? `<div class="cs-neige cs-n-fond" aria-hidden="true" style="background-image:url('${IMG}neige-fond-v2.webp')"></div><div class="cs-neige cs-n-devant" aria-hidden="true" style="background-image:url('${IMG}neige-devant-v2.webp')"></div>` : '';
  const tete = `<div class="cs-tete"><img class="cs-type" src="${IMG}type-${def.familleSpeciale}.webp" alt="Carte ${NOM_FAMILLE[def.familleSpeciale] ?? ''}"><span class="cs-nom" style="font-size:${tailleNom.toFixed(2)}cqw">${echap(def.nom)}</span><span class="cs-puiss" aria-label="Puissance ${opts.puissance ?? 'inconnue'}"><img src="${ICONES}puissance.webp" alt=""><b>${opts.puissance ?? '·'}</b></span></div>`;
  const sym = `<img class="cs-sym" src="${IMG}rarete-${niveau}.webp" alt="">`;
  if (opts.mini) {
    // Badge de la collection en haut à gauche (Corentin, 07/12/2026), le même que sur la grande carte.
    const badge = noel ? `${IMG}badge-pere-noel.webp` : classique ? `${CLASSIQUE}badge-wbc.webp` : createur ? badgeCreateur : joueur ? BADGE_PERSONNAGE
      : marque !== null ? BADGES_MARQUES[marque] ?? null : beach ? badgeBeach() : ny ? BADGE_NY : null;
    return `<div class="cs-face cs-mini cs-${cadre}${plein ? ' cs-plein' : ''}${grandChampion ? ' cs-grand-champion' : ''}${marque !== null ? ' cs-marques' : ''}${beach ? ' cs-beach' : ''}${ny ? ' cs-ny' : ''}" data-rarete="${niveau}"><div class="cs-int">${fond}${beach ? cadreBeach(niveau) : ''}${ny ? CADRE_NY : ''}${neige}${tete}${badge ? `<img class="cs-badge-mini" src="${badge}" alt="">` : ''}${opts.recap === false ? '' : recapHTML(def)}<div class="cs-pied-mini">${sym}</div></div></div>`;
  }
  const stat = (lab: string, v: number, aff: string, seuil: number) => `<span class="${v >= seuil ? 'cs-or' : ''}"><small>${lab}</small><b>${aff}</b></span>`;
  const actions = def.actions.map((x) => `<li><span><i style="background:${COULEUR[ACTIONS[x].famille] ?? '#b3c3dc'}"></i>${echap(nomLocal(def.nation, x))}</span><b>−${coutAction(def, x)}</b></li>`).join('');
  return `
    <div class="cs-face cs-${cadre}${plein ? ' cs-plein' : ''}${noel ? ' cs-noel' : ''}${classique ? ' cs-classique' : ''}${createur ? ' cs-createur' : ''}${grandChampion ? ' cs-grand-champion' : ''}${marque !== null ? ' cs-marques' : ''}${beach ? ' cs-beach' : ''}${ny ? ' cs-ny' : ''}" data-rarete="${niveau}">
      <div class="cs-int">
        ${plein ? fond : ''}
        ${beach ? cadreBeach(niveau) : ''}
        ${ny ? CADRE_NY : ''}
        ${neige}
        ${tete}
        <div class="cs-fenetre">${plein ? '' : fond}${kg ? `<span class="cs-poids">${kg} kg</span>` : ''}</div>
        ${serieNoel ? etiquetteFamille(def.familleNoel) : ''}
        <div class="cs-bande">${echap(def.origine)} · ${echap(def.style)}</div>
        <div class="cs-stats">${stat('FORCE', def.force, String(def.force), SEUILS_OR.force)}${stat('RÉCUP.', rec, `${rec} %`, SEUILS_OR.recup)}${stat('ENDURANCE', def.enduranceMax, String(Math.round(def.enduranceMax * 10) / 10).replace('.', ','), SEUILS_OR.endurance)}</div>
        <ul class="cs-actions">${actions}${noel ? `<img class="cs-pere-noel" src="${IMG}badge-pere-noel.webp" alt="">` : ''}${serieNoel ? '<span class="cs-winter">Winter Collection</span>' : ''}${joueur && !noel ? `<img class="cs-badge-wbc" src="${BADGE_PERSONNAGE}" alt="">` : ''}${joueur ? '<span class="cs-collection">Player Collection</span>' : ''}${createur && !noel ? `<img class="cs-badge-wbc${grandChampion ? ' cs-badge-gc' : ''}" src="${badgeCreateur}" alt="${boxing ? 'Team Boxing Squad' : ''}">` : ''}${createur ? `<span class="cs-collection">${nomCollection}</span>` : ''}${classique ? `<img class="cs-badge-wbc" src="${CLASSIQUE}badge-wbc.webp" alt=""><span class="cs-collection">Classic Collection</span>` : ''}${marque !== null ? `${BADGES_MARQUES[marque] ? `<img class="cs-badge-wbc cs-badge-marque" src="${BADGES_MARQUES[marque]}" alt="${echap(marque)}">` : ''}<span class="cs-collection">Sponsor Collection</span>${estFondateur(def.id) ? `<span class="cs-fondateur">Fondateur ${echap(marque)}</span>` : ''}` : ''}${beach ? `<img class="cs-badge-wbc cs-badge-beach" src="${badgeBeach()}" alt="Beach Wrestling Summer"><span class="cs-collection">Summer Collection</span>` : ''}${ny ? `<img class="cs-badge-wbc cs-badge-ny" src="${BADGE_NY}" alt="New York"><span class="cs-collection">New York Collection</span>` : ''}</ul>
        <div class="cs-spe"><span>★ Spéciale <b>${NOM_FAMILLE[def.familleSpeciale] ?? ''}</b></span><span>dès le tour ${REGLES.speciale.premierTour}</span></div>
        <div class="cs-pied"><span>Illus. WBC Studio</span><span class="cs-num">${classique ? `<img src="${CLASSIQUE}serie-classique.webp" alt="Collection classique">` : ''}${num ? `${num.serie === 'noel' ? `<img src="${IMG}serie-noel.webp" alt="Série Noël">` : ''}${texteNumero(num)}` : ''}</span>${sym}</div>
      </div>
    </div>`;
}
