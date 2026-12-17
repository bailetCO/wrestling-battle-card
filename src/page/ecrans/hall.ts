// Le Hall d'accueil, l'aéroport WBC (Corentin, 10/12/2026 ; règles : src/moteur/hall.ts, chiffres : REGLES.hall).
// Le point d'accueil du jeu : les annonces officielles, les mises à jour et les modes de jeu (les six aventures).
// Une scène à toucher, sans personnage à déplacer : le hall vu en perspective, trois guichets de chaque côté, le
// panneau des départs suspendu, la baie vitrée sur la mer. Adresse : #hall (plein écran, le monde en 3D est arrêté).
// - Le guichet ouvert (SBH Adventure) : le passeport, la carte d'embarquement à glisser, puis l'Île principale, à
//   côté de l'avion (la piste).
// - Un guichet fermé : sa fiche à la couleur de son enseigne, et JARVIS qui explique.
// - Le panneau et la borne : les annonces du hall (annonces de JARVIS : annonces-chat.ts ; mises à jour :
//   nouveautes.ts ; rien n'est réécrit ici).
// Le décor est dessiné en code. Une illustration déposée dans public/ui/hall/hall.webp le remplace toute seule
// (voir docs/monde-ouvert/decisions-suite.md) ; le jeu continue d'écrire lui-même les enseignes et le panneau.
import {
  AVENTURES, REGLES, aEmbarque, annoncesDuHall, annoncesNonLues, aventure, aventureOuverte, bienvenueHall, carteEmbarquement, conseilHall,
  compteurHall, compteurQuiGrimpe, embarquer, etatGuichet, hallVu, lignePasseport, lireAnnonces, nonLusHall, sansCompteur, texteGuichetFerme, type Aventure,
  porteOnlineOuverte, tuilesOnline, type ChampionnatVu, type ModeOnline,
} from '../../moteur';
import { ANNONCES_BOUTON, ANNONCES_DATEES, imageAnnonce, type AnnonceChat } from '../annonces-chat';
import { NOUVEAUTES, VERSION } from '../nouveautes';
import { versionApercu } from '../canal';
import { jourDe } from '../club';
import { motEquipeDepart } from '../depart-beta';
import { sauver } from '../collection';
import { maintenant } from '../heure';
import { jouer } from '../son';
import { introNavette } from '../or-email';
import { fenetreNouveautes, majsNonVues, noterMajsVues } from './beta';
import { S, app, echap } from './commun';
import { fenetreCompte } from './compte';
import { dessinPicto, picto } from './hall-pictos';
import { arriverParLaPiste, arriverAuNexus, ouvrirDepuisHall } from './monde';
import { accesMonde, majGuichets } from './mondes';
import { aventureSortie, texteGuichetMonde } from '../../moteur';
import { fenetreNotifications } from './notifications';
import { fenetreReglagesSon } from './reglages-son';
import { htmlPasseport } from './sac-passeport';
import { championsPasseport } from '../traces';
import { noterDepuisHall } from '../retour-hall';
import { lancerClasseDirect } from './amis';
import { billetNexus, embarquerNexus, nexusActif } from '../../moteur/nexus';
import { championnatLu, dejaLuChamp, lireChampionnat } from '../championnat-en-ligne';
import { phaseChampionnat } from '../championnat';
import { compteActuel } from '../compte';

const H = REGLES.hall;
const IMG = import.meta.env?.BASE_URL ?? './';
const JARVIS = `${IMG}personnages/jarvis/visage-sourire.webp`;

let couche: HTMLElement | null = null;
// L'illustration du hall (public/ui/hall/hall.webp) : absente tant qu'elle n'est pas déposée, on ne la redemande pas.
let imageAbsente = false;

// ---------- Le compteur « joueurs qui ont testé » ----------
// Lu une seule fois, à l'ouverture de la page, où que le joueur arrive (hall ou monde) : le chiffre glissé dans
// l'adresse par le vrai jeu est gardé sur l'appareil, puis retiré de l'adresse. Aucun appel à un serveur.
function lireCompteur(): number | null {
  const C = H.compteur;
  try {
    const { chiffre, recherche } = sansCompteur(location.search);
    let garde: string | null = null;
    try { garde = localStorage.getItem(C.cle); } catch { /* navigation privée */ }
    const n = compteurHall(chiffre, garde);
    if (n !== null && String(n) !== garde) { try { localStorage.setItem(C.cle, String(n)); } catch { /* navigation privée */ } }
    if (chiffre !== null) history.replaceState(history.state, '', location.pathname + recherche + location.hash);
    return n;
  } catch { return null; }
}
const testeurs = typeof location !== 'undefined' ? lireCompteur() : null;
let compteurGrimpe = false; // la montée ne se joue qu'une fois par ouverture de la page
let minuteurBulle = 0;
const nombre = (n: number) => n.toLocaleString('fr-FR');

