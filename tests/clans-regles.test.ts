// Clans, étape C1 (29/11/2026) : règles du serveur (functions/src/clans-regles.ts).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  JOUR, MAX_MEMBRES, ajouterMembre, cleNom, codeValide, contientGrosMot, nouveauClan, nouveauCode, peutExclure, peutGerer,
  promouvoir, retirerMembre, roleAffiche, verifierNom, verifierProfil, type Clan,
} from '../functions/src/clans-regles';

const T0 = Date.UTC(2026, 10, 30, 12);
const profil = (n: string) => ({ pseudo: n, idCoach: `id-${n}`, perso: { s: 'usa-explosif' } });

function clanDe(n: number): Clan {
  const c = nouveauClan('u0', 'Les Lutteurs', profil('Coach0'), 'ABCDEF', T0);
  for (let i = 1; i < n; i++) assert.equal(ajouterMembre(c, `u${i}`, profil(`Joueur${i}`), T0 + i * 1000), null);
  return c;
}

test('nom de clan : 3 à 20 caractères, lettres et chiffres, pas de gros mots ; clé sans accents ni espaces', () => {
  assert.equal(verifierNom('Les Lutteurs'), null);
  assert.equal(verifierNom("L'Équipe-Été 2"), null);
  assert.match(verifierNom('ab')!, /3 à 20/);
  assert.match(verifierNom('x'.repeat(21))!, /3 à 20/);
  assert.match(verifierNom('<script>')!, /Lettres/);
  assert.match(verifierNom('--- ')!, /Lettres|3 à 20/);
  assert.equal(verifierNom('Les Putains'), 'Ce nom n\'est pas permis.');
  assert.equal(verifierNom('MeRdE'), 'Ce nom n\'est pas permis.');
  assert.equal(verifierNom(42), 'Choisis un nom de clan.');
  assert.equal(cleNom('  Les  Écureuils '), 'lesecureuils');
  assert.equal(cleNom('LES-ECUREUILS'), 'lesecureuils'); // même clé : même nom pour le serveur
  assert.ok(contientGrosMot('quel connard'));
  assert.ok(!contientGrosMot('Bonne chance à tous'));
});

