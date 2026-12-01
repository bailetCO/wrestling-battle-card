// Événements cadeau dans le jeu (01/12/2026, demande de Corentin).
// - Accueil : bannière de l'événement en cours (image public/ui/evenements/, titre, temps restant).
//   Le joueur connecté reçoit le cadeau tout seul (le serveur le crédite une fois, puis le portefeuille
//   l'ajoute à la collection) ; sans compte, la bannière propose d'en créer un.
// - Profil de l'administrateur : créer un événement (cadeau, titre, durée) ou arrêter celui en cours.

import { compteActuel } from '../compte';
import { CARTES_OFFRABLES } from '../portefeuille';
import { CADEAUX, ID_CADEAUX, LIMITES_EVENEMENT, tempsRestant, type Evenement } from '../../../functions/src/evenements-regles';
import { arreterEvenement, cadeauRecu, creerEvenement, evenementsEnCours, lireEvenements, reclamerCadeaux } from '../evenements-en-ligne';
import { verifierPortefeuille } from './portefeuille';
import { fenetreCompte } from './compte';
import { route } from './navigation';
import { S, echap } from './commun';

const IMG = import.meta.env?.BASE_URL ?? './';
let liste: Evenement[] = [];
let derniereLecture = 0;
const dejaDemandes = new Set<string>(); // événements dont le cadeau a déjà été demandé au serveur (cette visite)

const surAccueil = () => ['', '#', '#menu'].includes(location.hash) && !document.querySelector('.voile, .scene-dialogue');
const signature = () => evenementsEnCours(liste).map((e) => `${e.id}:${cadeauRecu(S.collection, e)}`).join(',');

// Lit les événements (au plus une fois par minute) et demande les cadeaux pas encore reçus.
export async function verifierEvenements(forcer = false) {
  if (!forcer && Date.now() - derniereLecture < 60_000) return;
  derniereLecture = Date.now();
  const avant = signature();
  try { liste = await lireEvenements(); } catch { return; } // pas de réseau : on réessaiera plus tard
  const aDemander = compteActuel() ? evenementsEnCours(liste).filter((e) => !cadeauRecu(S.collection, e) && !dejaDemandes.has(e.id)) : [];
  if (aDemander.length) {
    aDemander.forEach((e) => dejaDemandes.add(e.id));
    try {
      const r = await reclamerCadeaux();
      if (r.recus) await verifierPortefeuille(true);
    } catch { aDemander.forEach((e) => dejaDemandes.delete(e.id)); }
  }
  if (signature() === avant) return;
  if (surAccueil()) return route();
  // Accueil affiché derrière une fenêtre : la bannière se glisse en bas sans tout redessiner.
  const menu = document.querySelector('main.menu');
  const html = bandeauEvenement();
  if (!menu || !html || menu.querySelector('.lb-evenement')) return;
  let bas = menu.querySelector('.accueil-bas');
  if (!bas) { bas = document.createElement('div'); bas.className = 'accueil-bas'; menu.append(bas); }
  bas.innerHTML = html;
  brancherBandeauEvenement(bas);
}

// Bannière de l'accueil : le premier événement en cours dont le joueur n'a pas encore reçu le cadeau.
export function bandeauEvenement(): string {
  const e = evenementsEnCours(liste).find((x) => !cadeauRecu(S.collection, x));
  if (!e) return '';
  const action = compteActuel()
    ? '<span class="lbe-etat">Il arrive…</span>'
    : '<button class="principal" type="button" data-evt-compte>Créer mon compte</button>';
  return `
    <div class="lb-evenement" style="--img-evt:url(${IMG}ui/evenements/evenement-${e.cadeau}.webp)" role="region" aria-label="Événement cadeau : ${echap(e.titre)}">
      <div class="lbe-texte">
        <span class="lbe-tag">🎁 ${echap(e.titre)}</span>
        <b class="wbc-o">${echap(CADEAUX[e.cadeau].nom.replace(/ \(.*\)$/, ''))} offert${CADEAUX[e.cadeau].nom.startsWith('Une') ? 'e' : ''}</b>
        <div class="lbe-ligne"><span class="lbe-chrono" data-evt-fin="${echap(e.fin)}">⏱ ${tempsRestant(e.fin, new Date())}</span>${action}</div>
      </div>
    </div>`;
}

let minuterie: ReturnType<typeof setInterval> | null = null;
export function brancherBandeauEvenement(racine: ParentNode) {
  racine.querySelector('[data-evt-compte]')?.addEventListener('click', () => fenetreCompte(''));
  if (minuterie) clearInterval(minuterie);
  minuterie = setInterval(() => {
    const el = document.querySelector<HTMLElement>('[data-evt-fin]');
    if (!el) { if (minuterie) clearInterval(minuterie); minuterie = null; return; }
    const fin = el.dataset.evtFin ?? '';
    if (new Date(fin) <= new Date()) { if (surAccueil()) route(); return; }
    el.textContent = `⏱ ${tempsRestant(fin, new Date())}`;
  }, 30_000);
}

// ---------- Administrateur ----------

const optionsCartes = () => [...CARTES_OFFRABLES].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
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
