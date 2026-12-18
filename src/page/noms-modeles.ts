// Les modèles 3D rangés dans le jeu, connus sans charger la 3D (même liste que NOMS_MODELES de src/monde/modeles.ts) :
// l'écran « Mon lutteur » ne propose que les skins dont le modèle existe (src/moteur/skins.ts).
const FICHIERS = import.meta.glob<string>('../monde/modeles/*.glb', { query: '?inline', import: 'default' });
export const NOMS_MODELES_JEU: readonly string[] = Object.keys(FICHIERS).map((f) => f.slice(f.lastIndexOf('/') + 1, -'.glb'.length));
