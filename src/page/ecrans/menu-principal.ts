// Le menu principal « Prime Time » (Corentin, 17/12/2026 ; guide de style § 10 ; plan : docs/monde-ouvert/plan-menu-principal.md).
// Le seul menu du jeu : on y arrive à chaque ouverture, et « Menu principal » (la Pause de chaque mode) y ramène toujours.
// Un seul écran à la fois : le monde est arrêté derrière (navigation.ts, sortirDuMonde). Tenu debout, il se couche d'un
// quart de tour, comme le Tapis Libre. Textes, tuiles et images : REGLES.primeTime ; règles : src/moteur/menu-principal.ts.
import { REGLES, FIN_SBH, FIN_USA, menuCouche, vueAventure, missionPrincipale, vueTraces } from '../../moteur';
import { NOUVEAUTES } from '../nouveautes';
import { oublierDepuisHall } from '../retour-hall';
import { jouer } from '../son';
import { tracesDe } from '../traces';
import { fenetreNouveautes, majsNonVues, noterMajsVues } from './beta';
import { DIVISIONS } from '../classement';
import { S, app, echap } from './commun';
import { resumeDefiJour } from './defi-jour';
import { arriverAuNexus, reprendreAventure } from './monde';
import { ouvrirReglages } from '../pause';
import { ouvrirTapisLibre } from './tapis-libre';
import { fenetreJarvis } from './avis';
import { visageJarvis } from '../support';
import { pastilleChat } from '../chat-general';

const P = REGLES.primeTime, T = P.textes;
const IMG = import.meta.env?.BASE_URL ?? './';
const fond = (nom: string) => `url(${IMG}ui/fonds/${nom}.webp)`;

/** La seule porte vers le menu principal : la Pause de chaque mode, la fin d'un mode, la sous-page des modes de cartes. */
export function ouvrirMenuPrincipal(): void {
  oublierDepuisHall(); // « Menu principal » ne ramène jamais au Hall
  if (location.hash === P.adresse) window.dispatchEvent(new HashChangeEvent('hashchange')); // déjà là : on redessine
  else location.hash = P.adresse;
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
  if (id === 'boutique') return T.boutique.replace('{n}', String(c.dollars ?? 0));
  if (id === 'evenements') {
    const d = resumeDefiJour();
    return d.etat === 'neuf' || d.etat === 'encours' ? `Défi du jour · ${d.adversaire}` : T.evenementsAucun;
  }
  return T.entrainement;
}

export function ecranMenuPrincipal(): void {
  const c = S.collection, a = aventure();
  const div = DIVISIONS[c.classement.division];
  const defi = resumeDefiJour();
  const neuves = majsNonVues().length > 0;
  const nouvelles = [
    defi.etat === 'neuf' || defi.etat === 'encours' ? `Défi du jour : <b>${echap(defi.adversaire)}</b>` : '',
    div ? `${echap(div.nom)} · <b>${c.classement.points} pts</b>` : '',
    `${echap(a.chapitre)}${a.numero ? ` · mission <b>${a.numero}</b>` : ''}`,
  ].filter(Boolean);
  app.innerHTML = `<main class="pt-menu pt-ecran" aria-label="Menu principal">
    <header class="pt-entete">
      <span class="pt-titre pt-logo">WBC<i>.</i></span><span class="pt-marque">${echap(T.marque)}</span>
      <span class="pt-vide"></span>
      ${htmlJarvis()}
      <a class="pt-coach" href="#profil" aria-label="Mon profil"><i>${echap((c.coach ?? '?').slice(0, 1).toUpperCase())}</i>${echap(c.coach ?? '')}</a>
      <span class="pt-pieces">${c.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-grille">
      <section class="pt-tuile-image pt-aventure" style="--pt-img:${fond(P.images.aventure)}" aria-label="${echap(T.aventure)}">
        <div class="pt-etiquettes"><span class="pt-vif">${echap(T.aventure)}</span><span>${echap(a.chapitre)}</span></div>
        <h1 class="pt-titre pt-mission">${echap(a.titre)}</h1>
        <p class="pt-phrase">${echap(a.phrase)}</p>
        <div class="pt-ligne-action">
          <button type="button" class="pt-titre pt-vif-bouton" data-pt="aventure">${echap(a.neuve ? T.commencer : T.reprendre)} ▸</button>
          ${a.neuve ? '' : `<span class="pt-barre" aria-hidden="true"><i style="width:${a.avancement}%"></i></span><span class="pt-pourcent">${a.avancement} %</span>`}
          <button type="button" class="pt-lien-modes" data-pt="modes">${echap(T.tousModes)}</button>
        </div>
      </section>
      <section class="pt-tuile-image pt-enligne" style="--pt-img:${fond(P.images.enLigne)}" aria-label="En ligne">
        <div class="pt-direct-ligne"><span class="pt-point"></span>${echap(T.enLigne)}</div>
        <h2 class="pt-titre">${T.enLigneTitre.replace('&', '&amp;')}</h2>
        <div class="pt-chiffres">
          <div><b class="pt-titre">${c.classement.points}</b><small>points classés</small></div>
          <div><b class="pt-titre pt-vert">${echap(div?.nom ?? '—')}</b><small>ta division</small></div>
        </div>
        <button type="button" class="pt-titre pt-contour-bouton" data-pt="enligne">${echap(T.jouerEnLigne)}</button>
      </section>
      <nav class="pt-tuiles" aria-label="Collection, boutique, événements, entraînement">
        ${P.tuiles.map((t, i) => `<button type="button" class="pt-tuile" data-tuile="${t.id}" style="--pt-img:${fond(P.images[t.id])}">
          <span class="pt-titre pt-num">${String(i + 1).padStart(2, '0')}</span>
          <span><b class="pt-titre">${echap(t.titre)}</b><small>${echap(ligneTuile(t.id))}</small></span>
        </button>`).join('')}
      </nav>
    </div>
    <footer class="pt-bandeau">
      <span class="pt-titre pt-bloc-direct">${echap(T.direct)}</span>
      <div class="pt-nouvelles">${nouvelles.map((n) => `<span>${n}</span>`).join('')}</div>
      <nav class="pt-liens" aria-label="Plus">
        <button type="button" data-pt="cartes">${echap(T.cartes)}</button>
        <button type="button" data-pt="classements">${echap(T.classements)}</button>
        <button type="button" data-pt="nouveautes">${echap(T.nouveautes)}${neuves ? '<i aria-label="nouveau"></i>' : ''}</button>
        <button type="button" data-pt="reglages">${echap(T.reglages)}</button>
      </nav>
    </footer>
  </main>`;
  const menu = app.querySelector<HTMLElement>('.pt-menu')!;
  brancher(menu);
  coucherEcran(menu);
}

