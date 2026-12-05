// Chat général tenu par JARVIS (Corentin, 04/12/2026) : onglet « Chat » de Social, ouvert aussi depuis JARVIS
// (bouton rond et page Support). En haut, les infos d'événement de JARVIS et les messages épinglés ; puis les
// messages (relus toutes les 5 secondes tant que l'onglet est ouvert). Tout joueur avec un compte écrit ; les
// moins de 15 ans ont un filtre plus strict (serveur). L'administrateur publie en « Équipe WBC », épingle,
// supprime, rend muet et rétablit un message masqué.
// Pastille : nouveaux messages depuis la dernière visite, sur l'onglet « Chat » et sur le badge rond de JARVIS.

import { boutonReacChat, brancherReacChat, htmlReactionChat, zoneReacChat } from '../reactions';
import { ouvrirFicheJoueur } from './fiche-joueur';
import { app, echap } from './commun';
import { icone } from './icones';
import { sessionActuelle } from '../firebase';
import { estAdmin } from '../dev';
import { accord } from '../stats';
import { ageChat, declarerAgeChat } from '../clan';
import { jourParis } from '../phrases-chargement';
import { visageJarvis } from '../support';
import { TAILLE_MESSAGE } from '../../../functions/src/chat-general-regles';
import { actionChat, infosEvenement, lireChat, majCompte, noterLu, pastilleChat, verifierNouveaux, type MessageLu } from '../chat-general';
import { ligneDecompteNoel, tournoiNoelAffiche } from './tournoi-noel';
import { S } from './commun';

// ---------- Onglets de Social : Amis | Chat ----------
export type OngletSocial = 'amis' | 'chat';
export let ongletSocial: OngletSocial = 'amis';
export const choisirOngletSocial = (o: OngletSocial) => { ongletSocial = o; };
// Ouvre le chat (depuis JARVIS) : Social, onglet Chat.
export function ouvrirChatGeneral() {
  ongletSocial = 'chat';
  if (location.hash === '#social') dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = '#social';
}
const pastille = (n: number) => (n > 0 ? `<span class="pastille-chat" aria-label="${n} nouveau${n > 1 ? 'x' : ''} message${n > 1 ? 's' : ''}">${n > 9 ? '9+' : n}</span>` : '');
export const ongletsSocial = () => `<nav class="onglets-classement onglets-social marge" role="tablist">
  <button type="button" role="tab" class="${ongletSocial === 'amis' ? 'actif' : ''}" aria-selected="${ongletSocial === 'amis'}" data-onglet-social="amis">${icone('social')} Amis</button>
  <button type="button" role="tab" class="${ongletSocial === 'chat' ? 'actif' : ''}" aria-selected="${ongletSocial === 'chat'}" data-onglet-social="chat">${icone('chat')} Chat${ongletSocial === 'chat' ? '' : pastille(pastilleChat())}</button>
</nav>`;

// ---------- Pastilles (onglet Chat et badge rond de JARVIS) ----------
export function majPastilles() {
  const n = pastilleChat();
  const b = document.querySelector<HTMLElement>('.bouton-bug');
  if (b) {
    b.querySelector('.pastille-chat')?.remove();
    b.classList.toggle('avec-pastille', n > 0);
    if (n > 0) b.insertAdjacentHTML('beforeend', pastille(n));
  }
  const o = document.querySelector<HTMLElement>('[data-onglet-social="chat"]');
  if (o) { o.querySelector('.pastille-chat')?.remove(); if (ongletSocial !== 'chat' || location.hash !== '#social') o.insertAdjacentHTML('beforeend', pastille(n)); }
}
// Vérifie les nouveaux messages toutes les 2 minutes (seulement avec une session déjà ouverte, page visible).
let pastilleLancee = false;
export function demarrerPastilleChat() {
  if (pastilleLancee) return;
  pastilleLancee = true;
  const verifier = () => {
    const s = sessionActuelle();
    if (!s || document.hidden || (location.hash === '#social' && ongletSocial === 'chat')) return;
    void verifierNouveaux(s.uid).then((change) => { if (change) majPastilles(); }).catch(() => undefined);
  };
  setTimeout(verifier, 8000);
  setInterval(verifier, 120_000);
  addEventListener('hashchange', () => setTimeout(majPastilles, 50));
}

// ---------- L'onglet Chat ----------
let minuteur = 0;
const heure = (q: number) => new Date(q).toLocaleString('fr-FR', { hour: '2-digit', minute: '2-digit', ...(Date.now() - q > 20 * 3_600_000 ? { day: 'numeric', month: 'short' } : {}) });

export const blocChatGeneral = () => '<section class="bloc chat-general" data-chat-general aria-label="Chat général"></section>';

function infos(): string {
  const tournoi = tournoiNoelAffiche() ? { titre: 'Tournoi de Noël', ligne: ligneDecompteNoel() } : null;
  const l = infosEvenement(jourParis(Date.now()), tournoi);
  if (!l.length) return '';
  return `<ul class="cg-infos">${l.map((i) => `<li><a class="cg-info" href="${i.lien ?? '#'}"><img src="${visageJarvis('sourire')}" alt="" width="28" height="28"><span><b>${echap(i.titre)}</b><small>${echap(i.texte)}</small></span></a></li>`).join('')}</ul>`;
}

