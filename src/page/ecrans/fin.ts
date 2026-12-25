import { effacerClasseOrdi } from '../abandon-memoire';
import { noterResultat } from '../stats-joueur';
import { NOM_BOOSTER_BEACH } from '../beach';
import { SACHETS_BEACH_PEINTS } from '../../moteur';
import { championArene, defiTour, finArene, finDuelTour, finTour, habitantTour, tourNeuve } from '../../moteur';
import { conseilOuvrirRecompenses, noterCarriere, texteConseilRecompenses } from '../lendemain';
import { darius } from './personnage';
import { compterCombatPriseEnMain } from '../prise-en-main';
import { finDefiJour, lancerDefiJour } from './defi-jour';
import { noterVictoireJetons } from '../noel';
import { annoncerJetons } from './marche-noel';
import { jourParis as jourParisStats } from '../phrases-chargement';
import { maintenant as maintenantStats } from '../heure';
import { noterFin } from '../combats-classes';
import { noterVictoireClassee } from '../championnat-en-ligne';
import { jouer, sonCarte, sonFin } from '../son';
import { ecranRecherche } from './recherche';
import { pertesClassement } from '../engagement';
import { nbExemplaires, niveauCompte } from '../collection';
import { noterCombatAuto } from '../auto';
import { combatEnLigne, moisUTC, programmerPublication, programmerPublicationChallenge, victoireFort } from '../classement';
// Fin du combat et ouverture des boosters.

import { tuileVisible } from '../menu';
import { ACTIONS, NATIONS, REGLES, ID_RIVAL, COCOACH_RIVAL, trouverLutteur, niveauCarte, faitCocoach, faitDuel, noterFaitTraces, FAIT_ILE, REGLES as R_ } from '../../moteur';
import { NOM_RARETE, activerReflets, faceCarte } from '../carte';
import { imageArbitre } from '../arbitre';
import { puissanceDe } from './filtres';
import { dosDe } from '../series';
import { gagnerMedailles, joindreGains, consoler, recompenser, sauver, texteBoostersDuJour, type Booster, type ObjetGagne } from '../collection';
import { ouvrirBooster } from '../collection';
import { DEFIS, prochainDefi, recompenseTousLesCreateurs, releverDefi } from '../challenges';
import { codesCreateursExistants, lireCreateursActifs } from '../createurs';
import { etapeArene, victoireArene, victoireBossRejoue } from '../arene';
import { victoireRejeu } from '../personnage-quetes';
import { rivalBattu } from '../rival';
import { ICONE_MEDAILLE, compteur } from './accueil';
import { ecranArene } from './carriere';
import { miniCarteLutteur } from './club';
import { boutonAuto, htmlTourAncien, ouvrirFenetre, lancer, lancerArene, lancerDefi, lancerGardien, lancerMalik, lancerTour, lancerRivalMonde, lancerCoureur, lancerCocoachBunker, relancerDuelTraces, lancerRejeuPerso, texteAuto } from './combat';
import { avisFinCombat, carnetFinCombat, carteChampionGagnee } from './collection-monde';
import { S, app, echap, moiNom, nouvelleGraine } from './commun';
import { route } from './navigation';
import { annoncer, blocObjectif, histoire, lancerInterclub, mettreEnBoite, quete, queteCombat, saison } from './progression';
import { lancerEssai } from './tutos-courts';
import { noterFinCombat } from './avis';
import { noterParcours, noterStatsCombat } from './stats';
import { boutonPartage, brancherPartage, type Moment } from '../partage';
import { boutonsSkinsGagnes, brancherSkinsGagnes } from './skins';
import { gagnerObjet, nomObjet } from '../objets';
import { objetRareCombat, objetRareEvenement } from '../objets-rares';
import { finRival } from '../../moteur/rival';
import { finCoureur } from '../../moteur/coureur';
import { finToto } from '../../moteur/toto';
import { LIEUX } from '../../monde/lieux';
import { CARTES_SPECIALES, estCombatDuMonde, debloquerTenues, carteMystereIle, estWeekend, fantomesDeLaSemaine, finGardien, finIle, finMalik, gardienDe, lundiDe, rattrapagesRestants, restantsMalik } from '../../moteur';
import { boosterNoel } from '../noel';
import { icone } from './icones';
import { ordreRevelation, progresDechirure, sachetDechire } from '../ouverture-booster';
import { avantCombat, jaugesFin, type AvantCombat } from '../progres-fin';
import { jourDe } from '../club';
import { reperesLutteur, texteGain } from '../mon-lutteur';
import { finCombatEquipeMonde, type GainEquipeMonde } from '../equipe-monde';
import { blocGainsMonde } from './equipe-monde';
import { galonCombat } from './mon-lutteur';
import { menuCouche } from '../../moteur/menu-principal';
import { rangRecompense, resumerGains } from '../../moteur/resume-gains';

// ---------- Écran 3 : fin du combat ----------


// ---------- Ouverture des boosters ----------

export interface Paquet {
  titre: string; // « Victoire », « Booster de consolation »…
  boosters: Booster[];
  ouvert: boolean;
  sansRecap?: boolean; // pas de récapitulatif des cartes à la fin (récompenses des modes histoire)
  note?: string; // ligne sous le paquet (0.69.6 : « Boosters du jour en classé : 2/5 »)
  rang?: [number, number]; // « Récompense 2/5 » quand plusieurs récompenses s'ouvrent à la suite (étape C Prime Time)
  resumeSeul?: boolean; // ouvre directement le résumé (la fin d'une file de récompenses déjà révélées)
}

// Moment à partager à l'ouverture d'un booster : une carte légendaire, ou une carte secrète
// (Darius, Cocoach), obtenue pour la première fois.
function momentCarte(id: string, nouvelle: boolean): Moment | null {
  if (!nouvelle) return null;
  const def = trouverLutteur(id);
  const secrete = CARTES_SPECIALES.some((l) => l.id === id);
  if (!secrete && def.rarete !== 'legendaire') return null;
  return secrete
    ? { titre: 'CARTE SECRÈTE !', sousTitre: `${def.nom} rejoint ma collection : la carte la plus rare du jeu`, def, coach: moiNom(), texte: `J'ai débloqué la carte secrète de ${def.nom} ! Viens jouer à Wrestling Battle Card :` }
    : { titre: 'LÉGENDAIRE !', sousTitre: `${def.nom} (${def.origine}) rejoint ma collection`, def, coach: moiNom(), texte: `J'ai obtenu ${def.nom}, carte légendaire ! Viens jouer à Wrestling Battle Card :` };
}

export interface CarteTiree { id: string; nouvelle: boolean; booster: number }

export function cartesDuPaquet(p: Paquet): CarteTiree[] {
  const liste: CarteTiree[] = [];
  p.boosters.forEach((b, k) => {
    const nouvelles = new Set(b.nouvelles);
    // La plus rare en dernier (audit visuel du 04/12/2026, étape 3).
    for (const id of ordreRevelation(b.cartes.map((id) => ({ id }))).map((x) => x.id)) {
      const nouvelle = nouvelles.has(id);
      nouvelles.delete(id);
      liste.push({ id, nouvelle, booster: k });
    }
  });
  return liste;
}

export const nomBooster = (b: Booster) =>
  b.serie === 'beach' ? `${b.type === 'recompense' ? 'Beach Wrestling Summer' : NOM_BOOSTER_BEACH[b.type]}${b.cartes.length ? ` · ${b.cartes.length} carte${b.cartes.length > 1 ? 's' : ''}` : ''}` : b.serie === 'noel' ? `Booster de Noël${b.cartes.length ? ` · ${b.cartes.length} carte${b.cartes.length > 1 ? 's' : ''}` : ''}` : b.type === 'recompense' ? 'Récompense' : b.type === 'epique' ? 'Booster épique · 8 cartes' : b.type === 'rare' ? 'Booster rare · 5 cartes' : 'Booster classique · 3 cartes';

// Ce que contient le booster en plus des cartes : médailles, pièces et objets (0.70.0).
export function texteGains(g: { medailles?: number; dollars?: number; objets?: ObjetGagne[] }): string {
  const t: string[] = [];
  if (g.medailles) t.push(`+${g.medailles} médaille${g.medailles > 1 ? 's' : ''}`);
  if (g.dollars) t.push(`+${g.dollars} pièces`);
  for (const o of g.objets ?? []) t.push(o.titre);
  return t.join(' · ');
}

const IMAGES_UI = import.meta.env?.BASE_URL ?? './';
export function visuelPaquet(b: Booster, extra = ''): string {
  const contenu = b.type === 'recompense' && !b.cartes.length
    ? texteGains(b)
    : `${b.cartes.length} carte${b.cartes.length > 1 ? 's' : ''}${b.medailles || b.dollars || b.objets?.length ? ` · ${texteGains(b)}` : ''}`;
  // Refonte v1 (étape 5) : vrais sachets peints (public/ui/boosters/), le nom du jeu et du booster
  // écrits en code dans les bandes vides.
  // Booster de Noël (03/12/2026) : son sachet rouge et or, « NOËL » dans la bande.
  // Récompenses (04/12/2026) : leur sachet or peint (public/ui/boosters/recompense.webp) remplace le paquet dessiné.
  // Boosters Beach (07/12/2026) : un sachet peint par type (public/ui/boosters/beach-<type>.webp, SACHETS_BEACH_PEINTS,
  // 08/12/2026), sinon celui de leur type, avec « BEACH » dans la bande.
  const sachet = b.serie === 'noel' ? 'noel' : b.serie === 'beach' && SACHETS_BEACH_PEINTS.includes(b.type as 'classique') ? `beach-${b.type}` : b.type;
  const typeBeach = b.type === 'epique' ? ' ÉPIQUE' : b.type === 'rare' ? ' RARE' : '';
  return `
    <span class="sachet s-${sachet}">
      <img src="${IMAGES_UI}ui/boosters/${sachet}.webp" alt="" aria-hidden="true" decoding="async">
      <span class="sachet-logo">WRESTLING BATTLE CARD</span>
      <span class="sachet-type">${b.serie === 'beach' ? `BEACH${typeBeach}` : sachet === 'noel' ? 'NOËL' : b.type === 'recompense' ? 'RÉCOMPENSE' : b.type === 'epique' ? 'ÉPIQUE' : b.type === 'rare' ? 'RARE' : 'CLASSIQUE'}</span>
      <span class="sachet-nb">${contenu}</span>
      ${extra}
    </span>`;
}