// JARVIS (Corentin, 17/12/2026) : sur le menu, plus de bouton flottant qui couvre les tuiles ; il prend sa place dans
// l'en-tête, comme un invité du plateau : son visage, son nom, « Aide · signaler », et le point rouge des messages du chat.
function htmlJarvis(): string {
  const n = pastilleChat();
  return `<button type="button" class="pt-jarvis" data-pt="jarvis" aria-label="JARVIS : aide, questions et signaler un problème${n ? ` (${n} nouveaux messages)` : ''}">
    <img src="${IMG}${visageJarvis('sourire')}" alt="" draggable="false">
    <span><b class="pt-titre">JARVIS</b><small>${echap(T.jarvis)}</small></span>${n ? `<i>${n > 9 ? '9+' : n}</i>` : ''}
  </button>`;
}

function brancher(menu: HTMLElement): void {
  const sur = (q: string, f: () => void) => menu.querySelector(`[data-pt="${q}"]`)?.addEventListener('click', () => { jouer('clic'); f(); });
  sur('aventure', () => reprendreAventure());
  sur('modes', () => { location.hash = P.aventure.adresse; });
  // Toucher la grande tuile ailleurs que sur ses boutons : l'écran Aventure (tous les modes).
  menu.querySelector('.pt-aventure')?.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) { jouer('clic'); location.hash = P.aventure.adresse; } });
  sur('enligne', () => arriverAuNexus());
  sur('cartes', () => { location.hash = P.cartes; });
  sur('classements', () => { location.hash = '#classement'; });
  sur('nouveautes', () => {
    const aLire = majsNonVues();
    noterMajsVues();
    fenetreNouveautes(aLire.length ? aLire : NOUVEAUTES.slice(0, 3), 'Les dernières nouveautés');
    menu.querySelector('.pt-liens i')?.remove();
  });
  sur('reglages', () => ouvrirReglages());
  sur('jarvis', () => fenetreJarvis());
  menu.querySelectorAll<HTMLElement>('[data-tuile]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    const t = P.tuiles.find((x) => x.id === b.dataset.tuile);
    if (!t) return;
    if (t.action === 'tapis') ouvrirTapisLibre('libre', undefined, ouvrirMenuPrincipal);
    else if (t.ecran) location.hash = t.ecran;
  }));
}

// Téléphone tenu debout : le menu se couche d'un quart de tour (comme le Tapis Libre) ; les fenêtres posées dessus suivent
// (prime-time.css, html.pt-couche). Tout se défait dès que le menu quitte l'écran.
let veille: MutationObserver | null = null;
/** Couche l'écran Prime Time `menu` (classe .pt-ecran) quand le téléphone est debout ; tout se défait quand il quitte l'écran. */
export function coucherEcran(menu: HTMLElement): void {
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
  veille?.disconnect();
  veille = new MutationObserver(() => {
    if (menu.isConnected) return;
    veille?.disconnect(); veille = null;
    window.removeEventListener('resize', orienter);
    if (!app.querySelector('.pt-ecran')) html.classList.remove('pt-ouvert', 'pt-couche');
  });
  veille.observe(app, { childList: true });
}