export function htmlMessage(m: MessageLu, moi: string, admin: boolean): string {
  const lui = m.uid === moi;
  const classe = m.type === 'jarvis' ? 'jarvis' : m.type === 'equipe' ? 'equipe' : lui ? 'moi' : '';
  const nom = m.type === 'jarvis' ? `<img src="${visageJarvis('sourire')}" alt="" width="20" height="20"> JARVIS` : m.type === 'equipe' ? `${icone('equipe-wbc')} Équipe WBC` : echap(m.pseudo);
  const liens: string[] = [];
  if (m.type === 'joueur' && !lui && !m.masque) liens.push(`<button class="lien" data-cg="signaler" data-id="${m.id}">Signaler</button>`);
  if (admin) {
    liens.push(`<button class="lien" data-cg="epingler" data-id="${m.id}" data-epingle="${m.epingle ? '' : '1'}">${m.epingle ? 'Désépingler' : 'Épingler'}</button>`);
    if (m.masque) liens.push(`<button class="lien" data-cg="retablir" data-id="${m.id}">Rétablir</button>`);
    if (m.type === 'joueur' && !lui) liens.push(`<button class="lien" data-fiche-joueur="${echap(m.uid)}" data-pseudo="${echap(m.pseudo)}">Profil</button>`);
    if (m.type === 'joueur' && !lui) liens.push(`<button class="lien" data-cg="muet" data-uid="${echap(m.uid)}" data-duree="24h">Muet 24 h</button><button class="lien danger" data-cg="muet" data-uid="${echap(m.uid)}" data-duree="toujours">Muet toujours</button>`);
  }
  if (admin || (m.type === 'joueur' && lui)) liens.push(`<button class="lien danger" data-cg="supprimer" data-id="${m.id}">Supprimer</button>`);
  return `<li class="message-clan cg-message ${classe}${m.epingle ? ' epingle' : ''}">
    <span class="mc-tete"><strong>${nom}</strong><small>${m.epingle ? '📌 ' : ''}${heure(m.quand)}</small></span>
    ${m.cite ? `<blockquote class="cg-cite"><b>${echap(m.cite.pseudo)}</b> : ${echap(m.cite.texte)}</blockquote>` : ''}
    ${m.masque ? '<p class="note">Message masqué par JARVIS.</p>' : m.reaction ? htmlReactionChat(m.reaction) : `<p>${echap(m.texte)}</p>`}
    ${m.image ? `<img class="cg-image" src="${echap(m.image)}" alt="Annonce de JARVIS" loading="lazy" width="640" height="800">` : ''}
    ${m.lien ? `<a class="secondaire cg-bouton" href="${echap(m.lien)}">${echap(m.bouton ?? 'Voir')}</a>` : ''}
    ${liens.length ? `<span class="mc-liens">${liens.join('')}</span>` : ''}
  </li>`;
}