// Le jeton d'un gain, révélé comme une carte : médaille d'or ou billet.
export function jetonGain(type: 'medailles' | 'dollars', n: number, motif?: string): string {
  return type === 'medailles'
    ? `<div class="jeton jeton-medaille">${ICONE_MEDAILLE}<b>+${n}</b><span>médaille${n > 1 ? 's' : ''}</span><small>Total : ${S.collection.medailles}</small></div>`
    : `<div class="jeton jeton-dollars">${icone('piece', 'jeton-ico')}<b>+${n} pièces</b><span>${echap(motif ?? `Palier de ${R_.economie.medaillesParPalier} médailles atteint`)}</span><small>Total : ${S.collection.dollars} pièces</small></div>`;
}

// Le jeton d'un objet gagné (0.70.0) : buff, style, cadre, badge, pass, fragment…
export const jetonObjet = (o: ObjetGagne): string =>
  `<div class="jeton jeton-objet">${icone(o.icone, 'jeton-ico')}<b>${echap(o.titre)}</b>${o.texte ? `<span>${echap(o.texte)}</span>` : ''}</div>`;

export function recapPaquet(p: Paquet): string {
  const cartes = cartesDuPaquet(p);
  const nouvelles = cartes.filter((c) => c.nouvelle).length;
  const gains = {
    medailles: p.boosters.reduce((n, b) => n + (b.medailles ?? 0), 0),
    dollars: p.boosters.reduce((n, b) => n + (b.dollars ?? 0), 0),
  };
  const objets = p.boosters.flatMap((b) => b.objets ?? []);
  const ligneGains = (gains.medailles || gains.dollars
    ? `<p class="recap-gains">${ICONE_MEDAILLE}<b>${texteGains(gains)}</b> <small>· tu as ${S.collection.medailles} médaille${S.collection.medailles > 1 ? 's' : ''} et ${S.collection.dollars} pièces</small></p>`
    : '') + (objets.length ? `<ul class="recap-objets">${objets.map((o) => `<li>${icone(o.icone)} <b>${echap(o.titre)}</b>${o.texte ? ` <small>${echap(o.texte)}</small>` : ''}</li>`).join('')}</ul>` : '');
  if (!cartes.length) return `${ligneGains}${gains.dollars ? '<p class="note">Dépense tes pièces en boosters dans la Boutique.</p>' : ''}`;
  return `
    ${ligneGains}
    <p class="recap-resume"><b>${nouvelles}</b> nouvelle${nouvelles > 1 ? 's' : ''} carte${nouvelles > 1 ? 's' : ''} · <b>${cartes.length - nouvelles}</b> double${cartes.length - nouvelles > 1 ? 's' : ''}</p>
    <div class="grille-mini recap">${cartes.map((c) => `
      <div class="recap-carte">
        ${miniCarteLutteur(trouverLutteur(c.id), NOM_RARETE[trouverLutteur(c.id).rarete])}
        <span class="pastille ${c.nouvelle ? 'nouvelle' : 'nombre'}">${c.nouvelle ? 'Nouvelle !' : 'Double'}</span>
      </div>`).join('')}</div>
    <p class="note">${compteur()} · tes doubles servent à la fusion et aux transferts.</p>`;
}

// Le résumé final en Prime Time (étape C, Corentin, 18/12/2026) : l'écran coupé en 3 colonnes, cartes / objets / pièces
// et médailles. Les cartes gardent leur ordre de révélation (la plus rare en dernier). Après toute ouverture hors du monde.
export function resumePrimeTime(p: Paquet): string {
  const T = REGLES.primeTime.recompenses;
  const r = resumerGains(p.boosters);
  const cartes = cartesDuPaquet(p);
  const vide = (k: keyof typeof T.vide) => `<p class="pt-rs-vide">${echap(T.vide[k])}</p>`;
  const tete = (k: keyof typeof T.colonnes, n?: number) => `<h3 class="pt-rs-tete"><span>${echap(T.colonnes[k])}</span>${n ? `<b>${n}</b>` : ''}</h3>`;
  const colCartes = `<section class="pt-rs-col pt-rs-cartes">${tete('cartes', cartes.length)}
    ${cartes.length ? `<p class="pt-rs-ligne"><b>${r.nouvelles}</b> nouvelle${r.nouvelles > 1 ? 's' : ''} · <b>${r.doubles}</b> double${r.doubles > 1 ? 's' : ''}</p>
    ${boutonsSkinsGagnes(cartes)}
    <div class="pt-rs-grille">${cartes.map((c) => `<div class="pt-rs-carte">${miniCarteLutteur(trouverLutteur(c.id), NOM_RARETE[trouverLutteur(c.id).rarete])}<span class="pt-rs-marque${c.nouvelle ? ' neuve' : ''}">${c.nouvelle ? 'Nouvelle' : 'Double'}</span></div>`).join('')}</div>` : vide('cartes')}
  </section>`;
  const colObjets = `<section class="pt-rs-col pt-rs-objets">${tete('objets', r.objets.length)}
    ${r.objets.length ? `<ul>${r.objets.map((o) => `<li>${icone(o.icone, 'pt-rs-ico')}<span><b>${echap(o.titre)}</b>${o.texte ? `<small>${echap(o.texte)}</small>` : ''}</span></li>`).join('')}</ul>` : vide('objets')}
  </section>`;
  const colPieces = `<section class="pt-rs-col pt-rs-pieces">${tete('pieces')}
    ${r.pieces || r.medailles ? `
      ${r.pieces ? `<p class="pt-rs-gros">${icone('piece', 'pt-rs-ico')}<b>+${r.pieces}</b><span>pièces</span></p>` : ''}
      ${r.medailles ? `<p class="pt-rs-gros">${ICONE_MEDAILLE}<b>+${r.medailles}</b><span>médaille${r.medailles > 1 ? 's' : ''}</span></p>` : ''}` : vide('pieces')}
    <p class="pt-rs-total">Tu as <b>${S.collection.dollars}</b> pièces et <b>${S.collection.medailles}</b> médaille${S.collection.medailles > 1 ? 's' : ''}</p>
  </section>`;
  return `<div class="pt-resume">
    <header class="pt-rs-entete"><span class="pt-rs-etiquette">${echap(T.resume)}</span><h2 class="pt-titre">${echap(p.titre)}</h2>
      <button type="button" class="pt-vif-bouton pt-titre" data-fin>${echap(T.continuer)} ▸</button></header>
    <div class="pt-rs-colonnes">${colCartes}${colObjets}${colPieces}</div>
  </div>`;
}

// L'ouverture se joue couchée comme le menu (guide § 10) : téléphone debout, le calque tourne d'un quart de tour. La hauteur
// utile (--rev-h) règle la taille du sachet et des cartes. Renvoie de quoi tout défaire à la fermeture.
function coucherCalque(el: HTMLElement): () => void {
  const orienter = () => {
    const L = document.documentElement.clientWidth, H = window.innerHeight;
    const couche = menuCouche(L, H);
    el.classList.toggle('pt-couche', couche);
    el.style.width = couche ? `${H}px` : '';
    el.style.height = couche ? `${L}px` : '';
    el.style.transform = couche ? `translateX(${L}px) rotate(90deg)` : '';
    el.style.setProperty('--rev-h', `${couche ? L : H}px`);
  };
  orienter();
  window.addEventListener('resize', orienter);
  return () => window.removeEventListener('resize', orienter);
}

// Section de l'écran de fin : le booster fermé à ouvrir, ou le récapitulatif une fois ouvert.
export function sectionPaquet(p: Paquet | null, message = ''): string {
  if (!p) return message ? `<section class="booster">${message.startsWith('<') ? message : `<p>${message}</p>`}</section>` : '';
  if (!p.ouvert) {
    return `
      <section class="booster">
        <h2>${p.titre.endsWith('!') ? echap(p.titre) : `${echap(p.titre)} : ${p.boosters[0].type === 'recompense' ? 'ta récompense' : p.boosters.length > 1 ? `${p.boosters.length} boosters` : 'un booster'} !`}</h2>
        <button class="paquet-bouton" data-ouvrir-paquet aria-label="Ouvrir le booster">
          ${visuelPaquet(p.boosters[0], p.boosters.length > 1 ? `<span class="paquet-x">×${p.boosters.length}</span>` : '')}
        </button>
        <p class="note">Touche le booster pour l'ouvrir.</p>${p.note ? `<p class="note">${echap(p.note)}</p>` : ''}
      </section>`;
  }
  return `<section class="booster"><h2>${echap(p.titre)} : ${cartesDuPaquet(p).length ? 'tes cartes' : 'tes gains'}</h2>${recapPaquet(p)}${p.note ? `<p class="note">${echap(p.note)}</p>` : ''}</section>`;
}

