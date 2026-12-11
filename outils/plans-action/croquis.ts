// Du croquis (angles vus de profil) aux réglages du jeu, avec les pieds posés au sol ; sort les lignes de config et les boudins.
// Jambe : [cuisse, tibia, pointe du pied ?, écart sur le côté]. « sol » à la place du tibia ou de l'écart : calculé pour que le
// pied touche le sol, d'après la hauteur que donne l'autre jambe. Bras : [bras, avant-bras, écart]. `tourne`, `cote`, `leve`.
import { readFileSync, writeFileSync } from 'fs';
import { boudins, rendreSolide } from '../../src/moteur/corps-solides';
const r2 = (x: number) => Math.round(x * 100) / 100;
const plusBasDe = (pose: any, noms?: RegExp) => Math.min(...boudins(pose, 0, 0).filter((x) => !noms || noms.test(x.nom)).map((x) => Math.min(x.a[1], x.b[1]) - x.r));
function pantin(c: any) {
  const p = c.dos, b = c.buste ?? 0, pieces: Record<string, number> = {};
  if (c.tete) pieces.tete = c.tete; if (b) pieces.buste = b;
  const jambe = (n: 'Gauche' | 'Droit', j: any[]) => {
    const J = n === 'Gauche' ? 'Gauche' : 'Droite';
    pieces['jambe' + J] = r2(j[0] + p); pieces['tibia' + n] = r2(j[0] - j[1]); pieces['pied' + n] = r2(j[2] ? -1.2 : -j[1]);
    if (j[3]) pieces['ecarteJambe' + J] = r2(j[3]); else delete pieces['ecarteJambe' + J];
  };
  for (const [n, a] of [['Gauche', c.brasG], ['Droit', c.brasD]] as const) { pieces['bras' + n] = r2(a[0] + p + b); pieces['avantBras' + n] = r2(Math.max(0, a[1] - a[0])); if (a[2]) pieces['ecarteBras' + n] = a[2]; }
  const pose: any = { haut: 0, penche: p, pieces }; if (c.cote) pose.cote = c.cote; if (c.tourne) pose.tourne = c.tourne;
  const cotes = [['Gauche', c.G], ['Droit', c.D]] as const, libre = (j: any[]) => j[1] === 'sol' || j[3] === 'sol';
  for (const [n, j] of cotes) if (!libre(j)) jambe(n, j);
  for (const [n, j] of cotes) if (libre(j)) jambe(n, [j[0], j[0], j[2], 0]); // provisoire, jambe droite
  const appuis = cotes.filter(([, j]) => !libre(j)).map(([n]) => n).join('|');
  pose.haut = -plusBasDe(pose, new RegExp(`^(cuisse|tibia|pied)(${appuis})`));
  for (const [n, j] of cotes) if (libre(j)) {
    let mieux = Infinity, choix = [...j];
    for (let v = 0; v <= 2.4; v += 0.01) {
      const essai = j[1] === 'sol' ? [j[0], j[0] - v, j[2], j[3] ?? 0] : [j[0], j[1], j[2], v > 1.4 ? 1.4 : v];
      jambe(n, essai); const h = Math.abs(pose.haut + plusBasDe({ ...pose, haut: 0 }, new RegExp(`^(tibia|pied)${n}`)));
      if (h < mieux - 1e-6) { mieux = h; choix = essai; }
    }
    jambe(n, choix);
  }
  pose.haut = r2(-plusBasDe({ ...pose, haut: 0 }) + (c.leve ?? 0));
  return pose;
}
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8')), sortie: any[] = [], lignes: string[] = [];
const ecr = (q: any) => `{ haut: ${q.haut}, penche: ${q.penche},${q.tourne ? ` tourne: ${q.tourne},` : ''}${q.cote ? ` cote: ${q.cote},` : ''} pieces: { ${Object.entries(q.pieces).map(([k, v]) => `${k}: ${v}`).join(', ')} } }`;
for (const s of spec) {
  const poser = (q: any) => { q.haut = 0; q.haut = r2(-plusBasDe(q)); return q; };
  const A = s.A.brut ? poser(s.A.brut) : pantin(s.A), D = s.D.brut ? poser(s.D.brut) : pantin(s.D);
  const ecart = s.ecart ?? r2(s.dz + 0.529 * (Math.sin(A.penche) + Math.sin(D.penche)));
  const pose = { ecart, recul: s.recul ?? 0, attaquant: A, defenseur: D }, sol = rendreSolide(pose as any);
  lignes.push(`            { t: ${s.t}, ecart: ${ecart}, recul: ${s.recul ?? 0}, attaquant: ${ecr(A)},\n              defenseur: ${ecr(D)} },`);
  sortie.push({ t: s.t, brut: [boudins(A, 0, 0), boudins(D, ecart, Math.PI)], solide: [boudins(sol.pose.attaquant, -sol.recule, 0), boudins(sol.pose.defenseur, ecart, Math.PI)], d: [r2(sol.recule), r2(sol.monte), r2(sol.cote)] });
}
writeFileSync('boudins.json', JSON.stringify(sortie)); writeFileSync('lignes.txt', lignes.join('\n') + '\n');
console.log(sortie.map((x) => `${x.t}: recule ${x.d[0]} monte ${x.d[1]} côté ${x.d[2]}`).join('\n'));
