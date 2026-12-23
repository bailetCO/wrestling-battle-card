// WBC-11 (gel de départ du Tapis Libre, 22/12/2026) : la sonde du dessin, pour `TRACE=1` de ./mesurer.mjs.
// Posée dans la page avant le jeu (Playwright `addInitScript`), elle note, image par image, le temps passé dans le jeu (les
// rappels de `requestAnimationFrame`) et dans les appels WebGL qui coûtent (préparation des programmes de dessin, envoi des
// textures et des formes, dessins). Elle ne change rien au jeu ; seul l'outil de mesure la pose. `window.__sondeGL.bilan()`
// rend les images lentes, les appels lents et les repères `wbc:` (performance.mark) du jeu.

/** Le code posé dans la page (une fonction sans dépendance : Playwright l'envoie telle quelle). */
export function sondeGL() {
  const NOMS = ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog',
    'useProgram', 'getUniformLocation', 'getActiveUniform', 'getActiveAttrib', 'getAttribLocation', 'texImage2D', 'texSubImage2D',
    'texStorage2D', 'texImage3D', 'texSubImage3D', 'generateMipmap', 'bufferData', 'bufferSubData', 'drawElements', 'drawArrays',
    'drawElementsInstanced', 'drawArraysInstanced', 'readPixels', 'clear', 'renderbufferStorage', 'renderbufferStorageMultisample',
    'blitFramebuffer', 'framebufferTexture2D', 'finish', 'flush', 'getError', 'getExtension', 'getParameter'];
  const now = () => performance.now();
  /** Les images, par horodatage de `requestAnimationFrame` (plusieurs rappels peuvent partager la même image). */
  const images = new Map();
  const S = { image: null, hors: { glMs: 0, gl: {} }, lents: [], programmes: [] };
  const noter = (b, nom, ms) => { b.glMs += ms; const x = b.gl[nom] ?? (b.gl[nom] = [0, 0]); x[0]++; x[1] += ms; };
  for (const proto of [window.WebGLRenderingContext?.prototype, window.WebGL2RenderingContext?.prototype]) {
    if (!proto) continue;
    for (const nom of NOMS) {
      const f = proto[nom];
      if (typeof f !== 'function') continue;
      proto[nom] = function (...a) {
        const t0 = now();
        try { return f.apply(this, a); } finally {
          const ms = now() - t0;
          noter(S.image ?? S.hors, nom, ms);
          if (nom === 'linkProgram') S.programmes.push(t0);
          if (ms > 4 && S.lents.length < 400) S.lents.push({ t: t0, nom, ms });
        }
      };
    }
  }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((ts) => {
    let im = images.get(ts);
    if (!im) { im = { ts, debut: now(), js: 0, glMs: 0, gl: {} }; images.set(ts, im); }
    const t0 = now(), avant = S.image; S.image = im;
    try { cb(ts); } finally { im.js += now() - t0; S.image = avant; }
  });
  window.__sondeGL = {
    bilan: () => {
      const liste = [...images.values()].sort((a, b) => a.ts - b.ts);
      liste.forEach((im, i) => { im.ecart = i ? im.ts - liste[i - 1].ts : 0; });
      const marques = performance.getEntriesByType('mark').filter((m) => m.name.startsWith('wbc:')).map((m) => ({ nom: m.name, t: m.startTime }));
      return { marques, images: liste.filter((im) => im.ecart > 40 || im.js > 25), nbImages: liste.length, hors: S.hors, lents: S.lents, programmes: S.programmes };
    },
  };
}

/** Le rapport lisible d'un bilan de la sonde, les temps comptés depuis le repère `depuis` (la première image de la garde). */
export function texteSonde(b, depuis = 'wbc:tapis-garde') {
  const ref = b.marques.find((m) => m.nom === depuis)?.t ?? 0, r = (t) => `${((t - ref) / 1000).toFixed(3)} s`;
  const top = (gl, n = 6) => Object.entries(gl).sort((x, y) => y[1][1] - x[1][1]).slice(0, n).map(([k, [c, ms]]) => `${k} ×${c} ${ms.toFixed(1)} ms`).join(' · ');
  const lignes = [`Sonde du dessin (WBC-11) · temps depuis « ${depuis} » · ${b.nbImages} images notées`, '', 'Repères du jeu :'];
  for (const m of b.marques) lignes.push(`  ${m.nom.padEnd(28)} ${r(m.t)}`);
  const apres = b.programmes.filter((t) => t >= ref).length;
  lignes.push('', `Programmes de dessin préparés (linkProgram) : ${b.programmes.length} en tout, ${apres} après le repère`);
  if (b.programmes.length) lignes.push(`  le dernier à ${r(Math.max(...b.programmes))}`);
  lignes.push('', 'Images lentes (écart avec la précédente > 40 ms, ou jeu > 25 ms) :');
  for (const im of b.images) lignes.push(`  ${r(im.ts)} · écart ${im.ecart.toFixed(0)} ms · jeu ${im.js.toFixed(1)} ms · WebGL ${im.glMs.toFixed(1)} ms · ${top(im.gl)}`);
  lignes.push('', `Hors des images : WebGL ${b.hors.glMs.toFixed(1)} ms · ${top(b.hors.gl)}`, '', 'Appels WebGL de plus de 4 ms :');
  for (const x of b.lents.slice(0, 60)) lignes.push(`  ${r(x.t)} · ${x.nom} ${x.ms.toFixed(1)} ms`);
  return lignes.join('\n');
}
