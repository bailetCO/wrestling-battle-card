// Le nouvel accueil « Prime Time » (lot A du dossier WBC-Menu, nuit du 23/12/2026 ; Corentin : « Lot A derrière une option »).
// Trois panneaux au lieu de sept : Tapis Libre (Lutter en solo, Entre amis), Histoire, Luttes du monde ; la barre du bas
// (Entraînement, Compétition, Cartes, Boutique) ; en haut JARVIS, le profil et les Réglages. Chaque rubrique est un écran
// de tuiles qui mènent aux écrans actuels du jeu (aucun mode supprimé). Éteint par défaut (src/page/accueil-option.ts) :
// l'ancien accueil (menu-principal.ts) reste la solution de repli. Guide de style § 10 ; textes : REGLES.primeTime.accueilNouveau.
import { REGLES } from '../../moteur/config';
import { choisirParmi, creerHasard } from '../../moteur/hasard';
import { cheminImage, imageTuile, nbJouables } from '../../moteur';
import { lireCible, rubriqueDe, type Rubrique, type TuileRubrique } from '../../moteur/accueil-nouveau';
import { jouer } from '../son';
import { S, app, echap, nouvelleGraine } from './commun';
import { aventure, coucherEcran, htmlAdmin, htmlJarvis, ouvrirMenuPrincipal, photosAdmin, type Alerte } from './menu-principal';
import { ouvrirTapisLibre } from './tapis-libre';
import { arriverAuNexus, reprendreAventure } from './monde';
import { fenetreJarvis } from './avis';
import { modesDeCartes } from './accueil';
import { lancerDefiJour, resumeDefiJour } from './defi-jour';
import { ouvrirDuelPlage } from './duel-plage';
import { ecranSalonTapisLibre } from './tapis-libre-ligne';
import { reclamerQuotidien } from './quotidien';
import { recompenseDisponible } from '../quotidien';
import { jourDe } from '../club';
import { fenetreNouveautes, majsNonVues, noterMajsVues } from './beta';
import { NOUVEAUTES } from '../nouveautes';
import { fenetreCompte } from './compte';
import { compteActuel } from '../compte';
import { icone } from './icones';
import { fondDe } from '../fonds';
import { choisirAccueilNouveau } from '../accueil-option';

const P = REGLES.primeTime, N = P.accueilNouveau, T = N.textes;
const IMG = import.meta.env?.BASE_URL ?? './';
const fond = (nom: string) => `url(${IMG}${cheminImage(nom)})`;

// Les petits dessins au trait (même famille que la maquette) : en couleur du texte, jamais d'image à charger.
const trait = (d: string, plein = false) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="${plein ? 'currentColor' : 'none'}" stroke="${plein ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SVG = {
  jouer: trait('<path d="M7 4.5v15l13-7.5z"/>', true),
  amis: trait('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.5 14.3c1.8.8 3 2.7 3 5.7"/>'),
  fleche: trait('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  chevron: trait('<path d="M9 6l6 6-6 6"/>'),
  retour: trait('<path d="M15 5l-7 7 7 7"/>'),
  bas: trait('<path d="M7 10l5 5 5-5"/>'),
  reglages: trait('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.3"/>'),
  entrainement: trait('<path d="M3 9.5v5M6.5 6.5v11M17.5 6.5v11M21 9.5v5M6.5 12h11"/>'),
  competition: trait('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4"/><path d="M12 13v4M8.5 20.5h7M10 17h4"/>'),
  cartes: trait('<path d="M9.5 3.6l9 1.3a1.4 1.4 0 0 1 1.2 1.6l-1.9 13"/><rect x="4" y="6.5" width="11" height="14.5" rx="1.4"/><path d="M7 11h5M7 14.5h5"/>'),
  boutique: trait('<path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 8V6.2a3 3 0 0 1 6 0V8"/>'),
};

/** Ouvrir l'adresse `h` ; si on y est déjà, l'écran se redessine (comme ouvrirMenuPrincipal). */
function allerA(h: string): void {
  if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = h;
}

// ---------- L'accueil ----------

