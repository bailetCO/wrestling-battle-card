// Mon équipe (étape 3, 04/12/2026) : en haut de la Collection, les 5 lutteurs des tournois par équipe,
// le coach (la carte jouée dans les modes solo) et le bonus d'équipe ; un bouton dévoile la collection.
// Logique : src/page/mon-equipe.ts.

import { NATIONS, REGLES, trouverLutteur, type DefLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { possede, sauver } from '../collection';
import { NB_EQUIPES, changerEquipeActive, equipeActive, equipeOuverte, estEquipeDuChampionnat, niveauEquipe, ajouterEquipe, choisirCoach, coachDe, equipeDe, monBonusEquipe, placesEquipe, queteProchainePlace, retirerEquipe, type BonusFamille } from '../mon-equipe';
import { NOM_FAMILLE } from '../textes';
import { carteJoueur, niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { cartes } from './collection';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap, vignette } from './commun';
import { icone } from './icones';
import { boutonAide } from './aide-ecran';
import { activerReflets } from '../carte';
import { puissanceDe } from './filtres';
import { equipeEngagee, lireChampionnat } from '../championnat-en-ligne';

// Seule l'équipe inscrite au championnat est verrouillée (5 équipes, 0.93.0).
export const equipeVerrouillee = () => equipeEngagee() && estEquipeDuChampionnat(S.collection);

// Verrou (championnat entre joueurs, 04/12/2026) : l'équipe inscrite ne change que depuis l'écran du championnat.
// Le coach ne fait pas partie des 3 changements : il reste celui de l'inscription jusqu'à l'élimination (choix de Corentin, 05/12/2026).
export const VERROU_COACH = '🔒 C\'est ton coach du championnat : il reste le même jusqu\'à la fin de ton championnat (ton élimination ou la finale).';
export const VERROU = '🔒 Équipe engagée dans le championnat : elle se change depuis l\'écran du championnat (3 changements au plus).';

const E = REGLES.equipe;
const NOM_SERIE: Record<string, string> = { base: 'série de base', personnage: 'Personnage', createurs: 'Créateurs', noel: 'Noël', classique: 'classique' };
const TITRE: Record<BonusFamille['famille'], string> = { nation: '🌍 Nation', speciale: '⚡ Spéciale', serie: '🃏 Série' };

function valeurFamille(f: BonusFamille): string {
  if (f.famille === 'nation') return NATIONS.find((n) => n.id === f.valeur)?.nom ?? f.valeur;
  if (f.famille === 'speciale') return NOM_FAMILLE[f.valeur as keyof typeof NOM_FAMILLE] ?? f.valeur;
  return NOM_SERIE[f.valeur] ?? f.valeur;
}

const etiquette = (l: DefLutteur) => `${echap(l.origine)} · ${NOM_RARETE[niveauDe(l.id)]}`;

// utilisation (« Utiliser », 05/12/2026) : l'id de la carte à poser ; les places de l'équipe et le coach
// bougent, le joueur touche celle à remplacer.
export function blocMonEquipe(collectionOuverte: boolean, utilisation: string | null = null): string {
  const eq = equipeDe(S.collection);
  const places = placesEquipe(S.collection);
  const coach = coachDe(S.collection);
  const quete = queteProchainePlace(S.collection);
  const cases = Array.from({ length: E.places }, (_, i) => {
    const id = eq[i];
    if (id) return `<button class="eq-place" data-eq-carte="${id}" aria-label="${echap(trouverLutteur(id).nom)} : voir ou retirer">${miniCarteLutteur(trouverLutteur(id), etiquette(trouverLutteur(id)), '', niveauDe(id))}</button>`;
    if (i < places) return '<button class="place-vide" data-eq-ajouter>+ Ajouter</button>';
    return `<div class="place-vide place-verrou">${icone('cadenas')} ${i === places && quete ? `Quête « ${echap(quete)} »` : 'Mode histoire'}</div>`;
  }).join('');
  const b = monBonusEquipe(S.collection);
  const etoiles = (p: number) => (p ? '★'.repeat(p) : '—');
  const familles = b.familles.map((f) => `<li class="${f.palier ? 'actif' : ''}"><b>${TITRE[f.famille]}</b> <span class="eq-etoiles">${etoiles(f.palier)}</span>
    <small>${f.palier ? `${f.cartes} cartes ${echap(valeurFamille(f))} · +${f.bonus} %` : `palier 1 à ${E.paliers[0].cartes} cartes`}</small></li>`).join('');
  return `
    <section class="groupe mon-equipe${utilisation ? ' mode-utiliser' : ''}">
      ${utilisation ? `<p class="eq-utiliser-titre" role="status">Sélectionne une carte à remplacer</p>` : ''}
      ${ongletsEquipes()}
      <h2 class="eq-titre">Équipe ${equipeActive(S.collection) + 1} <small>· ${eq.length} lutteur${eq.length > 1 ? 's' : ''} sur ${E.places}</small>
        ${boutonAide('mon-equipe', 'Mon équipe', `<p>Les 5 lutteurs des tournois par équipe. L'équipe choisie (onglet doré) et son coach sont utilisés partout ; jusqu'à ${NB_EQUIPES} équipes avec le niveau de compte. Mon Club garde ses propres places.</p><p>${places} place${places > 1 ? 's' : ''} ouverte${places > 1 ? 's' : ''} sur ${E.places} : les autres s'ouvrent avec le mode histoire et ses quêtes.</p><p><b>Coach</b> : la carte jouée dans tous les modes solo (carrière, entraînement, défis, en ligne).</p>`)}</h2>
      ${equipeVerrouillee() ? `<p class="alerte-douce">${VERROU} <a class="lien" href="#championnat">Voir le championnat</a></p>` : ''}
      <div class="eq-places">${cases}</div>
      <div class="eq-coach">
        ${coach ? `<button class="eq-place" data-eq-coach="${coach}" aria-label="${equipeVerrouillee() ? 'Voir mon coach' : 'Changer de coach'}">${miniCarteLutteur(trouverLutteur(coach), etiquette(trouverLutteur(coach)), '', niveauDe(coach))}</button>` : '<button class="place-vide" data-eq-coach>+ Coach</button>'}
        <div><h3>Coach</h3><p class="note">Il joue tes combats solo. Touche-le pour en changer.</p></div>
      </div>
      <div class="eq-bonus">
        <h3>Bonus d'équipe <b>+${b.total} % de force</b></h3>
        <ul>${familles}</ul>
        <p class="note">Sur les 6 cartes (équipe + coach), partout. Paliers : ${E.paliers.map((p) => `${p.cartes} cartes +${p.bonus} %`).join(', ')} ; les familles s'additionnent.</p>
      </div>
      <button class="secondaire eq-voir" data-eq-collection aria-expanded="${collectionOuverte}">${collectionOuverte ? '▴ Cacher ma collection' : '▾ Voir toute ma collection'}</button>
    </section>`;
}

// Onglets 1 à 5 (5 équipes, 0.93.0) : l'équipe en cours en or, les fermées avec le cadenas et leur niveau.
// L'équipe inscrite au championnat porte 🏆. Toucher un onglet ouvert change l'équipe utilisée partout.
export function ongletsEquipes(titre = ''): string {
  const c = S.collection;
  const a = equipeActive(c);
  const champ = equipeEngagee() ? (c.equipeChampionnat ?? 0) : -1;
  return `<div class="eq-onglets" role="tablist" aria-label="${echap(titre || 'Mes équipes')}">${Array.from({ length: NB_EQUIPES }, (_, i) => {
    const ouverte = equipeOuverte(c, i);
    return `<button type="button" role="tab" aria-selected="${i === a}" class="${i === a ? 'on' : ''}${ouverte ? '' : ' ferme'}" data-eq-onglet="${i}"
      aria-label="Équipe ${i + 1}${ouverte ? '' : ` : niveau ${niveauEquipe(i)}`}">${ouverte ? i + 1 : `${icone('cadenas')}<small>niv. ${niveauEquipe(i)}</small>`}${i === champ ? '<i aria-hidden="true">🏆</i>' : ''}</button>`;
  }).join('')}</div>`;
}
export function brancherOngletsEquipes(racine: ParentNode, apres: () => void) {
  racine.querySelectorAll<HTMLButtonElement>('[data-eq-onglet]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.eqOnglet);
    const err = changerEquipeActive(S.collection, i);
    if (err) { ouvrirFenetre(`<h2>${icone('cadenas')} Équipe ${i + 1}</h2><p>${echap(err)}</p><p class="note">Ton niveau de compte monte avec les médailles gagnées en combat.</p><button class="principal" data-fermer>OK</button>`, true); return; }
    sauver(S.collection);
    apres();
  }));
}

// Fenêtre de choix d'une carte (pour l'équipe ou comme coach).
function fenetreChoix(pour: 'equipe' | 'coach', apres: () => void) {
  const eq = equipeDe(S.collection);
  const coach = coachDe(S.collection);
  const libres = cartes().filter((l) => possede(S.collection, l.id) && !eq.includes(l.id) && l.id !== coach)
    .sort((a, b) => (puissanceDe(b, niveauDe(b.id)) ?? 0) - (puissanceDe(a, niveauDe(a.id)) ?? 0));
  const f = ouvrirFenetre(`
    <h2>${pour === 'coach' ? 'Choisir mon coach' : 'Ajouter à mon équipe'}</h2>
    ${pour === 'coach' ? '<p class="note">Il jouera tous tes combats solo. Une carte de l\'équipe choisie comme coach quitte l\'équipe.</p>' : ''}
    ${(pour === 'coach' ? [...libres, ...eq.map((id) => trouverLutteur(id))] : libres).length
      ? `<div class="liste-recrues">${(pour === 'coach' ? [...libres, ...eq.map((id) => trouverLutteur(id))] : libres).map((l) => `<button data-eq-pris="${l.id}" aria-label="${echap(l.nom)}">${miniCarteLutteur(l, etiquette(l), '', niveauDe(l.id))}</button>`).join('')}</div>`
      : '<p>Toutes tes cartes sont déjà prises. Ouvre des boosters pour en avoir d\'autres.</p>'}
    <button class="lien" data-fermer>Annuler</button>`, true);
  activerReflets(f);
  // Signalement d'un joueur (04/12/2026) : le 1er toucher montre la carte en grand (statistiques, actions),
  // avec le bouton pour la prendre ; toucher à côté de la carte ramène à la liste des choix.
  f.querySelectorAll<HTMLButtonElement>('[data-eq-pris]').forEach((b) => b.addEventListener('click', () => apercuChoix(b.dataset.eqPris!, pour, apres)));
}

// La carte en grand, posée par-dessus la liste des choix (qui reste ouverte dessous).
function apercuChoix(id: string, pour: 'equipe' | 'coach', apres: () => void) {
  document.querySelector('.voile-apercu')?.remove();
  const v = document.createElement('div');
  v.className = 'voile voile-carte voile-apercu';
  v.innerHTML = `<div class="fenetre" role="dialog" aria-modal="true">
    <button class="fermer-croix" data-retour aria-label="Retour au choix">✕</button>
    <div class="fenetre-carte">${carteJoueur(trouverLutteur(id))}</div>
    <p class="alerte" data-erreur hidden></p>
    <button class="principal" data-prendre>${pour === 'coach' ? 'Choisir comme coach' : 'Ajouter à mon équipe'}</button>
    <button class="secondaire" data-retour>Retour au choix</button></div>`;
  document.body.appendChild(v);
  activerReflets(v);
  const fermer = () => v.remove();
  v.addEventListener('click', (ev) => { if (ev.target === v || (ev.target as HTMLElement).closest('[data-retour]')) fermer(); });
  v.querySelector('[data-prendre]')!.addEventListener('click', () => {
    const erreur = pour === 'coach' ? choisirCoach(S.collection, id) : ajouterEquipe(S.collection, id);
    if (erreur) { const p = v.querySelector<HTMLElement>('[data-erreur]')!; p.textContent = erreur; p.hidden = false; return; }
    sauver(S.collection);
    fermer();
    fermerFenetre();
    apres();
  });
  v.querySelector<HTMLElement>('.fermer-croix')!.focus({ preventScroll: true });
}

// Boutons de la fiche d'une carte : mettre dans l'équipe ou l'en retirer, en faire le coach.
export function blocEquipeCarte(def: DefLutteur): string {
  if (!possede(S.collection, def.id)) return '';
  if (equipeVerrouillee() && coachDe(S.collection) === def.id) return `<p class="note">${VERROU_COACH} <a class="lien" href="#championnat">Voir le championnat</a></p>`;
  if (equipeVerrouillee() && equipeDe(S.collection).includes(def.id)) return `<p class="note">${VERROU}</p>`;
  const dans = equipeDe(S.collection).includes(def.id);
  const coach = coachDe(S.collection) === def.id;
  // Carte hors de l'équipe (05/12/2026, choix de Corentin) : un seul bouton « Utiliser » (équipe ou coach).
  if (!dans && !coach) return `<div class="eq-carte"><button class="principal bouton-utiliser" data-eq-utiliser="${def.id}">Utiliser</button></div>`;
  return `<div class="eq-carte">
    ${coach ? '<p class="note">✓ C\'est ton coach : il joue tes combats solo.</p>' : dans ? `<button class="secondaire" data-eq-devient-coach="${def.id}">Choisir comme coach</button>` : ''}
    ${coach ? '' : dans ? `<div class="eq-ligne"><button class="bouton-danger" data-eq-retirer="${def.id}">Retirer de mon équipe</button><button class="secondaire" data-eq-changer="${def.id}">Changer</button></div>` : ''}
  </div>`;
}
// changer : « Changer » (04/12/2026) : choisir dans la collection la carte qui prend sa place.
// utiliser : « Utiliser » (05/12/2026) : choisir la place de l'équipe (ou le coach) que la carte prend.
export function brancherEquipeCarte(f: HTMLElement, apres: () => void, changer?: (id: string) => void, utiliser?: (id: string) => void) {
  f.querySelector<HTMLButtonElement>('[data-eq-utiliser]')?.addEventListener('click', (ev) => utiliser?.((ev.currentTarget as HTMLButtonElement).dataset.eqUtiliser!));
  f.querySelector<HTMLButtonElement>('[data-eq-changer]')?.addEventListener('click', (ev) => changer?.((ev.currentTarget as HTMLButtonElement).dataset.eqChanger!));
  const message = (b: HTMLButtonElement, t: string | null) => { if (t) { b.textContent = t; return true; } return false; };
  f.querySelector<HTMLButtonElement>('[data-eq-devient-coach]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (message(b, choisirCoach(S.collection, b.dataset.eqDevientCoach!))) return;
    sauver(S.collection); apres();
  });
  f.querySelector<HTMLButtonElement>('[data-eq-mettre]')?.addEventListener('click', (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (message(b, ajouterEquipe(S.collection, b.dataset.eqMettre!))) return;
    sauver(S.collection); apres();
  });
  f.querySelector<HTMLButtonElement>('[data-eq-retirer]')?.addEventListener('click', (ev) => {
    retirerEquipe(S.collection, (ev.currentTarget as HTMLButtonElement).dataset.eqRetirer!);
    sauver(S.collection); apres();
  });
}

export function brancherMonEquipe(racine: HTMLElement, rafraichir: () => void, ouvrirCarte: (id: string) => void, basculer: () => void) {
  brancherOngletsEquipes(racine, rafraichir);
  racine.querySelector('[data-eq-collection]')?.addEventListener('click', basculer);
  racine.querySelectorAll<HTMLButtonElement>('[data-eq-carte]').forEach((b) => b.addEventListener('click', () => ouvrirCarte(b.dataset.eqCarte!)));
  void lireChampionnat().then((change) => { if (change && racine.isConnected) rafraichir(); }).catch(() => undefined);
  if (equipeVerrouillee()) {
    // Équipe engagée dans le championnat : le coach est verrouillé aussi ; le toucher ouvre sa fiche, qui le dit
    // (signalement 5PtWuhqA, 05/12/2026 : le toucher ne faisait rien).
    racine.querySelectorAll<HTMLButtonElement>('[data-eq-coach]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.eqCoach) ouvrirCarte(b.dataset.eqCoach); }));
    return;
  }
  racine.querySelectorAll<HTMLButtonElement>('[data-eq-ajouter]').forEach((b) => b.addEventListener('click', () => fenetreChoix('equipe', rafraichir)));
  racine.querySelector('[data-eq-coach]')?.addEventListener('click', () => fenetreChoix('coach', rafraichir));
}

// Rappel du coach avant un combat solo (Carrière, entraînement, défis…) : il part au combat directement.
export function blocCoach(id: string): string {
  const l = trouverLutteur(id);
  const bonus = monBonusEquipe(S.collection).total;
  return `<div class="coach-rappel"><span class="vignette">${vignette(l, niveauDe(id))}</span>
    <span><b>Ton coach : ${echap(l.nom)}</b><small>${echap(l.origine)} · ${NOM_RARETE[niveauDe(id)]}${bonus ? ` · bonus d'équipe +${bonus} % de force` : ''}</small></span>
    <a class="lien" href="#collection">Changer</a></div>`;
}
