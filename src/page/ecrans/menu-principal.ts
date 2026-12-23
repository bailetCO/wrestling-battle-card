// Le menu principal « Prime Time » (Corentin, 17/12/2026 ; guide de style § 10 ; plan : docs/monde-ouvert/plan-menu-principal.md).
// Le seul menu du jeu : on y arrive à chaque ouverture, et « Menu principal » (la Pause de chaque mode) y ramène toujours.
// Un seul écran à la fois : le monde est arrêté derrière (navigation.ts, sortirDuMonde). Tenu debout, il se couche d'un
// quart de tour, comme le Tapis Libre. Textes, tuiles et images : REGLES.primeTime ; règles : src/moteur/menu-principal.ts.
import { monBadge } from './tag-club';
import { tempsRestant } from '../pass';
import { REGLES, FIN_SBH, FIN_USA, cheminImage, imageTuile, menuCouche, vueAventure, missionPrincipale, vueTraces, nbJouables } from '../../moteur';
import { NOUVEAUTES } from '../nouveautes';
import { oublierDepuisHall } from '../retour-hall';
import { jouer } from '../son';
import { tracesDe } from '../traces';
import { fenetreNouveautes, majsNonVues, noterMajsVues } from './beta';
import { DIVISIONS } from '../classement';
import { S, app, echap } from './commun';
import { adminConnu } from '../admin';
import { lirePhotosEnAttente } from '../photos';
import { resumeDefiJour } from './defi-jour';
import { reprendreAventure } from './monde';
import { chiffresConnus, chiffresEnLigne } from '../en-ligne-chiffres';
import { nombreEnLigne, type ChiffresEnLigne } from '../../moteur/menu-principal';
import { ouvrirTapisLibre } from './tapis-libre';
import { fenetreJarvis } from './avis';
import { visageJarvis } from '../support';
import { pastilleChat } from '../chat-general';
import { verifierMiseAJour } from '../mise-a-jour';
import { rafraichirEnAttente } from '../rafraichir';
import { majPeriode } from '../classement';
import { enPriseEnMain } from '../prise-en-main';
import { compteActuel } from '../compte';
import { recompenseDisponible } from '../quotidien';
import { jourDe } from '../club';
import { histoire, quete, recompenseClub } from './progression';
import { annoncerDeblocages } from './deblocage';
import { sessionLigne } from './amis';
import { reprendreSession } from './abandon-classe';
import { texteReprise } from '../engagement';
import { bandeauCompte, etatSynchro, fenetreCompte, rechargerProgression } from './compte';
import { reclamerQuotidien } from './quotidien';
import { fenetreInstaller, jeuInstalle } from './beta';
import { accueilNouveauActif } from '../accueil-option';
import { ecranAccueilNouveau } from './accueil-nouveau';

const P = REGLES.primeTime, T = P.textes;
const IMG = import.meta.env?.BASE_URL ?? './';
const fond = (nom: string) => `url(${IMG}${cheminImage(nom)})`;

/** La seule porte vers le menu principal : la Pause de chaque mode, la fin d'un mode, la sous-page des modes de cartes. */
export function ouvrirMenuPrincipal(): void {
  oublierDepuisHall(); // « Menu principal » ne ramène jamais au Hall
  if (location.hash === P.adresse) window.dispatchEvent(new HashChangeEvent('hashchange')); // déjà là : on redessine
  else location.hash = P.adresse;
}

/** « Retour » : la page d'avant (règle de navigation.ts), même si l'adresse est déjà vide. */
export function revenir(): void {
  if (location.hash === '' || location.hash === '#') window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = '#';
}

/** L'aventure telle que la tuile la montre : le chapitre, la mission en cours et son avancement. */
export function aventure() {
  const c = S.collection, t = tracesDe(c);
  const v = vueTraces(t);
  const neuve = (t.mission ?? 0) === 0 && (t.pas ?? 0) === 0;
  const vue = vueAventure(v ? v.n : (t.mission ?? 0) + 1, FIN_SBH, FIN_USA, neuve);
  const m = missionPrincipale({ victoires: c.victoires, histoire: null, traces: v });
  const titre = v?.titre ?? m.titre;
  const phrase = [vue.numero && vue.total ? T.missionSur.replace('{n}', String(vue.numero)).replace('{total}', String(vue.total)) : '', v?.objectif ?? m.texte].filter(Boolean).join(' ');
  return { ...vue, titre, phrase };
}

