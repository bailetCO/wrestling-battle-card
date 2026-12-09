// Le présentoir : l'affichage d'une section dans le monde ouvert (src/moteur/presentoir.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { EMPLACEMENTS } from '../src/moteur';
import { glisserPresentoir, rangDepartPresentoir, vuePresentoir } from '../src/moteur/presentoir';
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
