// Le présentoir : l'affichage d'une section dans le monde ouvert (src/moteur/presentoir.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { EMPLACEMENTS } from '../src/moteur';
import { cartesParPage, glisserPresentoir, pageClasseur, pageDuRang, rangDepartPresentoir, tournerClasseur, vuePresentoir } from '../src/moteur/presentoir';
import { LIEUX } from '../src/monde/lieux';
import { choixDe } from '../src/moteur/monde';

test('présentoir : un élément au centre, ses voisins sur les côtés, rien au-delà des bouts', () => {
  assert.deepEqual(vuePresentoir(1, 3), { rang: 1, avant: 0, apres: 2 });
  assert.deepEqual(vuePresentoir(0, 3), { rang: 0, avant: null, apres: 1 });
  assert.deepEqual(vuePresentoir(2, 3), { rang: 2, avant: 1, apres: null });
  assert.deepEqual(vuePresentoir(9, 3), { rang: 2, avant: 1, apres: null });
  assert.deepEqual(vuePresentoir(-4, 3), { rang: 0, avant: null, apres: 1 });
  assert.deepEqual(vuePresentoir(0, 1), { rang: 0, avant: null, apres: null });
});

test('présentoir : on glisse vers la gauche pour le suivant, vers la droite pour le précédent ; un petit geste ne change rien', () => {
  const S = REGLES.monde.presentoir.seuilGlisse;
  assert.equal(glisserPresentoir(1, -S, 3), 2);
  assert.equal(glisserPresentoir(1, S, 3), 0);
  assert.equal(glisserPresentoir(1, -S + 1, 3), 1);
  assert.equal(glisserPresentoir(1, S - 1, 3), 1);
  assert.equal(glisserPresentoir(2, -200, 3), 2, 'au bout, on ne va pas plus loin');
  assert.equal(glisserPresentoir(0, 200, 3), 0);
});

test('présentoir : on commence par le plus cher que le joueur peut s’offrir, sinon par le premier', () => {
  assert.equal(rangDepartPresentoir([15, 25, 63], 5000), 2);
  assert.equal(rangDepartPresentoir([15, 25, 63], 30), 1);
  assert.equal(rangDepartPresentoir([15, 25, 63], 15), 0);
  assert.equal(rangDepartPresentoir([15, 25, 63], 3), 0);
});

test('présentoir : à la Boutique, les rayons Boosters, Champions, Buffs et Offre du jour ouvrent un présentoir (plus l’ancienne page)', () => {
  const tous = Object.values(LIEUX).flatMap((l) => l.objets.flatMap((b) => choixDe(b)));
  const contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  for (const [nom, cle] of [['Boosters', 'boosters'], ['Légendaires en Champion', 'champions'], ['Buffs', 'buffs'], ['Offre du jour', 'offre-jour']]) {
    const choix = tous.filter((c) => c.nom === nom);
    assert.ok(choix.length >= 1, nom);
    for (const c of choix) { assert.equal(c.action, 'presentoir', nom); assert.equal(c.arg, cle, nom); assert.equal(c.ecran, undefined, nom); }
  }
  // Tout présentoir demandé par un lieu existe.
  const cles = /export const PRESENTOIRS[^=]*=[^=]*= \{([^}]*)\}/.exec(contenu)![1];
  for (const c of tous.filter((x) => x.action === 'presentoir')) assert.ok(cles.includes(c.arg!.includes('-') ? `'${c.arg}'` : c.arg!), `présentoir inconnu : ${c.arg}`);
  assert.ok(readFileSync('src/page/ecrans/monde.ts', 'utf8').includes("case 'presentoir':"), 'le monde sait ouvrir un présentoir');
});

