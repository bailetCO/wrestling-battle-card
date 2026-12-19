// Les Luttes du monde (#luttes), validées par Corentin le 18/12/2026 (maquette : https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc).
// Couché, en Prime Time : une rangée de luttes à faire défiler (filtres Toutes / Jouables / À découvrir), puis la fiche d'une
// lutte (comment on gagne, ce qui change dans le jeu, comment la débloquer, Jouer, épisodes du studio WATW).
// Règles : src/moteur/luttes-monde.ts ; liste et textes : REGLES.primeTime.luttes.
import { REGLES, aNouvelEpisode, estNouvelle, etatLutte, liensLutte, filtrerLuttes, nbJouables, phraseDeblocage, trouverLutte, type FiltreLuttes, type Lutte } from '../../moteur';
import { sauver } from '../collection';
import { ficheAOuvrir, ficheOuverte } from '../luttes-deblocage';
import { cheminImage } from '../../moteur/menu-principal';
import { choisirParmi, creerHasard } from '../../moteur/hasard';
import { jouer } from '../son';
import { S, app, echap, nouvelleGraine } from './commun';
import { coucherEcran, revenir } from './menu-principal';
import { ouvrirDuelPlage } from './duel-plage';
import { ouvrirTapisLibre } from './tapis-libre';

const L = REGLES.primeTime.luttes;
const IMG = import.meta.env?.BASE_URL ?? './';
let filtre: FiltreLuttes = 'tout';
let ouverte: string | null = null; // la fiche ouverte (null : la liste)

const fondLutte = (l: Lutte) => (l.fond ? `url(${IMG}${cheminImage(l.fond)})` : 'none');
/** Les luttes débloquées (classé sur le tapis ou mode histoire, 19/12/2026). */
const ouvertes = () => S.collection.luttesOuvertes ?? [];
const nomEtat = (l: Lutte) => L.etats[etatLutte(l, ouvertes())];
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

function entete(titre: string, retour: string): string {
  return `<header class="pt-entete">
    <button type="button" class="pt-retour-haut" data-lm="${retour}">‹ Retour</button>
    <h1 class="pt-titre pt-av-titre">${echap(titre)}</h1>
    <span class="pt-vide"></span>
    <span class="pt-pieces">${S.collection.dollars ?? 0} <small>pièces</small></span>
  </header>`;
}

function vueListe(): string {
  const f = (['tout', 'jouables', 'decouvrir'] as const);
  return `${entete(L.titre, 'retour')}
  <div class="pt-lm-haut">
    <div class="pt-lm-filtres" role="group">${f.map((x) => `<button type="button" aria-pressed="${x === filtre}" data-filtre="${x}">${echap(L.filtres[x])}</button>`).join('')}</div>
    <span class="pt-lm-compte">${echap(L.compte.replace('{j}', String(nbJouables(ouvertes()))).replace('{n}', String(L.liste.length)))}</span>
  </div>
  <div class="pt-lm-rangee">${filtrerLuttes(filtre, ouvertes()).map((l) => {
    const e = etatLutte(l, ouvertes()), nouveau = estNouvelle(l.id, ouvertes(), S.collection.luttesVues ?? []), episode = !nouveau && aNouvelEpisode(l, S.collection.episodesVus ?? []), video = !!(l.episodes?.long || l.episodes?.court || l.episodes?.carrousel);
    return `<button type="button" class="pt-lm-lutte pt-lm-${e}" data-lutte="${l.id}" style="--pt-img:${fondLutte(l)}">
      <span class="pt-lm-etat pt-lm-${e}">${echap(nomEtat(l))}</span>${nouveau ? `<span class="pt-lm-nouveau">${echap(L.nouveau)}</span>` : episode ? `<span class="pt-lm-nouveau">${echap(L.nouvelEpisode)}</span>` : ''}${video ? `<span class="pt-lm-video" aria-label="${echap(L.episodes)}">${PLAY}</span>` : ''}
      <span class="pt-lm-pays">${echap(l.pays)}</span><b class="pt-titre">${echap(l.nom)}</b><small>${echap(l.gagne)}</small>
    </button>`;
  }).join('')}</div>`;
}

