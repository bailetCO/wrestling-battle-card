// L'écran Réglages (#reglages, Corentin, 19/12/2026 ; maquette : https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5, section 4).
// Couché, en Prime Time : à gauche les onglets Son · Affichage · Jeu · Compte · Prises. Les réglages viennent de l'ancienne
// rubrique « Réglages » de Mon profil (mêmes interrupteurs, mêmes fonctions). L'onglet Prises : le glossaire des actions du
// combat de cartes, la liste rangée par famille au milieu, la fiche de l'action choisie à droite, et « Essayer ».
// Règles du glossaire : src/moteur/glossaire-cartes.ts ; textes : REGLES.primeTime.reglagesEcran.
import '../reglages.css';
import { REGLES, type IdAction } from '../../moteur';
import { lireStyleCarte, styleCarteSuivant } from '../../moteur/carte-monde';
import { entreeGlossaire, glossaireCartes, tutoPourAction, type EntreeGlossaire, type GroupeGlossaire } from '../../moteur/glossaire-cartes';
import { effetSuivant } from '../../moteur/vitesse-geste';
import { caractereDe } from '../aide';
import { sauver } from '../collection';
import { changerInvitations, invitationsActivees } from '../invitations-classe';
import { tutoVisible } from '../menu';
import { VERSION } from '../nouveautes';
import { changerReglages, jouer, reglages, vibrationsPossibles } from '../son';
import { TUTOS, type IdTuto } from '../tutos';
import { fenetreAvis } from './avis';
import { S, app, echap } from './commun';
import { changerReglageCoupDePouce, coupDePouceEnMarche } from './coup-de-pouce';
import { reglagesEnt } from './entrainement';
import { icone } from './icones';
import { coucherEcran, revenir } from './menu-principal';
import { fenetreNotifications } from './notifications';
import { allerAuCompte } from './profil';
import { fenetreReglagesSon } from './reglages-son';
import { ouvrirTuto } from './tutos-courts';
import { adminConnu } from '../admin';
import { accueilNouveauActif, choisirAccueilNouveau } from '../accueil-option';
import { animCouchesChoisie, choisirAnimCouches, choisirVitesse, vitesseChoisie } from '../anim-option';

const T = REGLES.primeTime.reglagesEcran;
type Onglet = (typeof T.onglets)[number]['id'];
const IMG = import.meta.env?.BASE_URL ?? './';

let onglet: Onglet = 'son';
let prise: IdAction | null = null; // l'action choisie dans le glossaire (null : la première)

// ---------- Les interrupteurs (déplacés de Mon profil, refonte 2 du 06/12/2026) ----------

// Un réglage oui/non en interrupteur à bascule. attr : l'attribut qui repère la ligne ; le texte peut contenir une icône.
function bascule(attr: string, texte: string, actif: boolean): string {
  return `<button type="button" class="pf-interrupteur" role="switch" aria-checked="${actif}" ${attr}><span>${texte}</span><i class="bascule" aria-hidden="true"></i></button>`;
}
// Branche un interrupteur : changer() applique le réglage et renvoie son nouvel état.
function basculer(racine: ParentNode, sel: string, changer: () => boolean) {
  racine.querySelector<HTMLButtonElement>(sel)?.addEventListener('click', (ev) => {
    jouer('clic');
    (ev.currentTarget as HTMLButtonElement).setAttribute('aria-checked', String(changer()));
  });
}
const ligneLien = (attr: string, texte: string, droite = '<i aria-hidden="true">›</i>') =>
  `<button type="button" class="pf-interrupteur" ${attr}><span>${texte}</span>${droite}</button>`;
const nomAvatar = () => { const a = S.collection.avatar; return a === 'lutteuse' ? T.avatars.lutteuse : a === 'lutteur' ? T.avatars.lutteur : T.avatars.aucun; };
const VITESSE = REGLES.combat3d.tapisLibre.vitesseGeste.option;
const nomVitesse = () => { const v = vitesseChoisie(); return v ? VITESSE.noms[v] : VITESSE.normal; };

