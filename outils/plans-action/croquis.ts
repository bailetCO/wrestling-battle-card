// Du croquis (angles vus de profil) aux réglages du jeu, avec les pieds posés au sol ; sort les lignes de config et les boudins.
import { readFileSync, writeFileSync } from 'fs';
import { boudins, rendreSolide } from '../../src/moteur/corps-solides';
type Jambe = [number, number, boolean?]; // cuisse, tibia (angles vus de profil, vers l'avant), pointe du pied
interface Croquis { dos: number; buste?: number; tete?: number; G: Jambe; D: Jambe; brasG: [number, number]; brasD: [number, number]; leve?: number; cote?: number }
const r2 = (x: number) => Math.round(x * 100) / 100;
function pantin(c: Croquis) {
  const p = c.dos, b = c.buste ?? 0, pieces: Record<string, number> = {};
  // « sol » : le tibia de cette jambe est calculé pour que son pied touche le sol, d'après la hauteur que donne l'autre jambe.
  const appui = [c.G, c.D].find((j) => typeof j[1] === 'number')!, pt = (j: Jambe) => (j[2] ? 0.03 : 0.074);
  const hanche = pt(appui) + 0.247 * Math.cos(appui[0]) + 0.235 * Math.cos(appui[1] as number);
  for (const j of [c.G, c.D]) if ((j[1] as any) === 'sol') { const k = (hanche - 0.074 - 0.247 * Math.cos(j[0])) / 0.235; j[1] = -Math.acos(Math.max(-1, Math.min(1, k))); if (j[1] > j[0]) j[1] = j[0]; }
  if (c.tete) pieces.tete = c.tete; if (b) pieces.buste = b;
  for (const [n, j] of [['Gauche', c.G], ['Droit', c.D]] as const) {
    const J = n === 'Gauche' ? 'jambeGauche' : 'jambeDroite';
    pieces[J] = r2(j[0] + p); pieces['tibia' + n] = r2(j[0] - j[1]); pieces['pied' + n] = r2(j[2] ? -1.2 : -j[1]);
  }
  for (const [n, a] of [['Gauche', c.brasG], ['Droit', c.brasD]] as const) { pieces['bras' + n] = r2(a[0] + p + b); pieces['avantBras' + n] = r2(Math.max(0, a[1] - a[0])); }
  const pose: any = { haut: 0, penche: p, pieces }; if (c.cote) pose.cote = c.cote;
  const bas = Math.min(...boudins(pose, 0, 0).map((x) => Math.min(x.a[1], x.b[1]) - x.r));
  pose.haut = r2(-bas + (c.leve ?? 0));
  return pose;
}
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8')), sortie: any[] = [], lignes: string[] = [];
const ecr = (q: any) => `{ haut: ${q.haut}, penche: ${q.penche},${q.cote ? ` cote: ${q.cote},` : ''} pieces: { ${Object.entries(q.pieces).map(([k, v]) => `${k}: ${v}`).join(', ')} } }`;
for (const s of spec) {
  const poser = (q: any) => { q.haut = 0; q.haut = r2(-Math.min(...boudins(q, 0, 0).map((x) => Math.min(x.a[1], x.b[1]) - x.r))); return q; };
  const A = s.A.brut ? poser(s.A.brut) : pantin(s.A), D = s.D.brut ? poser(s.D.brut) : pantin(s.D);
  const ecart = s.ecart ?? r2(s.dz + 0.529 * (Math.sin(A.penche) + Math.sin(D.penche)));
  const pose = { ecart, recul: s.recul ?? 0, attaquant: A, defenseur: D }, sol = rendreSolide(pose as any);
  lignes.push(`            { t: ${s.t}, ecart: ${ecart}, recul: ${s.recul ?? 0}, attaquant: ${ecr(A)},\n              defenseur: ${ecr(D)} },`);
  sortie.push({ t: s.t, brut: [boudins(A, 0, 0), boudins(D, ecart, Math.PI)], solide: [boudins(sol.pose.attaquant, -sol.recule, 0), boudins(sol.pose.defenseur, ecart, Math.PI)], d: [r2(sol.recule), r2(sol.monte), r2(sol.cote)] });
}
writeFileSync('boudins.json', JSON.stringify(sortie)); writeFileSync('lignes.txt', lignes.join('\n') + '\n');
console.log(sortie.map((x) => `${x.t}: recule ${x.d[0]} monte ${x.d[1]} côté ${x.d[2]}`).join('\n'));
