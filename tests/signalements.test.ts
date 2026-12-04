// Signalements des joueurs (02/12/2026) : thème, commentaire, captures, suivi par JARVIS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIMITES_SIGNALEMENT, THEMES_SIGNALEMENT, formatEcran, imageReconnue, memeCle, octetsBase64, texteNotification, validerSignalement, validerSuivi } from '../functions/src/signalements-regles';

const JPEG = '/9j/4AAQSkZJRgABAQ';
const base = { sujets: ['combats'], theme: 'affichage', texte: 'Il y a un 1 sur Modes mais rien dedans', pseudo: 'Coach', age15: true, email: '', version: '0.67.8', ecranJeu: 'menu', appareil: 'iPhone', ecran: '390×844', combat: '', capture: JPEG, capture2: '' };

test('signalement complet accepté (thème, commentaire, capture du jeu)', () => {
  const v = validerSignalement(base);
  assert.ok(typeof v !== 'string');
  assert.equal(v.theme, 'affichage');
  assert.equal(THEMES_SIGNALEMENT.length, 8); // + « idée » (page Support)
});

test('signalement : thème et commentaire obligatoires ; capture facultative (03/12/2026) ; capture du téléphone seule acceptée', () => {
  assert.match(validerSignalement({ ...base, theme: '' }) as string, /thème/);
  assert.match(validerSignalement({ ...base, texte: 'bug' }) as string, /quelques mots/);
  assert.ok(typeof validerSignalement({ ...base, capture: '' }) !== 'string'); // sans aucune capture : accepté
  assert.ok(typeof validerSignalement({ ...base, capture: '', capture2: 'iVBORw0KGgoAAA' }) !== 'string'); // capture du jeu ratée : celle du téléphone suffit
});

test('signalement : seulement des images (jpeg, png, webp), pas trop lourdes', () => {
  assert.equal(imageReconnue(JPEG), true);
  assert.equal(imageReconnue('iVBORw0KGgoAAAA'), true); // png
  assert.equal(imageReconnue('UklGRiQAAABXRUJQ'), true); // webp
  assert.equal(imageReconnue('JVBERi0xLjQK'), false); // pdf
  assert.match(validerSignalement({ ...base, capture: 'JVBERi0xLjQK' }) as string, /trop lourde/);
  const gros = JPEG + 'A'.repeat(Math.ceil((LIMITES_SIGNALEMENT.capture * 4) / 3));
  assert.ok(octetsBase64(gros) > LIMITES_SIGNALEMENT.capture);
  assert.match(validerSignalement({ ...base, capture: gros }) as string, /trop lourde/);
  assert.equal(octetsBase64('SGk='), 2);
});

test('capture du téléphone : format d\'un écran de téléphone, en hauteur ou en largeur', () => {
  assert.equal(formatEcran(1170, 2532), true); // iPhone
  assert.equal(formatEcran(2532, 1170), true);
  assert.equal(formatEcran(1080, 1920), true); // Android
  assert.equal(formatEcran(3024, 4032), false); // photo d'appareil (4:3)
  assert.equal(formatEcran(1000, 1000), false);
  assert.equal(formatEcran(0, 100), false);
});

test('signalement : e-mail seulement à 15 ans ou plus, textes coupés', () => {
  const v = validerSignalement({ ...base, age15: false, email: 'a@b.fr', pseudo: 'x'.repeat(40) });
  assert.ok(typeof v !== 'string');
  assert.equal(v.email, '');
  assert.equal(v.pseudo.length, 16);
  assert.match(validerSignalement({ ...base, email: 'pas-un-mail' }) as string, /e-mail/);
});

test('notification et suivi par JARVIS', () => {
  const n = texteNotification({ theme: 'combat', texte: 'Le combat bloque', pseudo: 'Zoé', version: '0.67.8' });
  assert.match(n.titre, /Combat et règles/);
  assert.match(n.message, /Zoé \(v0\.67\.8\) : Le combat bloque/);
  assert.deepEqual(validerSuivi({ id: 'abc123', statut: 'traite', note: 'Corrigé en 0.67.9' }), { id: 'abc123', statut: 'traite', note: 'Corrigé en 0.67.9' });
  assert.match(validerSuivi({ id: '../admins', statut: 'traite' }) as string, /inconnu/);
  assert.match(validerSuivi({ id: 'abc', statut: 'supprime' }) as string, /Statut/);
  assert.equal(memeCle('cle-secrete', 'cle-secrete'), true);
  assert.equal(memeCle('cle-secrete', 'cle-secretE'), false);
  assert.equal(memeCle('', ''), false);
});

test('règles Firestore et mise en ligne : signalements lus par l\'administrateur, écrits par le serveur', () => {
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /signalements/{id}'), r.indexOf('// Événements cadeau'));
  assert.match(bloc, /allow read: if admin\(\)/);
  assert.doesNotMatch(bloc, /allow create/); // seulement le serveur (fonction « signaler »)
  assert.match(bloc, /hasOnly\(\['statut', 'note', 'jarvis'\]\)/); // + accord pour JARVIS (03/12/2026)
  const w = readFileSync(new URL('../.github/workflows/firebase.yml', import.meta.url), 'utf8');
  assert.match(w, /functions:signaler,functions:signalements/);
  const idx = readFileSync(new URL('../functions/src/index.ts', import.meta.url), 'utf8');
  assert.match(idx, /export \{ signaler, signalements \}/);
});

