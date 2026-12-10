// La fiche d'une carte au design du monde ouvert : « la carte équipée » (étape C, Corentin 10/12/2026, choisie sur
// maquette). La carte est au centre, ses 4 emplacements d'objets autour d'elle, le buff en pastille dessous, puis sa
// progression et ses boutons. Tout le reste s'ouvre dans un volet posé par-dessus (un seul à la fois) : un emplacement
// d'objet, les buffs, le style et le cadre, la fiche détaillée, la place dans l'équipe.
// Ici : le dessin et les boutons. L'ouverture est dans monde.ts (fenetreFiche). Chaque réglage garde ses règles
// (src/page/objets.ts, buffs.ts, mon-equipe.ts, collection.ts).
import { EMPLACEMENTS, EMPLACEMENT_DE, REGLES, TOUS_LES_OBJETS, coutAction, demandeCase, lireObjet, nomLocal, trouverLutteur, type DefLutteur, type Emplacement } from '../../moteur';
import { NOM_RARETE, activerReflets } from '../carte';
import { buffsPosables } from '../buffs';
import { buffDe, defJouee, nbExemplaires, objetsDe, possede, prochaineFusion, sauver } from '../collection';
import { choisirCoach, coachDe, equipeDe, placesEquipe, retirerEquipe, utiliserCarte } from '../mon-equipe';
import { NOM_EMPLACEMENT, effetObjet, nbObjets, nomObjet, poserObjet, retirerObjet, textesSerie } from '../objets';
import { carteJoueur, niveauDe } from './accueil';
import { blocBuffs, blocCadres, blocIllustrations, blocStyleSerie, blocStyles, brancherReglagesCarte, fenetreDeck, ouObtenir } from './collection';
import { S, echap } from './commun';
import { blocSkinsCarte, brancherSkinsCarte } from './skins';
import { icone } from './icones';
import { VERROU, VERROU_COACH, equipeVerrouillee } from './mon-equipe';
import { iconeObjet } from './objets';
import { porteSkin } from '../mon-lutteur';
import { hologramme } from './mon-lutteur';

/** Le volet ouvert par-dessus la fiche (aucun : la fiche seule). */
export type VoletFiche = null | 'aide' | 'detail' | 'style' | 'buff' | 'equipe' | `objet:${Emplacement}` | `case:${string}`;
export interface ActionsFiche {
  /** Redessine la fiche avec ce volet (ou sans). `message` : une phrase à dire (un refus). */
  aller: (volet: VoletFiche, message?: string) => void;
  fermer: () => void;
  /** Choisir, dans la collection, la carte qui prend la place de celle-ci dans l'équipe. */
  changer: (id: string) => void;
}

const stock = () => REGLES.buffs.tailles.reduce((n, t) => n + (S.collection.buffs[String(t)] ?? 0), 0);
const virgule = (n: number) => String(n).replace('.', ',');
const objetsPour = (e: Emplacement) => TOUS_LES_OBJETS.filter((x) => EMPLACEMENT_DE[lireObjet(x)!.sorte] === e && nbObjets(S.collection, x) > 0);
const volet = (titre: string, corps: string) => `<div class="mp-aide fi-volet" role="dialog" aria-label="${echap(titre)}"><button type="button" class="monde-croix" data-fi-volet="" aria-label="Fermer">✕</button><h3>${echap(titre)}</h3>${corps}</div>`;

// Ce qu'on lit dans la « Fiche détaillée » de la grande carte (style, actions, déblocages, spéciale).
function detail(def: DefLutteur): string {
  const t = document.createElement('div');
  t.innerHTML = carteJoueur(def);
  const fiche = t.querySelector('.cl-fiche');
  fiche?.querySelector('summary')?.remove();
  return `<div class="fi-detail">${fiche?.innerHTML ?? ''}</div><div class="pastilles">${t.querySelector('.pastilles')?.innerHTML ?? ''}</div>`;
}

