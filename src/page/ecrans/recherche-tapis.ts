// Le classé sur le tapis (Tapis Libre à deux, étape 3b, Corentin, QCM du 19/12/2026) : chercher un lutteur en ligne pendant la
// même durée que le classé aux cartes, dans sa propre file (attenteTapis), avec la même mise en relation (../recherche.ts) ;
// personne : l'ordinateur, selon la division (src/moteur/classe-tapis.ts). Le combat : le Tapis Libre à deux, en Lutte libre.
import { REGLES } from '../../moteur';
import { niveauOrdiTapis } from '../../moteur/classe-tapis';
import { idCombatJoueur, idCombatOrdinateur, noterLancement } from '../combats-classes';
import { effacerFicheAttente, ecrireFicheAttente, lireFileAttente, sessionActuelle } from '../firebase';
import { decider, dureeRecherche } from '../recherche';
import { versionTest } from '../canal';
import { nouveauCodeTapis } from '../tapis-fil';
import { jouer } from '../son';
import { S, app, echap } from './commun';
import { coucherEcran } from './menu-principal';
import { ecranAmis } from './amis';
import { compterClasseOrdi, marquerClasseTapis, monModele, ouvrirSalleTapisLibre } from './tapis-libre-ligne';
import { ouvrirTapisLibre } from './tapis-libre';
import '../tapis-libre/tapis-libre.css';

const T = REGLES.classement.tapis;
const FILE = 'attenteTapis' as const;
let enCours = 0;

export function arreterRechercheTapis(): void {
  if (!enCours) return;
  enCours = 0;
  void effacerFicheAttente(FILE).catch(() => {});
}

/** Personne : l'ordinateur sur le tapis, avec mon lutteur ; le combat compte à moitié. */
function contreOrdinateur(): void {
  arreterRechercheTapis();
  S.idClasse = idCombatOrdinateur(sessionActuelle()?.uid ?? 'anonyme');
  noterLancement(S.idClasse, 'ordinateur');
  const niveau = niveauOrdiTapis(S.collection.classement.division);
  const debut = performance.now();
  let fini = false;
  const duree = () => (performance.now() - debut) / 1000;
  marquerClasseTapis(`${S.idClasse}-tapis`, true); // appli fermée en plein combat : abandon compté au prochain lancement
  // Une autre page s'ouvre (menu, lien) avant la fin : l'abandon tout de suite.
  const ailleurs = () => { if (!fini) { fini = true; compterClasseOrdi(false, 'abandon', duree()); } };
  window.addEventListener('hashchange', ailleurs, { once: true });
  ouvrirTapisLibre('libre', {
    modele: 'rival', joueur: monModele(), nom: T.nomOrdi, niveau,
    fin: (gagne, raison) => { fini = true; window.removeEventListener('hashchange', ailleurs); return compterClasseOrdi(gagne, raison === 'abandon' || raison === 'coupure' ? raison : 'combat', duree()); },
  }, () => {
    // Quitter le tapis avant la fin d'un combat classé : un abandon (comme aux cartes).
    window.removeEventListener('hashchange', ailleurs);
    if (!fini) { fini = true; compterClasseOrdi(false, 'abandon', duree()); }
    ecranAmis();
  }, undefined, { direct: true, niveau });
}

export function ecranRechercheTapis(): void {
  const num = ++enCours;
  const d = S.collection.classement.division;
  const dureeMs = dureeRecherche(S.collection.classement.derniereEnLigne);
  app.innerHTML = `<main class="pt-menu pt-ecran-aventure pt-ecran-tapis pt-ecran tll" aria-label="${echap(T.recherche)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-rt="annuler">‹ Annuler</button>
      <h1 class="pt-titre pt-av-titre">${echap(T.bouton)}</h1>
      <span class="pt-vide"></span>
    </header>
    <div class="tll-attente">
      <p class="tll-sur">${echap(T.rechercheTexte.replace('{s}', String(dureeMs / 1000)))}</p>
      <p class="pt-titre tll-grand" data-rt="compte">${Math.ceil(dureeMs / 1000)}</p>
      <p class="tll-etat" data-rt="etat" role="status">Connexion…</p>
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.tll')!;
  const etat = page.querySelector<HTMLElement>('[data-rt="etat"]')!, compte = page.querySelector<HTMLElement>('[data-rt="compte"]')!;
  page.querySelector('[data-rt="annuler"]')!.addEventListener('click', () => { jouer('clic'); arreterRechercheTapis(); ecranAmis(); });
  coucherEcran(page);
  window.addEventListener('hashchange', () => { if (enCours === num) arreterRechercheTapis(); }, { once: true }); // une autre page : la recherche s'arrête
  let fiche: { d: number; avec?: string; code?: string } = { d };
  let debut: number | null = null, proposeA: number | null = null;
  const debutLocal = Date.now();
  const actif = () => enCours === num && !!document.querySelector('[data-rt="etat"]');
  const montrer = (texte: string, reste: number) => { etat.textContent = texte; compte.textContent = String(Math.max(0, Math.ceil(reste / 1000))); };
  const versOrdinateur = () => {
    arreterRechercheTapis();
    montrer(T.ordiTexte.replace('{v}', String(T.victoireOrdi)).replace('{d}', String(REGLES.classement.ordiSiPersonne.defaite)), 0);
    setTimeout(() => { if (document.querySelector('[data-rt="etat"]')) contreOrdinateur(); }, 1800); // « Annuler » entre-temps : rien
  };
  const tour = async () => {
    if (!actif()) return;
    // Version de test : jamais mise en relation avec les vrais joueurs (comme le classé aux cartes).
    if (versionTest) return versOrdinateur();
    try {
      await ecrireFicheAttente(fiche, FILE);
      const { file, maintenant, uid } = await lireFileAttente(FILE);
      if (!actif()) return;
      debut ??= maintenant;
      const ecoule = maintenant - debut;
      montrer('Recherche en cours…', dureeMs - ecoule);
      const dec = decider(uid, file, maintenant, debut, proposeA, nouveauCodeTapis);
      if (dec.action === 'proposer') { fiche = { d, avec: dec.avec, code: dec.code }; proposeA = maintenant; montrer('Un lutteur est disponible…', dureeMs - ecoule); }
      else if (dec.action === 'annuler') { fiche = { d }; proposeA = null; }
      else if (dec.action === 'rejoindre') {
        enCours = 0;
        S.idClasse = idCombatJoueur(dec.code);
        noterLancement(S.idClasse, 'joueur');
        if (dec.role === 'invite') {
          await ecrireFicheAttente({ d, avec: dec.avec, code: dec.code }, FILE);
          setTimeout(() => void effacerFicheAttente(FILE).catch(() => {}), 12_000);
          return ouvrirSalleTapisLibre(dec.code, 'invite', undefined, true);
        }
        void effacerFicheAttente(FILE).catch(() => {});
        return ouvrirSalleTapisLibre(dec.code, 'hote', { mode: 'libre' }, true);
      }
      if (ecoule >= dureeMs && !fiche.avec) return versOrdinateur();
    } catch {
      // Sans réseau, ou file pas encore permise par le serveur (avant la publication du soir) : l'ordinateur au bout du temps.
      const reste = dureeMs - (Date.now() - debutLocal);
      if (reste <= 0 && !fiche.avec) return versOrdinateur();
      montrer('Recherche en cours…', reste);
    }
    setTimeout(() => void tour(), 2000);
  };
  void tour();
}
