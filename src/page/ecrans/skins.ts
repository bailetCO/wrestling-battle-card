// Les skins du joueur dans le monde ouvert (Corentin, 10/12/2026 ; règles : src/moteur/skins.ts). Ici, ce qui relie
// les règles à la partie du joueur et à la scène 3D, et le bloc « Skin du monde » de la fiche d'une carte.
// Le skin se change à deux endroits : au casier « Mes tenues » du Vestiaire (src/page/ecrans/monde.ts) et sur la
// fiche d'une carte de la personne (dans le monde comme depuis le menu Cartes, Corentin, 25/12/2026), et à l'ouverture
// d'un booster. Le skin se voit dans le monde et au Tapis Libre.
// À ne pas confondre avec le « skin de combattant » d'une carte (pastille irisée, src/page/ecrans/mon-lutteur.ts).
import { REGLES, LUTTEURS, progresNation, tenueDeLaCarte, CARTES_SPECIALES, CARTES_NOEL, CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_MARQUES, CARTES_BEACH,
  modeleDuJoueur, modeleTapisSolo, photoTapisSolo, porterSkin, refusSkin, skinPorte, skinsAnnonces, skinsDeLaCarte, type ContexteSkins, type DefLutteur, type Skin } from '../../moteur';
import { nbExemplaires, sauver } from '../collection';
import { carteDuLieu } from '../../moteur/modeles-monde';
import { tenuePortee } from '../../moteur/tenues';
import { lireAvatar } from '../../moteur/monde';
import { NOMS_MODELES_JEU } from '../noms-modeles';
import { jouer } from '../son';
import { LIEUX } from '../../monde/lieux';
import { S, echap } from './commun';

const T = REGLES.skins.textes;
const CARTES_DES_SKINS = [...LUTTEURS, ...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_GRAND_CHAMPION, ...CARTES_MARQUES, ...CARTES_BEACH].map((l) => l.id);

/** La scène 3D en cours (rien : le monde n'est pas lancé ; les modèles rangés dans le jeu viennent alors de noms-modeles.ts). */
interface SceneSkins { habiller: (modele: string) => void; modelesRanges: () => readonly string[] }
let scene: SceneSkins | null = null;
export function noterSceneSkins(s: SceneSkins | null) { scene = s; }

/** Ce que les règles demandent : le personnage du joueur, ses cartes (toutes en mode test), les modèles rangés. */
export const contexteSkins = (fichiers: readonly string[] = scene?.modelesRanges() ?? NOMS_MODELES_JEU): ContexteSkins => ({
  avatar: lireAvatar(S.collection.avatar) ?? 'lutteur', // pas encore choisi (jamais entré dans l'histoire) : le lutteur, comme dans Mon lutteur
  cartes: S.collection.toutDebloque ? CARTES_DES_SKINS : CARTES_DES_SKINS.filter((id) => nbExemplaires(S.collection, id) > 0),
  fichiers,
});

/** Le modèle 3D du joueur au lancement du monde. */
export const modeleJoueurAuDepart = (ranges: readonly string[]): string => modeleDuJoueur(S.collection.skin, contexteSkins(ranges), carteDuLieu(S.lieuMonde, LIEUX), tenuePortee(S.collection.tenues));

/** Le modèle 3D du joueur au Tapis Libre contre l'ordinateur, dans les trois modes (Corentin, 25/12/2026). */
export const modeleJoueurTapis = (): string => modeleTapisSolo(S.collection.skin, contexteSkins(), tenuePortee(S.collection.tenues));
/** Et la photo de sa licence, en haut du combat. */
export const photoJoueurTapis = (): string => `${import.meta.env?.BASE_URL ?? './'}${photoTapisSolo(S.collection.skin, contexteSkins(), tenuePortee(S.collection.tenues))}`;

/** Le joueur change de lieu (ou de tenue) : sans skin, il prend la tenue du casier, sinon celle de la carte où il arrive. */
export function habillerPourLeLieu(idLieu: string) {
  scene?.habiller(modeleDuJoueur(S.collection.skin, contexteSkins(), carteDuLieu(idLieu, LIEUX), tenuePortee(S.collection.tenues)));
}

/** Le joueur met ce skin (null : il reprend son personnage) : sauvegardé, et le personnage 3D change tout de suite. */
export function mettreSkin(id: string | null): boolean {
  const ctx = contexteSkins(), r = porterSkin(S.collection.skin, id, ctx);
  if (!r.mis) return false;
  if (r.skin) S.collection.skin = r.skin; else delete S.collection.skin;
  sauver(S.collection); jouer('pop');
  scene?.habiller(modeleDuJoueur(S.collection.skin, ctx, carteDuLieu(S.lieuMonde, LIEUX), tenuePortee(S.collection.tenues)));
  return true;
}

/**
 * Le bloc « Skin » de la fiche d'une carte : un bouton par skin de la personne (rien si aucun n'est proposé). `lutter` : la
 * fiche vient du menu Cartes, un bouton de plus lance un combat du Tapis Libre avec ce skin.
 */