const nbCartes = () => Object.values(S.collection.exemplaires).filter((n) => n > 0).length;

function ligneTuile(id: string): string {
  const c = S.collection;
  if (id === 'collection') return T.collection.replace('{n}', String(nbCartes()));
  if (id === 'boutique') return T.boutiquePass.replace('{n}', String(c.dollars ?? 0)).replace('{reste}', tempsRestant().split(' ').slice(0, 2).join(' '));
  if (id === 'evenements') {
    const d = resumeDefiJour();
    return d.etat === 'neuf' || d.etat === 'encours' ? `Défi du jour · ${d.adversaire}` : T.evenementsAucun;
  }
  if (id === 'luttes') return T.luttes.replace('{n}', String(REGLES.primeTime.luttes.liste.length)).replace('{j}', String(nbJouables(S.collection.luttesOuvertes ?? [])));
  return '';
}

// Ce que l'ancien accueil du jeu de cartes disait dans son bandeau (17/12/2026, étape 2 : il n'existe plus), par ordre
// d'importance : le combat entre amis à reprendre, la progression pas chargée, le cadeau du jour, les récompenses à ouvrir,
// installer le jeu, créer un compte, retrouver un compte. Les deux premiers passent en tête du bandeau « En direct ».
// `cle` (lot A, 23/12/2026) : le nouvel accueil met la reprise et le rechargement en tête, les autres dans le Profil.
export interface Alerte { cle: 'reprise' | 'recharger' | 'cadeau' | 'recompenses' | 'installer' | 'creer' | 'retrouver'; html: string; faire: () => void }
/** Tous les messages qui attendent un geste, par ordre d'importance (l'ancien accueil en montre deux). */
export function toutesLesAlertes(): Alerte[] {
  const c = S.collection, session = sessionLigne(), n = c.aOuvrir.length;
  const liste: (Alerte | null)[] = [
    // F4 bis (J3) : un combat classé se reprend pendant REGLES.classement.repriseClasseMin minutes (le temps qui reste est affiché).
    session ? { cle: 'reprise', html: `${echap(texteReprise(session, Date.now()))} : <b>Reprendre</b>`, faire: () => reprendreSession() } : null,
    compteActuel() && etatSynchro === 'echec' ? { cle: 'recharger', html: 'Ta progression n’a pas pu être chargée : <b>Recharger</b>', faire: () => void rechargerProgression() } : null,
    recompenseDisponible(c, jourDe()) ? { cle: 'cadeau', html: 'Cadeau du jour : <b>à prendre</b>', faire: () => reclamerQuotidien() } : null,
    n ? { cle: 'recompenses', html: `<b>${n} récompense${n > 1 ? 's' : ''}</b> à ouvrir`, faire: () => { location.hash = '#recompenses'; } } : null,
    c.priseEnMain === 0 && !jeuInstalle() ? { cle: 'installer', html: '<b>Installer le jeu</b> sur ton téléphone', faire: () => fenetreInstaller() } : null,
    bandeauCompte() ? { cle: 'creer', html: 'Ne perds jamais ta collection : <b>crée ton compte</b>', faire: () => fenetreCompte() } : null,
    compteActuel() ? null : { cle: 'retrouver', html: 'Déjà un compte ? <b>Récupérer ma progression</b>', faire: () => fenetreCompte('', true) },
  ];
  return liste.filter((x): x is Alerte => !!x);
}
const alertes = (): Alerte[] => toutesLesAlertes().slice(0, 2);

/** Les petites tâches que l'ancien accueil lançait à chaque passage (mise à jour, saison, club, histoire, quêtes). */
function entretien(): void {
  void verifierMiseAJour(() => (S.mode === 'ligne' ? 'enLigne' : 'libre'));
  rafraichirEnAttente(); // fenêtre « Rafraîchir » restée en attente pendant un combat en ligne
  majPeriode(S.collection);
  recompenseClub();
  histoire({ type: 'etat' });
  quete({ type: 'etat' });
  // Un mode qui vient de s'ouvrir : l'écran « Débloqué ! » (après les bulles et dialogues).
  setTimeout(() => { if (!enPriseEnMain(S.collection) && location.hash === P.adresse) annoncerDeblocages(); }, 700);
}

