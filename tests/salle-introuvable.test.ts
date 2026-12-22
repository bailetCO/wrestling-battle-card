// F5 (lot F, 22/12/2026) : rejoindre une salle de cartes avec un code faux.
// Le défaut : l'invité qui tapait un code sans salle (ZZZZ) arrivait sur un écran « Salle ZZZZ / Envoie ce code à ton ami »
// avec la liste des lutteurs, pour toujours : il croyait avoir créé une salle. Le Tapis Libre, lui, cherche la salle puis dit
// « Salle introuvable pour l'instant » au bout de 12 s. Maintenant les cartes font pareil, avec le même texte et le même délai
// (pris dans config.ts), et le message d'un code mal formé parle aussi des 5 lettres du tapis.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { Duel, type Presence, type Salle } from '../src/page/enligne';
import { htmlRechercheSalle, texteRechercheSalle } from '../src/page/ecrans/connexion-salle';

const EA = REGLES.primeTime.tapis.entreAmis;
const amis = readFileSync(new URL('../src/page/ecrans/amis.ts', import.meta.url), 'utf8');
const tapis = readFileSync(new URL('../src/page/ecrans/tapis-libre-ligne.ts', import.meta.url), 'utf8');
/** Le corps d'une fonction d'amis.ts (exportée ou non), de sa déclaration à la suivante. */
const corps = (nom: string) => {
  const m = new RegExp(`\\n(export )?(async )?function ${nom}\\(`).exec(amis);
  assert.ok(m, nom);
  const j = amis.slice(m.index + 10).search(/\n(export )?(async )?function /);
  return amis.slice(m.index, j < 0 ? undefined : m.index + 10 + j);
};

function salleMemoire() {
  const presences = new Map<string, Presence>();
  const ecouteurs = new Map<string, Set<() => void>>();
  const prevenir = (sauf: string) => {
    for (const [id, fs] of ecouteurs) if (id !== sauf) for (const f of fs) queueMicrotask(f);
  };
  return (id: string): Salle => {
    ecouteurs.set(id, new Set());
    return {
      publier(p) { presences.set(id, JSON.parse(JSON.stringify(p))); prevenir(id); },
      pairs: () => [...presences.entries()].filter(([k]) => k !== id).map(([peer, presence]) => ({ peer, presence: presence as unknown as Record<string, unknown> })),
      surChangement(fn) { ecouteurs.get(id)!.add(fn); return () => ecouteurs.get(id)!.delete(fn); },
      connecte: () => true,
      quitter() { presences.delete(id); prevenir(id); },
    };
  };
}
const attendre = (ms = 2) => new Promise((r) => setTimeout(r, ms));
async function attendreQue(cond: () => boolean, max = 20000) {
  const fin = Date.now() + max;
  while (!cond() && Date.now() < fin) await attendre(1);
}