test('signalement : 0 à 3 sujets à améliorer (facultatifs depuis le 03/12/2026), pris dans la liste', async () => {
  const { SUJETS_AMELIORATION } = await import('../functions/src/signalements-regles');
  assert.ok(SUJETS_AMELIORATION.length >= 6);
  assert.ok(typeof validerSignalement({ ...base, sujets: [] }) !== 'string');
  assert.match(validerSignalement({ ...base, sujets: ['combats', 'cartes', 'histoire', 'boutique-inconnu', 'en-ligne'] }) as string, /au plus 3 sujets/);
  const v = validerSignalement({ ...base, sujets: ['combats', 'combats', 'inconnu', 'cartes'] });
  assert.ok(typeof v !== 'string');
  assert.deepEqual(v.sujets, ['combats', 'cartes']); // doublons et sujets inconnus retirés
});

test('« Copier pour Claude » : tout le signalement en texte, sans e-mail ni capture, combat coupé (02/12/2026)', async () => {
  const { texteCopiePourClaude, COPIE_COMBAT_MAX } = await import('../src/page/signalements-admin');
  const x = {
    id: 'abc123', statut: 'en-cours' as const, theme: 'combat', texte: 'Le contre ne marche pas', pseudo: 'Coco', version: '0.69.0', ecranJeu: 'combat',
    appareil: 'iPhone', ecran: '390×844', envoye: Date.parse('2026-12-02T16:30:00Z'), note: '', email: 'secret@exemple.fr',
    capture: 'AAAA', capture2: null, compte: true, sujets: ['combats'], combat: 'x'.repeat(COPIE_COMBAT_MAX + 50),
    uid: 'u1', admin: null, jarvis: null,
  };
  const t = texteCopiePourClaude(x);
  assert.match(t, /id abc123/);
  assert.match(t, /Statut : en cours/);
  assert.match(t, /Thème : Combat et règles/);
  assert.match(t, /Le contre ne marche pas/);
  assert.match(t, /0\.69\.0/);
  assert.match(t, /17:30/); // heure de Paris
  assert.match(t, /Captures : capture du jeu \(dans le tableau de bord\)/);
  assert.ok(!t.includes('secret@exemple.fr'), "jamais l'e-mail du joueur");
  assert.ok(!t.includes('AAAA'), 'jamais la capture elle-même');
  assert.match(t, /… \(coupé\)/);
  assert.ok(t.length < COPIE_COMBAT_MAX + 1000);
});

test('E-mail du signalement : celui du compte, sinon celui du formulaire (02/12/2026)', async () => {
  const { emailRetenu } = await import('../functions/src/signalements-regles');
  assert.equal(emailRetenu(true, 'coco@exemple.fr', 'autre@exemple.fr'), 'coco@exemple.fr');
  assert.equal(emailRetenu(false, 'coco@exemple.fr', 'autre@exemple.fr'), 'autre@exemple.fr');
  assert.equal(emailRetenu(true, undefined, ''), null);
  assert.equal(emailRetenu(true, 'pas-un-mail', 'autre@exemple.fr'), 'autre@exemple.fr');
});

test('accord de Corentin (03/12/2026) : JARVIS ne voit que les signalements de l\'admin et ceux approuvés', async () => {
  const { visiblePourJarvis, DECISIONS_JARVIS } = await import('../functions/src/signalements-regles');
  assert.equal(visiblePourJarvis(true, undefined), true); // administrateur : traité automatiquement
  assert.equal(visiblePourJarvis(false, undefined), false); // joueur pas encore lu : invisible
  assert.equal(visiblePourJarvis(false, 'refuse'), false);
  assert.equal(visiblePourJarvis(false, 'approuve'), true);
  assert.equal(visiblePourJarvis(false, 'corriger'), true); // correction demandée par Corentin (04/12/2026)
  assert.deepEqual(DECISIONS_JARVIS, ['approuve', 'refuse', 'corriger']);
  const { deLAdmin } = await import('../src/page/signalements-admin');
  assert.equal(deLAdmin({ admin: true, uid: 'x', compte: true }, 'moi'), true);
  assert.equal(deLAdmin({ admin: false, uid: 'moi', compte: true }, 'moi'), false); // le serveur a le dernier mot
  assert.equal(deLAdmin({ admin: null, uid: 'moi', compte: true }, 'moi'), true); // ancien signalement, mon compte
  assert.equal(deLAdmin({ admin: null, uid: 'autre', compte: true }, 'moi'), false);
});

test('serveur : le pseudo ne fait pas l\'administrateur, et JARVIS ne touche pas un signalement non approuvé', () => {
  const src = readFileSync('functions/src/signalements.ts', 'utf8');
  assert.match(src, /estAdminComplet\(requete\.auth\.token\.email, requete\.auth\.token\.email_verified, fiche\)/);
  assert.ok((src.match(/visiblePourJarvis\(admin, x\.jarvis\)/g) ?? []).length >= 2); // lecture (GET) et suivi (POST)
  const regles = readFileSync('firebase/firestore.rules', 'utf8');
  assert.match(regles, /hasOnly\(\['statut', 'note', 'jarvis'\]\)/);
});
