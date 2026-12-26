// Événements cadeau dans le jeu (01/12/2026, demande de Corentin).
// - Accueil : bannière de l'événement en cours sous le profil (0.62.1), tout le long de l'événement, avec
//   le statut du cadeau : Chargement… / À récupérer / Déjà récupéré / Connecte-toi pour l'avoir. Le joueur
//   connecté reçoit le cadeau tout seul (le serveur le crédite une fois, puis le portefeuille l'ajoute à la
//   collection). Dans « Récompenses à ouvrir », le cadeau garde la bannière de son événement.
// - Profil de l'administrateur : créer un événement (cadeau, titre, durée) ou arrêter celui en cours.

import { compteActuel } from '../compte';
import { CARTES_OFFRABLES } from '../portefeuille';
import { CADEAUX, ID_CADEAUX, LIMITES_EVENEMENT, estCadeau, libelleCadeau, tempsRestant, type Evenement } from '../../../functions/src/evenements-regles';
import { arreterEvenement, cadeauEnAttente, cadeauRecu, delaiRelance, creerEvenement, evenementsEnCours, lireEvenements, reclamerCadeaux, statutCadeau, type StatutCadeau } from '../evenements-en-ligne';
import { verifierPortefeuille } from './portefeuille';
import { fenetreCompte } from './compte';
import { route } from './navigation';
import { S, echap } from './commun';
import { icone } from './icones';

import { bandeauTournoiNoel, etatBandeauNoel, ligneDecompteNoel } from './tournoi-noel';
import { bandeauChampionnat, etatBandeauChampionnat } from './championnat';
import { trierBannieres, type EtatBanniere } from '../ordre-bannieres';
import { adresseBeta } from '../canal';
import { BETA_MONDE_OUVERT } from '../../moteur';
const IMG = import.meta.env?.BASE_URL ?? './';
let liste: Evenement[] = [];
let derniereLecture = 0;
// Événements dont le cadeau a été demandé au serveur, avec l'heure de la demande : redemandé au bout de
// 2 minutes s'il n'est toujours pas arrivé (02/12/2026 : avant, une demande ratée ne repartait jamais).
const dejaDemandes = new Map<string, number>();
const REDEMANDE_MS = 120_000;

const surAccueil = () => !S.tapisLigne && ['', '#', '#menu', '#accueil'].includes(location.hash) && !document.querySelector('.voile, .scene-dialogue');
const signature = () => evenementsEnCours(liste).map((e) => `${e.id}:${statutCadeau(S.collection, e, !!compteActuel())}`).join(',');

// Lit les événements (au plus une fois par minute) et demande les cadeaux pas encore reçus.
export async function verifierEvenements(forcer = false) {
  if (!forcer && Date.now() - derniereLecture < 60_000) return;
  derniereLecture = Date.now();
  const avant = signature();
  try { liste = await lireEvenements(); } catch { return; } // pas de réseau : on réessaiera plus tard
  if (signature() !== avant) majBanniere(); // la bannière s'affiche tout de suite (« Chargement… »)
  const aDemander = compteActuel() ? evenementsEnCours(liste).filter((e) => !cadeauRecu(S.collection, e) && Date.now() - (dejaDemandes.get(e.id) ?? 0) > REDEMANDE_MS) : [];
  if (aDemander.length) {
    aDemander.forEach((e) => dejaDemandes.set(e.id, Date.now()));
    try { await reclamerCadeaux(); } catch { aDemander.forEach((e) => dejaDemandes.delete(e.id)); }
  }
  // Cadeau demandé mais pas encore dans la collection (04/12/2026, « Chargement… » bloqué jusqu'au rechargement) :
  // le serveur a pu le créditer plus tôt (réponse perdue, autre appareil) en répondant « déjà reçu » ; on relit
  // donc toujours le portefeuille, où il attend.
  if (enAttente()) await verifierPortefeuille(true);
  majBanniere();
  programmerRelance();
}

// Tant que la bannière affiche « Chargement… », nouvel essai tout seul (10 s, 20 s, 30 s… puis chaque minute),
// sans que le joueur ait à recharger le jeu. Au 3e essai, un bouton « Réessayer » apparaît aussi.
const enAttente = () => cadeauEnAttente(liste, S.collection, !!compteActuel());
const MAX_ESSAIS = 30;
let essais = 0;
let relance: ReturnType<typeof setTimeout> | null = null;
function programmerRelance() {
  if (relance) { clearTimeout(relance); relance = null; }
  if (!enAttente() || essais >= MAX_ESSAIS) { if (!enAttente()) essais = 0; return; }
  essais++;
  relance = setTimeout(() => { relance = null; void verifierEvenements(true); }, delaiRelance(essais));
}

