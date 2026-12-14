// Le dessin d'une ville du monde ouvert (Corentin, 10/12/2026 : la carte « USA », New York ; règles :
// src/moteur/ville.ts ; chiffres : REGLES.monde.newYork). Provisoire, en volumes simples, comme l'archipel à ses
// débuts, en attendant les modèles 3D. Appelé par la scène (src/monde/scene.ts) à la place du sol d'une île.
// Une ville, c'est beaucoup de volumes : tout ce qui se répète (immeubles, barrières, marques au sol, arbres) est
// dessiné « en série » (un seul objet pour toute la série), pour rester fluide sur un téléphone.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { resterSurTerrain, surTerre } from '../moteur/relief';
import { aRetrait, largeurTerre, ruesDe, solVille, type Ville } from '../moteur/ville';
import type { Decor } from '../moteur/monde';

/** Ce que la scène prête pour dessiner : la hauteur du sol, de quoi poser un volume, ses matières, le décor planté. */
export interface OutilsVille {
  sol: number; // la hauteur où l'on marche (sans relief)
  haut: (x: number, z: number) => number; // le relief en un point (les buttes du parc)
  ajouter: (o: THREE.Object3D) => void; // dans le décor du lieu (vidé au changement de lieu)
  decor: readonly Decor[]; // les arbres et les lacs (decorDuLieu) : la même liste que celle des collisions
}

const COUL = {
  chaussee: 0x4d525a, trottoir: 0xb8b2a6, parc: 0x5f9e57, butte: 0x86c56a, quai: 0x8d8a84, mur: 0x6f7279, lac: 0x3f8fc4, rive: 0xd9cfa8,
  marque: 0xf2c94c, zebra: 0xe9edf2, orange: 0xf2812e, blanc: 0xf4f6fb, acier: 0x55606e, pierre: 0x9b8f7f, tronc: 0x6b4a2e, toit: 0x3d424b,
  feuilles: [0x3d7f45, 0x4c9550, 0x5aa457],
};