/** Le nouvel accueil (appelé par ecranMenuPrincipal quand l'option est allumée). `lesAlertes` : toutes, par importance. */
export function ecranAccueilNouveau(lesAlertes: Alerte[]): void {
  const c = S.collection, a = aventure();
  // Une partie en cours ou une progression pas chargée passe avant tout : une gélule dans l'en-tête (« Reprendre »).
  const urgente = lesAlertes.find((x) => x.cle === 'reprise' || x.cle === 'recharger');
  const aFaire = lesAlertes.some((x) => x.cle !== 'reprise' && x.cle !== 'recharger') || majsNonVues().length > 0;
  const nbLuttes = P.luttes.liste.length, jouables = nbJouables(c.luttesOuvertes ?? []);
  const coach = c.coach ?? '';
  app.innerHTML = `<main class="pt-menu pt-ecran pt-na pt-na-accueil" style="--pt-fond:${fond(P.fond)}" aria-label="Menu principal">
    <header class="pt-entete pt-na-entete">
      <span class="pt-titre pt-logo">WBC<i>.</i></span><span class="pt-na-trait" aria-hidden="true"></span><span class="pt-marque">${echap(P.textes.marque)}</span>
      <span class="pt-vide"></span>
      ${urgente ? `<button type="button" class="pt-na-urgent" data-na="urgent"><i aria-hidden="true"></i><span>${urgente.html}</span></button>` : ''}
      ${htmlAdmin()}${htmlJarvis()}
      <button type="button" class="pt-na-profil" data-na="profil" aria-label="Profil de ${echap(coach)}${aFaire ? ' (quelque chose t’attend)' : ''}">
        <i class="pt-na-rond${aFaire ? ' pt-na-point' : ''}" aria-hidden="true">${echap(coach.slice(0, 1).toUpperCase() || '?')}</i><span>${echap(coach)}</span>${SVG.bas}
      </button>
      <button type="button" class="pt-na-icone" data-na="reglages" aria-label="${echap(T.reglages)}">${SVG.reglages}</button>
    </header>
    <div class="pt-na-plateau">
      <section class="pt-na-tapis" style="--pt-img:${fond(imageTuile('tapis', jourDe()))}" aria-label="${echap(T.tapisTitre)}">
        <p class="pt-na-sur"><span class="pt-na-rayures" aria-hidden="true"></span>${echap(T.tapisEtiquette)}</p>
        <h1 class="pt-titre">${echap(T.tapisTitre)}</h1>
        <div class="pt-na-actions">
          <button type="button" class="pt-titre pt-na-solo" data-na="solo">${SVG.jouer}<span>${echap(T.solo)}</span></button>
          <button type="button" class="pt-titre pt-na-amis" data-na="amis">${SVG.amis}<span>${echap(T.amis)}</span></button>
        </div>
      </section>
      <button type="button" class="pt-na-cote pt-na-histoire" data-na="histoire" style="--pt-img:${fond(imageTuile('aventure', jourDe()))}">
        <b class="pt-titre">${echap(T.histoire)}</b>
        <span>${echap(a.chapitre)}</span>
        <small>${echap(a.numero && a.total ? `Mission ${a.numero}/${a.total} · ${a.titre}` : a.titre)}</small>
        <em>${echap(a.neuve ? T.commencer : T.maMission)} ${SVG.fleche}</em>
      </button>
      <button type="button" class="pt-na-cote pt-na-luttes" data-na="luttes" style="--pt-img:${fond(imageTuile('luttes', jourDe()))}">
        <b class="pt-titre">${echap(T.luttes)}</b>
        <span>${echap(T.luttesLigne.replace('{n}', String(nbLuttes)).replace('{j}', String(jouables)))}</span>
        <em>${echap(T.explorer)} ${SVG.fleche}</em>
      </button>
    </div>
    <nav class="pt-na-barre" aria-label="Rubriques">
      ${N.barre.map((b) => `<button type="button" data-na-barre="${b.id}">${SVG[b.id]}<span>${echap(b.titre)}</span>${b.id === 'boutique' ? `<small aria-label="${c.dollars ?? 0} pièces">${icone('piece', 'pt-na-piece')}${c.dollars ?? 0}</small>` : ''}</button>`).join('')}
    </nav>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-na-accueil')!;
  const sur = (q: string, f: () => void) => page.querySelector(`[data-na="${q}"]`)?.addEventListener('click', (e) => { e.stopPropagation(); jouer('clic'); f(); });
  sur('solo', () => ouvrirTapisLibre('libre', undefined, ouvrirMenuPrincipal)); // la même fonction que « Lutter ▸ » de l'ancien accueil
  sur('amis', () => { location.hash = '#amis'; }); // les salles actuelles : tapis à deux, code, cartes entre amis
  sur('histoire', () => reprendreAventure()); // la même que « Reprendre ▸ » : la scène, le chapitre et la mission de la sauvegarde
  sur('luttes', () => { location.hash = P.luttes.adresse; });
  sur('profil', () => { location.hash = N.profil; });
  sur('reglages', () => { location.hash = P.reglagesEcran.adresse; });
  page.querySelector('[data-pt="jarvis"]')?.addEventListener('click', () => { jouer('clic'); fenetreJarvis(); }); // la gélule de l'ancien accueil
  sur('urgent', () => urgente?.faire());
  page.querySelectorAll<HTMLElement>('[data-na-barre]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    const x = N.barre.find((y) => y.id === b.dataset.naBarre);
    if (x) location.hash = x.cible;
  }));
  coucherEcran(page);
  photosAdmin(page);
}

// ---------- Les rubriques ----------

interface VueTuile { id: string; titre: string; ligne: string; ico: string; ferme: boolean; pastille: number; verrou: boolean; bientot?: boolean }

/** Une tuile telle qu'elle s'affiche aujourd'hui : verrou, compteur et ligne vivante repris des écrans actuels. */
function vueTuile(t: TuileRubrique, modes: Map<string, { detail: string; verrou?: string; pastille?: number }>): VueTuile {
  const c = S.collection, base = { id: t.id, titre: t.titre, ligne: echap(t.ligne), ico: t.ico, ferme: !!t.bientot, pastille: 0, verrou: false };
  if (t.bientot) return { ...base, bientot: true };
  const cible = lireCible(t.cible);
  if (cible.type === 'adresse') {
    if (t.id === 'collection') return { ...base, ligne: echap(t.ligne.replace('{n}', String(Object.values(c.exemplaires).filter((n) => n > 0).length))) };
    const m = modes.get(cible.adresse);
    // Le verrou de l'écran actuel (quête, niveau du club) : la tuile reste visible, éteinte, avec sa condition.
    if (m?.verrou) return { ...base, ligne: `${icone('cadenas', 'pt-na-cadenas')}${echap(m.verrou)}`, ferme: true, verrou: true };
    if (m) return { ...base, ligne: m.detail || base.ligne, pastille: m.pastille ?? 0 };
    if (t.id === 'recompenses') { const n = c.aOuvrir.length; return { ...base, ligne: n ? `${n} à ouvrir` : 'Rien à ouvrir pour l’instant', pastille: n }; }
    return base;
  }
  if (cible.action === 'defi') {
    const d = resumeDefiJour();
    if (d.etat === 'fait') return { ...base, ligne: echap(P.aventure.defiFait), ferme: true };
    if (d.etat === 'ferme') return { ...base, ligne: echap(P.aventure.defiFerme), ferme: true };
    return { ...base, ligne: `Contre ${echap(d.adversaire)}${d.essais ? ` · essai ${d.essais + 1}` : ''}` };
  }
  if (cible.action === 'cadeau') {
    const dispo = recompenseDisponible(c, jourDe());
    return { ...base, ligne: dispo ? base.ligne : 'Déjà récupéré aujourd’hui', ferme: !dispo, pastille: dispo ? 1 : 0 };
  }
  if (cible.action === 'nouveautes') return { ...base, pastille: majsNonVues().length };
  if (cible.action === 'compte' && compteActuel()) return { ...base, ligne: 'Compte connecté · ta progression est sauvegardée' };
  return base;
}

// Où était le joueur dans chaque rubrique (la tuile touchée, la position de lecture) : rendus au retour.
const souvenir = new Map<string, { tuile: string; haut: number }>();

/** L'écran d'une rubrique (« #rubrique-cartes »…) : ses tuiles, chacune vers un écran actuel du jeu. */
export function ecranRubrique(h: string, lesAlertes: Alerte[] = []): void {
  const r = rubriqueDe(h);
  if (!r) return ouvrirMenuPrincipal();
  const c = S.collection;
  const modes = new Map(modesDeCartes().flatMap((g) => g.entrees).map((m) => [m.href, m] as const));
  const vues = r.tuiles.map((t) => vueTuile(t, modes));
  const fondRubrique = fondDe(r.adresse);
  // Dans le Profil : ce que l'ancien bandeau « En direct » proposait et qui n'a pas sa tuile (installer le jeu, le compte).
  const aFaire = r.id === 'profil' ? lesAlertes.filter((x) => x.cle === 'installer' || x.cle === 'creer' || x.cle === 'retrouver') : [];
  app.innerHTML = `<main class="pt-menu pt-ecran pt-na pt-na-rubrique pt-na-r-${r.id}"${fondRubrique ? ` style="--pt-fond:url(${IMG}ui/fonds/${fondRubrique}.webp)"` : ''} aria-label="${echap(r.titre)}">
    <header class="pt-entete pt-na-entete">
      <button type="button" class="pt-na-retour" data-na="menu" aria-label="${echap(r.id === 'profil' ? (c.coach || r.titre) : r.titre)} : retour au menu principal">${SVG.retour}<span class="pt-titre">${echap(r.id === 'profil' ? (c.coach || r.titre) : r.titre)}</span></button>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${c.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-na-defile" data-na-defile>
      ${aFaire.length ? `<ul class="pt-na-afaire" aria-label="${echap(T.aFaire)}">${aFaire.map((x, i) => `<li><button type="button" data-na-afaire="${i}"><i aria-hidden="true"></i><span>${x.html}</span></button></li>`).join('')}</ul>` : ''}
      <div class="pt-na-grille">
        ${vues.map((v) => `<button type="button" class="pt-na-tuile${v.verrou ? ' verrou' : ''}${v.bientot ? ' bientot' : ''}" data-tuile="${v.id}"${v.ferme ? ' disabled' : ''}>
          ${icone(v.ico, 'pt-na-ico')}
          <span><b class="pt-titre">${echap(v.titre)}</b><small>${v.ligne}</small></span>
          ${v.pastille ? `<i class="pt-na-pastille">${v.pastille > 9 ? '9+' : v.pastille}</i>` : ''}${v.bientot ? `<em class="pt-na-bientot">${echap(T.bientot)}</em>` : v.ferme ? '' : SVG.chevron}
        </button>`).join('')}
      </div>
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-na-rubrique')!;
  const defile = page.querySelector<HTMLElement>('[data-na-defile]')!;
  page.querySelector('[data-na="menu"]')!.addEventListener('click', () => { jouer('clic'); souvenir.delete(r.adresse); ouvrirMenuPrincipal(); });
  page.querySelectorAll<HTMLElement>('[data-na-afaire]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); aFaire[Number(b.dataset.naAfaire)]?.faire(); }));
  page.querySelectorAll<HTMLButtonElement>('[data-tuile]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = r.tuiles.find((x) => x.id === b.dataset.tuile);
    if (!t || b.disabled) return;
    jouer('clic');
    souvenir.set(r.adresse, { tuile: t.id, haut: defile.scrollTop });
    ouvrirTuile(r, t);
  }));
  coucherEcran(page);
  // Le retour : la même position de lecture et le focus sur la tuile touchée (navigation au clavier, lecteur d'écran).
  const s = souvenir.get(r.adresse);
  if (s) {
    defile.scrollTop = s.haut;
    page.querySelector<HTMLElement>(`[data-tuile="${s.tuile}"]`)?.focus({ preventScroll: true });
  }
}