// Ouverture en plein écran : le paquet, puis une carte par appui, puis le récapitulatif.
export function revelerPaquet(p: Paquet, fin: () => void) {
  document.querySelector('.revelation')?.remove();
  const nb = p.boosters.filter((b) => b.cartes.length).length;
  if (!p.ouvert && nb) setTimeout(() => quete({ type: 'booster', n: nb }), 0);
  if (!p.ouvert && nb) noterParcours('premier_booster', '', true);
  const cartes = cartesDuPaquet(p);
  type Etape = { type: 'paquet'; b: number } | { type: 'carte'; k: number } | { type: 'gain'; b: number; quoi: 'medailles' | 'dollars' } | { type: 'objet'; b: number; o: number } | { type: 'recap' };
  const etapes: Etape[] = [];
  p.boosters.forEach((bo, b) => {
    etapes.push({ type: 'paquet', b });
    cartes.forEach((c, k) => { if (c.booster === b) etapes.push({ type: 'carte', k }); });
    if (bo.medailles) etapes.push({ type: 'gain', b, quoi: 'medailles' });
    if (bo.dollars) etapes.push({ type: 'gain', b, quoi: 'dollars' });
    (bo.objets ?? []).forEach((_, o) => etapes.push({ type: 'objet', b, o }));
  });
  etapes.push({ type: 'recap' });
  let i = 0;
  let phase = 2; // carte en cours : 0 de dos, 1 lueur de la rareté, 2 de face
  let aideFace = '';
  const el = document.createElement('div');
  // Prime Time partout (Corentin, 18/12/2026) : sauf dans le monde du mode histoire, qui garde Or & Émail.
  const primeTime = !document.body.classList.contains('dans-monde');
  el.className = primeTime ? 'revelation pt-revelation' : 'revelation';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Ouverture du booster');
  el.tabIndex = -1;
  document.body.appendChild(el);
  const defaire = primeTime ? coucherCalque(el) : () => {};
  if (p.resumeSeul) i = etapes.length - 1;
  const plusieurs = p.boosters.length > 1;
  const rangFile = p.rang ? rangRecompense(p.rang[0], p.rang[1]) : '';
  // La consigne du dernier geste : la récompense suivante, le résumé de la file, ou la fin.
  const aideDerniere = p.rang && p.rang[1] > 1
    ? (p.rang[0] < p.rang[1] ? 'Touche l\'écran pour la récompense suivante' : 'Touche l\'écran pour voir le résumé')
    : p.sansRecap ? 'Touche l\'écran pour terminer' : 'Touche l\'écran pour voir le récapitulatif';
  const terminer = () => {
    defaire();
    el.remove();
    p.ouvert = true;
    fin();
  };
  const afficher = () => {
    const e = etapes[i];
    delete el.dataset.lueur; // la lueur de la rareté sur tout l'écran (audit 9B) : seulement carte de dos, avant de la retourner (jamais sur le récapitulatif)
    if (e.type === 'recap') {
      if (p.sansRecap) return terminer();
      if (primeTime) {
        el.innerHTML = resumePrimeTime(p);
        el.querySelector('[data-fin]')!.addEventListener('click', () => { jouer('clic'); terminer(); });
        brancherSkinsGagnes(el);
        activerReflets(el);
        (el.querySelector('[data-fin]') as HTMLElement).focus();
        return;
      }
      el.innerHTML = `
        <div class="rev-recap">
          <h2>${echap(p.titre)} : ${cartes.length ? 'tes cartes' : 'tes gains'}</h2>
          ${boutonsSkinsGagnes(cartes)}
          ${recapPaquet(p)}
          <button class="principal" data-fin>Continuer</button>
        </div>`;
      el.querySelector('[data-fin]')!.addEventListener('click', terminer);
      brancherSkinsGagnes(el);
      activerReflets(el);
      (el.querySelector('[data-fin]') as HTMLElement).focus();
      return;
    }
    const b = e.type === 'carte' ? cartes[e.k].booster : e.b;
    const dansBooster = cartes.filter((c) => c.booster === b);
    const rang = e.type === 'carte' ? dansBooster.indexOf(cartes[e.k]) + 1 : 0;
    const info = `${plusieurs ? `Booster ${b + 1}/${p.boosters.length} · ` : ''}${nomBooster(p.boosters[b])}${rang ? ` · carte ${rang}/${dansBooster.length}` : ''}`;
    let scene: string;
    let aide: string;
    const derniere = etapes[i + 1]?.type === 'recap';
    if (e.type === 'paquet') {
      jouer('booster');
      // Déchirer le sachet d'un glissé (audit visuel du 04/12/2026, étape 3) ; un simple appui l'ouvre aussi.
      scene = `<div class="rev-paquet" data-dechirer><div class="rp-sachet">${visuelPaquet(p.boosters[b])}<div class="rp-haut" aria-hidden="true">${visuelPaquet(p.boosters[b])}</div><span class="rp-ligne" aria-hidden="true"></span></div></div>`;
      aide = 'Fais glisser ton doigt sur le haut du sachet pour le déchirer (ou touche-le)';
    } else if (e.type === 'gain') {
      const bo = p.boosters[b];
      jouer('gain');
      scene = `<div class="rev-carte rev-gain"><div class="rev-eclat" aria-hidden="true"></div>${jetonGain(e.quoi, (e.quoi === 'medailles' ? bo.medailles : bo.dollars) ?? 0, bo.motifDollars)}</div>`;
      aide = derniere ? aideDerniere : 'Touche l\'écran pour la suite';
    } else if (e.type === 'objet') {
      jouer('gain');
      scene = `<div class="rev-carte rev-gain"><div class="rev-eclat" aria-hidden="true"></div>${jetonObjet(p.boosters[b].objets![e.o])}</div>`;
      aide = derniere ? aideDerniere : 'Touche l\'écran pour la suite';
    } else {
      const c = cartes[e.k];
      const def = trouverLutteur(c.id);
      const niv = def.niveau ?? def.rarete;
      // Révélation en 2 touches (Corentin, 02/12/2026, toutes les cartes) : la carte arrive de dos (dos de
      // sa série) ; 1re touche : lueur de la couleur de sa rareté derrière le dos ; 2e touche : elle se
      // retourne (halo et rayons, « LÉGENDAIRE ! », pile des cartes restantes, chacune avec le dos de sa série).
      phase = 0;
      const restantes = dansBooster.length - rang;
      scene = `
        <div class="rev-carte r-${def.rarete} rv-${niv} rv-phase-0">
          <img class="rv-lueur" src="${IMAGES_UI}ui/revelation/lueur-${niv}.webp" alt="" aria-hidden="true" decoding="async">
          <img class="rv-dos" src="${IMAGES_UI}${dosDe(c.id)}" alt="Carte de dos">
          <div class="rev-eclat" aria-hidden="true"></div>
          ${def.rarete === 'legendaire' ? '<p class="onomato rev-legende">LÉGENDAIRE !</p>' : ''}
          <span class="pastille ${c.nouvelle ? 'nouvelle' : 'nombre'}">${c.nouvelle ? 'Nouvelle !' : 'Double'}</span>
          <div class="rev-face">${faceCarte(def, def.niveau ?? def.rarete, { puissance: puissanceDe(def, def.niveau ?? def.rarete) })}</div>
          ${momentCarte(c.id, c.nouvelle) ? boutonPartage() : ''}
          ${boutonsSkinsGagnes([c]) ? `<div class="rev-skins">${boutonsSkinsGagnes([c])}</div>` : ''}
        </div>
        ${restantes > 0 ? `<div class="rev-pile" aria-label="${restantes} carte${restantes > 1 ? 's' : ''} encore à révéler">${dansBooster.slice(rang, rang + 5).reverse().map((x, k) => `<img src="${IMAGES_UI}${dosDe(x.id)}" alt="" style="--k:${k}">`).join('')}<b>${restantes}</b></div>` : ''}`;
      aide = 'Touche la carte pour découvrir sa rareté';
      aideFace = derniere ? aideDerniere : 'Touche l\'écran pour la carte suivante';
    }
    el.innerHTML = `
      <header class="rev-tete"><span class="rev-info">${rangFile ? `<b class="rev-rang">${rangFile}</b>` : ''}<span>${info}</span></span><button class="lien rev-passer" data-tout aria-label="Passer : voir toutes les cartes d'un coup">${echap(REGLES.primeTime.recompenses.passer)}</button></header>
      <p class="rev-aide">${aide}</p>
      <div class="rev-scene">${scene}</div>`;
    el.querySelector('[data-tout]')!.addEventListener('click', (ev) => {
      ev.stopPropagation();
      i = etapes.length - 1;
      afficher();
    });
    activerReflets(el);
    if (e.type === 'paquet') brancherDechirure();
    brancherSkinsGagnes(el);
    if (e.type === 'carte') brancherPartage(el, () => momentCarte(cartes[e.k].id, cartes[e.k].nouvelle));
    el.focus();
  };
  // Le glissé sur le sachet : la ligne de déchirure suit le doigt ; assez loin, le haut s'envole.
  let glisse = false;
  const brancherDechirure = () => {
    const zone = el.querySelector<HTMLElement>('.rp-sachet');
    if (!zone) return;
    let depart: number | null = null;
    zone.addEventListener('pointerdown', (ev) => { depart = ev.clientX; glisse = false; zone.setPointerCapture?.(ev.pointerId); });
    zone.addEventListener('pointermove', (ev) => {
      if (depart === null) return;
      const r = zone.getBoundingClientRect();
      const pr = progresDechirure(depart, ev.clientX, r.width);
      if (pr > 0.05) glisse = true;
      zone.style.setProperty('--dechire', `${Math.round(pr * 100)}%`);
      if (sachetDechire(pr)) { depart = null; dechirer(); }
    });
    const lacher = () => { if (depart !== null) { depart = null; zone.style.setProperty('--dechire', '0%'); } };
    zone.addEventListener('pointerup', lacher);
    zone.addEventListener('pointercancel', lacher);
  };
  let enDechirure = false;
  const dechirer = () => {
    if (enDechirure) return;
    enDechirure = true;
    el.querySelector('.rev-paquet')?.classList.add('dechire');
    jouer('gain');
    setTimeout(() => { enDechirure = false; i++; afficher(); }, 520);
  };
  const suivant = () => {
    if (etapes[i].type === 'recap' || enDechirure) return;
    if (glisse) { glisse = false; return; } // la fin d'un glissé n'est pas un appui
    if (etapes[i].type === 'paquet' && !matchMedia('(prefers-reduced-motion: reduce)').matches) return dechirer();
    const e = etapes[i];
    if (e.type === 'carte' && phase < 2) {
      phase++;
      const carte = el.querySelector('.rev-carte');
      carte?.classList.replace(`rv-phase-${phase - 1}`, `rv-phase-${phase}`);
      const def = trouverLutteur(cartes[e.k].id);
      if (phase === 1) {
        sonCarte(def.rarete); el.dataset.lueur = def.niveau ?? def.rarete; el.querySelector('.rev-aide')!.textContent = 'Encore une fois pour la retourner !';
        // Le film de fête (audit 9C) : une légendaire ou une Championne du Monde se révèle devant son fond animé.
        const F = REGLES.orEmail.filmFete;
        if (F.niveaux.includes(def.niveau ?? def.rarete) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const film = Object.assign(document.createElement('video'), { className: 'rev-film', src: `${IMAGES_UI}ui/videos/${F.fichier}.mp4`, muted: true, playsInline: true, autoplay: true });
          film.setAttribute('aria-hidden', 'true');
          film.addEventListener('error', () => film.remove(), { once: true });
          el.prepend(film);
          film.play?.()?.catch?.(() => film.remove()); // lecture refusée (économie d'énergie) : la lueur seule, comme avant
        }
      }
      else { jouer('booster'); carte?.classList.add('rev-retourne'); el.querySelector('.rev-aide')!.textContent = aideFace; }
      return;
    }
    i++;
    afficher();
  };
  el.addEventListener('click', (ev) => {
    if ((ev.target as HTMLElement).closest('button')) return;
    suivant();
  });
  el.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      if ((ev.target as HTMLElement).closest('button')) return;
      ev.preventDefault();
      suivant();
    }
  });
  afficher();
}

