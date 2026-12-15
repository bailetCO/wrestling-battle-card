// Écrans des statistiques anonymes (bêta) : accord du joueur, page de confidentialité,
// et envoi des fiches à la fin des combats.

import { deposerLot, supprimerMesDonnees } from '../firebase';
import { accord, accordDemande, choisirAccord, choisirMarques, marquesADemander, marquesPermises, enAttente, enregistrer, envoiPermis, envoyerLot, ficheCombat, ficheParcours, type InfosCombat } from '../stats';
import { ouvrirFenetre } from './combat';
import { S } from './commun';
import { niveauCompte } from '../collection';
import { valeurOuverture } from '../tableau';
import { estAdmin } from '../dev';
import { versionApercu } from '../canal';
import { marquesPortees, nouvelleVisite, type MarquePartenaire } from '../stats-marques';

export const CONTACT = 'WrestlingBatleCard@gmail.com';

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
    <p class="note">Tu peux changer d'avis à tout moment : « Confidentialité », sous « Plus » en bas du menu.</p>`);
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
      <p><b>Ce que le jeu garde sur ton téléphone</b> : ta collection, ta progression et tes réglages. Rien ne quitte le téléphone sans ton action.</p>
      <p><b>Ce qui est envoyé, et quand</b></p>
      <ul class="nv-liste">
        <li><b>Statistiques anonymes</b> (si tu as dit oui et que tu as 15 ans ou plus) : pour chaque combat, le mode, les lutteurs et leur rareté, le résultat, le score, le nombre de tours, la durée et les actions jouées ; et quelques étapes de ton parcours (tutoriel terminé, quête d'histoire validée ou passée, premier booster, et une fois par jour : depuis combien de jours tu joues, ta quête en cours et ton niveau ; quand tu quittes le jeu : l'écran affiché et la durée de jeu). Elles servent à équilibrer le jeu et à voir où les joueurs bloquent.</li>
        <li><b>Stands des marques partenaires</b> (si tu as dit oui aux statistiques, puis oui à cette question) : les stands que tu ouvres, les objets que tu y prends et les combats où ta carte porte un objet de la marque. Les marques reçoivent seulement des totaux, jamais les données d'un joueur.</li>
        <li><b>Mesure d'audience</b> (tout le monde, sans compte) : une fois par jour, ton navigateur dit seulement « un appareil a ouvert le jeu aujourd'hui », avec un numéro tiré au hasard qui ne dit rien de toi (ni pseudo, ni compte, ni combat). Tant que le jeu est ouvert, le même numéro signale aussi toutes les 2 minutes que le jeu est actif (et s'il s'agit d'un combat en ligne), pour compter les joueurs en ligne. Elle sert à compter les visiteurs ; ces fiches sont gardées 13 mois au plus.</li>
        <li><b>Compteur de la bêta 2.0</b> (quand tu entres dans la bêta) : une fiche à ton identifiant note seulement l'heure et si tu as un compte, pour compter une seule fois chaque joueur qui a testé. Ni pseudo, ni e-mail.</li>
        <li><b>Tes avis et signalements de bug</b>, seulement quand tu les envoies : tes réponses, ton pseudo de coach et ton adresse e-mail (15 ans et plus) pour qu'on puisse te répondre. Un signalement joint aussi le type de téléphone et ton dernier combat contre l'ordinateur.</li>
        <li><b>Les combats entre amis</b> : ton pseudo de coach, ton lutteur et les choix de chaque tour passent par le serveur du jeu, le temps du combat. Si ce serveur ne répond pas, ils passent en secours par des relais publics gratuits (HiveMQ, EMQX) : là, quelqu'un qui connaîtrait le code de ta salle pourrait les voir. Rien d'autre n'y passe (ni e-mail, ni collection).</li>
        <li><b>Ta carte Personnage collectionnable</b> (seulement si tu coches « Rendre ma carte collectionnable », une fois ton image stylisée acceptée) : ton pseudo de coach, ton image stylisée et ta carte (nation, actions, rareté) sont visibles par tes amis du jeu, dans leur Collection, et suivent tes progrès. Moins de 15 ans : seulement avec l'accord de tes parents, donné à l'équipe du jeu. Décoche la case ou retire ton image : la carte disparaît chez tes amis.</li>
        <li><b>La discussion avec JARVIS</b> (seulement si tu discutes avec lui, avec un compte) : tes messages, l'écran du jeu où tu étais et la version du jeu sont envoyés à Anthropic (Claude), l'intelligence artificielle qui fait parler JARVIS, le temps de te répondre. Le jeu ne garde pas la conversation : seul le résumé de JARVIS est joint au signalement, si tu choisis de l'envoyer. N'y écris rien de personnel.</li>
        <li><b>Le chat général</b> (seulement si tu y écris, avec un compte) : ton pseudo de coach et tes messages sont visibles par les joueurs connectés ; seuls les 100 derniers messages sont gardés. Un message signalé par 3 joueurs est masqué, et son texte n'est lu que par l'équipe du jeu.</li>
        <li><b>Ton compte</b> (seulement si tu en crées un) : ton adresse e-mail (ou ton compte Google) pour te connecter, et la sauvegarde de ta collection, pour la retrouver sur tes appareils. Ton e-mail n'est jamais montré aux autres joueurs. Pour supprimer ton compte, écris-nous à l'adresse ci-dessous.</li>
      </ul>
      <p>Sans compte, tu n'es connu que par un identifiant tiré au hasard. Dans tous les cas : ni position, ni pisteur, ni publicité ciblée.</p>
      <p><b>Les marques dans le jeu</b> : certaines marques partenaires ont un stand, des cartes, des objets ou des images dans le jeu. Le mot « Publicité » et le nom de la marque te le signalent. Tout le monde voit les mêmes : elles ne sont pas choisies d'après toi.</p>
      <p><b>Où</b> : chez Firebase (Google), sur des serveurs en Europe (Belgique). <b>Qui les lit</b> : seulement l'équipe du jeu.</p>
      <p><b>Combien de temps</b> : jusqu'à 12 mois après la fin de la bêta, puis effacées.</p>
      <p><b>Responsable</b> : Corentin Bailet (Wrestling Battle Card). Pour toute question, ou pour faire effacer tes données : <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
    </div>
    <h3>Statistiques anonymes</h3>
    <p class="conf-etat">${actif ? 'Activées : merci de ton aide !' : a.choix === 'oui' && !a.age15 ? 'Désactivées (moins de 15 ans).' : 'Désactivées.'}</p>
    <button class="secondaire" data-basculer>${actif ? 'Arrêter l\'envoi' : 'Activer (15 ans ou plus)'}</button>
    ${actif ? `<p class="conf-etat">Stands des marques : ${marquesPermises() ? 'comptés.' : 'pas comptés.'}</p>
    <button class="secondaire" data-basculer-marques>${marquesPermises() ? 'Ne plus compter les stands' : 'Compter les stands'}</button>` : ''}
    <h3>Mes données</h3>
    <p class="note">Efface tout ce que ce téléphone a envoyé : avis, signalements et statistiques.</p>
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

