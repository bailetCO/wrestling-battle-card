// L'écran « Mon lutteur » (#lutteur), étape 1 du chantier validé par Corentin le 18/12/2026
// (maquette : https://claude.ai/artifact/WGTdrdyhMPrLHbx7nUnYMf). Couché, en Prime Time, 4 onglets : Apparence, Tenues,
// Célébrations, Profil. On y range ce qui existe déjà : le personnage (lutteur ou lutteuse), ses tenues, les skins des
// personnes réelles, la carte Personnage. Règles : src/moteur/casier.ts ; textes : REGLES.primeTime.lutteur.
import { NATIONS, REGLES, basculerFavori, casierVide, compteCasier, filtrerCasier, modeleApercu, tirerAleatoire, imageJoueur, imageSkin, objetPorte, objetsCasier, porterSkin, porterTenue,
  skinPorte, skinsProposes, trouverSkin, type FiltreCasier, type ObjetCasier } from '../../moteur';
import { lireAvatar } from '../../moteur/monde';
import { niveauCompte, sauver } from '../collection';
import { jouer } from '../son';
import { contexteSkins } from './skins';
import { NOMS_MODELES_JEU } from '../noms-modeles';
import { coucherEcran, revenir } from './menu-principal';
import { S, app, echap, moiNom } from './commun';
import { ouvrirFenetre } from './combat';

const L = REGLES.primeTime.lutteur;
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
  const nom = modeleApercu(porte, avatar(), skin?.modele);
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
  return objetsCasier(S.collection.tenues, skinsProposes(c), skinPorte(S.collection.skin, c)?.id ?? null, S.collection.casierFavoris);
}

/** L'image d'un objet : le buste du joueur dans la tenue, ou la personne du skin. */
function imageObjet(o: ObjetCasier): string {
  const s = o.skin ? trouverSkin(o.skin) : undefined;
  return s ? `${IMG}${imageSkin(s)}` : `${IMG}${imageJoueur(avatar(), o.tenue ?? REGLES.tenues.defaut)}`;
}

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
  const f = (['tout', 'tenues', 'personnes', 'favoris'] as const);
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
        <img src="${imageObjet(o)}" alt="">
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

/** « Essayer » : une fenêtre où ton lutteur joue la célébration en 3D, en boucle, jusqu'à « Fermer ». */
interface ModuleClip { lancerClip: (c: HTMLElement, o?: { attaquant?: string; calme?: boolean }) => { jouer: (a: string, v: 'reussie') => Promise<void>; prets: () => Promise<void>; arreter: () => void } }
function essayerCelebration(id: string): void {
  const c = L.celebrations.find((x) => x.id === id);
  if (!c) return;
  const f = ouvrirFenetre(`<h2>${echap(L.essaiTitre)} · ${echap(c.nom)}</h2><div class="pt-ml-essai" data-essai-3d></div><button class="secondaire" data-fermer>${echap(L.fermer)}</button>`, true);
  const hote = f.querySelector<HTMLElement>('[data-essai-3d]')!;
  const porte = objetPorte(objets());
  const nom = modeleApercu(porte, avatar(), porte?.skin ? trouverSkin(porte.skin)?.modele : undefined);
  void (chargerApercu() as unknown as Promise<ModuleClip>).then(async (m) => {
    if (!hote.isConnected) return;
    const clip = m.lancerClip(hote, { attaquant: nom, calme: true });
    const fin = () => { clearInterval(veille); clip.arreter(); };
    const veille = setInterval(() => { if (!hote.isConnected) fin(); }, 400); // la fenêtre fermée : la 3D s'arrête
    await clip.prets().catch(() => {});
    while (hote.isConnected) { await clip.jouer(id, 'reussie'); await new Promise((r) => setTimeout(r, 700)); }
  }, () => { hote.textContent = '—'; });
}

function vueProfil(): string {
  const p = S.collection.personnage;
  const nation = p ? NATIONS.find((n) => n.id === p.nation)?.nom ?? p.nation : '';
  const ligne = (lab: string, val: string) => `<div class="pt-ml-ligne"><span class="pt-ml-lab">${echap(lab)}</span><b>${echap(val)}</b></div>`;
  return `${ligne('Pseudo', moiNom())}
    ${ligne(L.niveau, String(niveauCompte(S.collection)))}
    ${p ? `${ligne('Nation', nation)}${ligne(L.quete, `${Math.min(p.quete + 1, 25)} / 25`)}${ligne('Victoires', `${p.victoires} ${L.victoires}`)}` : `<p class="pt-ml-bientot">${echap(L.pasDeCarte)}</p>`}
    <div class="pt-ml-actions">
      <a class="pt-vif-bouton pt-titre" href="#personnage">${echap(L.carte)} ▸</a>
      <a class="pt-contour-bouton pt-titre" href="#profil">${echap(L.compte)}</a>
    </div>`;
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
  sauver(S.collection); jouer('pop'); ecranLutteur();
}

export function ecranLutteur(): void {
  S.partie = null;
  const liste = objets(), porte = objetPorte(liste), n = compteCasier(liste);
  const vue = onglet === 'apparence' ? vueApparence() : onglet === 'tenues' ? vueTenues(liste) : onglet === 'celebrations' ? vueCelebrations() : vueProfil();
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
        <p class="pt-titre pt-ml-nom">${echap(moiNom())}</p>
        <p class="pt-ml-sous">${echap(porte?.nom ?? '')}</p>
      </section>
      <section class="pt-ml-droite">
        <nav class="pt-ml-onglets" role="tablist">${L.onglets.map((o) => `<button type="button" role="tab" aria-selected="${o.id === onglet}" data-onglet="${o.id}">${echap(o.nom)}</button>`).join('')}</nav>
        <div class="pt-ml-panneau" role="tabpanel">${vue}</div>
      </section>
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-lutteur')!;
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
  page.querySelectorAll<HTMLElement>('[data-essayer-celeb]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); essayerCelebration(b.dataset.essayerCeleb!); }));
  brancherApercu(page, porte);
  coucherEcran(page);
}