// Moment à partager après un combat contre l'ordinateur : un exploit (nation battue, Cocoach battu à
// un nouveau niveau), sinon une victoire par tombé. Jamais pendant un tutoriel ou une partie d'essai.
function momentFin(): Moment | null {
  if (!S.partie || S.tuto || S.essaiSolo) return null;
  const e = S.partie.etat;
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];
  if (e.vainqueur !== S.HUMAIN) return null;
  const x = S.exploitFin ?? (e.finPar === 'tombe'
    ? { titre: 'TOMBÉ !', sousTitre: `${h.def.nom} fait tomber ${o.def.nom}`, texte: `J'ai fait tomber ${o.def.nom} avec ${h.def.nom} !` }
    : null);
  return x ? { ...x, def: h.def, coach: moiNom(), texte: `${x.texte} Viens jouer à Wrestling Battle Card :` } : null;
}

// Division en ligne (28/11/2026, 2e version) : la barre bouge après chaque combat en ligne.
// Fanfare si la division monte ; la ligne sous le verdict montre le changement.
let divisionFin: { gain: number; monte: string | null } | null = null;
// Cartes à niveaux (10/12/2026) : l'expérience que le combat du monde qui vient de finir a donnée à l'équipe du monde.
let gainsMonde: GainEquipeMonde | null = null;
// `abandon` (01/12/2026) : abandonner coûte 3 points de plus qu'une défaite (−7 contre un joueur, −10
// contre l'ordinateur quand personne n'est trouvé).
// `moitieVictoire` (01/12/2026) : le jeu a joué à la place du joueur parti pendant le combat ; s'il gagne,
// il ne reçoit que la moitié des points.
// `bareme` (classé sur le tapis, 19/12/2026) : son propre barème (src/moteur/classe-tapis.ts) à la place de celui des cartes.
export function combatEnLigneClassement(gagne: boolean, demi = false, abandon = false, moitieVictoire = false, bareme?: { victoire: number; defaite: number; abandon: number }) {
  const R = REGLES.classement, O = R.ordiSiPersonne;
  const perte = bareme ?? pertesClassement(demi);
  const victoire = bareme ? bareme.victoire : demi ? O.victoire : R.victoireEnLigne;
  divisionFin = combatEnLigne(S.collection, gagne, Date.now(), { victoire: moitieVictoire ? Math.floor(victoire / 2) : victoire, defaite: abandon ? perte.abandon : perte.defaite }, abandon);
  S.pointsFin = divisionFin.gain;
  // D1 par équipe (04/12/2026) : une victoire contre un joueur compte pour le coach.
  if (gagne && !demi && divisionFin.gain > 0 && S.partie) void noterVictoireClassee(S.partie.etat.joueurs[S.HUMAIN].def.id);
  if (divisionFin.monte) jouer('palier', 1.4);
  histoire({ type: 'etat' }); // quêtes « division Argent / Or »
}

// « Division en ligne +25 » sous le verdict d'un combat en ligne, quand la tuile Classement est ouverte.
export function lignePointsFin(): string {
  const d = divisionFin;
  if (S.pointsFin === null || !d || !tuileVisible(S.collection, 'classement')) return '';
  if (d.monte) return `<a class="points-fin" href="#classement">${icone('badge-division')} Division en ligne ${d.monte} atteinte !</a>`;
  if (d.gain < 0) return `<a class="points-fin perte" href="#classement">Division en ligne −${-d.gain}</a>`;
  return d.gain > 0 ? `<a class="points-fin" href="#classement">${icone('tournois')} Division en ligne +${d.gain}</a>` : '';
}

const combatsComptes = new WeakSet<object>();
// Progrès en fin de combat (audit visuel du 04/12/2026) : l'état d'avant les récompenses, noté une fois par combat.
let avantFin: AvantCombat | null = null;
let jaugesAnimees: object | null = null;

// Le bandeau télé du score final : toi en rouge, l'adversaire en bleu, le score en gros.
function bandeauScore(moi: string, adv: string, a: number, b: number, mention: string): string {
  return `<div class="score-fin" role="img" aria-label="${echap(moi)} ${a}, ${echap(adv)} ${b}${mention ? `, ${mention}` : ''}">
    <span class="sf-nom rouge">${echap(moi)}</span><b class="sf-pts rouge">${a}</b><b class="sf-pts bleu">${b}</b><span class="sf-nom bleu">${echap(adv)}</span>
  </div>${mention ? `<p class="sf-mention">${echap(mention)}</p>` : ''}`;
}

// Les trois jauges (médailles, quêtes du jour, Pass) ; elles se remplissent à la première vue de l'écran.
function blocProgres(): string {
  if (!avantFin) return '';
  const anim = jaugesAnimees !== S.partie;
  jaugesAnimees = S.partie;
  return `<section class="progres-fin" aria-label="Tes progrès">${jaugesFin(S.collection, jourDe(), avantFin).map((j) => `
    <a class="pf-ligne pf-${j.cle}" href="${j.lien}">
      ${icone(j.cle === 'medailles' ? 'medaille' : j.cle === 'quetes' ? 'quetes' : 'pass', 'pf-ico')}
      <span class="pf-corps"><span class="pf-haut"><b>${echap(j.titre)}</b>${j.gain ? `<em>${echap(j.gain)}</em>` : ''}</span>
        <span class="pf-jauge${anim ? ' anime' : ''}" style="--avant:${(j.avant * 100).toFixed(1)}%;--p:${(j.apres * 100).toFixed(1)}%"><i></i></span>
        <small>${echap(j.texte)}</small></span>
    </a>`).join('')}</section>`;
}
/** La défaite mérite mieux (audit premium 9, 13/12/2026) : une phrase d'encouragement de Darius (REGLES.orEmail.defaite). */
function encouragementDarius(n: number): string {
  const phrases = REGLES.orEmail.defaite;
  return `<div class="fin-encouragement">${darius(echap(phrases[n % phrases.length]), 'content')}</div>`;
}