test('code du lien d\'invitation : 6 caractères sans O, 0, I ni 1', () => {
  let g = 1;
  const h = () => ((g = (g * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 50; i++) assert.ok(codeValide(nouveauCode(h)));
  assert.ok(!codeValide('ABCDE0'));
  assert.ok(!codeValide('abcdef'));
});

test('profil : pseudo, identifiant, fiche du lutteur obligatoire et bornée', () => {
  assert.deepEqual(verifierProfil(profil('Corentin')), profil('Corentin'));
  assert.match(verifierProfil({ ...profil('Corentin'), perso: null }) as string, /créé ton lutteur/);
  assert.equal(verifierProfil({ ...profil('Co'), pseudo: 'Co' }), 'Pseudo invalide.');
  assert.match(verifierProfil({ ...profil('Corentin'), perso: { x: 'y'.repeat(2000) } }) as string, /trop grande/);
});

test('rôles : Coach, Coach adjoint, Élève après un jour, Stagiaire avant', () => {
  const c = clanDe(3);
  assert.equal(roleAffiche(c.membres.u0, T0), 'Coach');
  assert.equal(roleAffiche(c.membres.u1, T0 + 2000), 'Stagiaire');
  assert.equal(roleAffiche(c.membres.u1, T0 + 1000 + JOUR), 'Élève');
  assert.equal(promouvoir(c, 'u1', 'u2', true), 'Seul le Coach peut nommer des Coachs adjoints.');
  assert.equal(promouvoir(c, 'u0', 'u1', true), null);
  assert.equal(roleAffiche(c.membres.u1, T0), 'Coach adjoint');
  assert.ok(peutGerer(c, 'u0') && peutGerer(c, 'u1') && !peutGerer(c, 'u2'));
  assert.equal(promouvoir(c, 'u0', 'u0', true), 'Choisis un membre du clan.');
  assert.equal(promouvoir(c, 'u0', 'u1', false), null);
  assert.equal(c.membres.u1.role, 'membre');
});

test('30 membres au plus, une seule fois chacun', () => {
  const c = clanDe(MAX_MEMBRES);
  assert.match(ajouterMembre(c, 'nouveau', profil('Nouveau'), T0)!, /complet/);
  assert.equal(ajouterMembre(clanDe(2), 'u1', profil('Joueur1'), T0), 'Tu fais déjà partie de ce clan.');
});

test('exclure : le Coach exclut tout le monde, un adjoint seulement les simples membres', () => {
  const c = clanDe(4);
  promouvoir(c, 'u0', 'u1', true);
  assert.equal(peutExclure(c, 'u1', 'u2'), null);
  assert.match(peutExclure(c, 'u1', 'u0')!, /pas le droit/);
  assert.match(peutExclure(c, 'u2', 'u3')!, /pas le droit/);
  assert.equal(peutExclure(c, 'u0', 'u1'), null);
  assert.match(peutExclure(c, 'u0', 'u0')!, /Quitter le clan/);
  assert.match(peutExclure(c, 'u0', 'inconnu')!, /ne fait pas partie/);
});

test('le Coach part : le rôle passe au plus ancien adjoint, sinon au plus ancien membre ; clan vide dissous', () => {
  const a = clanDe(4);
  promouvoir(a, 'u0', 'u3', true);
  promouvoir(a, 'u0', 'u2', true);
  assert.equal(retirerMembre(a, 'u0'), true);
  assert.equal(a.membres.u2.role, 'coach'); // u2 est un adjoint plus ancien que u3
  const b = clanDe(3);
  assert.equal(retirerMembre(b, 'u0'), true);
  assert.equal(b.membres.u1.role, 'coach'); // aucun adjoint : le plus ancien membre
  const seul = clanDe(1);
  assert.equal(retirerMembre(seul, 'u0'), false);
});

test('chat : messages de 300 caractères, sans gros mots, liens, réseaux sociaux ni numéros', async () => {
  const { verifierMessage, verifierTransfert, contientNumero, peutSupprimer, TAILLE_MESSAGE } = await import('../functions/src/clans-regles');
  assert.deepEqual(verifierMessage('  Salut   le clan !  '), { texte: 'Salut le clan !' });
  assert.equal(verifierMessage('   '), 'Écris un message.');
  assert.match(verifierMessage('x'.repeat(TAILLE_MESSAGE + 1)) as string, /300/);
  assert.match(verifierMessage('quel connard') as string, /interdit/);
  for (const lien of ['va sur https://site.fr', 'www.exemple.com', 'mon-site.com', 'monsite point fr', 'ajoute moi sur snap', 'discord : abc', 'mon insta @lutteur_12']) {
    assert.match(verifierMessage(lien) as string, /liens/, lien);
  }
  for (const num of ['appelle 06 12 34 56 78', '+33612345678', '06.12.34.56.78']) assert.match(verifierMessage(num) as string, /numéros/, num);
  assert.ok(!contientNumero('On a gagné 3 combats sur 5, score 12 à 4'));
  assert.deepEqual(verifierMessage('On a gagné 3 combats sur 5 !'), { texte: 'On a gagné 3 combats sur 5 !' });
  assert.deepEqual(verifierTransfert('georgie-3', 'abcd'), { carte: 'georgie-3', code: 'abcd' });
  assert.equal(verifierTransfert('<b>', 'abcd'), 'Carte invalide.');
  assert.equal(verifierTransfert('usa', 'AB1'), 'Code de salle invalide.');
  const c = clanDe(3);
  promouvoir(c, 'u0', 'u1', true);
  assert.ok(peutSupprimer(c, 'u2', { uid: 'u2' })); // son propre message
  assert.ok(peutSupprimer(c, 'u1', { uid: 'u2' })); // un adjoint
  assert.ok(!peutSupprimer(c, 'u2', { uid: 'u1' }));
});
