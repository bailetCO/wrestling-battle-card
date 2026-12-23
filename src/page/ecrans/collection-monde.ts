// La collection dans le monde ouvert (Corentin, 10/12/2026 ; maquette validée « 5 idées ») : les écrans.
//   - le Carnet des lutteurs (une page par nation) et la fiche d'un lutteur ;
//   - la carte gagnée sur le tapis : l'enjeu montré avant le combat, le trophée montré après ;
//   - l'Album de l'archipel (une page par île) ;
//   - l'avis de recherche de la semaine.
// Ici : le dessin et les gestes. Les règles sont dans src/moteur (carnet.ts, album.ts, avis-recherche.ts), le lien avec
// la sauvegarde dans src/page/carnet-monde.ts. Les fenêtres se posent sur le monde par l'« hôte » que l'écran du
// monde (monde.ts) branche au démarrage : même voile et même croix que les autres sections.
import {
  NATIONS, REGLES, avancementPageCarnet, casesAlbum, chiffresFiche, compteursCarnet, enjeuVictoire, fantomesDeLaSemaine, ficheEnCouleur, ficheOuverte, gardienDe,
  iconeObjetCollection, indicesAvis, lundiDe, nomObjetCollection, numeroFiche, pageDeLaFiche, pagesAlbum, pagesCarnet, phraseDuLutteur, pontLibre, pourcentAlbum,
  recompenseAvis, tamponAlbum, tempsFiche, texteDelaiAvis, totalAlbum, trouverLutteur, type DefLutteur, type SourceCombat,
} from '../../moteur';
import type { CombatMonde } from '../../moteur/monde';
import { NOM_RARETE } from '../carte';
import { jourDe } from '../club';
import { fondDe } from '../fonds';
import { possede, sauver } from '../collection';
import { finCombatAvis, gagnerCarteChampion, noterCombatMonde, objetsDejaLa, prendreRecompenseAlbum, texteGain, type GainCarnet } from '../carnet-monde';
import { jouer } from '../son';
import { niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { S, echap } from './commun';
import { icone } from './icones';

const K = REGLES.carnet, A = REGLES.album, V = REGLES.avisRecherche;
const IMG = import.meta.env?.BASE_URL ?? './';

/** Ce que l'écran du monde prête à ces fenêtres. */
export interface HoteCollection {
  /** Pose une fenêtre plein écran sur le monde (elle remplace celle qui est ouverte) et rend sa boîte. */
  poser: (cle: string, classe: string, label: string) => HTMLElement | null;
  fermer: () => void;
  /** La fiche « carte équipée » d'une carte du joueur ; sa croix ramène au Carnet. */
  ficheCarte: (id: string) => void;
  /** La Carte en grand, sur l'archipel. */
  carte: () => void;
  /** Le portrait d'un personnage du monde (null : il n'en a pas). */
  visage: (perso: string) => string | null;
  /** Le joueur peut-il aller sur cette île ? */
  ouvert: (lieu: string) => boolean;
  /** La sauvegarde a changé : le monde se met à jour (et propose la nouvelle carte à l'équipe ou au Club). */
  rafraichir: () => void;
}
let hote: HoteCollection | null = null;
/** Pose une fenêtre sur le monde, avec l'illustration de sa section (choisie dans src/page/fonds.ts). */
function poser(cle: string, classe: string, label: string, fond: string): HTMLElement | null {
  const boite = hote?.poser(cle, classe, label) ?? null, f = fondDe(fond);
  if (boite && f) boite.style.setProperty('--cn-fond', `url(${IMG}ui/fonds/${f}.webp)`);
  return boite;
}
export function brancherCollectionMonde(h: HoteCollection): void { hote = h; }

const ICONES = {
  parle: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.5h12v8.5H8.5L5 14v-3H2z" fill="currentColor"/></svg>',
  combat: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2l11 11-1.5 1.5L1.5 3.5zM13 2L2 13l1.5 1.5L14.5 3.5z" fill="currentColor"/></svg>',
  battu: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l2.1 4.6 5 .5-3.8 3.4 1.1 4.9L8 11.9 3.6 14.4l1.1-4.9L.9 6.1l5-.5z" fill="currentColor"/></svg>',
  carte: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="1.5" width="9" height="13" rx="2" fill="currentColor"/></svg>',
};
const OMBRE = '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M6 110C6 80 24 68 40 63h20c16 5 34 17 34 47z"/><rect x="42" y="46" width="16" height="20" rx="5"/><ellipse cx="50" cy="33" rx="17" ry="20"/></svg>';
const barre = (fait: number, total: number) => `<span class="cn-barre"><i style="width:${Math.max(0, Math.min(100, (fait / Math.max(1, total)) * 100))}%"></i></span>`;
const pl = (n: number, mot: string) => `${mot}${n > 1 ? 's' : ''}`;
const aLaCarte = (id: string) => possede(S.collection, id);
const numero = (id: string) => String(numeroFiche(id)).padStart(3, '0');
const nomIle = (lieu: string) => REGLES.voyage.escales.find((e) => e.lieu === lieu)?.nom ?? lieu;
const deLIle = (lieu: string) => { const n = nomIle(lieu); return n.startsWith('L’') ? n.replace(/^L’/, 'l’') : `l’${n}`; };
const sur = (boite: HTMLElement, sel: string, f: (b: HTMLElement) => void) => boite.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => f(b)));

