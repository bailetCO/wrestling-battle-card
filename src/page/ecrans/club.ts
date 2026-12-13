import { blocInvitation, brancherInvitation, verifierParrainage } from './parrainage';
// Mon Club, Social (amis, transferts entre amis) et la Boutique.

import { NOM_BOOSTER_BEACH, acheterBoosterBeach, evenementBeachEnCours, type TypeBoosterBeach } from '../beach';
import { vitrine } from './vitrine';
import { noterPole } from '../entrainement-pole-en-ligne';
import { brancherAmisEnLigne, zoneActionsAmi } from './amis-en-ligne';
import { pseudoAffichable } from '../../../functions/src/clans-regles';
import { fenetreAchat, paiementsFermes, prixTexte } from './achat';
import { CARTES_MERCATO_CHOIX, apercuMercato, doublesMercato, echangesRestants, EVENEMENT_BEACH, RARETES_BEACH, CHANCES_CLASSIQUE, PRIX_ECHANGE_CHAMPION, EVENEMENT_NOEL, NATIONS, trouverLutteur, REGLES as R_, type DefLutteur, type NiveauCarte } from '../../moteur';
import { estAdmin } from '../dev';
import { salleEnLigne } from '../firebase';
import { ADRESSE_PUBLIQUE, RELAIS, codeValide, nouveauCode, salleLocale, salleRelais } from '../enligne';
import { NOM_RARETE, activerReflets, carteHTML } from '../carte';
import { MEDAILLES_PLAFOND, medaillesPourNiveau, medaillesPuissance } from '../../../functions/src/puissance-clan';
import { acheterBooster, acheterChampion, joindreObjets, objetBuff, libererPlace, niveauDeLaPlaceClub, medaillesNiveauSuivant, niveauClub, ouvrirBooster, chancesRarete, pourcentChance, placesClub, prochaineFusion, recruter, nbExemplaires, possede, sauver } from '../collection';
import { Echange, acheterCarteDuJour, acheterOffre, carteDuJourPrise, cartesDuJour, championsDuJour, jourDe, listeAmis, offreDuJour, offrePrise, echangerAuMercato, type VueEchange } from '../club';


import { avecIllustration, carteJoueur, niveauDe } from './accueil';
import { acces, relaisPerso } from './amis';
import { cartes } from './collection';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, app, echap, enTete } from './commun';
import { faceCarte } from '../carte';
import { puissanceDe } from './filtres';
import { revelerPaquet, visuelPaquet } from './fin';
import { histoire, lienBoite, recompenseClub } from './progression';
import { icone } from './icones';
import { blocBoutiqueObjets, brancherBoutiqueObjets, choisirOngletObjets } from './boutique-objets';
import { allerSection, allerSectionDemandee, brancherRaccourcis } from './defiler';
import { jourParis } from '../phrases-chargement';
import { evenementNoelEnCours } from '../noel';
import { blocMarche, brancherMarche } from './marche-noel';
import { boutiqueNoelOuverte } from '../noel-en-ligne';
import { acheterBuff } from '../buffs';
import { blocClanClub, blocClanSocial, remplirClanClub, remplirClanSocial } from './clan';
import { blocChatGeneral, choisirOngletSocial, demarrerChatGeneral, majPastilles, ongletSocial, ongletsSocial, type OngletSocial } from './chat-general';

// ---------- Mon Club ----------

// Bouton de prix en pièces (audit visuel du 04/12/2026) : vert « achat » quand le joueur peut payer (DA : vert = achat),
// gris sinon, avec ce qu'il lui manque. `ok` : autre condition d'achat (par défaut, avoir assez de pièces).
function boutonPrix(prix: number, attributs: string, ok = true): string {
  const manque = prix - S.collection.dollars;
  if (ok && manque <= 0) return `<button class="achat petit-bouton" ${attributs}>${prix.toLocaleString('fr-FR')} ${icone('piece', 'prix-ico')}</button>`;
  return `<span class="prix-indispo"><button class="secondaire petit-bouton" ${attributs} disabled>${prix.toLocaleString('fr-FR')} ${icone('piece', 'prix-ico')}</button>${manque > 0 ? `<small>Il te manque ${manque.toLocaleString('fr-FR')} pièces</small>` : ''}</span>`;
}

