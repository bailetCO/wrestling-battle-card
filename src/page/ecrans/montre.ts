// La montre connectée, à l'écran (Corentin, 10/12/2026). Règles : src/moteur/montre.ts ; textes :
// src/moteur/montre-textes.ts ; chiffres : REGLES.montre ; styles : src/page/montre.css.
// - Le rond « Montre » sous la mini-carte (à la place du médaillon de Darius) : toujours visible une fois la montre
//   reçue ; il montre le visage de celui qui a écrit en dernier et une pastille de non-lus ; il vibre un peu quand un
//   message arrive.
// - L'écran de la montre, en fenêtre sur le monde : le but du moment et « Y aller », les conversations par
//   personnage, l'historique.
// - Une scène se lit en bulles, « Suite » / « Passer », avec l'affichage des scènes du jeu (.scene-dialogue).
// L'écran du monde (monde.ts) prête ce qu'il faut par `brancherMontre`.
import {
  MOTS_MISSIONS, MOTS_MONTRE, REGLES, apercuMessage, conversationsMontre, correspondant, dernierNonLu, lireMessage, messagesDus, montreRecue, nonLusMontre, recevoirMessage,
  rattraperAccueil, remettreMontre, sceneMessage, signalerMontre, type BulleMontre, type Correspondant, type EtatMontre, type FaitsMontre, type MessageMontre, type ObjectifMontre,
} from '../../moteur';
import { sauver } from '../collection';
import { fondDe } from '../fonds';
import { portraitPersonnage } from '../portrait';
import { jouer, reglages, vibrationsPossibles } from '../son';
import { S, echap } from './commun';
import { brancherGestesMissions, dessinMissions, vueMissions } from './missions-monde';

const M = REGLES.montre, T = MOTS_MONTRE;
const IMG = import.meta.env?.BASE_URL ?? './';

/** Ce que l'écran du monde prête à la montre. */
export interface HoteMontre {
  /** Pose une fenêtre plein écran sur le monde (elle remplace celle qui est ouverte) et rend sa boîte. */
  poser: (cle: string, classe: string, label: string) => HTMLElement | null;
  fermer: () => void;
  /** Le monde est à l'écran et rien ne le couvre (ni fenêtre, ni récompense, ni combat) : un message peut arriver. */
  libre: () => boolean;
  /** Le retour d'un combat se montre encore (carte gagnée, expérience) : l'appel de Darius passe après. */
  retour: () => boolean;
  /** La photo du jeu que la montre regarde. */
  faits: () => FaitsMontre;
  /** Le but du moment. */
  objectif: () => ObjectifMontre;
  /** Le joueur avait-il déjà avancé dans le monde avant de recevoir la montre ? */
  ancien: () => boolean;
  /** « Y aller » : pose la flèche vers la cible. « parti » : la flèche est posée ; « ici » : il y est déjà ; « rien » : pas de chemin. */
  aller: (cible: string) => 'parti' | 'ici' | 'rien';
  /** Le portrait d'un personnage du monde (null : il n'en a pas). */
  visage: (perso: string) => string | null;
  /** Un petit mot en bas de l'écran du monde. */
  note: (texte: string) => void;
  /** La sauvegarde a changé : le monde se met à jour. */
  rafraichir: () => void;
}
let hote: HoteMontre | null = null;
export function brancherMontre(h: HoteMontre): void { hote = h; }

const etat = (): EtatMontre | undefined => S.collection.montre;
const garder = (e: EtatMontre) => { S.collection.montre = e; sauver(S.collection); };

// ---------- Les visages ----------