export function ecranMenuPrincipal(): void {
  entretien();
  // Le nouvel accueil (lot A, 23/12/2026), seulement s'il est allumé sur cet appareil : éteint par défaut, ce menu-ci reste.
  if (accueilNouveauActif()) return ecranAccueilNouveau(toutesLesAlertes());
  const c = S.collection, a = aventure();
  const lesAlertes = alertes();
  const div = DIVISIONS[c.classement.division];
  const defi = resumeDefiJour();
  const neuves = majsNonVues().length > 0;
  const nouvelles = [
    defi.etat === 'neuf' || defi.etat === 'encours' ? `Défi du jour : <b>${echap(defi.adversaire)}</b>` : '',
    div ? `${echap(div.nom)} · <b>${c.classement.points} pts</b>` : '',
    `${echap(a.chapitre)}${a.numero ? ` · mission <b>${a.numero}</b>` : ''}`,
  ].filter(Boolean);
  app.innerHTML = `<main class="pt-menu pt-ecran pt-menu-principal" style="--pt-fond:${fond(P.fond)}" aria-label="Menu principal">
    <header class="pt-entete">
      <span class="pt-titre pt-logo">WBC<i>.</i></span><span class="pt-marque">${echap(T.marque)}</span>
      <span class="pt-vide"></span>
      ${htmlAdmin()}${htmlJarvis()}
      <a class="pt-coach" href="${REGLES.primeTime.lutteur.adresse}" aria-label="${echap(REGLES.primeTime.lutteur.titre)}"><i>${echap((c.coach ?? '?').slice(0, 1).toUpperCase())}</i>${monBadge()}${echap(c.coach ?? '')}</a>
      <span class="pt-pieces">${c.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-grille pt-grille-tapis">
      <section class="pt-tuile-image pt-tapis" style="--pt-img:${fond(imageTuile('tapis', jourDe()))}" aria-label="${echap(T.tapisTitre)}">
        <div class="pt-etiquettes"><span class="pt-vif">${echap(T.tapisEtiquette)}</span><span>${echap(T.tapisDefaut)}</span></div>
        <h1 class="pt-titre pt-mission">${echap(T.tapisTitre)}</h1>
        <p class="pt-phrase">${echap(T.tapisPhrase)}</p>
        <div class="pt-ligne-action">
          <button type="button" class="pt-titre pt-vif-bouton" data-pt="tapis">${echap(T.lutter)} ▸</button>
          <button type="button" class="pt-lien-modes" data-pt="tapis-ecran">${echap(REGLES.primeTime.tapis.lienMenu)} ▸</button>
        </div>
      </section>
      <div class="pt-milieu">
        <section class="pt-tuile-image pt-aventure" style="--pt-img:${fond(imageTuile('aventure', jourDe()))}" aria-label="${echap(T.aventure)}">
          <div class="pt-etiquettes"><span>${echap(T.aventure)}</span><span>${echap(a.chapitre)}</span></div>
          <h2 class="pt-titre pt-mission">${echap(a.titre)}</h2>
          <div class="pt-ligne-action">
            <button type="button" class="pt-titre pt-contour-bouton" data-pt="aventure">${echap(a.neuve ? T.commencer : T.reprendre)} ▸</button>
            ${a.neuve ? '' : `<span class="pt-barre" aria-hidden="true"><i style="width:${a.avancement}%"></i></span><span class="pt-pourcent">${a.avancement} %</span>`}
            <button type="button" class="pt-lien-modes" data-pt="modes">${echap(T.tousModes)}</button>
          </div>
        </section>
        <section class="pt-tuile-image pt-enligne" style="--pt-img:${fond(imageTuile('enLigne', jourDe()))}" aria-label="En ligne">
          <div class="pt-direct-ligne"><span class="pt-point"></span>${echap(T.enLigne)}</div>
          <h2 class="pt-titre">${T.enLigneTitre.replace('&', '&amp;')}</h2>
          <div class="pt-chiffres" data-pt-chiffres>
            <div><b class="pt-titre">${c.classement.points}</b><small>points classés</small></div>
            <div><b class="pt-titre pt-vert">${echap(div?.nom ?? '—')}</b><small>ta division</small></div>
          </div>
        </section>
      </div>
      <nav class="pt-tuiles" aria-label="Luttes du monde, collection, boutique, événements">
        ${P.tuiles.map((t, i) => `<button type="button" class="pt-tuile${t.id === 'luttes' ? ' pt-tuile-neuve' : ''}" data-tuile="${t.id}" style="--pt-img:${fond(imageTuile(t.id, jourDe()))}">
          <span class="pt-titre pt-num">${String(i + 1).padStart(2, '0')}</span>
          <span><b class="pt-titre">${echap(t.titre)}</b><small>${echap(ligneTuile(t.id))}</small></span>
        </button>`).join('')}
      </nav>
    </div>
    <footer class="pt-bandeau">
      <span class="pt-titre pt-bloc-direct">${echap(T.direct)}</span>
      <div class="pt-nouvelles">${lesAlertes.map((x, i) => `<button type="button" class="pt-alerte" data-alerte="${i}"><i></i>${x.html}</button>`).join('')}${nouvelles.map((n) => `<span>${n}</span>`).join('')}</div>
      <nav class="pt-liens" aria-label="Plus">
        <button type="button" data-pt="classements">${echap(T.classements)}</button>
        <button type="button" data-pt="nouveautes">${echap(T.nouveautes)}${neuves ? '<i aria-label="nouveau"></i>' : ''}</button>
        <button type="button" data-pt="reglages">${echap(T.reglages)}</button>
      </nav>
    </footer>
  </main>`;
  const menu = app.querySelector<HTMLElement>('.pt-menu')!;
  brancher(menu, lesAlertes);
  coucherEcran(menu);
  photosAdmin(menu);
}

