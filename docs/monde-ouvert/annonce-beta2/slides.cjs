// Fabrique les slides (PNG 1080×1350) et la planche. Aucun accès réseau (tout est local).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const BASE = '/tmp/claude-0/s/902178931195/scratchpad/annonce-beta2/';
const CAP = 'file://' + BASE + 'captures/';
const DEPOT = 'file:///home/user/wrestling-battle-card/';
const FOND = DEPOT + 'public/ui/fonds/';
const N = 8;

// Un morceau de capture du jeu (x, y, l, h en points de l'écran du téléphone, 390 × 844), affiché sur `large` pixels.
const morceau = (img, x, y, l, h, large, extra = '') => {
  const k = large / l;
  return `<div class="morceau" style="width:${large}px;height:${Math.round(h * k)}px;background-image:url(${CAP}${img}.png);background-size:${390 * k}px auto;background-position:${-x * k}px ${-y * k}px;${extra}"></div>`;
};
const tete = `<div class="tete"><span class="pastille">BÊTA 2.0</span><span class="rubrique">Le monde ouvert</span></div>`;
const pied = (n) => `<div class="pied"><span>@wrestlingbattlecard</span><span>${n === 1 ? '' : n + '/' + N}</span></div>`;
const texte = (titre, ligne) => `<h1>${titre}</h1><p class="ligne">${ligne}</p>`;

const SLIDES = [
  // 1. Couverture
  `<div class="fond" style="background-image:url(${FOND}avenir.webp);background-position:50% 0"></div><div class="voile couv"></div>
   ${tete}
   <div class="bloc couv-texte"><h1 class="geant">Le monde<br><b>ouvert</b><br>arrive</h1>
   <p class="ligne">Wrestling Battle Card change de style de jeu : explore un archipel en 3D avec ton personnage.</p>
   <p class="glisse">Fais défiler →</p></div>
   <div class="telephone" style="left:575px;top:480px;transform:rotate(4deg)">${morceau('f-place', 0, 0, 390, 844, 440)}</div>
   ${pied(1)}`,
  // 2. On marche
  `${tete}<div class="bloc">${texte('Tu marches,<br><b>tu explores</b>', 'Glisse le doigt : ton personnage avance, la caméra le suit de dos sur une petite planète.')}</div>
   <div class="cadre" style="top:520px">${morceau('f-marche', 0, 446, 390, 306, 900)}</div>${pied(2)}`,
  // 3. L'archipel
  `${tete}<div class="bloc">${texte('Un archipel<br><b>de 7 îles</b>', 'Bats les gardiens des ponts pour ouvrir de nouvelles îles, puis voyage de l’une à l’autre.')}</div>
   <div class="cadre flou" style="top:520px;height:706px"><div class="arriere" style="background-image:url(${CAP}c-archipel.png)"></div>
   ${morceau('c-archipel', 0, 72, 390, 459, 600, 'position:absolute;left:150px;top:0')}</div>${pied(3)}`,
  // 4. Les personnages
  `${tete}<div class="bloc">${texte('Parle aux<br><b>personnages</b>', 'Darius, le Rival, Toto, la Maman de Coco… Chacun a quelque chose à te dire.')}</div>
   <div class="cadre" style="top:748px">${morceau('f-toto', 0, 366, 390, 204, 900)}</div>
   <div class="cadre bulle" style="top:548px;left:372px;width:618px">${morceau('f-toto', 6, 52, 378, 222, 618)}</div>${pied(4)}`,
  // 5. Les objets cachés
  `${tete}<div class="bloc">${texte('Trouve les<br><b>objets cachés</b>', 'Des objets rares sont cachés sur les îles. Remplis ton Sac, puis va voir Ludo le brocanteur.')}</div>
   <div class="cadre" style="top:520px">${morceau('f-objet', 0, 446, 390, 306, 900)}</div>${pied(5)}`,
  // 6. Les défis
  `${tete}<div class="bloc">${texte('Défie les lutteurs<br><b>sur place</b>', 'Le Rival, le Coureur, les gardiens… Approche, accepte le duel : le combat de cartes se lance.')}</div>
   <div class="cadre" style="top:520px;left:90px;width:590px">${morceau('f-rival', 0, 66, 390, 466, 590)}</div>
   <div class="fleche">→</div>
   <div class="telephone petit" style="left:760px;top:640px">${morceau('f-combat', 0, 0, 390, 844, 230)}</div>
   <p class="legende" style="left:730px;top:1160px;width:290px">Le duel se joue avec tes cartes.</p>${pied(6)}`,
  // 7. Les bâtiments
  `${tete}<div class="bloc">${texte('Tes cartes sont<br><b>toujours là</b>', 'Boutique, Forge, Vestiaire, Maison du club : pousse la porte, tout s’ouvre dans le monde.')}</div>
   <div class="cadre" style="top:520px">${morceau('f-maison', 0, 392, 390, 306, 900)}</div>${pied(7)}`,
  // 8. C'est une bêta
  `<div class="fond" style="background-image:url(${FOND}tapis.webp);background-position:50% 40%"></div><div class="voile fin"></div>
   ${tete}<div class="bloc"><h1>C’est une <b>bêta</b></h1><p class="ligne">Le monde ouvert est encore en chantier. On te le montre tel qu’il est.</p></div>
   <ul class="liste">
     <li><i>1</i><div><strong>Une version d’essai</strong>Des décors et des personnages provisoires, des choses à finir.</div></li>
     <li><i>2</i><div><strong>Une partie à part</strong>Ta vraie partie ne bouge pas : la bêta a sa propre partie d’essai.</div></li>
     <li><i>3</i><div><strong>Des combats de cartes</strong>Les duels gardent pour l’instant les combats que tu connais.</div></li>
   </ul>
   <div class="appel"><strong>Qu’est-ce que tu veux voir dans ce monde ?</strong><span>Dis-le en commentaire et suis @wrestlingbattlecard pour la suite.</span></div>
   ${pied(8)}`,
];