// Met la bannière de l'accueil à jour sans redessiner tout l'écran (une fenêtre peut être ouverte).
export function majBanniere() {
  const lobby = document.querySelector('main.menu .lobby');
  if (!lobby) return;
  const html = bandeauEvenement();
  const actuelle = lobby.querySelector('.lb-evts');
  if (!html) { actuelle?.remove(); lobby.classList.remove('avec-evt'); return; }
  const tmp = document.createElement('div');
  tmp.innerHTML = html.trim();
  const nouvelle = tmp.firstElementChild!;
  if (actuelle) actuelle.replaceWith(nouvelle);
  else lobby.querySelector('.lb-joueur-ligne')?.after(nouvelle);
  lobby.classList.add('avec-evt');
  brancherBandeauEvenement(lobby);
}

const STATUTS: Record<StatutCadeau, string> = {
  compte: '<button class="lbe-statut compte" type="button" data-evt-compte>Connecte-toi pour l\'avoir</button>',
  chargement: `<span class="lbe-statut chargement">${icone('statut-chargement')} Chargement…</span>`,
  'a-recuperer': `<a class="lbe-statut a-recuperer" href="#recompenses">${icone('statut-a-recuperer')} À récupérer</a>`,
  recupere: `<span class="lbe-statut recupere">${icone('statut-recupere')} Déjà récupéré</span>`,
};

// Bannières de l'accueil, sous le profil (03/12/2026, demande de Corentin) : quand plusieurs événements ont lieu
// en même temps (cadeau de Noël et tournoi), on glisse du doigt d'une bannière à l'autre ; des points dessous.
let bannierePrecedente = 0;
export function bandeauEvenement(): string {
  // Ordre (Corentin, 05/12/2026) : à récupérer, pas encore inscrit, en cours, déjà récupéré (src/page/ordre-bannieres.ts).
  const bannieres = trierBannieres([
    { html: banniereBeta(), etat: 'a-recuperer' }, // toujours en premier : la nouveauté à montrer (10/12/2026)
    { html: banniereCadeau(), etat: etatCadeau() },
    { html: bandeauTournoiNoel(), etat: etatBandeauNoel() },
    { html: bandeauChampionnat(), etat: etatBandeauChampionnat() },
  ]).map((b) => b.html);
  if (!bannieres.length) return '';
  const n = bannieres.length;
  const actif = Math.min(bannierePrecedente, n - 1);
  return `
    <div class="lb-evts${n > 1 ? ' plusieurs' : ''}" data-evts>
      <div class="lb-evts-piste" data-evts-piste>${bannieres.join('')}</div>
      ${n > 1 ? `<div class="lb-evts-points" aria-hidden="true">${bannieres.map((_, i) => `<i class="${i === actif ? 'actif' : ''}"></i>`).join('')}</div>` : ''}
    </div>`;
}

// Carrousel : garde la bannière affichée d'un rendu à l'autre et allume le bon point.
function brancherCarrousel(racine: ParentNode) {
  const piste = racine.querySelector<HTMLElement>('[data-evts-piste]');
  if (!piste || piste.children.length < 2) return;
  const points = [...(racine.querySelector('.lb-evts-points')?.children ?? [])];
  const largeur = () => piste.clientWidth || 1;
  if (bannierePrecedente) piste.scrollLeft = bannierePrecedente * largeur();
  piste.addEventListener('scroll', () => {
    const i = Math.round(piste.scrollLeft / largeur());
    bannierePrecedente = i;
    points.forEach((p, j) => p.classList.toggle('actif', j === i));
  }, { passive: true });
}

// Les cadeaux d'événement en cours : déjà tous récupérés, ou encore à récupérer (connexion ou chargement compris).
function etatCadeau(): EtatBanniere {
  const statuts = evenementsEnCours(liste).map((x) => statutCadeau(S.collection, x, !!compteActuel()));
  return statuts.length && statuts.every((s) => s === 'recupere') ? 'recupere' : 'a-recuperer';
}

