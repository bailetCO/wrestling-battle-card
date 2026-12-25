// Page « Confidentialité » (24/12/2026) : elle dit ce que le jeu fait vraiment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONTACT, ESSENTIEL, PARTIES } from '../src/page/confidentialite';

const page = [...ESSENTIEL, ...PARTIES.flatMap((p) => [p.titre, ...p.points])].join('\n');
const partie = (titre: string) => PARTIES.find((p) => p.titre === titre)!.points.join('\n');

// Les fichiers du jeu et du serveur (pas les tests, ni les nouveautés, qui citent des adresses à lire).
const fichiers = (dossier: string): string[] => readdirSync(new URL(dossier, import.meta.url), { withFileTypes: true })
  .flatMap((f) => (f.isDirectory() ? fichiers(`${dossier}${f.name}/`) : /\.ts$/.test(f.name) && f.name !== 'nouveautes.ts' ? [`${dossier}${f.name}`] : []));

// Chaque service extérieur que le code appelle, et son nom sur la page. Un service nouveau fait échouer ce test : écrire d'abord
// sur la page ce qu'il reçoit.
const SERVICES: [RegExp, string][] = [
  [/(^|\.)googleapis\.com$|(^|\.)firebasedatabase\.app$|(^|\.)cloudfunctions\.net$|^accounts\.google\.com$/, 'Google'],
  [/^bailetco\.github\.io$|^api\.github\.com$|^github\.com$/, 'GitHub'],
  [/^api\.anthropic\.com$/, 'Anthropic'],
  [/^api\.stripe\.com$/, 'Stripe'],
  [/^ntfy\.sh$/, 'ntfy.sh'],
  [/^broker\.emqx\.io$/, 'EMQX'],
  [/^broker\.hivemq\.com$/, 'HiveMQ'],
];

test('Confidentialité : chaque service extérieur appelé par le jeu est nommé', () => {
  const inconnus = new Set<string>();
  const entreprises = partie('Les entreprises qui reçoivent des données');
  for (const f of [...fichiers('../src/page/'), ...fichiers('../functions/src/')]) {
    const code = readFileSync(new URL(f, import.meta.url), 'utf8');
    // Les appels réseau seulement : fetch(…), appel(…), les relais (wss://) et les scripts chargés.
    for (const m of code.matchAll(/(?:fetch\(\s*['"`]https:\/\/|appel\(\s*['"`]https:\/\/|\.src = ['"`]https:\/\/|wss:\/\/|const (?:API|AUTH|RTDB|BASE) = ['"`]https:\/\/)([a-z0-9.-]+)/g)) {
      const s = SERVICES.find(([r]) => r.test(m[1]));
      if (!s) inconnus.add(`${m[1]} (${f})`);
      else assert.ok(entreprises.includes(s[1]), `${s[1]} manque sur la page`);
    }
  }
  assert.deepEqual([...inconnus], [], 'service extérieur absent de la page Confidentialité');
  // Reçoivent des données sans être appelés par une adresse écrite dans le code.
  for (const nom of ['OpenAI', 'Anthropic', 'Stripe']) assert.ok(entreprises.includes(nom), nom);
});

test('Confidentialité : ce que chaque suppression efface vraiment', () => {
  const effacer = partie('Effacer tes données');
  const firebase = readFileSync(new URL('../src/page/firebase.ts', import.meta.url), 'utf8');
  // « Supprimer mes données » : avis et statistiques. Si le code en efface plus, la page doit le dire.
  assert.match(firebase, /for \(const collection of \['avis', 'stats'\]\)/);
  assert.match(effacer, /efface tes avis et tes statistiques\. Pas tes signalements/);
  // « Supprimer mon compte » : une seule fiche effacée (comptes/<uid>), puis la connexion.
  const compte = readFileSync(new URL('../src/page/compte.ts', import.meta.url), 'utf8');
  const code = compte.slice(compte.indexOf('export async function supprimerMonCompte'), compte.indexOf('export function deconnexion'));
  assert.deepEqual([...code.matchAll(/documents\/(\w+)\//g)].map((m) => m[1]), ['comptes']);
  assert.match(effacer, /Restent en ligne/);
});

test('Confidentialité : photo réservée aux majeurs, ChatGPT nommé, une seule adresse de contact', () => {
  assert.match(page, /Ta photo<\/b> \(18 ans et plus\)/);
  assert.match(page, /ChatGPT/);
  assert.match(page, /CNIL/);
  const adresses = new Set([...page.matchAll(/[\w.]+@[\w.]+\.\w+/g)].map((m) => m[0]));
  assert.deepEqual([...adresses], [CONTACT]);
  assert.equal(CONTACT, 'WrestlingBatleCard@gmail.com');
});
