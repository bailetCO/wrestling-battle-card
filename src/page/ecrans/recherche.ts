// Écran « Trouver un adversaire » (28/11/2026) : recherche d'un joueur en ligne pendant 30 secondes
// (voir ../recherche.ts), puis, si personne n'est disponible, combat contre l'ordinateur, annoncé.

import { REGLES } from '../../moteur';
import { effacerFicheAttente, ecrireFicheAttente, lireFileAttente } from '../firebase';
import { nouveauCode } from '../enligne';
import { RECHERCHE, decider } from '../recherche';
import { versionTest } from '../canal';
import { connecter, ecranAmis } from './amis';
import { ecranArene } from './carriere';
import { S, app } from './commun';
import { afficherChargement, type Chargement } from '../chargement';

let enCours = 0; // numéro de la recherche en cours (0 : aucune)

// Écran de chargement pendant la recherche (29/11/2026) : les illustrations défilent jusqu'au
// lancement du match (joueur trouvé, ou ordinateur si personne).
let chargement: Chargement | null = null;
const fermerChargement = () => { chargement?.fermer(); chargement = null; };

export function arreterRecherche() {
  fermerChargement();
  if (!enCours) return;
  enCours = 0;
  void effacerFicheAttente().catch(() => {});
}

export function ecranRecherche() {
  const num = ++enCours;
  const d = S.collection.classement.division;
  app.innerHTML = `
    <main class="amis recherche">
      <header class="titre"><h1>Recherche d'un adversaire…</h1>
        <p>On cherche un joueur de ta division, puis de plus en plus large. Après ${RECHERCHE.dureeMs / 1000} secondes sans personne, tu affrontes l'ordinateur.</p></header>
      <section class="bloc recherche-bloc">
        <div class="radar" aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="recherche-etat" role="status">Connexion…</p>
        <div class="recherche-jauge" aria-hidden="true"><i style="animation-duration:${RECHERCHE.dureeMs}ms"></i></div>
        <button class="lien" data-annuler-recherche>Annuler</button>
      </section>
    </main>`;
  const texteEtat = app.querySelector<HTMLElement>('.recherche-etat')!;
  app.querySelector('[data-annuler-recherche]')!.addEventListener('click', () => { arreterRecherche(); ecranAmis(); });
  fermerChargement();
  chargement = afficherChargement({ texte: 'Recherche d\'un adversaire…', barreMs: null, annuler: () => { chargement = null; arreterRecherche(); ecranAmis(); } });
  // Le texte d'état s'affiche à la fois dans l'écran de recherche et sur l'écran de chargement.
  const etat = { set textContent(t: string) { texteEtat.textContent = t; chargement?.texte(t); } };
  let fiche: { d: number; avec?: string; code?: string } = { d };
  let debut: number | null = null;
  let proposeA: number | null = null;
  const debutLocal = Date.now(); // audit B4 : l'heure du téléphone, pour basculer même sans réseau
  const versOrdinateur = () => { arreterRecherche(); S.ordiEnLigne = true; return ecranArene(false); };
  const actif = () => enCours === num && !!document.querySelector('.recherche');
  const tour = async () => {
    if (!actif()) { if (enCours !== num) return; return fermerChargement(); }
    // Version de test (01/12/2026) : jamais mise en relation avec les vrais joueurs (qui ont la version
    // normale) ; combat contre l'ordinateur directement.
    if (versionTest) {
      etat.textContent = 'Version de test : pas de vrai adversaire, combat contre l\'ordinateur.';
      return void setTimeout(() => { if (actif()) versOrdinateur(); }, 1500);
    }
    try {
      await ecrireFicheAttente(fiche);
      const { file, maintenant, uid } = await lireFileAttente();
      if (!actif()) return;
      debut ??= maintenant;
      const ecoule = maintenant - debut;
      etat.textContent = `Recherche en cours… ${Math.max(0, Math.ceil((RECHERCHE.dureeMs - ecoule) / 1000))} s`;
      const dec = decider(uid, file, maintenant, debut, proposeA, nouveauCode);
      if (dec.action === 'proposer') { fiche = { d, avec: dec.avec, code: dec.code }; proposeA = maintenant; etat.textContent = 'Un joueur est disponible…'; }
      else if (dec.action === 'annuler') { fiche = { d }; proposeA = null; }
      else if (dec.action === 'rejoindre') {
        enCours = 0;
        fermerChargement();
        S.adversaireInconnu = true;
        if (dec.role === 'invite') {
          // J'accepte : ma fiche le dit à l'autre, puis elle disparaît un peu plus tard.
          await ecrireFicheAttente({ d, avec: dec.avec, code: dec.code });
          setTimeout(() => void effacerFicheAttente().catch(() => {}), 12_000);
          return connecter(dec.code, 'invite');
        }
        void effacerFicheAttente().catch(() => {});
        return connecter(dec.code, 'hote', 'collection');
      }
      if (ecoule >= RECHERCHE.dureeMs && !fiche.avec) {
        // Personne : combat contre l'ordinateur, annoncé clairement.
        return versOrdinateur();
      }
    } catch {
      // Audit B4 (30/11/2026) : sans réseau, on basculait jamais sur l'ordinateur comme promis.
      if (actif() && Date.now() - debutLocal >= RECHERCHE.dureeMs && !fiche.avec) return versOrdinateur();
      etat.textContent = 'Connexion difficile… on réessaie.';
    }
    setTimeout(tour, 2000);
  };
  void tour();
}

// Texte du bandeau du choix du lutteur quand personne n'a été trouvé.
export const texteOrdiEnLigne = () => {
  const O = REGLES.classement.ordiSiPersonne;
  return `Aucun joueur disponible pour l'instant : tu affrontes l'ordinateur. Ce combat compte à moitié pour ta division en ligne (victoire +${O.victoire}, défaite −${O.defaite}, abandon −${O.abandon}).`;
};
