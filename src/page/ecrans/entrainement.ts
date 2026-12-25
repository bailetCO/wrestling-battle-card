// L'Entraînement à plusieurs styles (Corentin, 19/12/2026, maquette validée : https://claude.ai/artifact/FN8mDYogdkdRYxstfrEz7V).
// À gauche les styles de combat, au centre les réglages du style choisi sur son illustration, à droite l'essentiel des règles,
// « Règles complètes » et « Combattre ». Le combat de cartes garde son écran (carriere.ts, ecranArene(true)) ; ce fichier
// en dessine les colonnes et lance les combats 3D (Tapis Libre, plage). Règles : src/moteur/entrainement-styles.ts.
import { LUTTEURS, NATIONS, REGLES, trouverLutteur } from '../../moteur';
import { lancementEntrainement, lireReglagesEntrainement, type ReglagesEntrainement, type StyleEntrainement } from '../../moteur/entrainement-styles';
import { NIVEAUX_REFLEXE } from '../../moteur/tapis-libre-ia';
import { sauver } from '../collection';
import { GABARIT_TAPIS } from '../tapis-libre/gabarit';
import { S, echap } from './commun';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { ouvrirDuelPlage } from './duel-plage';
import { texteReglement } from './duel-monde';
import { ouvrirTapisLibre } from './tapis-libre';

const E = REGLES.primeTime.entrainement, L = E.libelles;
const IMG = import.meta.env?.BASE_URL ?? './';

/** Les réglages retenus (lus une fois, ramenés dans les bornes). */
export function reglagesEnt(): ReglagesEntrainement {
  if (!S.collection.entrainement) S.collection.entrainement = lireReglagesEntrainement(undefined);
  return S.collection.entrainement;
}
const defStyle = (id: StyleEntrainement) => E.styles.find((s) => s.id === id)!;
/** L'illustration du style choisi (une des illustrations de public/ui/fonds/). */
export const fondEntrainement = () => `${IMG}ui/fonds/${defStyle(reglagesEnt().style).fond}.webp`;

/** La colonne de gauche : les styles, rangés par groupe. */
export function navStyles(): string {
  const actif = reglagesEnt().style;
  let groupe = '';
  return `<nav class="ent-styles" aria-label="Style de combat">${E.styles.map((s) => {
    const titre = s.groupe !== groupe ? `<span class="ent-groupe">${echap(E.groupes[s.groupe])}</span>` : '';
    groupe = s.groupe;
    return `${titre}<button type="button" data-ent-style="${s.id}" aria-pressed="${s.id === actif}">${echap(s.nom)}<small>${echap(s.sous)}</small></button>`;
  }).join('')}</nav>`;
}

/** Une ligne de réglage : son nom, puis ses choix (un bouton chacun). */
function ligne(nom: string, cle: keyof ReglagesEntrainement, choix: readonly (readonly [string | number | boolean, string])[], classe = ''): string {
  const v = reglagesEnt()[cle];
  return `<div class="ent-reglage"><span>${echap(nom)}</span><div class="ent-choix ${classe}" role="group" aria-label="${echap(nom)}">${choix.map(([val, txt]) =>
    `<button type="button" data-ent-cle="${cle}" data-ent-val="${String(val)}" aria-pressed="${val === v}">${echap(txt)}</button>`).join('')}</div></div>`;
}
const trois = L.niveaux.map((n, i) => [i, n] as const);

/** L'adversaire du combat de cartes : au hasard, ou celui choisi (« Choisir… » ouvre la liste). */
export function ligneAdversaireCartes(bloque: boolean): string {
  const id = reglagesEnt().adversaireCartes, l = id ? LUTTEURS.find((x) => x.id === id) : undefined;
  return `<div class="ent-reglage"><span>${echap(L.adversaire)}</span><div class="ent-choix" role="group" aria-label="${echap(L.adversaire)}">
    <button type="button" data-ent-cle="adversaireCartes" data-ent-val="" aria-pressed="${!l}" ${bloque ? 'disabled' : ''}>${echap(L.hasard)}</button>
    <button type="button" data-ent-choisir aria-pressed="${!!l}" ${bloque ? 'disabled' : ''}>${l ? echap(l.nom) : echap(L.choisir)}</button></div></div>`;
}

