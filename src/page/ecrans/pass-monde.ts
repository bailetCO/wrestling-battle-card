// Le Pass Lutteur sur l'écran du monde (étape C ; QCM de Corentin du 10/12/2026 : « un mélange des deux »).
// - Le chemin du pass (écran principal) : les paliers en colonne qui monte, la récompense gratuite à gauche, celle du
//   pass à droite, le numéro au milieu ; on monte et on descend d'une page de paliers à la fois.
// - Toucher un palier l'ouvre en grand, comme un présentoir (presentoirs.ts, « pass-palier ») : ses deux
//   récompenses, « Récupérer », et le ruban des paliers pour aller vite. Sa croix ramène au chemin.
// - L'onglet « Quêtes du pass » : les quêtes du jour du pass, celles de la semaine, et comment gagner des points.
// Ici : seulement le dessin. Les gestes sont dans monde.ts (fenetrePass) ; les règles restent celles du jeu
// (src/page/pass.ts : passDuMois, reclamer, acheterPassPieces ; chiffres : REGLES.pass).
import { REGLES, type RecompensePass } from '../../moteur';
import { jourDe } from '../club';
import { aPrendre, defSemaine, palierDe, passActif, passDuMois, passPaye, recompenseGratuite, recompensePremium, tempsRestant, texteRecompensePass } from '../pass';
import { queteDe } from '../quetes';
import { S, echap } from './commun';
import { icone } from './icones';

const P = () => REGLES.pass;
const IMG = import.meta.env?.BASE_URL ?? './';
export type OngletPass = 'chemin' | 'quetes';

/** L'image d'une récompense du pass : le sachet de booster, ou des pièces. */
export function visuelPass(r: RecompensePass, classe = ''): string {
  const sachet = r.boostersEpiques ? 'epique' : r.boostersRares ? 'rare' : r.boosters ? 'classique' : '';
  return sachet ? `<img class="${classe}" src="${IMG}ui/boosters/${sachet}.webp" alt="" aria-hidden="true">` : icone(r.dollars && r.dollars >= 60 ? 'sac-pieces' : 'pieces-pile', classe);
}

/** L'état d'une récompense d'un palier : prise, prête à prendre, fermée (pass pas débloqué), ou pas encore atteinte. */
export function etatRecompense(palier: number, rangee: 'gratuit' | 'premium'): 'prise' | 'prete' | 'fermee' | 'attente' | 'vide' {
  const c = S.collection, p = passDuMois(c, jourDe()), r = rangee === 'gratuit' ? recompenseGratuite(palier) : recompensePremium(palier);
  if (!r) return 'vide';
  if ((rangee === 'gratuit' ? p.gratuits : p.premium).includes(palier)) return 'prise';
  if (rangee === 'premium' && !passActif(c)) return 'fermee';
  return palier <= palierDe(p.points) ? 'prete' : 'attente';
}

/** La page du chemin où se trouve le prochain palier à atteindre (les paliers par pages de REGLES.glissant.paliersPass). */
export const pageDuPalier = (n: number) => Math.floor((Math.max(1, Math.min(P().paliers, n)) - 1) / REGLES.glissant.paliersPass);
export const pagesDuChemin = () => Math.ceil(P().paliers / REGLES.glissant.paliersPass);

const haut = (onglet: OngletPass, nbDispo: number) => `
  <div class="mp-haut"><h2>${echap(P().nom)}</h2>
    <button type="button" class="mp-aide-bouton" data-pa-aide aria-label="Explications">?</button>
    <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
  <div class="pa-onglets" role="tablist">
    <button type="button" role="tab" class="${onglet === 'chemin' ? 'on' : ''}" aria-selected="${onglet === 'chemin'}" data-pa-onglet="chemin">Récompenses${nbDispo ? ` <b>${nbDispo}</b>` : ''}</button>
    <button type="button" role="tab" class="${onglet === 'quetes' ? 'on' : ''}" aria-selected="${onglet === 'quetes'}" data-pa-onglet="quetes">Quêtes du pass</button></div>`;

function aide(): string {
  return `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-pa-aide aria-label="Fermer les explications">✕</button>
    <h3>${echap(P().nom)}</h3><p class="note">Une saison par mois. Chaque combat et chaque quête du jour rapportent des points ; ${P().pointsParPalier} points font un palier, jusqu’à ${P().paliers}.</p>
    <p class="note">À chaque palier : une récompense gratuite (à gauche) pour tout le monde, et une récompense du pass (à droite) pour ceux qui l’ont débloqué. Touche un palier pour le voir en grand et récupérer ses récompenses.</p>
    <p class="note">Les points et les récompenses repartent de zéro au début de chaque mois : prends tes récompenses avant la fin de la saison !</p></div>`;
}

