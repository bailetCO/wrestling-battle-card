// Écran du Pass Lutteur (étape 8c, 29/11/2026) : bannière avec le temps restant de la saison, palier et
// barre de points, puis deux onglets :
// - Récompenses : l'échelle des 30 paliers, rangée gratuite à gauche, rangée du pass à droite (cadenas
//   sans le pass). Un palier atteint montre « Prendre » ; la récompense part dans « Récompenses à ouvrir ».
// - Quêtes : les 3 quêtes du jour et les 3 quêtes de la semaine du pass (verrouillées sans le pass, mais
//   visibles), et comment gagner des points.
// « Débloquer le pass » : fenêtre de présentation ; le paiement arrive à l'étape 8b (en attendant,
// l'administrateur peut offrir des jours de pass avec « Créditer un joueur »).

import { brancherGlissants, glissant } from './glissant';
import { fenetreAchat, paiementsFermes } from './achat';
import { REGLES, type RecompensePass } from '../../moteur';
import { sauver } from '../collection';
import { revelerPaquet } from './fin';
import { jourDe } from '../club';
import { acheterPassPieces, aPrendre, defSemaine, palierDe, passActif, passDuMois, passPaye, reclamer, recompenseGratuite, recompensePremium, tempsRestant, texteRecompensePass, type QuetePass } from '../pass';
import { queteDe } from '../quetes';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, app, echap, enTete } from './commun';
import { icone } from './icones';
import { annoncer, mettreEnBoite } from './progression';

const P = () => REGLES.pass;
const IMG = import.meta.env?.BASE_URL ?? './';
let onglet: 'recompenses' | 'quetes' = 'recompenses';

// Image d'une récompense : sachet de booster ou pièces.
function visuel(r: RecompensePass): string {
  const sachet = r.boostersEpiques ? 'epique' : r.boostersRares ? 'rare' : r.boosters ? 'classique' : '';
  return sachet
    ? `<img class="ps-visuel" src="${IMG}ui/boosters/${sachet}.webp" alt="" aria-hidden="true">`
    : icone(r.dollars && r.dollars >= 60 ? 'sac-pieces' : 'pieces-pile', 'ps-visuel');
}

function caseRecompense(r: RecompensePass | undefined, palier: number, rangee: 'gratuit' | 'premium', atteint: number, prises: number[], actif: boolean): string {
  if (!r) return '<div class="ps-case vide"></div>';
  const prise = prises.includes(palier);
  const verrou = rangee === 'premium' && !actif;
  const ok = !prise && !verrou && palier <= atteint;
  const etat = prise ? 'prise' : ok ? 'prete' : 'attente';
  return `<div class="ps-case ${rangee} ${etat}${verrou ? ' verrou' : ''}">
    ${visuel(r)}
    <small>${texteRecompensePass(r)}</small>
    ${prise ? '<b class="ps-coche" aria-label="Prise">✓</b>' : ''}
    ${verrou ? icone('cadenas', 'ps-cadenas') : ''}
    ${ok ? `<button class="principal ps-prendre" data-prendre="${rangee}:${palier}">Prendre</button>` : ''}
  </div>`;
}

function ligneQuete(q: QuetePass, texte: string, but: number, actif: boolean, points: number): string {
  const pct = Math.round((Math.min(q.progres, but) / but) * 100);
  return `<li class="ps-quete${q.faite ? ' faite' : ''}${actif ? '' : ' verrou'}">
    <div><b>${echap(texte)}</b><small>+${points} points de pass</small></div>
    <span class="ps-quete-barre"><i style="width:${actif ? pct : 0}%"></i></span>
    <span class="ps-quete-etat">${q.faite ? '✓' : actif ? `${Math.min(q.progres, but)}/${but}` : icone('cadenas', 'ps-mini-cadenas')}</span>
  </li>`;
}

