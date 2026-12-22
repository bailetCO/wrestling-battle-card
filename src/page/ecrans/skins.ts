// Les skins du joueur dans le monde ouvert (Corentin, 10/12/2026 ; règles : src/moteur/skins.ts). Ici, ce qui relie
// les règles à la partie du joueur et à la scène 3D, et le bloc « Skin du monde » de la fiche d'une carte.
// Le skin se change à deux endroits : au casier « Mes tenues » du Vestiaire (src/page/ecrans/monde.ts) et sur la
// fiche d'une carte de la personne, quand la fiche est ouverte par-dessus le monde.
// À ne pas confondre avec le « skin de combattant » d'une carte (pastille irisée, src/page/ecrans/mon-lutteur.ts).
import { REGLES, CARTES_SPECIALES, CARTES_NOEL, CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_MARQUES, CARTES_BEACH,
  modeleDuJoueur, porterSkin, refusSkin, skinPorte, skinsDeLaCarte, type ContexteSkins, type DefLutteur } from '../../moteur';
import { nbExemplaires, sauver } from '../collection';
import { carteDuLieu } from '../../moteur/modeles-monde';
import { tenuePortee } from '../../moteur/tenues';
import { jouer } from '../son';
import { LIEUX } from '../../monde/lieux';
import { S, echap } from './commun';

const T = REGLES.skins.textes;
const CARTES_DE_PERSONNES = [...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_GRAND_CHAMPION, ...CARTES_MARQUES, ...CARTES_BEACH].map((l) => l.id);

/** La scène 3D en cours (rien : le monde n'est pas lancé, on ne connaît pas les modèles rangés dans le jeu). */
interface SceneSkins { habiller: (modele: string) => void; modelesRanges: () => readonly string[] }
let scene: SceneSkins | null = null;
export function noterSceneSkins(s: SceneSkins | null) { scene = s; }

/** Ce que les règles demandent : le personnage du joueur, ses cartes (toutes en mode test), les modèles rangés. */
export const contexteSkins = (fichiers: readonly string[] = scene?.modelesRanges() ?? []): ContexteSkins => ({
  avatar: S.collection.avatar,
  cartes: S.collection.toutDebloque ? CARTES_DE_PERSONNES : CARTES_DE_PERSONNES.filter((id) => nbExemplaires(S.collection, id) > 0),
  fichiers,
});

/** Le modèle 3D du joueur au lancement du monde. */
export const modeleJoueurAuDepart = (ranges: readonly string[]): string => modeleDuJoueur(S.collection.skin, contexteSkins(ranges), carteDuLieu(S.lieuMonde, LIEUX), tenuePortee(S.collection.tenues));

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

/** Le bloc « Skin du monde » de la fiche d'une carte : un bouton par skin de la personne (rien hors du monde, ou si aucun n'est proposé). */
export function blocSkinsCarte(def: DefLutteur): string {
  if (!scene) return '';
  const ctx = contexteSkins(), skins = skinsDeLaCarte(def.id).filter((s) => refusSkin(s, ctx) === null);
  if (!skins.length) return '';
  const porte = skinPorte(S.collection.skin, ctx)?.id ?? null;
  return `<div class="styles-carte skins-carte"><p class="note">${echap(T.fiche)}</p><div class="puces">${skins.map((s) =>
    `<button class="puce${porte === s.id ? ' actif' : ''}" data-skin-monde="${echap(s.id)}" aria-pressed="${porte === s.id}">${echap(porte === s.id ? `${s.nom} · ${T.porte}` : `${T.porter} ${s.nom}`)}</button>`).join('')}${
    skins.some((s) => s.id === porte) ? `<button class="puce" data-skin-monde="aucun">${echap(T.enlever)}</button>` : ''}</div></div>`;
}
/** Les boutons du bloc ; `rouvrir` réaffiche la fiche. */
export function brancherSkinsCarte(f: HTMLElement, rouvrir: () => void) {
  f.querySelectorAll<HTMLButtonElement>('[data-skin-monde]').forEach((b) => b.addEventListener('click', () => {
    if (mettreSkin(b.dataset.skinMonde === 'aucun' ? null : b.dataset.skinMonde!)) rouvrir();
  }));
}
