// Écrans des statistiques anonymes (bêta) : accord du joueur, page de confidentialité,
// et envoi des fiches à la fin des combats.

import { deposerLot, supprimerMesDonnees } from '../firebase';
import { accord, accordDemande, choisirAccord, choisirMarques, marquesADemander, marquesPermises, enAttente, enregistrer, envoiPermis, envoyerLot, ficheCombat, ficheParcours, type InfosCombat } from '../stats';
import { CONTACT, ESSENTIEL, MISE_A_JOUR, PARTIES } from '../confidentialite';
import { ouvrirFenetre } from './combat';
import { S } from './commun';
import { niveauCompte } from '../collection';
import { valeurOuverture } from '../tableau';
import { estAdmin } from '../dev';
import { versionApercu } from '../canal';
import { marquesPortees, nouvelleVisite, type MarquePartenaire } from '../stats-marques';

// Un guillemet ou un signe « : » ne se retrouve jamais seul au début d'une ligne.
const insecable = (t: string) => t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1');

export { CONTACT };

// ---------- Envoi ----------

let minuterie: ReturnType<typeof setTimeout> | null = null;
function planifierEnvoi(delai = 3000) {
  if (minuterie) return;
  minuterie = setTimeout(async () => {
    minuterie = null;
    await envoyerLot(deposerLot).catch(() => 0);
    if (enAttente()) planifierEnvoi(40_000); // il en reste : lot suivant dans 40 s
  }, delai);
}

export function demarrerStats() {
  if (enAttente()) planifierEnvoi(5000);
  noterOuverture();
  // Point 18 : jeu mis en arrière-plan ou fermé → « depart » (écran et durée) ; retour → « ouverture » du jour.
  let debut = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      const secondes = Math.round((Date.now() - debut) / 1000);
      if (secondes >= 5) noterParcours('depart', `${ecranActuel()}|${Math.min(secondes, 36_000)}`);
    } else {
      debut = Date.now();
      noterOuverture();
    }
  });
}

// ---------- Abandons (point 18, 28/11/2026) ----------

const lireLocal = <T>(k: string, defaut: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? defaut; } catch { return defaut; } };
const ecrireLocal = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée */ } };
const aujourdhui = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const ecart = (a: string, b: string) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86_400_000);

// Une fiche « ouverture » par jour : jour depuis l'arrivée, quête en cours, niveau, jours passés sur la quête.
// Bug B-D (0.69.6) : le jour d'arrivée et la quête en cours sont notés sur le téléphone dès la première
// ouverture, mais « ouverture du jour comptée » seulement quand la fiche peut vraiment partir (accord
// donné) ; l'accord donné, la fiche du jour est faite tout de suite (`apresAccord`).
function noterOuverture() {
  const jour = aujourdhui();
  const arrivee = lireLocal('wbc-arrivee', '') || jour;
  ecrireLocal('wbc-arrivee', arrivee);
  const etape = S.collection.histoire.etape;
  const depuis = lireLocal<{ etape: number; jour: string } | null>('wbc-quete-depuis', null);
  const debutQuete = depuis && depuis.etape === etape ? depuis.jour : jour;
  ecrireLocal('wbc-quete-depuis', { etape, jour: debutQuete });
  if (!envoiPermis() || lireLocal('wbc-ouverture-jour', '') === jour) return;
  ecrireLocal('wbc-ouverture-jour', jour);
  noterParcours('ouverture', valeurOuverture({ j: Math.max(0, ecart(arrivee, jour)), q: etape + 1, n: niveauCompte(S.collection), s: Math.max(0, ecart(debutQuete, jour)) }));
}

// L'écran affiché : l'adresse (#collection…), ou le type d'écran (combat, fin…), sinon le menu.
function ecranActuel(): string {
  const h = location.hash.replace('#', '');
  if (h) return h.slice(0, 20);
  const m = document.querySelector('main')?.className.split(' ')[0];
  return (m || 'menu').slice(0, 20);
}