/** Le petit afficheur en haut à droite du hall : rien tant qu'aucun chiffre n'est connu. */
function htmlCompteur(): string {
  if (testeurs === null) return '';
  return `<button type="button" class="hall-compteur" data-hall-compteur aria-expanded="false" aria-label="${echap(H.compteur.aria.replace('{n}', nombre(testeurs)))}"><span class="hc-afficheur">${picto('joueurs')}<b>${nombre(testeurs)}</b></span></button>`;
}
function fermerBulleCompteur(): void {
  window.clearTimeout(minuteurBulle);
  couche?.querySelector('.hall-bulle')?.remove();
  couche?.querySelector('[data-hall-compteur]')?.setAttribute('aria-expanded', 'false');
}
function brancherCompteur(): void {
  const b = couche?.querySelector<HTMLElement>('[data-hall-compteur]'), chiffre = b?.querySelector<HTMLElement>('b');
  if (!b || !chiffre || testeurs === null) return;
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    jouer('clic');
    if (b.getAttribute('aria-expanded') === 'true') return fermerBulleCompteur();
    fermerBulleCompteur();
    b.insertAdjacentHTML('beforeend', `<span class="hall-bulle" role="status">${echap(H.compteur.bulle)}</span>`);
    b.setAttribute('aria-expanded', 'true');
    minuteurBulle = window.setTimeout(fermerBulleCompteur, H.compteur.bulleMs);
  });
  // Le chiffre grimpe de 0 à sa valeur, une fois (pas si l'appareil demande moins d'animations).
  if (compteurGrimpe || matchMedia('(prefers-reduced-motion: reduce)').matches) { compteurGrimpe = true; return; }
  compteurGrimpe = true;
  let debut = 0;
  const pas = (t: number) => {
    const ici = couche?.querySelector<HTMLElement>('[data-hall-compteur] b'); // le hall peut s'être redessiné entre-temps
    if (!ici) return;
    // Tant que l'écran de chargement couvre le hall, le chiffre attend à 0 : la montée doit être vue.
    if (document.getElementById('chargement')) { ici.textContent = '0'; requestAnimationFrame(pas); return; }
    debut ||= t;
    const a = (t - debut) / H.compteur.monteeMs;
    ici.textContent = nombre(compteurQuiGrimpe(testeurs, a));
    if (a < 1) requestAnimationFrame(pas);
  };
  chiffre.textContent = '0';
  requestAnimationFrame(pas);
}

// ---------- Le décor (300 × 600, comme la maquette) ----------
// Les murs de côté fuient vers la baie vitrée du fond : `haut` et `bas` donnent le plafond et le sol d'un mur à la
// distance x du bord de l'écran ; `f` : la hauteur sur le mur (0 en haut, 1 au sol).
const MUR = 109, FOND_HAUT = 170, FOND_BAS = 270;
const haut = (x: number) => 102 + (FOND_HAUT - 102) * (x / MUR);
const bas = (x: number) => 356 - (356 - FOND_BAS) * (x / MUR);
const yMur = (x: number, f: number) => haut(x) + f * (bas(x) - haut(x));
// Les trois guichets d'un mur, du plus proche au plus loin (les trois premiers à gauche, les suivants à droite).
const COLONNES: readonly [number, number][] = [[1, 37], [37, 73], [73, 109]];
const n1 = (v: number) => v.toFixed(1);
function quad(x1: number, x2: number, f1: number, f2: number, droite: boolean): string {
  return ([[x1, f1], [x2, f1], [x2, f2], [x1, f2]] as const).map(([x, f]) => `${n1(droite ? 300 - x : x)},${n1(yMur(x, f))}`).join(' ');
}
const placeGuichet = (i: number) => ({ col: COLONNES[i % 3], droite: i >= 3 });