/** Ce que fait une tuile : ouvrir l'écran actuel, ou la même fonction que l'écran actuel lance. */
function ouvrirTuile(r: Rubrique, t: TuileRubrique): void {
  const retour = () => allerA(r.adresse);
  const cible = lireCible(t.cible);
  if (cible.type === 'adresse') { location.hash = cible.adresse; return; }
  switch (cible.action) {
    case 'solo': return ouvrirTapisLibre('libre', undefined, retour);
    case 'cocoach': return ouvrirTapisLibre('libre', undefined, retour, { court: false, fini: retour }); // comme l'écran Tapis Libre
    case 'partenaire': return ecranSalonTapisLibre(retour);
    case 'plage': return ouvrirDuelPlage(choisirParmi(creerHasard(nouvelleGraine()), Object.keys(REGLES.combat3d.duel.plageMonde)), retour); // comme l'écran Aventure
    case 'classe': {
      // L'écran des salles, à la hauteur du combat classé : aucune recherche ne part toute seule (01-Navigation.md).
      window.addEventListener('hashchange', () => setTimeout(() => app.querySelector('.bloc.trouver')?.scrollIntoView({ block: 'start' }), 0), { once: true });
      location.hash = '#amis';
      return;
    }
    case 'defi': return lancerDefiJour();
    case 'nexus': return arriverAuNexus();
    case 'cadeau': return reclamerQuotidien();
    case 'nouveautes': {
      const aLire = majsNonVues();
      noterMajsVues();
      fenetreNouveautes(aLire.length ? aLire : NOUVEAUTES.slice(0, 3), 'Les dernières nouveautés');
      return;
    }
    case 'compte': return fenetreCompte();
    case 'ancien': choisirAccueilNouveau(false); return ouvrirMenuPrincipal();
  }
}