// JARVIS (Corentin, 17/12/2026) : sur le menu, plus de bouton flottant qui couvre les tuiles ; il prend sa place dans
// l'en-tête, comme un invité du plateau : son visage, son nom, « Aide · signaler », et le point rouge des messages du chat.
// La gélule « Admin » (Corentin, 18/12/2026 : le tableau de bord avait perdu sa place visible avec l'ancien accueil) :
// seulement pour l'administrateur reconnu sur ce téléphone ; le nombre de photos à vérifier arrive après coup.
export function htmlAdmin(): string {
  if (!adminConnu()) return '';
  return `<a class="pt-jarvis pt-admin" href="#tableau" aria-label="${echap(T.adminDetail)}">
    <span><b class="pt-titre">${echap(T.admin)}</b><small data-pt-admin>${echap(T.adminDetail)}</small></span>
  </a>`;
}
export function photosAdmin(page: HTMLElement): void {
  if (!adminConnu()) return;
  void lirePhotosEnAttente().then((l) => {
    const el = page.querySelector<HTMLElement>('[data-pt-admin]');
    if (!l.length || !el?.isConnected) return;
    el.textContent = nombreEnLigne(T.adminPhotos, l.length);
    el.insertAdjacentHTML('afterend', `<i>${l.length > 9 ? '9+' : l.length}</i>`);
  }).catch(() => {});
}

export function htmlJarvis(): string {
  const n = pastilleChat();
  return `<button type="button" class="pt-jarvis" data-pt="jarvis" aria-label="JARVIS : aide, questions et signaler un problème${n ? ` (${n} nouveaux messages)` : ''}">
    <img src="${IMG}${visageJarvis('sourire')}" alt="" draggable="false">
    <span><b class="pt-titre">JARVIS</b><small>${echap(T.jarvis)}</small></span>${n ? `<i>${n > 9 ? '9+' : n}</i>` : ''}
  </button>`;
}