/** Le décor dessiné en code : remplacé par l'illustration quand elle existe. */
function svgDecor(): string {
  const s: string[] = [
    '<svg class="hall-decor" viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">',
    '<defs><linearGradient id="hl-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17396f"/><stop offset="1" stop-color="#0e2a5a"/></linearGradient>',
    '<linearGradient id="hl-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb4ea"/><stop offset="1" stop-color="#bfe9ff"/></linearGradient>',
    '<linearGradient id="hl-dalle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3f7c"/><stop offset="1" stop-color="#0a1a3c"/></linearGradient></defs>',
    '<rect width="300" height="600" fill="#0a1a3c"/>',
    `<polygon points="0,0 300,0 300,102 ${300 - MUR},${FOND_HAUT} ${MUR},${FOND_HAUT} 0,102" fill="#0c1f47"/>`,
    `<polygon points="0,102 ${MUR},${FOND_HAUT} ${MUR},${FOND_BAS} 0,356" fill="url(#hl-mur)"/><polygon points="300,102 ${300 - MUR},${FOND_HAUT} ${300 - MUR},${FOND_BAS} 300,356" fill="url(#hl-mur)"/>`,
    // La baie vitrée du fond : le ciel, la mer, une île, le soleil, un avion qui décolle.
    `<rect x="${MUR}" y="${FOND_HAUT}" width="${300 - 2 * MUR}" height="${FOND_BAS - FOND_HAUT}" fill="url(#hl-ciel)"/><rect x="${MUR}" y="238" width="${300 - 2 * MUR}" height="${FOND_BAS - 238}" fill="#1c8fc0"/>`,
    '<path d="M114 240q17-17 38 0z" fill="#3f9a55"/><circle cx="176" cy="190" r="8" fill="#fff3b0"/>',
    `<svg x="136" y="194" width="28" height="28" viewBox="0 0 24 24" style="color:#fff">${dessinPicto('avion')}</svg>`,
    `<g stroke="#0c1f47" stroke-width="2.5" fill="none"><path d="M${MUR} ${FOND_HAUT}h${300 - 2 * MUR}v${FOND_BAS - FOND_HAUT}H${MUR}zM137 ${FOND_HAUT}v100M164 ${FOND_HAUT}v100"/></g>`,
    // La verrière et les poutres.
    '<polygon points="60,0 240,0 190,150 110,150" fill="#7fd0ff" opacity=".13"/>',
    `<g stroke="#17396f" stroke-width="3" fill="none"><path d="M0 102L${MUR} ${FOND_HAUT}M300 102L${300 - MUR} ${FOND_HAUT}M150 0v${FOND_HAUT}M128 ${FOND_HAUT}L40 0M172 ${FOND_HAUT}L260 0M22 60h256M66 120h168"/></g>`,
    // Le sol : les dalles, l'allée dorée qui mène à la baie, un reflet.
    `<polygon points="0,356 ${MUR},${FOND_BAS} ${300 - MUR},${FOND_BAS} 300,356 300,600 0,600" fill="url(#hl-dalle)"/>`,
    `<polygon points="118,600 182,600 155,${FOND_BAS} 145,${FOND_BAS}" fill="#e8b64c" opacity=".4"/>`,
    `<g stroke="#fff" opacity=".1" fill="none"><path d="M84 290h132M46 320h208M0 372h300M0 440h300M0 525h300M-150 600L128 ${FOND_BAS}M10 600L140 ${FOND_BAS}M290 600L160 ${FOND_BAS}M450 600L172 ${FOND_BAS}"/></g>`,
    '<ellipse cx="150" cy="318" rx="42" ry="11" fill="#bfe9ff" opacity=".16"/>',
  ];
  AVENTURES.forEach((a, i) => {
    const { col: [x1, x2], droite } = placeGuichet(i), xa = x1 + 1.5, xb = x2 - 1.5, xm = (x1 + x2) / 2, cx = droite ? 300 - xm : xm;
    // Le comptoir : ouvert (éclairé, un agent derrière) ou rideau baissé.
    s.push(`<polygon points="${quad(xa, xb, .55, .8, droite)}" fill="${a.ouverte ? '#124a5e' : '#596178'}" stroke="#0b1020"/>`);
    if (a.ouverte) {
      const ya = yMur(xm, .6), yb = yMur(xm, .8), h = yb - ya - 13;
      s.push(`<polygon points="${quad(xa, xb, .55, .8, droite)}" fill="${a.couleur}" opacity=".3"/>`,
        `<circle cx="${n1(cx)}" cy="${n1(ya + 5)}" r="6.5" fill="#b9784e"/><path d="M${n1(cx - 11)} ${n1(yb)}q0-${n1(h)} 11-${n1(h)}t11 ${n1(h)}z" fill="#f2a33a"/><path d="M${n1(cx - 6.5)} ${n1(ya + 4)}a6.5 6.5 0 0113 0q-6.5-4-13 0z" fill="#1a0f0a"/>`);
    } else {
      for (const f of [.61, .67, .73]) { const p = quad(xa, xb, f, f, droite).split(' '); s.push(`<path d="M${p[0]}L${p[1]}" stroke="#3b4256" stroke-width="1.5"/>`); }
    }
    s.push(`<polygon points="${quad(xa - 1, xb + 1, .8, 1, droite)}" fill="${a.ouverte ? '#eef3fb' : '#7c859c'}" stroke="#0b1020"/>`,
      `<polygon points="${quad(xa - 1, xb + 1, .93, 1, droite)}" fill="${a.couleur}" opacity="${a.ouverte ? 1 : .55}"/>`);
  });
  // Les câbles du panneau, la borne des mises à jour, un banc.
  s.push('<path d="M92 0v42M208 0v42" stroke="#4b5266" stroke-width="2"/>',
    '<ellipse cx="204" cy="350" rx="18" ry="4.5" fill="#000" opacity=".3"/><rect x="191" y="300" width="26" height="50" rx="4" fill="#0f3b66" stroke="#7fd0ff" stroke-width="2"/><rect x="195" y="305" width="18" height="12" rx="1.5" fill="#e8b64c"/><g fill="#cfe9ff"><rect x="195" y="321" width="18" height="3"/><rect x="195" y="327" width="13" height="3" opacity=".7"/></g>',
    '<g fill="#3a5fa6" stroke="#0d1c3d"><rect x="40" y="398" width="70" height="12" rx="3"/><rect x="34" y="410" width="6" height="10"/><rect x="110" y="410" width="6" height="10"/></g>',
    '</svg>');
  return s.join('');
}

/** Ce que le jeu écrit lui-même par-dessus le décor ou l'illustration : les six enseignes, les cadenas. */
function svgEnseignes(): string {
  const s: string[] = ['<svg class="hall-enseignes" viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">'];
  AVENTURES.forEach((a, i) => {
    const { col: [x1, x2], droite } = placeGuichet(i), xa = x1 + 1.5, xb = x2 - 1.5, xm = (x1 + x2) / 2, cx = droite ? 300 - xm : xm;
    const hEnseigne = yMur(xm, .47) - yMur(xm, .22), t = Math.min((xb - xa) * .62, hEnseigne * .52), police = Math.min(9, hEnseigne * .26);
    if (a.ouverte) s.push(`<polygon points="${quad(xa - 2, xb + 2, .2, .49, droite)}" fill="${a.couleur}" opacity=".3"/>`);
    s.push(`<polygon points="${quad(xa, xb, .22, .47, droite)}" fill="${a.couleur}" stroke="#0b1020" stroke-width="1.5"/>`,
      `<svg x="${n1(cx - t / 2)}" y="${n1(yMur(xm, .24))}" width="${n1(t)}" height="${n1(t)}" viewBox="0 0 24 24" style="color:#0b1020">${dessinPicto(a.picto)}</svg>`,
      `<text x="${n1(cx)}" y="${n1(yMur(xm, .455))}" text-anchor="middle" font-family="Roboto Condensed, Arial Narrow, Arial, sans-serif" font-weight="900" font-size="${n1(police)}" fill="#0b1020">${echap(a.code)}</text>`);
    if (!a.ouverte) { const c = t * .62; s.push(`<svg x="${n1(cx - c / 2)}" y="${n1(yMur(xm, .67) - c / 2)}" width="${n1(c)}" height="${n1(c)}" viewBox="0 0 24 24" style="color:#e8ecf5">${dessinPicto('cadenas')}</svg>`); }
  });
  s.push('</svg>');
  return s.join('');
}