test('présentoir : toute la Boutique est en présentoirs (Objets, Pièces, Mercato, stands d’événement), plus aucun choix vers l’ancienne page', () => {
  const tous = Object.values(LIEUX).flatMap((l) => l.objets.flatMap((b) => choixDe(b)));
  assert.equal(tous.filter((c) => c.ecran === '#boutique').length, 0, 'un choix ouvre encore l’ancienne Boutique');
  for (const [nom, cle] of [['Objets', 'objets'], ['Pièces', 'pieces'], ['Voir le Mercato', 'mercato'], ['Marché de Noël', 'stand-noel'], ['Stand Nemea', 'stand-nemea'], ['Édition limitée Nemea', 'stand-nemea-edition'], ['Stand Yalouz', 'stand-yalouz']]) {
    const choix = tous.filter((c) => c.nom === nom && c.action === 'presentoir');
    assert.ok(choix.length >= 1, nom);
    for (const c of choix) assert.equal(c.arg, cle, nom);
  }
  // Les stands restent réservés à leur événement.
  for (const c of tous.filter((x) => x.arg?.startsWith('stand-'))) assert.equal(`stand-${c.evenement}`, c.arg);
  assert.ok(REGLES.monde.presentoir.pointsMax >= 3);
});

test('présentoir : les pièces en euros restent fermées tant que les paiements ne sont pas ouverts', () => {
  assert.equal(REGLES.paiementsOuverts, false);
  const contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  assert.match(contenu, /pris: ferme/, 'le bouton des pièces est fermé quand les paiements le sont');
});

test('tapis de l’équipe : « Mon équipe » s’ouvre sur le monde (Club et Vestiaire), plus dans l’ancienne page', () => {
  const tous = Object.values(LIEUX).flatMap((l) => l.objets.flatMap((b) => choixDe(b)));
  const equipe = tous.filter((c) => /^(voir )?mon équipe$/i.test(c.nom));
  assert.ok(equipe.length >= 2, 'le Tapis de l’équipe et le Vestiaire');
  for (const c of equipe) { assert.equal(c.action, 'equipe', c.nom); assert.equal(c.ecran, undefined, c.nom); }
  assert.equal(tous.filter((c) => c.partie === '.mon-equipe').length, 0);
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8'), tapis = readFileSync('src/page/ecrans/tapis-equipe.ts', 'utf8');
  assert.ok(monde.includes("case 'equipe':"), 'le monde sait ouvrir le tapis');
  // Autour du tapis : autant de places que dans l'équipe, chacune a sa position dessinée.
  const css = readFileSync('src/page/style.css', 'utf8');
  for (let i = 1; i <= REGLES.equipe.places; i++) assert.ok(css.includes(`.me-p${i} {`), `place ${i} sans position`);
  assert.ok(tapis.includes('data-me-fiche') && tapis.includes('data-me-changer'), 'un lutteur touché propose sa fiche et son remplacement');
});

test('présentoir à ruban : le choix d’un lutteur pour l’équipe a son ruban, ses filtres, et sa croix ramène au tapis', () => {
  const contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  const choix = contenu.slice(contenu.indexOf('function equipeChoix'), contenu.indexOf('/** Tous les présentoirs'));
  assert.ok(/retour: 'equipe'/.test(choix) && /ruban: true/.test(choix));
  assert.ok(/groupe: 'serie'/.test(choix) && /groupe: 'rarete'/.test(choix), 'filtres Collection et Rareté');
  assert.ok(contenu.includes("'equipe-choix': equipeChoix"));
});