/** La carte d'une fiche : en couleur, grise, ou en ombre noire (« ? ? ? »). */
function carteDeFiche(l: DefLutteur): string {
  const c = S.collection.carnet, a = aLaCarte(l.id);
  if (!ficheOuverte(c, l.id, a)) return `<span class="cn-ombre">${OMBRE}<b>? ? ?</b></span>`;
  return `<span class="cn-carte${ficheEnCouleur(c, l.id, a) ? '' : ' cn-grise'}">${miniCarteLutteur(l, '', '', a ? niveauDe(l.id) : l.rarete)}</span>`;
}
const tempsHTML = (id: string) => {
  const t = tempsFiche(S.collection.carnet, id, aLaCarte(id));
  return `<span class="cn-ligne" aria-hidden="true"><i class="${t.croise ? 'on' : ''}">${ICONES.parle}</i><i class="${t.affronte ? 'on' : ''}">${ICONES.combat}</i><i class="cn-v${t.battu ? ' on' : ''}">${ICONES.battu}</i><i class="${t.carte ? 'on' : ''}">${ICONES.carte}</i></span>`;
};

// ---------- Le Carnet des lutteurs ----------
let pageVue = '';
/** Ouvre le Carnet, sur la page demandée (sinon la dernière vue, sinon la première). */
export function ouvrirCarnet(page?: string, aideOuverte = false): void {
  const pages = pagesCarnet(), p = pages.find((x) => x.id === (page ?? pageVue)) ?? pages[0];
  pageVue = p.id;
  const boite = poser(`carnet-${p.id}-${aideOuverte}`, 'cn-carnet', 'Carnet des lutteurs', '@carnet');
  if (!boite) return;
  const c = S.collection, n = compteursCarnet(c.carnet, aLaCarte), a = avancementPageCarnet(c.carnet, p, aLaCarte);
  const compteur = (v: number, ico: string, mot: string) => `<div><b>${v}</b><span>${ico}${mot}</span></div>`;
  boite.innerHTML = `<div class="mp-haut"><h2>Carnet des lutteurs</h2>
      <button type="button" class="mp-aide-bouton" data-cn-aide aria-label="Explications">?</button>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    <p class="cn-sous">Coach ${echap(c.coach ?? '')} · ${n.total} lutteurs à découvrir</p>
    <div class="cn-cpt">${compteur(n.croises, ICONES.parle, 'croisés')}${compteur(n.affrontes, ICONES.combat, 'affrontés')}${compteur(n.battus, ICONES.battu, 'battus')}${compteur(n.cartes, ICONES.carte, 'cartes')}</div>
    <div class="cn-puces" role="tablist" aria-label="Pages du carnet">${pages.map((x) => {
      const av = avancementPageCarnet(c.carnet, x, aLaCarte);
      return `<button type="button" role="tab" data-cn-page="${x.id}" aria-selected="${x.id === p.id}" class="${x.id === p.id ? 'on' : ''}">${echap(x.nom)}${x.id === p.id ? ` ${av.ouvertes}/${av.total}` : ''}</button>`;
    }).join('')}</div>
    <div class="cn-grille">${p.cartes.map((id) => {
      const l = trouverLutteur(id), ouverte = ficheOuverte(c.carnet, id, aLaCarte(id));
      return `<button type="button" class="cn-f" data-cn-fiche="${id}" aria-label="Fiche n° ${numero(id)} : ${ouverte ? echap(l.nom) : 'lutteur pas encore rencontré'}"><small>N° ${numero(id)}</small>${carteDeFiche(l)}${tempsHTML(id)}</button>`;
    }).join('')}</div>
    <div class="cn-pied"><div class="cn-barre-txt"><span>Page ${echap(p.nom)}</span><b>${a.ouvertes} ${pl(a.ouvertes, 'fiche')} ${pl(a.ouvertes, 'ouverte')} sur ${a.total}</b></div>${barre(a.ouvertes, a.total)}
      <button type="button" class="secondaire cn-sec" data-cn-album>Album de l’archipel</button></div>
    ${aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-cn-aide aria-label="Fermer les explications">✕</button><h3>Carnet des lutteurs</h3>
      <p class="note">${echap(K.textes.aide)}</p>
      <p class="note">${ICONES.parle} croisé (tu lui as parlé) · ${ICONES.combat} affronté · ${ICONES.battu} battu · ${ICONES.carte} sa carte est dans ta collection.</p>
      <p class="note">La première victoire contre un lutteur du monde (gardien d’un pont, adversaire de la Carrière, fantôme de l’Île des Lutteurs) te donne sa carte si elle te manque. Un Légendaire donne ${K.carteGagnee.fragmentsLegendaire} fragments de sa carte.</p></div>` : ''}`;
  sur(boite, '[data-mp-fermer]', () => hote?.fermer());
  sur(boite, '[data-cn-aide]', () => ouvrirCarnet(p.id, !aideOuverte));
  sur(boite, '[data-cn-page]', (b) => { jouer('pop'); ouvrirCarnet(b.dataset.cnPage); });
  sur(boite, '[data-cn-fiche]', (b) => { jouer('pop'); ouvrirFicheCarnet(b.dataset.cnFiche!); });
  sur(boite, '[data-cn-album]', () => ouvrirAlbum());
  boite.querySelector('.cn-puces .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/** La fiche d'un lutteur. `retour` : ce que fait « Retour » (par défaut : le carnet, à sa page). */
export function ouvrirFicheCarnet(id: string, retour: () => void = () => ouvrirCarnet(pageDeLaFiche(id)?.id), croix: () => void = () => hote?.fermer()): void {
  const l = trouverLutteur(id), c = S.collection, a = aLaCarte(id), page = pageDeLaFiche(id), ouverte = ficheOuverte(c.carnet, id, a);
  const boite = poser(`fiche-carnet-${id}`, 'cn-carnet cn-fiche', ouverte ? `Fiche de ${l.nom}` : 'Fiche d’un lutteur pas encore rencontré', '@carnet');
  if (!boite) return;
  const t = tempsFiche(c.carnet, id, a), f = chiffresFiche(c.carnet, id), T = K.textes;
  const nation = NATIONS.find((x) => x.id === l.nation)?.nom ?? '';
  const enjeu = enjeuVictoire(c.carnet, id, 'gardien', a);
  const etat = !ouverte ? T.inconnu : a ? T.carte : t.battu ? T.battu : t.affronte ? (enjeu ? T.affronte : T.affronteSansCarte) : T.croise;
  const etape = (on: boolean, ico: string, mot: string) => `<div class="${on ? 'ok' : ''}">${ico}${mot}</div>`;
  const stat = (v: number | string, mot: string) => `<div><b>${v}</b>${mot}</div>`;
  boite.innerHTML = `<div class="mp-haut"><h2>Fiche n° ${numero(id)}</h2><button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    <p class="cn-sous">Carnet des lutteurs · ${echap(page?.nom ?? '')}</p>
    <div class="cn-fiche-haut">${carteDeFiche(l)}
      <div><h3>${ouverte ? echap(l.nom) : '? ? ?'}</h3>
        ${ouverte ? `<p><span class="cn-pastille" data-rarete="${l.rarete}">${NOM_RARETE[l.rarete]}</span></p><p>${echap(l.origine)}${nation && nation !== l.origine ? ` · ${echap(nation)}` : ''}<br>${echap(l.style)}</p>` : ''}
        <p class="cn-etat">${echap(etat)}</p></div></div>
    <div class="cn-etapes">${etape(t.croise, ICONES.parle, 'Croisé')}${etape(t.affronte, ICONES.combat, 'Affronté')}${etape(t.battu, ICONES.battu, 'Battu')}${etape(t.carte, ICONES.carte, 'Carte')}</div>
    <div class="cn-stats">${stat(f.discussions, pl(f.discussions, 'discussion'))}${stat(f.combats, pl(f.combats, 'combat'))}${stat(f.combats ? f.victoires : '–', pl(f.victoires, 'victoire'))}${stat(f.combats ? f.defaites : '–', pl(f.defaites, 'défaite'))}</div>
    ${t.croise ? `<div class="cn-bulle">« ${echap(phraseDuLutteur(l))} »<small>Ce qu’il t’a dit, la première fois</small></div>` : ''}
    ${f.ou ? `<div class="cn-ou"><i></i><span>Vu pour la première fois ${echap(f.ou)}.</span></div>` : ''}
    <div class="cn-pied cn-choix">${a ? '<button type="button" class="principal cn-pri" data-cn-carte>Voir sa carte</button>' : '<button type="button" class="principal cn-pri" data-cn-plan>Le retrouver sur la Carte</button>'}
      <button type="button" class="secondaire cn-sec" data-cn-retour>Retour au carnet</button></div>`;
  sur(boite, '[data-mp-fermer]', () => croix());
  sur(boite, '[data-cn-retour]', () => retour());
  sur(boite, '[data-cn-carte]', () => hote?.ficheCarte(id));
  sur(boite, '[data-cn-plan]', () => hote?.carte());
}

// ---------- La carte se gagne sur le tapis ----------
/** L'encart « En jeu : sa carte », sous la phrase du lutteur qui propose le combat. Rien si la victoire ne donne rien. */
export function blocEnjeu(carte: string, source: SourceCombat): HTMLElement | null {
  // L'avis de recherche a sa propre récompense (sa carte, ou plus de fragments pour un Légendaire).
  const avis = source === 'avis' && S.collection.avis ? recompenseAvis(S.collection.avis) : null;
  const enjeu = avis ? (avis.carte ? 'carte' : 'fragments') : enjeuVictoire(S.collection.carnet, carte, source, aLaCarte(carte));
  if (!enjeu) return null;
  const l = trouverLutteur(carte), d = document.createElement('div'), fragments = avis?.fragments?.n ?? K.carteGagnee.fragmentsLegendaire;
  d.className = 'cn-enjeu';
  d.innerHTML = `<span class="cn-carte">${miniCarteLutteur(l, '', '', l.rarete)}</span><p><b>En jeu : ${enjeu === 'carte' ? 'sa carte' : 'des fragments'}</b><strong>${echap(l.nom)} · ${NOM_RARETE[l.rarete]}</strong>${
    echap(enjeu === 'carte' ? K.textes.enjeuCarte : K.textes.enjeuFragments.replace('{n}', String(fragments)).replace('{total}', String(REGLES.collection.fragmentsPourLegendaire)))}</p>`;
  return d;
}

interface Trophee { carte: string; gain: GainCarnet; qui: string; pieces: number; suite: string }
let trophees: Trophee[] = [];
/** Un trophée attend-il d'être montré ? */
export const tropheeEnAttente = (): boolean => trophees.length > 0;
/** Montre la carte gagnée par-dessus le monde (rien si aucune n'attend). « Continuer » rend la main au monde, qui
 * propose ensuite la carte à l'équipe ou au Club (fenêtre « Nouvelle carte »). */
export function montrerCarteGagnee(): boolean {
  const t = trophees[0];
  if (!t || !hote || document.querySelector('.oe-fete')) return false; // la fête d'une mission est transparente : elle passe d'abord, seule
  const l = trouverLutteur(t.carte), g = t.gain;
  // Un champion de New York : sa carte n'a pas de fiche dans le Carnet ; un double se dit (« +1 »), il ne passe pas pour une nouvelle carte.
  const horsCarnet = g.exemplaires !== undefined, double = (g.exemplaires ?? 1) > 1;
  const boite = poser(`trophee-${t.carte}`, 'cn-victoire', 'Carte gagnée', '@trophee');
  if (!boite) return false;
  const total = REGLES.collection.fragmentsPourLegendaire;
  boite.innerHTML = `<div class="cn-rayons" aria-hidden="true"></div>
    <h2>VICTOIRE</h2><p class="cn-score">Tu bats ${echap(t.qui)}</p>
    <div class="cn-ruban">${g.carte ? 'CARTE GAGNÉE' : 'FRAGMENTS GAGNÉS'}</div>
    <div class="cn-porte">${g.carte ? `<span class="cn-nouv">${double ? '+1' : 'Nouvelle !'}</span>` : `<span class="cn-nouv">+${g.fragments?.n ?? 0}</span>`}<span class="cn-carte${g.carte ? '' : ' cn-grise'}">${miniCarteLutteur(l, '', '', l.rarete)}</span></div>
    <p class="cn-texte">${g.carte ? (double ? `<b>${echap(l.nom)}</b> : tu as maintenant ${g.exemplaires} exemplaires de sa carte.` : `<b>${echap(l.nom)}</b>${horsCarnet ? ` (${NOM_RARETE[l.rarete]})` : ''} rejoint ta collection.`) : `<b>+${g.fragments?.n ?? 0} fragments</b> de ${echap(l.nom)} : ${g.fragments?.total ?? 0} / ${total}.<br>Les fragments se changent en carte à la Forge.`}${t.suite ? `<br>${echap(t.suite)}` : ''}</p>
    <div class="cn-gains">${t.pieces ? `<span>${icone('piece', 'mg-ico')}+${t.pieces}</span>` : ''}${horsCarnet ? '' : `<span>${ICONES.battu}Carnet : ${g.battus} ${pl(g.battus, 'battu')}</span>`}</div>
    <div class="cn-choix${horsCarnet ? '' : ' cn-deux'}">${horsCarnet ? '' : `<button type="button" class="secondaire cn-sec" data-cn-fiche="${t.carte}">Voir sa fiche</button>`}<button type="button" class="principal cn-pri" data-cn-continuer>Continuer</button></div>`;
  jouer('niveau');
  const finir = () => { trophees = trophees.filter((x) => x !== t); };
  sur(boite, '[data-cn-continuer]', () => { finir(); hote?.fermer(); hote?.rafraichir(); });
  const suite = () => { hote?.fermer(); hote?.rafraichir(); };
  sur(boite, '[data-cn-fiche]', () => { finir(); ouvrirFicheCarnet(t.carte, suite, suite); });
  return true;
}

/** D'où vient le combat du monde en cours (rien : un combat que le Carnet ne suit pas). */
function sourceEnCours(carriere: boolean): { source: SourceCombat; ou: string } | null {
  if (S.gardien) return { source: 'gardien', ou: gardienDe(S.gardien)?.pont ?? '' };
  if (S.malik) return { source: 'malik', ou: 'malik' };
  if (S.fantomeIle !== null) return { source: 'ileLutteurs', ou: 'lutteurs' };
  // Le Rival, Toto, le Coureur jouent une carte sous leur propre nom : ce n'est pas ce lutteur que le joueur affronte.
  if (S.avis || S.rivalMonde || S.coureur || S.toto || S.cocoachBunker !== null || S.defiJour) return null;
  return carriere ? { source: 'carriere', ou: 'carriere' } : null;
}
function apresVictoire(carte: string, gain: GainCarnet | null, qui: string, pieces: number, suite: string, trophee: boolean): string {
  if (!gain) return '';
  if (trophee) trophees.push({ carte, gain, qui, pieces, suite });
  return texteGain(gain, carte);
}
const suiteGardien = (perso: string): { qui: string; pieces: number; suite: string } => {
  const g = gardienDe(perso), ile = g ? REGLES.voyage.escales.find((e) => 'pont' in e && e.pont === g.pont) : null;
  return { qui: g?.gardien.nom ?? 'le gardien', pieces: g?.gardien.pieces ?? 0, suite: g && ile && pontLibre(S.collection.ponts, g.pont) ? `Le pont de ${deLIle(ile.lieu)} est ouvert.` : '' };
};
/** Fin d'un combat contre l'ordinateur (fin.ts) : le Carnet note le combat ; rend la phrase du gain (carte ou fragments), ou ''. */
export function carnetFinCombat(carte: string, gagne: boolean, carriere: boolean): string {
  const s = sourceEnCours(carriere);
  if (!s) return '';
  const gain = noterCombatMonde(S.collection, carte, gagne, s.source, s.ou);
  if (s.source === 'gardien' && S.gardien) { const x = suiteGardien(S.gardien); return apresVictoire(carte, gain, x.qui, x.pieces, x.suite, true); }
  if (s.source === 'ileLutteurs') return apresVictoire(carte, gain, fantomesDeLaSemaine(lundiDe(jourDe()))[S.fantomeIle ?? 0]?.pseudo ?? 'le lutteur', REGLES.ileLutteurs.pieces, '', true);
  return apresVictoire(carte, gain, trouverLutteur(carte).nom, 0, '', false); // Carrière : la phrase suffit, à l'écran de fin
}
/** Un champion de New York donne sa carte (arène : l'Épique ; son étage de la tour : la Légendaire) : elle entre dans la collection, et
 * se montre au retour dans le monde comme celle d'un gardien de pont (Corentin, séance iPhone du 23/12/2026). */
export function carteChampionGagnee(carte: string, pieces: number, suite = ''): void {
  trophees.push({ carte, gain: gagnerCarteChampion(S.collection, carte), qui: trouverLutteur(carte).nom, pieces, suite });
}
/** Un combat du monde passé comme gagné (aperçu d'essai) : mêmes notes et mêmes gains qu'une vraie victoire. */
export function carnetCombatPasse(combat: CombatMonde, ref: { gardien: string | null; ile: number | null }): string {
  if (combat === 'gardien' && ref.gardien) {
    const g = gardienDe(ref.gardien), x = suiteGardien(ref.gardien);
    return g ? apresVictoire(g.gardien.carte, noterCombatMonde(S.collection, g.gardien.carte, true, 'gardien', g.pont), x.qui, x.pieces, x.suite, true) : '';
  }
  if (combat === 'ileLutteurs' && ref.ile !== null) {
    const f = fantomesDeLaSemaine(lundiDe(jourDe()))[ref.ile];
    return f ? apresVictoire(f.carte, noterCombatMonde(S.collection, f.carte, true, 'ileLutteurs', 'lutteurs'), f.pseudo, REGLES.ileLutteurs.pieces, '', true) : '';
  }
  if (combat === 'malik') { noterCombatMonde(S.collection, REGLES.malik.carte, true, 'malik', 'malik'); return ''; }
  return '';
}
/** Fin du combat contre le lutteur de l'avis de recherche : rend la phrase de fin. */
export function avisFinCombat(gagne: boolean): string {
  const r = finCombatAvis(S.collection, jourDe(), gagne), T = V.textes;
  if (!r) return '';
  const nom = trouverLutteur(r.carte).nom;
  if (!gagne) return `${nom} : « ${T.perdu} »`;
  const plus = apresVictoire(r.carte, r.gain, nom, r.pieces, 'Avis de recherche classé.', true);
  return `${nom} : « ${T.gagne} » +${r.pieces} pièces. ${plus}`.trim();
}

// ---------- L'Album de l'archipel ----------
const dejaLa = () => objetsDejaLa(S.collection);
/** L'avancement de chaque île, pour la Carte en grand : le pourcentage (null : île fermée), et le résumé de l'album. */
export function albumPourCarte(): { pourcent: Record<string, number | null>; fait: number; total: number; pagesFinies: number; pages: number } {
  const e = S.collection.carnet, t = totalAlbum(e, dejaLa());
  return { ...t, pourcent: Object.fromEntries(pagesAlbum().map((p) => [p.lieu, hote?.ouvert(p.lieu) === false ? null : pourcentAlbum(casesAlbum(p, e, dejaLa()))])) };
}
let pageAlbumVue = '';
/** Ouvre l'Album, à la page d'une île (sinon la dernière vue, sinon la première). */
export function ouvrirAlbum(lieu?: string, aideOuverte = false, message = ''): void {
  const pages = pagesAlbum(), rang = Math.max(0, pages.findIndex((x) => x.lieu === (lieu ?? pageAlbumVue))), p = pages[rang];
  pageAlbumVue = p.lieu;
  const boite = poser(`album-${p.lieu}-${aideOuverte}-${message}`, 'al-album', 'Album de l’archipel', '@album');
  if (!boite) return;
  const e = S.collection.carnet, c = casesAlbum(p, e, dejaLa()), tampon = tamponAlbum(p.lieu, e, dejaLa()), ouverte = hote?.ouvert(p.lieu) !== false;
  const titre = (nom: string, l: boolean[]) => `<h3>${nom}<b>${l.filter(Boolean).length} / ${l.length}</b></h3>`;
  const lutteurs = p.lutteurs.map((id, i) => {
    const l = trouverLutteur(id), connue = ficheOuverte(e, id, aLaCarte(id));
    return connue ? `<button type="button" class="al-lut cn-carte${c.lutteurs[i] ? '' : ' cn-grise'}" data-al-fiche="${id}" aria-label="${echap(l.nom)}${c.lutteurs[i] ? ' : battu' : ' : pas encore battu'}">${miniCarteLutteur(l, '', '', l.rarete)}</button>`
      : `<button type="button" class="al-lut al-vide" data-al-fiche="${id}" aria-label="Lutteur pas encore rencontré">?</button>`;
  }).join('');
  const persos = p.persos.map((x, i) => {
    const v = c.persos[i] ? x.ids.map((id) => hote?.visage(id)).find(Boolean) : null;
    return `<div class="al-rond${c.persos[i] ? '' : ' non'}"><span>${c.persos[i] ? (v ? `<img src="${v}" alt="">` : echap(x.nom.charAt(0))) : '?'}</span>${echap(x.nom)}</div>`;
  }).join('');
  const objets = p.trouvailles.map((id, i) => (c.trouvailles[i] ? `<div class="al-obj" title="${echap(nomObjetCollection(id))}">${icone(iconeObjetCollection(id), 'obj-ico')}</div>` : '<div class="al-obj non">?</div>')).join('');
  const T = A.textes;
  boite.innerHTML = `<div class="al-feuille">
    <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button>
    <button type="button" class="mp-aide-bouton" data-al-aide aria-label="Explications">?</button>
    <h2><small>Album · page ${rang + 1} sur ${pages.length}</small>${echap(nomIle(p.lieu).replace(/^L’/, ''))}</h2>
    <span class="al-tampon al-${ouverte ? tampon : 'ferme'}">${!ouverte ? 'FERMÉE' : tampon === 'dore' ? 'COMPLÈTE' : tampon === 'aPrendre' ? 'COMPLÈTE !' : 'EN COURS'}</span>
    <div class="al-corps">
      ${!ouverte ? `<p class="al-note">${echap(T.fermee)}</p>` : ''}
      ${p.lutteurs.length ? `${titre('Lutteurs à battre', c.lutteurs)}<div class="al-rang">${lutteurs}</div>` : ''}
      ${p.persos.length ? `${titre('Personnages rencontrés', c.persos)}<div class="al-ronds">${persos}</div>` : ''}
      ${p.trouvailles.length ? `${titre('Trouvailles de l’île', c.trouvailles)}<div class="al-objets">${objets}</div>` : ''}
    </div>
    <div class="al-pied">${message ? `<p class="al-note"><b>${echap(message)}</b></p>` : ''}
      <div class="cn-barre-txt"><span>Page de ${echap(deLIle(p.lieu))}</span><b>${c.fait} sur ${c.total}</b></div>${barre(c.fait, c.total)}
      <div class="al-recomp"><span class="al-sachet" aria-hidden="true">★</span><span>${tampon === 'dore' ? echap(T.recu) : tampon === 'aPrendre' ? echap(T.complet) : `<b>Page complète :</b> ${echap(T.enCours.replace(/^Page complète : /, ''))}`}</span>
        ${tampon === 'aPrendre' ? '<button type="button" class="principal cn-pri" data-al-prendre>Prendre</button>' : ''}</div>
      <div class="al-pages"><button type="button" data-al-page="${pages[(rang + pages.length - 1) % pages.length].lieu}" aria-label="Page précédente">‹</button>
        <div class="al-points" aria-hidden="true">${pages.map((_, i) => `<i class="${i === rang ? 'on' : ''}"></i>`).join('')}</div>
        <button type="button" data-al-page="${pages[(rang + 1) % pages.length].lieu}" aria-label="Page suivante">›</button></div>
    </div>
    ${aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-al-aide aria-label="Fermer les explications">✕</button><h3>Album de l’archipel</h3><p class="note">${echap(T.aide)}</p>
      <p class="note">Un lutteur compte quand tu l’as battu, un personnage quand tu lui as parlé, une trouvaille quand tu l’as ramassée (même si elle repart ensuite chez le brocanteur).</p></div>` : ''}</div>`;
  const aller = (l: string) => { jouer('pop'); ouvrirAlbum(l); };
  sur(boite, '[data-mp-fermer]', () => hote?.fermer());
  sur(boite, '[data-al-aide]', () => ouvrirAlbum(p.lieu, !aideOuverte));
  sur(boite, '[data-al-page]', (b) => aller(b.dataset.alPage!));
  sur(boite, '[data-al-fiche]', (b) => ouvrirFicheCarnet(b.dataset.alFiche!, () => ouvrirAlbum(p.lieu)));
  sur(boite, '[data-al-prendre]', () => {
    if (!prendreRecompenseAlbum(S.collection, p.lieu, Math.random)) return;
    sauver(S.collection); jouer('niveau');
    ouvrirAlbum(p.lieu, false, 'Ton booster épique t’attend au Coffre des récompenses (ou à une Boîte aux lettres).');
  });
  // On tourne les pages en glissant le doigt.
  let x0: number | null = null;
  boite.addEventListener('pointerdown', (ev) => { x0 = ev.clientX; });
  boite.addEventListener('pointerup', (ev) => {
    if (x0 === null) return;
    const dx = ev.clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) aller(pages[(rang + (dx < 0 ? 1 : pages.length - 1)) % pages.length].lieu);
  });
}

