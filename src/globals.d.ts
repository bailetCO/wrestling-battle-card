// Numéro de la construction du jeu, écrit par Vite (voir vite.config.ts).
declare const __BUILD__: string;
// Version du jeu : 'normal' (pour tous) ou 'test' (adresse …/test/, réservée à l'administrateur).
declare const __CANAL__: string;
// Un modèle 3D rangé dans le jeu (texte en base 64), voir src/monde/modeles.ts.
declare module '*.glb?inline' { const contenu: string; export default contenu; }