// Fin d'un combat contre l'ordinateur ou entre amis. Pas de fiche pour le tutoriel ni les parties d'essai.
// `cle` : l'objet du combat, pour ne compter chaque combat qu'une fois (l'écran de fin peut se redessiner).
const dejaNotes = new WeakSet<object>();
export function noterStatsCombat(cle: object, x: InfosCombat) {
  if (dejaNotes.has(cle)) return;
  dejaNotes.add(cle);
  if (enregistrer(ficheCombat(x))) planifierEnvoi();
  for (const m of marquesPortees(S.collection.objetsCartes[x.etat.joueurs[x.moi].def.id])) noterMarque('marque_combat', m);
}

// Marques partenaires (15/12/2026) : seulement avec l'accord « marques » ; les essais de l'administrateur ne comptent pas.
function noterMarque(evenement: string, valeur: string) {
  if (marquesPermises() && !versionApercu && !estAdmin()) noterParcours(evenement, valeur);
}
// Au premier stand ouvert, le jeu pose la question (les joueurs entrent par le Hall : ils ne passent pas tous par le menu).
export function noterVisiteStand(m: MarquePartenaire, ou: 'monde' | 'boutique') {
  if (versionApercu || estAdmin()) return;
  const libre = !document.querySelector('.voile, .scene-dialogue, .revelation');
  if (libre && !accordDemande()) return fenetreAccord(() => noterVisiteStand(m, ou));
  if (libre && marquesADemander()) return fenetreMarques(() => noterVisiteStand(m, ou));
  if (marquesPermises() && nouvelleVisite(m, Date.now())) noterMarque('marque_stand', `${m}|${ou}`);
}
export const noterAchatStand = (idObjet: string) => noterMarque('marque_achat', idObjet);

// Étapes du parcours d'un joueur. Les « premiers » ne sont envoyés qu'une fois.
const CLE_VUS = 'wbc-parcours-vus';
export function noterParcours(evenement: string, valeur = '', une = false) {
  try {
    if (une) {
      const vus: string[] = JSON.parse(localStorage.getItem(CLE_VUS) ?? '[]');
      if (vus.includes(evenement)) return;
      localStorage.setItem(CLE_VUS, JSON.stringify([...vus, evenement]));
    }
  } catch { /* navigation privée */ }
  if (enregistrer(ficheParcours(evenement, valeur))) planifierEnvoi();
}

// ---------- Accord du joueur ----------

// Proposé une fois, au menu (si aucune autre fenêtre n'est ouverte). Rend vrai si la fenêtre s'est ouverte.
export function demanderAccord(): boolean {
  if (accordDemande() || document.querySelector('.voile, .scene-dialogue, .revelation')) return false;
  fenetreAccord();
  return true;
}

// Une fois, à part, pour ceux qui ont dit oui aux statistiques : compter aussi les stands des marques (15/12/2026).
function fenetreMarques(apres: () => void) {
  const f = ouvrirFenetre(`
    <h2>Compter aussi les stands ?</h2>
    <p>Des <b>marques partenaires</b> ont un stand dans le jeu. Tu es d'accord pour que le jeu compte, sans ton nom, les stands que tu ouvres, les objets que tu y prends et les combats où tu les portes ?</p>
    <p class="note">Les marques reçoivent seulement des totaux, comme « 200 visites ». Jamais ton pseudo, ni ce que tu as fait, toi.</p>
    <button class="principal" data-oui>Oui, d'accord</button>
    <button class="secondaire" data-non>Non merci</button>
    <p class="note">Le jeu est le même si tu dis non. Tu peux changer d'avis dans ton Profil, « Confidentialité ».</p>`);
  f.querySelector('[data-oui]')!.addEventListener('click', () => { choisirMarques(true); f.remove(); apres(); });
  f.querySelector('[data-non]')!.addEventListener('click', () => { choisirMarques(false); f.remove(); });
}