function vueFiche(l: Lutte): string {
  const e = etatLutte(l, ouvertes());
  const epi = (k: 'long' | 'court' | 'carrousel') => {
    const lien = l.episodes?.[k];
    const contenu = `<span class="pt-lm-vign ${k}">${PLAY}</span><span><b>${echap(L.episode[k])}</b><small>${echap(L.plateformes[k])}${lien ? '' : ` · ${echap(L.bientotEpisode)}`}</small></span>`;
    return lien ? `<a class="pt-lm-epi" href="${echap(lien)}" target="_blank" rel="noopener">${contenu}</a>` : `<div class="pt-lm-epi pt-lm-epi-vide">${contenu}</div>`;
  };
  return `${entete(l.nom, 'liste')}
  <div class="pt-lm-fiche">
    <section class="pt-lm-visuel" style="--pt-img:${fondLutte(l)}">
      <div class="pt-etiquettes"><span class="${e === 'jouable' ? 'pt-vif' : ''}">${echap(nomEtat(l))}</span><span>${echap(l.pays)}</span></div>
      <p class="pt-titre pt-lm-nom">${echap(l.nom)}</p>
    </section>
    <section class="pt-lm-col">
      <span class="pt-lm-lab">${echap(L.gagne)}</span><p>${echap(l.gagne)}.</p>
      <span class="pt-lm-lab">${echap(L.jeu)}</span><p>${echap(l.jeu)}.</p>
      <span class="pt-lm-lab">${echap(L.debloquer)}</span><p>${echap(phraseDeblocage(l, ouvertes()))}</p>
      <div class="pt-lm-actions">
        ${e === 'jouable' ? `<button type="button" class="pt-vif-bouton pt-titre" data-jouer="${l.id}">${echap(L.jouer)} ▸</button>` : `<span class="pt-lm-bloquee">${echap(L.bloquee)}</span>`}
        ${l.acces === 'aventure' && e === 'aventure' ? `<a class="pt-contour-bouton pt-titre" href="#amis">${echap(L.classe)}</a><a class="pt-contour-bouton pt-titre" href="#histoire">${echap(L.histoireLien)}</a>` : ''}
      </div>
    </section>
    <section class="pt-lm-col">
      <span class="pt-lm-lab">${echap(L.episodes)}</span>
      <a class="pt-lm-epi pt-lm-doc" href="${echap(L.documentaire.lien)}" target="_blank" rel="noopener"><span class="pt-lm-vign long">${PLAY}</span><span><b>${echap(L.documentaire.titre)}</b><small>${echap(L.documentaire.sous)}</small></span></a>
      ${epi('long')}${epi('court')}${epi('carrousel')}
      <p class="pt-lm-sous">${echap(L.episodesSous)}</p>
    </section>
  </div>`;
}

function lancer(l: Lutte): void {
  if (l.mode === 'tapis') return ouvrirTapisLibre('libre', undefined, () => { location.hash = L.adresse; });
  if (l.mode === 'plage') return ouvrirDuelPlage(choisirParmi(creerHasard(nouvelleGraine()), Object.keys(REGLES.combat3d.duel.plageMonde)), () => { location.hash = L.adresse; });
}

export function ecranLuttes(): void {
  S.partie = null;
  if (ficheAOuvrir) { ouverte = ficheAOuvrir; ficheOuverte(); } // une lutte vient d'être débloquée : sa fiche d'abord
  const l = trouverLutte(ouverte ?? undefined);
  // Sa fiche est vue : plus de « Nouveau » sur sa carte.
  if (l && (S.collection.luttesOuvertes ?? []).includes(l.id) && !(S.collection.luttesVues ?? []).includes(l.id)) { S.collection.luttesVues = [...(S.collection.luttesVues ?? []), l.id]; sauver(S.collection); }
  // Ses épisodes sont vus : plus de « Nouvel épisode » sur sa carte.
  if (l && aNouvelEpisode(l, S.collection.episodesVus ?? [])) { S.collection.episodesVus = [...(S.collection.episodesVus ?? []), ...liensLutte(l)].slice(-100); sauver(S.collection); }
  app.innerHTML = `<main class="pt-menu pt-luttes pt-ecran" aria-label="${echap(L.titre)}">${l ? vueFiche(l) : vueListe()}</main>`;
  const page = app.querySelector<HTMLElement>('.pt-luttes')!;
  page.querySelector('[data-lm="retour"]')?.addEventListener('click', () => { jouer('clic'); ouverte = null; revenir(); });
  page.querySelector('[data-lm="liste"]')?.addEventListener('click', () => { jouer('clic'); ouverte = null; ecranLuttes(); });
  page.querySelectorAll<HTMLElement>('[data-filtre]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); filtre = b.dataset.filtre as FiltreLuttes; ecranLuttes(); }));
  page.querySelectorAll<HTMLElement>('[data-lutte]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); ouverte = b.dataset.lutte ?? null; ecranLuttes(); }));
  page.querySelector<HTMLElement>('[data-jouer]')?.addEventListener('click', () => { jouer('clic'); const x = trouverLutte(ouverte ?? undefined); if (x) lancer(x); });
  coucherEcran(page);
}
