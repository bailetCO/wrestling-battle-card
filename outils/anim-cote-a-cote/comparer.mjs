// WBC-ANIM : compare les états du combat relevés par filmer.mjs dans deux passages (sans et avec l'animation calculée). À chaque
// instant de la séquence relevé dans les deux, l'empreinte de l'état doit être la même : le combat est identique au bit près.
// Avec deux passages FIXE=1, il compare aussi tout ce qui a été envoyé à la carte graphique (`--dessins` : une différence est une erreur).
import { existsSync, readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2).filter((x) => !x.startsWith('--')), exige = process.argv.includes('--dessins');
const compare = (nom, fichier) => {
  const a = JSON.parse(readFileSync(`${A}/${fichier}`)), b = JSON.parse(readFileSync(`${B}/${fichier}`));
  const communs = Object.keys(a).filter((t) => t in b), differents = communs.filter((t) => a[t] !== b[t]).sort((x, y) => x - y);
  console.log(`${nom} : ${Object.keys(a).length} et ${Object.keys(b).length} instants ; en commun : ${communs.length} ; différents : ${differents.length}${differents.length ? ` (premier : ${differents[0]} s)` : ''}`);
  return communs.length > 0 && !differents.length;
};
const etats = compare('État du combat', 'etats.json'), dessins = [A, B].every((x) => existsSync(`${x}/dessins.json`)) ? compare('Dessins', 'dessins.json') : !exige;
process.exit(etats && (dessins || !exige) ? 0 : 1);
