// L'écran du combat « BD à glisser » (Corentin, 11/12/2026) : le combat par défaut du monde ouvert.
// Les règles sont celles du combat de cartes (jouerTour) ; l'ordinateur est le cerveau des cartes (choixCerveau).
// Ici : les planches. 1 le choix (on glisse la case vers une famille), 2 l'action (ses actions en petites cases),
// 3 la case de la technique, puis la planche du combat. Au début et à la fin : l'avatar du joueur en hologramme.
// Ce qui ne dépend pas de l'affichage (geste, thème, case) : src/moteur/combat-bd.ts. Chiffres : REGLES.combatBD.
// Les grandes cases dessinées n'existent pas encore : cases provisoires (illustration du lieu, logos des actions).

import '../combat-bd.css';
import {
  ACTIONS, REGLES, caseDuTour, choixOrdiBD, choixPossibles, directionDeFamille, familleDuGlisse, humeurBD, jouerTour, niveauCerveauMonde,
  grosPlanBD, onomatopeeBD, rappelBD, themeCombatBD, verrousBD, activerReglesBD, actionsDe, blocageBD, blocageSpecialeBD, atoutEnMotsBD, styleDeLaCarte, styleAdversaireMonde, zoneEndurance,
  type CaseBD, type Choix, type EtatCombat, type FamilleBD, type HumeurBD, type NiveauCerveau,
} from '../../moteur';
import { versionApercu } from '../canal';
import { jouer as son, vibrer } from '../son';
import { impact } from '../or-email';
import { NOM_FAMILLE } from '../textes';
import { S, app, echap, libelleAction, moiNom, portrait, vignette } from './commun';
import { modeleDe } from '../../moteur/modeles-monde';
import { modeleJoueurAuDepart } from './skins';

const B = REGLES.combatBD, T = B.textes;
type Phase = 'debut' | 'choix' | 'action' | 'scene' | 'fin' | 'planche';
const cle = (c: Choix): string => (c.speciale ? `${c.action}*` : c.action);
const estSecours = (c: Choix) => c.action === 'lutte' || c.action === 'souffle' || c.action === 'fuite';
const base = () => import.meta.env?.BASE_URL ?? './';
// Le petit visage de l'humeur, dessiné au trait (pas d'image à charger) : les sourcils et la bouche changent.
const VISAGE: Record<HumeurBD, string> = {
  neutre: '<path d="M7 9h2M13 9h2M8 14.5h6"/>',
  joyeux: '<path d="M7 9.5q1-1.5 2 0M13 9.5q1-1.5 2 0M7 13q4 4 8 0"/>',
  enerve: '<path d="M6.5 7.5l3 1.5M15.5 7.5l-3 1.5M8 15q3-2.5 6 0"/>',
  fatigue: '<path d="M7 9.5h2.5M12.5 9.5H15M9 14.5q2 1.5 4 0M16.5 11.5q1 2 0 3"/>',
  triste: '<path d="M6.5 9l3-1M15.5 9l-3-1M8 15.5q3-3 6 0"/>',
};
const logo = (c: Choix) => `${base()}ui/icones/action-${c.action === 'souffle' ? 'endurance' : c.action === 'lutte' ? 'force' : c.action}.webp`;

interface Hologramme { modeles: () => [boolean, boolean]; arreter: () => void }
interface ModuleHolo { lancerHologramme: (c: HTMLElement, choisir: (ranges: readonly string[]) => [string | null, string | null], fin?: { gagnant: 0 | 1; arbitre: string | null } | null) => Hologramme }
// Le module 3D du monde (monde.js), comme dans ecrans/combat-tapis.ts : le fichier source en développement et dans l'aperçu.
function chargerHolo(): Promise<ModuleHolo> {
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleHolo>;
}