export function ecranPass() {
  const c = S.collection;
  const jour = jourDe();
  const p = passDuMois(c, jour);
  const actif = passActif(c);
  const atteint = palierDe(p.points);
  const dansPalier = atteint >= P().paliers ? P().pointsParPalier : p.points % P().pointsParPalier;
  const dispo = aPrendre(c, jour);
  const nbDispo = dispo.gratuit.length + dispo.premium.length;
  const mois = new Date().toLocaleDateString('fr-FR', { month: 'long' });
  const finPass = !actif ? '' : passPaye(c) ? `jusqu'au ${new Date(c.passJusqua).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : 'jusqu\'à la fin de la saison';
  const paliers = Array.from({ length: P().paliers }, (_, i) => i + 1);
  app.innerHTML = `
    <main class="sous-menu pass">
      ${enTete(P().nom, `Saison de ${mois}`, '#')}
      <div class="ps-gauche">
      <section class="ps-banniere" style="--banniere:url(${IMG}ui/pass/banniere.webp)">
        <div class="ps-banniere-texte">
          <span class="ps-sur-titre">${P().nom}</span>
          <h2>Saison de ${mois}</h2>
          <span class="ps-temps">${icone('temps', 'ps-ico')} ${tempsRestant()}</span>
        </div>
      </section>
      <section class="ps-entete">
        <span class="ps-palier" aria-label="Palier ${atteint}"><b>${atteint}</b></span>
        <div class="ps-progres">
          <span class="ps-barre"><i style="width:${Math.round((dansPalier / P().pointsParPalier) * 100)}%"></i></span>
          <small>${atteint >= P().paliers ? 'Dernier palier atteint !' : `${dansPalier}/${P().pointsParPalier} points avant le palier ${atteint + 1}`}</small>
        </div>
        ${actif
          ? `<span class="ps-actif">${icone('pass', 'ps-ico')} Pass actif<br><small>${finPass}</small></span>`
          : `<button class="principal ps-debloquer" data-debloquer>Débloquer<br><small>${paiementsFermes() ? '' : `${P().prixEuros.toFixed(2).replace('.', ',')} € ou `}${P().prixPieces} ${icone('piece', 'ps-mini-piece')}</small></button>`}
      </section>
      <nav class="onglets-classement ps-onglets" role="tablist">
        <button class="${onglet === 'recompenses' ? 'actif' : ''}" data-onglet="recompenses" role="tab" aria-selected="${onglet === 'recompenses'}">Récompenses${nbDispo ? ` <b class="ps-pastille">${nbDispo}</b>` : ''}</button>
        <button class="${onglet === 'quetes' ? 'actif' : ''}" data-onglet="quetes" role="tab" aria-selected="${onglet === 'quetes'}">Quêtes du pass</button>
      </nav>
      </div>
      <div class="ps-droite">
      ${onglet === 'recompenses' ? `
        ${nbDispo > 1 ? `<button class="principal ps-tout" data-tout>Tout prendre (${nbDispo})</button>` : ''}
        <div class="ps-colonnes"><span>Gratuit</span><span></span><span>${P().nom}</span></div>
        ${glissant(`pass:${atteint}`, paliers.map((n) => `<li class="ps-ligne${n <= atteint ? ' atteint' : ''}${n === atteint + 1 ? ' suivant' : ''}">
            ${caseRecompense(recompenseGratuite(n), n, 'gratuit', atteint, p.gratuits, true)}
            <span class="ps-numero"><b>${n}</b></span>
            ${caseRecompense(recompensePremium(n), n, 'premium', atteint, p.premium, actif)}
          </li>`), { parPage: REGLES.glissant.paliersPass, classe: 'ps-echelle', balise: 'ol', depart: Math.min(atteint, P().paliers - 1) / REGLES.glissant.paliersPass })}` : `
        <section class="bloc">
          <h2>Quêtes du jour du pass</h2>
          ${actif ? '' : `<p class="note">${icone('cadenas', 'ps-mini-cadenas')} Débloque le pass pour faire ces quêtes : elles rapportent beaucoup de points.</p>`}
          <ul class="ps-quetes">${p.quetes.map((q) => ligneQuete(q, queteDe(q.id)?.texte(q.param) ?? q.id, queteDe(q.id)?.but ?? 1, actif, P().points.quetePass)).join('')}</ul>
        </section>
        <section class="bloc">
          <h2>Quêtes de la semaine</h2>
          <ul class="ps-quetes">${p.hebdo.map((q) => { const d = defSemaine(q.id); return d ? ligneQuete(q, d.texte, d.but, actif, P().points.queteSemaine) : ''; }).join('')}</ul>
        </section>
        <section class="bloc">
          <h2>Gagner des points de pass</h2>
          <ul class="nv-liste">
            <li>Chaque victoire : <b>+${P().points.victoire}</b> · chaque défaite : <b>+${P().points.defaite}</b></li>
            <li>Chaque quête du jour réussie : <b>+${P().points.queteJour}</b></li>
            <li>Avec le pass : chaque quête du pass <b>+${P().points.quetePass}</b>, chaque quête de la semaine <b>+${P().points.queteSemaine}</b></li>
          </ul>
          <p class="note">${P().pointsParPalier} points par palier. Les points et les récompenses repartent de zéro au début de chaque mois : prends tes récompenses avant la fin de la saison !</p>
        </section>`}
      </div>
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('[data-onglet]').forEach((b) => b.addEventListener('click', () => { onglet = b.dataset.onglet as typeof onglet; ecranPass(); }));
  app.querySelector('[data-debloquer]')?.addEventListener('click', () => fenetreDebloquer());
  app.querySelectorAll<HTMLButtonElement>('[data-prendre]').forEach((b) => b.addEventListener('click', () => {
    const [rangee, n] = b.dataset.prendre!.split(':');
    prendre([{ rangee: rangee as 'gratuit' | 'premium', palier: Number(n) }]);
  }));
  app.querySelector('[data-tout]')?.addEventListener('click', () => prendre([
    ...dispo.gratuit.map((palier) => ({ rangee: 'gratuit' as const, palier })),
    ...dispo.premium.map((palier) => ({ rangee: 'premium' as const, palier })),
  ]));
  // Menu glissant (06/12/2026) : les paliers par pages de 6, ouvert sur la page du prochain palier.
  brancherGlissants(app);
  window.scrollTo(0, 0);
}