function brancher(menu: HTMLElement, lesAlertes: Alerte[]): void {
  const sur = (q: string, f: () => void) => menu.querySelector(`[data-pt="${q}"]`)?.addEventListener('click', () => { jouer('clic'); f(); });
  sur('tapis', () => ouvrirTapisLibre('libre', undefined, ouvrirMenuPrincipal));
  // « Entraînement et défis ▸ », ou toucher la grande tuile ailleurs que sur ses boutons : l'écran Tapis Libre (4 cartes).
  sur('tapis-ecran', () => { location.hash = REGLES.primeTime.tapis.adresse; });
  menu.querySelector('.pt-tapis')?.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) { jouer('clic'); location.hash = REGLES.primeTime.tapis.adresse; } });
  sur('aventure', () => reprendreAventure());
  sur('modes', () => { location.hash = P.aventure.adresse; });
  // Toucher la grande tuile ailleurs que sur ses boutons : l'écran Aventure (tous les modes).
  menu.querySelector('.pt-aventure')?.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) { jouer('clic'); location.hash = P.aventure.adresse; } });
  sur('enligne', () => { location.hash = P.enLigne.adresse; });
  // Toucher la tuile En ligne ailleurs que sur son bouton : l'écran En ligne aussi.
  menu.querySelector('.pt-enligne')?.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) { jouer('clic'); location.hash = P.enLigne.adresse; } });
  // Les chiffres vivants (joueurs et amis en ligne) remplacent les points quand le serveur répond.
  const poserChiffres = (x: ChiffresEnLigne | null) => {
    const z = menu.querySelector<HTMLElement>('[data-pt-chiffres]');
    if (!z || !menu.isConnected || !x || !x.joueurs) return;
    z.innerHTML = `<div><b class="pt-titre">${x.joueurs}</b><small>${echap(nombreEnLigne(P.enLigne.joueurs, x.joueurs).replace(/^\d+ /, ''))}</small></div>
      <div><b class="pt-titre pt-vert">${x.amis}</b><small>${echap(T.amisEnLigne)}</small></div>`;
  };
  poserChiffres(chiffresConnus());
  void chiffresEnLigne().then(poserChiffres);
  sur('classements', () => { location.hash = '#classement'; });
  sur('nouveautes', () => {
    const aLire = majsNonVues();
    noterMajsVues();
    fenetreNouveautes(aLire.length ? aLire : NOUVEAUTES.slice(0, 3), 'Les dernières nouveautés');
    menu.querySelector('.pt-liens i')?.remove();
  });
  sur('reglages', () => { location.hash = P.reglagesEcran.adresse; }); // l'écran Réglages en onglets (19/12/2026)
  sur('jarvis', () => fenetreJarvis());
  menu.querySelectorAll<HTMLElement>('[data-alerte]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); lesAlertes[Number(b.dataset.alerte)]?.faire(); }));
  menu.querySelectorAll<HTMLElement>('[data-tuile]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    const t = P.tuiles.find((x) => x.id === b.dataset.tuile);
    if (!t) return;
    if (t.ecran) location.hash = t.ecran;
  }));
}

// Téléphone tenu debout : le menu se couche d'un quart de tour (comme le Tapis Libre) ; les fenêtres posées dessus suivent
// (prime-time.css, html.pt-couche). Tout se défait dès que le menu quitte l'écran.
let veille: MutationObserver | null = null;
let defaireCouche: (() => void) | null = null; // l'écoute de l'écran couché précédent (étape D : les anciens écrans habillés)
/** Couche l'écran Prime Time `menu` (classe .pt-ecran) quand le téléphone est debout ; tout se défait quand il quitte l'écran. */
export function coucherEcran(menu: HTMLElement): void {
  defaireCouche?.(); defaireCouche = null;
  const html = document.documentElement;
  const orienter = () => {
    const L = document.documentElement.clientWidth, H = window.innerHeight;
    const couche = menuCouche(L, H);
    html.classList.toggle('pt-couche', couche);
    menu.classList.toggle('pt-couche', couche);
    menu.style.width = couche ? `${H}px` : '';
    menu.style.height = couche ? `${L}px` : '';
    menu.style.transform = couche ? `translateX(${L}px) rotate(90deg)` : '';
  };
  html.classList.add('pt-ouvert');
  orienter();
  window.addEventListener('resize', orienter);
  defaireCouche = () => window.removeEventListener('resize', orienter);
  veille?.disconnect();
  veille = new MutationObserver(() => {
    if (menu.isConnected) return;
    veille?.disconnect(); veille = null;
    window.removeEventListener('resize', orienter); defaireCouche = null;
    if (!app.querySelector('.pt-ecran')) html.classList.remove('pt-ouvert', 'pt-couche');
  });
  veille.observe(app, { childList: true });
}