// Le personnage du monde qui prête son visage à chaque correspondant (null : pas d'image, son initiale).
const PERSOS: Partial<Record<Correspondant, string>> = { cocoach: 'nations-cocoach', malik: 'club-malik', rival: 'rival-montagne', facteur: 'facteur', corentin: 'corentin-createur', toto: 'toto-dojo', maman: 'maman-coco', papa: 'papa-maison' };
/** L'adresse du visage d'un correspondant (pour un gardien : celui du gardien qui a écrit), ou null. */
function visageDe(de: Correspondant, m?: Pick<MessageMontre, 'cible'>): string | null {
  if (de === 'darius') return `${IMG}personnages/darius/visage.webp`;
  if (de === 'jarvis') return `${IMG}personnages/jarvis/visage-sourire.webp`;
  if (de === 'gardien') return m?.cible ? hote?.visage(m.cible) ?? null : null;
  return PERSOS[de] ? hote?.visage(PERSOS[de]!) ?? null : null;
}
const initiale = (de: Correspondant) => `<span class="mt-initiale" aria-hidden="true">${echap(correspondant(de).nom.replace(/^Les /, '').charAt(0).toUpperCase())}</span>`;
/** Le petit visage rond d'un correspondant (liste, historique). Une image absente laisse l'initiale. */
function medaillon(de: Correspondant, m?: Pick<MessageMontre, 'cible'>): string {
  const v = visageDe(de, m);
  return `<span class="mt-visage mt-de-${echap(de)}">${initiale(de)}${v ? `<img src="${echap(v)}" alt="">` : ''}</span>`;
}
// Une image qui ne se charge pas s'efface : l'initiale posée dessous reste (aucune erreur à l'écran).
const soigner = (racine: ParentNode) => racine.querySelectorAll<HTMLImageElement>('.mt-visage img, .replique.r-autre img, .mm-cadran img').forEach((i) => i.addEventListener('error', () => i.remove()));
/** Le portrait d'une bulle de scène : les planches d'expressions de Darius et de Cocoach, sinon le visage. */
function portraitBulle(b: BulleMontre, m: Pick<MessageMontre, 'cible'>): string {
  if (b.qui === 'darius' || b.qui === 'cocoach') return portraitPersonnage(b.qui, b.humeur ?? 'neutre');
  const v = visageDe(b.qui, m);
  return `${initiale(b.qui)}${v ? `<img class="portrait-img" src="${echap(v)}" alt="${echap(correspondant(b.qui).nom)}">` : ''}`;
}
// L'icône de la montre : un dessin simple, provisoire (une illustration est à faire générer).
const ICONE = `<svg class="mm-icone" viewBox="0 0 48 48" aria-hidden="true"><rect x="17" y="1" width="14" height="46" rx="5" fill="#0a1c3a" stroke="#e8b64c" stroke-width="1.5"/><rect x="9" y="10" width="30" height="28" rx="9" fill="#12305a" stroke="#ffe08a" stroke-width="2.5"/><rect x="13.5" y="14.5" width="21" height="19" rx="5.5" fill="#061127"/><path d="M24 18.5v6l4 2.6" fill="none" stroke="#7fdcff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="39" y="20" width="3" height="8" rx="1.5" fill="#e8b64c"/></svg>`;

// ---------- Le rond sous la mini-carte ----------

let rond: HTMLButtonElement | null = null, bandeau: HTMLElement | null = null, minuteurBandeau = 0, minuteurSecousse = 0;

/** Pose le rond de la montre et son petit bandeau dans la couche du monde. Rend le rond (caché tant que la montre n'est pas reçue). */
export function poserRondMontre(parent: HTMLElement): HTMLButtonElement {
  rond = document.createElement('button');
  rond.type = 'button';
  rond.className = 'monde-montre';
  rond.hidden = true;
  rond.innerHTML = `<span class="mm-cadran">${ICONE}</span><i class="mm-pastille" hidden></i>`;
  rond.addEventListener('click', () => ouvrirMontre());
  bandeau = document.createElement('p');
  bandeau.className = 'monde-montre-note';
  bandeau.setAttribute('role', 'status');
  bandeau.hidden = true;
  parent.append(rond, bandeau);
  majRondMontre();
  return rond;
}