export function ecranMonClub(message = '') {
  S.partie = null;
  recompenseClub();
  document.querySelector('.bulle-histoire')?.remove();
  const K = R_.club;
  const niv = niveauClub(S.collection);
  if (!niv) {
    app.innerHTML = `
      <main class="sous-menu">
        ${enTete('Mon Club', 'Recrute tes lutteurs et forme ton équipe.')}
        ${blocClanClub()}
        ${vitrine({
          titre: 'Club fermé',
          phrase: `Mon Club s'ouvre à <b>${K.medaillesOuverture} médailles</b>. Gagne des combats : +1 médaille contre l'ordinateur, +2 en ligne.`,
          apercu: [['club', 'Recrute tes lutteurs'], ['personnage-rouge', 'Mon équipe'], ['tournois', 'Tournoi par équipe']],
          jauge: { valeur: S.collection.medailles, max: K.medaillesOuverture, texte: `${Math.min(S.collection.medailles, K.medaillesOuverture)} / ${K.medaillesOuverture}` },
          bouton: { href: '#combat', texte: 'Aller combattre' },
        })}
      </main>`;
    void remplirClanClub(app);
    window.scrollTo(0, 0);
    return;
  }
  const places = placesClub(S.collection);
  const suivant = medaillesNiveauSuivant(S.collection);
  const debutNiveau = medaillesPourNiveau(niv);
  const progression = suivant === null ? 100 : ((S.collection.medailles - debutNiveau) / (suivant - debutNiveau)) * 100;
  // Les places ouvertes, puis les deux prochaines sous cadenas (au moins les 10 premières ; 25 au plus).
  const cases = Array.from({ length: Math.min(K.placesMax, Math.max(K.niveauMax * K.placesParNiveau, places + 2, S.collection.club.length)) }, (_, i) => {
    const id = S.collection.club[i];
    if (id) {
      const l = trouverLutteur(id);
      return `<div class="club-place">${miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(id)]}`, '', niveauDe(id))}
        <button class="lien petit" data-liberer="${id}">Libérer la place</button></div>`;
    }
    if (i < places) return '<button class="place-vide" data-recruter>+ Recruter</button>';
    const nivPlace = niveauDeLaPlaceClub(i);
    return `<div class="place-vide place-verrou">${icone('cadenas')} Niveau ${nivPlace}</div>`;
  }).join('');
  app.innerHTML = `
    <main class="sous-menu">
      ${enTete('Mon Club', `Club de ${echap(S.collection.coach ?? '')}`)}
      ${message}
      ${lienBoite()}
      ${blocClanClub()}
      <section class="bloc">
        <div class="club-niveau">
          <span class="club-blason" aria-hidden="true">${icone('club', 'cb-ecu')}<b>${niv}</b></span>
          <b>Niveau ${niv}/${K.niveauPlafond} · ${S.collection.club.length}/${places} lutteur${places > 1 ? 's' : ''}</b>
          <div>
            <div class="jauge-club" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progression)}"><i style="width:${progression}%"></i></div>
            <small>${suivant === null ? `Niveau maximum : tes ${medaillesPourNiveau(K.niveauPlafond)} médailles comptent toutes pour la puissance de ton pôle.` : `Niveau ${niv + 1} à ${suivant} médailles (encore ${suivant - S.collection.medailles})${niv + 1 <= K.niveauMax && niv + 1 >= K.niveauBooster ? ' · 1 booster rare' : ''}${niv + 1 === K.niveauSaison ? ' · saison sportive' : ''}${niv >= K.niveauMax ? ' · puissance de ton pôle' : ''}.`}</small>
            <small class="club-puissance">Ta puissance pour ton pôle : <b>${medaillesPuissance(S.collection.medailles).toLocaleString('fr-FR')} / ${MEDAILLES_PLAFOND.toLocaleString('fr-FR')}</b></small>
          </div>
        </div>
      </section>
      <section class="bloc">
        <h2>Mes lutteurs</h2>
        <p>Une place par niveau. Le lutteur reste utilisable partout : c'est seulement sa place dans l'équipe.</p>
        <div class="club-places">${cases}</div>
      </section>
      ${paliersClub(niv)}
    </main>`;
  activerReflets(app);
  void remplirClanClub(app);
  app.querySelectorAll<HTMLButtonElement>('[data-recruter]').forEach((b) => b.addEventListener('click', fenetreRecruter));
  app.querySelectorAll<HTMLButtonElement>('[data-liberer]').forEach((b) =>
    b.addEventListener('click', () => {
      libererPlace(S.collection, b.dataset.liberer!);
      sauver(S.collection);
      ecranMonClub();
    }),
  );
  window.scrollTo(0, 0);
}

// Refonte 2 (06/12/2026) : les paliers du club en route verticale, de bas en haut (maquette Club.dc.html),
// tirés de REGLES.club : tournoi par équipe, boosters rares, saison sportive et toutes les places, niveau maximum.
function paliersClub(niv: number): string {
  const K = R_.club;
  const med = (n: number) => `${medaillesPourNiveau(n).toLocaleString('fr-FR')} médailles`;
  const paliers: { de: number; a: number; titre: string; detail: string; ico: string }[] = [
    { de: K.niveauTournoiEquipe, a: K.niveauTournoiEquipe, titre: 'Tournoi par équipe', detail: `Niveau ${K.niveauTournoiEquipe} (${med(K.niveauTournoiEquipe)}) : le tournoi par équipe s'ouvre, avec Mon équipe.`, ico: 'tournois' },
    { de: K.niveauBooster, a: K.niveauMax, titre: `${K.boostersRaresParNiveau} booster rare par niveau`, detail: `Niveaux ${K.niveauBooster} à ${K.niveauMax} : chaque niveau gagné donne ${K.boostersRaresParNiveau} booster rare.`, ico: 'cadeau' },
    { de: K.niveauSaison, a: K.niveauSaison, titre: 'Saison sportive', detail: `Niveau ${K.niveauSaison} (${med(K.niveauSaison)}) : la saison sportive s'ouvre, et ton club a ses ${K.niveauMax * K.placesParNiveau} premières places.`, ico: 'saison' },
    { de: K.placesEnPlus.depuis, a: niveauDeLaPlaceClub(K.placesMax - 1), titre: `Jusqu'à ${K.placesMax} places`, detail: `Du niveau ${K.placesEnPlus.depuis} au niveau ${niveauDeLaPlaceClub(K.placesMax - 1)} : une place de plus tous les ${K.placesEnPlus.tousLes} niveaux, jusqu'à ${K.placesMax} lutteurs dans l'effectif.`, ico: 'club' },
    { de: K.niveauPlafond, a: K.niveauPlafond, titre: 'Niveau maximum', detail: `Niveau ${K.niveauPlafond} (${med(K.niveauPlafond)}) : les médailles du club font la puissance de ton pôle.`, ico: 'medailles' },
  ];
  const cours = paliers.findIndex((p) => niv < p.a);
  const lignes = paliers.map((p, i) => {
    const etat = niv >= p.a ? 'faite' : i === cours ? 'en-cours' : 'verrouillee';
    return `<li class="etape-histoire ${etat}"><span class="etape-n">${etat === 'faite' ? '✓' : p.de}</span>
      <div><b>${icone(p.ico, 'pc-ico')} ${p.titre}</b><p>${p.detail}</p></div></li>`;
  }).join('');
  return `<section class="bloc paliers-club"><h2 class="ruban or">Paliers du club</h2><ol class="etapes-histoire route-saison">${lignes}</ol></section>`;
}

export function fenetreRecruter() {
  const libres = cartes().filter((l) => possede(S.collection, l.id) && !S.collection.club.includes(l.id));
  const f = ouvrirFenetre(`
    <h2>Recruter un lutteur</h2>
    ${libres.length
      ? `<div class="liste-recrues">${libres.map((l) => `<button data-recrue="${l.id}" aria-label="Recruter ${echap(l.nom)}">${miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(l.id)]}`, '', niveauDe(l.id))}</button>`).join('')}</div>`
      : '<p>Tous tes lutteurs sont déjà dans ton club. Ouvre des boosters pour en avoir d\'autres.</p>'}
    <button class="lien" data-fermer>Annuler</button>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-recrue]').forEach((b) =>
    b.addEventListener('click', () => {
      const erreur = recruter(S.collection, b.dataset.recrue!);
      fermerFenetre();
      if (!erreur) { sauver(S.collection); histoire({ type: 'recrutement' }); }
      ecranMonClub(erreur ? `<p class="alerte">${echap(erreur)}</p>` : '');
    }),
  );
}


// ---------- Social ----------

