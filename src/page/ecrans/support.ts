// Page Support avec JARVIS (#support, Corentin, 02/12/2026, maquette C avec A et B), sans IA payante.
// JARVIS accueille le joueur et propose 4 choix : une question (réponses écrites à l'avance), signaler un
// problème (choix rapides A, puis problèmes connus et leur solution B, puis le formulaire 🐞 prérempli),
// proposer une idée, et relire ses signalements. Textes et règles : src/page/support.ts.

import { app, echap, enTete } from './commun';
import { fenetreBug } from './avis';
import {
  ACCUEIL_SUPPORT, CHOIX_RAPIDES, FAQ_SUPPORT, REPLIQUE_REGLE, chercherProblemes, etatPourJoueur, poseJarvis, repliqueChoix, visageJarvis,
  type PoseJarvis, type ProblemeConnu,
} from '../support';
import { lireMesSignalements } from '../mes-signalements';
import { nomTheme } from '../signalements-admin';
import { noterJarvisDecouvert } from '../bouton-jarvis';
import { pastilleChat } from '../chat-general';
import { ouvrirChatGeneral } from './chat-general';
import { icone } from './icones';

export type Onglet = 'question' | 'probleme' | 'idee' | 'mes';

// Ouvre la page Support sur une section (depuis la fenêtre du bouton JARVIS).
let ongletDemande: Onglet | null = null;
export function ouvrirSupport(o: Onglet) {
  ongletDemande = o;
  if (location.hash === '#support') ecranSupport();
  else location.hash = '#support';
}

const ONGLETS: { id: Onglet; nom: string; icone: string }[] = [
  { id: 'question', nom: 'J\'ai une question sur le jeu', icone: 'question' },
  { id: 'probleme', nom: 'Signaler un problème', icone: 'signaler' },
  { id: 'idee', nom: 'Proposer une idée', icone: 'idee' },
  { id: 'mes', nom: 'Mes signalements', icone: 'signalements' },
];

export function ecranSupport() {
  app.innerHTML = `
    <main class="sous-menu support">
      ${enTete('Support', 'JARVIS, l\'assistant du jeu', '#profil')}
      <section class="bloc sp-jarvis" aria-live="polite">
        <img class="sp-pose" src="${poseJarvis('accueil')}" alt="JARVIS" width="120" height="160">
        <p class="sp-bulle">${echap(ACCUEIL_SUPPORT).replace(/ ([?!:;])/g, '&nbsp;$1')}</p>
      </section>
      <nav class="sp-choix"><button class="principal" data-chat-general-ouvrir>${icone('chat', 'icone grande')} Chat général${pastilleChat() ? ` <span class="pastille-chat">${pastilleChat() > 9 ? '9+' : pastilleChat()}</span>` : ''}</button>${ONGLETS.map((o) => `<button class="secondaire" data-onglet="${o.id}">${icone(o.icone)} ${o.nom}</button>`).join('')}</nav>
      <section class="bloc sp-zone" hidden></section>
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('[data-onglet]').forEach((b) => b.addEventListener('click', () => ouvrir(b.dataset.onglet as Onglet)));
  app.querySelector('[data-chat-general-ouvrir]')?.addEventListener('click', () => ouvrirChatGeneral());
  noterJarvisDecouvert(); // plus besoin de l'annonce où JARVIS se présente
  if (ongletDemande) { const o = ongletDemande; ongletDemande = null; ouvrir(o); }
}

function dire(texte: string, pose: PoseJarvis) {
  app.querySelector('.sp-bulle')!.textContent = texte.replace(/ ([?!:;])/g, '\u00a0$1'); // pas de « ? » seul sur sa ligne
  app.querySelector<HTMLImageElement>('.sp-pose')!.src = poseJarvis(pose);
}

function ouvrir(o: Onglet) {
  app.querySelectorAll<HTMLElement>('[data-onglet]').forEach((b) => b.classList.toggle('actif', b.dataset.onglet === o));
  const zone = app.querySelector<HTMLElement>('.sp-zone')!;
  zone.hidden = false;
  if (o === 'question') questions(zone);
  else if (o === 'probleme') probleme(zone);
  else if (o === 'idee') { dire('Une idée ? J\'adore. Je la transmets à Corentin, qui lit toutes les propositions.', 'idee'); idee(zone); }
  else void mesSignalements(zone);
  zone.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- Questions fréquentes ----------

function questions(zone: HTMLElement) {
  dire('Voici les questions qu\'on me pose le plus souvent. Touche celle qui t\'intéresse.', 'presente');
  zone.innerHTML = `<h2>Questions fréquentes</h2>${FAQ_SUPPORT.map((q) => `
    <details class="sp-faq"><summary>${echap(q.question)}</summary>
      <p class="sp-reponse"><img src="${visageJarvis(q.humeur)}" alt="" width="36" height="36"><span>${echap(q.reponse)}</span></p></details>`).join('')}
    <p class="note">Pas ta question ? Envoie-la avec « Proposer une idée » : JARVIS l'ajoutera ici.</p>`;
}

// ---------- Signaler un problème : choix rapides (A), problèmes connus (B) ----------