/** Met le rond en accord avec la sauvegarde : visible une fois la montre reçue, visage de celui qui a écrit, pastille. */
export function majRondMontre(): void {
  if (!rond || !rond.isConnected) return;
  const e = etat(), n = nonLusMontre(e), dernier = dernierNonLu(e);
  rond.hidden = !montreRecue(e);
  const cadran = rond.querySelector<HTMLElement>('.mm-cadran')!, cle = dernier ? `${dernier.de}|${dernier.cible ?? ''}` : '';
  if (cadran.dataset.qui !== cle) {
    cadran.dataset.qui = cle;
    const v = dernier ? visageDe(dernier.de, dernier) : null;
    cadran.innerHTML = dernier ? `${initiale(dernier.de)}${v ? `<img src="${echap(v)}" alt="">` : ''}` : ICONE;
    cadran.classList.toggle('mm-parle', !!dernier);
    soigner(cadran);
  }
  const pastille = rond.querySelector<HTMLElement>('.mm-pastille')!;
  pastille.hidden = !n;
  pastille.textContent = String(n);
  rond.setAttribute('aria-label', n ? `${T.titre} : ${n} message${n > 1 ? 's' : ''} non lu${n > 1 ? 's' : ''}${dernier ? `, de ${correspondant(dernier.de).nom}` : ''}` : T.titre);
}

// Un message vient d'arriver : le rond se secoue un instant, le téléphone vibre s'il sait le faire (et si le joueur
// a gardé les vibrations), un petit bandeau dit qui écrit.
function prevenir(m: MessageMontre): void {
  majRondMontre();
  jouer('pop');
  if (reglages().vibrations && vibrationsPossibles()) { try { navigator.vibrate([...M.vibration]); } catch { /* refusé par le navigateur */ } }
  if (rond) {
    rond.classList.remove('mm-secoue');
    void rond.offsetWidth; // l'animation repart même si un autre message vient d'arriver
    rond.classList.add('mm-secoue');
    clearTimeout(minuteurSecousse);
    minuteurSecousse = window.setTimeout(() => rond?.classList.remove('mm-secoue'), M.secousseMs);
  }
  if (bandeau) {
    bandeau.innerHTML = `<b>${echap(correspondant(m.de).nom)}</b> ${echap(apercuMessage(m))}`;
    bandeau.hidden = false;
    clearTimeout(minuteurBandeau);
    minuteurBandeau = window.setTimeout(() => { if (bandeau) bandeau.hidden = true; }, M.bandeauMs);
  }
}

// ---------- La veille : la remise, puis les messages, un à la fois ----------

let derniereArrivee = 0, entree = 0;
/** Le joueur vient d'entrer dans le monde : le premier message attend un court instant. */
export function entrerMontre(): void { entree = Date.now(); derniereArrivee = 0; }

/**
 * Appelée régulièrement par l'écran du monde. Monde libre : la montre est remise si elle ne l'est pas, avec la scène
 * d'arrivée, pour tout le monde (Corentin, 10/12/2026 ; un joueur qui avait déjà avancé la voit aussi, une fois, et
 * celui qui avait eu l'ancien accueil court la voit à son retour), puis les messages dus arrivent un par un, espacés.
 */
export function veillerMontre(): void {
  if (!hote || !hote.libre()) return;
  const e = etat(), maintenant = Date.now();
  if (!montreRecue(e)) {
    garder(remettreMontre(e, hote.faits(), hote.ancien(), S.collection.scenesVues));
    derniereArrivee = maintenant;
    const m = S.collection.montre!.messages[0];
    hote.rafraichir();
    majRondMontre();
    jouerScene(m, null, true);
    return;
  }
  const rattrape = rattraperAccueil(e, hote.faits().jour);
  if (rattrape) {
    garder(rattrape);
    derniereArrivee = maintenant;
    const m = rattrape.messages.find((x) => x.cle === 'accueil');
    hote.rafraichir();
    majRondMontre();
    if (m) jouerScene(m, null, true);
    return;
  }
  if (maintenant - entree < M.premierDelaiMs || maintenant - derniereArrivee < M.ecartMs) return;
  const [a] = messagesDus(e, hote.faits());
  if (!a) return;
  garder(recevoirMessage(e!, a));
  derniereArrivee = maintenant;
  const recu = S.collection.montre!.messages.find((m) => m.cle === a.message.cle);
  if (!recu || recu.lu) return;
  prevenir(recu);
}

