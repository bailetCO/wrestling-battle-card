// Prime Time partout, étape D (Corentin, 18/12/2026 : « habillage commun d'abord ») : les anciens écrans passent tous en Prime
// Time d'un coup (onglets.ts) ; la Collection en pages de 2 rangées de 6 cartes (glissant.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARTES_PAR_PAGE, CARTES_PAR_PAGE_PT } from '../src/page/ecrans/glissant';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('les anciens écrans sont habillés en Prime Time et couchés, sauf dans le monde et le Hall', () => {
  const o = lire('page/ecrans/onglets.ts');
  assert.match(o, /main\.classList\.add\('pt-menu', 'pt-ecran', 'pt-ancien'\)/);
  assert.match(o, /coucherEcran\(main\)/);
  assert.match(o, /!document\.body\.classList\.contains\('dans-monde'\) && !document\.body\.classList\.contains\('dans-hall'\)/);
  assert.match(lire('page/prime-time.css'), /\.pt-menu\.pt-ancien \{/);
});

test('la Collection : 2 rangées de 6 cartes par page en Prime Time, 6 ailleurs', () => {
  assert.equal(CARTES_PAR_PAGE, 6);
  assert.equal(CARTES_PAR_PAGE_PT, 12);
  assert.match(lire('page/prime-time.css'), /grid-template-columns: repeat\(6, minmax\(0, 1fr\)\)/);
});

test('coucherEcran défait l’écran couché précédent (pas d’écoutes qui s’accumulent)', () => {
  assert.match(lire('page/ecrans/menu-principal.ts'), /defaireCouche\?\.\(\); defaireCouche = null;/);
});

