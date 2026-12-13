// Mesure un GLB sans le charger : lit son JSON. Usage : node mesurer.mjs a.glb b.glb
import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const b = fs.readFileSync(f);
  const lj = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + lj).toString('utf8'));
  let tri = 0, sommets = 0;
  for (const m of j.meshes || []) for (const p of m.primitives) {
    const n = p.indices !== undefined ? j.accessors[p.indices].count : j.accessors[p.attributes.POSITION].count;
    tri += n / 3; sommets += j.accessors[p.attributes.POSITION].count;
  }
  const imgs = (j.images || []).map((i) => {
    const v = j.bufferViews[i.bufferView]; const o0 = 20 + lj + 8 + (v.byteOffset || 0); const d = b.subarray(o0, o0 + v.byteLength);
    let dim = '?';
    if (i.mimeType === 'image/png') dim = d.readUInt32BE(16) + 'x' + d.readUInt32BE(20);
    else if (i.mimeType === 'image/jpeg') { let o = 2; while (o < d.length) { const mk = d[o + 1]; const l = d.readUInt16BE(o + 2); if (mk >= 0xc0 && mk <= 0xc3) { dim = d.readUInt16BE(o + 7) + 'x' + d.readUInt16BE(o + 5); break; } o += 2 + l; } }
    return i.mimeType + ' ' + dim + ' ' + (v.byteLength / 1024).toFixed(0) + 'Ko';
  });
  const mats = (j.materials || []).map((m) => ({ n: m.name, tex: !!m.pbrMetallicRoughness?.baseColorTexture, r: m.pbrMetallicRoughness?.roughnessFactor, me: m.pbrMetallicRoughness?.metallicFactor, alpha: m.alphaMode, ds: m.doubleSided }));
  const p0 = j.meshes?.[0]?.primitives?.[0];
  console.log('==', f.split('/').pop(), (b.length / 1024).toFixed(0) + ' Ko');
  console.log(' triangles', tri, 'sommets', sommets, 'maillages', (j.meshes || []).length, 'primitives', (j.meshes || []).reduce((s, m) => s + m.primitives.length, 0));
  console.log(' noeuds', (j.nodes || []).map((n) => n.name).join(', ').slice(0, 300));
  console.log(' materiaux', mats.length, 'avec texture', mats.filter((m) => m.tex).length, 'rugosite', [...new Set(mats.map((m) => m.r))].join('/'), 'metal', [...new Set(mats.map((m) => m.me))].join('/'), 'alpha', [...new Set(mats.map((m) => m.alpha))].join('/'), 'doubleFace', mats.filter((m) => m.ds).length);
  console.log(' images', imgs.join(' ; ') || 'aucune', '| textures', (j.textures || []).length, '| samplers', JSON.stringify(j.samplers || []));
  console.log(' squelette', (j.skins || []).length, 'animations', (j.animations || []).length, 'extensions', (j.extensionsUsed || []).join(',') || 'aucune', 'lumieres', j.extensions?.KHR_lights_punctual?.lights?.length || 0, 'cameras', (j.cameras || []).length);
  console.log(' attributs', Object.keys(p0?.attributes || {}).join(','), '| generateur', j.asset?.generator);
  const octets = { geometrie: 0, images: 0 };
  (j.bufferViews || []).forEach((v, k) => { if ((j.images || []).some((i) => i.bufferView === k)) octets.images += v.byteLength; else octets.geometrie += v.byteLength; });
  console.log(' poids geometrie', (octets.geometrie / 1024).toFixed(0), 'Ko ; images', (octets.images / 1024).toFixed(0), 'Ko ; json', (lj / 1024).toFixed(0), 'Ko');
}