/**
 * Une mission de Saint-Barth est finie (src/moteur/traces.ts) : Darius appelle (la fenêtre s'ouvre seule, QCM de
 * Corentin du 12/12/2026), et le message reste dans la montre. Sans montre (avant l'accueil), rien.
 */
export function annoncerMission(fini: string, pieces: number, n: number, suite: { titre: string; objectif: string; cible: string | null } | null, jour: string, attenteMs = 0): void {
  const e = etat();
  if (!montreRecue(e) || !suite) return;
  const cle = `mission@${n}`;
  garder(recevoirMessage(e!, { message: { cle, texte: 'mission', version: 0, de: 'darius', jour, ...(suite.cible ? { cible: suite.cible } : {}), mots: { fini, prime: pieces ? ` +${pieces} pièces.` : '', titre: suite.titre, objectif: suite.objectif } }, parti: [cle, jour] }));
  derniereArrivee = Date.now();
  const recu = S.collection.montre!.messages.find((m) => m.cle === cle);
  if (!recu || recu.lu) return;
  majRondMontre();
  // Juste après l'entrée dans le monde, l'écran se met en place : l'appel attend comme les messages (premierDelaiMs).
  // `attenteMs` : la fête de la mission accomplie passe d'abord (audit 9A).
  window.setTimeout(() => appelDarius(recu), Math.max(REGLES.missions.appelDelaiMs + attenteMs, entree + M.premierDelaiMs - Date.now()));
}

// ---------- L'appel de Darius (guidage « comme Pokémon », Corentin, 12/12/2026) ----------

/**
 * La fenêtre « Appel de Darius » : son portrait, deux phrases (bravo, et la mission suivante) et « Y aller ». « Écouter
 * Darius » joue toute la scène ; « Plus tard » la laisse non lue dans la montre. Rien si le monde n'est plus libre.
 */
export function appelDarius(m: MessageMontre): void {
  // La fête d'une mission accomplie passe d'abord (audit 9A), puis la carte gagnée et l'expérience : l'appel attend leur fin.
  if (document.querySelector('.oe-fete') || hote?.retour()) { window.setTimeout(() => appelDarius(m), 400); return; }
  if (!hote || !hote.libre() || S.collection.montre?.messages.find((x) => x.cle === m.cle)?.lu) return;
  const boite = hote.poser(`appel-${m.cle}`, 'mt-montre mt-appel', MOTS_MISSIONS.appel);
  if (!boite) return;
  const p = vueMissions()?.principale, titre = p?.titre ?? hote.objectif().court, cible = m.cible ?? p?.cible ?? null;
  const premier = m.cle === 'histoire@h0';
  boite.innerHTML = `<div class="mp-haut"><h2><span class="ap-combine" aria-hidden="true">✆</span> ${MOTS_MISSIONS.appel}</h2>
      <button type="button" class="monde-croix" data-ap-plus-tard aria-label="Fermer">✕</button></div>
    <div class="ap-corps">
      <div class="ap-portrait">${portraitPersonnage('darius', premier ? 'neutre' : 'content')}</div>
      <div class="ap-texte">${premier ? '' : `<p class="ap-bravo">${MOTS_MISSIONS.appelBravo}</p>`}
        <p>${echap((premier ? MOTS_MISSIONS.appelPremier : MOTS_MISSIONS.appelSuite).replace('{titre}', titre))}</p></div>
    </div>
    <div class="ap-boutons">
      ${cible ? `<button type="button" class="principal" data-ap-aller>${T.yAller}</button>` : ''}
      <button type="button" class="secondaire" data-ap-ecouter>${MOTS_MISSIONS.ecouter}</button>
      <button type="button" class="lien" data-ap-plus-tard>${MOTS_MISSIONS.plusTard}</button>
    </div>`;
  soigner(boite);
  sur(boite, '[data-ap-aller]', () => { noterLu(m); if (cible) yAller(cible); });
  sur(boite, '[data-ap-ecouter]', () => { hote?.fermer(); jouerScene(m, null); });
  sur(boite, '[data-ap-plus-tard]', () => hote?.fermer());
  boite.querySelector<HTMLButtonElement>('[data-ap-aller], [data-ap-ecouter]')?.focus();
}