// Une place sur la scène, en % (les mesures sont celles du dessin, 300 × 600).
const place = (x: number, y: number, l: number, h: number) => `left:${n1(x / 3)}%;top:${n1(y / 6)}%;width:${n1(l / 3)}%;height:${n1(h / 6)}%`;
const point = (x: number, y: number) => `left:${n1(x / 3)}%;top:${n1(y / 6)}%`;

// ---------- Les annonces ----------
function annonces(): AnnonceChat[] {
  return annoncesDuHall(ANNONCES_BOUTON, ANNONCES_DATEES, jourDe(), new Date(maintenant()).getHours());
}
/** Ce qui reste à lire au hall (annonces officielles pas encore lues, mises à jour pas encore vues). */
export function nonLusDuHall(): number {
  return nonLusHall(S.collection.hall, annonces().map((a) => a.id), majsNonVues().length);
}

// ---------- L'écran ----------
function htmlScene(): string {
  const hall = S.collection.hall, ouverte = aventureOuverte(), nonLus = nonLusDuHall();
  const iOuverte = AVENTURES.indexOf(ouverte), fermes = AVENTURES.filter((a) => !a.ouverte).length;
  const zones = AVENTURES.map((a, i) => {
    const { col: [x1, x2], droite } = placeGuichet(i), y1 = yMur(x1, .2), y2 = bas(x1) + 4;
    return `<button type="button" data-hall="guichet" data-guichet="${a.id}" style="${place(droite ? 300 - x2 : x1, y1, x2 - x1, y2 - y1)}" aria-label="Guichet ${echap(a.nom)} : ${a.ouverte ? 'ouvert' : 'bientôt'}"></button>`;
  }).join('');
  // L'étiquette du guichet ouvert, au-dessus de lui ; celle des guichets fermés, de l'autre côté.
  const gOuvert = placeGuichet(iOuverte), xOuvert = (gOuvert.col[0] + gOuvert.col[1]) / 2;
  return `<div class="hall-scene">
      ${svgDecor()}
      ${imageAbsente ? '' : `<img class="hall-image" src="${IMG}ui/hall/hall.webp" alt="" hidden>`}
      ${svgEnseignes()}
      ${zones}
      ${porteOnlineOuverte() ? `<button type="button" class="hall-online" data-hall="online" style="${place(H.online.place.x, H.online.place.y, H.online.place.l, H.online.place.h)}" aria-label="Porte Online : les combats en ligne"><img src="${IMG}ui/or-email/online.webp" alt=""><span class="oe-o">${echap(H.online.nom)}</span></button>` : ''}
      <button type="button" class="hall-tableau" data-hall="annonces" style="${place(66, 42, 168, 92)}" aria-label="Panneau des départs : ouvrir les annonces du hall">
        <b>Départs<small>${echap(H.nom)}</small></b>
        ${AVENTURES.map((a) => `<span class="${a.ouverte ? 'ouvert' : ''}" style="--g:${a.couleur}"><i></i>${echap(a.court)}<em>${a.ouverte ? 'Embarquement' : echap(etatGuichet(a))}</em></span>`).join('')}
      </button>
      <button type="button" data-hall="majs" style="${place(180, 294, 48, 62)}" aria-label="Borne des mises à jour"></button>
      <button type="button" class="hall-jarvis" data-hall="jarvis" style="${place(234, 318, 50, 84)}" aria-label="JARVIS"><img src="${IMG}personnages/jarvis/pose-accueil.webp" alt=""></button>
      <span class="hall-et alerte" style="${point(gOuvert.droite ? 300 - 56 : 56, 154)}">${echap(ouverte.nom)}</span>
      <span class="hall-et gris" style="${point(gOuvert.droite ? 56 : 300 - 56, 154)}">${fermes} × Bientôt</span>
      <span class="hall-et" style="${point(150, 142)}">Annonces${nonLus ? ` · ${nonLus}` : ''}</span>
      <span class="hall-et" style="${point(204, 286)}">Mises à jour</span>
      <span class="hall-et holo" style="${point(259, 312)}">JARVIS</span>
      <span class="hall-touche or" style="${point(gOuvert.droite ? 300 - xOuvert : xOuvert, yMur(xOuvert, .67))}"></span>
      <span class="hall-touche" style="${point(150, 88)}"></span>
      <span class="hall-touche" style="${point(204, 325)}"></span>
    </div>
    <p class="hall-titre">${echap(H.nom)}</p>
    ${htmlCompteur()}
    <p class="hall-conseil"><img src="${IMG}personnages/darius/visage.webp" alt=""><span><b>Darius&nbsp;:</b> ${echap(conseilHall(hall))}</span></p>
    <nav class="monde-dock" aria-label="Boutons du hall">
      <img class="md-fond" src="${IMG}ui/monde/barre-bas.webp" alt="">
      <button type="button" data-hall="menus" aria-label="Menus du hall"><img class="md-ico" src="${IMG}ui/icones/bouton-menus.webp" alt="">Menus</button>
      <button type="button" data-hall="passeport" aria-label="Mon passeport de coach">${picto('passeport')}Passeport</button>
      <button type="button" data-hall="annonces" aria-label="Les annonces du hall${nonLus ? ` : ${nonLus} à lire` : ''}">${picto('annonces')}Annonces<i class="md-pastille"${nonLus ? '' : ' hidden'}>${nonLus}</i></button>
    </nav>`;
}