// Boutique du jour (29/11/2026) : l'offre (un booster à −20 %, une fois par jour) et les 3 cartes du
// jour (une commune, une rare, une épique), avec la barre de fusion de chaque carte.
function blocBoutiqueDuJour(): string {
  const jour = jourDe();
  const o = offreDuJour(jour);
  const prise = offrePrise(S.collection, jour);
  const okOffre = !prise && S.collection.dollars >= o.prix;
  const cartes = cartesDuJour(jour).map((k) => {
    const def = trouverLutteur(k.id);
    const pris = carteDuJourPrise(S.collection, jour, k.id);
    const ok = !pris && S.collection.dollars >= k.prix;
    const f = prochaineFusion(S.collection, k.id);
    const bas = f ? `${Math.min(f.doublesDispo, f.doublesNecessaires)}/${f.doublesNecessaires} doubles → fusion` : nbExemplaires(S.collection, k.id) ? 'Max' : 'Nouvelle carte';
    return `<li class="carte-du-jour">${miniCarteLutteur(def, bas, '', def.rarete)}
      <button class="prix-bouton ${pris ? 'indispo' : ok ? 'achat' : 'indispo'}" data-carte-du-jour="${k.id}" ${ok ? '' : 'disabled'} aria-label="Acheter ${echap(def.nom)} pour ${k.prix} pièces">${pris ? 'Achetée' : `${k.prix} ${icone('piece', 'prix-ico')}`}</button></li>`;
  }).join('');
  return `
    <section class="bloc boutique-jour">
      <h2 class="ruban or">Offre du jour</h2>
      <div class="offre-jour">
        ${visuelPaquet({ type: o.type, cartes: Array(R_.collection.boosters[o.type].cartes).fill(''), nouvelles: [] })}
        <div class="oj-info"><b>Booster ${o.type === 'epique' ? 'épique' : o.type === 'rare' ? 'rare' : 'classique'}</b><span class="oj-remise">−${Math.round(R_.economie.offreDuJour.reduction * 100)} %</span>
          <p class="note">Une fois aujourd'hui. Nouvelle offre demain.</p>
          <button class="prix-bouton ${okOffre ? 'achat' : 'indispo'}" data-offre-jour ${okOffre ? '' : 'disabled'}>${prise ? 'Acheté !' : `<s>${o.avant}</s> ${o.prix} ${icone('piece', 'prix-ico')}`}</button>
        </div>
      </div>
      <h2 class="ruban">Cartes du jour</h2>
      <ul class="cartes-jour">${cartes}</ul>
      <p class="note">Chaque carte s'achète une fois aujourd'hui. De nouvelles cartes demain.</p>
    </section>`;
}

// Chances d'obtention par carte, calculées depuis la configuration et le nombre de cartes de chaque rareté.
function tableauChances(): string {
  const C = chancesRarete();
  const raretes = (['commune', 'rare', 'epique', 'legendaire'] as const).filter((r) => (C[r] ?? 0) > 0);
  const nom = { commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };
  return `<div class="chances"><h3>Chances d'obtention (par carte)</h3><ul>${raretes.map((r) => `<li class="ch-${r}"><span>${nom[r]}</span><b>${pourcentChance(C[r] ?? 0)}</b></li>`).join('')}</ul>
    ${notesChances()}</div>`;
}

// Les explications des chances (garanties, séries d'événement, objets) : sous le tableau de la boutique, et derrière le
// « ? » du présentoir des boosters du monde ouvert.
export function notesChances(): string {
  return `<p class="note">Le Champion du Monde ne sort jamais d'un booster. Booster épique : ${R_.collection.boosters.epique.garanties?.epique ?? 0} épique et ${R_.collection.boosters.epique.garanties?.rare ?? 0} rares garanties.</p>${noelEnBoosters()}${beachEnBoosters()}${objetsEnBoosters()}<p class="note">Toute l'année, chaque booster peut contenir une carte de la collection classique : classique ${Math.round(CHANCES_CLASSIQUE.classique * 100)} %, rare ${Math.round(CHANCES_CLASSIQUE.rare * 100)} %, épique ${Math.round(CHANCES_CLASSIQUE.epique * 100)} %.</p>`;
}

// Chances d'un objet de lutteur par booster (06/12/2026), depuis REGLES.collection.objetsEnBooster.
function objetsEnBoosters(): string {
  const O = R_.collection.objetsEnBooster;
  const pc = (x: number) => `${Math.round(x * 100)} %`;
  return `<p class="note">Objets de lutteur : booster rare ${pc(O.rare.chance)} (un objet I), booster épique ${pc(O.epique.chance)} (un objet I, ou II une fois sur ${Math.round(1 / O.epique.chanceNiveauII)}), jamais dans un booster classique.</p>`;
}

// Chances d'une carte Beach par booster (événement Beach Wrestling Summer, 07/12/2026).
function beachEnBoosters(jour = jourParis(Date.now())): string {
  if (!evenementBeachEnCours(jour)) return '';
  const D = EVENEMENT_BEACH.dansBoosters.chances;
  const pc = (x: number) => `${Math.round(x * 100)} %`;
  return `<p class="note">☀ Pendant l'événement Beach Wrestling Summer, chaque booster peut contenir une carte Beach : classique ${pc(D.classique)}, rare ${pc(D.rare)}, épique ${pc(D.epique)} (jamais de Champion du Monde ; une au plus, ouverte en dernier).</p>`;
}

