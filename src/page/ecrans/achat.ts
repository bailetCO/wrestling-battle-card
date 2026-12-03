// Achats en euros (étape 8b, 29/11/2026) : fenêtre d'achat (paquets de pièces, Pass Lutteur), envoi vers
// la page de paiement Stripe, et retour dans le jeu (?paiement=ok / ?paiement=annule).
// Le prix est décidé par le serveur (functions/src/regles.ts) ; le jeu n'envoie que l'identifiant du
// produit. Les pièces ou le pass arrivent par le portefeuille (étape 8a), une seule fois.

import { REGLES } from '../../moteur';
import { compteActuel } from '../compte';
import { FIREBASE, connexion } from '../firebase';
import { passActif, tempsRestant } from '../pass';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S } from './commun';
import { fenetreCompte } from './compte';
import { icone } from './icones';
import { annoncer } from './progression';
import { verifierPortefeuille } from './portefeuille';
import type { Produit } from '../../../functions/src/regles';

const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;
export const prixTexte = (centimes: number) => `${(centimes / 100).toFixed(2).replace('.', ',')} €`;

async function creerPaiement(produit: string): Promise<string> {
  const s = await connexion();
  let r: Response;
  try {
    r = await fetch(`${FONCTIONS}/creerPaiement`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ data: { produit, renonciation: true, majeur: true, retour: location.origin + location.pathname } }),
    });
  } catch {
    throw new Error('Impossible de joindre le serveur de paiement. Vérifie ta connexion internet et réessaie.');
  }
  const rep = (await r.json().catch(() => ({}))) as { result?: { url?: string }; error?: { message?: string } };
  if (!r.ok || !rep.result?.url) throw new Error(rep.error?.message ?? (r.status === 404 ? 'Le paiement n\'est pas encore ouvert. Reviens bientôt !' : `Erreur ${r.status}`));
  return rep.result.url;
}

// Démo (1er/12/2026) : achats en euros fermés. Depuis le 03/12/2026 (signalement de Corentin), fermés aussi pour
// l'administrateur : partout un bouton grisé « Bientôt disponible », et l'achat en pièces quand il existe.
export const paiementsFermes = () => !REGLES.paiementsOuverts;

