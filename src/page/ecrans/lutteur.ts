// L'écran « Mon lutteur » (#lutteur), étape 1 du chantier validé par Corentin le 18/12/2026
// (maquette : https://claude.ai/artifact/WGTdrdyhMPrLHbx7nUnYMf). Couché, en Prime Time, 4 onglets : Apparence, Tenues,
// Prises, Célébrations, Profil. On y range ce qui existe déjà : le personnage (lutteur ou lutteuse), ses tenues, les skins des
// personnes réelles, la carte Personnage. Règles : src/moteur/casier.ts ; textes : REGLES.primeTime.lutteur.
import { REGLES, basculerFavori, casierVide, compteCasier, filtrerCasier, modeleApercu, modeleDuSkin, tirerAleatoire, imageJoueur, imageSkin, objetPorte, objetsCasier, porterSkin, porterTenue,
  skinPorte, skinsProposes, trouverSkin, type FiltreCasier, type ObjetCasier } from '../../moteur';
import { lireAvatar } from '../../moteur/monde';
import { niveauCompte, sauver } from '../collection';
import { jouer } from '../son';
import { contexteSkins, habillerPourLeLieu } from './skins';
import { NOMS_MODELES_JEU } from '../noms-modeles';
import { dessinerVignettesNation, vignetteNation } from '../image-nation';
import { coucherEcran, revenir } from './menu-principal';
import { S, app, echap, moiNom } from './commun';
import { acheterTenueSemaine, finDeSemaine, pisteLutteur, tenueDeLaSemaine } from '../../moteur/piste-lutteur';
import { tenuesVides } from '../../moteur/tenues';
import { jourDe } from '../club';
import { semaineDe, tempsRestant } from '../pass';
import { icone } from './icones';
import { changerCouleur, changerTag, joursAvantChangement } from '../../moteur/identite-club';
import { monBadge, monIdentite } from './tag-club';
import { brancherPersonnage, contenuPersonnage } from './personnage';
import { ouvrirFenetre } from './combat';
import { BOUTONS_PRISES, choisirPrise, prisePour, type BoutonPrise } from '../../moteur/prises-choisies';
import { prisesOuvertes } from '../anim-option';

const L = REGLES.primeTime.lutteur, PC = REGLES.combat3d.prisesChoisies;
const IMG = import.meta.env?.BASE_URL ?? './';
type Onglet = (typeof L.onglets)[number]['id'];
let onglet: Onglet = 'apparence';
let filtre: FiltreCasier = 'tout';
let possede = false; // étape 2 : « Possédé » (seulement ce qui est gagné) ou « Tout »
let depuisVestiaire = false; // ouvert par le casier du Vestiaire du monde : « Retour » y ramène