/** Les réglages d'un style 3D (le combat de cartes a les siens, dessinés par carriere.ts). */
export function reglages3D(): string {
  const r = reglagesEnt();
  // Étape 2 (19/12/2026) : la durée, l'adversaire du tapis (un coach du Nexus) et les aides.
  const duree = (cle: 'dureeLibre' | 'dureeFolk' | 'dureeReflexe', m: 'libre' | 'folk' | 'reflexe') => ligne(L.duree, cle, E.durees[m].map(([t], i) => [i, t] as const));
  const advTapis = ligne(L.adversaire, 'adversaireTapis', E.adversairesTapis.map(([m, n]) => [m, n] as const), 'ent-serre');
  if (r.style === 'libre' || r.style === 'folk') return [
    ligne(L.difficulte, 'tapisNiveau', trois),
    r.style === 'libre' ? duree('dureeLibre', 'libre') : duree('dureeFolk', 'folk'),
    advTapis,
    ligne(L.defense, 'defenseMain', L.defenses.map((t, i) => [i === 1, t] as const)),
    r.style === 'libre' ? ligne(L.aide, 'guide', L.aides.map((t, i) => [i === 1, t] as const)) : '',
  ].join('');
  if (r.style === 'reflexe') return [
    ligne(L.niveauReflexe, 'reflexeNiveau', NIVEAUX_REFLEXE.map((_, i) => [i, String(i)] as const), 'ent-treize'),
    `<p class="ent-phrase">${echap(NIVEAUX_REFLEXE[r.reflexeNiveau].nom)} · ${echap(NIVEAUX_REFLEXE[r.reflexeNiveau].phrase ?? '')}</p>`,
    duree('dureeReflexe', 'reflexe'),
    advTapis,
    ligne(L.sol, 'solOlympique', L.sols.map((t, i) => [i === 1, t] as const)),
    ligne(L.aide, 'aideSignal', L.aidesReflexe.map((t, i) => [i === 1, t] as const)),
  ].join('');
  if (r.style === 'plage') return [
    ligne(L.adversaire, 'plageAdversaire', E.plage),
    ligne(L.difficulte, 'plageNiveau', trois),
    ligne(L.duree, 'dureePlage', E.dureesPlage.map(([t], i) => [i, t] as const)),
  ].join('');
  return '';
}

/** Combat de cartes : l'aide « Conseils du coach » (l'action conseillée s'entoure d'or pendant le combat). */
export const ligneConseils = () => ligne(L.aide, 'conseils', L.aides3.map((t, i) => [i === 1, t] as const));

/** L'essentiel des règles du style choisi (le combat de cartes : avec les chiffres du jeu). */
function essentiel(style: StyleEntrainement): readonly string[] {
  if (style !== 'cartes') return E.regles[style];
  return [
    `Gagne ${REGLES.periodesPourGagner} périodes sur 3 ; un tombé gagne tout. Chacun choisit son action en secret.`,
    'Défense bloque Attaque ; Feinte bat Défense et Contre ; Contre bat Défense.',
    'Chaque action coûte de l’endurance : en zone rouge, elle rate souvent.',
  ];
}
export function blocRegles(apres = ''): string {
  const s = defStyle(reglagesEnt().style);
  return `<section class="ent-regles"><h2>${echap(L.essentiel.replace('{style}', s.nom))}</h2>
    <ul>${essentiel(s.id).map((t) => `<li>${echap(t)}</li>`).join('')}</ul>
    <button type="button" class="lien ent-completes" data-ent-regles>${echap(L.completes)} →</button>${apres}</section>`;
}
/** La colonne de droite d'un style 3D : les règles, puis « Combattre ». */
export function droite3D(): string {
  const s = defStyle(reglagesEnt().style);
  return `${blocRegles()}<div class="ent-combat"><p class="note">${echap(L.gainsTroisD)}</p>
    <button type="button" class="principal gros" data-ent-combattre>${echap(L.combattre.replace('{style}', s.nom))}</button></div>`;
}