describe('F5 : le texte de la recherche, le même aux cartes et sur le tapis', () => {
  it('le délai du Tapis Libre est gardé, et il vient de config.ts', () => {
    assert.equal(EA.introuvableS, 12);
  });
  it('« Connexion… » tant que la salle n’est pas jointe', () => {
    assert.equal(texteRechercheSalle(false, 99), 'Connexion…');
  });
  it('« Recherche de la salle… » jusqu’au délai inclus, « introuvable » strictement après', () => {
    assert.equal(texteRechercheSalle(true, 0), EA.recherche);
    assert.equal(texteRechercheSalle(true, EA.introuvableS), EA.recherche);
    const apres = texteRechercheSalle(true, EA.introuvableS + 0.1);
    assert.equal(apres, EA.introuvable);
    assert.match(apres, /introuvable/);
    assert.match(apres, /code/);
  });
  it('au classé (aucun code tapé), le texte ne parle pas de code', () => {
    const t = texteRechercheSalle(true, EA.introuvableS + 1, true);
    assert.equal(t, EA.adversaireAbsent);
    assert.doesNotMatch(t, /code/);
  });
  it('le Tapis Libre utilise la même fonction (plus de 12 s écrit en dur)', () => {
    assert.match(tapis, /texteRechercheSalle\(fil\.connecte\(\), t - depuis, classe\)/);
    assert.doesNotMatch(tapis, /t - depuis > 12/);
  });
  it('les cartes aussi', () => {
    assert.match(amis, /texteRechercheSalle\(/);
  });
});

describe('F5 : l’invité seul ne voit pas d’écran de salle', () => {
  it('un invité seul reste en « attente-ami » sans personne en face ; dès que l’hôte arrive, il le voit', async () => {
    const salle = salleMemoire();
    const invite = new Duel(salle('invite'), 'invite', null);
    await attendre(10);
    assert.equal(invite.vue.phase, 'attente-ami');
    assert.equal(invite.vue.amiPresent, false); // c'est ce cas qui déclenche la recherche
    const hote = new Duel(salle('hote'), 'hote', null);
    await attendreQue(() => invite.vue.amiPresent);
    assert.equal(invite.vue.amiPresent, true); // la salle est trouvée : l'écran de salle normal
    hote.fermer();
    invite.fermer();
  });
  it('rafraichirLigne cherche la salle avant de dessiner l’écran de salle', () => {
    const c = corps('rafraichirLigne');
    const fin = c.indexOf('if (rechercheSalle && v.amiPresent) finirRechercheSalle()');
    const recherche = c.indexOf('if (rechercheSalle) {');
    const salle = c.indexOf('ecranSalle(v)');
    assert.ok(fin >= 0 && fin < recherche && recherche < salle, 'l’invité seul voit l’écran de salle (« Envoie ce code à ton ami »)');
  });
  it('connecter lance la recherche de l’invité avant d’écouter le duel', () => {
    const c = corps('connecter');
    const i = c.indexOf("if (role === 'invite') rechercheSalle =");
    const j = c.indexOf('S.duel.surVue(rafraichirLigne)');
    assert.ok(i >= 0 && i < j);
    assert.match(c, /finirRechercheSalle\(\)/); // une connexion précédente n'a plus de minuterie
  });
  it('quitter la salle arrête la minuterie', () => {
    assert.match(corps('quitterLigne'), /finirRechercheSalle\(\)/);
  });
  it('la minuterie ne fait que changer le texte : elle ne redessine jamais la page', () => {
    assert.doesNotMatch(corps('majRechercheSalle'), /innerHTML/);
  });
  it('l’écran de recherche : le texte, une sortie « Annuler », jamais « Envoie ce code »', () => {
    const h = htmlRechercheSalle('ZZZZ', EA.recherche, false);
    assert.match(h, /data-recherche-etat[^>]*>Recherche de la salle…</);
    assert.match(h, /data-quitter-salle[^>]*>Annuler</);
    assert.match(h, /Salle ZZZZ/);
    assert.doesNotMatch(h, /Envoie ce code/);
  });
  it('combat classé commencé : la sortie dit que c’est un abandon, et sans code pas de « Salle ZZZZ »', () => {
    const h = htmlRechercheSalle('', EA.recherche, true);
    assert.match(h, />Abandonner ce combat</);
    assert.match(h, /compte comme un abandon/);
    assert.doesNotMatch(h, /Salle [A-Z]{4}/);
  });
});

describe('F5 : le message d’un code mal formé', () => {
  it('il parle des 4 lettres des cartes et des 5 du tapis', () => {
    assert.match(EA.codeFaux, /4 lettres/);
    assert.match(EA.codeFaux, /5/);
  });
  it('le formulaire l’utilise (l’ancien message ne parlait que de 4 lettres)', () => {
    assert.match(amis, /ecranAmis\(TD\.codeFaux\)/);
    assert.doesNotMatch(amis, /Le code fait 4 lettres, sans chiffres\./);
  });
  it('le champ du code ne garde que des lettres, en majuscules, comme au Tapis Libre', () => {
    assert.match(amis, /export const filtrerCode = \(v: string\): string => v\.replace\(\/\[\^a-zA-Z\]\/g, ''\)\.toUpperCase\(\);/);
    assert.match(amis, /const propre = filtrerCode\(champCode\.value\);\s*if \(champCode\.value !== propre\) champCode\.value = propre;/);
    assert.doesNotMatch(amis, /placeholder="ABCD"/);
  });
  it('pas de coupe à 5 lettres (relecture adverse : un collage « salle ZZZZ » donnait « SALLE », un code de tapis valide)', () => {
    const filtrerCode = (v: string) => v.replace(/[^a-zA-Z]/g, '').toUpperCase(); // la même que amis.ts (vérifiée au-dessus)
    const code = filtrerCode('salle ZZZZ').toLowerCase();
    assert.equal(code, 'sallezzzz'); // ni 4 ni 5 lettres : le message du code faux, pas une salle de tapis au hasard
    assert.doesNotMatch(code, /^[a-z]{4,5}$/);
    assert.equal(filtrerCode(' zz zz '), 'ZZZZ');
    assert.doesNotMatch(amis, /id="code"[^>]*maxlength="5"/); // le navigateur ne coupe plus avant le filtre
  });
});