// Bannière des cadeaux d'événement en cours (celui qui finit le plus tôt d'abord), avec le statut des cadeaux.
function banniereCadeau(): string {
  const actifs = evenementsEnCours(liste);
  const e = actifs[0];
  if (!e) return '';
  // Plusieurs événements en même temps (jour spécial de l'Avent) : une seule bannière, un seul statut.
  const statuts = actifs.map((x) => statutCadeau(S.collection, x, !!compteActuel()));
  const statut: StatutCadeau = (['compte', 'chargement', 'a-recuperer'] as const).find((x) => statuts.includes(x)) ?? 'recupere';
  const titre = actifs.length > 1 ? `${actifs.length} cadeaux offerts` : libelleCadeau(e);
  return `
    <div class="lb-evenement" style="--img-evt:url(${IMG}ui/evenements/evenement-${e.cadeau}.webp)" role="region" aria-label="Événement cadeau : ${echap(e.titre)}">
      <div class="lbe-texte">
        <span class="lbe-tag">${icone('cadeau')} ${echap(e.titre)} · <span data-evt-fin="${echap(e.fin)}">⏱ ${tempsRestant(e.fin, new Date())}</span></span>
        <b class="wbc-o">${echap(titre)}</b>
      </div>
      ${statut === 'chargement' && essais >= 3 ? `<button class="lbe-statut chargement" type="button" data-evt-reessayer>${icone('statut-chargement')} Chargement… Réessayer</button>` : STATUTS[statut]}
    </div>`;
}

// Bêta 2.0 du monde ouvert (Corentin, 10/12/2026) : une bannière bien visible sur l'accueil qui mène à la démo
// (…/beta/, partie d'essai à part : la vraie partie n'est pas touchée). Se coupe dans config.ts (BETA_MONDE_OUVERT).
function banniereBeta(): string {
  if (!BETA_MONDE_OUVERT.banniereAccueil) return '';
  return `
    <a class="lb-evenement lb-beta" href="${adresseBeta()}" style="--img-evt:url(${IMG}ui/fonds/avenir.webp)" aria-label="Nouveau : tester la bêta 2.0, le monde ouvert">
      <div class="lbe-texte">
        <span class="lbe-tag">Nouveau · Bêta 2.0</span>
        <b class="wbc-o">Le monde ouvert</b>
      </div>
      <span class="lbe-statut compte">Tester →</span>
    </a>`;
}

// Bannière d'un cadeau d'événement dans « Récompenses à ouvrir ».
export const banniereRecompense = (cadeau: string | undefined) =>
  cadeau && estCadeau(cadeau) ? `<div class="banniere-recompense" role="img" aria-label="${echap(CADEAUX[cadeau].nom)}" style="--img-evt:url(${IMG}ui/evenements/evenement-${cadeau}.webp)"></div>` : '';

let minuterie: ReturnType<typeof setInterval> | null = null;
export function brancherBandeauEvenement(racine: ParentNode) {
  racine.querySelector('[data-evt-compte]')?.addEventListener('click', () => fenetreCompte(''));
  racine.querySelector('[data-evt-reessayer]')?.addEventListener('click', () => { essais = 0; void verifierEvenements(true); });
  brancherCarrousel(racine);
  if (minuterie) clearInterval(minuterie);
  minuterie = setInterval(() => {
    const tn = document.querySelector<HTMLElement>('[data-tn-decompte]');
    if (tn) {
      const avant = tn.textContent;
      tn.textContent = ligneDecompteNoel();
      if (avant && !avant.startsWith(tn.textContent.slice(0, 6)) && surAccueil()) route(); // phase suivante du tournoi
    }
    const el = document.querySelector<HTMLElement>('[data-evt-fin]');
    if (!el) { if (!tn && minuterie) { clearInterval(minuterie); minuterie = null; } return; }
    const fin = el.dataset.evtFin ?? '';
    // Fin du cadeau du jour (6 h, heure de France) : le cadeau suivant est lu et demandé tout de suite.
    if (new Date(fin) <= new Date()) { if (surAccueil()) route(); void verifierEvenements(true); return; }
    el.textContent = `⏱ ${tempsRestant(fin, new Date())}`;
  }, 30_000);
}

// Retour sur le jeu après une mise en veille du téléphone (02/12/2026) : le jour a pu changer pendant la
// veille ; la bannière et le cadeau du jour sont relus tout de suite, sans attendre.
let retourBranche = false;
export function suivreRetourEvenements() {
  if (retourBranche || typeof document === 'undefined') return;
  retourBranche = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    majBanniere();
    void verifierEvenements(true);
  });
}

// ---------- Administrateur ----------

export const optionsCartes = () => [...CARTES_OFFRABLES].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  .map((l) => `<option value="${echap(l.id)}">${echap(l.nom)} (${echap(l.rarete)})</option>`).join('');

