// WBC-07 (Corentin, 22/12/2026, choix a) : « Combat entre amis » montre d'abord les salles entre amis, le classé tout en bas.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const amis = readFileSync(new URL('../src/page/ecrans/amis.ts', import.meta.url), 'utf8');
// L'écran principal (pas la page « version ouverte à tous ») : de son gabarit jusqu'au bouton du tuto.
const second = amis.indexOf('<main class="amis">', amis.indexOf('<main class="amis">') + 1);
const ecran = amis.slice(second, amis.indexOf("${boutonTuto('amis')}", second));
const place = (motif: string) => { const i = ecran.indexOf(motif); assert.ok(i >= 0, `absent : ${motif}`); return i; };

describe('WBC-07 : l’ordre de « Combat entre amis »', () => {
  it('le tapis à deux, puis rejoindre avec un code, puis les cartes entre amis, puis le classé', () => {
    const tapis = place('data-tapis-deux'), rejoindre = place('<form class="rejoindre">'), cartes = place('data-creer="collection"'), classe = place('<section class="bloc trouver">');
    assert.ok(tapis < rejoindre, 'le tapis à deux avant « Rejoindre »');
    assert.ok(rejoindre < cartes, '« Rejoindre » avant les cartes entre amis');
    assert.ok(cartes < classe, 'le classé en dernier');
  });
  it('rien n’est supprimé : le classé sur le tapis et aux cartes restent sur l’écran', () => {
    place('data-chercher-tapis'); place('data-chercher>');
  });
  it('le formulaire « Rejoindre » est visé par sa classe (l’ordre des blocs peut changer sans casser le code)', () => {
    assert.match(amis, /app\.querySelector\('form\.rejoindre'\)!\.addEventListener\('submit'/);
  });
});