function contenuVolet(def: DefLutteur, v: VoletFiche): string {
  if (!v) return '';
  const c = S.collection;
  if (v === 'aide') return volet('La fiche de la carte', '<p class="note">Autour de la carte : ses 4 emplacements d’objets. Touche un rond pour poser, changer ou retirer un objet. Les objets comptent partout, en ligne aussi.</p><p class="note">Sous la carte : son buff, sa progression vers la prochaine fusion, puis ses réglages et sa place dans ton équipe.</p>');
  if (v === 'detail') return volet('Fiche détaillée', detail(def));
  if (v === 'style') return volet('Style et cadre', `${blocIllustrations(def)}${blocStyleSerie(def)}${blocStyles(def)}${blocCadres(def)}${blocSkinsCarte(def)}` || '<p class="note">Pas encore de style ni de cadre pour cette carte. Ils se gagnent avec les fusions, les saisons et les événements.</p>');
  if (v === 'buff') return volet('Buffs', blocBuffs(def) || `<p class="note">Aucun buff pour l’instant. Ils s’achètent à la Boutique et se posent ici : jusqu’à +${virgule(REGLES.buffs.plafond)} % par carte.</p>`);
  if (v === 'equipe') {
    const eq = equipeDe(c), libre = eq.length < placesEquipe(c), coach = coachDe(c);
    return volet(`Utiliser ${def.nom}`, `<div class="fi-liste">
      ${libre ? '<button type="button" class="fi-ligne" data-fi-place="">+ Une place libre de mon équipe</button>' : ''}
      ${eq.map((id) => `<button type="button" class="fi-ligne" data-fi-place="${id}">À la place de <b>${echap(trouverLutteur(id).nom)}</b></button>`).join('')}
      <button type="button" class="fi-ligne" data-fi-place="coach">Comme coach${coach ? ` (à la place de <b>${echap(trouverLutteur(coach).nom)}</b>)` : ''}</button></div>`);
  }
  if (v.startsWith('objet:')) {
    const e = v.slice(6) as Emplacement, pose = objetsDe(c, def.id)?.[e], liste = objetsPour(e);
    return volet(NOM_EMPLACEMENT[e], `<p class="note">Pour <b>${echap(def.nom)}</b>. L'objet déjà posé revient dans ton inventaire.</p>
      <div class="fi-liste">${liste.map((x) => `<button type="button" class="fi-ligne fi-objet${x === pose ? ' on' : ''}" data-fi-poser="${x}">${iconeObjet(x)}<span><b>${nomObjet(x)} <small>×${nbObjets(c, x)}</small></b><small>${effetObjet(x)}</small></span></button>`).join('')
        || '<p class="note">Aucun objet de ce type pour l’instant. Ils s’achètent à la Boutique (rayon Objets) et se gagnent avec les événements.</p>'}
      ${pose ? `<button type="button" class="fi-ligne fi-retirer" data-fi-retirer="${e}">Retirer ${nomObjet(pose)}</button>` : ''}</div>`);
  }
  const id = v.slice(5), jouee = defJouee(c, def.id); // le maillot : la case de l'action qu'il améliore
  return volet(nomObjet(id), `<p class="note">${effetObjet(id)}. Choisis la case :</p>
    <div class="fi-liste">${jouee.actions.slice(0, 4).map((a, k) => `<button type="button" class="fi-ligne" data-fi-case="${k}">Case ${k + 1} : ${echap(nomLocal(def.nation, a))} (coût ${coutAction(jouee, a)})</button>`).join('')}</div>
    <p class="note">Si tu changes les actions de la carte, le maillot reste sur la case : il améliore l'action qui s'y trouve.</p>`);
}

/** Le dessin de la fiche. `message` : une phrase à dire sous la carte (un refus). */
export function dessinFiche(def: DefLutteur, v: VoletFiche, message = ''): string {
  const c = S.collection, a = possede(c, def.id), n = nbExemplaires(c, def.id), niveau = niveauDe(def.id), f = prochaineFusion(c, def.id);
  const ob = objetsDe(c, def.id) ?? {}, pose = buffDe(c, def.id), dans = equipeDe(c).includes(def.id), coach = coachDe(c) === def.id, verrou = equipeVerrouillee();
  const emplacements = a ? EMPLACEMENTS.map((e, i) => {
    const id = ob[e];
    return `<button type="button" class="fi-emp fi-e${i + 1}${id ? ' plein' : ''}" data-fi-volet="objet:${e}" aria-label="${NOM_EMPLACEMENT[e]} : ${id ? nomObjet(id) : 'libre'}">${id ? iconeObjet(id, 'obj-ico fi-obj') : '<b>+</b>'}<small>${id ? echap(nomObjet(id)) : NOM_EMPLACEMENT[e]}</small></button>`;
  }).join('') : '';
  const serie = textesSerie(ob).map((t) => `<span class="mp-pastille ch-legendaire">Série ${t.marque === 'nemea' ? 'Nemea' : t.marque === 'yalouz' ? 'Yalouz' : 'Noël'}<b>${echap(t.texte)}</b></span>`).join('');
  const quoi = f ? (f.type === 'grade' ? NOM_RARETE[f.niveau] : 'étoile') : '';
  const progres = !a ? `<p class="mp-sous"><b>Pas encore dans ta collection</b> · ${NOM_RARETE[def.rarete]}</p><p class="fi-ou">Où l'obtenir : ${ouObtenir(def)}</p>`
    : `<p class="mp-sous">${NOM_RARETE[niveau]} · ${n} exemplaire${n > 1 ? 's' : ''}${f ? ` · vers ${quoi} : ${Math.min(f.doublesDispo, f.doublesNecessaires)}/${f.doublesNecessaires} doubles` : ' · au maximum'}</p>
      ${f ? `<div class="fi-barre${f.doublesDispo >= f.doublesNecessaires ? ' pleine' : ''}" aria-hidden="true"><i style="width:${Math.round(100 * Math.min(1, f.doublesDispo / f.doublesNecessaires))}%"></i></div>` : ''}`;
  const boutonsEquipe = !a ? '' : verrou && coach ? `<p class="fi-note">${VERROU_COACH}</p>` : verrou && dans ? `<p class="fi-note">${VERROU}</p>`
    : coach ? `<div class="fi-boutons"><button type="button" class="fi-or" data-fi-changer-coach>Changer de coach</button><span class="fi-etat">✓ Ton coach : il joue tes combats solo</span></div>`
      : dans ? `<div class="fi-boutons"><button type="button" class="fi-or" data-fi-changer>Changer</button><button type="button" data-fi-coach>Choisir comme coach</button><button type="button" data-fi-sortir>Retirer de l’équipe</button></div>`
        : `<div class="fi-boutons"><button type="button" class="fi-or" data-fi-volet="equipe">Utiliser</button><span class="fi-etat">Dans ton équipe ou comme coach</span></div>`;
  return `
    <div class="mp-haut"><h2>${echap(def.nom)}</h2>
      <button type="button" class="mp-aide-bouton" data-fi-volet="aide" aria-label="Explications">?</button>
      <button type="button" class="monde-croix" data-mp-fermer aria-label="Fermer">✕</button></div>
    <div class="fi-scene${a ? '' : ' fi-verrou'}">${emplacements}<div class="fi-carte" role="button" tabindex="0" data-fi-volet="detail" aria-label="Voir la fiche détaillée">${carteJoueur(def)}${porteSkin(c, def.id) ? hologramme() : ''}</div>
      ${!a ? `<span class="fi-cadenas" aria-hidden="true">${icone('cadenas')}</span>` : ''}
      ${a && (pose || stock()) ? `<button type="button" class="mp-pastille ch-legendaire fi-buff" data-fi-volet="buff">Buff<b>${pose ? `+${virgule(pose)} %` : buffsPosables(c, def.id).length ? 'à poser' : '—'}</b></button>` : ''}</div>
    <div class="mp-bas">${progres}${message ? `<p class="fi-message" role="alert">${echap(message)}</p>` : ''}</div>
    ${a ? `<div class="fi-boutons"><button type="button" data-fi-actions>Régler les actions</button><button type="button" data-fi-volet="style">Style et cadre</button><button type="button" data-fi-volet="detail">Fiche détaillée</button></div>` : ''}
    ${boutonsEquipe}
    <div class="mp-pastilles">${serie}${a && f && f.doublesDispo >= f.doublesNecessaires ? `<span class="mp-pastille ch-legendaire">Fusion<b>possible à la Forge</b></span>` : ''}${dans ? '<span class="mp-pastille">Dans<b>ton équipe</b></span>' : ''}</div>
    ${contenuVolet(def, v)}`;
}