/** Revenir à l'Entraînement après un combat 3D (redessiné s'il est déjà à l'adresse). */
function revenir(): void {
  if (location.hash === '#rapide') window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = '#rapide';
}
function lancer3D(): void {
  const l = lancementEntrainement(reglagesEnt());
  if (l.type === 'plage') return ouvrirDuelPlage(l.adversaire, revenir, l.niveau, l.dureeS ?? undefined);
  if (l.type !== 'tapis') return;
  if (l.guide) return ouvrirTapisLibre('libre', undefined, revenir, { court: false, fini: revenir });
  // Un coach du Nexus : son visage et son nom sur la licence ; sans prime (« Pour le plaisir »).
  const contre = l.adversaire ? { modele: l.adversaire.modele, nom: l.adversaire.nom, niveau: l.mode === 'reflexe' ? 1 : l.niveau, fin: () => L.gainsTroisD } : undefined;
  const commun = { direct: true, ...(l.periodesS ? { periodesS: l.periodesS } : {}) };
  ouvrirTapisLibre(l.mode, contre, revenir, undefined, l.mode === 'reflexe'
    ? { ...commun, niveauReflexe: l.niveau, expert: true, sol: l.sol, ...(l.aideSignal > 1 ? { aideSignal: l.aideSignal } : {}) }
    : { ...commun, niveau: l.niveau, expert: l.defenseMain });
}

/** Les règles complètes : l'écran Règles pour les cartes, la fiche du Tapis Libre, ou celle de la plage. */
function reglesCompletes(): void {
  const style = reglagesEnt().style, s = defStyle(style);
  if (style === 'cartes') { location.hash = '#regles'; return; }
  let liste = '';
  if (style === 'plage') liste = `<ul><li>${echap(texteReglement('plage'))}.</li>${E.regles.plage.map((t) => `<li>${echap(t)}</li>`).join('')}</ul>`;
  else {
    const doc = new DOMParser().parseFromString(GABARIT_TAPIS, 'text/html');
    liste = `<ul>${doc.getElementById(`regles-${style}`)?.innerHTML ?? ''}</ul>`; // le texte du jeu lui-même (gabarit.ts)
  }
  ouvrirFenetre(`<h2>${echap(s.nom)}</h2><div class="ent-fiche">${liste}</div><button class="secondaire" data-fermer>Fermer</button>`, true);
}

/** La liste des adversaires du combat de cartes, par nation. */
function choisirAdversaire(redessiner: () => void): void {
  const actuel = reglagesEnt().adversaireCartes;
  const f = ouvrirFenetre(`<h2>${echap(L.choisirTitre)}</h2><p class="note">${echap(L.choisirNote)}</p>
    <div class="ent-liste">${NATIONS.map((n) => {
      const ls = LUTTEURS.filter((l) => l.nation === n.id);
      return ls.length ? `<section><h3>${echap(n.nom)}</h3><div>${ls.map((l) => `<button type="button" data-ent-adv="${l.id}" aria-pressed="${l.id === actuel}">${echap(l.nom)}</button>`).join('')}</div></section>` : '';
    }).join('')}</div><button class="secondaire" data-fermer>Fermer</button>`, true);
  f.classList.add('ent-fenetre');
  f.querySelectorAll<HTMLButtonElement>('[data-ent-adv]').forEach((b) => b.addEventListener('click', () => {
    reglagesEnt().adversaireCartes = b.dataset.entAdv!; sauver(S.collection); fermerFenetre(); redessiner();
  }));
}

/** Les boutons de l'Entraînement (styles, réglages, règles, adversaire, combat 3D). */
export function brancherEntrainement(racine: ParentNode, redessiner: () => void): void {
  racine.querySelectorAll<HTMLButtonElement>('[data-ent-style]').forEach((b) => b.addEventListener('click', () => {
    reglagesEnt().style = b.dataset.entStyle as StyleEntrainement; sauver(S.collection); redessiner();
  }));
  racine.querySelectorAll<HTMLButtonElement>('[data-ent-cle]').forEach((b) => b.addEventListener('click', () => {
    const cle = b.dataset.entCle as keyof ReglagesEntrainement, v = b.dataset.entVal!;
    const r = reglagesEnt() as unknown as Record<string, unknown>;
    r[cle] = v === 'true' ? true : v === 'false' ? false : v === '' ? null : /^\d+$/.test(v) ? Number(v) : v;
    S.collection.entrainement = lireReglagesEntrainement(r); sauver(S.collection); redessiner();
  }));
  racine.querySelector('[data-ent-choisir]')?.addEventListener('click', () => choisirAdversaire(redessiner));
  racine.querySelector('[data-ent-regles]')?.addEventListener('click', reglesCompletes);
  racine.querySelector('[data-ent-combattre]')?.addEventListener('click', lancer3D);
}

/** L'adversaire choisi pour le combat de cartes (s'il existe et n'est pas la carte jouée). */
export function adversaireCartesChoisi(moi: string): string | null {
  const id = reglagesEnt().adversaireCartes;
  return id && id !== moi && LUTTEURS.some((l) => l.id === id) ? trouverLutteur(id).id : null;
}