export function blocSkinsCarte(def: DefLutteur, lutter = false): string {
  const tenue = tenueDeLaCarte(def.id);
  if (tenue) return blocTenueNation(tenue);
  const ctx = contexteSkins(), tous = skinsDeLaCarte(def.id), skins = tous.filter((s) => refusSkin(s, ctx) === null);
  if (!skins.length) {
    // Sa carte est là, son modèle 3D aussi, mais c'est l'autre personnage qui le porte : on le dit.
    const autre = ctx.cartes.includes(def.id) ? tous.find((s) => refusSkin(s, { ...ctx, avatar: s.sexe }) === null) : undefined;
    return autre ? `<div class="styles-carte skins-carte"><p class="note">${echap(T.autrePersonnage[autre.sexe!])}</p></div>` : '';
  }
  const porte = skinPorte(S.collection.skin, ctx)?.id ?? null;
  return `<div class="styles-carte skins-carte"><p class="note">${echap(T.fiche)}</p><div class="puces">${skins.map((s) =>
    `<button class="puce${porte === s.id ? ' actif' : ''}" data-skin-monde="${echap(s.id)}" aria-pressed="${porte === s.id}">${echap(porte === s.id ? `${s.nom} · ${T.porte}` : `${T.porter} ${s.nom}`)}</button>`).join('')}${
    skins.some((s) => s.id === porte) ? `<button class="puce" data-skin-monde="aucun">${echap(T.enlever)}</button>` : ''}</div>${
    lutter ? skins.map((s) => `<button type="button" class="secondaire" data-skin-lutter="${echap(s.id)}">${echap(T.lutter.replace('{nom}', s.nom))}</button>`).join('') : ''}</div>`;
}
/** Un lutteur inventé : où en est la tenue de sa nation, et le bouton pour la porter quand la nation est complète. */
function blocTenueNation(s: Skin): string {
  const X = REGLES.skins.nations.textes, ctx = contexteSkins(), p = progresNation(s.nation!, ctx.cartes), porte = skinPorte(S.collection.skin, ctx)?.id === s.id;
  const texte = (p.complete ? X.ficheGagnee : X.fiche).replace('{nom}', s.nom).replaceAll('{total}', String(p.total)).replace('{n}', String(p.n));
  return `<div class="styles-carte skins-carte"><p class="note">${echap(texte)}</p>${refusSkin(s, ctx) ? '' : `<div class="puces"><button class="puce${porte ? ' actif' : ''}" data-skin-monde="${echap(s.id)}" aria-pressed="${porte}">${echap(porte ? X.estPortee.replace('{nom}', s.nom) : X.porter)}</button>${
    porte ? `<button class="puce" data-skin-monde="aucun">${echap(X.enlever)}</button>` : ''}</div>`}</div>`;
}
/** Les boutons du bloc ; `rouvrir` réaffiche la fiche, `lutter` lance le combat (le skin est déjà mis). */
export function brancherSkinsCarte(f: HTMLElement, rouvrir: () => void, lutter?: () => void) {
  f.querySelectorAll<HTMLButtonElement>('[data-skin-lutter]').forEach((b) => b.addEventListener('click', () => { if (mettreSkin(b.dataset.skinLutter!)) lutter?.(); }));
  f.querySelectorAll<HTMLButtonElement>('[data-skin-monde]').forEach((b) => b.addEventListener('click', () => {
    if (mettreSkin(b.dataset.skinMonde === 'aucun' ? null : b.dataset.skinMonde!)) rouvrir();
  }));
}

// ---------- À l'ouverture d'un booster (Corentin, 25/12/2026) ----------

const dit = (s: Skin) => (s.nation ? REGLES.skins.nations.textes.estPortee : T.estPorte).replace('{nom}', s.nom);
/** « Malik : son skin est à toi · Le porter » : un bouton par skin que ces cartes (les nouvelles) permettent de porter. */
export function boutonsSkinsGagnes(cartes: readonly { id: string; nouvelle: boolean }[]): string {
  const ctx = contexteSkins(), porte = skinPorte(S.collection.skin, ctx)?.id;
  return skinsAnnonces(cartes, ctx).map((s) => `<button type="button" class="bouton-skin" data-porter-skin="${echap(s.id)}" data-dit="${echap(dit(s))}"${porte === s.id ? ' disabled' : ''}>${
    porte === s.id ? echap(dit(s)) : `<span>${echap((s.nation ? REGLES.skins.nations.textes.annonce : T.annonce).replace('{nom}', s.nom))}</span><b>${echap(T.lePorter)}</b>`}</button>`).join('');
}
export function brancherSkinsGagnes(racine: ParentNode) {
  racine.querySelectorAll<HTMLButtonElement>('[data-porter-skin]').forEach((b) => b.addEventListener('click', (ev) => {
    ev.stopPropagation(); // un appui ailleurs passe à la carte suivante
    if (!mettreSkin(b.dataset.porterSkin!)) return;
    b.disabled = true; b.textContent = b.dataset.dit ?? '';
  }));
}
