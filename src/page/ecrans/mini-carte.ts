// La mini-carte ronde du monde (Corentin, 09/12/2026) : un dessin simple du lieu autour du joueur. La mer, le sol,
// les chemins, les bâtiments, et en orange les endroits « à faire ». Règle du placement : pointMiniCarte (moteur).
import { REGLES } from '../../moteur/config';
import { directionMiniCarte, pointMiniCarte, type Lieu, type Position } from '../../moteur/monde';

export function dessinerMiniCarte(toile: HTMLCanvasElement, lieu: Lieu, joueur: Position & { angle?: number }, aFaire: ReadonlySet<string>, caches: ReadonlySet<string>, nuit: boolean, principale: string | null = null) {
  const g = toile.getContext('2d');
  if (!g) return;
  const M = REGLES.monde.miniCarte, T = toile.width, k = T / 2 / M.rayon;
  const pt = (p: Position) => pointMiniCarte(joueur, p, M.rayon, T);
  g.clearRect(0, 0, T, T);
  g.save();
  g.beginPath(); g.arc(T / 2, T / 2, T / 2, 0, Math.PI * 2); g.clip();
  g.fillStyle = nuit ? '#0b2a52' : '#1f7fa6'; g.fillRect(0, 0, T, T); // la mer
  // Le sol : une salle (rectangle), sinon l'île (disque).
  const centre = { x: T / 2 - joueur.x * k, y: T / 2 - joueur.z * k };
  if (lieu.limite) { g.fillStyle = nuit ? '#5b4a36' : '#b08a5a'; g.fillRect(centre.x - lieu.limite.l / 2 * k, centre.y - lieu.limite.p / 2 * k, lieu.limite.l * k, lieu.limite.p * k); }
  else {
    // L'île : sa vraie côte (une plage, puis l'herbe) ; sans relief connu, un disque.
    const cote = lieu.terrain?.contour, tracer = () => { g.beginPath(); cote!.forEach(([x, z], i) => { const X = centre.x + x * k, Y = centre.y + z * k; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); };
    const v = lieu.ville;
    g.fillStyle = v ? (nuit ? '#333945' : '#59606d') : nuit ? '#27543a' : '#4f8a5b';
    if (v && cote?.length) { // une ville : l'asphalte, les pâtés de maisons, le grand parc, ses lacs, la diagonale
      tracer(); g.fill();
      const rect = (r: { x1: number; x2: number; z1: number; z2: number }, c: string) => { g.fillStyle = c; g.fillRect(centre.x + r.x1 * k, centre.y + r.z1 * k, (r.x2 - r.x1) * k, (r.z2 - r.z1) * k); };
      const R = M.rayon + 20;
      for (const p of v.pates) if (p.x2 > joueur.x - R && p.x1 < joueur.x + R && p.z2 > joueur.z - R && p.z1 < joueur.z + R) rect(p, p.arene ? (nuit ? '#a8842a' : '#e0b23a') : p.square ? (nuit ? '#2f5a3c' : '#5f9a63') : nuit ? '#6f6a60' : '#cfc4b0');
      rect(v.parc, nuit ? '#27543a' : '#4f8a5b');
      g.fillStyle = nuit ? '#0b2a52' : '#1f7fa6';
      for (const l of v.lacs) { g.beginPath(); g.arc(centre.x + l.x * k, centre.y + l.z * k, l.r * k, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = nuit ? '#8d8268' : '#e9dfc8'; g.lineWidth = Math.max(2, 3 * k); g.beginPath();
      v.diagonale.forEach(([x, z], i) => { const X = centre.x + x * k, Y = centre.y + z * k; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
      g.stroke();
    } else if (cote?.length) { tracer(); g.strokeStyle = nuit ? '#8d8268' : '#e8d39b'; g.lineWidth = 2.5 * k; g.lineJoin = 'round'; g.stroke(); g.fill(); }
    else { g.beginPath(); g.arc(centre.x, centre.y, REGLES.monde.rayonIle * k, 0, Math.PI * 2); g.fill(); }
  }
  g.strokeStyle = nuit ? '#8d8268' : '#cdb991'; g.lineWidth = Math.max(2, 1.6 * k); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const chemin of lieu.chemins ?? []) {
    g.beginPath();
    chemin.forEach(([x, z], i) => { const X = centre.x + x * k, Y = centre.y + z * k; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
    g.stroke();
  }
  const visibles = lieu.objets.filter((o) => !o.trouvaille && !caches.has(o.id));
  for (const o of visibles) {
    if (aFaire.has(o.id) || o.id === principale) continue;
    const X = centre.x + o.x * k, Y = centre.y + o.z * k;
    if (o.dialogue && !o.objet) { g.fillStyle = '#eef2f8'; g.beginPath(); g.arc(X, Y, T * 0.016, 0, Math.PI * 2); g.fill(); } // un personnage
    else { const l = Math.max(o.l * k, T * 0.035), p = Math.max(o.p * k, T * 0.035); g.fillStyle = o.interieur || o.sortie ? '#e8b64c' : '#7a5a3e'; g.fillRect(X - l / 2, Y - p / 2, l, p); }
  }
  g.restore();
  // Les endroits « à faire » : en orange, ramenés sur le bord quand ils sont loin.
  for (const o of visibles) {
    if (!aFaire.has(o.id)) continue;
    const q = pt(o.porte), r = T * 0.045, m = r + 2, d = Math.hypot(q.x - T / 2, q.y - T / 2), f = d > T / 2 - m ? (T / 2 - m) / d : 1;
    g.fillStyle = '#f2a33a'; g.strokeStyle = '#fff'; g.lineWidth = T * 0.012;
    g.beginPath(); g.arc(T / 2 + (q.x - T / 2) * f, T / 2 + (q.y - T / 2) * f, r, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  // La mission principale (guidage du 12/12/2026) : un point doré plus grand, ramené sur le bord quand il est loin.
  const but = principale ? visibles.find((o) => o.id === principale) : undefined;
  if (but) {
    const q = pt(but.porte), r = T * 0.06, m = r + 2, d = Math.hypot(q.x - T / 2, q.y - T / 2), f = d > T / 2 - m ? (T / 2 - m) / d : 1;
    g.fillStyle = '#ffd34d'; g.strokeStyle = '#061127'; g.lineWidth = T * 0.014;
    g.beginPath(); g.arc(T / 2 + (q.x - T / 2) * f, T / 2 + (q.y - T / 2) * f, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#061127'; g.font = `900 ${Math.round(r * 1.5)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('!', T / 2 + (q.x - T / 2) * f, T / 2 + (q.y - T / 2) * f + r * 0.08);
  }
  // Le joueur, au centre, avec la mini-flèche qui montre où son personnage regarde.
  g.fillStyle = '#fff'; g.strokeStyle = '#061127'; g.lineWidth = T * 0.015; g.lineJoin = 'round';
  if (joueur.angle !== undefined) {
    const d = directionMiniCarte(joueur.angle), c = T / 2, pointe = T * 0.15, base = T * 0.045, large = T * 0.06;
    g.fillStyle = '#f2a33a';
    g.beginPath(); g.moveTo(c + d.x * pointe, c + d.y * pointe);
    g.lineTo(c + d.x * base - d.y * large, c + d.y * base + d.x * large); g.lineTo(c + d.x * base + d.y * large, c + d.y * base - d.x * large);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff';
  }
  g.beginPath(); g.arc(T / 2, T / 2, T * 0.05, 0, Math.PI * 2); g.fill(); g.stroke();
}