/** Les boutons de la fiche. */
export function brancherFiche(boite: HTMLElement, def: DefLutteur, v: VoletFiche, o: ActionsFiche) {
  const c = S.collection;
  activerReflets(boite);
  boite.querySelector('[data-mp-fermer]')?.addEventListener('click', o.fermer);
  // La grande carte ouvre le volet « Fiche détaillée » (son propre bouton de fiche est neutralisé).
  boite.querySelectorAll<HTMLElement>('[data-fi-volet]').forEach((b) => b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); o.aller((b.dataset.fiVolet || null) as VoletFiche); }, true));
  boite.querySelector('[data-fi-actions]')?.addEventListener('click', () => fenetreDeck(def));
  const fait = (erreur: string | null, suite: VoletFiche = null) => { if (erreur) return o.aller(v, erreur); sauver(c); o.aller(suite); };
  boite.querySelectorAll<HTMLElement>('[data-fi-poser]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.fiPoser!;
    if (demandeCase(lireObjet(id)!)) return o.aller(`case:${id}`);
    fait(poserObjet(c, def.id, id));
  }));
  boite.querySelectorAll<HTMLElement>('[data-fi-case]').forEach((b) => b.addEventListener('click', () => fait(poserObjet(c, def.id, (v as string).slice(5), Number(b.dataset.fiCase)))));
  boite.querySelector<HTMLElement>('[data-fi-retirer]')?.addEventListener('click', (ev) => fait(retirerObjet(c, def.id, (ev.currentTarget as HTMLElement).dataset.fiRetirer as Emplacement)));
  boite.querySelectorAll<HTMLElement>('[data-fi-place]').forEach((b) => b.addEventListener('click', () => fait(utiliserCarte(c, def.id, b.dataset.fiPlace === '' ? null : b.dataset.fiPlace!))));
  boite.querySelector('[data-fi-coach]')?.addEventListener('click', () => fait(choisirCoach(c, def.id)));
  boite.querySelector('[data-fi-sortir]')?.addEventListener('click', () => { retirerEquipe(c, def.id); fait(null); });
  boite.querySelector('[data-fi-changer]')?.addEventListener('click', () => o.changer(def.id));
  boite.querySelector('[data-fi-changer-coach]')?.addEventListener('click', () => o.changer(def.id));
  // Les réglages repris de l'ancienne fiche (buffs, styles, cadres, illustrations) : mêmes boutons, mêmes règles.
  const reglages = boite.querySelector<HTMLElement>('.fi-volet');
  if (reglages && (v === 'style' || v === 'buff')) brancherReglagesCarte(reglages, def, () => undefined, () => o.aller(v));
  if (reglages && v === 'style') brancherSkinsCarte(reglages, () => o.aller(v));
}
