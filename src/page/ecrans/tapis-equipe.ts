// Le tapis de l'équipe (étape C de la refonte, Corentin 10/12/2026) : « Mon équipe » affichée sur le monde ouvert.
// Les 5 lutteurs sont posés autour du tapis, le coach dessous, les bonus en pastilles, les équipes 1 à 5 en onglets.
// Ici : le dessin de la fenêtre. Son ouverture et ses boutons sont dans monde.ts (fenetreEquipe) ; les règles de
// l'équipe restent dans src/page/mon-equipe.ts. Le choix d'un remplaçant est un présentoir (presentoirs.ts).
import { NATIONS, REGLES, trouverLutteur, type DefLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { NB_EQUIPES, coachDe, equipeActive, equipeDe, equipeOuverte, monBonusEquipe, niveauClubProchainePlace, niveauEquipe, placesEquipe, queteProchainePlace, type BonusFamille } from '../mon-equipe';
import { equipeEngagee } from '../championnat-en-ligne';
import { NOM_FAMILLE } from '../textes';
import { niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { S, echap, vignette } from './commun';
import { icone } from './icones';
import { VERROU, equipeVerrouillee } from './mon-equipe';

const E = REGLES.equipe;
const NOM_SERIE: Record<string, string> = { base: 'série de base', personnage: 'Personnage', createurs: 'Créateurs', noel: 'Noël', classique: 'classique' };
const TITRE: Record<BonusFamille['famille'], string> = { nation: 'Nation', speciale: 'Spéciale', serie: 'Série' };
function valeurFamille(f: BonusFamille): string {
  if (f.famille === 'nation') return NATIONS.find((n) => n.id === f.valeur)?.nom ?? f.valeur;
  if (f.famille === 'speciale') return NOM_FAMILLE[f.valeur as keyof typeof NOM_FAMILLE] ?? f.valeur;
  return NOM_SERIE[f.valeur] ?? f.valeur;
}
export const etiquetteLutteur = (l: DefLutteur) => `${l.origine} · ${NOM_RARETE[niveauDe(l.id)]}`;
const carte = (id: string) => miniCarteLutteur(trouverLutteur(id), '', '', niveauDe(id));

/** Le dessin du tapis. `choisi` : le lutteur (ou le coach) touché, dont les boutons « Fiche » et « Changer » sont montrés. */
export function dessinTapis(choisi: string | null, aideOuverte: boolean): string {
  const c = S.collection, eq = equipeDe(c), places = placesEquipe(c), coach = coachDe(c), quete = queteProchainePlace(c), verrou = equipeVerrouillee();
  const a = equipeActive(c), champ = equipeEngagee() ? (c.equipeChampionnat ?? 0) : -1;
  const onglets = Array.from({ length: NB_EQUIPES }, (_, i) => {
    const ouverte = equipeOuverte(c, i);
    return `<button type="button" role="tab" aria-selected="${i === a}" class="${i === a ? 'on' : ''}${ouverte ? '' : ' ferme'}" data-me-onglet="${i}" aria-label="Équipe ${i + 1}${ouverte ? '' : ` : niveau ${niveauEquipe(i)}`}">${ouverte ? i + 1 : `${icone('cadenas')}<small>niv. ${niveauEquipe(i)}</small>`}${i === champ ? '<i aria-hidden="true">🏆</i>' : ''}</button>`;
  }).join('');
  const cases = Array.from({ length: E.places }, (_, i) => {
    const id = eq[i], pos = `me-place me-p${i + 1}`;
    if (id) { const l = trouverLutteur(id); return `<button type="button" class="${pos}${id === choisi ? ' on' : ''}" data-me-carte="${id}" aria-pressed="${id === choisi}" aria-label="${echap(l.nom)}">${carte(id)}<span class="me-nom">${echap(l.nom)}</span></button>`; }
    if (i < places) return `<button type="button" class="${pos} me-vide" data-me-ajouter aria-label="Ajouter un lutteur"><b>+</b><span class="me-nom">Ajouter</span></button>`;
    const quoi = i === places && quete ? `Quête « ${echap(quete)} »${niveauClubProchainePlace(c) ? ` ou Club niv. ${niveauClubProchainePlace(c)}` : ''}` : 'Mode histoire ou Club';
    return `<div class="${pos} me-vide me-verrou">${icone('cadenas')}<span class="me-nom">${quoi}</span></div>`;
  }).join('');
  const b = monBonusEquipe(c), etoiles = (n: number) => (n ? '★'.repeat(n) : '—');
  const pastilles = `<span class="mp-pastille ch-legendaire">Bonus d’équipe<b>+${b.total} % de force</b></span>${b.familles.map((f) => `<span class="mp-pastille${f.palier ? ' ch-legendaire' : ''}">${TITRE[f.famille]}<b>${etoiles(f.palier)}</b></span>`).join('')}`;
  const detail = b.familles.map((f) => `<p class="note"><b>${TITRE[f.famille]}</b> ${etoiles(f.palier)} : ${f.palier ? `${f.cartes} cartes ${echap(valeurFamille(f))}, +${f.bonus} %` : `palier 1 à ${E.paliers[0].cartes} cartes`}</p>`).join('');
  const aide = `<h3>Mon équipe</h3><p class="note">Les ${E.places} lutteurs des tournois par équipe. L'équipe choisie (onglet doré) et son coach sont utilisés partout ; jusqu'à ${NB_EQUIPES} équipes avec le niveau de compte.</p>
    <p class="note">${places} place${places > 1 ? 's' : ''} ouverte${places > 1 ? 's' : ''} sur ${E.places} : les autres s'ouvrent avec le mode histoire et le Club.</p>
    <p class="note">Bonus d'équipe, sur les 6 cartes (équipe + coach), partout. Paliers : ${E.paliers.map((p) => `${p.cartes} cartes +${p.bonus} %`).join(', ')} ; les familles s'additionnent.</p>${detail}`;
  const sel = choisi ? trouverLutteur(choisi) : null, estCoach = !!choisi && choisi === coach;
  const bas = sel
    ? `<div class="me-choix"><div><b>${echap(sel.nom)}</b><small>${estCoach ? 'Ton coach · ' : ''}${echap(etiquetteLutteur(sel))}</small></div>
        <button type="button" class="me-bouton" data-me-fiche="${sel.id}">Fiche</button>${verrou ? '' : `<button type="button" class="me-bouton me-or" data-me-changer="${sel.id}">Changer</button>`}</div>`
    : '<p class="mp-consigne">Touche un lutteur pour le voir ou le remplacer</p>';
  return `
    <div class="mp-haut"><h2>Mon équipe</h2>
      <button type="button" class="mp-aide-bouton" data-me-aide aria-label="Explications" aria-expanded="${aideOuverte}">?</button>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    <div class="me-onglets" role="tablist" aria-label="Mes équipes">${onglets}</div>
    ${verrou ? `<p class="me-alerte">${VERROU}</p>` : ''}
    <div class="me-scene"><div class="me-rond" aria-hidden="true"></div>${cases}</div>
    <div class="me-coach">${coach
      ? `<button type="button" class="me-place${coach === choisi ? ' on' : ''}" data-me-carte="${coach}" aria-pressed="${coach === choisi}" aria-label="Mon coach : ${echap(trouverLutteur(coach).nom)}"><span class="vignette">${vignette(trouverLutteur(coach), niveauDe(coach))}</span></button>`
      : '<button type="button" class="me-place me-vide" data-me-coach-vide aria-label="Choisir mon coach"><b>+</b></button>'}
      <div><b>Coach${coach ? ` · ${echap(trouverLutteur(coach).nom)}` : ''}</b><small>Il joue tes combats solo. Touche-le pour le voir ou en changer.</small></div></div>
    <div class="mp-pastilles">${pastilles}</div>
    ${bas}
    ${aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-me-aide aria-label="Fermer les explications">✕</button>${aide}</div>` : ''}`;
}