export function fenetreAchat(produitId: string) {
  const p = REGLES.boutiqueEuros[produitId];
  if (!p) return;
  // Démo : paiements en euros fermés pour tous (REGLES.paiementsOuverts).
  if (paiementsFermes()) {
    const f = ouvrirFenetre(`
      <h2>Paiements bientôt disponibles</h2>
      <p>Les achats en euros ouvriront au lancement officiel du jeu. En attendant, profite de la démo : tout se gagne en jouant !</p>
      <button class="principal" data-fermer>J'ai compris</button>`, true);
    f.querySelector('[data-fermer]')?.addEventListener('click', () => fermerFenetre());
    return;
  }
  if (!compteActuel()) {
    const f = ouvrirFenetre(`
      <h2>Un compte pour acheter</h2>
      <p>Pour que ton achat ne soit <b>jamais perdu</b> (changement de téléphone, navigateur vidé…), il est rattaché à ton compte.</p>
      <button class="principal" data-creer>Créer un compte ou me connecter</button>
      <button class="lien" data-fermer>Plus tard</button>`, true);
    f.querySelector('[data-creer]')!.addEventListener('click', () => { fermerFenetre(); fenetreCompte(); });
    return;
  }
  if (p.pass && passActif(S.collection)) return annoncer('Ton pass est déjà actif !', '#pass', '');
  const finProche = p.pass && Number.parseInt(tempsRestant(), 10) < 7 && tempsRestant().includes(' j ');
  const f = ouvrirFenetre(`
    <h2>${p.pass ? icone('pass', 'ps-ico') : icone('sac-pieces', 'ps-ico')} ${p.nom}</h2>
    <p class="achat-prix">${prixTexte(p.centimes)}${p.bonus ? ` <span class="achat-bonus">+${p.bonus} % offerts</span>` : ''}</p>
    ${p.pass ? `<p class="note">Valable jusqu'à la fin de la saison en cours (encore ${tempsRestant()}).</p>` : ''}
    ${finProche ? '<p class="alerte">La saison se termine bientôt : le pass ne durera que quelques jours. Tu peux attendre le 1er du mois.</p>' : ''}
    <label class="case-age"><input type="checkbox" data-renonciation> Je demande la livraison immédiate de mon achat et je renonce à mon droit de rétractation (contenu numérique).</label>
    <label class="case-age"><input type="checkbox" data-majeur> J'ai 18 ans ou plus, ou un de mes parents est d'accord pour cet achat.</label>
    <button class="principal" data-payer>Payer ${prixTexte(p.centimes)}</button>
    <p class="etat-compte" role="status"></p>
    <p class="note">Paiement sécurisé par Stripe (carte, Apple Pay, Google Pay) : le jeu ne voit jamais ta carte. <a href="#legal" data-fermer>Conditions de vente et mentions légales</a>.</p>
    <button class="lien" data-fermer>Annuler</button>`, true);
  const etat = (t: string, err = false) => { const e = f.querySelector('.etat-compte')!; e.textContent = t; e.className = `etat-compte ${err ? 'erreur' : ''}`; };
  f.querySelector('[data-payer]')!.addEventListener('click', async (ev) => {
    const coche = (n: string) => !!f.querySelector<HTMLInputElement>(`[data-${n}]`)?.checked;
    if (!coche('renonciation')) return etat('Coche la case sur la livraison immédiate pour continuer.', true);
    if (!coche('majeur')) return etat('Coche la case : 18 ans ou l\'accord d\'un parent.', true);
    const b = ev.currentTarget as HTMLButtonElement;
    b.disabled = true;
    etat('Préparation du paiement…');
    try {
      location.href = await creerPaiement(p.id);
    } catch (err) {
      etat(err instanceof Error ? err.message : 'Erreur', true);
      b.disabled = false;
    }
  });
}

// Retour de la page de paiement : ?paiement=ok ou ?paiement=annule dans l'adresse.
export function retourPaiement() {
  const q = new URLSearchParams(location.search);
  const r = q.get('paiement');
  if (!r) return;
  q.delete('paiement');
  history.replaceState(null, '', `${location.pathname}${q.toString() ? `?${q}` : ''}${location.hash}`);
  if (r !== 'ok') return void setTimeout(() => annoncer('Paiement annulé', '#', 'Rien n\'a été débité.'), 4500);
  // Stripe prévient le serveur en quelques secondes : on relit le portefeuille plusieurs fois.
  setTimeout(() => annoncer('Merci pour ton achat !', '#', 'Il arrive dans quelques secondes…'), 4500);
  for (const t of [5000, 10_000, 20_000, 40_000]) setTimeout(() => void verifierPortefeuille(true), t);
}

// Achat réussi (30/11/2026, demande de Corentin) : fenêtre « ACHAT RÉUSSI ! », icône du produit, pluie de
// pièces, compteur qui défile de l'ancien au nouveau solde, résumé de l'achat. En fermant, le compteur
// de pièces de l'accueil fait un petit saut doré.
export function fenetreAchatReussi(achats: Produit[], soldeAvant: number, soldeApres: number, passJusqua: string) {
  const pieces = achats.reduce((t, p) => t + p.pieces, 0);
  const pass = achats.some((p) => p.pass);
  const paye = achats.reduce((t, p) => t + p.centimes, 0);
  const fin = passJusqua ? new Date(new Date(passJusqua).getTime() - 1).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';
  const lignes = achats.map((p) => `<li><b>${p.nom}</b> · ${prixTexte(p.centimes)}${p.bonus ? ` <span class="achat-bonus">+${p.bonus} % offerts</span>` : ''}</li>`).join('');
  const pluie = pieces ? `<div class="ar-pluie" aria-hidden="true">${Array.from({ length: 18 }, (_, i) =>
    `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.12}s;--t:${1.1 + (i % 4) * 0.2}s">${icone('piece', 'ar-piece')}</i>`).join('')}</div>` : '';
  const f = ouvrirFenetre(`
    ${pluie}
    <h2 class="onomato rouge ar-titre">ACHAT RÉUSSI !</h2>
    <div class="ar-produit">${icone(pass && !pieces ? 'pass' : 'sac-pieces', 'ar-ico')}</div>
    ${pieces ? `<p class="ar-compteur">${icone('piece', 'ar-piece-ico')}<b data-compteur>${soldeAvant}</b></p><p class="ar-gain">+${pieces} pièces</p>` : ''}
    ${pass ? `<p class="ar-gain">${REGLES.pass.nom} activé${fin ? ` jusqu'au ${fin}` : ''} !</p>` : ''}
    <ul class="ar-resume">${lignes}</ul>
    ${achats.length > 1 ? `<p class="note">Total payé : ${prixTexte(paye)}</p>` : ''}
    ${pieces ? `<p class="note">Ton nouveau solde : <b>${soldeApres} pièces</b>.</p>` : ''}
    ${pass ? '<a class="secondaire lien-bouton" href="#pass" data-fermer>Voir mon pass</a>' : ''}
    <button class="principal" data-fermer>Super !</button>`, true);
  f.classList.add('voile-achat');
  const b = f.querySelector<HTMLElement>('[data-compteur]');
  if (b) {
    const debut = performance.now(), duree = 1500;
    const pas = (t: number) => {
      const k = Math.min(1, (t - debut - 500) / duree);
      if (k > 0) b.textContent = String(Math.round(soldeAvant + (soldeApres - soldeAvant) * (1 - (1 - k) ** 3)));
      if (k < 1) requestAnimationFrame(pas);
      else b.classList.add('fini');
    };
    requestAnimationFrame(pas);
  }
  f.addEventListener('click', (ev) => {
    if (!(ev.target as HTMLElement).closest('[data-fermer]')) return;
    setTimeout(() => document.querySelectorAll('.lb-monnaie[href="#boutique"], .entete-pieces, .monnaie-pieces').forEach((m) => {
      m.classList.remove('saut-dore'); void (m as HTMLElement).offsetWidth; m.classList.add('saut-dore');
    }), 50);
  });
}