// ---------- Étape 3 : l'aperçu 3D en direct (Corentin, 18/12/2026) ----------
// Le moteur de l'hologramme du combat BD (src/monde/apercu-lutteur.ts, publié dans monde.js). La scène 3D vit dans un
// support qui passe d'un affichage de l'écran au suivant : elle ne se relance que si le modèle change (tenue, skin).
type Cadre = 'entier' | 'zoom';
type Pose = 'match' | 'entrainement';
interface Apercu { charge: () => boolean; regler: (r: { cadre: Cadre; pose: Pose }) => void; arreter: () => void }
interface ModuleApercu { lancerApercuLutteur: (c: HTMLElement, nom: string | null, r: { cadre: Cadre; pose: Pose }) => Apercu }
let cadre: Cadre = 'entier';
let pose: Pose = 'match';
let apercu: { nom: string; scene: Apercu } | null = null;
let hote: HTMLDivElement | null = null;
let ecoute = false;
function chargerApercu(): Promise<ModuleApercu> {
  if (import.meta.env?.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene');
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<ModuleApercu>;
}
function arreterApercu(): void { apercu?.scene.arreter(); apercu = null; }
/** Pour le robot d'essai : le modèle de l'aperçu et s'il est chargé. */
export const apercuLutteur = () => (apercu ? { nom: apercu.nom, charge: apercu.scene.charge() } : null);

function brancherApercu(page: HTMLElement, porte: ObjetCasier | undefined): void {
  const place = page.querySelector<HTMLElement>('.pt-ml-3d');
  if (!place) return;
  hote ??= document.createElement('div');
  hote.className = 'pt-ml-3d-hote';
  place.append(hote);
  const skin = porte?.skin ? trouverSkin(porte.skin) : undefined;
  const nom = modeleApercu(porte, avatar(), skin && modeleDuSkin(skin, avatar()));
  const scene = page.querySelector<HTMLElement>('.pt-ml-scene')!;
  if (apercu?.nom === nom) { apercu.scene.regler({ cadre, pose }); scene.classList.add('en-3d'); return; }
  arreterApercu();
  void chargerApercu().then((m) => {
    if (!hote?.isConnected || location.hash !== L.adresse) return;
    arreterApercu();
    apercu = { nom, scene: m.lancerApercuLutteur(hote, nom, { cadre, pose }) };
    hote.closest('.pt-ml-scene')?.classList.add('en-3d');
  }, () => { /* pas de 3D : l'image reste */ });
  // On quitte l'écran : la 3D s'arrête.
  if (!ecoute) {
    ecoute = true;
    window.addEventListener('hashchange', () => { if (location.hash !== L.adresse) arreterApercu(); });
  }
}

/** Le casier « Mes tenues » du Vestiaire (monde) ouvre Mon lutteur sur l'onglet Tenues (Corentin, 18/12/2026). */
export function ouvrirLutteurDepuisVestiaire(): void {
  onglet = 'tenues'; depuisVestiaire = true;
  // Quitté autrement que par « Retour » : la prochaine ouverture depuis le menu revient au menu.
  const sortie = () => { if (location.hash !== L.adresse) { depuisVestiaire = false; window.removeEventListener('hashchange', sortie); } };
  window.addEventListener('hashchange', sortie);
  location.hash = L.adresse;
}

const avatar = () => lireAvatar(S.collection.avatar) ?? 'lutteur';
const ctx = () => contexteSkins(NOMS_MODELES_JEU);

function objets(): ObjetCasier[] {
  const c = ctx();
  return objetsCasier(S.collection.tenues, skinsProposes(c), skinPorte(S.collection.skin, c)?.id ?? null, S.collection.casierFavoris, c.cartes);
}

/** L'image d'un objet : le buste du joueur dans la tenue, ou la personne du skin. */
function imageObjet(o: ObjetCasier): string {
  const s = o.skin ? trouverSkin(o.skin) : undefined;
  if (s?.nation) return `${IMG}${imageJoueur(avatar(), REGLES.skins.nations.tenue as 'sport')}`;
  return s ? `${IMG}${imageSkin(s)}` : `${IMG}${imageJoueur(avatar(), o.tenue ?? REGLES.tenues.defaut)}`;
}

/** Sa vignette au casier : l'image, ou le portrait aux couleurs de la nation. */
const vignette = (o: ObjetCasier): string => { const s = o.skin ? trouverSkin(o.skin) : undefined; return s?.nation ? vignetteNation(s, avatar()) : `<img src="${imageObjet(o)}" alt="">`; };

// Le lutteur de la scène : en pied quand l'image du lot « Mon lutteur » est livrée, sinon le buste du jeu.
function sceneLutteur(porte: ObjetCasier | undefined): string {
  const buste = porte ? imageObjet(porte) : `${IMG}${imageJoueur(avatar(), REGLES.tenues.defaut)}`;
  const pied = porte?.tenue ? `${IMG}${L.pied.replace('{avatar}', avatar()).replace('{tenue}', porte.tenue)}` : '';
  return `<img class="pt-ml-perso" src="${pied || buste}" data-repli="${buste}" alt="">`;
}

function vueApparence(): string {
  const a = avatar();
  return `<div class="pt-ml-ligne"><span class="pt-ml-lab">${echap(L.personnage)}</span><div class="pt-ml-choix">
    ${(['lutteur', 'lutteuse'] as const).map((x) => `<button type="button" class="pt-ml-avatar" aria-pressed="${x === a}" data-avatar="${x}">
      <img src="${IMG}${imageJoueur(x, REGLES.tenues.defaut)}" alt=""><span>${echap(L.avatars[x])}</span></button>`).join('')}
  </div></div>
  <p class="pt-ml-bientot">${echap(L.bientotApparence)}</p>`;
}

function vueTenues(liste: ObjetCasier[]): string {
  const f = (['tout', 'tenues', 'nations', 'personnes', 'favoris'] as const);
  const nb = (x: FiltreCasier) => filtrerCasier(liste, x, possede).length;
  const montres = filtrerCasier(liste, filtre, possede);
  const vide = casierVide(filtre);
  return `<div class="pt-ml-barre-filtres">
    <div class="pt-ml-filtres" role="group">${f.map((x) => `<button type="button" aria-pressed="${x === filtre}" data-filtre="${x}">${x === 'favoris' ? '★ ' : ''}${echap(L.filtres[x])} · ${nb(x)}</button>`).join('')}</div>
    <div class="pt-ml-possede" role="group">${([true, false] as const).map((x) => `<button type="button" aria-pressed="${x === possede}" data-possede="${x ? 1 : 0}">${echap(x ? L.possede.possede : L.possede.tout)}</button>`).join('')}</div>
  </div>
  ${montres.length ? `<div class="pt-ml-grille">${montres.map((o) => `
    <div class="pt-ml-objet ${o.etat}${o.favori ? ' favori' : ''}">
      <button type="button" class="pt-ml-objet-main" data-objet="${o.id}" ${o.etat === 'bloque' ? 'aria-disabled="true"' : ''}>
        <span class="pt-ml-etq">${o.etat === 'porte' ? '✓ ' : ''}${echap(o.etat === 'porte' ? L.porte : o.etat === 'gagne' ? L.gagne : L.bloque)}</span>
        ${vignette(o)}
        <b>${echap(o.nom)}</b><small>${echap(o.condition)}</small>
      </button>
      ${o.etat !== 'bloque' ? `<button type="button" class="pt-ml-etoile" data-favori="${o.id}" aria-pressed="${o.favori}" aria-label="${echap(o.favori ? L.retirerFavori : L.ajouterFavori)}">${o.favori ? '★' : '☆'}</button>` : ''}
    </div>`).join('')}</div>`
  : `<div class="pt-ml-vide"><p>${echap(vide.texte)}</p>${vide.boutique ? `<a class="pt-contour-bouton pt-titre" href="#boutique">${echap(L.boutique)} ▸</a>` : ''}</div>`}`;
}

// Étape 5 (Corentin, 19/12/2026) : choisir sa célébration (ou « à tour de rôle ») et l'essayer en 3D. Le Tapis Libre la jouera
// au bouton Provocation (branchement côté Tapis Libre : S.collection.celebration).
function vueCelebrations(): string {
  const choisie = S.collection.celebration ?? '';
  const carte = (id: string, nom: string, texte: string, image: boolean) => `
    <div class="pt-ml-objet gagne pt-ml-celeb${id === choisie ? ' porte' : ''}">
      <button type="button" class="pt-ml-choisir" data-celebration="${id}" aria-pressed="${id === choisie}">
        ${image ? `<img src="${IMG}ui/prime-time/celebration-${id}.webp" alt="" data-cache-si-absent>` : '<span class="pt-ml-tour" aria-hidden="true">↻</span>'}
        <b>${echap(nom)}</b><small>${echap(texte)}</small>
        <em class="pt-ml-etat">${echap(id === choisie ? L.porte : L.mettre)}</em>
      </button>
      ${image ? `<button type="button" class="pt-ml-essayer" data-essayer-celeb="${id}">▶ ${echap(L.essayer)}</button>` : ''}
    </div>`;
  return `<div class="pt-ml-grille">${carte('', L.celebrationTour.nom, L.celebrationTour.texte, false)}${L.celebrations.map((c) => carte(c.id, c.nom, c.texte, true)).join('')}</div>
  <p class="pt-ml-bientot">${echap(L.choixCelebrations)}</p>`;
}

// L'onglet « Prises » (Corentin, 25/12/2026) : pour chaque bouton du Tapis Libre, le mouvement d'origine ou un autre de la même catégorie
// (src/moteur/prises-choisies.ts). Il se voit en 3D, à deux, avant de le choisir ; seul le mouvement (et son nom) change.
const baseDe = (b: BoutonPrise) => `${b}-origine`;
function vuePrises(): string {
  const T = PC.textes;
  return `<div class="pt-ml-boutons">${BOUTONS_PRISES.map((b) => {
    const B = PC.boutons[b], choisie = prisePour(S.collection.prises, b) ?? '';
    const carte = (clip: string, nom: string, texte: string) => `
      <div class="pt-ml-objet gagne pt-ml-celeb${clip === choisie ? ' porte' : ''}">
        <button type="button" class="pt-ml-choisir" data-prise="${b}:${clip}" aria-pressed="${clip === choisie}">
          <img src="${IMG}${T.image.replace('{id}', clip || baseDe(b))}" alt="" data-cache-si-absent>
          <b>${echap(nom)}</b><small>${echap(texte)}</small>
          <em class="pt-ml-etat">${echap(clip === choisie ? T.choisie : T.choisir)}</em>
        </button>
        <button type="button" class="pt-ml-essayer" data-voir-prise="${b}:${clip}" aria-label="${echap(`${T.voir} : ${nom}`)}">▶ ${echap(T.voir)}</button>
      </div>`;
    return `<section class="pt-ml-prises" aria-label="${echap(B.nom)}"><h3 class="pt-titre">${echap(B.nom)} <small>${echap(B.points)}</small></h3>
      <div class="pt-ml-grille">${carte('', B.base.nom, B.base.texte)}${B.clips.map((c) => carte(c, PC.clips[c].nom, PC.clips[c].texte ?? '')).join('')}</div></section>`;
  }).join('')}</div><p class="pt-ml-bientot">${echap(T.aide)}</p><p class="pt-ml-bientot">${echap(T.bientot)}</p>`;
}
/** « Voir » : ton lutteur fait la prise en 3D sur un partenaire, en boucle. */
function voirPrise(b: BoutonPrise, clip: string): void {
  const B = PC.boutons[b];
  montrerClips(clip ? PC.clips[clip].nom : B.base.nom, clip ? [clip] : B.base.clips, false);
}

// Étape 6 (Corentin, 19/12/2026, QCM) : la piste de tout ce qui se gagne, et la boutique de la semaine (src/moteur/piste-lutteur.ts).
function vuePiste(liste: ObjetCasier[]): string {
  const p = pisteLutteur(liste), T = L.piste;
  return `<div class="pt-ml-piste-tete"><b class="pt-titre">${echap(T.titre)}</b><span>${echap(T.compte.replace('{g}', String(p.gagnes)).replace('{t}', String(p.total)))}</span>
    <i class="pt-ml-piste-jauge"><u style="width:${Math.round((p.gagnes / Math.max(1, p.total)) * 100)}%"></u></i></div>
  <ol class="pt-ml-piste">${p.elements.map((e) => `<li class="${e.gagne ? 'gagne' : 'a-gagner'}">
    <span class="pt-ml-piste-point" aria-hidden="true">${e.gagne ? '✓' : ''}</span>
    <small>${echap(T.types[e.type])}</small><b>${echap(e.nom)}</b>
    <em>${echap(e.gagne ? T.gagne : e.condition)}</em></li>`).join('')}</ol>
  <p class="pt-ml-bientot">${echap(T.bientot)}</p>`;
}

const dateLongue = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
function vueBoutique(liste: ObjetCasier[], message: string): string {
  const B = L.boutiqueSemaine, jour = jourDe(), offre = tenueDeLaSemaine(semaineDe(jour), S.collection.tenues ?? tenuesVides());
  if (!offre) return `${message}<div class="pt-ml-vide"><p>${echap(B.rien)}</p></div>`;
  const o = liste.find((x) => x.tenue === offre.tenue);
  const manque = (S.collection.dollars ?? 0) < offre.prix;
  return `${message}<div class="pt-ml-offre">
    <img src="${o ? imageObjet(o) : ''}" alt="">
    <div><small class="pt-ml-date">${echap(B.jusqua.replace('{date}', dateLongue(finDeSemaine(jour))))}</small>
      <b class="pt-titre">${echap(REGLES.tenues.noms[offre.tenue])}</b>
      <p>${echap(B.aussi.replace('{condition}', ((x: string) => x.charAt(0).toLowerCase() + x.slice(1))(REGLES.tenues.conditions[offre.tenue].replace(/\.$/, ''))))}.</p>
      <button type="button" class="pt-ml-acheter" data-acheter-tenue ${manque ? 'disabled' : ''}>${echap(B.acheter.replace('{prix}', offre.prix.toLocaleString('fr-FR')))}</button>
      ${manque ? `<small class="pt-ml-manque">${echap(B.manque.replace('{n}', String(offre.prix - (S.collection.dollars ?? 0))))}</small>` : ''}
    </div></div>`;
}
let messageBoutique = '';

/** « Essayer » : une fenêtre où ton lutteur joue la célébration en 3D, en boucle, jusqu'à « Fermer ». */
interface ModuleClip { lancerClip: (c: HTMLElement, o?: { attaquant?: string; calme?: boolean; cadre?: { hauteur: number; vise: number } }) => { jouer: (a: string, v: 'reussie') => Promise<void>; prets: () => Promise<void>; arreter: () => void } }
function essayerCelebration(id: string): void {
  const c = L.celebrations.find((x) => x.id === id);
  if (c) montrerClips(`${L.essaiTitre} · ${c.nom}`, [id], true);
}
/** Une fenêtre où ton lutteur joue ces clips en 3D, l'un après l'autre, en boucle, jusqu'à « Fermer ». */
function montrerClips(titre: string, clips: readonly string[], calme: boolean): void {
  const f = ouvrirFenetre(`<h2>${echap(titre)}</h2><div class="pt-ml-essai" data-essai-3d></div><button class="secondaire" data-fermer>${echap(L.fermer)}</button>`, true);
  const hote = f.querySelector<HTMLElement>('[data-essai-3d]')!;
  const porte = objetPorte(objets());
  const skin = porte?.skin ? trouverSkin(porte.skin) : undefined, nom = modeleApercu(porte, avatar(), skin && modeleDuSkin(skin, avatar()));
  void (chargerApercu() as unknown as Promise<ModuleClip>).then(async (m) => {
    if (!hote.isConnected) return;
    const clip = m.lancerClip(hote, { attaquant: nom, ...(calme ? { calme } : { cadre: PC.cadreApercu }) });
    const fin = () => { clearInterval(veille); clip.arreter(); };
    const veille = setInterval(() => { if (!hote.isConnected) fin(); }, 400); // la fenêtre fermée : la 3D s'arrête
    await clip.prets().catch(() => {});
    for (let i = 0; hote.isConnected; i++) { await clip.jouer(clips[i % clips.length], 'reussie'); await new Promise((r) => setTimeout(r, 700)); }
  }, () => { hote.textContent = '—'; });
}

// Étape 7 (Corentin, 19/12/2026, QCM) : le profil réunit l'identité de Mon Club (tag et couleurs) et la carte Personnage
// (ses quêtes, sa progression ; l'ancien écran #personnage renvoie ici).
let messageProfil = '';
function vueProfil(): string {
  const I = L.identite, id = monIdentite(), attente = joursAvantChangement(id, jourDe());
  const palette = (rang: 0 | 1) => `<div class="pt-ml-palette" role="group" aria-label="${echap(rang ? I.couleur2 : I.couleur1)}">${I.palette.map(([c, nom]) =>
    `<button type="button" style="--c:${c}" data-couleur-club="${rang}:${c}" aria-pressed="${id.couleurs[rang] === c}" aria-label="${echap(nom)}" title="${echap(nom)}"></button>`).join('')}</div>`;
  return `${messageProfil}<section class="pt-ml-identite">
      <h3 class="pt-titre">${echap(I.titre)}</h3>
      <p class="pt-ml-apercu-tag">${monBadge()}<b>${echap(moiNom())}</b> <small>· ${echap(L.niveau)} ${niveauCompte(S.collection)}</small></p>
      <form class="pt-ml-tag" data-tag-club>
        <label for="tag-club">${echap(I.tag)}</label>
        <input id="tag-club" maxlength="${I.tagMax}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${echap(I.placeholder)}" value="${echap(id.tag ?? '')}">
        <button type="submit">${echap(I.valider)}</button>
      </form>
      <p class="pt-ml-aide">${echap(attente ? I.erreurs.attendre.replace('{n}', String(attente)).replace('{s}', attente > 1 ? 's' : '') : I.aide)}</p>
      <div class="pt-ml-couleurs"><span>${echap(I.couleur1)}</span>${palette(0)}<span>${echap(I.couleur2)}</span>${palette(1)}</div>
    </section>
    ${S.collection.personnage ? `<section class="pt-ml-perso">${contenuPersonnage()}</section>`
      : `<p class="pt-ml-bientot">${echap(L.pasDeCarte)}</p><div class="pt-ml-actions"><a class="pt-vif-bouton pt-titre" href="#personnage">${echap(L.carte)} ▸</a></div>`}
    <div class="pt-ml-actions"><a class="pt-contour-bouton pt-titre" href="#profil">${echap(L.compte)}</a></div>`;
}

/** L'ancien écran de la carte Personnage (et ses boutons qui le redessinent) : Mon lutteur, onglet Profil. */
export function ouvrirLutteurProfil(): void {
  onglet = 'profil';
  if (location.hash === L.adresse) ecranLutteur(); else location.hash = L.adresse;
}

/** Mettre une tenue ou un skin gagné (un appui sur l'objet, ou « Aléatoire »). */
function mettre(o: ObjetCasier | undefined): void {
  if (!o || o.etat !== 'gagne') return;
  if (o.tenue) {
    S.collection.tenues = porterTenue(S.collection.tenues, o.tenue).etat;
    delete S.collection.skin; // mettre une tenue, c'est retrouver son propre personnage
  } else if (o.skin) {
    const r = porterSkin(S.collection.skin, o.skin, ctx());
    if (!r.mis) return;
    S.collection.skin = r.skin;
  }
  sauver(S.collection); jouer('pop');
  // Le personnage 3D du monde, s'il tourne derrière (casier du Vestiaire), change tout de suite : la tenue choisie
  // s'impose partout (Corentin, 17/12 et 22/12/2026), et un skin aussi.
  if (S.lieuMonde) habillerPourLeLieu(S.lieuMonde);
  ecranLutteur();
}

export function ecranLutteur(): void {
  S.partie = null;
  if (onglet === 'prises' && !prisesOuvertes()) onglet = 'apparence';
  const liste = objets(), porte = objetPorte(liste), n = compteCasier(liste);
  const vue = onglet === 'apparence' ? vueApparence() : onglet === 'tenues' ? vueTenues(liste) : onglet === 'prises' ? vuePrises() : onglet === 'celebrations' ? vueCelebrations()
    : onglet === 'piste' ? vuePiste(liste) : onglet === 'boutique' ? vueBoutique(liste, messageBoutique) : vueProfil();
  messageBoutique = '';
  // La fin du pass (étape 6) : rappelée en haut de Mon lutteur tant que le pass du mois court.
  const finPass = `<a class="pt-ml-pass" href="#pass">${icone('pass', 'pt-ml-pass-ico')}<span>${echap(L.finPass.replace('{nom}', REGLES.pass.nom).replace('{reste}', tempsRestant()))}</span><b>${echap(L.voirPass)} ›</b></a>`;
  app.innerHTML = `<main class="pt-menu pt-lutteur pt-ecran" aria-label="${echap(L.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-ml="retour">‹ ${echap(depuisVestiaire ? L.retourVestiaire : 'Retour')}</button>
      <h1 class="pt-titre pt-av-titre">${echap(L.titre)}</h1>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${S.collection.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-ml-corps">
      <section class="pt-ml-scene" style="--pt-img:url(${IMG}${L.fond})">
        <div class="pt-ml-haut"><span>${echap(L.niveau)} <b>${niveauCompte(S.collection)}</b></span><span>${n.gagnes} / ${n.total} ${echap(L.objets)}</span></div>
        ${sceneLutteur(porte)}
        <div class="pt-ml-3d" aria-hidden="true"></div>
        <div class="pt-ml-reglages">
          <div class="pt-ml-bascule" role="group">${(['entier', 'zoom'] as const).map((x) => `<button type="button" aria-pressed="${x === cadre}" data-cadre="${x}">${echap(L.apercu.cadres[x])}</button>`).join('')}</div>
          <div class="pt-ml-bascule" role="group">${(['match', 'entrainement'] as const).map((x) => `<button type="button" aria-pressed="${x === pose}" data-pose="${x}">${echap(L.apercu.poses[x])}</button>`).join('')}</div>
          <button type="button" class="pt-ml-aleatoire" data-aleatoire>${echap(L.apercu.aleatoire)}</button>
        </div>
        <p class="pt-titre pt-ml-nom">${monBadge()}${echap(moiNom())}</p>
        <p class="pt-ml-sous">${echap(porte?.nom ?? '')}</p>
      </section>
      <section class="pt-ml-droite">
        ${finPass}
        <nav class="pt-ml-onglets" role="tablist">${L.onglets.filter((o) => o.id !== 'prises' || prisesOuvertes()).map((o) => `<button type="button" role="tab" aria-selected="${o.id === onglet}" data-onglet="${o.id}">${echap(o.nom)}</button>`).join('')}</nav>
        <div class="pt-ml-panneau" role="tabpanel">${vue}</div>
      </section>
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-lutteur')!;
  dessinerVignettesNation(page);
  // Une image pas encore livrée : le repli (le buste), ou rien.
  page.querySelectorAll<HTMLImageElement>('img[data-repli]').forEach((img) => img.addEventListener('error', () => { if (img.src !== img.dataset.repli) img.src = img.dataset.repli!; }, { once: true }));
  page.querySelectorAll<HTMLImageElement>('img[data-cache-si-absent]').forEach((img) => img.addEventListener('error', () => img.remove(), { once: true }));
  page.querySelector('[data-ml="retour"]')!.addEventListener('click', () => {
    jouer('clic');
    if (depuisVestiaire) { depuisVestiaire = false; location.hash = '#monde'; } else revenir();
  });
  page.querySelectorAll<HTMLElement>('[data-possede]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); possede = b.dataset.possede === '1'; ecranLutteur(); }));
  page.querySelectorAll<HTMLElement>('[data-favori]').forEach((b) => b.addEventListener('click', () => {
    const o = liste.find((x) => x.id === b.dataset.favori);
    if (!o) return;
    S.collection.casierFavoris = basculerFavori(S.collection.casierFavoris, o);
    sauver(S.collection); jouer('pop'); ecranLutteur();
  }));
  page.querySelectorAll<HTMLElement>('[data-onglet]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); onglet = b.dataset.onglet as Onglet; ecranLutteur(); }));
  page.querySelectorAll<HTMLElement>('[data-filtre]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); filtre = b.dataset.filtre as FiltreCasier; ecranLutteur(); }));
  page.querySelectorAll<HTMLElement>('[data-avatar]').forEach((b) => b.addEventListener('click', () => {
    const a = lireAvatar(b.dataset.avatar);
    if (!a || a === S.collection.avatar) return;
    S.collection.avatar = a;
    // Un skin réservé à l'autre personnage n'est plus permis : on retrouve son personnage.
    const c = ctx();
    if (S.collection.skin && !skinPorte(S.collection.skin, c)) delete S.collection.skin;
    sauver(S.collection); jouer('pop'); ecranLutteur();
  }));
  page.querySelectorAll<HTMLElement>('[data-objet]').forEach((b) => b.addEventListener('click', () => mettre(liste.find((x) => x.id === b.dataset.objet))));
  page.querySelectorAll<HTMLElement>('[data-cadre]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); cadre = b.dataset.cadre as Cadre; ecranLutteur(); }));
  page.querySelectorAll<HTMLElement>('[data-pose]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); pose = b.dataset.pose as Pose; ecranLutteur(); }));
  page.querySelector('[data-aleatoire]')?.addEventListener('click', () => mettre(tirerAleatoire(liste, Math.random) ?? undefined));
  page.querySelectorAll<HTMLElement>('[data-celebration]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic'); const id = b.dataset.celebration!;
    if (id) S.collection.celebration = id; else delete S.collection.celebration;
    sauver(S.collection); ecranLutteur();
  }));
  const deuxMots = (x: string) => x.split(':') as [BoutonPrise, string];
  page.querySelectorAll<HTMLElement>('[data-prise]').forEach((b) => b.addEventListener('click', () => {
    jouer('pop'); const [bouton, clip] = deuxMots(b.dataset.prise!), n = choisirPrise(S.collection.prises, bouton, clip || null);
    if (n) S.collection.prises = n; else delete S.collection.prises;
    sauver(S.collection); const haut = page.querySelector('.pt-ml-panneau')?.scrollTop ?? 0, cote = page.querySelector('.pt-ml-boutons')?.scrollLeft ?? 0; ecranLutteur();
    const panneau = app.querySelector('.pt-ml-panneau'); if (panneau) panneau.scrollTop = haut; const prises = app.querySelector('.pt-ml-boutons'); if (prises) prises.scrollLeft = cote; // la liste reste où elle était
  }));
  page.querySelectorAll<HTMLElement>('[data-voir-prise]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); voirPrise(...deuxMots(b.dataset.voirPrise!)); }));
  page.querySelector('[data-acheter-tenue]')?.addEventListener('click', () => {
    const r = acheterTenueSemaine(semaineDe(jourDe()), S.collection.tenues ?? tenuesVides(), S.collection.dollars ?? 0);
    if (typeof r === 'string') { messageBoutique = `<p class="pt-ml-message">${echap(r)}</p>`; ecranLutteur(); return; }
    S.collection.tenues = r.tenues; S.collection.dollars = r.pieces; sauver(S.collection); jouer('pop');
    messageBoutique = `<p class="pt-ml-message ok">${echap(L.boutiqueSemaine.achetee)}</p>`; ecranLutteur();
  });
  // Étape 7 : le tag et les couleurs de Mon Club, puis les boutons de la carte Personnage.
  page.querySelector<HTMLFormElement>('[data-tag-club]')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const r = changerTag(monIdentite(), page.querySelector<HTMLInputElement>('#tag-club')!.value, jourDe());
    if (typeof r === 'string') messageProfil = `<p class="pt-ml-message">${echap(r)}</p>`;
    else { S.collection.identiteClub = r; sauver(S.collection); jouer('pop'); messageProfil = `<p class="pt-ml-message ok">${echap(L.identite.enregistre.replace('{tag}', r.tag ?? ''))}</p>`; }
    ecranLutteur(); messageProfil = '';
  });
  page.querySelectorAll<HTMLElement>('[data-couleur-club]').forEach((b) => b.addEventListener('click', () => {
    const [rang, c] = b.dataset.couleurClub!.split(':');
    S.collection.identiteClub = changerCouleur(monIdentite(), rang === '1' ? 1 : 0, c); sauver(S.collection); jouer('clic'); ecranLutteur();
  }));
  if (onglet === 'profil' && S.collection.personnage) brancherPersonnage();
  page.querySelectorAll<HTMLElement>('[data-essayer-celeb]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); essayerCelebration(b.dataset.essayerCeleb!); }));
  coucherEcran(page); // d'abord : il change la taille de la scène, que l'aperçu mesure ensuite
  brancherApercu(page, porte);
}