// Boosters Beach (07/12/2026) : pendant l'événement (aperçu pour l'administrateur avant le début).
function blocBoostersBeach(jour: string): string {
  const enCours = evenementBeachEnCours(jour);
  if (!enCours && !(estAdmin() && jour < EVENEMENT_BEACH.debut)) return '';
  const B = EVENEMENT_BEACH.boosters;
  const nomR: Record<NiveauCarte, string> = { commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire', champion: 'Champion du Monde' };
  const pc = (poids: Record<NiveauCarte, number>, r: NiveauCarte) => { const t = Object.values(poids).reduce((a, b) => a + b, 0); return `${Math.round((poids[r] / t) * 1000) / 10} %`.replace('.', ','); };
  return `<section class="bloc boutique boutique-beach">
    <h2>Boosters Beach</h2>
    <p class="note">Beach Wrestling Summer${enCours ? '' : ` (aperçu administrateur : en vente à partir du ${new Date(`${EVENEMENT_BEACH.debut}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ')})`} : des cartes Beach et des bonus (objets de lutteur ou buffs).</p>
    <div class="boutique-offres">${(['classique', 'rare', 'epique'] as const).map((t) => {
      const prix = B[t].prix;
      const ok = enCours && S.collection.dollars >= prix;
      return `<button class="boutique-offre" data-acheter-beach="${t}" ${ok ? '' : 'disabled'} aria-label="Acheter un ${NOM_BOOSTER_BEACH[t]} pour ${prix} pièces">
        ${visuelPaquet({ type: t, cartes: Array(B[t].cartes).fill(''), nouvelles: [], serie: 'beach' })}
        <small class="offre-detail">${B[t].cartes} carte${B[t].cartes > 1 ? 's' : ''} Beach + ${B[t].bonus} bonus</small>
        <span class="prix-bouton ${ok ? 'achat' : 'indispo'}">${prix} ${icone('piece', 'prix-ico')}</span>
        ${enCours && !ok ? `<small class="offre-manque">encore ${(prix - S.collection.dollars).toLocaleString('fr-FR')} pièces</small>` : ''}
      </button>`;
    }).join('')}</div>
    <div class="chances"><h3>Chances d'obtention (par carte Beach)</h3>
      <table class="chances-beach"><thead><tr><th></th><th>Beach</th><th>Rare</th><th>Épique</th></tr></thead><tbody>${RARETES_BEACH.map((r) => `<tr class="ch-${r}"><th>${nomR[r]}</th>${(['classique', 'rare', 'epique'] as const).map((t) => `<td>${pc(B[t].poids, r)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="note">Booster Beach épique : au moins ${B.epique.garantieEpique} carte Épique ou mieux. Chaque bonus : un buff (${Math.round(EVENEMENT_BEACH.chanceBuff * 100)} % : +1 %, parfois +2 % ou +5 %) ou un objet de lutteur (niveau II : ${Math.round(B.rare.objetNiveauII * 100)} % dans le rare, ${Math.round(B.epique.objetNiveauII * 100)} % dans l'épique). En priorité des cartes que tu n'as pas encore.</p>
    </div></section>`;
}

// Chances d'une carte Noël par booster (décembre), depuis EVENEMENT_NOEL.dansBoosters.
function noelEnBoosters(jour = jourParis(Date.now())): string {
  const D = EVENEMENT_NOEL.dansBoosters;
  if (jour < EVENEMENT_NOEL.debut || jour > D.fin) return '';
  const pc = (x: number) => `${Math.round(x * 100)} %`;
  return `<p class="note">❄ Jusqu'au 31 décembre, chaque booster peut contenir une carte de la série Noël : classique ${pc(D.chances.classique)}, rare ${pc(D.chances.rare)}, épique ${pc(D.chances.epique)}.</p>`;
}

// Petite carte simple (portrait, nom, rareté) avec une ligne en dessous.
// Refonte v1 (étape 2) : la mini face de carte (nom, puissance, nation, rareté) et la ligne dessous.
let mercatoDonne: string | null = null; // le double choisi au Mercato saisonnier
export function miniCarteLutteur(l: DefLutteur, bas: string, attrs = '', niveau: NiveauCarte = l.rarete): string {
  return `
    <span class="mini-carte nouvelle" data-rarete="${niveau}" ${attrs}>
      ${faceCarte(possede(S.collection, l.id) && niveau === niveauDe(l.id) ? avecIllustration(l) : l, niveau, { mini: true, puissance: puissanceDe(l, niveau) })}
      <span class="mc-bas">${bas}</span>
    </span>`;
}

export function quitterEchange() {
  S.echange?.fermer();
  S.echange = null;
}

// Boutique et Social (29/11/2026, demande de Corentin) : la Boutique a sa page (offres, boosters, buffs,
// pièces, Champions du Monde, marchand), pièces et médailles fixées en haut ; Social ne garde que les
// amis (invitation, transfert entre amis, liste d'amis).
export const ecranSocial = (message = '') => ecranSocialOuBoutique('social', message);
// Raccourcis de la Boutique (Corentin, 06/12/2026) : une barre collée en haut, un bouton par partie de la page.
const RACCOURCIS_BOUTIQUE: [string, string][] = [
  ['Offre du jour', '.boutique-jour'], ['Objets', '[data-boutique-objets]'], ['Boosters', 'section.bloc.boutique'],
  ['Buffs', '.boutique-buffs'], ['Pièces', '.boutique-pieces'], ['Champions', '.boutique-champions'], ['Transferts', '.boutique-transferts'],
];
const raccourcisBoutique = () => `<nav class="raccourcis" data-collant-sous aria-label="Aller à une partie de la boutique">${RACCOURCIS_BOUTIQUE.map(([nom, cible]) => `<button type="button" data-aller="${cible}">${nom}</button>`).join('')}</nav>`;
export const ecranBoutique = (message = '') => ecranSocialOuBoutique('boutique', message);

function ecranSocialOuBoutique(page: 'social' | 'boutique', message = '') {
  const refaire = (m = '') => ecranSocialOuBoutique(page, m);
  S.partie = null;
  quitterEchange();
  const jour = jourDe();
  // Mercato saisonnier : 1) choisir un double de la collection récente, 2) choisir la carte Classique reçue.
  const restants = echangesRestants(S.collection.mercato, jour);
  const doublesM = doublesMercato(S.collection);
  if (mercatoDonne && !doublesM.some((l) => l.id === mercatoDonne)) mercatoDonne = null;
  const donneM = mercatoDonne ? trouverLutteur(mercatoDonne) : null;
  const TEXTE_EFFET = { nouvelle: 'Nouvelle carte', monte: 'Elle monte', exemplaire: '+1 exemplaire' };
  const mercato = restants <= 0
    ? '<p class="note">Échange du jour fait. Le Mercato rouvre demain.</p>'
    : !doublesM.length
      ? '<p class="note">Aucun double de la collection Noël pour l’instant. Reviens avec une carte de Noël en double.</p>'
      : `<h3 class="mercato-etape">1. Ton double de Noël</h3>
        <ul class="cartes-jour mercato-doubles">${doublesM.map((l) => `
          <li><button class="mercato-carte ${l.id === mercatoDonne ? 'choisie' : ''}" data-mercato-donne="${l.id}" aria-pressed="${l.id === mercatoDonne}">
            ${miniCarteLutteur(l, `${nbExemplaires(S.collection, l.id) - 1} en trop`)}</button></li>`).join('')}</ul>
        ${donneM ? `<h3 class="mercato-etape">2. Ta carte Classique, en ${NOM_RARETE[donneM.rarete]}</h3>
        <ul class="cartes-jour mercato-choix">${CARTES_MERCATO_CHOIX.map((l) => {
          const a = apercuMercato(S.collection, donneM, l);
          return `<li><button class="mercato-carte" data-mercato-recoit="${l.id}">
            ${miniCarteLutteur(l, TEXTE_EFFET[a.effet], '', a.niveau)}</button></li>`;
        }).join('')}</ul>` : '<p class="note">Touche le double que tu veux échanger.</p>'}`;
  const amis = listeAmis(S.collection);
  const listeA = amis.length
    ? `<ul class="amis-liste">${amis.map((a) => `
        <li>
          <span class="avatar petit" aria-hidden="true">${echap(pseudoAffichable(a.pseudo).slice(0, 1).toUpperCase())}</span>
          <span class="ami-info"><b>${echap(pseudoAffichable(a.pseudo))}</b><small>${a.victoires} victoire${a.victoires > 1 ? 's' : ''} · ${a.defaites} défaite${a.defaites > 1 ? 's' : ''} · ${a.echanges} transfert${a.echanges > 1 ? 's' : ''}</small></span>
          ${zoneActionsAmi(a.id)}
          <small class="ami-date">${new Date(a.vu).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</small>
        </li>`).join('')}</ul>`
    : '<p class="note">Affronte un ami en ligne ou fais un transfert avec lui : il apparaîtra ici.</p>';
  const enLigne = acces() !== 'ailleurs';
  app.innerHTML = `
    <main class="sous-menu">
      ${page === 'boutique' ? enTete('Boutique', 'Boosters, buffs, pièces et transferts de lutteurs.') : enTete('Social', 'Tes amis, ton pôle et le chat de tous les coachs.')}
      ${page === 'social' ? ongletsSocial() : ''}
      ${message}
      ${page === 'social' && ongletSocial === 'chat' ? blocChatGeneral() : ''}
      ${page === 'social' && ongletSocial === 'amis' ? `<section class="bloc mes-amis">
        <h2>Mes amis <small>${amis.length}</small></h2>
        ${listeA}
      </section>` : ''}
      ${page === 'social' && ongletSocial === 'amis' && S.collection.coach ? blocInvitation() : ''}
      ${page === 'social' && ongletSocial === 'amis' ? blocClanSocial() : ''}
      ${page === 'boutique' ? `${raccourcisBoutique()}<div data-boutique-noel></div>
      ${blocBoutiqueDuJour()}
      ${blocBoutiqueObjets(jour)}
      <section class="bloc boutique">
        <h2>Boutique</h2>
        <p>Achète des boosters avec tes pièces. Tu gagnes 10 pièces toutes les 5 médailles.</p>
        <div class="boutique-offres">
          ${(['classique', 'rare', 'epique'] as const).map((t) => {
            const prix = R_.economie.prixBooster[t];
            const ok = S.collection.dollars >= prix;
            return `<button class="boutique-offre" data-acheter="${t}" ${ok ? '' : 'disabled'} aria-label="Acheter un booster ${t} pour ${prix} pièces">
              ${visuelPaquet({ type: t, cartes: Array(R_.collection.boosters[t].cartes).fill(''), nouvelles: [] })}
              <span class="prix-bouton ${ok ? 'achat' : 'indispo'}">${prix} ${icone('piece', 'prix-ico')}</span>
              ${ok ? '' : `<small class="offre-manque">encore ${(prix - S.collection.dollars).toLocaleString('fr-FR')} pièces</small>`}
            </button>`;
          }).join('')}
        </div>
        ${tableauChances()}
      </section>
      ${blocBoostersBeach(jour)}
      <section class="bloc boutique-buffs">
        <h2>Buffs</h2>
        <p class="note">Un buff améliore une carte (endurance, force, récupération) pour toujours, jusqu'à +${String(R_.buffs.plafond).replace('.', ',')} % par carte. Il compte contre l'ordinateur, jamais en ligne. Pose-le ensuite depuis la Collection.</p>
        <div class="buffs-offres">${R_.buffs.tailles.map((t) => {
          const prix = R_.buffs.prixPieces[t];
          const ok = S.collection.dollars >= prix;
          return `<button class="buff-offre" data-acheter-buff="${t}" ${ok ? '' : 'disabled'} aria-label="Acheter un buff de ${t} % pour ${prix} pièces">
            ${icone(`buff-${t}`, 'buff-offre-ico')}<b>+${t} %</b><small>Tu en as ${S.collection.buffs[String(t)] ?? 0}</small>
            <span class="prix-bouton ${ok ? 'achat' : 'indispo'}">${prix} ${icone('piece', 'prix-ico')}</span></button>`;
        }).join('')}</div>
      </section>
      <section class="bloc boutique-pieces">
        <h2>Pièces</h2>
        <p class="note">${paiementsFermes() ? 'Les achats en euros ouvriront au lancement officiel du jeu.' : 'Paiement sécurisé, pièces ajoutées à ton compte.'}</p>
        <div class="pieces-offres">${Object.values(R_.boutiqueEuros).filter((p) => !p.pass).map((p, k) => `<button type="button" class="pieces-offre${paiementsFermes() ? ' bientot' : ''}" data-achat="${p.id}">
          ${icone(['bourse', 'sac-pieces', 'malle-pieces', 'malle-pieces'][k] ?? 'sac-pieces', 'pieces-ico')}
          <b>${p.pieces} ${icone('piece', 'prix-ico')}</b>${p.bonus ? `<small class="achat-bonus">+${p.bonus} %</small>` : '<small>&nbsp;</small>'}
          <span class="prix-bouton achat">${paiementsFermes() ? 'Bientôt disponible' : prixTexte(p.centimes)}</span></button>`).join('')}</div>
      </section>
      <section class="bloc boutique-champions">
        <h2 class="ruban or">Légendaires en Champion du Monde</h2>
        <p class="note">Chaque jour, ${R_.saison.championsParJour} Légendaires de la série de base, vendues directement au niveau Champion du Monde, les mêmes pour tous. Déjà Légendaire chez toi : elle passe Champion. Déjà Champion : un double pour ses étoiles.</p>
        <ul class="cartes-jour">${championsDuJour(jourDe()).map((id) => {
          const l = trouverLutteur(id);
          const n = nbExemplaires(S.collection, l.id);
          const ok = S.collection.dollars >= R_.saison.prixChampion;
          const bas = !n ? 'Nouvelle carte' : niveauDe(l.id) === 'champion' ? `${n} exemplaire${n > 1 ? 's' : ''}` : 'Passe Champion';
          return `<li class="carte-du-jour">${miniCarteLutteur(l, bas, '', 'champion')}
            ${boutonPrix(R_.saison.prixChampion, `data-champion="${l.id}"`, ok)}</li>`;
        }).join('')}</ul>
        <p class="note">De nouvelles Légendaires demain.</p>
      </section>
      <section class="bloc boutique-transferts">
        <h2>Mercato saisonnier</h2>
        <p>Donne un double d’une carte de la collection Noël et choisis une carte Classique : elle arrive au niveau de ton double. Un échange par jour, et tu gardes toujours un exemplaire de ta carte.</p>
        ${mercato}
      </section>` : ''}
      ${page === 'social' && ongletSocial === 'amis' ? `<section class="bloc">
        <h2>Transfert entre amis</h2>
        ${enLigne ? `
          <p>Ouvrez une salle de transfert : chacun propose un de ses doubles, le transfert se fait quand vous acceptez tous les deux.</p>
          <button class="principal" data-ouvrir-echange>Ouvrir une salle de transfert</button>
          <form class="rejoindre" data-rejoindre-echange>
            <label for="code-echange">Ou rejoins ton ami avec son code</label>
            <input id="code-echange" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD">
            <button class="secondaire" type="submit">Rejoindre</button>
          </form>`
        : `<p>Les transferts se font sur la version du jeu ouverte à tous.</p><a class="principal lien-bouton" href="${ADRESSE_PUBLIQUE}" target="_blank" rel="noopener">Ouvrir la version ouverte à tous</a>`}
      </section>` : ''}
    </main>`;
  brancherInvitation(app);
  // Onglets Amis | Chat (chat général tenu par JARVIS, 04/12/2026).
  app.querySelectorAll<HTMLButtonElement>('[data-onglet-social]').forEach((b) => b.addEventListener('click', () => { choisirOngletSocial(b.dataset.ongletSocial as OngletSocial); refaire(); }));
  if (page === 'social' && ongletSocial === 'chat') { demarrerChatGeneral(); majPastilles(); }
  if (page === 'social' && ongletSocial === 'amis') brancherAmisEnLigne(); // ⚔️ 🔄 💬 des amis mutuels (04/12/2026)
  if (page === 'social' && ongletSocial === 'amis') void remplirClanSocial(app);
  // Amis arrivés par mon lien depuis la dernière visite : récompenses, puis compteur à jour.
  if (S.collection.parrainage.partage) {
    void verifierParrainage().then(() => {
      const bloc = app.querySelector('.invitation');
      if (location.hash !== '#social' || !bloc) return;
      bloc.outerHTML = blocInvitation();
      brancherInvitation(app);
    });
  }
  // Boutique de Noël (02/12/2026) : seulement pendant l'événement et quand l'administrateur l'a ouverte.
  const zoneNoel = app.querySelector<HTMLElement>('[data-boutique-noel]');
  if (zoneNoel && evenementNoelEnCours(jour)) void boutiqueNoelOuverte().then((ouverte) => {
    if (!ouverte || !zoneNoel.isConnected) return;
    // Marché de Noël (0.95.0) : remplace la boutique de Noël en pièces ; tout se paie en jetons de Noël.
    zoneNoel.innerHTML = blocMarche(jour);
    brancherMarche(zoneNoel, jourDe(), refaire, (titre, boosters, suite) => revelerPaquet({ titre, boosters, ouvert: false }, suite));
    // « Voir » les objets du Marché : onglet Noël de la boutique d'objets (06/12/2026).
    zoneNoel.querySelector('[data-marche-objets]')?.addEventListener('click', () => {
      choisirOngletObjets('noel'); refaire();
      allerSection('[data-boutique-objets]');
    });
  });
  app.querySelectorAll<HTMLButtonElement>('[data-mercato-donne]').forEach((b) =>
    b.addEventListener('click', () => {
      mercatoDonne = mercatoDonne === b.dataset.mercatoDonne ? null : b.dataset.mercatoDonne!;
      refaire();
      allerSection('.boutique-transferts');
    }));
  app.querySelectorAll<HTMLButtonElement>('[data-mercato-recoit]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!mercatoDonne) return;
      const donne: DefLutteur = trouverLutteur(mercatoDonne);
      const recoit: DefLutteur = trouverLutteur(b.dataset.mercatoRecoit!);
      const a = apercuMercato(S.collection, donne, recoit);
      const quoi = a.effet === 'nouvelle' ? `tu reçois <b>${echap(recoit.nom)}</b> en ${NOM_RARETE[a.niveau]}`
        : a.effet === 'monte' ? `ta carte <b>${echap(recoit.nom)}</b> monte en ${NOM_RARETE[a.niveau]}`
        : `tu reçois un exemplaire de plus de <b>${echap(recoit.nom)}</b>`;
      const f = ouvrirFenetre(`
        <h2>Mercato saisonnier</h2>
        <div class="fenetre-carte">${miniCarteLutteur(recoit, TEXTE_EFFET[a.effet], '', a.niveau)}</div>
        <p>Contre un double de ${echap(donne.nom)}, ${quoi}. Un seul échange par jour.</p>
        <button class="principal" data-mercato-oui>Échanger</button>
        <button class="secondaire" data-fermer>Annuler</button>`, true);
      f.querySelector('[data-mercato-oui]')?.addEventListener('click', () => {
        const r = echangerAuMercato(S.collection, jour, donne.id, recoit.id);
        fermerFenetre();
        if (typeof r === 'string') return refaire(`<p class="alerte">${echap(r)}</p>`);
        mercatoDonne = null;
        sauver(S.collection);
        refaire();
        const g = ouvrirFenetre(`
          <h2 class="onomato rouge">TRANSFERT !</h2>
          <div class="fenetre-carte eclat-fusion">${carteJoueur(recoit)}</div>
          <p>${r.effet === 'nouvelle' ? `<b>${echap(recoit.nom)}</b> rejoint ta collection en ${NOM_RARETE[r.niveau]}` : r.effet === 'monte' ? `<b>${echap(recoit.nom)}</b> monte en ${NOM_RARETE[r.niveau]}` : `Un exemplaire de plus de <b>${echap(recoit.nom)}</b>`}, contre un double de ${echap(donne.nom)}.</p>
          <button class="principal" data-fermer>Continuer</button>`, true);
        activerReflets(g);
      });
    }));
  app.querySelectorAll<HTMLButtonElement>('[data-acheter-buff]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = Number(b.dataset.acheterBuff);
      const erreur = acheterBuff(S.collection, t);
      if (erreur) return refaire(`<p class="alerte">${echap(erreur)}</p>`);
      sauver(S.collection);
      // 0.70.0 : le buff acheté s'ouvre comme une récompense.
      revelerPaquet({ titre: 'Buff acheté', boosters: joindreObjets([], [objetBuff(t)]), ouvert: false }, () => refaire(`<p class="succes">Buff +${t} % acheté : pose-le depuis la Collection (touche une carte).</p>`));
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-acheter]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = acheterBooster(S.collection, b.dataset.acheter as 'classique' | 'rare', Math.random);
      if (typeof r === 'string') return refaire(`<p class="alerte">${echap(r)}</p>`);
      sauver(S.collection);
      histoire({ type: 'achat' });
      revelerPaquet({ titre: 'Booster acheté', boosters: [r], ouvert: false }, () => refaire());
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-acheter-beach]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = b.dataset.acheterBeach as TypeBoosterBeach;
      const r = acheterBoosterBeach(S.collection, t, Math.random, jourDe());
      if (typeof r === 'string') return refaire(`<p class="alerte">${echap(r)}</p>`);
      sauver(S.collection);
      histoire({ type: 'achat' });
      revelerPaquet({ titre: NOM_BOOSTER_BEACH[t], boosters: [r], ouvert: false }, () => refaire());
    }),
  );
  app.querySelector('[data-offre-jour]')?.addEventListener('click', () => {
    const r = acheterOffre(S.collection, jourDe());
    if (r !== 'classique' && r !== 'rare' && r !== 'epique') return refaire(`<p class="alerte">${echap(r)}</p>`);
    const booster = ouvrirBooster(S.collection, Math.random, r);
    sauver(S.collection);
    histoire({ type: 'achat' });
    revelerPaquet({ titre: 'Offre du jour', boosters: [booster], ouvert: false }, () => refaire());
  });
  if (page === 'boutique') { brancherBoutiqueObjets(app, jour, (m = '') => refaire(m)); brancherRaccourcis(app); allerSectionDemandee(); }
  app.querySelectorAll<HTMLButtonElement>('[data-carte-du-jour]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.carteDuJour!;
      const r = acheterCarteDuJour(S.collection, jourDe(), id);
      if (typeof r === 'string') return refaire(`<p class="alerte">${echap(r)}</p>`);
      sauver(S.collection);
      histoire({ type: 'achat' });
      revelerPaquet({ titre: 'Carte du jour', boosters: [{ type: 'recompense', cartes: [id], nouvelles: r.nouvelle ? [id] : [] }], ouvert: false }, () => refaire());
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-achat]').forEach((b) => b.addEventListener('click', () => fenetreAchat(b.dataset.achat!)));
  app.querySelectorAll<HTMLButtonElement>('[data-champion]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = acheterChampion(S.collection, b.dataset.champion!, championsDuJour(jourDe()));
      if (typeof r === 'string') return refaire(`<p class="alerte">${echap(r)}</p>`);
      sauver(S.collection);
      histoire({ type: 'achat' });
      revelerPaquet({ titre: 'Légendaire en Champion du Monde', boosters: [r], ouvert: false }, () => refaire());
    }),
  );
  app.querySelector('[data-ouvrir-echange]')?.addEventListener('click', () => ouvrirEchange(nouveauCode()));
  app.querySelector('[data-rejoindre-echange]')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const code = (app.querySelector<HTMLInputElement>('#code-echange')!.value || '').trim().toLowerCase();
    if (!codeValide(code)) return refaire('<p class="alerte">Le code fait 4 lettres, sans chiffres.</p>');
    ouvrirEchange(code);
  });
  window.scrollTo(0, 0);
}