function dessiner(): void {
  if (!couche) return;
  couche.querySelectorAll(':scope > :not(.hall-voile)').forEach((e) => e.remove());
  couche.insertAdjacentHTML('afterbegin', htmlScene());
  const scene = couche.querySelector<HTMLElement>('.hall-scene')!;
  const image = scene.querySelector<HTMLImageElement>('.hall-image');
  if (image) {
    // L'illustration est là : elle prend la place du décor dessiné. Absente : on garde le dessin, sans la redemander.
    const prete = () => { if (image.naturalWidth > 8) { image.hidden = false; scene.classList.add('avec-image'); } };
    image.addEventListener('load', prete);
    image.addEventListener('error', () => { imageAbsente = true; image.remove(); });
    if (image.complete) prete();
  }
  brancherCompteur();
  couche.onclick = () => { if (couche?.querySelector('.hall-bulle')) fermerBulleCompteur(); }; // un toucher ailleurs referme la bulle
  couche.querySelector<HTMLImageElement>('.md-fond')?.addEventListener('error', (e) => { (e.target as HTMLElement).remove(); couche?.querySelector('.monde-dock')?.classList.add('md-sans-fond'); });
  couche.querySelectorAll<HTMLElement>('[data-hall]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    const quoi = b.dataset.hall;
    if (quoi === 'guichet') return fenetreGuichet(b.dataset.guichet ?? '');
    if (quoi === 'annonces') return fenetreJournal();
    if (quoi === 'majs') return fenetreJournal(true);
    if (quoi === 'passeport') return fenetrePasseport();
    if (quoi === 'jarvis') return fenetrePasseport(bienvenueHall());
    if (quoi === 'menus') return fenetreMenus();
    // Le Nexus WBC : une destination comme SBH (Corentin, 17/12/2026), ouverte à tous : billet, tampon, téléportation.
    if (quoi === 'online') return nexusActif() ? fenetreDepartNexus() : fenetreOnline();
  }));
}

/** L'écran du hall (adresse #hall). Rappelé à chaque passage de la navigation : il se redessine sans se dédoubler. */
export function ecranHall(): void {
  majGuichets(); // les guichets suivent l'avancée du joueur (mondes qui s'ouvrent l'un après l'autre)
  app.innerHTML = '';
  if (!couche) {
    couche = document.createElement('div');
    couche.className = 'hall';
    couche.setAttribute('role', 'main');
    couche.setAttribute('aria-label', H.nom);
    document.body.append(couche);
  }
  document.body.classList.add('dans-hall');
  dessiner();
  // Première visite : l'arrivée en navette (vidéo, audit 14B), puis JARVIS remet le passeport.
  if (!S.collection.hall?.vu && !couche.querySelector('.hall-voile')) {
    introNavette(() => {
      if (!couche || S.collection.hall?.vu || couche.querySelector('.hall-voile')) return;
      fenetrePasseport(bienvenueHall(), motEquipeDepart(S.collection)); // et, dans la bêta, « ton équipe est prête »
      S.collection.hall = hallVu(S.collection.hall);
      sauver(S.collection);
    });
  }
}

/** Le hall disparaît (une autre adresse est demandée). */
export function quitterHall(): void {
  if (!couche) return;
  couche.remove();
  couche = null;
  document.body.classList.remove('dans-hall');
}

// ---------- Les fenêtres ----------
// Le hall ne défile pas : un toucher bas sur la scène (la porte Online) peut le faire glisser en donnant le focus ; on le
// remet en place à chaque fenêtre ouverte ou fermée, pour que la fenêtre et son titre restent à l'écran.
const recaler = (): void => { if (couche) couche.scrollTop = 0; };
function fermer(): void { couche?.querySelector('.hall-voile')?.remove(); recaler(); }
/** Une fenêtre du hall, à la couleur d'une aventure (ou dorée). Rend son contenu, pour y brancher les boutons. */
function ouvrir(titre: string, corps: string, options: { aventure?: Aventure; classe?: string; sous?: string; icone?: string } = {}): HTMLElement {
  fermer();
  const a = options.aventure;
  const v = document.createElement('div');
  v.className = 'hall-voile';
  v.innerHTML = `<section class="hall-fen${options.classe ? ` ${options.classe}` : ''}" role="dialog" aria-modal="true" aria-label="${echap(titre)}"${a ? ` style="--g:${a.couleur};--g2:${a.fonce}"` : ''}>
      <h2 class="hall-ens">${picto(a ? a.picto : options.icone ?? 'passeport')}<span>${echap(titre)}${options.sous ? `<small>${echap(options.sous)}</small>` : ''}</span></h2>
      <button type="button" class="hall-croix" data-hall-fermer aria-label="Fermer"><span>✕</span></button>
      <div class="hall-corps">${corps}</div>
    </section>`;
  v.addEventListener('click', (e) => { if (e.target === v) fermer(); });
  v.querySelectorAll('[data-hall-fermer]').forEach((b) => b.addEventListener('click', fermer));
  couche?.append(v);
  recaler();
  return v.querySelector<HTMLElement>('.hall-fen')!;
}
const dit = (texte: string) => `<div class="hall-dit"><img src="${JARVIS}" alt=""><div><h3>JARVIS</h3><p>«&nbsp;${echap(texte)}&nbsp;»</p></div></div>`;

