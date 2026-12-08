// Vérification « Dialogues à jour » (demande de Corentin, 02/12/2026), lancée avant chaque publication
// (skill /publier) : les dialogues de Darius et Cocoach et les guides du mode histoire suivent le jeu.
// - chaque étape du mode histoire a sa scène, et chaque réplique tient dans une bulle ;
// - un mode qui s'ouvre à une étape est présenté dans la scène (ou le guide) de cette étape ;
// - les chiffres cités dans les textes sont ceux du fichier des chiffres ;
// - chaque événement a son annonce, et chaque quête de l'événement y est présentée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPIONNAT, ENTRAINEMENT_POLE, EVENEMENT_NOEL, REGLES, STAGE_POLE } from '../src/moteur/config';
import { SCENES } from '../src/page/dialogues';
import { ETAPES } from '../src/page/histoire';
import { repliquesD1, repliquesNoel, repliquesPole } from '../src/page/annonces';
import { entrainementDuJour, stageDeLaSemaine, texteQuetePole, texteRecompensePole } from '../src/page/entrainement-pole';
import { FAQ_SUPPORT } from '../src/page/support';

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
  assert.ok(repliquesNoel(EVENEMENT_NOEL.debut, true).some((r) => /Marché de Noël/.test(r.texte)), 'boutique ouverte : Darius la mentionne');
  assert.ok(!repliquesNoel(EVENEMENT_NOEL.debut, false).some((r) => /Marché de Noël/.test(r.texte)), 'boutique fermée : pas un mot');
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

test('dialogues à jour : Darius annonce la D1 par équipe avec les chiffres du jeu', () => {
  const l = repliquesD1('Championnat d\'hiver', '2026-12-10T18:00:00Z');
  const t = l.map((r) => r.texte).join(' ');
  for (const r of l) assert.ok(r.texte.length <= 160, `réplique trop longue : ${r.texte}`);
  assert.match(t, /Championnat d'hiver/);
  assert.match(t, new RegExp(`Inscription : ${CHAMPIONNAT.inscription} pièces`));
  assert.match(t, new RegExp(`tous les ${CHAMPIONNAT.tourJours} jours`));
  assert.match(t, new RegExp(`${CHAMPIONNAT.changements} changements`));
  assert.match(t, new RegExp(`${CHAMPIONNAT.match.medailles} médailles et ${CHAMPIONNAT.match.pieces} pièces`));
  assert.ok(FAQ_SUPPORT.some((q) => q.id === 'd1' && q.reponse.includes(`${CHAMPIONNAT.inscription} pièces`)), 'l\'aide de JARVIS parle de la D1');
});

test('dialogues à jour : Darius présente l\'Entraînement du jour et le Stage de la semaine, chaque jour de la semaine', () => {
  assert.equal(ENTRAINEMENT_POLE.plafond, STAGE_POLE.plafond, 'Darius cite un seul plafond pour les deux quêtes');
  const debut = Date.UTC(2026, 11, 7, 12);
  for (let j = 0; j < 7 * STAGE_POLE.themes.length; j++) {
    const ms = debut + j * 864e5;
    const l = repliquesPole(ms);
    const t = l.map((r) => r.texte).join(' ');
    for (const r of l) assert.ok(r.texte.length <= 160, `réplique trop longue : ${r.texte}`);
    assert.ok(t.includes(texteQuetePole(entrainementDuJour(ms))), 'quête du jour');
    assert.ok(t.includes(texteQuetePole(stageDeLaSemaine(ms))), 'stage de la semaine');
    assert.ok(t.includes(texteRecompensePole(ENTRAINEMENT_POLE.tous)) && t.includes(texteRecompensePole(STAGE_POLE.podium[1])), 'récompenses');
  }
  assert.ok(FAQ_SUPPORT.some((q) => q.id === 'entrainement-pole'), 'l\'aide de JARVIS en parle');
});

test('dialogues à jour : l\'événement Nemea est annoncé, avec chacune de ses quêtes et la date de fin', async () => {
  const { repliquesNemea } = await import('../src/page/annonces');
  const { EVENEMENT_NEMEA, CARTES_MARQUES } = await import('../src/moteur');
  const textes = repliquesNemea().map((r) => r.texte).join(' ');
  for (const q of EVENEMENT_NEMEA.quetes) assert.ok(textes.includes(q.titre), `quête « ${q.titre} » absente de l'annonce`);
  for (const c of CARTES_MARQUES) assert.ok(textes.includes(c.nom), c.nom);
  assert.ok(textes.includes('1er janvier'));
});

test('dialogues à jour : l\'événement Beach est annoncé, avec chacune de ses quêtes et ses chances en booster', async () => {
  const { repliquesBeach } = await import('../src/page/annonces');
  const { EVENEMENT_BEACH } = await import('../src/moteur');
  const textes = repliquesBeach().map((r) => r.texte).join(' ');
  for (const q of EVENEMENT_BEACH.quetes) assert.ok(textes.includes(q.titre), `quête « ${q.titre} » absente de l'annonce`);
  for (const p of Object.values(EVENEMENT_BEACH.dansBoosters.chances)) assert.ok(textes.includes(`${Math.round(p * 100)} %`), `chance ${p}`);
  assert.ok(textes.includes('1er janvier'));
});