interface EnCours { holo: () => [boolean, boolean] | null; arreter: () => void; phase: () => Phase; etat: () => EtatCombat; glisser: (f: FamilleBD) => void; jouer: (cle: string) => boolean; suite: () => void; choix: () => { cle: string; famille: string }[] }
let enCours: EnCours | null = null;
/** Pour le robot d'essai : le combat BD en cours (null : aucun). */
export const bdEnCours = (): EnCours | null => enCours;
export function arreterBD() { enCours?.arreter(); enCours = null; }

/**
 * Ouvre le combat de S.partie en BD à glisser. `qui` : l'adversaire du monde (son niveau de cerveau) ; `suite` :
 * appelée quand le combat est fini et rangé dans S.partie.
 */
export function ecranBD(qui: string, suite: () => void, perso: string | null = null) {
  arreterBD();
  const partie = S.partie;
  if (!partie) return;
  // Les règles propres au combat BD (plus frais en % perdu, ouvertures, verrous) : posées au premier tour.
  if (!partie.etat.bd && partie.etat.tourGlobal === 1) partie.etat = activerReglesBD(partie.etat, [styleDeLaCarte(partie.etat.joueurs[0].def), styleAdversaireMonde(qui, partie.etat.joueurs[1].def)]);
  let e: EtatCombat = partie.etat;
  const h = partie.hasard.fn;
  const niveau: NiveauCerveau = niveauCerveauMonde(qui, partie.expert ? 'expert' : partie.niveau);
  const theme = themeCombatBD(S.lieuMonde);
  const nation = e.joueurs[0].def.nation;
  const nomLui = e.joueurs[1].def.nom;
  const cases: CaseBD[] = [];
  let phase: Phase = 'debut', famille: FamilleBD | null = null, vivant = true, sceneDepuis = 0, minuteur = 0;
  const nomAction = (c: Choix) => libelleAction(nation, c.action).local + (c.speciale ? ' ★' : '');

  const salle = B.themes[theme].salle;
  app.innerHTML = `<main class="combat-bd bd-${theme}" style="--fond:url(${base()}ui/fonds/${B.themes[theme].fond}.webp)${salle ? `;--salle:url(${base()}ui/fonds/${salle}.webp)` : ''}"><div class="bd-page"></div></main>`;
  const page = app.querySelector<HTMLElement>('.bd-page')!;

  const mesChoix = () => choixPossibles(e, 0, true);
  const deFamille = (f: FamilleBD) => mesChoix().filter((c) => !estSecours(c) && ACTIONS[c.action as keyof typeof ACTIONS].famille === f);
  const jauge = (j: 0 | 1) => {
    const l = e.joueurs[j];
    return `<div class="bd-jauge z-${zoneEndurance(l.endurance, l.def.enduranceMax, l.def)}"><i style="width:${Math.max(0, Math.round(100 * l.endurance / l.def.enduranceMax))}%"></i></div>`;
  };
  // L'avatar hologramme de chaque joueur, dans son coin, à côté de son nom et de ses points : son humeur suit le combat.
  const tete = (j: 0 | 1) => {
    const h = humeurBD(e, j, cases[cases.length - 1] ?? null);
    return `<span class="bd-tete h-${h}" role="img" aria-label="${j === 0 ? echap(moiNom()) : echap(nomLui)} : ${B.humeur.noms[h]}">${vignette(e.joueurs[j].def)}<svg class="bd-visage" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10"/>${VISAGE[h]}</svg></span>`;
  };
  const entete = () => `
    <header class="bd-haut"><div class="bd-temps">Période ${e.periode} · Tour ${e.tour}</div><button class="bd-quitter" aria-label="Abandonner le combat">×</button></header>
    <div class="bd-score">
      ${tete(0)}
      <div class="bd-camp moi"><b>${echap(moiNom())} <em>${e.joueurs[0].score}</em></b>${jauge(0)}</div>
      <div class="bd-camp lui"><b><em>${e.joueurs[1].score}</em> ${echap(nomLui)}</b>${jauge(1)}</div>
      ${tete(1)}
    </div>`;
  const rappel = (c: Choix) => rappelBD(e, 0, c);
  const etiquette = (f: FamilleBD) => {
    const liste = deFamille(f), n = liste.length;
    // Le rappel lumineux se voit avant même de glisser : la famille qui cache un combo ou une spéciale brille.
    const combo = liste.some((c) => rappel(c).combo), speciale = liste.some((c) => c.speciale), ouverte = liste.some((c) => rappel(c).ouverte);
    const verrou = verrousBD(e, 0).familles.includes(f);
    return `<button class="bd-dir dir-${directionDeFamille(f)} fam-${f}${famille === f ? ' choisie' : ''}${n ? '' : ' vide'}${verrou ? ' bd-ferme' : ''}${combo ? ' a-combo' : ''}${speciale ? ' a-speciale' : ''}${ouverte ? ' a-ouverte' : ''}" data-famille="${f}"${verrou ? ` title="${B.rappels.verrou}"` : ''}><span class="bd-fleche"></span><b>${NOM_FAMILLE[f]}</b></button>`;
  };
  const recit = (): string => {
    const dernier = cases[cases.length - 1];
    return echap(dernier?.textes[dernier.textes.length - 1] ?? `${nomLui} t'attend au centre du tapis.`);
  };
  const caseLieu = (classe = '') => `<div class="bd-case bd-lieu ${classe}"><div class="bd-adv">${portrait(e.joueurs[1].def)}</div></div>`;

  // Le pack d'impact (audit 7A) : un point marqué se sent. Le score affiché garde l'ancien chiffre jusqu'à ce que les
  // points l'atteignent. Quand le tour a fini une période (sans finir le combat), l'en-tête montre déjà la période
  // suivante, remise à 0 - 0 : l'éclair et la secousse restent, mais les points ne volent pas vers ce score (comme l'arène).
  function frapper(c: CaseBD) {
    if (!c.points[0] && !c.points[1]) return;
    const j: 0 | 1 = c.points[0] > 0 && c.points[0] >= c.points[1] ? 0 : 1;
    const vole = !(c.finPeriode && !e.termine);
    const cible = page.querySelector<HTMLElement>('.bd-technique'), vers = vole ? page.querySelector<HTMLElement>(`.bd-camp.${j ? 'lui' : 'moi'} em`) : null;
    if (!cible) return;
    if (vers) vers.textContent = String(c.score[j] - c.points[j]);
    vibrer(j ? 'encaisse' : 'marque');
    impact({ cible, secouer: page, points: vole ? c.points[j] : undefined, vers, camp: j ? 'lui' : 'moi', arrivee: () => { if (vers) vers.textContent = String(c.score[j]); } });
  }

  let holo: Hologramme | null = null;
  function dessiner() {
    if (!vivant) return;
    holo?.arreter(); holo = null; // la toile 3D ne vit que sur l'écran de début et de fin
    if (phase === 'debut' || phase === 'fin') {
      const gagne = e.vainqueur === 0;
      page.innerHTML = `
        <section class="bd-holo">
          <h1>${phase === 'debut' ? T.debut : gagne ? T.victoire : T.defaite}</h1>
          <div class="bd-holo-scene${phase === 'fin' ? (gagne ? ' gagne' : ' perd') : ''}" aria-hidden="true"></div>
          <div class="bd-face">
            <div class="bd-avatar holo">${portrait(e.joueurs[0].def)}<span>${echap(moiNom())}</span></div>
            <b class="bd-vs">VS</b>
            <div class="bd-avatar">${portrait(e.joueurs[1].def)}<span>${echap(nomLui)}</span></div>
          </div>
          ${phase === 'debut' ? [0, 1].map((j) => { const t = atoutEnMotsBD(e, j as 0 | 1); return t ? `<p class="bd-atout${j ? ' lui' : ''}"><b>${j ? T.atoutLui : T.atout}</b> ${echap(j ? t.replace(/\b[Tt]a\b/g, 'sa').replace(/\b[Tt]es\b/g, 'ses') : t)}</p>` : ''; }).join('') : ''}
        </section>`;
      // Les deux lutteurs en pied, en 3D (le skin du joueur, le personnage adverse). Si la 3D ne vient pas, les portraits restent.
      const sceneHolo = page.querySelector<HTMLElement>('.bd-holo-scene')!;
      void chargerHolo().then((m) => {
        if (!vivant || !sceneHolo.isConnected) return;
        let arbitre: string | null = null;
        holo = m.lancerHologramme(sceneHolo, (ranges) => { arbitre = modeleDe(B.hologramme.fin.arbitre, ranges); return [modeleJoueurAuDepart(ranges), (perso ? modeleDe(perso, ranges) : null) ?? (ranges.includes(B.persoSecours) ? B.persoSecours : null)]; },
          phase === 'fin' ? { gagnant: gagne ? 0 : 1, get arbitre() { return arbitre; } } : null);
        sceneHolo.parentElement!.classList.add('en-3d');
      }, () => { /* pas de 3D : les portraits */ });
      // L'hologramme se joue une fois l'écran « Le combat va commencer… » effacé (il recouvre le début du combat).
      clearTimeout(minuteur);
      const attendre = () => { minuteur = window.setTimeout(() => (document.querySelector('#chargement') ? attendre() : (minuteur = window.setTimeout(suivant, B.hologrammeMs))), 200); };
      if (phase === 'debut') attendre(); else minuteur = window.setTimeout(suivant, B.hologrammeMs);
      return;
    }
    if (phase === 'choix' || phase === 'action') {
      const actions = famille ? deFamille(famille) : [];
      const secours = mesChoix().filter(estSecours);
      // Ce qui est fermé reste visible, grisé, avec une légende courte qui dit pourquoi (verrou, recharge, à préparer, énergie).
      const fermees = !famille ? '' : actionsDe(e.joueurs[0]).filter((a) => a !== 'fuite' && ACTIONS[a].famille === famille).map((a) => {
        const b = blocageBD(e, 0, a);
        return b ? `<button class="bd-action fam-${famille} fermee b-${b.cause}" disabled><u class="bd-rappel fermee">${b.signe}</u><img src="${logo({ action: a })}" alt=""><b>${echap(nomAction({ action: a }))}</b><em class="bd-legende">${echap(b.texte)}</em></button>` : '';
      }).join('');
      // L'action spéciale fermée a aussi sa case, dans sa famille, avec sa légende (à préparer, en recharge).
      const speBloquee = famille && famille === e.joueurs[0].def.familleSpeciale ? blocageSpecialeBD(e, 0) : null;
      const caseSpeciale = speBloquee ? `<button class="bd-action fam-${famille} fermee b-speciale" disabled><u class="bd-rappel fermee">★</u><span class="bd-etoile">★</span><b>${T.blocages.speciale}</b><em class="bd-legende">${echap(speBloquee)}</em></button>` : '';
      page.innerHTML = `${entete()}
        <p class="bd-recit">${recit()}</p>
        <div class="bd-croix${famille ? ' vers-' + directionDeFamille(famille) : ''}">
          ${etiquette('attaque')}
          <div class="bd-milieu">${etiquette('feinte')}${caseLieu('glissable')}${etiquette('contre')}</div>
          ${etiquette('defense')}
        </div>
        <h1 class="bd-question">${famille ? T.quelle[famille] : T.question}</h1>
        ${famille ? `<div class="bd-actions">${actions.length ? actions.map((c) => { const r = rappel(c); return `<button class="bd-action fam-${famille}${r.combo ? ' a-combo' : ''}${r.speciale ? ' a-speciale' : ''}${r.ouverte ? ' a-ouverte' : ''}" data-choix="${cle(c)}"${r.combo ? ` title="${echap(r.combo)}"` : ''}>${r.speciale ? `<u class="bd-rappel speciale">★ ${B.rappels.speciale}</u>` : r.combo ? `<u class="bd-rappel combo">${B.rappels.combo}</u>` : r.ouverte ? `<u class="bd-rappel ouverte">${B.rappels.ouverte}</u>` : ''}<img src="${logo(c)}" alt=""><b>${echap(nomAction(c))}</b>${ACTIONS[c.action as keyof typeof ACTIONS].points ? `<i>${ACTIONS[c.action as keyof typeof ACTIONS].points} pts</i>` : '<i>&nbsp;</i>'}</button>`; }).join('') + fermees + caseSpeciale : (fermees + caseSpeciale) || `<p class="bd-vide">${verrousBD(e, 0).familles.includes(famille) ? T.verrouillee : T.vide}</p>`}</div><p class="bd-aide">${T.changer}</p>` : ''}
        <div class="bd-secours">${secours.map((c) => `<button data-choix="${cle(c)}"><img src="${logo(c)}" alt=""><b>${echap(nomAction(c))}</b></button>`).join('')}</div>`;
      brancherGlisse();
      return;
    }
    if (phase === 'scene') {
      const c = cases[cases.length - 1], o = onomatopeeBD(c, 0);
      // Le gros plan animé (audit 7C) : ta grosse prise en ralenti, derrière le grand mot (les icônes en secours).
      const gros = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : grosPlanBD(c);
      const film = gros ? `<video class="bd-gros-plan" src="${base()}ui/videos/gros-plan-${gros}.mp4" muted playsinline autoplay preload="auto" aria-hidden="true"></video>` : '';
      page.innerHTML = `${entete()}
        <div class="bd-duel"><span><img src="${logo(c.choix[0])}" alt=""><b>${echap(nomAction(c.choix[0]))}</b></span><i>contre</i><span><b>${echap(nomAction(c.choix[1]))}</b><img src="${logo(c.choix[1])}" alt=""></span></div>
        <div class="bd-case bd-technique ton-${o.ton}${film ? ' a-gros-plan' : ''}">${film}<img class="g" src="${logo(c.choix[0])}" alt=""><img class="d" src="${logo(c.choix[1])}" alt="">${c.textes.some((l) => /^Combo /.test(l)) ? `<u class="bd-rappel combo grand">${B.rappels.combo} !</u>` : c.choix[0].speciale || c.choix[1].speciale ? `<u class="bd-rappel speciale grand">★ ${B.rappels.speciale}</u>` : ''}<strong>${echap(o.mot)}</strong></div>
        ${c.textes.length ? `<details class="bd-recit-plie"><summary>${T.recit} (${c.textes.length})</summary><div class="bd-textes">${c.textes.map((l) => `<p>${echap(l)}</p>`).join('')}</div></details>` : ''}
        <button class="bd-tourner">${T.page}</button>`;
      const video = page.querySelector<HTMLVideoElement>('.bd-gros-plan');
      if (video) {
        // Si le film ne se charge pas, ou si le téléphone refuse de le lancer (économie d'énergie), les icônes reviennent.
        const repli = () => { video.closest('.bd-technique')?.classList.remove('a-gros-plan'); video.remove(); };
        video.playbackRate = REGLES.combatBD.grosPlans.vitesse;
        video.addEventListener('error', repli, { once: true });
        video.play?.()?.catch?.(repli);
      }
      frapper(c);
      return;
    }
    // La planche du combat.
    const gagne = e.vainqueur === 0;
    page.innerHTML = `
      <h1 class="bd-titre ${gagne ? 'gagne' : 'perdu'}">${gagne ? T.victoire : T.defaite}</h1>
      <p class="bd-recit">${T.planche} : ${cases.length} cases.</p>
      <div class="bd-planche">${cases.map((c, i) => `<div class="bd-mini ton-${onomatopeeBD(c, 0).ton}"><div><img src="${logo(c.choix[0])}" alt=""><img src="${logo(c.choix[1])}" alt=""></div><span>${i + 1} · ${c.score[0]} – ${c.score[1]}</span></div>`).join('')}</div>
      <button class="bd-bouton" data-continuer>${T.continuer}</button>`;
  }

  // Le glissé : la case suit le doigt ; au lâcher, la direction choisit la famille.
  function brancherGlisse() {
    const c = page.querySelector<HTMLElement>('.glissable');
    if (!c) return;
    let depart: { x: number; y: number } | null = null;
    c.addEventListener('pointerdown', (ev) => { depart = { x: ev.clientX, y: ev.clientY }; c.setPointerCapture(ev.pointerId); c.classList.add('tenue'); });
    c.addEventListener('pointermove', (ev) => { if (depart) c.style.transform = `translate(${(ev.clientX - depart.x) * 0.6}px, ${(ev.clientY - depart.y) * 0.6}px) rotate(${(ev.clientX - depart.x) * 0.04}deg)`; });
    const fin = (ev: PointerEvent) => {
      if (!depart) return;
      const f = familleDuGlisse(ev.clientX - depart.x, ev.clientY - depart.y);
      depart = null; c.style.transform = ''; c.classList.remove('tenue');
      if (f) glisser(f);
    };
    c.addEventListener('pointerup', fin);
    c.addEventListener('pointercancel', () => { depart = null; c.style.transform = ''; c.classList.remove('tenue'); });
  }
  function glisser(f: FamilleBD) {
    if (phase !== 'choix' && phase !== 'action') return;
    famille = f; phase = 'action'; son('action'); dessiner();
  }
  function jouer(k: string): boolean {
    if (phase !== 'choix' && phase !== 'action') return false;
    const moi = mesChoix().find((c) => cle(c) === k);
    if (!moi) return false;
    const avant = e;
    e = jouerTour(e, moi, choixOrdiBD(e, 1, h, niveau, partie!.style), h);
    const c = caseDuTour(avant, e);
    cases.push(c);
    son(onomatopeeBD(c, 0).ton === 'marque' ? 'marque' : onomatopeeBD(c, 0).ton === 'encaisse' ? 'encaisse' : 'bloque');
    famille = null; phase = 'scene'; sceneDepuis = performance.now(); dessiner();
    return true;
  }
  function suivant() {
    clearTimeout(minuteur);
    if (phase === 'debut') phase = 'choix';
    else if (phase === 'scene') { if (performance.now() - sceneDepuis < B.sceneMinMs) return; phase = e.termine ? 'fin' : 'choix'; }
    else if (phase === 'fin') phase = 'planche';
    else if (phase === 'planche') return terminer();
    else return;
    dessiner();
  }
  function terminer() {
    if (S.partie !== partie) return;
    partie!.etat = e;
    for (const l of e.journal) {
      const m = l.match(/^Période \d gagnée par .* : (\d+) - (\d+)\.$/);
      if (m) S.scoresPeriodes.push([Number(m[1]), Number(m[2])]);
    }
    arreterBD();
    suite();
  }

  const clic = (ev: Event) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button');
    if (b?.classList.contains('bd-quitter')) {
      if (confirm('Abandonner le combat ? Il sera perdu (rien n\'est compté).')) { if (S.partie === partie) S.partie = null; arreterBD(); location.hash = '#monde'; }
      return;
    }
    if ((ev.target as HTMLElement).closest('.bd-recit-plie')) return; // ouvrir le récit ne tourne pas la page
    if (phase === 'debut' || phase === 'fin' || phase === 'scene') return suivant();
    if (!b) return;
    if (b.dataset.famille) return glisser(b.dataset.famille as FamilleBD);
    if (b.dataset.choix) return void jouer(b.dataset.choix);
    if (b.hasAttribute('data-continuer')) return suivant();
  };
  page.addEventListener('click', clic);
  enCours = {
    holo: () => holo?.modeles() ?? null,
    arreter: () => { vivant = false; holo?.arreter(); holo = null; clearTimeout(minuteur); page.removeEventListener('click', clic); },
    phase: () => phase, etat: () => e, glisser, jouer, suite: suivant,
    choix: () => mesChoix().map((c) => ({ cle: cle(c), famille: estSecours(c) ? 'secours' : ACTIONS[c.action as keyof typeof ACTIONS].famille })),
  };
  if (versionApercu) (window as unknown as { __bd?: () => EnCours | null }).__bd = bdEnCours; // essais automatiques de l'aperçu
  dessiner();
}