function fenetreGuichet(id: string): void {
  const a = aventure(id);
  if (!a) return;
  if (a.ouverte) return fenetreEmbarquement(a);
  const f = ouvrir(a.nom, `<span class="hall-etat">${echap(etatGuichet(a))}</span><span class="hall-disc">${echap(a.disciplines)}</span>
    ${dit((aventureSortie(a.id) ? texteGuichetMonde(accesMonde(a.id), a.nom) : null) ?? texteGuichetFerme(a))}
    <div class="hp-passeport hall-ligne"><div class="hp-tp" style="--g:${a.couleur};--g2:${a.fonce}"><span>${picto(a.picto)}</span></div><p>Dans ton passeport : <b>${echap(lignePasseport(S.collection.hall))}</b>. Celui-ci est encore vide.</p></div>
    <div class="hall-choix deux"><button type="button" class="sec" data-hall-fermer>D’accord</button><button type="button" data-ouvert>Guichet ${echap(aventureOuverte().court)}</button></div>`, { aventure: a });
  f.querySelector('[data-hall-fermer].sec')!.addEventListener('click', fermer);
  f.querySelector('[data-ouvert]')!.addEventListener('click', () => fenetreEmbarquement(aventureOuverte()));
}

function fenetreEmbarquement(a: Aventure): void {
  const c = carteEmbarquement(a, S.collection.coach ?? '');
  const f = ouvrir(a.nom, `<div data-passeport-boite>${htmlPasseport(S.collection.hall, S.collection.coach, null, championsPasseport(S.collection))}</div>
    <div class="hall-ticket" style="--g:${a.couleur};--g2:${a.fonce}">
      <div class="bandeau">${picto('avion')}Carte d’embarquement<small>${echap(c.vol)}</small></div>
      <div class="trajet"><div><b>${echap(c.depart)}</b><small>${echap(c.nomDepart)}</small></div>${picto('fleche')}<div><b>${echap(c.arrivee)}</b><small>${echap(c.nomArrivee)}</small></div></div>
      <div class="cases"><div>Coach<b>${echap(c.coach)}</b></div><div>Porte<b>${echap(c.porte)}</b></div><div>Siège<b>${echap(c.siege)}</b></div><div>Aventure<b>${echap(c.mode)}</b></div></div>
      <div class="talon"><i></i><small>${echap(c.talon)}</small></div>
    </div>
    <div class="hall-glisse" data-glisse role="button" tabindex="0" aria-label="Glisse pour embarquer vers ${echap(a.nom)}"><i>${picto('fleche')}</i><span>Glisse pour embarquer</span></div>`, { aventure: a });
  brancherGlisse(f.querySelector<HTMLElement>('[data-glisse]')!, () => partir(a, f));
}

// Le rond se tire vers la droite ; lâché avant le seuil, il revient. Au clavier : Entrée ou Espace.
function brancherGlisse(g: HTMLElement, fini: () => void): void {
  const rond = g.querySelector<HTMLElement>('i')!;
  let x0 = 0, max = 0, dx = 0, tenu = false, fait = false;
  const poser = (v: number) => { dx = Math.max(0, Math.min(max, v)); rond.style.transform = `translateX(${dx}px)`; g.style.setProperty('--avance', String(max ? dx / max : 0)); };
  const reussir = () => { fait = true; max = g.clientWidth - rond.offsetWidth - 8; poser(max); fini(); };
  g.addEventListener('pointerdown', (e) => {
    if (fait) return;
    tenu = true;
    max = g.clientWidth - rond.offsetWidth - 8;
    x0 = e.clientX - dx;
    try { g.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ }
    g.classList.add('tenu');
    g.classList.remove('indice');
  });
  g.addEventListener('pointermove', (e) => { if (tenu) poser(e.clientX - x0); });
  const lacher = () => {
    if (!tenu) return;
    tenu = false;
    g.classList.remove('tenu');
    if (dx >= max * H.embarquement.seuil) return reussir();
    if (dx < 6) { g.classList.remove('indice'); void g.offsetWidth; g.classList.add('indice'); } // un simple toucher : le rond montre le geste
    poser(0);
  };
  g.addEventListener('pointerup', lacher);
  g.addEventListener('pointercancel', lacher);
  g.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !fait) { e.preventDefault(); reussir(); } });
}

// La carte est glissée : le tampon se pose (au premier embarquement), le talon se déchire, puis l'île.
function partir(a: Aventure, f: HTMLElement): void {
  const r = embarquer(S.collection.hall, a.id, jourDe());
  if (r.refus) return;
  S.collection.hall = r.hall;
  sauver(S.collection);
  if (r.pose) {
    const boite = f.querySelector('[data-passeport-boite]');
    if (boite) boite.innerHTML = htmlPasseport(r.hall, S.collection.coach, a.id, championsPasseport(S.collection));
    f.scrollTop = 0;
    jouer('marque'); // le bruit sec du tampon
  } else jouer('pop');
  f.querySelector('.hall-ticket')?.classList.add('dechire');
  const ici = couche;
  window.setTimeout(() => {
    if (couche !== ici || location.hash !== '#hall') return; // le joueur est déjà reparti
    couche?.classList.add('depart');
    window.setTimeout(() => { if (couche === ici && location.hash === '#hall') arriverParLaPiste(a.id); }, H.embarquement.departMs);
  }, r.pose ? H.embarquement.tamponMs : H.embarquement.departMs);
}

