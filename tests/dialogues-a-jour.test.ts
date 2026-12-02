// Vérification « Dialogues à jour » (demande de Corentin, 02/12/2026), lancée avant chaque publication
// (skill /publier) : les dialogues de Darius et Cocoach et les guides du mode histoire suivent le jeu.
// - chaque étape du mode histoire a sa scène, et chaque réplique tient dans une bulle ;
// - un mode qui s'ouvre à une étape est présenté dans la scène (ou le guide) de cette étape ;
// - les chiffres cités dans les textes sont ceux du fichier des chiffres ;
// - chaque événement a son annonce, et chaque quête de l'événement y est présentée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENT_NOEL, REGLES } from '../src/moteur/config';
import { SCENES } from '../src/page/dialogues';
import { ETAPES } from '../src/page/histoire';
import { repliquesNoel } from '../src/page/annonces';

const texteEtape = (i: number) => [...(SCENES[`h${i}`] ?? []).map((r) => r.texte), ETAPES[i]?.guide ?? '', ETAPES[i]?.objectif ?? ''].join(' ');
const tousLesTextes = () => [...Object.values(SCENES).flat().map((r) => r.texte), ...ETAPES.map((e) => e.guide)].join('\n');

test('dialogues à jour : une scène par étape, des répliques qui tiennent dans une bulle', () => {
  ETAPES.forEach((_, i) => assert.ok(SCENES[`h${i}`]?.length, `scène manquante pour l'étape ${i + 1}`));
  for (const [cle, rs] of Object.entries(SCENES)) for (const r of rs) assert.ok(r.texte.length <= 160, `${cle} : réplique trop longue`);
});

test('dialogues à jour : chaque mode est présenté à l\'étape où il s\'ouvre', () => {
  // Mode (menu.etapeFonction) → mots qui doivent apparaître dans la scène ou le guide de son étape.
  const MOTS: Record<string, RegExp> = {
    amis: /en ligne/i, fort: /fort/i, combos: /combo/i, enchainement: /enchaînement/i, infini: /infinie?/i, equipe: /équipe/i,
  };
  for (const [mode, etape] of Object.entries(REGLES.menu.etapeFonction)) {
    const mots = MOTS[mode];
    assert.ok(mots, `mode « ${mode} » : ajouter ses mots dans ce test`);
    assert.match(texteEtape(etape as number), mots, `le mode « ${mode} » s'ouvre à l'étape ${(etape as number) + 1} : Darius doit le présenter`);
  }
});

test('dialogues à jour : les chiffres des textes sont ceux du jeu', () => {
  const t = tousLesTextes();
  for (const m of t.matchAll(/défaite −(\d+)/g)) assert.equal(Number(m[1]), REGLES.classement.defaiteEnLigne, 'points perdus en ligne');
  for (const m of t.matchAll(/Mon Club monte d'un niveau toutes les (\d+) médailles/g)) assert.equal(Number(m[1]), REGLES.club.medaillesParNiveau);
  for (const m of t.matchAll(/À (\d+) médailles, Mon Club/g)) assert.equal(Number(m[1]), REGLES.club.medaillesOuverture);
  for (const m of t.matchAll(/niveau de compte (\d+)/g)) assert.equal(Number(m[1]), REGLES.auto.niveauCompteMin, 'ouverture du mode auto');
});

test('dialogues à jour : l\'événement de Noël est annoncé, avec chaque quête de la semaine', () => {
  for (const q of EVENEMENT_NOEL.semaines) {
    const textes = repliquesNoel(q.debut, false).map((r) => r.texte).join(' ');
    assert.ok(textes.includes(q.titre), `quête « ${q.titre} » absente de l'annonce`);
  }
  assert.ok(repliquesNoel(EVENEMENT_NOEL.debut, true).some((r) => /boutique de Noël/.test(r.texte)), 'boutique ouverte : Darius la mentionne');
  assert.ok(!repliquesNoel(EVENEMENT_NOEL.debut, false).some((r) => /boutique de Noël/.test(r.texte)), 'boutique fermée : pas un mot');
});

test('dialogues à jour : l\'annonce présente les nouveaux venus de la semaine (Légendaires) et la date des suivants', async () => {
  const { GROUPES_NOEL } = await import('../src/moteur/config');
  const { arrivants } = await import('../src/page/annonces');
  assert.match(arrivants(EVENEMENT_NOEL.debut), /Légendaires/);
  for (const g of GROUPES_NOEL) assert.match(arrivants(g.devoile), new RegExp(g.court), g.id);
  for (const g of GROUPES_NOEL) {
    const jourSemaine = new Date(`${g.devoile}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long' });
    assert.ok(arrivants(EVENEMENT_NOEL.debut).includes(jourSemaine) || g !== GROUPES_NOEL[0], 'le bon jour de la semaine est annoncé');
  }
});
