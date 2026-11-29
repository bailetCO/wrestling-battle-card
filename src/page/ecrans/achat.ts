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

export function fenetreAchat(produitId: string) {
  const p = REGLES.boutiqueEuros[produitId];
  if (!p) return;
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
