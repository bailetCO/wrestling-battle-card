// WBC-ANIM : compare les états du combat relevés par filmer.mjs dans deux passages (sans et avec l'animation calculée). À chaque
// instant de la séquence relevé dans les deux, l'empreinte de l'état doit être la même : le combat est identique au bit près.
import { readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2), a = JSON.parse(readFileSync(`${A}/etats.json`)), b = JSON.parse(readFileSync(`${B}/etats.json`));
const communs = Object.keys(a).filter((t) => t in b), differents = communs.filter((t) => a[t] !== b[t]);
console.log(`Instants : ${Object.keys(a).length} et ${Object.keys(b).length} ; en commun : ${communs.length} ; différents : ${differents.length}${differents.length ? ` (premier : ${differents.sort((x, y) => x - y)[0]} s)` : ''}`);
process.exit(differents.length || !communs.length ? 1 : 0);