function fenetreAccord(apres?: () => void) {
  const a = accord();
  const f = ouvrirFenetre(`
    <h2>Aider à équilibrer le jeu ?</h2>
    <p>Pendant la bêta, le jeu peut envoyer des <b>statistiques anonymes de tes combats</b> : les lutteurs, le résultat, les actions jouées. Elles servent à rendre chaque carte juste. Jamais ton pseudo, ton nom ou ton adresse.</p>
    <label class="av-case"><input type="checkbox" data-age ${a.age15 ? 'checked' : ''}> J'ai 15 ans ou plus</label>
    <p class="note">En dessous de 15 ans, rien n'est envoyé.</p>
    <button class="principal" data-oui ${a.age15 ? '' : 'disabled'}>Oui, j'aide</button>
    <button class="secondaire" data-non>Non merci</button>
    <button class="lien" data-confidentialite>En savoir plus</button>
    <p class="note">Tu peux changer d'avis à tout moment : « Confidentialité », onglet « Plus » de ton Profil.</p>`);
  const age = f.querySelector<HTMLInputElement>('[data-age]')!;
  const oui = f.querySelector<HTMLButtonElement>('[data-oui]')!;
  age.addEventListener('change', () => { oui.disabled = !age.checked; });
  oui.addEventListener('click', () => { choisirAccord(true, age.checked); f.remove(); noterOuverture(); apres?.(); });
  f.querySelector('[data-non]')!.addEventListener('click', () => { choisirAccord(false, age.checked); f.remove(); });
  f.querySelector('[data-confidentialite]')!.addEventListener('click', () => fenetreConfidentialite(true));
}

// ---------- Page de confidentialité ----------

export function fenetreConfidentialite(depuisAccord = false) {
  const a = accord();
  const actif = a.choix === 'oui' && a.age15;
  const f = ouvrirFenetre(`
    <h2>Confidentialité</h2>
    <div class="conf-texte">
      <p class="note">Mise à jour : ${MISE_A_JOUR}. Touche un titre pour lire le détail.</p>
      <ul class="nv-liste">${ESSENTIEL.map((x) => `<li>${insecable(x)}</li>`).join('')}</ul>
      ${PARTIES.map((p) => `<details class="conf-partie"><summary>${p.titre}</summary><ul class="nv-liste">${p.points.map((x) => `<li>${insecable(x)}</li>`).join('')}</ul></details>`).join('')}
    </div>
    <h3>Statistiques anonymes</h3>
    <p class="conf-etat">${actif ? 'Activées : merci de ton aide !' : a.choix === 'oui' && !a.age15 ? 'Désactivées (moins de 15 ans).' : 'Désactivées.'}</p>
    <button class="secondaire" data-basculer>${actif ? 'Arrêter l\'envoi' : 'Activer (15 ans ou plus)'}</button>
    ${actif ? `<p class="conf-etat">Stands des marques : ${marquesPermises() ? 'comptés.' : 'pas comptés.'}</p>
    <button class="secondaire" data-basculer-marques>${marquesPermises() ? 'Ne plus compter les stands' : 'Compter les stands'}</button>` : ''}
    <h3>Mes données</h3>
    <p class="note">Efface tes avis et tes statistiques. Pour le reste, lis « Effacer tes données » plus haut.</p>
    <button class="secondaire" data-supprimer>Supprimer mes données</button>
    <div class="conf-resultat" role="status"></div>
    <button class="lien" data-fermer>${depuisAccord ? 'Retour' : 'Fermer'}</button>`, true);
  f.querySelector('[data-basculer]')!.addEventListener('click', () => {
    if (actif) choisirAccord(false, a.age15);
    else return fenetreAccord();
    fenetreConfidentialite();
  });
  f.querySelector('[data-basculer-marques]')?.addEventListener('click', () => { choisirMarques(!marquesPermises()); fenetreConfidentialite(); });
  if (depuisAccord) f.querySelector('[data-fermer]')!.addEventListener('click', (ev) => { ev.stopPropagation(); fenetreAccord(); });
  f.querySelector('[data-supprimer]')!.addEventListener('click', async (ev) => {
    const zone = f.querySelector('.conf-resultat')!;
    const b = ev.currentTarget as HTMLButtonElement;
    // Deux appuis : le premier demande confirmation (la suppression est définitive).
    if (!b.dataset.confirme) {
      b.dataset.confirme = '1';
      b.textContent = 'Confirmer : tout effacer définitivement';
      return;
    }
    b.disabled = true;
    zone.innerHTML = '<p class="note">Suppression…</p>';
    try {
      const n = await supprimerMesDonnees();
      zone.innerHTML = `<p>C'est fait : ${n} envoi${n > 1 ? 's' : ''} effacé${n > 1 ? 's' : ''}.</p>`;
    } catch {
      zone.innerHTML = `<p class="erreur">Impossible pour l'instant (pas de réseau ?). Réessaie plus tard, ou écris à ${CONTACT}.</p>`;
    }
  });
}