const CSS = `
@font-face{font-family:'Roboto Condensed';font-weight:100 900;src:url(${DEPOT}src/page/polices/roboto-condensed-latin-wght-normal.woff2) format('woff2')}
@font-face{font-family:'Roboto Condensed';font-weight:100 900;src:url(${DEPOT}src/page/polices/roboto-condensed-latin-ext-wght-normal.woff2) format('woff2');unicode-range:U+0100-02BA}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;color:#F6F1E4;font-family:Inter,Arial,sans-serif;
  background:radial-gradient(120% 70% at 50% 0%,#1d4a8c 0%,#17396F 28%,#0E2A5A 55%,#061127 100%)}
body::before{content:'';position:absolute;left:-260px;top:520px;width:1600px;height:1600px;border-radius:50%;border:64px solid rgba(242,163,58,.10)}
.fond{position:absolute;inset:0;background-size:cover}
.voile{position:absolute;inset:0}
.voile.couv{background:linear-gradient(180deg,rgba(6,17,39,.78) 0%,rgba(6,17,39,.62) 30%,rgba(6,17,39,.86) 62%,#061127 100%)}
.voile.fin{background:linear-gradient(180deg,rgba(6,17,39,.86),rgba(6,17,39,.93))}
.tete{position:absolute;left:90px;right:90px;top:84px;display:flex;justify-content:space-between;align-items:center}
.pastille{background:#E5394A;color:#fff;font:800 34px 'Roboto Condensed';letter-spacing:2px;padding:8px 22px;border-radius:12px}
.rubrique{font:700 30px 'Roboto Condensed';letter-spacing:5px;text-transform:uppercase;color:#E8B64C}
.bloc{position:absolute;left:90px;right:90px;top:176px}
h1{font:800 98px/0.98 'Roboto Condensed';text-transform:uppercase;letter-spacing:-1px;text-shadow:0 4px 0 rgba(6,17,39,.55)}
h1 b{color:#E8B64C;font-weight:800}
h1.geant{font-size:150px;line-height:.92}
.ligne{margin-top:26px;font:500 37px/1.32 Inter;color:#DCE6FF;max-width:900px}
.couv-texte{top:190px}
.couv-texte .ligne{max-width:440px;margin-top:40px;font-size:36px}
.glisse{margin-top:44px;font:800 34px 'Roboto Condensed';letter-spacing:2px;text-transform:uppercase;color:#E8B64C}
.cadre{position:absolute;left:90px;width:900px;border-radius:40px;overflow:hidden;border:5px solid #E8B64C;box-shadow:0 26px 60px rgba(0,0,0,.55);background:#0b1a3c}
.cadre .morceau{display:block}
.cadre.bulle{border-color:#F6F1E4;border-width:4px;border-radius:30px;transform:rotate(-2deg);box-shadow:0 22px 50px rgba(0,0,0,.6)}
.cadre.flou .arriere{position:absolute;inset:0;background:linear-gradient(180deg,#32b1d3,#2597c3)!important}
.morceau{background-repeat:no-repeat}
.telephone{position:absolute;border-radius:54px;border:12px solid #050b1c;outline:4px solid #E8B64C;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.65)}
.telephone.petit{border-radius:34px;border-width:8px;outline-width:3px}
.fleche{position:absolute;left:684px;top:850px;width:72px;text-align:center;font:800 70px 'Roboto Condensed';color:#E8B64C}
.legende{position:absolute;text-align:center;font:600 28px/1.25 Inter;color:#DCE6FF}
.liste{position:absolute;left:90px;right:90px;top:450px;list-style:none;display:flex;flex-direction:column;gap:20px}
.liste li{display:flex;gap:26px;align-items:center;background:rgba(23,57,111,.82);border:3px solid rgba(232,182,76,.55);border-radius:28px;padding:20px 28px}
.liste i{flex:none;width:74px;height:74px;border-radius:50%;background:#E8B64C;color:#061127;font:800 44px/74px 'Roboto Condensed';text-align:center;font-style:normal}
  .liste strong{display:block;font:800 40px/1.05 'Roboto Condensed';text-transform:uppercase;color:#fff;margin-bottom:6px}
.liste div{font:500 29px/1.28 Inter;color:#DCE6FF}
.appel{position:absolute;left:90px;right:90px;top:1012px;background:#E5394A;border-radius:28px;padding:22px 32px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.appel strong{display:block;font:800 44px/1.05 'Roboto Condensed';text-transform:uppercase;color:#fff}
.appel span{display:block;margin-top:8px;font:500 29px/1.3 Inter;color:#fff}
.pied{z-index:5;text-shadow:0 2px 6px #061127;position:absolute;left:90px;right:90px;bottom:50px;display:flex;justify-content:space-between;font:700 30px 'Roboto Condensed';letter-spacing:1px;color:rgba(246,241,228,.82)}
`;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await ctx.route('**/*', (r) => (r.request().url().startsWith('file://') ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  for (let i = 0; i < SLIDES.length; i++) {
    const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><style>${CSS}</style><body>${SLIDES[i]}</body></html>`;
    const f = BASE + 'scripts/slide-' + (i + 1) + '.html';
    fs.writeFileSync(f, html);
    await p.goto('file://' + f);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({ path: BASE + 'slide-' + (i + 1) + '.png' });
  }
  // La planche : toutes les slides côte à côte
  const pl = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#061127;display:grid;grid-template-columns:repeat(4,540px);gap:24px;padding:24px;width:max-content">${SLIDES.map((_, i) => `<img src="file://${BASE}slide-${i + 1}.png" style="width:540px;height:675px;display:block">`).join('')}</body>`;
  fs.writeFileSync(BASE + 'scripts/planche.html', pl);
  await p.setViewportSize({ width: 4 * 540 + 5 * 24, height: 2 * 675 + 3 * 24 });
  await p.goto('file://' + BASE + 'scripts/planche.html');
  await p.waitForTimeout(500);
  await p.screenshot({ path: BASE + 'planche.png' });
  await b.close();
})();