export function ouvrirEchange(code: string) {
  quitterEchange();
  const perso = relaisPerso();
  const salle = acces() === 'local' && !perso ? salleLocale(`x${code}`) : perso ? salleRelais(`x${code}`, [perso]) : salleEnLigne(`x${code}`, () => salleRelais(`x${code}`, RELAIS));
  S.codeEchange = code;
  S.echange = new Echange(salle, code, S.collection, () => { sauver(S.collection); noterPole({ type: 'transfert' }); }); // transfert fait : Entraînement du pôle (étape 6)
  let signature = '';
  S.echange.surVue((v) => {
    const sig = JSON.stringify(v) + String(salle.connecte());
    if (sig === signature) return;
    signature = sig;
    ecranEchange(v, salle.connecte());
  });
}

// Transfert entre amis (29/11/2026, demandes de Corentin) : doubles triables, grille de 3 colonnes comme
// la Collection, bouton « Accepter » fixé en bas, et page qui compare les deux cartes avant l'accord.
type TriEchange = 'puissance' | 'rarete' | 'nation' | 'doubles';
const TRIS_ECHANGE: { id: TriEchange; nom: string }[] = [
  { id: 'puissance', nom: 'Puissance' }, { id: 'rarete', nom: 'Rareté' }, { id: 'nation', nom: 'Nation' }, { id: 'doubles', nom: 'Doubles' },
];
let triEchange: TriEchange = 'puissance';
const ORDRE_RARETES = ['legendaire', 'epique', 'rare', 'commune'];

