// Tableau de bord : cadeaux d'événement récupérés (03/12/2026, demande de Corentin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bilanEvenements, joueursParEvenement, type Evenement } from '../functions/src/evenements-regles';

const evt = (x: Partial<Evenement>): Evenement => ({ id: 'a', cadeau: 'booster-epique', titre: 'Épique offert', quantite: 1, carte: '', debut: '2026-12-01T10:00:00.000Z', fin: '2026-12-01T11:00:00.000Z', arrete: false, ...x });

test('compte les joueurs qui ont le crédit de chaque événement (une fois par joueur)', () => {
  const m = joueursParEvenement([
    { uid: 'u1', credits: ['evt-a', 'evt-b', 'evt-a', 'achat-123'] },
    { uid: 'u2', credits: ['evt-a'] },
    { uid: 'u3', credits: [] },
  ]);
  assert.deepEqual(m.get('a'), ['u1', 'u2']);
  assert.deepEqual(m.get('b'), ['u1']);
  assert.equal(m.size, 2);
});

test('bilan : événements commencés seulement, le plus récent en haut, nombre et pseudos triés', () => {
  const maintenant = new Date('2026-12-03T12:00:00Z');
  const l = bilanEvenements(
    [evt({ id: 'a' }), evt({ id: 'b', titre: 'Pièces', cadeau: 'pieces', quantite: 50, debut: '2026-12-03T11:00:00.000Z', fin: '2026-12-03T13:00:00.000Z' }), evt({ id: 'futur', debut: '2026-12-10T10:00:00.000Z', fin: '2026-12-11T10:00:00.000Z' })],
    new Map([['a', ['u2', 'u1', 'u3']], ['b', ['u1']]]),
    new Map([['u1', 'Zoé'], ['u2', 'Ali']]),
    maintenant,
  );
  assert.deepEqual(l.map((x) => x.id), ['b', 'a']); // l'événement futur n'apparaît pas
  assert.equal(l[0].enCours, true);
  assert.equal(l[0].cadeau, '50 pièces offertes');
  assert.equal(l[1].nb, 3);
  assert.deepEqual(l[1].pseudos, ['(sans pseudo)', 'Ali', 'Zoé']);
  assert.equal(l[1].enCours, false);
});

test('sécurité : le bilan passe par la fonction réservée à l\'administrateur ; bloc et bouton dans le tableau de bord', () => {
  const src = readFileSync('functions/src/evenements.ts', 'utf8');
  const i = src.indexOf("data.action === 'bilan'");
  assert.ok(i > src.indexOf('await verifierAdmin(requete);') && src.indexOf('await verifierAdmin(requete);') > 0);
  const tb = readFileSync('src/page/ecrans/tableau.ts', 'utf8');
  assert.match(tb, /Cadeaux d\\'événement récupérés/);
  assert.match(tb, /Voir les pseudos/);
});

test('tableau de bord : raccourci vers le bloc tournoi du Profil', () => {
  const tb = readFileSync('src/page/ecrans/tableau.ts', 'utf8');
  assert.match(tb, /data-tb-tournoi/);
  assert.match(tb, /allerAuBlocTournoi\(\)/);
  const pf = readFileSync('src/page/ecrans/profil.ts', 'utf8');
  assert.match(pf, /location\.hash = '#profil'/);
  assert.match(pf, /querySelector<HTMLElement>\('\.admin-tournoi'\)/);
});