// ---------- Le départ vers le Nexus WBC (Corentin, 17/12/2026 ; règles : src/moteur/nexus.ts ; style : GUIDE § 9) ----------
// La porte Online donne une carte d'accès « Minuit Doré » ; glissée, le tampon « Online » se pose au premier départ, le
// talon se déchire, puis la téléportation (un tunnel d'or dans la nuit) et l'arrivée sur la place du Nexus.
function fenetreDepartNexus(): void {
  const N = H.online.nexus, B = N.billet, c = billetNexus(S.collection.coach ?? '');
  const f = ouvrir(N.nom, `<div data-passeport-boite>${htmlPasseport(S.collection.hall, S.collection.coach, null, championsPasseport(S.collection))}</div>
    <div class="hall-ticket nx-billet">
      <div class="bandeau">${picto('joueurs')}${echap(B.titre)}<small>${echap(c.vol)}</small></div>
      <div class="trajet"><div><b>${echap(c.depart)}</b><small>${echap(c.nomDepart)}</small></div>${picto('fleche')}<div><b>${echap(c.arrivee)}</b><small>${echap(c.nomArrivee)}</small></div></div>
      <div class="cases"><div>Coach<b>${echap(c.coach)}</b></div><div>Porte<b>${echap(c.porte)}</b></div><div>Place<b>${echap(c.siege)}</b></div><div>Combats<b>${echap(c.mode)}</b></div></div>
      <div class="talon"><i></i><small>${echap(c.talon)}</small></div>
    </div>
    <div class="hall-glisse nx-glisse" data-glisse role="button" tabindex="0" aria-label="${echap(B.glisse)} : ${echap(N.nom)}"><i>${picto('fleche')}</i><span>${echap(B.glisse)}</span></div>`, { classe: 'hall-fen-nexus', sous: B.sous, icone: 'joueurs' });
  brancherGlisse(f.querySelector<HTMLElement>('[data-glisse]')!, () => partirNexus(f));
}
function partirNexus(f: HTMLElement): void {
  const r = embarquerNexus(S.collection.hall, jourDe());
  if (r.pose) {
    S.collection.hall = r.hall;
    sauver(S.collection);
    const boite = f.querySelector('[data-passeport-boite]');
    if (boite) boite.innerHTML = htmlPasseport(r.hall, S.collection.coach, H.online.nexus.tampon.id, championsPasseport(S.collection));
    f.scrollTop = 0;
    jouer('marque');
  } else jouer('pop');
  f.querySelector('.hall-ticket')?.classList.add('dechire');
  const ici = couche;
  window.setTimeout(() => {
    if (couche !== ici || location.hash !== '#hall') return; // le joueur est déjà reparti
    teleporterVersNexus();
  }, r.pose ? H.embarquement.tamponMs : H.embarquement.departMs);
}
/** La téléportation : un tunnel d'or dans la nuit, puis le monde s'ouvre sur la place (le voile se fond quand il est là). */
function teleporterVersNexus(): void {
  const T = H.online.nexus.teleportation;
  document.querySelector('.nx-teleport')?.remove();
  const v = document.createElement('div');
  v.className = 'nx-teleport';
  v.setAttribute('role', 'status');
  v.innerHTML = `<div class="nx-tunnel" aria-hidden="true"></div><div class="nx-tp-texte"><b>${echap(T.texte)}</b><small>${echap(T.sous.replace('{coach}', S.collection.coach || 'Coach'))}</small></div>`;
  document.body.append(v);
  jouer('pop');
  window.setTimeout(() => {
    fermer();
    arriverAuNexus();
    v.classList.add('fin');
    window.setTimeout(() => v.remove(), T.fonduMs);
  }, T.dureeMs);
}

/** Le passeport, seul ou remis par JARVIS (première visite). */
function fenetrePasseport(mot = '', equipe = ''): void {
  const f = ouvrir('Passeport de coach', `${mot ? dit(mot) : ''}
    <div style="margin-top:${mot ? 12 : 0}px">${htmlPasseport(S.collection.hall, S.collection.coach, null, championsPasseport(S.collection))}</div>
    ${equipe ? `<p class="hall-equipe">${picto('joueurs')}<span>${echap(equipe)}</span></p>` : ''}
    <div class="hall-choix"><button type="button" data-suite>${mot ? 'C’est parti' : 'Fermer'}</button></div>`, { sous: mot ? H.nom : 'Un tampon par aventure' });
  f.querySelector('[data-suite]')!.addEventListener('click', fermer);
}

/** Les annonces du hall : les annonces officielles à la une, puis les mises à jour résumées. */
function fenetreJournal(versMajs = false): void {
  const liste = annonces(), nonLues = new Set(annoncesNonLues(S.collection.hall, liste.map((a) => a.id)));
  const embarque = aEmbarque(S.collection.hall);
  const une = (a: AnnonceChat) => `<div class="hall-une" data-une="${echap(a.id)}">
      <div class="img">${picto('annonces')}${versionApercu ? '' : `<img src="${IMG}${imageAnnonce(a)}" alt="" loading="lazy">`}</div>
      <div><b>${nonLues.has(a.id) ? '<i title="Pas encore lue"></i>' : ''}${echap(a.titre)}</b><span>${echap(a.texte)}</span>
        <button type="button" class="lire" data-lire>Lire la suite</button>
        ${embarque && a.lien && a.bouton ? `<button type="button" data-lien="${echap(a.lien)}" data-titre="${echap(a.titre)}">${echap(a.bouton)}</button>` : ''}</div>
    </div>`;
  const majs = NOUVEAUTES.slice(0, H.annonces.majs);
  const f = ouvrir('Les annonces du hall', `${liste.map(une).join('') || '<p>Pas d’annonce pour le moment.</p>'}
    <div class="hall-rub" data-majs><span>Mises à jour</span><span>Version ${echap(VERSION)}</span></div>
    ${majs.map((n) => `<p class="hall-maj"><span><b>${echap(n.version)}</b>${echap(n.lignes[0] ?? '')}</span></p>`).join('')}
    <div class="hall-choix deux"><button type="button" class="sec" data-hall-fermer>Fermer</button><button type="button" data-tout>Tout lire</button></div>`, { classe: 'hall-journal', sous: 'Annonces officielles et mises à jour', icone: 'annonces' });
  f.querySelector('[data-hall-fermer].sec')!.addEventListener('click', fermer);
  f.querySelectorAll<HTMLImageElement>('.hall-une img').forEach((i) => i.addEventListener('error', () => i.remove()));
  f.querySelectorAll<HTMLElement>('[data-lire]').forEach((b) => b.addEventListener('click', () => { b.closest('.hall-une')?.classList.add('ouverte'); b.remove(); }));
  f.querySelectorAll<HTMLElement>('[data-lien]').forEach((b) => b.addEventListener('click', () => ouvrirDepuisHall(b.dataset.titre ?? 'Menus', b.dataset.lien ?? '#')));
  f.querySelector('[data-tout]')!.addEventListener('click', () => {
    const aLire = majsNonVues();
    noterMajsVues();
    fermer();
    dessiner();
    fenetreNouveautes(aLire.length ? aLire : NOUVEAUTES.slice(0, H.annonces.majs), 'Les dernières nouveautés');
  });
  if (versMajs) f.querySelector('[data-majs]')?.scrollIntoView({ block: 'start' });
  // Les annonces montrées sont lues : la pastille du hall baisse.
  const lu = lireAnnonces(S.collection.hall, liste.map((a) => a.id));
  if (lu && lu !== S.collection.hall) { S.collection.hall = lu; sauver(S.collection); dessiner(); }
}