function vueOnglet(o: Exclude<Onglet, 'prises'>): string {
  const c = S.collection;
  if (o === 'son') return `
    ${bascule('data-rg-son', `${icone('son', 'pf-ico')} ${echap(T.son)}`, reglages().son)}
    ${vibrationsPossibles() ? bascule('data-rg-vib', echap(T.vibrations), reglages().vibrations) : ''}
    ${ligneLien('data-rg-volume', `${icone('son', 'pf-ico')} ${echap(T.volume)}`)}`;
  if (o === 'affichage') return `
    ${bascule('data-rg-bulles', echap(T.bulles), c.bulles === 'vif')}
    ${ligneLien('data-rg-carte', `${icone('monde-carte', 'pf-ico')} ${echap(T.styleCarte)}`, `<i>${echap(REGLES.monde.carteGrande.nomsStyles[lireStyleCarte(c.carteStyle)])} ›</i>`)}
    ${ligneLien('data-rg-avatar', `<img class="pf-ico" src="${IMG}ui/joueur-${c.avatar === 'lutteuse' ? 'lutteuse' : 'lutteur'}.webp" alt="" width="22" height="22"> ${echap(T.avatar)}`, `<b data-rg-avatar-nom>${echap(nomAvatar())}</b>`)}`;
  if (o === 'jeu') return `
    ${bascule('data-rg-conseils', `<img class="pf-ico" src="${IMG}personnages/darius/visage.webp" alt="" width="22" height="22"> ${echap(T.conseils)}`, coupDePouceEnMarche())}
    ${ligneLien('data-rg-notifs', `${icone('notification', 'pf-ico')} ${echap(T.notifications)}`)}
    <div class="pt-rg-double">${bascule('data-rg-invitations', `⚔️ ${echap(T.invitations)}`, invitationsActivees())}<p class="pt-rg-note">${echap(T.invitationsNote)}</p></div>
    <a class="pf-interrupteur" href="${REGLES.primeTime.premier.modifier}"><span>${echap(T.experience)}</span><i aria-hidden="true">›</i></a>
    <div class="pf-interrupteur fixe"><span>${echap(T.langue)}</span><span class="pf-langues"><b>${echap(T.francais)}</b><small>${echap(T.anglais)}</small></span></div>
    ${adminConnu() ? bascule('data-rg-accueil', echap(REGLES.primeTime.accueilNouveau.textes.interrupteur), accueilNouveauActif()) : ''}
    ${adminConnu() ? bascule('data-rg-anim', echap(REGLES.combat3d.tapisLibre.animCouches.option.interrupteur), animCouchesChoisie()) : ''}
    ${adminConnu() ? ligneLien('data-rg-vitesse', echap(VITESSE.ligne), `<i>${echap(nomVitesse())} ›</i>`) : ''}`;
  return `
    <div class="pf-interrupteur fixe"><span>${echap(T.version)}</span><b>${echap(T.versionTexte.replace('{v}', VERSION))}</b></div>
    <a class="pf-interrupteur" href="#support"><span><img class="pf-ico" src="${IMG}personnages/jarvis/visage-sourire.webp" alt="" width="22" height="22"> ${echap(T.support)}</span><i aria-hidden="true">›</i></a>
    ${ligneLien('data-rg-avis', `${icone('parrainage', 'pf-ico')} ${echap(T.avis)}`)}
    <div class="pt-rg-double">${ligneLien('data-rg-profil', `${icone('sauvegarde', 'pf-ico')} ${echap(T.profil)}`)}<p class="pt-rg-note">${echap(T.profilNote)}</p></div>`;
}