// ---------- L'avis de recherche ----------
/** L'affiche de la semaine (au Tableau des quêtes). */
export function ouvrirAvis(aideOuverte = false): void {
  const boite = poser(`avis-${aideOuverte}`, 'av-avis', 'Avis de recherche', '@avis');
  if (!boite) return;
  const a = S.collection.avis, T = V.textes, l = a ? trouverLutteur(a.carte) : null;
  const r = a ? recompenseAvis(a) : null;
  const carte = !a || !l ? '' : a.trouve ? `<span class="cn-carte${a.battu ? '' : ' cn-grise'}">${miniCarteLutteur(l, '', '', l.rarete)}</span>` : `<span class="cn-ombre">${OMBRE}<b>${echap(T.inconnu)}</b></span>`;
  const indices = a ? indicesAvis(a).map((i, k) => `<li class="${i.recu ? '' : 'non'}"><span>${k + 1}</span><div>${i.recu ? `« ${echap(i.texte)} »<small>${echap(i.qui)}</small>` : echap(i.texte)}</div></li>`).join('') : '';
  boite.innerHTML = `<div class="av-affiche"><i class="av-punaise" aria-hidden="true"></i>
      <h2>${echap(T.titre)}<small>${a && l ? echap(T.sousTitre[l.rarete] ?? T.sousTitre.epique) : 'Personne n’est recherché'}</small></h2>
      ${a ? `<div class="av-carte">${carte}${a.battu ? '<span class="av-classe">CLASSÉ</span>' : ''}</div>
        ${a.trouve && l ? `<p class="av-nom">${echap(l.nom)} · ${NOM_RARETE[l.rarete]}</p>` : ''}
        <ul class="av-indices">${indices}</ul>
        <p class="av-delai">${a.battu ? echap(T.battu) : `${echap(texteDelaiAvis(jourDe()))} · ${echap(r?.carte ? T.recompenseCarte : T.recompenseFragments.replace('{n}', String(r?.fragments?.n ?? 0)))}`}</p>`
        : `<p class="av-delai">${echap(T.ferme)}</p>`}
    </div>
    <div class="av-bas">${a && !a.battu ? `<button type="button" class="principal cn-pri" data-av-carte>${echap(T.voirCarte)}</button>` : ''}
      <button type="button" class="secondaire cn-sec" data-av-aide>Comment ça marche ?</button>
      <button type="button" class="secondaire cn-sec" data-mp-fermer>Fermer</button></div>
    ${aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-av-aide aria-label="Fermer les explications">✕</button><h3>Avis de recherche</h3><p class="note">${echap(T.aide)}</p></div>` : ''}`;
  sur(boite, '[data-mp-fermer]', () => hote?.fermer());
  sur(boite, '[data-av-aide]', () => ouvrirAvis(!aideOuverte));
  sur(boite, '[data-av-carte]', () => hote?.carte());
}
