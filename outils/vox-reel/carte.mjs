// Fabrique la carte du monde (SVG) du parcours WATW, style Vox : terres papier, pays visités surlignés,
// trajet en segments (arcs) à dessiner un par un, épingles. Sortie : carte.svg, carte.json et carte-donnees.js (lu par le modèle).
// Prérequis, une fois : npm i --no-save d3-geo topojson-client world-atlas   (dans ce dossier)
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';

const W = 3200, H = 1700;
const topo = JSON.parse(readFileSync(new URL('./node_modules/world-atlas/countries-50m.json', import.meta.url)));
const pays = feature(topo, topo.objects.countries).features.filter((f) => f.id !== '010'); // sans l'Antarctique
const proj = geoNaturalEarth1().rotate([-10, 0]).fitExtent([[20, 20], [W - 20, H - 20]], { type: 'FeatureCollection', features: pays });
const path = geoPath(proj);

// 25 pays nommés au générique (+ Italie, Lettonie du carnet) : codes ISO numériques
const VISITES = ['250', '756', '380', '300', '792', '100', '688', '348', '703', '616', '440', '428', '233', '246', '752', '276',
  '860', '392', '840', '124', '031', '686', '643', '496', '076'];

const ETAPES = [
  ['France', 2.35, 48.85, '2014'], ['Suisse', 6.63, 46.52, '2014'], ['Italie', 13.52, 43.62, '2014'], ['Grèce', 21.63, 37.64, '2014'],
  ['Turquie', 30.29, 36.37, '2014'], ['Bulgarie', 27.47, 42.5, '2014'],
  ['Serbie', 20.46, 44.82, '2014'], ['Hongrie', 19.04, 47.5, '2014'], ['Slovaquie', 17.11, 48.15, '2014'], ['Pologne', 21.01, 52.23, '2014'],
  ['Lituanie', 25.28, 54.69, '2014'], ['Lettonie', 24.11, 56.95, '2014'], ['Estonie', 24.75, 59.44, '2014'], ['Finlande', 24.94, 60.17, '2014'],
  ['Suède', 18.07, 59.33, '2014'], ['Allemagne', 13.4, 52.52, '2014'],
  ['Ouzbékistan', 69.24, 41.31, '2014'], ['Japon', 139.69, 35.68, '2014'],
  ['Canada', -79.38, 43.65, '2015'], ['USA', -74.0, 40.71, '2015'], ['Azerbaïdjan', 49.87, 40.41, '2015'], ['Suisse', 7.9, 47.32, '2015'],
  ['Sénégal', -17.47, 14.72, '2015'], ['Brésil', -43.17, -22.91, '2015'], ['Bretagne', -4.49, 48.39, '2016'], ['Russie', 37.62, 55.76, '2016'],
  ['Mongolie', 106.91, 47.89, '2016'], ['Rio 2016', -43.17, -22.91, '2016'],
];
// Code ISO du pays de chaque étape (dans l'ordre d'ETAPES) : le pays s'allume quand le trajet l'atteint
const IDS = ['250', '756', '380', '300', '792', '100', '688', '348', '703', '616', '440', '428', '233', '246', '752', '276', '860', '392', '124', '840', '031', '756', '686', '076', '250', '643', '496', '076'];
const pts = ETAPES.map(([nom, lon, lat, an], i) => { const [x, y] = proj([lon, lat]); return { nom, an, x: +x.toFixed(1), y: +y.toFixed(1), id: IDS[i] }; });

// Un arc entre deux points (courbe vers le haut, proportionnelle à la distance)
function arc(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), k = Math.min(0.28, 140 / d + 0.12);
  const cx = (a.x + b.x) / 2 - dy * k * 0.3, cy = (a.y + b.y) / 2 - d * k;
  return `M${a.x},${a.y} Q${cx.toFixed(1)},${cy.toFixed(1)} ${b.x},${b.y}`;
}
const segs = [];
for (let i = 1; i < pts.length; i++) {
  const a = pts[i - 1], b = pts[i];
  if (Math.abs(b.x - a.x) > W * 0.55) { // traversée du Pacifique : sortir à droite, rentrer à gauche
    const yMid = (a.y + b.y) / 2 - 60;
    segs.push(arc(a, { x: W + 40, y: yMid }) + ' ' + arc({ x: -40, y: yMid }, b));
  } else segs.push(arc(a, b));
}

const grat = path(geoGraticule10());
let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<path d="${path({ type: 'Sphere' })}" fill="#cfe0e3"/>
<path d="${grat}" fill="none" stroke="#b9cfd3" stroke-width="1.2"/>
<g id="terres" stroke="#efe6d2" stroke-width="1.4" stroke-linejoin="round">
${pays.map((f) => `<path class="${VISITES.includes(f.id) ? 'vu' : 'pays'}" data-id="${f.id}" d="${path(f)}"/>`).join('\n')}
</g>
<g id="trajet" fill="none" stroke-linecap="round">
${segs.map((d, i) => `<path class="seg" id="s${i}" d="${d}"/>`).join('\n')}
</g>
<g id="epingles">
${pts.map((p, i) => `<g class="ep" id="e${i}" transform="translate(${p.x},${p.y})"><circle r="13" fill="#111" stroke="#fff" stroke-width="5"/></g>`).join('\n')}
</g>
</svg>`;
writeFileSync(new URL('./carte.svg', import.meta.url), svg);
writeFileSync(new URL('./carte.json', import.meta.url), JSON.stringify({ W, H, pts }, null, 1));
// Le modèle lit la carte depuis un fichier JS (un navigateur refuse de charger un SVG en file://)
writeFileSync(new URL('./carte-donnees.js', import.meta.url),
  `window.CARTE_SVG=${JSON.stringify(svg)};\nwindow.CARTE_JSON=${JSON.stringify({ W, H, pts })};\n`);
console.log('carte ok', svg.length, 'octets,', segs.length, 'segments');