/** JARVIS écrit la première fois qu'un endroit fermé est rencontré. */
export function signalerFermeMontre(jour: string): void {
  const e = signalerMontre(etat(), 'ferme', jour);
  if (!e) return;
  garder(e);
  majRondMontre();
}

// ---------- Lire une scène, en bulles ----------

const estAmi = () => S.collection.scenesVues.includes('hcocoach');
// Le message est lu : noté dans la montre ; une scène de l'histoire est aussi notée vue (l'ancienne version ne la rejoue pas).
function noterLu(m: MessageMontre): void {
  const e = etat();
  if (!e) return;
  const cle = m.texte.startsWith('scene:') ? m.texte.slice(6).replace(/_ami$/, '') : null; // la version « ami » compte pour la même scène
  const dejaVue = !cle || S.collection.scenesVues.includes(cle);
  const lu = lireMessage(e, m.cle);
  if (lu === e && dejaVue) return;
  if (cle && !dejaVue) S.collection.scenesVues.push(cle);
  garder(lu);
  majRondMontre();
}

/**
 * Joue la scène d'un message : les bulles arrivent une à une (« Suite »), « Passer » ferme tout. À la fermeture le
 * message est lu. `retour` : la conversation où revenir (null : le monde). `accueil` : la scène de la remise.
 */
export function jouerScene(m: MessageMontre, retour: Correspondant | null, accueil = false): void {
  const bulles = sceneMessage(m);
  if (!bulles.length) { noterLu(m); if (retour) ouvrirMontre(retour); return; }
  if (document.querySelector('.scene-traces')) return; // un dialogue de mission est en cours : le message attend dans la montre
  document.querySelector('.scene-dialogue')?.remove();
  const voile = document.createElement('div');
  voile.className = 'scene-dialogue scene-montre';
  voile.setAttribute('role', 'dialog');
  voile.setAttribute('aria-modal', 'true');
  voile.setAttribute('aria-label', `${T.titre} : message de ${correspondant(m.de).nom}`);
  document.body.append(voile);
  const ami = estAmi();
  let n = 1;
  const fermer = (aller = false) => {
    noterLu(m);
    voile.remove();
    if (aller && m.cible) { yAller(m.cible); return; }
    if (retour) ouvrirMontre(retour); else hote?.rafraichir();
  };
  const rendre = () => {
    const fin = n >= bulles.length, proposer = fin && !!m.cible && !accueil;
    voile.innerHTML = `<div class="scene-cadre">
      <div class="scene-bulles">${bulles.slice(0, n).map((b, i) => `
        <div class="replique ${b.qui === 'darius' ? 'r-darius' : b.qui === 'cocoach' ? 'r-cocoach' : 'r-autre'} ${b.qui === 'cocoach' && (ami || b.ami) ? 'ami' : ''} ${i === n - 1 ? 'nouvelle' : ''}">
          <div class="replique-portrait">${portraitBulle(b, m)}</div>
          <div class="replique-bulle"><b>${echap(correspondant(b.qui).nom)}</b><p>${echap(b.texte)}</p></div>
        </div>`).join('')}</div>
      <div class="scene-boutons">
        <button type="button" class="lien" data-passer>${fin ? (proposer ? T.fin : '') : T.passer}</button>
        <button type="button" class="principal" data-suite>${fin ? (proposer ? T.yAller : accueil ? T.finAccueil : T.fin) : T.suite}</button>
      </div></div>`;
    soigner(voile);
    voile.querySelector('.scene-bulles')!.scrollTop = 1e6;
    const passer = voile.querySelector<HTMLButtonElement>('[data-passer]')!;
    passer.hidden = fin && !proposer;
    voile.querySelector<HTMLButtonElement>('[data-suite]')!.focus();
    voile.querySelector('[data-suite]')!.addEventListener('click', () => { if (!fin) { n++; jouer('pop'); rendre(); } else fermer(proposer); });
    passer.addEventListener('click', () => fermer());
  };
  rendre();
}