/** L'écran du Pass. `page` : la page du chemin montrée (null : celle du prochain palier). */
export function dessinPass(onglet: OngletPass, page: number | null, aideOuverte: boolean, message = ''): string {
  const c = S.collection, jour = jourDe(), p = passDuMois(c, jour), actif = passActif(c), atteint = palierDe(p.points);
  const dispo = aPrendre(c, jour), nbDispo = dispo.gratuit.length + dispo.premium.length;
  const dans = atteint >= P().paliers ? P().pointsParPalier : p.points % P().pointsParPalier;
  const entete = `<div class="pa-entete"><span class="pa-palier" aria-label="Palier ${atteint}"><b>${atteint}</b></span>
    <div><p>Saison du mois · encore ${tempsRestant()}</p><div class="fi-barre${atteint >= P().paliers ? ' pleine' : ''}"><i style="width:${Math.round((dans / P().pointsParPalier) * 100)}%"></i></div>
      <p class="pa-points">${atteint >= P().paliers ? 'Dernier palier atteint !' : `${dans} / ${P().pointsParPalier} points avant le palier ${atteint + 1}`}</p></div></div>`;
  const fin = !actif ? '' : passPaye(c) ? `jusqu’au ${new Date(c.passJusqua).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : 'jusqu’à la fin de la saison';
  const bas = nbDispo > 1 ? `<button type="button" class="pa-bouton cm-vert" data-pa-tout>Tout prendre (${nbDispo})</button>`
    : !actif ? `<button type="button" class="pa-bouton fi-or" data-pa-debloquer>Débloquer le pass · ${P().prixPieces.toLocaleString('fr-FR')} ${icone('piece', 'prix-ico')}</button>`
    : `<p class="pa-actif">${icone('pass', 'prix-ico')} Pass actif ${fin}</p>`;
  if (onglet === 'quetes') {
    const ligne = (fait: boolean, texte: string, progres: number, but: number, points: number) => `<li class="pa-quete${fait ? ' fait' : ''}${actif ? '' : ' ferme'}">
      <p><b>${echap(texte)}</b>+${points} points de pass</p><span>${fait ? '✓' : actif ? `${Math.min(progres, but)}/${but}` : icone('cadenas', 'pa-cadenas')}</span></li>`;
    const jourL = p.quetes.map((q) => ligne(q.faite, queteDe(q.id)?.texte(q.param) ?? q.id, q.progres, queteDe(q.id)?.but ?? 1, P().points.quetePass)).join('');
    const sem = p.hebdo.map((q) => { const d = defSemaine(q.id); return d ? ligne(q.faite, d.texte, q.progres, d.but, P().points.queteSemaine) : ''; }).join('');
    return `${haut(onglet, nbDispo)}${entete}
      ${actif ? '' : `<p class="pa-note">${icone('cadenas', 'pa-cadenas')} Débloque le pass pour faire ces quêtes : elles rapportent beaucoup de points.</p>`}
      <div class="pa-quetes"><h3>Quêtes du jour du pass</h3><ul>${jourL}</ul><h3>Quêtes de la semaine</h3><ul>${sem}</ul>
        <p class="pa-note">Pour tous : chaque victoire +${P().points.victoire}, chaque défaite +${P().points.defaite}, chaque quête du jour réussie +${P().points.queteJour}.</p></div>
      ${message ? `<p class="fi-message">${echap(message)}</p>` : ''}<div class="pa-bas">${bas}</div>${aideOuverte ? aide() : ''}`;
  }
  // Le chemin : une page de paliers, du plus bas (en bas) au plus haut (en haut).
  const N = REGLES.glissant.paliersPass, pg = Math.max(0, Math.min(pagesDuChemin() - 1, page ?? pageDuPalier(atteint + 1)));
  const lot = (n: number, rangee: 'gratuit' | 'premium') => {
    const r = rangee === 'gratuit' ? recompenseGratuite(n) : recompensePremium(n), e = etatRecompense(n, rangee);
    if (!r) return '<span class="pa-lot pa-vide">—</span>';
    return `<span class="pa-lot pa-${rangee} pa-${e}">${visuelPass(r, 'pa-img')}<small>${texteRecompensePass(r)}</small>${e === 'prise' ? '<b class="pa-coche">✓</b>' : e === 'fermee' ? icone('cadenas', 'pa-cadenas') : ''}</span>`;
  };
  const lignes = Array.from({ length: N }, (_, k) => pg * N + N - k).filter((n) => n <= P().paliers).map((n) => {
    const pret = etatRecompense(n, 'gratuit') === 'prete' || etatRecompense(n, 'premium') === 'prete';
    return `<button type="button" class="pa-ligne${n <= atteint ? ' pa-atteint' : ''}${n === atteint + 1 ? ' pa-suivant' : ''}${pret ? ' pa-pret' : ''}" data-pa-palier="${n}" aria-label="Palier ${n}${pret ? ' : à récupérer' : ''}">
      ${lot(n, 'gratuit')}<span class="pa-n">${n}</span>${lot(n, 'premium')}</button>`;
  }).join('');
  const debut = pg * N + 1, finPg = Math.min(P().paliers, pg * N + N);
  return `${haut(onglet, nbDispo)}${entete}
    <div class="pa-tetes"><b>Gratuit</b><span></span><b>${actif ? 'Pass' : `Pass ${icone('cadenas', 'pa-cadenas')}`}</b></div>
    <button type="button" class="pa-monter" data-pa-page="${pg + 1}" ${pg + 1 >= pagesDuChemin() ? 'disabled' : ''} aria-label="Paliers suivants">▲ ${finPg < P().paliers ? `paliers ${finPg + 1} à ${Math.min(P().paliers, finPg + N)}` : 'dernier palier'}</button>
    <div class="pa-chemin" data-pa-chemin>${lignes}</div>
    <button type="button" class="pa-monter" data-pa-page="${pg - 1}" ${pg <= 0 ? 'disabled' : ''} aria-label="Paliers précédents">▼ ${debut > 1 ? `paliers ${Math.max(1, debut - N)} à ${debut - 1}` : 'premier palier'}</button>
    ${message ? `<p class="fi-message">${echap(message)}</p>` : ''}<div class="pa-bas">${bas}</div>${aideOuverte ? aide() : ''}`;
}