export function ecranFin() {
  if (!S.partie) return;
  noterFinCombat(S.partie); // pour un signalement de bug, et l'invitation à donner son avis
  if (!S.tuto && !S.essaiSolo && !combatsComptes.has(S.partie)) {
    combatsComptes.add(S.partie);
    S.collection.combatsOrdi++; // débutant : les premiers combats sont sans chrono (0.69.7)
    const fe = S.partie.etat; // Mes stats du profil (0.93.0) : série, tombés, carte préférée
    if (fe.vainqueur !== null) noterResultat(S.collection, { gagne: fe.vainqueur === S.HUMAIN, carte: fe.joueurs[S.HUMAIN].def.id, tombe: fe.finPar === 'tombe', jour: jourParisStats(maintenantStats()) });
    if (fe.vainqueur === S.HUMAIN && !S.defiJour && !S.malik && !S.tour && !S.tourDuel && !S.areneNY && !S.avis && !S.gardien && !S.rivalMonde && !S.coureur && !S.toto && S.cocoachBunker === null && S.duelTraces === null && S.fantomeIle === null) annoncerJetons(noterVictoireJetons(S.collection, fe.joueurs[S.HUMAIN].def, jourParisStats(maintenantStats())));
  }
  if (!S.tuto && !S.essaiSolo) {
    const mode = S.enTournoi !== null ? 'tournoi' : S.interclubEnCours ? 'interclub' : S.areneCtx ? 'carriere' : 'entrainement';
    noterStatsCombat(S.partie, { etat: S.partie.etat, moi: S.HUMAIN, tours: S.tours, mode, niveau: S.partie.niveau, auto: S.combatEnAuto, dureeMs: Date.now() - S.partie.debut });
    noterParcours('premier_combat', '', true);
  }
  const e = S.partie.etat;
  const gagne = e.vainqueur === S.HUMAIN;
  const h = e.joueurs[S.HUMAIN];
  const o = e.joueurs[S.ORDI];
  const vainqueur = gagne ? h : o;
  // Les tenues du personnage (monde ouvert) : sport à la première victoire hors tutoriel, Beach sur l'Île du Sable.
  S.collection.tenues = debloquerTenues(S.collection.tenues, { gagne, tutoriel: !!S.tuto || !!S.essaiSolo, lieu: S.malik || S.tour || S.tourDuel || S.areneNY || S.avis || S.gardien || S.rivalMonde || S.coureur || S.toto || S.cocoachBunker !== null || S.duelTraces !== null || S.fantomeIle !== null ? S.lieuMonde : null }).etat;
  // La dernière victoire : un moment fort à partager chez le commentateur du monde ouvert.
  if (gagne) S.collection.derniereVictoire = { lutteur: h.def.id, adversaire: o.def.nom, moi: e.rapide ? h.score : h.periodesGagnees, lui: e.rapide ? o.score : o.periodesGagnees, tombe: e.finPar === 'tombe' };
  sonFin(`solo-${S.partie.debut}`, gagne, e.finPar === 'tombe');
  const FIN = R_.primeTime.fin;
  const anciens = S.tours.slice().reverse().map((t) => htmlTourAncien(t, e)).join('');
  const { idHumain, idOrdi } = S.partie;
  const enArene = !e.rapide && S.areneCtx !== null;
  if (!S.recompenseDonnee) {
    avantFin = S.tuto || S.essaiSolo ? null : avantCombat(S.collection, jourDe());
    S.recompenseDonnee = true;
    S.exploitFin = null;
    const x = S.bonusCeCombat ? REGLES.collection.multiplicateurApresTutoriel : 1;
    if (S.bonusCeCombat) S.collection.bonusTutoriel = false; // le bonus vaut pour un seul combat
    S.bonusCeCombat = false;
    if (!S.tuto && !S.essaiSolo) compterCombatPriseEnMain(S.collection); // gagné ou perdu (06/12/2026)
    if (gagne) histoire({ type: 'victoire', nation: o.def.nation, niveau: S.partie.niveau, auto: S.combatEnAuto, carriere: enArene && !S.tuto && !S.essaiSolo });
    const niveauAvant = niveauCompte(S.collection);
    gainsMonde = null;
    const lutteurAvant = reperesLutteur(S.collection); // Mon lutteur (monde ouvert) : son niveau et ses îles avant le résultat
    S.pointsFin = null;
    divisionFin = null;
    // Classement « Ordinateur fort » (à vie) : victoire contre l'ordinateur fort, à la main.
    if (gagne && !S.tuto && !S.essaiSolo && S.partie.niveau === 'fort' && !S.combatEnAuto) victoireFort(S.collection);
    queueMicrotask(() => { if (niveauCompte(S.collection) > niveauAvant) jouer('niveau', 1.2); });
    let championBattu = gagne && S.areneCtx?.type === 'boss'; // champion d'une nation battu en Carrière
    // Carrière : suivi du combat auto et renforcement de l'adversaire (28/11/2026).
    if (enArene && !S.tuto && !S.essaiSolo && !S.defiCreateur) noterCombatAuto(S.collection, 'carriere', idOrdi, gagne, S.combatEnAuto);
    if (S.tour) {
      // La Tour des Champions universitaires : l'étage gagné ou perdu, ses pièces ; sans filet, l'Endurance qui reste.
      const avant = S.collection.tour ?? tourNeuve(), d = defiTour(avant, S.tour), moiFin = h;
      // La grande montée : l'écart de points (combat de classement), le jour (délai de l'étage 200), le tirage de l'objet.
      const r = finTour(avant, S.tour, gagne, d.endurance * Math.max(0, moiFin.endurance) / Math.max(1, moiFin.def.enduranceMax), { ecart: h.score - o.score, jour: jourDe(), tirage: Math.random() });
      S.collection.tour = r.etat;
      S.collection.dollars += r.pieces;
      if (r.objet) gagnerObjet(S.collection, r.objet);
      if (r.carte) carteChampionGagnee(r.carte, r.pieces); // la carte Légendaire d'un champion de quartier, à son étage
      S.messageSolo = r.texte + (r.objet ? REGLES.tour.habitants.textes.objet.replace('{objet}', nomObjet(r.objet)) : '');
      S.tourSuite = !r.fini;
    } else if (S.areneNY) {
      // Un champion de quartier dans son arène : première victoire, des pièces et sa carte Épique ; revanche, des pièces.
      const r = finArene(S.collection.tour, S.areneNY, gagne);
      S.collection.tour = r.etat;
      S.collection.dollars += r.pieces;
      if (r.carte) carteChampionGagnee(r.carte, r.pieces, r.toutes ? REGLES.tour.arenes.textes.suiteToutes : '');
      S.messageSolo = r.texte || (championArene(S.areneNY)?.nom ?? '');
    } else if (S.tourDuel) {
      // Un lutteur de la tour dans une maison : la semaine est notée ; gagné, des pièces et parfois un objet.
      const X = REGLES.tour.habitants.textes, hab = habitantTour(S.tourDuel), r = finDuelTour(S.collection.tour, S.tourDuel, jourDe(), gagne, Math.random());
      S.collection.tour = r.etat;
      S.collection.dollars += r.pieces;
      if (r.objet) gagnerObjet(S.collection, r.objet);
      const nom = hab ? trouverLutteur(hab.carte).nom : 'Le lutteur';
      S.messageSolo = (gagne ? X.gagne.replace('{pieces}', String(r.pieces)) : X.perdu).replace('{nom}', nom) + (r.objet ? X.objet.replace('{objet}', nomObjet(r.objet)) : '');
    } else if (S.avis) S.messageSolo = avisFinCombat(gagne); // l'avis de recherche : ses pièces, et sa carte à la première victoire
    else if (S.gardien) {
      // Un fantôme de pont : battu, il laisse passer pour de bon et donne ses pièces (et son objet).
      const g = gardienDe(S.gardien), r = finGardien(S.collection.ponts, S.gardien, gagne, Math.random);
      S.collection.ponts = r.etat;
      S.collection.dollars += r.pieces;
      if (r.objet) gagnerObjet(S.collection, r.objet);
      const nom = g?.gardien.nom ?? 'Le gardien';
      // Un gardien qui laisse passer (Cocoach) : gagné ou perdu, son conseil, et le passage est libre.
      S.messageSolo = r.conseil && r.passe
        ? `${nom} : « ${r.conseil} »${r.pieces ? ` +${r.pieces} pièces !` : ''}`
        : gagne
        ? `${nom} est battu : +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''} ! Le passage est libre.`
        : `${nom} a gagné cette fois. Tu repars du début du pont : retente ta chance !`;
      if (gagne) S.messageSolo += objetRareCombat(S.collection, jourDe(), Math.random); // objet rare, catégorie Combats
    } else if (S.coureur) {
      // Le personnage d'événement : battu, il file sur l'île suivante ; battu partout, la quête cachée est gagnée.
      const r = finCoureur(S.collection.coureur, gagne), R = REGLES.coureur;
      S.collection.coureur = r.etat;
      S.collection.dollars += r.pieces;
      S.messageSolo = !gagne ? `${R.nom} : « ${R.textes.perdu} »`
        : r.quete ? `${R.nom} : « ${R.textes.fini} » +${r.pieces} pièces !`
        : `${R.nom} : « ${R.textes.gagne} » +${r.pieces} pièces. Il court maintenant ici : ${LIEUX[r.suivante ?? '']?.nom ?? 'une autre île'}.`;
      if (r.quete) S.messageSolo += objetRareEvenement(S.collection, 'coureur'); // objet rare, catégorie Événements
    } else if (S.toto) {
      // Toto : battu, il laisse tomber l'affaire de Coco ; vainqueur, il la rend (lot de consolation). Un duel par semaine.
      const r = finToto(S.collection.toto, gagne), R = REGLES.toto;
      S.collection.toto = r.etat;
      S.collection.dollars += r.pieces;
      if (r.objet) gagnerObjet(S.collection, r.objet);
      S.messageSolo = `${R.nom} : « ${r.texte} »${r.objet ? ` Objet gagné : ${nomObjet(r.objet)}, l’édition spéciale de Coco !` : r.pieces ? ` +${r.pieces} pièces.` : ''}`;
      if (r.texte) S.messageSolo += objetRareEvenement(S.collection, 'toto'); // le duel de la semaine est joué : objet rare, catégorie Événements
    } else if (S.duelTraces !== null) {
      // Un duel de mission (les USA) : gagné, la mission avance au retour dans le monde ; perdu, on peut le retenter.
      const T = REGLES.traces.combat;
      if (gagne && S.collection.traces) S.collection.traces = noterFaitTraces(S.collection.traces, faitDuel(S.duelTraces));
      S.messageSolo = `${o.def.nom} : « ${gagne ? T.duelGagne : T.duelPerdu} »`;
    } else if (S.cocoachBunker !== null) {
      // Cocoach, au bunker (missions 19 et 20 de Saint-Barth) : battu, l'épreuve (ou le combat de champion) est réussie ;
      // la mission avance au retour dans le monde. La victoire compte aussi pour les anciennes quêtes de Cocoach.
      const g = S.cocoachBunker, T = REGLES.traces.combat;
      if (gagne && S.collection.traces) S.collection.traces = noterFaitTraces(S.collection.traces, faitCocoach(g));
      if (gagne) histoire({ type: 'rival', grade: g, auto: S.combatEnAuto });
      S.messageSolo = `Cocoach : « ${gagne ? (g >= 4 ? T.gagneChampion : T.gagne) : T.perdu} »`;
    } else if (S.rivalMonde) {
      // Le Rival du monde ouvert : battu, il s'en va (pièces et objet) ; sinon il reste devant la nouveauté.
      const r = finRival(S.collection.rivalMonde, gagne, Math.random), R = REGLES.rivalMonde;
      S.collection.rivalMonde = r.etat;
      S.collection.dollars += r.pieces;
      if (r.objet) gagnerObjet(S.collection, r.objet);
      S.messageSolo = gagne
        ? `${R.nom} : « ${R.conseil.gagne} » +${r.pieces} pièces${r.objet ? `, et un objet : ${nomObjet(r.objet)}` : ''} !`
        : `${R.nom} : « ${R.conseil.perdu} »`;
      if (gagne) S.messageSolo += objetRareCombat(S.collection, jourDe(), Math.random);
    } else if (S.fantomeIle !== null) {
      // Un fantôme de l'Île des Lutteurs : le combat du jour (ou un rattrapage du week-end) est joué, gagné ou perdu.
      const jour = jourDe(), r = finIle(S.collection.ileLutteurs, jour, S.fantomeIle, gagne);
      const nom = fantomesDeLaSemaine(lundiDe(jour))[S.fantomeIle]?.pseudo ?? 'Le lutteur';
      S.collection.ileLutteurs = r.etat;
      S.collection.dollars += r.pieces;
      // Les cinq battus dans la semaine : une carte mystère (au hasard dans la collection Classique) et un booster de
      // l'événement en cours ou passé, à ouvrir à la boîte aux lettres.
      if (r.cadeau) {
        const carte = carteMystereIle(Math.random), nouvelle = nbExemplaires(S.collection, carte) === 0;
        S.collection.exemplaires[carte] = nbExemplaires(S.collection, carte) + 1;
        const evenement = boosterNoel(S.collection, Math.random);
        S.collection.aOuvrir.push({ titre: 'Île des Lutteurs : les cinq lutteurs battus', source: 'quetes', boosters: [{ type: 'recompense', cartes: [carte], nouvelles: nouvelle ? [carte] : [] }, ...(evenement ? [evenement] : [])] });
        // Retenu pour toujours : c'est une des deux conditions de la fin de Saint-Barth (Corentin, 22/12/2026, D2).
        if (S.collection.traces) S.collection.traces = noterFaitTraces(S.collection.traces, FAIT_ILE);
      }
      const n = r.etat.battus.length, reste = rattrapagesRestants(r.etat, jour);
      const suite = estWeekend(jour) ? (reste ? `Encore ${reste} combat${reste > 1 ? 's' : ''} de rattrapage ce week-end.` : 'C’était ton dernier combat de rattrapage : nouvelle semaine lundi.') : 'Reviens demain : un autre lutteur t’attendra. Le week-end, trois combats de rattrapage.';
      S.messageSolo = !gagne ? `${nom} a gagné cette fois. ${suite}`
        : r.cadeau ? `${nom} est battu : +${r.pieces} pièces ! Les cinq lutteurs de la semaine sont battus : une carte mystère et un booster d’événement t’attendent à la boîte aux lettres de l’île. Nouveaux lutteurs lundi.`
        : `${nom} est battu : +${r.pieces} pièces ! ${n} riva${n > 1 ? 'ux' : 'l'} sur 5 cette semaine. ${suite}`;
      if (gagne) S.messageSolo += objetRareCombat(S.collection, jour, Math.random);
    } else if (S.malik) {
      // Malik, l'adversaire d'entraînement du monde ouvert : des pièces par victoire, tant qu'il en reste aujourd'hui.
      const r = finMalik(S.collection.malik, jourDe(), gagne);
      S.collection.malik = r.etat;
      S.collection.dollars += r.pieces;
      const reste = restantsMalik(r.etat, jourDe());
      S.messageSolo = gagne
        ? `Victoire contre Malik : +${r.pieces} pièces ! ${reste ? `Encore ${reste} affrontement${reste > 1 ? 's' : ''} aujourd'hui, et il sera plus fort.` : 'C\'était le dernier d\'aujourd\'hui : reviens demain.'}`
        : 'Malik a gagné cette fois. Une défaite ne compte pas : retente ta chance !';
      if (gagne) S.messageSolo += objetRareCombat(S.collection, jourDe(), Math.random);
    } else if (S.defiJour) {
      // Défi du jour (0.96.0) : seulement sa récompense, si la condition est remplie.
      const r = finDefiJour(S.defiJour, e, S.HUMAIN as 0 | 1);
      if (r.paquet) {
        S.paquetSolo = r.paquet;
        S.exploitFin = { titre: 'DÉFI RÉUSSI !', sousTitre: S.defiJour.titre, texte: `J'ai réussi le défi du jour de Wrestling Battle Card : ${S.defiJour.titre} !` };
      } else S.messageSolo = r.message;
    } else if (e.rapide) {
      // Combat rapide : +1 médaille par victoire, sans booster ni consolation.
      if (gagne) {
        histoire({ type: 'rapide', tombe: e.finPar === 'tombe', ecart: h.score - o.score });
        if (S.interclubEnCours) saison({ type: 'interclub' });
        S.collection.victoires++;
        // Cocoach battu : il progresse ; quand il monte de niveau, 1 booster rare.
        const boostersRival: Booster[] = [];
        S.rivalFin = null;
        if (idOrdi === ID_RIVAL) {
          const gradeAvant = S.collection.rival.grade;
          const m = rivalBattu(S.collection);
          S.rivalFin = { ...m, gradeAvant };
          if (m.monte) S.exploitFin = { titre: 'COCOACH BATTU !', sousTitre: `Cocoach, mon rival, monte au niveau ${NOM_RARETE[niveauCarte(COCOACH_RIVAL, m.grade)]}`, texte: `J'ai battu Cocoach, mon rival : il passe au niveau ${NOM_RARETE[niveauCarte(COCOACH_RIVAL, m.grade)]} !` };
          histoire({ type: 'rival', grade: gradeAvant, auto: S.combatEnAuto });
          if (m.monte) for (let k = 0; k < R_.rival.boostersRaresParMontee; k++) boostersRival.push(ouvrirBooster(S.collection, Math.random, 'rare'));
        }
        S.paquetSolo = { titre: S.rivalFin?.monte ? 'Victoire contre Cocoach' : 'Victoire', boosters: joindreGains(boostersRival, gagnerMedailles(S.collection, R_.economie.medaillesParVictoire.arene)), ouvert: false };
      }
    } else if (S.ordiEnLigne) {
      // Recherche d'adversaire sans personne : récompense d'une victoire de Carrière (sans avancer),
      // et la moitié d'un combat en ligne pour la division.
      if (gagne) { const boosters = recompenser(S.collection, 'arene', Math.random, 1, true, { type: 'classe' }); S.paquetSolo = { titre: 'Victoire contre l\'ordinateur', boosters, ouvert: false, note: texteBoostersDuJour(S.collection, { type: 'classe' }) }; }
      else { const conso = consoler(S.collection, Math.random); if (conso) S.paquetSolo = { titre: 'Booster rare de consolation', boosters: [conso], ouvert: false, note: texteBoostersDuJour(S.collection, { type: 'consolation' }) }; }
      effacerClasseOrdi(); // F4 bis (J6) : le combat est allé au bout, ce n'est pas un abandon
      combatEnLigneClassement(gagne, true);
      noterFin(S.idClasse, 'fin'); S.idClasse = null; // comptage (tableau de bord)
    } else if (S.defiCreateur) {
      // Challenge ton Créateur : le défi en cours de ce créateur, ce mois-ci. Ni Carrière ni consolation.
      const code = S.defiCreateur;
      const nom = S.collection.createurs.find((x) => x.code === code)?.nom ?? code;
      const mois = moisUTC(Date.now());
      const i = prochainDefi(S.collection, code, mois);
      const res = { gagne: gagne && !S.combatEnAuto, tombe: e.finPar === 'tombe', periodesPerdues: o.periodesGagnees, niveauCarte: h.def.niveau ?? h.def.rarete };
      const r = i !== null ? releverDefi(S.collection, code, i, res, mois, Math.random) : null;
      if (r && i !== null) {
        S.paquetSolo = { titre: `Défi ${i + 1} de ${nom} relevé : +${r.points} point${r.points > 1 ? 's' : ''}${r.carte ? ' et sa carte' : ''}${r.cadre ? ' et son cadre « Créateur »' : ''} !`, boosters: r.boosters, ouvert: false };
        S.exploitFin = { titre: 'DÉFI RELEVÉ !', sousTitre: `Défi ${i + 1} de ${nom} : ${DEFIS[i].titre.toLowerCase()}`, texte: `J'ai relevé le défi ${i + 1} de ${nom} dans Wrestling Battle Card !` };
        programmerPublicationChallenge(S.collection);
        // Tous les défis de tous les créateurs relevés ce mois-ci : la récompense du mois (30/11/2026).
        void lireCreateursActifs().then((actifs) => {
          const t = recompenseTousLesCreateurs(S.collection, codesCreateursExistants(actifs), mois, Math.random);
          if (!t) return;
          mettreEnBoite('Tous les défis de tous les créateurs relevés ce mois-ci !', 'quetes', t.boosters);
          sauver(S.collection);
          annoncer('Chasseur de créateurs !', '#recompenses', `Tous les défis de tous les créateurs : ta récompense t'attend${t.cadre ? ' (et un cadre)' : ''}.`);
        }).catch(() => {});
      } else if (i === null) S.messageSolo = `Tous les défis de ${nom} sont relevés ce mois-ci : nouveaux défis le 1er du mois.`;
      else if (gagne) S.messageSolo = `Victoire, mais le défi ${i + 1} demande : ${DEFIS[i].titre.toLowerCase()}. Retente ta chance !`;
      else S.messageSolo = `La carte de ${nom} t'a battu. Règle tes actions et retente ta chance !`;
    } else if (S.areneCtx?.type === 'perso') {
      // Carrière du Personnage (1er/12/2026) : une médaille par victoire ; au 5e combat, la nation compte pour lui.
      if (gagne) {
        const r = victoireRejeu(S.collection, Math.random);
        const n = NATIONS.find((x) => x.id === (S.areneCtx as { nation: string }).nation)?.nom ?? '';
        S.paquetSolo = { titre: r.finie ? `${n} battue avec ton lutteur : +${r.nation?.exemplaires ?? 0} exemplaire${(r.nation?.exemplaires ?? 0) > 1 ? 's' : ''}${r.nation?.buff ? ` et un buff +${r.nation.buff} %` : ''}` : `Victoire · ${n} avec ton lutteur`, boosters: r.boosters, ouvert: false };
        if (r.finie) programmerPublication(S.collection); // classement « Progression personnage »
        if (r.finie) S.exploitFin = { titre: 'NATION BATTUE !', sousTitre: `${n} battue avec ton lutteur`, texte: `Mon lutteur a battu toute la nation ${n} !` };
      } else S.messageSolo = 'Défaite : retente ce combat, la nation continue là où tu en es.';
    } else if (gagne && S.areneCtx?.type === 'boss') {
      const r = victoireBossRejoue(S.collection, S.areneCtx.nation, Math.random);
      S.paquetSolo = { titre: r.carteBoss ? 'Victoire et carte du boss gagnée' : 'Victoire', boosters: r.boosters, ouvert: false, note: texteBoostersDuJour(S.collection, { type: 'carriere' }) };
    } else if (gagne) {
      // Arène : +1 médaille ; nation battue : 2 ou 3 boosters, 3 médailles, peut-être la carte du boss.
      // Bonus du tutoriel : des boosters en plus sur cette victoire.
      const bonus = x > 1 ? R_.collection.boostersParVictoire.arene * x : 0;
      const avant = etapeArene(S.collection);
      const r = victoireArene(S.collection, Math.random, bonus);
      void avant; void idHumain; // (1er/12/2026 : la Carrière classique ne compte plus pour la carte Personnage, qui a sa propre Carrière)
      if (r.nationBattue) histoire({ type: 'nationArene' });
      quete({ type: 'arene' });
      if (r.nationBattue) championBattu = true;
      if (r.nationBattue) S.exploitFin = { titre: 'NATION BATTUE !', sousTitre: `${r.nationBattue.nom} battue en Carrière, champion compris`, texte: `J'ai battu toute la nation ${r.nationBattue.nom} en Carrière !` };
      const titre = r.nationBattue ? `${r.nationBattue.nom} battue${r.carteBoss ? ' et carte du boss gagnée' : ''}` : bonus ? 'Victoire · bonus du tutoriel' : 'Victoire';
      S.paquetSolo = { titre, boosters: r.boosters, ouvert: false, note: texteBoostersDuJour(S.collection, { type: 'carriere' }) };
    } else if (!S.tuto && !S.essaiSolo) {
      // Défaite de Carrière : plus de consolation depuis la 0.69.8 (seulement en combat classé).
      S.messageSolo = 'Défaite : retente ta chance ! Les boosters de consolation se gagnent en combat classé.';
    }
    // Défaites de Carrière d'affilée et récompenses encore fermées : Darius conseille de les ouvrir (06/12/2026).
    if (enArene && !S.tuto && !S.essaiSolo && !S.defiCreateur && !S.defiJour && !e.rapide && !S.ordiEnLigne) {
      noterCarriere(S.collection, gagne);
      if (!gagne && !S.paquetSolo && conseilOuvrirRecompenses(S.collection)) {
        S.messageSolo = `${darius(texteConseilRecompenses(S.collection.aOuvrir.length), 'malin')}<p class="fin-conseil"><a class="principal lien-bouton" href="#recompenses">Ouvrir mes récompenses</a></p>`;
      }
    }
    // Le Carnet des lutteurs (10/12/2026) : le combat est noté ; une première victoire sur un lutteur du monde donne sa carte.
    if (!S.tuto && !S.essaiSolo && !S.defiCreateur && !S.ordiEnLigne) {
      const plus = carnetFinCombat(idOrdi, gagne, enArene && S.areneCtx?.type !== 'perso');
      if (plus) S.messageSolo = S.messageSolo ? `${S.messageSolo} ${plus}` : plus;
    }
    // Mon lutteur (monde ouvert, 10/12/2026) : un combat du monde qu'il a lutté lui-même lui donne de l'expérience,
    // gagné ou perdu ; un pont libéré compte comme une île finie. La fenêtre du monde le redit au retour.
    // L'avis de recherche aussi (Corentin, 10/12/2026). La liste des combats du monde : REGLES.cartesNiveaux.combats.
    const combatMonde = S.tour || S.tourDuel || S.areneNY ? 'tour' : S.malik ? 'malik' : S.gardien ? 'gardien' : S.rivalMonde ? 'rivalMonde' : S.coureur ? 'coureur' : S.toto ? 'toto' : S.fantomeIle !== null ? 'ileLutteurs' : S.avis ? 'avis' : null;
    if (estCombatDuMonde(combatMonde)) {
      // Cartes à niveaux (10/12/2026) : l'expérience est partagée dans l'équipe du monde (src/page/equipe-monde.ts).
      // Mon lutteur : sa phrase, comme avant ; l'équipe : un bloc sous le résultat (`blocGainsMonde`).
      gainsMonde = finCombatEquipeMonde(S.collection, lutteurAvant, gagne, idHumain);
      const g = texteGain(gainsMonde.monLutteur);
      if (g) S.messageSolo += ` ${g}`;
    }
    queteCombat(e, e.rapide || S.defiCreateur || S.defiJour || S.tour || S.tourDuel || S.areneNY || S.malik || S.avis || S.gardien || S.rivalMonde || S.coureur || S.toto || S.cocoachBunker !== null || S.duelTraces !== null || S.fantomeIle !== null || S.ordiEnLigne ? 'rapide' : 'arene', S.partie.niveau, championBattu);
    sauver(S.collection);
  }
  // Partie d'essai d'un tutoriel court gagnée : un booster classique, une seule fois par tutoriel.
  if (S.essaiSolo && gagne && !S.paquetSolo) {
    if (!S.collection.essaisGagnes.includes(S.essaiSolo)) {
      S.collection.essaisGagnes.push(S.essaiSolo);
      S.paquetSolo = { titre: 'Partie d\'essai gagnée', boosters: [ouvrirBooster(S.collection, Math.random, 'classique')], ouvert: false };
      sauver(S.collection);
    } else S.messageSolo = 'Partie d\'essai gagnée ! Le booster de ce tutoriel a déjà été reçu.';
  }
  const booster = sectionPaquet(S.paquetSolo, S.messageSolo);
  app.innerHTML = `
    <main class="fin fin-une-page">
      <section class="verdict ${gagne ? 'rouge' : 'bleu'}">
        <div class="rayons" aria-hidden="true"></div>
        <h1 class="ruban fin-ruban ${gagne ? 'or' : ''}">${gagne ? (e.finPar === 'tombe' ? 'VICTOIRE PAR TOMBÉ' : 'VICTOIRE AUX POINTS') : 'DÉFAITE'}</h1>
        <div class="verdict-scene">
          <div class="verdict-carte ${gagne ? 'rouge' : 'bleu'}">${(gagne ? galonCombat(vainqueur.def) : null) ?? faceCarte(vainqueur.def, vainqueur.def.niveau ?? vainqueur.def.rarete, { mini: true, puissance: puissanceDe(vainqueur.def, vainqueur.def.niveau ?? vainqueur.def.rarete) })}</div>
          ${imageArbitre(gagne ? 'rouge' : 'bleu', 'verdict-arbitre')}
        </div>
        ${bandeauScore(h.def.nom, o.def.nom, e.rapide ? h.score : h.periodesGagnees, e.rapide ? o.score : o.periodesGagnees, `${e.rapide ? 'Points' : 'Périodes'}${e.finPar === 'tombe' ? ' · fin par tombé' : e.mortSubite ? ' · mort subite' : ''}`)}
        ${S.scoresPeriodes.length ? `<p class="hist">${S.scoresPeriodes.map(([a, b], i) => `Période ${i + 1} : ${a} - ${b}`).join('<br>')}</p>` : ''}
        <p class="hist">${echap(moiNom())} : ${echap(h.def.nom)} · Ordi : ${echap(o.def.nom)} · ${e.tourGlobal} tour${e.tourGlobal > 1 ? 's' : ''}</p>
        ${S.combatEnAuto ? `<p class="hist">${texteAuto()}</p>` : ''}
        ${idOrdi === ID_RIVAL && S.rivalFin ? `<p class="rival-fin">${S.rivalFin.monte
          ? `Cocoach passe au niveau <b>${NOM_RARETE[niveauCarte(COCOACH_RIVAL, S.rivalFin.grade)]}</b> ! Il sera plus fort au prochain combat. Tu gagnes ${R_.rival.boostersRaresParMontee} booster rare.`
          : S.rivalFin.etoile ? `Cocoach gagne une étoile sur ${echap(ACTIONS[S.rivalFin.etoile].nom)}.` : 'Cocoach est à son maximum.'}</p>` : ''}
        ${lignePointsFin()}
        ${!gagne && !S.tuto && !S.essaiSolo && !S.messageSolo.includes('darius-bulle') ? encouragementDarius(e.tourGlobal) : ''}
        ${S.ordiEnLigne ? '<div class="fin-relance"><button class="principal" data-rechercher>Relancer ?</button></div>' : ''}
      </section>
      ${S.tuto || S.essaiSolo ? '' : blocProgres()}
      <div class="fin-gains">
      ${booster}
      ${blocGainsMonde(gainsMonde)}
      ${S.tuto || S.essaiSolo ? '' : blocObjectif()}
      </div>
      <div class="fin-boutons">
        ${momentFin() ? boutonPartage('Partager ce moment') : ''}
        ${enArene && gagne && S.areneCtx?.type === 'progression'
          ? `${etapeArene(S.collection).adversaire ? `<button class="principal" data-suivant-arene>Adversaire suivant avec ${echap(h.def.nom)}</button>${boutonAuto('data-suivant-arene-auto', '', 'carriere', idHumain, etapeArene(S.collection).adversaire ?? '')}` : ''}`
          : S.areneCtx?.type === 'perso' ? (S.collection.personnage?.rejeu ? `<button class="principal" data-revanche>${gagne ? 'Combat suivant' : 'Retenter'} avec ton lutteur</button>` : '<a class="principal lien-bouton" href="#personnage">Voir ton lutteur</a>')
          : S.ordiEnLigne ? '' // « Relancer ? » est sous le résultat (03/12/2026)
          : S.gardien ? (gagne || gardienDe(S.gardien)?.gardien.laissePasser ? '' : '<button class="principal" data-revanche>Retenter le combat</button>')
          : S.rivalMonde || S.coureur || S.cocoachBunker !== null || S.duelTraces !== null ? (gagne ? '' : '<button class="principal" data-revanche>Retenter le combat</button>')
          : S.tour ? (S.tourSuite ? `<button class="principal" data-revanche>${gagne || S.tour === 'montee' ? 'Combat suivant' : 'Repartir du palier'}</button>` : '')
          : S.areneNY ? (gagne ? '' : '<button class="principal" data-revanche>Retenter le combat</button>')
          : S.tourDuel ? '' // un seul combat par semaine : pas de revanche
          : S.toto || S.avis ? '' // un seul duel par semaine (Toto), un seul combat par jour (avis de recherche) : pas de revanche
          : S.fantomeIle !== null ? '' // un seul combat par jour : pas de revanche
          : S.malik ? (restantsMalik(S.collection.malik, jourDe()) ? '<button class="principal" data-revanche>Affronter Malik à nouveau</button>' : '')
          : S.defiJour ? (S.paquetSolo ? '<a class="principal lien-bouton" href="#combat">Retour au Combat</a>' : '<button class="principal" data-revanche>Retenter le défi</button>')
          : S.defiCreateur ? (prochainDefi(S.collection, S.defiCreateur, moisUTC(Date.now())) === null ? '<a class="principal lien-bouton" href="#challenges">Retour aux challenges</a>' : `<button class="principal" data-revanche>${S.paquetSolo ? 'Défi suivant' : `Retenter avec ${echap(h.def.nom)}`}</button>`)
          : `<button class="principal" data-revanche>${S.interclubEnCours ? 'Combat interclub suivant' : enArene && !gagne ? `Retenter avec ${echap(h.def.nom)}` : echap(FIN.rejouer)}</button>${enArene && !S.tuto && !S.essaiSolo ? boutonAuto('data-revanche-auto', '', 'carriere', idHumain, idOrdi) : ''}`}
        ${enArene ? `<button class="secondaire" data-changer>${echap(FIN.continuerCarriere)}</button><button class="secondaire fin-menu" data-menu>${echap(FIN.menu)}</button>`
          : `<button class="secondaire fin-menu" data-menu>${echap(FIN.menu)}</button><button class="secondaire" data-changer>${echap(FIN.continuer)}</button>`}
        ${anciens ? `<button class="lien fin-journal-bouton" data-journal>${echap(FIN.journal)}</button>` : ''}
      </div>
    </main>`;
  activerReflets(app);
  brancherPartage(app, momentFin);
  const ctx = S.areneCtx;
  const defi = S.defiCreateur;
  const defiJ = S.defiJour;
  const contreMalik = S.malik;
  const contreTour = S.tour;
  const contreGardien = S.gardien;
  const contreRival = S.rivalMonde;
  const contreCoureur = S.coureur;
  const contreCocoach = S.cocoachBunker;
  const contreDuel = S.duelTraces;
  const revanche = (auto: boolean) => {
    if (S.essaiSolo) return lancerEssai(S.essaiSolo);
    if (contreMalik) return lancerMalik();
    if (contreTour) return lancerTour(contreTour);
    if (contreGardien) return lancerGardien(contreGardien);
    if (contreRival) return lancerRivalMonde();
    if (contreCoureur) return lancerCoureur();
    if (contreCocoach !== null) return lancerCocoachBunker(contreCocoach);
    if (contreDuel !== null) return relancerDuelTraces();
    if (defiJ) return lancerDefiJour();
    if (defi) return lancerDefi(idHumain, defi);
    if (S.interclubEnCours) return lancerInterclub(idHumain, auto);
    if (!enArene) return lancer(idHumain, idOrdi, nouvelleGraine(), e.rapide, S.partie?.niveau ?? S.collection.niveau, auto);
    if (ctx?.type === 'boss') S.bossChoisi = ctx.nation;
    if (ctx?.type === 'perso') return lancerRejeuPerso();
    lancerArene(idHumain, auto);
  };
  app.querySelector('[data-revanche]')?.addEventListener('click', () => revanche(false));
  app.querySelector('[data-rechercher]')?.addEventListener('click', () => { S.partie = null; ecranRecherche(); });
  app.querySelector('[data-revanche-auto]')?.addEventListener('click', () => revanche(true));
  app.querySelector('[data-suivant-arene]')?.addEventListener('click', () => { S.bossChoisi = null; lancerArene(idHumain); });
  app.querySelector('[data-suivant-arene-auto]')?.addEventListener('click', () => { S.bossChoisi = null; lancerArene(idHumain, true); });
  app.querySelector('[data-changer]')!.addEventListener('click', () => {
    if (ctx?.type === 'boss' && !gagne) S.bossChoisi = ctx.nation; else S.bossChoisi = null;
    S.defiChoisi = defi;
    ecranArene(e.rapide);
  });
  // Retour direct à l'accueil, sans repasser par le choix du lutteur.
  app.querySelector('[data-menu]')!.addEventListener('click', () => {
    S.bossChoisi = null;
    S.partie = null;
    if (location.hash && location.hash !== '#') location.hash = '';
    else route();
  });
  app.querySelector('[data-ouvrir-paquet]')?.addEventListener('click', () => S.paquetSolo && revelerPaquet(S.paquetSolo, ecranFin));
  // Une page (19/12/2026) : le combat tour par tour s'ouvre dans une fenêtre qui défile, au lieu d'allonger l'écran.
  app.querySelector('[data-journal]')?.addEventListener('click', () => ouvrirFenetre(`<h2>${echap(FIN.journal)}</h2><section class="journal fin-journal">${anciens}</section><button class="secondaire" data-fermer>Fermer</button>`, true));
  window.scrollTo(0, 0);
}
