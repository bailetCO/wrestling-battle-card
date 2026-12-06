// Écran « Trouver un adversaire » (28/11/2026) : recherche d'un joueur en ligne pendant 45 secondes
// (voir ../recherche.ts), puis, si personne n'est disponible, combat contre l'ordinateur, annoncé.

import { idCombatJoueur, idCombatOrdinateur, noterLancement } from '../combats-classes';
import { sessionActuelle } from '../firebase';
import { REGLES } from '../../moteur';
import { effacerFicheAttente, ecrireFicheAttente, lireFileAttente, lirePrise, publierInvitation, retirerInvitation, verrouillerInvitation } from '../firebase';
import { issuePrise } from '../invitations-classe';
import { nouveauCode } from '../enligne';
import { decider, dureeRecherche } from '../recherche';
import { versionTest } from '../canal';
import { connecter, ecranAmis } from './amis';
import { ecranArene } from './carriere';
import { S, app } from './commun';
import { afficherChargement, fondsRecherche, phaseNemeaDuJour, type Chargement } from '../chargement';

let enCours = 0; // numéro de la recherche en cours (0 : aucune)

// Écran de chargement pendant la recherche (29/11/2026) : les illustrations défilent jusqu'au
// lancement du match (joueur trouvé, ou ordinateur si personne).
let chargement: Chargement | null = null;
const fermerChargement = () => { chargement?.fermer(); chargement = null; };

// Mon invitation au combat classé (03/12/2026) : le code de la salle où le premier joueur qui clique me
// rejoint. Avant de partir ailleurs (annulation, adversaire de la file, ordinateur), je la verrouille.
let monInvitation: string | null = null;
async function fermerInvitation(): Promise<'moi' | 'adversaire'> {
  const code = monInvitation;
  if (!code) return 'moi';
  monInvitation = null;
  const issue = await verrouillerInvitation(code).catch(() => 'moi' as const);
  void retirerInvitation().catch(() => {});
  return issue;
}

export function arreterRecherche() {
  fermerChargement();
  if (!enCours) return;
  enCours = 0;
  void effacerFicheAttente().catch(() => {});
  void fermerInvitation();
}