function prendre(liste: { rangee: 'gratuit' | 'premium'; palier: number }[]) {
  let pieces = 0, boosters = 0;
  for (const x of liste) {
    const r = reclamer(S.collection, x.rangee, x.palier, jourDe(), Math.random);
    if (typeof r === 'string') continue;
    pieces += r.dollars;
    boosters += r.boosters.filter((b) => b.cartes.length).length;
    mettreEnBoite(`${P().nom} : palier ${x.palier}${x.rangee === 'premium' ? ' (pass)' : ''}`, 'pass', r.boosters);
  }
  sauver(S.collection);
  ecranPass();
  const quoi = [pieces ? `${pieces} pièces` : '', boosters ? `${boosters} booster${boosters > 1 ? 's' : ''}` : ''].filter(Boolean).join(' et ');
  if (quoi) annoncer(`Récompense prise : ${quoi} !`, '#recompenses', 'Touche ici pour ouvrir ta récompense');
}

function fenetreDebloquer() {
  const premium = Object.values(P().premium);
  const total = (k: keyof RecompensePass) => premium.reduce((t, r) => t + (r[k] ?? 0), 0);
  const f = ouvrirFenetre(`
    <div class="ps-affiche"><img src="${IMG}ui/pass/affiche.webp" alt="" aria-hidden="true"><h2>Débloquer le ${P().nom}</h2></div>
    <p>Pour toute la saison du mois, le pass te donne :</p>
    <ul class="nv-liste">
      <li>une <b>récompense à chaque palier</b> (${P().paliers} au total) : ${total('dollars')} pièces, ${total('boosters')} boosters, ${total('boostersRares')} boosters rares et ${total('boostersEpiques')} boosters épiques ;</li>
      <li><b>${P().quetesJour} quêtes du jour en plus</b> et <b>3 quêtes de la semaine</b>, qui font monter les paliers bien plus vite ;</li>
      <li>les récompenses des paliers <b>déjà atteints</b> ce mois-ci.</li>
    </ul>
    <p class="note">Le pass ne rend pas les lutteurs plus forts : la rangée gratuite reste ouverte à tous.</p>
    <button class="principal${paiementsFermes() ? ' bientot-dispo' : ''}" data-acheter ${paiementsFermes() ? 'disabled' : ''}>${paiementsFermes() ? 'Paiement en euros · Bientôt disponible' : `Acheter · ${P().prixEuros.toFixed(2).replace('.', ',')} €`}</button>
    <p class="separateur"><span>ou</span></p>
    <button class="secondaire ps-achat-pieces" data-pieces ${S.collection.dollars < P().prixPieces ? 'aria-disabled="true"' : ''}>Échanger ${P().prixPieces} ${icone('piece', 'ps-mini-piece')} pièces <small>(tu en as ${S.collection.dollars})</small></button>
    <p class="note">Avec des pièces, le pass est valable jusqu'à la fin de la saison en cours : mieux vaut l'acheter en début de mois.</p>
    <p class="etat-compte" role="status"></p>
    <button class="lien" data-fermer>Plus tard</button>`, true);
  f.querySelector('[data-acheter]')!.addEventListener('click', () => { fermerFenetre(); fenetreAchat('pass'); });
  f.querySelector('[data-pieces]')!.addEventListener('click', () => {
    const p = f.querySelector('.etat-compte')!;
    const erreur = acheterPassPieces(S.collection, jourDe());
    if (erreur) { p.textContent = erreur; p.className = 'etat-compte erreur'; return; }
    sauver(S.collection);
    fermerFenetre();
    ecranPass();
    // 0.70.0 : le pass débloqué s'ouvre comme une récompense.
    revelerPaquet({ titre: `${P().nom} débloqué`, boosters: [{ type: 'recompense', cartes: [], nouvelles: [], objets: [{ icone: 'pass', titre: `${P().nom} débloqué !`, texte: 'Prends tes récompenses et fais les quêtes du pass' }] }], ouvert: false, sansRecap: true }, () => ecranPass());
  });
  f.querySelector('[data-fermer]')?.addEventListener('click', () => fermerFenetre());
}