export function dessinerVille(v: Ville, o: OutilsVille) {
  const V = REGLES.monde.newYork, T = v.terrain, M = V.maille, demi = V.largeurRue / 2;
  const xs = T.contour.map(([x]) => x), zs = T.contour.map(([, z]) => z);
  const x0 = Math.floor(Math.min(...xs) / M) * M, x1 = Math.ceil(Math.max(...xs) / M) * M, z0 = Math.floor(Math.min(...zs) / M) * M, z1 = Math.ceil(Math.max(...zs) / M) * M;
  const nx = Math.round((x1 - x0) / M), nz = Math.round((z1 - z0) / M);
  const matiere = (extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...extra });

  // ---------- Le mur du quai : la forme de la côte, du fond de l'eau jusqu'au sol ----------
  {
    const f = new THREE.Shape();
    T.contour.forEach(([x, z], i) => (i ? f.lineTo(x, -z) : f.moveTo(x, -z)));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: o.sol - 0.04, bevelEnabled: false }), matiere({ color: COUL.mur }));
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    o.ajouter(m);
  }

  // ---------- Le sol : un seul maillage en petits carreaux (il se courbe avec le monde en boule) ----------
  // Chaque carreau a sa couleur : chaussée, trottoir, parc, quai. Un coin qui tomberait dans l'eau est ramené sur
  // la côte : le bord du sol suit le quai.
  {
    const coin = (i: number, j: number) => {
      const x = x0 + i * M, z = z0 + j * M, dedans = surTerre(T, x, z), p = dedans ? { x, z } : resterSurTerrain(T, { x, z }, 0);
      return { dedans, x: p.x, z: p.z };
    };
    const coins = Array.from({ length: (nx + 1) * (nz + 1) }, (_, k) => coin(k % (nx + 1), Math.floor(k / (nx + 1))));
    const pos: number[] = [], coul: number[] = [], c = new THREE.Color(), butte = new THREE.Color(COUL.butte);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = coins[j * (nx + 1) + i], b = coins[j * (nx + 1) + i + 1], d = coins[(j + 1) * (nx + 1) + i], e = coins[(j + 1) * (nx + 1) + i + 1];
      if (!a.dedans && !b.dedans && !d.dedans && !e.dedans) continue;
      const cx = x0 + (i + 0.5) * M, cz = z0 + (j + 0.5) * M, quoi = solVille(v, cx, cz, V, true); // Broadway est posé par-dessus, en ruban
      c.set(quoi === 'parc' ? COUL.parc : quoi === 'trottoir' ? COUL.trottoir : quoi === 'chaussee' ? COUL.chaussee : COUL.quai);
      if (quoi === 'parc') c.lerp(butte, Math.min(1, o.haut(cx, cz) / REGLES.monde.relief.colline) * 0.6);
      else if (quoi !== 'trottoir') c.offsetHSL(0, 0, ((i * 7 + j * 13) % 5) * 0.004); // un bitume pas tout à fait uni
      for (const p of [a, d, b, b, d, e]) { pos.push(p.x, o.sol + o.haut(p.x, p.z), p.z); coul.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(coul, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, matiere({ vertexColors: true, roughness: 0.95 }));
    m.receiveShadow = true;
    o.ajouter(m);
  }

  // ---------- Les volumes en série : une liste de boîtes (centre, taille, couleur), dessinées d'un coup ----------
  interface Boite { x: number; y: number; z: number; l: number; h: number; p: number; c: number; a?: number } // a : tournée autour de la verticale
  const HAUT = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const boites: Boite[] = [], plates: Boite[] = []; // `plates` : les marques au sol, sans ombre
  const boite = (x: number, y: number, z: number, l: number, h: number, p: number, c: number, liste = boites, a = 0) => { liste.push({ x, y, z, l, h, p, c, a }); };
  const serie = (liste: Boite[], ombres: boolean, facade?: THREE.Texture) => {
    if (!liste.length) return;
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matiere({ color: 0xffffff, ...(facade ? { map: facade, roughness: 0.8 } : {}) }), liste.length), mx = new THREE.Matrix4(), c = new THREE.Color();
    liste.forEach((b, i) => {
      mx.compose(new THREE.Vector3(b.x, o.sol + b.y + b.h / 2, b.z), q.setFromAxisAngle(HAUT, b.a ?? 0), new THREE.Vector3(b.l, b.h, b.p));
      m.setMatrixAt(i, mx); m.setColorAt(i, c.set(b.c));
    });
    m.castShadow = ombres; m.receiveShadow = true;
    m.frustumCulled = false; // la série couvre toute la ville : elle est toujours dans le champ
    o.ajouter(m);
  };

  // Les immeubles. Un grand immeuble a un étage en retrait ; un gratte-ciel connu a sa flèche.
  // Les fenêtres : un seul carreau dessiné (une fenêtre sombre sur fond clair), répété sur chaque façade ; la couleur
  // de l'immeuble le teinte. Les immeubles sont rangés par nombre d'étages : une série par rangée.
  const carreau = (() => {
    const toile = document.createElement('canvas');
    toile.width = toile.height = 32;
    const g = toile.getContext('2d')!;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 32, 32);
    g.fillStyle = '#5b6f8a'; g.fillRect(8, 6, 16, 19);
    g.fillStyle = '#8fa6c2'; g.fillRect(8, 6, 16, 5);
    const t = new THREE.CanvasTexture(toile);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const ETAGES = [3, 5, 8, 12, 18], rangees = ETAGES.map((): Boite[] => []);
  const facade = (x: number, y: number, z: number, l: number, h: number, p: number, c: number) => {
    const voulu = h / 2.1, rang = ETAGES.reduce((m, e, i) => (Math.abs(e - voulu) < Math.abs(ETAGES[m] - voulu) ? i : m), 0);
    boite(x, y, z, l, h, p, c, rangees[rang]);
  };
  for (const b of v.immeubles) {
    const Q = V.quartiers[b.quartier], c = Q.facades[b.teinte % Q.facades.length];
    if (b.arene) { // l'arène du quartier : un socle de pierre, un bandeau et un toit aux couleurs du quartier, une coupole dorée
      boite(b.x, 0, b.z, b.l, b.h * 0.7, b.p, 0xe6dcc4);
      boite(b.x, b.h * 0.7, b.z, b.l + 0.5, b.h * 0.18, b.p + 0.5, Q.toit);
      boite(b.x, b.h * 0.88, b.z, b.l * 0.72, b.h * 0.3, b.p * 0.72, 0xe6dcc4);
      boite(b.x, b.h * 1.18, b.z, b.l * 0.5, b.h * 0.16, b.p * 0.5, 0xe0b23a);
      for (const sx of [-1, 1]) boite(b.x + sx * (b.l / 2 - 0.5), 0, b.z + b.p / 2 + 0.25, 0.6, b.h * 0.7, 0.5, Q.toit); // les deux piliers de l'entrée
      continue;
    }
    facade(b.x, 0, b.z, b.l, b.h, b.p, b.nom ? 0xd8d2c4 : c);
    boite(b.x, b.h, b.z, b.l + 0.3, 0.35, b.p + 0.3, b.nom ? COUL.toit : Q.toit); // la corniche, aux couleurs du quartier
    const RT = REGLES.monde.newYork.retrait;
    if (aRetrait(b)) { facade(b.x, b.h + RT.corniche, b.z, b.l * RT.part, b.h * RT.haut, b.p * RT.part, b.nom ? 0xc9c2b2 : c); boite(b.x, b.h * (1 + RT.haut) + RT.corniche, b.z, b.l * RT.part + 0.2, RT.chapeau, b.p * RT.part + 0.2, b.nom ? COUL.toit : Q.toit); }
    if (b.fleche) {
      boite(b.x, b.h * 1.22 + 0.35, b.z, b.l * 0.3, b.fleche * 0.45, b.l * 0.3, 0xc9c2b2);
      boite(b.x, b.h * 1.22 + 0.35 + b.fleche * 0.45, b.z, 0.35, b.fleche * 0.55, 0.35, COUL.acier);
    }
  }

  // Les marques au sol : une ligne jaune en pointillé au milieu de chaque avenue et de chaque rue, et un passage
  // piéton à chaque carrefour.
  const rues = ruesDe();
  const chaussee = (x: number, z: number) => solVille(v, x, z, V, true) === 'chaussee';
  // Broadway : un ruban de bitume posé en diagonale par-dessus le quadrillage (en petits tronçons), sa ligne jaune.
  {
    const pos: number[] = [], idx: number[] = [];
    let n0 = 0;
    v.diagonale.slice(1).forEach(([bx, bz], i) => {
      const [ax, az] = v.diagonale[i], long = Math.hypot(bx - ax, bz - az), n = Math.ceil(long / 1.5), ux = (bx - ax) / long, uz = (bz - az) / long;
      for (let k = 0; k <= n; k++) {
        const x = ax + ux * long * (k / n), z = az + uz * long * (k / n);
        pos.push(x - uz * demi, o.sol + 0.012, z + ux * demi, x + uz * demi, o.sol + 0.012, z - ux * demi);
        if (k < n) idx.push(n0 + k * 2, n0 + k * 2 + 2, n0 + k * 2 + 1, n0 + k * 2 + 1, n0 + k * 2 + 2, n0 + k * 2 + 3);
      }
      n0 += (n + 1) * 2;
      for (let d = 2; d < long; d += 4.5) {
        const x = ax + ux * d, z = az + uz * d;
        if (!chaussee(x, z)) boite(x, 0.008, z, 0.18, 0.02, 2.2, COUL.marque, plates, Math.atan2(ux, uz));
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (g.getAttribute('normal').getY(0) < 0) { g.setIndex(idx.reverse()); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, matiere({ color: COUL.chaussee, roughness: 0.95 }));
    m.receiveShadow = true;
    o.ajouter(m);
  }
  for (const a of V.avenues) for (let z = z0 + 1.5; z < z1; z += 4.5) if (chaussee(a, z) && !rues.some((r) => Math.abs(r - z) < demi + 0.5)) boite(a, 0.005, z, 0.18, 0.02, 2.2, COUL.marque, plates);
  for (const r of rues) for (let x = x0 + 1.5; x < x1; x += 4.5) if (chaussee(x, r) && !V.avenues.some((a) => Math.abs(a - x) < demi + 0.5)) boite(x, 0.005, r, 2.2, 0.02, 0.18, COUL.marque, plates);
  for (const r of rues) for (const a of V.avenues) {
    if (!chaussee(a, r) || r < V.barriere.z) continue;
    for (const k of [-1, 1]) for (let t = -2.25; t <= 2.25; t += 0.9) {
      if (chaussee(a + t, r + k * (demi + 0.9))) boite(a + t, 0.005, r + k * (demi + 0.9), 0.45, 0.02, 1.2, COUL.zebra, plates);
      if (chaussee(a + k * (demi + 0.9), r + t)) boite(a + k * (demi + 0.9), 0.005, r + t, 1.2, 0.02, 0.45, COUL.zebra, plates);
    }
  }

  // Une barrière de chantier : des blocs de béton rayés orange et blanc, bout à bout, de (xa, za) à (xb, zb).
  const barrage = (xa: number, za: number, xb: number, zb: number) => {
    const long = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(long / 1.5)), lx = Math.abs(xb - xa) >= Math.abs(zb - za);
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n;
      boite(xa + (xb - xa) * f, 0, za + (zb - za) * f, lx ? long / n - 0.08 : 0.5, 0.95, lx ? 0.5 : long / n - 0.08, i % 2 ? COUL.blanc : COUL.orange);
    }
  };
  // Un panneau « route barrée » : deux poteaux, une planche orange, une bande blanche (le texte viendra avec les images).
  const panneau = (x: number, z: number, large: number, lx: boolean) => {
    for (const k of [-1, 1]) boite(x + (lx ? k * large / 2 : 0), 0, z + (lx ? 0 : k * large / 2), 0.2, 3.2, 0.2, COUL.acier);
    boite(x, 2, z, lx ? large + 0.4 : 0.14, 1.1, lx ? 0.14 : large + 0.4, COUL.orange);
    boite(x, 2.4, z, lx ? large - 0.4 : 0.18, 0.28, lx ? 0.18 : large - 0.4, COUL.blanc);
  };

  // L'autoroute barrée du nord : une barrière d'un bord à l'autre, un grand panneau au bout de chaque avenue, et
  // derrière, la voie rapide surélevée sur ses piles.
  {
    const B = v.barriere, t = largeurTerre(T.contour, B.z)!;
    barrage(t[0], B.z, t[1], B.z);
    for (const a of V.avenues) if (a > t[0] + 3 && a < t[1] - 3) panneau(a, B.z + 1.2, 4.4, true);
    for (let x = Math.ceil(t[0] / 6) * 6; x < t[1]; x += 6) {
      boite(x, 0, B.z - 4, 1, 4.2, 1, COUL.pierre);
      boite(x, 4.2, B.z - 4, 6.05, 0.7, 5, COUL.mur);
      boite(x, 4.9, B.z - 6.4, 6.05, 0.6, 0.25, COUL.acier);
      boite(x, 4.9, B.z - 1.6, 6.05, 0.6, 0.25, COUL.acier);
    }
  }
  // Les ponts de l'East River : barrés à l'entrée. Le tablier part vers l'autre rive, en petits tronçons (il se
  // courbe avec le monde) ; deux grandes piles de pierre.
  for (const p of v.ponts) {
    panneau(p.x - V.barrage.pont - 1.2, p.z, 4.4, false);
    for (let d = 0; d < 75; d += 5) {
      boite(p.x + d + 2.5, 0.25, p.z, 5.05, 0.5, V.largeurRue + 1, COUL.mur);
      for (const k of [-1, 1]) boite(p.x + d + 2.5, 0.75, p.z + k * (demi + 0.35), 5.05, 0.7, 0.2, COUL.acier);
    }
    for (const d of [20, 55]) {
      for (const k of [-1, 1]) boite(p.x + d, -0.8, p.z + k * (demi + 1.2), 2.2, 17, 1.6, COUL.pierre);
      boite(p.x + d, 13.5, p.z, 2.2, 2.6, V.largeurRue + 4, COUL.pierre);
    }
  }
  // Les tunnels sous l'Hudson : une entrée de béton, fermée par une barrière.
  for (const p of v.tunnels) {
    panneau(p.x + V.barrage.tunnel + 1.2, p.z, 4.4, false);
    for (const k of [-1, 1]) boite(p.x + 1, 0, p.z + k * (demi + 0.5), 2, 4.2, 1, COUL.mur);
    boite(p.x + 1, 3.4, p.z, 2, 1.4, V.largeurRue + 2, COUL.mur);
    boite(p.x + 0.7, 0, p.z, 1.2, 3.4, V.largeurRue, 0x20242c);
  }
  for (const b of v.barrages) barrage(b.face, b.z - b.p / 2, b.face, b.z + b.p / 2);
  serie(boites, true);
  serie(plates, false);
  rangees.forEach((liste, i) => { const t = carreau.clone(); t.repeat.set(3, ETAGES[i]); t.needsUpdate = true; serie(liste, true, t); });

  // ---------- Les lacs : un rond d'eau et sa rive claire ----------
  for (const l of o.decor.filter((d) => d.type === 'lac')) {
    for (const [r, c, y] of [[l.r, COUL.rive, 0.02], [l.r - 0.7, COUL.lac, 0.035]] as const) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0, r, 36, Math.max(2, Math.ceil(r / 2))), matiere({ color: c, roughness: c === COUL.lac ? 0.25 : 0.9 }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(l.x, o.sol + y, l.z);
      m.receiveShadow = true;
      o.ajouter(m);
    }
  }

  // ---------- Les arbres des parcs : des feuillus (pas de palmier à New York), en série eux aussi ----------
  const arbres = o.decor.filter((d) => d.essence === 'feuillu');
  if (arbres.length) {
    const troncs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 1, 6), matiere({ color: COUL.tronc }), arbres.length);
    const ramures = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), matiere({ color: 0xffffff }), arbres.length * 2);
    const mx = new THREE.Matrix4(), c = new THREE.Color();
    arbres.forEach((a, i) => {
      const y = o.sol + o.haut(a.x, a.z), tronc = a.haut * 0.5;
      mx.makeScale(1, tronc, 1).setPosition(a.x, y + tronc / 2, a.z);
      troncs.setMatrixAt(i, mx);
      mx.makeScale(a.taille, a.taille * 0.85, a.taille).setPosition(a.x, y + tronc + a.taille * 0.45, a.z);
      ramures.setMatrixAt(i * 2, mx); ramures.setColorAt(i * 2, c.set(COUL.feuilles[i % 3]));
      mx.makeScale(a.taille * 0.65, a.taille * 0.6, a.taille * 0.65).setPosition(a.x + 0.4, y + a.haut * 0.5 + a.taille * 1.05, a.z - 0.3);
      ramures.setMatrixAt(i * 2 + 1, mx); ramures.setColorAt(i * 2 + 1, c.set(COUL.feuilles[(i + 1) % 3]));
    });
    for (const m of [troncs, ramures]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; o.ajouter(m); }
  }
}