test('fiche « carte équipée » : la carte au centre, un emplacement par type d’objet, ouverte depuis le tapis sans ancienne page', () => {
  const fiche = readFileSync('src/page/ecrans/fiche-monde.ts', 'utf8'), monde = readFileSync('src/page/ecrans/monde.ts', 'utf8');
  const css = readFileSync('src/page/style.css', 'utf8');
  for (let i = 1; i <= EMPLACEMENTS.length; i++) assert.ok(css.includes(`.fi-e${i} {`), `emplacement ${i} sans position`);
  assert.ok(fiche.includes('EMPLACEMENTS.map'), 'un rond par emplacement d’objet');
  // La carte contient déjà un bouton : son cadre ne doit pas être un bouton (sinon la carte sort du cadre).
  assert.ok(fiche.includes('<div class="fi-carte" role="button"'), 'le cadre de la carte n’est pas un <button>');
  assert.ok(monde.includes('fenetreFiche('), 'le monde sait ouvrir la fiche');
  assert.ok(!/data-me-fiche[^]*?fenetreCarteCollection\(/.test(monde.slice(monde.indexOf('function fenetreEquipe'), monde.indexOf('function fenetreEquipe') + 4000)), 'le tapis n’ouvre plus l’ancienne fiche');
});

test('classeur : 9 cartes par page, on tourne les pages sans sortir du classeur', () => {
  const C = REGLES.monde.classeur, S = REGLES.monde.presentoir.seuilGlisse;
  assert.equal(cartesParPage(), C.colonnes * C.lignes);
  assert.equal(cartesParPage(), 9);
  assert.deepEqual(pageClasseur(0, 20), { page: 0, pages: 3, debut: 0, fin: 9, avant: null, apres: 1 });
  assert.deepEqual(pageClasseur(2, 20), { page: 2, pages: 3, debut: 18, fin: 20, avant: 1, apres: null });
  assert.deepEqual(pageClasseur(7, 20), { page: 2, pages: 3, debut: 18, fin: 20, avant: 1, apres: null });
  assert.deepEqual(pageClasseur(-1, 9), { page: 0, pages: 1, debut: 0, fin: 9, avant: null, apres: null });
  assert.deepEqual(pageClasseur(0, 0), { page: 0, pages: 1, debut: 0, fin: 0, avant: null, apres: null });
  // Du ruban au classeur : on arrive sur la page de la carte qu'on regardait.
  assert.equal(pageDuRang(0, 20), 0); assert.equal(pageDuRang(8, 20), 0); assert.equal(pageDuRang(9, 20), 1); assert.equal(pageDuRang(19, 20), 2); assert.equal(pageDuRang(99, 20), 2);
  // Glisser vers la gauche : page suivante ; vers la droite : la précédente ; un petit geste : rien.
  assert.equal(tournerClasseur(0, -S, 20), 1); assert.equal(tournerClasseur(1, S, 20), 0); assert.equal(tournerClasseur(1, S - 1, 20), 1);
  assert.equal(tournerClasseur(2, -S, 20), 2); assert.equal(tournerClasseur(0, S, 20), 0);
});

test('Ma collection : les Casiers et le Vestiaire l’ouvrent en présentoir à ruban, avec son bouton classeur, sans ancienne page', () => {
  const tous = Object.values(LIEUX).flatMap((l) => l.objets.flatMap((b) => choixDe(b)));
  const col = tous.filter((c) => /ma collection/i.test(c.nom));
  assert.ok(col.length >= 2, 'les Casiers et le coin « Ma collection »');
  for (const c of col) { assert.equal(c.action, 'presentoir', c.nom); assert.equal(c.arg, 'collection', c.nom); assert.equal(c.ecran, undefined, c.nom); }
  assert.equal(Object.values(LIEUX).flatMap((l) => l.objets).filter((b) => b.ecran === '#collection').length, 0, 'plus aucun élément n’ouvre l’ancienne page Collection');
  const contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8'), monde = readFileSync('src/page/ecrans/monde.ts', 'utf8');
  assert.ok(/titre: 'Ma collection', ruban: true, classeur: true/.test(contenu), 'ruban en affichage principal, classeur en bouton');
  assert.ok(contenu.includes("acheter: () => ({ fiche: l.id })"), 'le bouton d’une carte ouvre sa fiche');
  assert.ok(monde.includes('data-mp-classeur') && monde.includes('function fenetreClasseur('), 'le monde sait montrer le classeur');
  assert.ok(monde.includes("if ('fiche' in achat) { dernierRang[cle] = r; return fenetreFiche(achat.fiche, cle); }"), 'la fiche ramène à la collection, au même endroit');
});

test('Forge : l’Enclume ouvre la fusion et les fragments en présentoir, sans ancienne page', () => {
  const enclume = LIEUX.forge.objets.find((b) => b.id === 'forge-enclume')!;
  assert.deepEqual(choixDe(enclume).map((c) => [c.action, c.arg, c.ecran]), [['presentoir', 'fusion', undefined], ['presentoir', 'fragments', undefined]]);
  assert.equal(Object.values(LIEUX).flatMap((l) => l.objets).filter((b) => b.ecran === '#fusion').length, 0, 'plus aucun élément n’ouvre l’ancienne page Fusion');
  const contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  for (const cle of ['fusion', "'fusion-etoile': fusionEtoile", 'fragments']) assert.ok(contenu.slice(contenu.indexOf('export const PRESENTOIRS')).includes(cle), `présentoir ${cle} absent`);
  // Les règles restent celles du jeu : le présentoir appelle la même fusion, et une étoile se confirme avant d'être posée.
  assert.ok(contenu.includes('fusionner(c, l.id)') && contenu.includes('fusionner(c, id, a)') && contenu.includes('enFragment(c, double.id)') && contenu.includes('debloquerLegendaire(c, n.id)'));
  const etoile = contenu.slice(contenu.indexOf('function fusionEtoile'), contenu.indexOf('// Fragments de légende'));
  assert.ok(etoile.includes("confirmer: `Une étoile sur"), 'l’étoile se confirme (jamais posée sur une action touchée trop vite)');
  assert.ok(contenu.includes("if (f?.type === 'etoile') { etoilePour = l.id; return { suite: 'fusion-etoile' }; }"), 'une étoile passe par le choix de l’action');
});

test('Mon Club : le Bureau ouvre le mur des places, le Tableau le chemin des paliers, sans ancienne page', () => {
  const club = LIEUX.club.objets;
  assert.deepEqual(choixDe(club.find((b) => b.id === 'club-bureau')!).map((c) => [c.action, c.arg, c.ecran]), [['club', undefined, undefined]]);
  assert.deepEqual(choixDe(club.find((b) => b.id === 'club-tableau')!).map((c) => [c.action, c.arg, c.ecran]), [['club', 'paliers', undefined]]);
  assert.equal(Object.values(LIEUX).flatMap((l) => l.objets).filter((b) => b.ecran === '#club' || choixDe(b).some((c) => c.ecran === '#club')).length, 0, 'plus aucun élément n’ouvre l’ancienne page Club');
  // Les paliers viennent des chiffres du jeu, dans l'ordre des niveaux.
  const K = REGLES.club, niveaux = [K.niveauTournoiEquipe, K.niveauBooster, K.niveauSaison, K.placesEnPlus.depuis, K.niveauPlafond];
  assert.ok(niveaux.every((n, i) => i === 0 || n >= niveaux[i - 1]), 'les paliers montent');
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8'), dessin = readFileSync('src/page/ecrans/club-monde.ts', 'utf8'), contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  assert.ok(monde.includes("case 'club':") && monde.includes('function fenetreClub('), 'le monde sait ouvrir Mon Club');
  for (const cle of ['de: K.niveauTournoiEquipe', 'de: K.niveauBooster', 'de: K.niveauSaison', 'de: K.placesEnPlus.depuis', 'de: K.niveauPlafond']) assert.ok(dessin.includes(cle), `palier ${cle} absent du chemin`);
  for (const geste of ['data-cm-recruter', 'data-cm-fiche', 'data-cm-changer', 'data-cm-liberer', 'data-cm-paliers']) assert.ok(dessin.includes(geste) && monde.includes(geste), geste);
  assert.ok(dessin.includes('Math.max(K.placesMax, c.club.length)'), 'toutes les places du club sont sur le mur, même fermées');
  // Recruter et remplacer passent par les règles du jeu ; un remplacement refusé rend sa place à l'ancien lutteur.
  assert.ok(contenu.includes("if (erreur) { if (sortant) recruter(c, sortant); return erreur; }"));
});

test('Quêtes du jour : le Tableau des quêtes ouvre le tableau d’affiches sur le monde, sans ancienne page', () => {
  const tableau = LIEUX.ile.objets.find((b) => b.id === 'quetes')!;
  assert.deepEqual(choixDe(tableau).map((c) => [c.action, c.ecran]), [['quetes', undefined]]);
  assert.equal(Object.values(LIEUX).flatMap((l) => l.objets).filter((b) => b.ecran === '#quetes').length, 0, 'plus aucun élément n’ouvre l’ancienne page Quêtes');
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8'), dessin = readFileSync('src/page/ecrans/quetes-monde.ts', 'utf8');
  assert.ok(monde.includes("case 'quetes': return fenetreQuetes();"), 'le monde sait ouvrir les Quêtes');
  for (const geste of ['data-qm-affiche', 'data-qm-aller', 'data-qm-changer']) assert.ok(dessin.includes(geste) && monde.includes(geste), geste);
  // Mêmes règles qu'avant : une quête réussie ou unique ne se change pas, une seule quête changée par jour, au prix du jeu.
  assert.ok(dessin.includes("!q.faite && d.difficulte !== 'unique' && !c.quetes.change"));
  assert.ok(dessin.includes('REGLES.quetes.prixChangement') && monde.includes('changerQuete(S.collection, jourDe()'));
});

test('Pass Lutteur : le Kiosque ouvre le chemin des paliers sur le monde, un palier s’ouvre en grand', () => {
  const kiosque = LIEUX.ile.objets.find((b) => b.id === 'kiosque')!;
  assert.deepEqual(choixDe(kiosque).map((c) => [c.action, c.ecran]), [['pass', undefined]]);
  assert.equal(Object.values(LIEUX).flatMap((l) => l.objets).filter((b) => b.ecran === '#pass').length, 0, 'plus aucun élément n’ouvre l’ancienne page Pass');
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8'), dessin = readFileSync('src/page/ecrans/pass-monde.ts', 'utf8'), contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  assert.ok(monde.includes("case 'pass':") && monde.includes('function fenetrePass('), 'le monde sait ouvrir le Pass');
  for (const geste of ['data-pa-palier', 'data-pa-page', 'data-pa-onglet', 'data-pa-tout', 'data-pa-debloquer']) assert.ok(dessin.includes(geste) && monde.includes(geste), geste);
  // Le chemin va par pages de REGLES.glissant.paliersPass ; le palier en grand passe par les règles du jeu (reclamer).
  assert.ok(dessin.includes('REGLES.glissant.paliersPass') && contenu.includes("'pass-palier': passPalier") && contenu.includes('reclamer(c, rangee, n, jour'));
  // Débloquer avec des pièces ; jamais de paiement en euros dans l'aperçu d'essai.
  assert.ok(monde.includes('acheterPassPieces(S.collection') && monde.includes('!versionApercu && !paiementsFermes()'));
});

test('Outils de l’ancienne Collection : chacun à sa place, et le Casier des îles en attendant', () => {
  const choixIds = (lieu: string, id: string) => choixDe(LIEUX[lieu].objets.find((b) => b.id === id)!).map((c) => [c.action, c.arg]);
  assert.deepEqual(choixIds('forge', 'forge-ratelier'), [['presentoir', 'ratelier']]);
  assert.deepEqual(choixIds('sociale', 'sociale-mur-amis'), [['presentoir', 'cartes-amis']]);
  assert.deepEqual(choixIds('vestiaire', 'vestiaire-casier-iles'), [['codeCreateur', undefined], ['presentoir', 'cartes-amis']]);
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8'), contenu = readFileSync('src/page/ecrans/presentoirs.ts', 'utf8');
  // Le Casier des îles disparaît quand l'Île Sociale est ouverte.
  assert.ok(monde.includes("pontLibre(S.collection.ponts, 'pont-sociale') ? ['vestiaire-casier-iles'] : []"));
  assert.ok(monde.includes("case 'codeCreateur': return fenetreCodeMonde();") && monde.includes('brancherCodeCreateur(boite'));
  // Le râtelier pose l'objet par les règles du jeu ; le maillot demande sa case.
  assert.ok(contenu.includes("ratelier, 'ratelier-carte': ratelierCarte, 'ratelier-case': ratelierCase, 'cartes-amis': cartesAmis"));
  assert.ok(contenu.includes('if (demandeCase(lireObjet(x)!))') && contenu.includes('poserObjet(S.collection, id, x, k)'));
});