function probleme(zone: HTMLElement) {
  dire('Que se passe-t-il ? Choisis ce qui ressemble le plus à ton problème.', 'tablette');
  zone.innerHTML = `<h2>Signaler un problème</h2>
    <div class="sp-puces">${CHOIX_RAPIDES.map((c) => `<button class="sp-puce" data-choix="${c.id}">${echap(c.nom)}</button>`).join('')}</div>
    <div class="sp-suite"></div>`;
  zone.querySelectorAll<HTMLButtonElement>('[data-choix]').forEach((b) => b.addEventListener('click', () => {
    zone.querySelectorAll('.sp-puce').forEach((x) => x.classList.toggle('actif', x === b));
    suite(zone.querySelector('.sp-suite')!, CHOIX_RAPIDES.find((c) => c.id === b.dataset.choix)!);
  }));
}

function suite(el: HTMLElement, choix: (typeof CHOIX_RAPIDES)[number]) {
  const connus = chercherProblemes('', choix.theme, 4);
  dire(repliqueChoix(connus.length), connus.length ? 'presente' : 'bras-croises');
  el.innerHTML = `
    <label class="av-libre">Dis-m'en un peu plus (facultatif)
      <input name="sp-texte" maxlength="200" placeholder="Exemple : la bannière de l'Avent a disparu"></label>
    <div class="sp-liste"></div>
    <button class="principal" data-envoyer-nouveau>Mon problème n'est pas dans la liste</button>`;
  const liste = el.querySelector<HTMLElement>('.sp-liste')!;
  const champ = el.querySelector<HTMLInputElement>('[name="sp-texte"]')!;
  const afficher = (l: ProblemeConnu[]) => {
    liste.innerHTML = l.map((p) => `
      <article class="sp-connu-carte">
        <h3><img src="${visageJarvis(p.humeur)}" alt="" width="32" height="32"> ${echap(p.titre)}</h3>
        <p>${echap(p.solution)}</p>
        <div class="sv-boutons"><button class="secondaire" data-regle>C'est réglé</button><button class="lien" data-toujours="${p.id}">Toujours pas : envoyer un signalement</button></div>
      </article>`).join('');
    liste.querySelectorAll('[data-regle]').forEach((b) => b.addEventListener('click', () => {
      dire(REPLIQUE_REGLE, 'victoire');
      app.querySelector('.sp-jarvis')!.scrollIntoView({ behavior: 'smooth' });
    }));
    liste.querySelectorAll<HTMLButtonElement>('[data-toujours]').forEach((b) => b.addEventListener('click', () => {
      const p = l.find((x) => x.id === b.dataset.toujours)!;
      dire('Désolé que ça continue. Raconte-moi tout : je transmets à Corentin.', 'desole');
      fenetreBug(`${p.titre} : toujours pas réglé. ${champ.value ? `${champ.value}. ` : ''}`, null, { theme: p.theme, depuisSupport: true });
    }));
  };
  afficher(connus);
  let attente = 0;
  champ.addEventListener('input', () => {
    clearTimeout(attente);
    attente = window.setTimeout(() => afficher(champ.value.trim() ? chercherProblemes(champ.value, choix.theme, 4) : connus), 300);
  });
  el.querySelector('[data-envoyer-nouveau]')!.addEventListener('click', () => {
    dire('D\'accord. Décris-moi le problème, avec une capture si tu peux.', 'tablette');
    fenetreBug(champ.value.trim() || choix.debut, null, { theme: choix.theme, depuisSupport: true });
  });
}

// ---------- Proposer une idée ----------

function idee(zone: HTMLElement) {
  zone.innerHTML = `<h2>Proposer une idée</h2>
    <p>Un mode de jeu, une carte, un réglage, une question qui manque ici : toutes les idées sont lues.</p>
    <button class="principal" data-idee>Écrire mon idée</button>`;
  zone.querySelector('[data-idee]')!.addEventListener('click', () => fenetreBug('', null, { idee: true }));
}

// ---------- Mes signalements ----------

async function mesSignalements(zone: HTMLElement) {
  dire('Voici le suivi de ce que tu m\'as envoyé. Je mets à jour l\'état dès que je m\'en occupe.', 'tablette');
  zone.innerHTML = '<h2>Mes signalements</h2><p class="note">Chargement…</p>';
  try {
    const l = await lireMesSignalements();
    zone.innerHTML = `<h2>Mes signalements</h2>${!l.length ? '<p>Tu n\'as encore rien envoyé.</p>' : `<ul class="sp-mes">${l.map((x) => {
      const e = etatPourJoueur(x.statut);
      return `<li class="sp-mon">
        <div class="sp-mon-tete"><b>${echap(nomTheme(x.theme))}</b><span class="sp-etat ${x.statut}">${e.texte}</span></div>
        <p class="note">${x.envoye ? new Date(x.envoye).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : ''}</p>
        <p>${echap(x.texte.length > 160 ? `${x.texte.slice(0, 160)}…` : x.texte)}</p>
        ${x.note ? `<p class="sp-reponse"><img src="${visageJarvis(e.humeur)}" alt="" width="32" height="32"><span>${echap(x.note)}</span></p>` : ''}
      </li>`;
    }).join('')}</ul>`}`;
  } catch {
    zone.innerHTML = '<h2>Mes signalements</h2><p class="erreur">Impossible de les lire pour l\'instant (pas de connexion ?). Réessaie dans un moment.</p>';
  }
}