function brancherOnglet(page: HTMLElement): void {
  const c = S.collection;
  basculer(page, '[data-rg-son]', () => changerReglages({ son: !reglages().son }).son);
  basculer(page, '[data-rg-vib]', () => changerReglages({ vibrations: !reglages().vibrations }).vibrations);
  page.querySelector('[data-rg-volume]')?.addEventListener('click', () => { jouer('clic'); fenetreReglagesSon(); });
  basculer(page, '[data-rg-bulles]', () => { c.bulles = c.bulles === 'vif' ? 'sombre' : 'vif'; sauver(c); return c.bulles === 'vif'; });
  page.querySelector<HTMLElement>('[data-rg-carte]')?.addEventListener('click', (ev) => {
    jouer('clic');
    c.carteStyle = styleCarteSuivant(c.carteStyle); sauver(c);
    (ev.currentTarget as HTMLElement).querySelector('i')!.textContent = `${REGLES.monde.carteGrande.nomsStyles[c.carteStyle]} ›`;
  });
  // Mon personnage (monde ouvert) : un appui passe de Lutteur à Lutteuse, et inversement.
  page.querySelector<HTMLElement>('[data-rg-avatar]')?.addEventListener('click', (ev) => {
    jouer('clic');
    c.avatar = c.avatar === 'lutteur' ? 'lutteuse' : 'lutteur';
    sauver(c);
    const b = ev.currentTarget as HTMLElement;
    b.querySelector('[data-rg-avatar-nom]')!.textContent = nomAvatar();
    b.querySelector('img')!.src = `${IMG}ui/joueur-${c.avatar}.webp`;
  });
  // Conseils de Darius (06/12/2026) : actifs les 10 premiers jours, puis à rallumer ici (ou à couper).
  basculer(page, '[data-rg-conseils]', () => { changerReglageCoupDePouce(coupDePouceEnMarche() ? 'non' : 'oui'); return coupDePouceEnMarche(); });
  basculer(page, '[data-rg-invitations]', () => { changerInvitations(!invitationsActivees()); return invitationsActivees(); });
  page.querySelector('[data-rg-notifs]')?.addEventListener('click', () => { jouer('clic'); fenetreNotifications(); });
  // Le nouvel accueil (lot A, 23/12/2026) : l'interrupteur n'existe que pour l'administrateur reconnu sur ce téléphone.
  basculer(page, '[data-rg-accueil]', () => choisirAccueilNouveau(!accueilNouveauActif()));
  // L'animation calculée du Tapis Libre (WBC-ANIM, 23/12/2026) : même porte ; elle prend effet au prochain combat ouvert.
  basculer(page, '[data-rg-anim]', () => choisirAnimCouches(!animCouchesChoisie()));
  // La vitesse des gestes (essai n° 3, 24/12/2026) : même porte ; chaque appui passe de Normal à Traînée, puis à Étirement.
  page.querySelector<HTMLElement>('[data-rg-vitesse]')?.addEventListener('click', (ev) => {
    jouer('clic'); choisirVitesse(effetSuivant(vitesseChoisie()));
    (ev.currentTarget as HTMLElement).querySelector('i')!.textContent = `${nomVitesse()} ›`;
  });
  page.querySelector('[data-rg-avis]')?.addEventListener('click', () => { jouer('clic'); fenetreAvis(); });
  page.querySelector('[data-rg-profil]')?.addEventListener('click', () => { jouer('clic'); allerAuCompte(); });
}

// ---------- L'onglet Prises : le glossaire du combat de cartes ----------

const nomGroupe = (g: GroupeGlossaire) => T.groupes[g];

/** Le tutoriel court qu'« Essayer » ouvre pour cette action (le premier ouvert qui la fait jouer), ou null. */
function tutoDe(id: IdAction): IdTuto | null {
  const tutos = T.essaiTutos.filter((x): x is IdTuto => x in TUTOS).map((x) => {
    const t = TUTOS[x];
    const actions = [...(t.guide ?? []).map((g) => g.joueur), ...(t.guideSeq ?? []).flatMap((g) => g.joueur)];
    return { id: x, actions, ouvert: !!t.essai && !t.verrou(S.collection) && tutoVisible(S.collection, x) };
  });
  return tutoPourAction(id, tutos) as IdTuto | null;
}

// Le caractère de l'action (les règles « Chaque action a son caractère », src/page/aide.ts), sans répéter son nom en tête.
function caractere(e: EntreeGlossaire): string {
  return caractereDe(e.id).map((h) => {
    const m = h.match(/^<b>([^<]+)<\/b>\s*(?:\([^)]*\))?\s*:\s*/);
    if (!m || m[1] !== e.nom) return h;
    const reste = h.slice(m[0].length);
    return reste.charAt(0).toUpperCase() + reste.slice(1);
  }).map((h) => `<p>${h}</p>`).join('');
}

function vueListe(choisie: IdAction): string {
  return glossaireCartes().map((g) => `<span class="pt-rg-lab">${echap(nomGroupe(g.groupe))}</span>
    ${g.actions.map((a) => `<button type="button" class="pt-rg-prise" data-prise="${a.id}" aria-pressed="${a.id === choisie}">
      <span>${echap(a.nom)}</span><small>${a.cout ? `−${a.cout}` : '0'}</small></button>`).join('')}`).join('');
}

