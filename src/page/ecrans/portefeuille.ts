// Portefeuille dans le jeu (étape 8a, 29/11/2026) : à chaque passage par l'accueil (au plus une fois
// par minute), le jeu lit le portefeuille en ligne et ajoute les nouveaux crédits (achats, cadeaux),
// une seule fois chacun. Formulaire « Créditer un joueur » pour l'administrateur (profil).

import { offrirCreateurs } from '../createurs-offerts';
import { compteActuel } from '../compte';
import { sauver } from '../collection';
import { achatDe, appliquerPortefeuille } from '../portefeuille';
import { fenetreAchatReussi } from './achat';
import { passPaye, passPieces } from '../pass';
import { crediterJoueur, lirePortefeuille } from '../portefeuille-en-ligne';
import { S, echap } from './commun';
import { annoncer } from './progression';
import { route } from './navigation';

let derniereLecture = 0;
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export async function verifierPortefeuille(forcer = false) {
  if (!compteActuel()) return;
  if (!forcer && Date.now() - derniereLecture < 60_000) return;
  derniereLecture = Date.now();
  let p;
  try { p = await lirePortefeuille(); } catch { return; } // pas de réseau : on réessaiera plus tard
  if (!p) return;
  const passAvant = S.collection.passJusqua;
  const soldeAvant = S.collection.dollars;
  const nouveaux = appliquerPortefeuille(S.collection, p);
  // Créateurs gagnés aux classements (02/12/2026) : débloqués tout de suite, annoncés par Darius.
  const gagnes = await offrirCreateurs(S.collection);
  if (gagnes.length) { sauver(S.collection); annoncer(`🏆 Classement : tu gagnes ${gagnes.join(', ')} !`, '#recompenses', 'Ta place dans le top de la semaine te rapporte un créateur : ouvre ta récompense.'); }
  if (!nouveaux.length && passAvant === S.collection.passJusqua) return;
  sauver(S.collection);
  if (!S.tapisLigne && ['', '#', '#menu', '#accueil', '#profil'].includes(location.hash) && !document.querySelector('.voile, .scene-dialogue')) route(); // jamais par-dessus un combat 3D (25/12/2026)
  if (!nouveaux.length) return;
  // Achats en euros (30/11/2026) : la fenêtre « ACHAT RÉUSSI ! » avec le résumé ; les cadeaux gardent l'annonce.
  const achats = nouveaux.map(achatDe).filter((x): x is NonNullable<typeof x> => !!x);
  if (achats.length) return fenetreAchatReussi(achats, soldeAvant, S.collection.dollars, S.collection.passJusqua);
  const pieces = nouveaux.reduce((t, x) => t + x.pieces, 0);
  const jours = nouveaux.reduce((t, x) => t + x.passJours, 0);
  const boosters = nouveaux.reduce((t, x) => t + (x.rares ?? 0) + (x.epiques ?? 0) + (x.classiques ?? 0), 0);
  const cartes = nouveaux.reduce((t, x) => t + (x.champions ?? 0) + (x.legendaires ?? 0) + (x.cartes?.length ?? 0), 0);
  const buffs = nouveaux.reduce((t, x) => t + Object.values(x.buffs ?? {}).reduce((a, b) => a + (Number(b) || 0), 0), 0);
  const quoi = [pieces ? pluriel(pieces, 'pièce') : '', jours ? `${pluriel(jours, 'jour')} de pass` : '', boosters ? pluriel(boosters, 'booster') : '', cartes ? pluriel(cartes, 'carte') : '', buffs ? pluriel(buffs, 'buff') : ''].filter(Boolean).join(' et ');
  annoncer(`🎁 Tu as reçu ${quoi} !`, '#recompenses', nouveaux.map((x) => x.motif).filter(Boolean).join(' · ') || 'Merci !');
}

// Ligne du profil : état du pass mensuel.
export function textePass(): string {
  if (passPieces(S.collection) && !passPaye(S.collection)) return 'Pass Lutteur actif jusqu\'à la fin de la saison (acheté avec des pièces)';
  const fin = S.collection.passJusqua ? new Date(S.collection.passJusqua) : null;
  if (!fin || Number.isNaN(fin.getTime()) || fin <= new Date()) return '';
  return `Pass mensuel actif jusqu'au ${fin.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

// Bloc administrateur du profil : créditer des pièces ou des jours de pass à un joueur (par e-mail).
export const blocAdminCredit = () => `
  <section class="bloc admin-credit">
    <h2>🛠 Administration : créditer un joueur</h2>
    <p class="note">Ajoute des pièces et/ou des jours de pass au compte d'un joueur (cadeau, dépannage, test). Il les reçoit à sa prochaine visite de l'accueil.</p>
    <form class="form-compte" data-admin-credit novalidate>
      <label>E-mail du compte du joueur<input type="email" name="email" required autocomplete="off"></label>
      <label>Pièces<input type="number" name="pieces" min="0" max="100000" step="1" value="0" inputmode="numeric"></label>
      <label>Jours de pass<input type="number" name="passJours" min="0" max="366" step="1" value="0" inputmode="numeric"></label>
      <label>Motif (le joueur le voit)<input type="text" name="motif" maxlength="100" placeholder="Cadeau, remboursement…"></label>
      <button class="principal" type="submit">Créditer</button>
      <p class="etat-compte" role="status"></p>
    </form>
  </section>`;

export function brancherAdminCredit(racine: ParentNode) {
  const f = racine.querySelector<HTMLFormElement>('[data-admin-credit]');
  if (!f) return;
  const etat = (t: string, err = false) => { const p = f.querySelector('.etat-compte')!; p.textContent = t; p.className = `etat-compte ${err ? 'erreur' : 'succes'}`; };
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = (n: string) => f.querySelector<HTMLInputElement>(`[name=${n}]`)!.value.trim();
    const bouton = f.querySelector<HTMLButtonElement>('button[type=submit]')!;
    bouton.disabled = true;
    etat('Envoi…');
    try {
      const r = await crediterJoueur({ email: v('email'), pieces: Number(v('pieces') || 0), passJours: Number(v('passJours') || 0), motif: v('motif') });
      etat(`C'est fait : ${echap(v('email'))} reçoit ${r.pieces} pièces${r.passJours ? ` et ${r.passJours} jours de pass` : ''}.`);
      f.reset();
      void verifierPortefeuille(true); // si c'est soi-même
    } catch (err) {
      etat(err instanceof Error ? err.message : 'Erreur', true);
    } finally {
      bouton.disabled = false;
    }
  });
}