// ---------- « Y aller » ----------

function yAller(cible: string): void {
  const r = hote?.aller(cible) ?? 'rien';
  hote?.fermer();
  hote?.note(r === 'parti' ? T.yAllerFait : r === 'ici' ? T.dejaSurPlace : T.sansCible);
  if (r === 'parti') jouer('pop');
}

// ---------- L'écran de la montre ----------

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const dateCourte = (jour: string): string => { const [, m, j] = jour.split('-').map(Number); return m && j ? `${j} ${MOIS[m - 1]}` : ''; };
const sur = (boite: HTMLElement, sel: string, f: (b: HTMLElement) => void) => boite.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => f(b)));

/**
 * Ouvre la montre : l'onglet « Missions » (la mission principale, les quêtes secondaires suivies, les autres) ou
 * l'onglet « Conversations » ; ou la conversation d'un correspondant.
 */
export function ouvrirMontre(de: Correspondant | null = null, aideOuverte = false, onglet: 'missions' | 'conversations' = 'missions'): void {
  if (!hote || !montreRecue(etat())) return;
  const liste = conversationsMontre(etat()), conv = de ? liste.find((c) => c.de === de) ?? null : null;
  const boite = hote.poser(`montre-${conv?.de ?? onglet}-${aideOuverte}-${nonLusMontre(etat())}-${etat()!.messages.length}`, 'mt-montre', T.titre);
  if (!boite) return;
  const f = fondDe('@montre');
  if (f) boite.style.setProperty('--mt-fond', `url(${IMG}ui/fonds/${f}.webp)`);
  if (bandeau) bandeau.hidden = true;
  const haut = (titre: string, retour: boolean) => `<div class="mp-haut">${retour ? `<button type="button" class="monde-croix mt-retour" data-mt-retour aria-label="${T.retour}">‹</button>` : ''}<h2>${echap(titre)}</h2>
      ${retour ? '' : '<button type="button" class="mp-aide-bouton" data-mt-aide aria-label="Explications">?</button>'}
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>`;
  if (conv) {
    // Une conversation : l'historique, du plus ancien au plus récent ; un message non lu se lit en scène.
    boite.innerHTML = `${haut(conv.nom, true)}
      <p class="mt-sous">${echap(conv.role)}</p>
      <div class="mt-fil" role="log" aria-label="Messages de ${echap(conv.nom)}">${conv.messages.map((m) => {
        const bulles = sceneMessage(m);
        return `<section class="mt-message${m.lu ? '' : ' mt-neuf'}">
          <p class="mt-date">${echap(dateCourte(m.jour))}${m.lu ? '' : ` · <b>${T.nouveau}</b>`}</p>
          ${m.lu ? bulles.map((b) => `<div class="mt-bulle${b.qui === 'cocoach' && conv.de !== 'cocoach' ? ' mt-droite' : ''}">${medaillon(b.qui, m)}<p><b>${echap(correspondant(b.qui).nom)}</b>${echap(b.texte)}</p></div>`).join('')
            : `<div class="mt-bulle">${medaillon(m.de, m)}<p><b>${echap(correspondant(m.de).nom)}</b>${echap(apercuMessage(m))}</p></div>`}
          <div class="mt-actions">${m.lu ? `<button type="button" class="secondaire" data-mt-lire="${echap(m.cle)}">${T.relire}</button>` : `<button type="button" class="principal" data-mt-lire="${echap(m.cle)}">Lire le message</button>`}
            ${m.cible ? `<button type="button" class="secondaire" data-mt-aller="${echap(m.cible)}">${T.yAller}</button>` : ''}</div>
        </section>`;
      }).join('')}</div>`;
    sur(boite, '[data-mt-retour]', () => ouvrirMontre(null, false, 'conversations'));
    sur(boite, '[data-mt-lire]', (b) => { const m = conv.messages.find((x) => x.cle === b.dataset.mtLire); if (m) { jouer('pop'); jouerScene(m, conv.de); } });
    sur(boite, '[data-mt-aller]', (b) => yAller(b.dataset.mtAller!));
    const fil = boite.querySelector<HTMLElement>('.mt-fil')!;
    (fil.querySelector('.mt-neuf') ?? fil.lastElementChild)?.scrollIntoView({ block: 'nearest' });
  } else {
    // Deux onglets : les missions (par défaut) et les conversations (une pastille compte les non-lus).
    const v = vueMissions(), o = hote.objectif(), n = nonLusMontre(etat());
    const missions = v ? dessinMissions(v) : `<section class="mt-but" aria-label="${T.objectif}">
        <p class="mt-etiquette">${T.objectif}</p><h3>${echap(o.court)}</h3><p class="mt-texte">${echap(o.texte)}</p>
        ${o.cible ? `<button type="button" class="principal" data-mt-aller="${echap(o.cible)}">${T.yAller}</button>` : ''}</section>`;
    const conversations = `<div class="mt-liste">${liste.length ? liste.map((c) => `<button type="button" class="mt-conv${c.nonLus ? ' mt-neuf' : ''}" data-mt-conv="${echap(c.de)}" aria-label="${echap(c.nom)}${c.nonLus ? ` : ${c.nonLus} non lu${c.nonLus > 1 ? 's' : ''}` : ''}">
          ${medaillon(c.de, c.dernier)}
          <span class="mt-conv-texte"><b>${echap(c.nom)}</b><span>${echap(apercuMessage(c.dernier))}</span></span>
          <span class="mt-conv-fin"><small>${echap(dateCourte(c.dernier.jour))}</small>${c.nonLus ? `<i class="mm-pastille">${c.nonLus}</i>` : ''}</span>
        </button>`).join('') : `<p class="note">${T.vide}</p>`}</div>`;
    boite.innerHTML = `${haut(T.titre, false)}
      <div class="mt-onglets" role="tablist">
        <button type="button" role="tab" data-mt-onglet="missions" aria-selected="${onglet === 'missions'}">${MOTS_MISSIONS.onglet}</button>
        <button type="button" role="tab" data-mt-onglet="conversations" aria-selected="${onglet === 'conversations'}">${T.conversations}${n ? ` <i class="mm-pastille">${n}</i>` : ''}</button>
      </div>
      <div class="mt-panneau" role="tabpanel">${onglet === 'missions' ? missions : conversations}</div>
      ${aideOuverte ? `<div class="mp-aide" role="note"><button type="button" class="monde-croix" data-mt-aide aria-label="Fermer les explications">✕</button><h3>${T.titre}</h3><p class="note">${echap(T.aide)}</p><p class="note">${echap(MOTS_MISSIONS.aide)}</p></div>` : ''}`;
    sur(boite, '[data-mt-aide]', () => ouvrirMontre(null, !aideOuverte, onglet));
    sur(boite, '[data-mt-onglet]', (b) => { jouer('pop'); ouvrirMontre(null, false, b.dataset.mtOnglet === 'conversations' ? 'conversations' : 'missions'); });
    sur(boite, '[data-mt-conv]', (b) => { jouer('pop'); ouvrirMontre(b.dataset.mtConv as Correspondant); });
    sur(boite, '[data-mt-aller]', (b) => yAller(b.dataset.mtAller!));
    brancherGestesMissions(boite, () => ouvrirMontre(null, false, 'missions'));
  }
  soigner(boite);
  sur(boite, '[data-mp-fermer]', () => hote?.fermer());
}