export const blocAdminEvenement = () => `
  <section class="bloc admin-credit admin-evenement">
    <h2>🎁 Administration : événement cadeau</h2>
    <p class="note">Pendant la durée choisie, chaque joueur connecté à son compte qui ouvre le jeu reçoit le cadeau, une seule fois. La bannière s'affiche sur l'accueil.</p>
    <div class="evt-en-cours" data-evt-liste><p class="note">Chargement des événements…</p></div>
    <form class="form-compte" data-admin-evenement novalidate>
      <label>Cadeau<select name="cadeau">${ID_CADEAUX.map((id) => `<option value="${id}">${echap(CADEAUX[id].nom)}</option>`).join('')}</select></label>
      <label>Titre (sur la bannière)<input type="text" name="titre" maxlength="${LIMITES_EVENEMENT.titre}" value="Cadeau 24 h"></label>
      <label>Durée (heures)<input type="number" name="heures" min="1" max="${LIMITES_EVENEMENT.heuresMax}" step="1" value="${LIMITES_EVENEMENT.heuresDefaut}" inputmode="numeric"></label>
      <label data-evt-quantite hidden>Quantité<input type="number" name="quantite" min="1" step="1" inputmode="numeric"></label>
      <label data-evt-carte hidden>Carte spéciale du pack mystère<select name="carte">${optionsCartes()}</select></label>
      <button class="principal" type="submit">Lancer l'événement</button>
      <p class="etat-compte" role="status"></p>
    </form>
  </section>`;

async function afficherListeAdmin(racine: ParentNode) {
  const boite = racine.querySelector('[data-evt-liste]');
  if (!boite) return;
  let tous: Evenement[];
  try { tous = await lireEvenements(); } catch (err) { boite.innerHTML = `<p class="note erreur">${echap(err instanceof Error ? err.message : 'Lecture impossible')}</p>`; return; }
  liste = tous;
  const enCours = evenementsEnCours(tous);
  boite.innerHTML = enCours.length
    ? enCours.map((e) => `<p class="evt-ligne"><b>${echap(e.titre)}</b> · ${echap(CADEAUX[e.cadeau].nom)}${e.cadeau === 'pieces' || e.cadeau === 'pass' ? ` (${e.quantite})` : ''} · encore ${tempsRestant(e.fin, new Date())} <button class="lien" type="button" data-evt-arreter="${echap(e.id)}">Arrêter</button></p>`).join('')
    : '<p class="note">Aucun événement en cours.</p>';
  boite.querySelectorAll<HTMLButtonElement>('[data-evt-arreter]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    try { await arreterEvenement(b.dataset.evtArreter ?? ''); await afficherListeAdmin(racine); } catch (err) { b.disabled = false; b.textContent = err instanceof Error ? err.message : 'Erreur'; }
  }));
}

export function brancherAdminEvenement(racine: ParentNode) {
  const f = racine.querySelector<HTMLFormElement>('[data-admin-evenement]');
  if (!f) return;
  void afficherListeAdmin(racine);
  const choix = f.querySelector<HTMLSelectElement>('[name=cadeau]')!;
  const champQ = f.querySelector<HTMLElement>('[data-evt-quantite]')!;
  const champC = f.querySelector<HTMLElement>('[data-evt-carte]')!;
  const majChamps = () => {
    const q = CADEAUX[choix.value as keyof typeof CADEAUX]?.quantite;
    champQ.hidden = !q;
    if (q) {
      const input = champQ.querySelector('input')!;
      input.max = String(q.max);
      input.value = String(q.defaut);
      champQ.firstChild!.textContent = `Quantité (${q.unite})`;
    }
    champC.hidden = choix.value !== 'pack-mystere';
  };
  choix.addEventListener('change', majChamps);
  majChamps();
  const etat = (t: string, err = false) => { const p = f.querySelector('.etat-compte')!; p.textContent = t; p.className = `etat-compte ${err ? 'erreur' : 'succes'}`; };
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = (n: string) => (f.querySelector<HTMLInputElement | HTMLSelectElement>(`[name=${n}]`)!.value ?? '').trim();
    const bouton = f.querySelector<HTMLButtonElement>('button[type=submit]')!;
    bouton.disabled = true;
    etat('Envoi…');
    try {
      const r = await creerEvenement({ cadeau: v('cadeau'), titre: v('titre'), heures: Number(v('heures') || LIMITES_EVENEMENT.heuresDefaut), quantite: Number(v('quantite') || 1), carte: v('carte') });
      etat(`C'est parti : « ${r.evenement.titre} » jusqu'au ${new Date(r.evenement.fin).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}.`);
      await afficherListeAdmin(racine);
      void verifierEvenements(true); // si l'administrateur joue aussi : il reçoit le cadeau
    } catch (err) {
      etat(err instanceof Error ? err.message : 'Erreur', true);
    } finally {
      bouton.disabled = false;
    }
  });
}