export function demarrerChatGeneral() {
  clearInterval(minuteur);
  const zone = app.querySelector<HTMLElement>('[data-chat-general]');
  if (!zone) return;
  const s = sessionActuelle();
  const compte = !!s?.compte;
  const admin = estAdmin();
  // Âge : déjà dit par l'accord des statistiques ou par le chat du pôle ; sinon demandé une fois (tout le
  // monde écrit, mais les moins de 15 ans ont un filtre plus strict).
  if (ageChat() === null && accord().age15) declarerAgeChat(true);
  if (compte && !admin && ageChat() === null) {
    zone.innerHTML = `<h2>Chat général</h2><p>Avant d'écrire : as-tu <strong>15 ans ou plus</strong> ?</p>
      <p class="note">Si tu as moins de 15 ans, JARVIS t'aide à rester prudent : pas d'âge, de ville, d'école ni de rendez-vous ailleurs.</p>
      <div class="deck-boutons"><button class="principal" data-age="oui">Oui, 15 ans ou plus</button><button class="secondaire" data-age="non">Non, moins de 15 ans</button></div>`;
    zone.querySelectorAll<HTMLButtonElement>('[data-age]').forEach((b) => b.addEventListener('click', () => { declarerAgeChat(b.dataset.age === 'oui'); demarrerChatGeneral(); }));
    return;
  }
  const moins15 = !admin && ageChat() !== 'oui';
  zone.innerHTML = `<h2>Chat général <small>avec JARVIS</small></h2>
    ${infos()}
    <ul class="cg-epingles" data-cg-epingles></ul>
    <p class="note">Sois respectueux. Pas de liens, réseaux sociaux, numéros ni e-mails${moins15 ? ' ; ni âge, ville, école ou rendez-vous ailleurs' : ''}. Pose une question sur le jeu : JARVIS te répond.</p>
    <ol class="messages-clan cg-messages" aria-live="polite"><li class="note">Chargement du chat…</li></ol>
    ${compte ? `<form class="form-chat" data-form-cg>
      <label class="visuellement-cache" for="message-cg">Ton message</label>
      <textarea id="message-cg" maxlength="${TAILLE_MESSAGE}" rows="2" placeholder="Écris à tous les coachs…"></textarea>
      <button class="principal" type="submit">Envoyer</button>${boutonReacChat()}
      ${admin ? `<span class="cg-admin"><label><input type="checkbox" data-cg-equipe checked> ${icone('equipe-wbc')} En « Équipe WBC »</label><label><input type="checkbox" data-cg-epingle> Épingler</label></span>` : ''}
    </form>${zoneReacChat(S.collection)}` : '<p class="note">Pour écrire, crée ton compte : Profil, puis « Mon compte ». Tu peux déjà lire le chat.</p>'}
    <p class="erreur etat-chat" role="alert"></p>`;
  const liste = zone.querySelector<HTMLElement>('.cg-messages')!;
  const epingles = zone.querySelector<HTMLElement>('[data-cg-epingles]')!;
  const etat = zone.querySelector<HTMLElement>('.etat-chat')!;
  const moi = s?.uid ?? '';
  let dernier = '';
  const relire = async (forcer = false) => {
    if (location.hash !== '#social' || ongletSocial !== 'chat' || !document.body.contains(liste)) { clearInterval(minuteur); return; }
    if (document.hidden && !forcer) return;
    let r;
    try { r = await lireChat(); } catch { etat.textContent = 'Pas de connexion au chat : nouvel essai dans quelques secondes.'; return; }
    etat.textContent = '';
    const cle = [...r.messages, ...r.epingles].map((m) => `${m.id}${m.masque ? 'm' : ''}${m.epingle ? 'e' : ''}`).join(',');
    if (cle === dernier && !forcer) return;
    dernier = cle;
    epingles.innerHTML = r.epingles.map((m) => htmlMessage(m, moi, admin)).join('');
    const enBas = liste.scrollHeight - liste.scrollTop - liste.clientHeight < 40;
    const fil = r.messages.filter((m) => !m.epingle); // les épinglés sont déjà en haut
    liste.innerHTML = fil.length ? fil.map((m) => htmlMessage(m, moi, admin)).join('') : '<li class="note">Aucun message pour l\'instant : lance la discussion !</li>';
    if (enBas || !liste.dataset.vu) { liste.scrollTop = liste.scrollHeight; liste.dataset.vu = '1'; }
    const dernierQuand = r.messages.at(-1)?.quand;
    if (dernierQuand) noterLu(dernierQuand);
    if (majCompte(0)) majPastilles();
  };
  // Actions sur un message (confirmation par un 2e toucher pour signaler, supprimer, rendre muet).
  zone.addEventListener('click', async (ev) => {
    // Fiche du joueur (administrateur, 04/12/2026) : profil et « Offrir un cadeau ».
    const fiche = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-fiche-joueur]');
    if (fiche) { void ouvrirFicheJoueur(fiche.dataset.ficheJoueur!, fiche.dataset.pseudo ?? ''); return; }
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-cg]');
    if (!b) return;
    const action = b.dataset.cg!;
    if (action !== 'epingler' && action !== 'retablir' && !b.dataset.confirme) { b.dataset.confirme = '1'; b.textContent = `${b.textContent} ? Touche encore`; return; }
    b.disabled = true;
    try {
      const data: Record<string, unknown> = { action };
      if (b.dataset.id) data.id = b.dataset.id;
      if (action === 'epingler') data.epingle = b.dataset.epingle === '1';
      if (action === 'muet') { data.uid = b.dataset.uid; data.duree = b.dataset.duree; }
      await actionChat(data);
      etat.textContent = action === 'signaler' ? 'Merci : JARVIS a bien noté ton signalement.' : action === 'muet' ? 'Joueur mis en pause dans le chat.' : '';
      await relire(true);
    } catch (e) { etat.textContent = (e as Error).message; b.disabled = false; }
  });
  const form = zone.querySelector<HTMLFormElement>('[data-form-cg]');
  form?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const champ = form.querySelector('textarea')!;
    const texte = champ.value.trim();
    if (!texte) return;
    const bouton = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    bouton.disabled = true;
    try {
      const equipe = !!form.querySelector<HTMLInputElement>('[data-cg-equipe]')?.checked;
      const epingle = !!form.querySelector<HTMLInputElement>('[data-cg-epingle]')?.checked;
      await actionChat({ action: 'envoyer', texte, pseudo: S.collection.coach, age15: ageChat() === 'oui', ...(equipe ? { equipe, epingle } : {}) });
      champ.value = '';
      etat.textContent = '';
      liste.dataset.vu = '';
      await relire(true);
    } catch (e) { etat.textContent = (e as Error).message; }
    bouton.disabled = false;
  });
  brancherReacChat(zone, async (reaction) => {
    try {
      await actionChat({ action: 'envoyer', reaction, pseudo: S.collection.coach, age15: ageChat() === 'oui' });
      etat.textContent = '';
      liste.dataset.vu = '';
      await relire(true);
    } catch (e) { etat.textContent = (e as Error).message; }
  });
  void relire(true);
  minuteur = window.setInterval(() => void relire(), 5000);
}