/** Les menus du hall : les réglages utiles ici, et le retour sur l'île quand on y est déjà allé. */
function fenetreMenus(): void {
  const embarque = aEmbarque(S.collection.hall);
  const f = ouvrir('Menus', `<p>${embarque ? 'Tes modes de jeu t’attendent sur l’île : reprends là où tu étais, ou glisse ta carte au guichet pour arriver par la piste.' : `Les modes de jeu s’ouvrent une fois arrivé sur l’île : passe d’abord au guichet ${echap(aventureOuverte().nom)}.`}</p>
    <div class="hall-choix">
      ${embarque ? '<button type="button" data-menu="ile">Retourner sur l’île</button>' : ''}
      <button type="button" class="sec" data-menu="son">Réglages du son</button>
      <button type="button" class="sec" data-menu="notifications">Notifications</button>
      ${versionApercu ? '' : '<button type="button" class="sec" data-menu="compte">Mon compte</button>'}
    </div>`, { icone: 'menus', sous: H.nom });
  f.querySelectorAll<HTMLElement>('[data-menu]').forEach((b) => b.addEventListener('click', () => {
    const quoi = b.dataset.menu;
    fermer();
    if (quoi === 'ile') location.hash = '#monde';
    else if (quoi === 'son') void fenetreReglagesSon();
    else if (quoi === 'notifications') void fenetreNotifications();
    else if (quoi === 'compte') void fenetreCompte();
  }));
}

// ---------- La porte « Online » (Corentin, 14/12/2026 ; règles : src/moteur/hall.ts, textes : REGLES.hall.online) ----------
// Ouverte pour tous : le joueur combat en ligne sans passer par l'histoire. Chaque tuile ouvre l'écran existant du
// mode ; en sortir ramène au Hall (src/page/retour-hall.ts). Le championnat (D1) est lu sur le serveur : sa tuile se
// met à jour quand la réponse arrive.
function championnatVu(): ChampionnatVu {
  const c = championnatLu();
  return { lu: dejaLuChamp(), phase: c ? phaseChampionnat(c, new Date(maintenant())).phase : null, ouverture: c?.ouverture ?? null };
}
function htmlTuilesOnline(): string {
  return tuilesOnline(championnatVu()).map(({ mode, actif, etat }) => `<button type="button" class="hall-mode${actif ? '' : ' grise'}" data-online="${mode.id}"${actif ? '' : ' aria-disabled="true"'}>
      <img src="${IMG}ui/icones/${mode.icone}.webp" alt="">
      <span><b>${echap(mode.titre)}</b><small>${echap(mode.texte)}</small></span>
      <em>${echap(etat)}</em>
    </button>`).join('');
}
function fenetreOnline(): void {
  const O = H.online;
  const f = ouvrir(O.titre, `<div class="hall-modes" data-modes-online>${htmlTuilesOnline()}</div>
    ${compteActuel() || versionApercu ? '' : `<p class="hall-sans-compte">${echap(O.sansCompte)} <button type="button" class="lien" data-compte>Mon compte</button></p>`}`, { classe: 'hall-fen-online', sous: O.sous, icone: 'joueurs' });
  const brancher = () => f.querySelectorAll<HTMLElement>('[data-online]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('grise')) { jouer('clic'); return; }
    const mode = O.modes.find((m) => m.id === b.dataset.online);
    if (mode) lancerOnline(mode);
  }));
  brancher();
  f.querySelector('[data-compte]')?.addEventListener('click', () => { fermer(); void fenetreCompte(); });
  // Le championnat se lit sur le serveur (une fois la minute au plus) : la tuile D1 suit la réponse.
  void lireChampionnat().then(() => {
    const boite = f.querySelector('[data-modes-online]');
    if (!boite || !f.isConnected) return;
    boite.innerHTML = htmlTuilesOnline();
    brancher();
  }).catch(() => undefined);
}
function lancerOnline(mode: ModeOnline): void {
  jouer('pop');
  fermer();
  noterDepuisHall();
  if (mode.direct) lancerClasseDirect(); // le combat classé lance tout de suite la recherche d'un adversaire
  // Déjà venu sur l'île : le mode s'ouvre en fenêtre par-dessus le monde, comme les annonces ; sinon, sa page seule.
  if (aEmbarque(S.collection.hall)) ouvrirDepuisHall(mode.titre, mode.ecran);
  else location.hash = mode.ecran;
}