test('famille Collection : Mon équipe compacte, collection ouverte, Fusion sur 6 colonnes, Mon lutteur en deux colonnes', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-ancien \.mon-equipe \.eq-places \{ grid-template-columns: repeat\(5, 92px\)/);
  assert.match(css, /\.pt-ancien \.fusion-grille \{ grid-template-columns: repeat\(6, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.pt-menu\.pt-ancien\.perso-ecran \{ grid-template-columns: 290px/);
  assert.match(lire('page/ecrans/collection.ts'), /let collectionOuverte = typeof document !== 'undefined' && !document\.body\.classList\.contains\('dans-monde'\)/);
});

test('famille Progression : rangées à la hauteur de leur contenu, 3 quêtes côte à côte, bannière du pass à hauteur fixe', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-menu\.pt-ancien \{ grid-auto-rows: max-content; \}/);
  assert.match(css, /\.pt-ancien \.quetes-jour \{ display: grid; grid-template-columns: repeat\(auto-fit, minmax\(230px, 1fr\)\)/);
  assert.match(css, /\.pt-ancien\.pass \.ps-banniere \{ aspect-ratio: auto; height: 140px/);
  assert.match(lire('page/ecrans/progression.ts'), /<ol class="etapes-histoire quetes-jour">/);
});

test('famille Ensemble : Combat entre amis habillé (plus bloqué à l’horizontale), en-tête « titre » rangé, rubans et jauges repeints', () => {
  const o = lire('page/ecrans/onglets.ts');
  assert.match(o, /const PT_SANS_BARRE = \['amis'/);
  assert.match(o, /classes\.some\(\(c\) => PT_SANS_BARRE\.includes\(c\)\)/);
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-ancien > header\.titre \.retour-haut \{ position: static; order: -1;/);
  assert.match(css, /\.pt-ancien \.ruban \{ margin: 0 0 8px; padding: 0; background: none;/);
  assert.match(css, /\.pt-ancien :is\(\.jauge-club i, \.jauge i, \.jauge-histoire i, \.jauge-don span\) \{ border-radius: 2px; background: var\(--pt-orange\); \}/);
});

test('famille Compétitions : bulle « ? » en contour, pastilles en plaques, podium à liseré, double tableau plat', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-ancien \.aide-rond \{ width: 30px; height: 30px; border-radius: 50%; background: transparent;/);
  assert.match(css, /\.pt-ancien \.podium-tuiles li \{ border-radius: 4px; background: var\(--pt-panneau-2\); box-shadow: inset 0 4px 0 var\(--pod/);
  assert.match(css, /\.pt-ancien \.dt-col i\.moi \{ background: var\(--pt-orange\); \}/);
});

test('retours iPhone : tuile Aventure sans chevauchement, carte de Mon lutteur entière dans la hauteur', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-milieu \.pt-aventure \.pt-etiquettes \{ position: static; flex-wrap: nowrap; overflow: hidden; \}/);
  assert.match(css, /\.pt-milieu \.pt-aventure \.pt-ligne-action \{ flex-wrap: nowrap; align-items: center; \}/);
  assert.match(css, /\.pt-ancien\.perso-ecran > \.fenetre-carte \{ width: min\(290px, calc\(\(100cqh - 92px\) \/ 1\.75\)\); \}/);
  assert.match(lire('page/ecrans/onglets.ts'), /const PT_SANS_BARRE = \['amis', 'choix', 'fin'\];/);
});

test('famille Combat de cartes : le combat se couche partout, repeint en Prime Time hors du monde du mode histoire', () => {
  const o = lire('page/ecrans/onglets.ts');
  assert.match(o, /main\.classList\.add\('pt-ecran', 'pt-combat-couche'\);/);
  assert.match(o, /if \(horsMonde\) main\.classList\.add\('pt-combat'\);/);
  const css = lire('page/prime-time.css');
  assert.match(css, /main\.combat\.pt-combat-couche \{ position: fixed;/);
  assert.match(css, /container-type: size; display: grid; grid-template-columns: minmax\(0, 1\.1fr\) minmax\(0, 1fr\);/);
  assert.match(css, /\.pt-combat-couche > \.pave \{ grid-column: 2; grid-row: 2;/);
});

test('famille Compte et aide : statistiques et badges en panneaux, Règles droites à liseré, bulle de Darius en panneau', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-ancien \.grille-stats div, \.pt-ancien \.badge-profil \{ border-radius: 4px; background: var\(--pt-panneau-2\);/);
  assert.match(css, /\.pt-ancien \.rp \{ transform: none; border-radius: 4px;/);
  assert.match(css, /\.pt-ancien \.db-texte \{ border-radius: 4px; background: var\(--pt-panneau\);/);
});

test('retours du 18/12 : Fusion — un filtre cache vraiment les cartes ; Collection — Mon équipe derrière un lien', () => {
  assert.match(lire('page/prime-time.css'), /\.fusion-ligne\[hidden\] \{ display: none; \}/);
  const c = lire('page/ecrans/collection.ts');
  assert.match(c, /data-voir-equipe/);
  assert.match(c, /!horsMonde\(\) \|\| utilisation \|\| voirEquipe \? blocMonEquipe\(collectionOuverte, utilisation\) : ''/);
});

test('combat couché sur une page : bouton coupé en deux (base / ★ Spéciale), plus de question cachée derrière le combat', () => {
  const c = lire('page/ecrans/combat.ts');
  assert.match(c, /<div class="action-duo fam-\$\{f\}">\$\{base\}/);
  assert.match(c, /data-direct="1" data-speciale="1"/);
  assert.match(c, /if \(b\.dataset\.direct === '1' && c\.action !== 'lutte' && c\.action !== 'souffle'\)/);
  const css = lire('page/prime-time.css');
  assert.match(css, /body \.combat \.grille > \.action-duo \{ grid-column: 1 \/ -1; \}/);
  assert.match(css, /\.choix-spe \{ z-index: 60; \}/);
  assert.match(css, /body \.combat\.pt-combat-couche \.tableau \.centre \{ height: 46px;/);
});

test('une page : Carrière en trois colonnes, Classement avec ses colonnes qui défilent chacune', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-ancien \.arene-nation \{ display: grid; grid-template-columns: minmax\(0, 1\.1fr\) minmax\(0, \.85fr\) minmax\(0, 1fr\);/);
  assert.match(css, /\.pt-menu\.pt-ancien\.classement \{ grid-template-columns: 172px minmax\(0, 1fr\) minmax\(0, 280px\);/);
  const c = lire('page/ecrans/classement.ts');
  assert.match(c, /<div class="cl-centre">/);
  assert.match(c, /<aside class="cl-cote">\$\{blocSemaine\(\)\}\$\{blocRegles\(\)\}<\/aside>/);
});

test('une page, lot 2 : Entraînement, Quêtes du jour et Pass en colonnes, sans défiler', () => {
  const css = lire('page/prime-time.css');
  // Entraînement (19/12/2026) : les styles à gauche, les réglages sur l'illustration au centre, règles et « Combattre » à droite.
  assert.match(css, /\.pt-menu\.pt-ancien\.entrainement:not\(:has\(\.defile\)\) \{ grid-template-columns: min\(190px, 21%\) minmax\(0, 1fr\) min\(300px, 32%\);/);
  const car = lire('page/ecrans/carriere.ts');
  assert.match(car, /<main class="choix\$\{rapide \? ` entrainement ent-\$\{styleEnt\}` : ''\}"/);
  assert.match(car, /\$\{navStyles\(\)\}/);
  assert.match(car, /adversaireCartesChoisi\(id\)/);
  const ent = lire('page/ecrans/entrainement.ts');
  assert.match(ent, /ui\/fonds\/\$\{defStyle\(reglagesEnt\(\)\.style\)\.fond\}\.webp/);
  // Les combats 3D partent sans leur carte d'accueil, avec les réglages ; la plage prend le niveau choisi tel quel.
  assert.match(ent, /direct: true/);
  assert.match(lire('page/tapis-libre/jeu.ts'), /o\.direct \? depart\(false\) : accueil\(\)/);
  assert.match(lire('page/ecrans/duel-monde.ts'), /niveau: d\.niveauFixe \? j\.niveau :/);
  // Quêtes : les 3 quêtes côte à côte, colonne de droite (récompense du jour, boîtes, règles).
  assert.match(css, /\.pt-ancien\.quetes-ecran \.quetes-jour \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/);
  const pr = lire('page/ecrans/progression.ts');
  assert.match(pr, /<main class="sous-menu quetes-ecran">/);
  assert.match(pr, /<div class="qj-cote">/);
  // Pass : bannière et onglets à gauche, échelle couchée de 6 paliers à droite.
  assert.match(css, /\.pt-ancien\.pass \.ps-droite \.ps-echelle \{ grid-template-columns: repeat\(6, minmax\(0, 1fr\)\);/);
  const ps = lire('page/ecrans/pass.ts');
  assert.match(ps, /<div class="ps-gauche">/);
  assert.match(ps, /<div class="ps-droite">/);
});

test('une page : Tournois, les deux tournois côte à côte, boutons en bas de chaque carte', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-menu\.pt-ancien\.tournois-ecran \{ container-type: size; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  assert.match(css, /:not\(\.admin\):not\(\.tn-carte\) \{ background: var\(--pt-panneau\); \}/);
  const t = lire('page/ecrans/tournois.ts');
  assert.match(t, /<main class="sous-menu tournois-ecran"/);
  assert.match(t, /ui\/fonds\/tournois\.webp/);
  assert.equal((t.match(/<div class="tn-actions">/g) ?? []).length, 2);
});

test('une page : Collection, les séries à gauche, les cartes à droite (seule zone qui défile)', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.galerie > :is\(\.col-nav, \.col-contenu\) \{ display: contents; \}/);
  assert.match(css, /\.pt-menu\.pt-ancien\.galerie\.col-une-page \{ container-type: size; grid-template-columns: min\(200px, 23%\) minmax\(0, 1fr\);/);
  const c = lire('page/ecrans/collection.ts');
  assert.match(c, /<div class="col-nav">/);
  assert.match(c, /<div class="col-contenu">/);
  assert.match(c, /c\.scrollTop = z/);
});

test('une page, lot 4 : Fusion, Club, Saison, Social, Profil en rubriques, Règles', () => {
  const css = lire('page/prime-time.css');
  for (const c of ['fusion-ecran', 'club-ecran', 'saison-ecran', 'social-ecran', 'profil', 'regles']) assert.match(css, new RegExp(`\\.pt-menu\\.pt-ancien\\.${c} \\{ container-type: size;`), c);
  assert.match(lire('page/ecrans/collection.ts'), /<div class="fu-cote">/);
  assert.match(lire('page/ecrans/club.ts'), /<div class="club-gauche">/);
  assert.match(lire('page/ecrans/club.ts'), /<div class="soc-contenu">/);
  const pf = lire('page/ecrans/profil.ts');
  assert.match(pf, /const RUBRIQUES: \[string, string\]\[\] = \[\['chiffres'/);
  assert.match(pf, /data-pf-rub=/);
  assert.match(lire('page/ecrans/tutoriel.ts'), /data-regles-detail/);
});

test('fin de combat sur une page : résultat, gains, progrès, Menu / Continuer / Rejouer, tour par tour en fenêtre', () => {
  const css = lire('page/prime-time.css');
  assert.match(css, /\.pt-menu\.pt-ancien\.fin-une-page \{ container-type: size; grid-template-columns: minmax\(0, 32%\) minmax\(0, 1fr\) minmax\(0, 30%\);/);
  const f = lire('page/ecrans/fin.ts');
  assert.match(f, /<main class="fin fin-une-page">/);
  assert.match(f, /<div class="fin-gains">/);
  assert.match(f, /data-journal/);
  assert.match(f, /echap\(FIN\.rejouer\)/);
});