export function ecranRecherche() {
  const num = ++enCours;
  const d = S.collection.classement.division;
  // Tout premier combat classé (aucun combat en ligne compté jusque-là) : recherche plus courte.
  const dureeMs = dureeRecherche(S.collection.classement.derniereEnLigne);
  app.innerHTML = `
    <main class="amis recherche">
      <header class="titre"><h1>Recherche d'un adversaire…</h1>
        <p>On cherche un joueur de ta division, puis de plus en plus large. Après ${dureeMs / 1000} secondes sans personne, tu affrontes l'ordinateur.</p></header>
      <section class="bloc recherche-bloc">
        <div class="radar" aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="recherche-etat" role="status">Connexion…</p>
        <div class="recherche-jauge" aria-hidden="true"><i style="animation-duration:${dureeMs}ms"></i></div>
        <button class="lien" data-annuler-recherche>Annuler</button>
      </section>
    </main>`;
  const texteEtat = app.querySelector<HTMLElement>('.recherche-etat')!;
  app.querySelector('[data-annuler-recherche]')!.addEventListener('click', () => { arreterRecherche(); ecranAmis(); });
  fermerChargement();
  chargement = afficherChargement({ texte: 'Recherche d\'un adversaire…', barreMs: null, fonds: fondsRecherche(phaseNemeaDuJour()), annuler: () => { chargement = null; arreterRecherche(); ecranAmis(); } });
  // Le texte d'état s'affiche à la fois dans l'écran de recherche et sur l'écran de chargement.
  const etat = { set textContent(t: string) { texteEtat.textContent = t; chargement?.texte(t); } };
  let fiche: { d: number; avec?: string; code?: string } = { d };
  let debut: number | null = null;
  let proposeA: number | null = null;
  const debutLocal = Date.now(); // audit B4 : l'heure du téléphone, pour basculer même sans réseau
  // Un joueur a cliqué sur mon invitation : je l'accueille dans ma salle.
  const avecInvite = (code: string) => {
    enCours = 0;
    monInvitation = null;
    fermerChargement();
    void effacerFicheAttente().catch(() => {});
    void retirerInvitation().catch(() => {});
    S.adversaireInconnu = true;
    S.idClasse = idCombatJoueur(code);
    noterLancement(S.idClasse, 'joueur');
    return connecter(code, 'hote', 'collection');
  };
  // Avant de partir ailleurs : si quelqu'un a pris mon invitation juste avant, c'est lui que j'affronte.
  const partir = async (sinon: () => unknown) => {
    const code = monInvitation;
    if (code && (await fermerInvitation()) === 'adversaire') return avecInvite(code);
    return sinon();
  };
  const versOrdinateur = () => partir(() => { arreterRecherche(); S.ordiEnLigne = true; S.idClasse = idCombatOrdinateur(sessionActuelle()?.uid ?? 'anonyme'); noterLancement(S.idClasse, 'ordinateur'); return ecranArene(false); });
  // Invitation envoyée aux joueurs libres en ligne (l'ancienne, s'il en reste une, est d'abord verrouillée).
  void fermerInvitation().then(() => {
    if (enCours !== num) return;
    const code = nouveauCode();
    monInvitation = code;
    return publierInvitation(code, S.collection.coach ?? 'Coach', d);
  }).catch(() => {});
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
      // Quelqu'un a cliqué sur mon invitation (le premier arrivé, vérifié par Firebase) ?
      const code = monInvitation;
      if (code) {
        const p = issuePrise(await lirePrise().catch(() => null), uid, code);
        if (!actif() || monInvitation !== code) return;
        if (p.etat === 'adversaire') return avecInvite(code);
      }
      debut ??= maintenant;
      const ecoule = maintenant - debut;
      etat.textContent = `Recherche en cours… ${Math.max(0, Math.ceil((dureeMs - ecoule) / 1000))} s`;
      const dec = decider(uid, file, maintenant, debut, proposeA, nouveauCode);
      if (dec.action === 'proposer') { fiche = { d, avec: dec.avec, code: dec.code }; proposeA = maintenant; etat.textContent = 'Un joueur est disponible…'; }
      else if (dec.action === 'annuler') { fiche = { d }; proposeA = null; }
      else if (dec.action === 'rejoindre') {
        // Mon invitation d'abord verrouillée : si un joueur l'a prise juste avant, c'est lui que j'affronte
        // (l'autre joueur de la file, sans réponse, repart chercher tout seul).
        const c = monInvitation;
        if (c && (await fermerInvitation()) === 'adversaire') return avecInvite(c);
        enCours = 0;
        fermerChargement();
        S.adversaireInconnu = true;
        S.idClasse = idCombatJoueur(dec.code);
        noterLancement(S.idClasse, 'joueur');
        if (dec.role === 'invite') {
          // J'accepte : ma fiche le dit à l'autre, puis elle disparaît un peu plus tard.
          await ecrireFicheAttente({ d, avec: dec.avec, code: dec.code });
          setTimeout(() => void effacerFicheAttente().catch(() => {}), 12_000);
          return connecter(dec.code, 'invite');
        }
        void effacerFicheAttente().catch(() => {});
        return connecter(dec.code, 'hote', 'collection');
      }
      if (ecoule >= dureeMs && !fiche.avec) {
        // Personne : combat contre l'ordinateur, annoncé clairement.
        return versOrdinateur();
      }
    } catch {
      // Audit B4 (30/11/2026) : sans réseau, on basculait jamais sur l'ordinateur comme promis.
      if (actif() && Date.now() - debutLocal >= dureeMs && !fiche.avec) return versOrdinateur();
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