function vueFiche(e: EntreeGlossaire): string {
  const hors = e.groupe === 'hors';
  const tuto = tutoDe(e.id);
  const nom = (x: IdAction) => entreeGlossaire(x).nom;
  const bat = [...e.bat.map((f) => T.familles[f]), ...e.batAussi.map(nom)].join(', ') || T.rien;
  const battue = [...e.battuePar.map((f) => T.familles[f]), ...e.battueAussiPar.map(nom)].join(', ') || T.aucune;
  const ligne = (k: string, v: string) => `<dt>${echap(k)}</dt><dd>${echap(v)}</dd>`;
  return `<p class="pt-titre pt-rg-nom">${echap(e.nom)}</p>
    <span class="pt-rg-famille">${echap(hors ? T.hors : T.familles[e.groupe as keyof typeof T.familles])} · ${e.points} ${e.points > 1 ? 'points' : 'point'}${e.pourTous ? ` · ${echap(T.pourTous)}` : ''}</span>
    <dl class="pt-rg-chiffres">${ligne(T.cout, String(e.cout))}${hors ? '' : ligne(T.bat, bat) + ligne(T.battuePar, battue)}</dl>
    <div class="pt-rg-texte">${hors ? `<p>${echap(T.evite)}</p>` : ''}${caractere(e)}</div>
    <button type="button" class="pt-vif-bouton pt-titre pt-rg-essayer" data-essayer="${e.id}">${echap(T.essayer)}</button>
    <small class="pt-rg-essai">${echap(tuto ? T.essaiTuto.replace('{t}', TUTOS[tuto].titre) : T.essaiCombat)}</small>`;
}

/** « Essayer » : le tutoriel court qui fait jouer l'action ; sinon un combat d'Entraînement (combat de cartes) au niveau Facile. */
function essayer(id: IdAction): void {
  const tuto = tutoDe(id);
  if (tuto) return ouvrirTuto(tuto);
  const c = S.collection;
  c.niveau = 'facile';
  reglagesEnt().style = 'cartes';
  S.infiniChoisi = false;
  sauver(c);
  location.hash = '#rapide';
}

// ---------- L'écran ----------

export function ecranReglages(): void {
  S.partie = null;
  const liste = glossaireCartes().flatMap((g) => g.actions);
  const choisie = liste.find((a) => a.id === prise) ?? liste[0];
  const corps = onglet === 'prises'
    ? `<section class="pt-rg-liste" aria-label="${echap(T.onglets.find((o) => o.id === 'prises')!.nom)}">${vueListe(choisie.id)}</section>
       <section class="pt-rg-fiche" style="--pt-img:url(${IMG}ui/fonds/${T.fond}.webp)" aria-live="polite">${vueFiche(choisie)}</section>`
    : `<section class="pt-rg-reglages pt-rg-${onglet}">${vueOnglet(onglet)}</section>`;
  app.innerHTML = `<main class="pt-menu pt-reglages pt-ecran" aria-label="${echap(T.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-rg-retour>‹ Retour</button>
      <h1 class="pt-titre pt-av-titre">${echap(T.titre)}</h1>
    </header>
    <div class="pt-rg-corps">
      <nav class="pt-rg-onglets" aria-label="${echap(T.titre)}">${T.onglets.map((o) => `<button type="button" class="pt-titre" data-onglet="${o.id}" aria-pressed="${o.id === onglet}">${echap(o.nom)}</button>`).join('')}</nav>
      ${corps}
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-reglages')!;
  page.querySelector('[data-rg-retour]')!.addEventListener('click', () => { jouer('clic'); revenir(); });
  page.querySelectorAll<HTMLElement>('[data-onglet]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.onglet === onglet) return;
    jouer('clic'); onglet = b.dataset.onglet as Onglet; ecranReglages();
  }));
  if (onglet === 'prises') {
    const fiche = page.querySelector<HTMLElement>('.pt-rg-fiche')!;
    const brancherEssai = () => fiche.querySelector<HTMLElement>('[data-essayer]')!.addEventListener('click', (ev) => {
      jouer('clic'); essayer((ev.currentTarget as HTMLElement).dataset.essayer as IdAction);
    });
    brancherEssai();
    // Choisir une action : seule la fiche change (la liste garde sa place).
    page.querySelectorAll<HTMLElement>('[data-prise]').forEach((b) => b.addEventListener('click', () => {
      jouer('clic');
      prise = b.dataset.prise as IdAction;
      page.querySelectorAll<HTMLElement>('[data-prise]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fiche.innerHTML = vueFiche(entreeGlossaire(prise));
      brancherEssai();
    }));
  } else brancherOnglet(page);
  coucherEcran(page);
}