// Échanges déjà révélés (0.70.0 : la carte reçue d'un ami s'ouvre comme une récompense, une seule fois).
const echangesReveles = new WeakSet<object>();

export function ecranEchange(v: VueEchange, connecte: boolean) {
  if (!S.echange) return;
  if (v.dernier && !echangesReveles.has(v.dernier)) {
    echangesReveles.add(v.dernier);
    const id = v.dernier.recoit;
    if (!document.querySelector('.revelation')) revelerPaquet({ titre: 'Transfert réussi', boosters: [{ type: 'recompense', cartes: [id], nouvelles: nbExemplaires(S.collection, id) === 1 ? [id] : [] }], ouvert: false }, () => {});
  }
  const mes = Object.entries(v.mesDoubles).map(([id, n]) => ({ l: trouverLutteur(id), n }));
  const nationRang = (x: string) => NATIONS.findIndex((nn) => nn.id === x);
  mes.sort((a, b) => triEchange === 'rarete' ? ORDRE_RARETES.indexOf(a.l.rarete) - ORDRE_RARETES.indexOf(b.l.rarete) || a.l.nom.localeCompare(b.l.nom)
    : triEchange === 'nation' ? nationRang(a.l.nation) - nationRang(b.l.nation) || ORDRE_RARETES.indexOf(a.l.rarete) - ORDRE_RARETES.indexOf(b.l.rarete)
    : triEchange === 'doubles' ? b.n - a.n || a.l.nom.localeCompare(b.l.nom)
    : (puissanceDe(b.l, b.l.rarete) ?? 0) - (puissanceDe(a.l, a.l.rarete) ?? 0));
  const tris = `<div class="tris-echange" role="group" aria-label="Trier tes doubles">${TRIS_ECHANGE.map((x) => `<button class="puce ${triEchange === x.id ? 'actif' : ''}" data-tri-echange="${x.id}" aria-pressed="${triEchange === x.id}">${x.nom}</button>`).join('')}</div>`;
  const choix = mes.length
    ? mes.map(({ l, n }) => `<button class="choix-double ${v.monOffre === l.id ? 'pris' : ''}" data-proposer="${l.id}" aria-pressed="${v.monOffre === l.id}">${miniCarteLutteur(l, `${n} en trop`)}</button>`).join('')
    : '<p class="note">Tu n\'as aucun double pour l\'instant.</p>';
  const son = v.sonOffre ? trouverLutteur(v.sonOffre) : null;
  const ami = v.amiCoach ? `Coach ${v.amiCoach}` : 'Ton ami';
  let bouton = '';
  if (v.monOffre && son && v.refus && !v.jaiAccepte) bouton = `<p class="erreur">${echap(v.refus)}</p>`;
  else if (v.monOffre && son) {
    bouton = v.jaiAccepte
      ? `<button class="secondaire" data-annuler>${v.ilAccepte ? 'Échange en cours…' : `En attente de l'accord de ${echap(ami)} (annuler)`}</button>`
      : `<button class="principal" data-accepter aria-label="Accepter le transfert : ${echap(trouverLutteur(v.monOffre).nom)} contre ${echap(son.nom)}">Accepter le transfert${v.prix ? ` (${v.prix} pièces)` : ''}</button>`;
  }
  const dernier = v.dernier
    ? `<p class="succes">Échange réussi : tu as donné ${echap(trouverLutteur(v.dernier.donne).nom)} et reçu <b>${echap(trouverLutteur(v.dernier.recoit).nom)}</b>.</p>`
    : '';
  app.innerHTML = `
    <main class="sous-menu ecran-echange">
      ${enTete(`Transfert ${echap(S.codeEchange.toUpperCase())}`, '', '#social')}
      <p class="code-grand marge" aria-label="Code de la salle d'échange">${echap(S.codeEchange.toUpperCase())}</p>
      <p class="marge">${!connecte ? 'Connexion…' : v.amiPresent ? `<b class="ok">${echap(ami)} est dans la salle.</b>` : 'Envoie ce code à ton ami : dans Social, il touche « Rejoindre » et tape le code.'}</p>
      ${dernier}
      <section class="bloc">
        <h2>${echap(ami)} propose</h2>
        ${son ? `<div class="offre-ami">${miniCarteLutteur(son, `${echap(son.origine)} · ${NOM_RARETE[son.rarete]}${possede(S.collection, son.id) ? '' : ' · nouvelle pour toi'}`)}${v.ilAccepte ? '<span class="pastille nouvelle">A accepté</span>' : ''}</div>` : `<p class="note">${v.amiPresent ? 'Il choisit une carte…' : 'En attente de ton ami.'}</p>`}
      </section>
      <section class="bloc">
        <h2>Tu proposes</h2>
        <p class="note">Un Champion du Monde s'échange seulement contre un autre Champion, ${PRIX_ECHANGE_CHAMPION} pièces chacun.</p>
        ${mes.length > 1 ? tris : ''}
        <div class="grille-mini miniatures">${choix}</div>
      </section>
      <div class="barre-bas barre-fixe">${bouton || `<p class="note">${v.monOffre ? 'En attente de la proposition de ton ami.' : 'Choisis le double que tu proposes.'}</p>`}<button class="lien" data-quitter-echange>Quitter la salle de transfert</button></div>
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('[data-proposer]').forEach((b) =>
    b.addEventListener('click', () => S.echange?.proposer(v.monOffre === b.dataset.proposer ? null : b.dataset.proposer!)),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-tri-echange]').forEach((b) =>
    b.addEventListener('click', () => { triEchange = b.dataset.triEchange as TriEchange; ecranEchange(v, connecte); }));
  // Avant l'accord : les deux cartes et leurs statistiques, côte à côte.
  app.querySelector('[data-accepter]')?.addEventListener('click', () => {
    if (!v.monOffre || !son) return;
    const moi = trouverLutteur(v.monOffre);
    const f = ouvrirFenetre(`
      <h2>Confirmer le transfert</h2>
      <div class="compare-echange">
        <div><h3>Tu donnes</h3><div class="fenetre-carte">${carteHTML(moi)}</div><p class="note">Un de tes doubles (il t'en reste ${Math.max(0, nbExemplaires(S.collection, moi.id) - 1)}).</p></div>
        <div><h3>Tu reçois</h3><div class="fenetre-carte">${carteHTML(son)}</div><p class="note">${possede(S.collection, son.id) ? `Tu l'as déjà (${nbExemplaires(S.collection, son.id)} exemplaire${nbExemplaires(S.collection, son.id) > 1 ? 's' : ''}).` : 'Nouvelle carte pour toi !'}</p></div>
      </div>
      <p class="note">Cartes à leur rareté de départ. Le transfert se fait quand vous avez accepté tous les deux.</p>
      ${v.prix ? `<p class="note"><b>Échange de Champion du Monde : ${v.prix} pièces</b> pour toi, et ${v.prix} pour ton ami.</p>` : ''}
      <div class="deck-boutons"><button class="principal" data-confirmer-echange>Accepter le transfert</button><button class="lien" data-fermer>Annuler</button></div>`, true);
    activerReflets(f);
    f.querySelector('[data-confirmer-echange]')!.addEventListener('click', () => { fermerFenetre(); S.echange?.accepter(); });
  });
  app.querySelector('[data-annuler]')?.addEventListener('click', () => S.echange?.annulerAccord());
  const sortir = (ev?: Event) => {
    ev?.preventDefault();
    quitterEchange();
    ecranSocial();
  };
  app.querySelector('[data-quitter-echange]')!.addEventListener('click', () => sortir());
  app.querySelector('.retour')?.addEventListener('click', sortir);
}
