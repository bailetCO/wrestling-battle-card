// L'écran « Connexion… » d'une salle entre amis (test joueur du 21/12/2026) : jamais d'impasse.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { doitDessinerSalle, htmlConnexion, oublierAffichageSalle, type AffichageSalle } from '../src/page/ecrans/connexion-salle';

const amis = readFileSync(new URL('../src/page/ecrans/amis.ts', import.meta.url), 'utf8');
/** Le corps d'une fonction d'amis.ts, de sa déclaration à la suivante. */
const corps = (nom: string) => { const i = amis.indexOf(`export async function ${nom}(`) >= 0 ? amis.indexOf(`export async function ${nom}(`) : amis.indexOf(`export function ${nom}(`); assert.ok(i >= 0, nom); const j = amis.indexOf('\nexport ', i + 10); return amis.slice(i, j < 0 ? undefined : j); };

describe('Salle entre amis : la page utilise bien ces règles (relecture du 21/12/2026)', () => {
  it('connecter repart d’un affichage de salle neuf', () => {
    assert.match(corps('connecter'), /oublierAffichageSalle\(S\)/);
  });
  it('rafraichirLigne décide du dessin de la salle avec doitDessinerSalle', () => {
    assert.match(corps('rafraichirLigne'), /doitDessinerSalle\(sig, S\)/);
    assert.doesNotMatch(corps('rafraichirLigne'), /sig !== S\.signatureSalle/);
  });
  it('l’écran « Connexion… » de connecter a son bouton de sortie branché', () => {
    const c = corps('connecter');
    assert.match(c, /htmlConnexion\(/);
    assert.match(c, /\[data-quitter-salle\]/);
  });
});

describe('Salle entre amis : l’écran « Connexion… »', () => {
  it('le bug : reprendre une salle déjà affichée ne la redessinait pas (l’écran restait sur « Connexion… »)', () => {
    const s: AffichageSalle = { signatureSalle: '', toursAffiches: -1, fenetreLigne: '' };
    const sig = 'false|false|false|false|invite|false|attente-ami|false|null|null|null|zzzz';
    assert.equal(doitDessinerSalle(sig, s), true); // première fois : la salle est dessinée
    s.signatureSalle = sig;
    // Le joueur repart, puis touche « Reprendre » : même salle, même signature.
    assert.equal(doitDessinerSalle(sig, s), false, 'sans remise à zéro, la salle ne serait jamais redessinée');
    oublierAffichageSalle(s); // ce que fait maintenant chaque connexion
    assert.equal(doitDessinerSalle(sig, s), true);
  });

  it('la remise à zéro oublie aussi les tours affichés et la fenêtre ouverte', () => {
    const s: AffichageSalle = { signatureSalle: 'x', toursAffiches: 4, fenetreLigne: 'choix' };
    oublierAffichageSalle(s);
    assert.deepEqual(s, { signatureSalle: '', toursAffiches: -1, fenetreLigne: '' });
  });

  it('l’écran « Connexion… » a toujours une sortie', () => {
    assert.match(htmlConnexion(false), /data-quitter-salle[^>]*>Quitter la salle</);
  });

  it('combat classé déjà commencé : la sortie dit que c’est un abandon', () => {
    const h = htmlConnexion(true);
    assert.match(h, />Abandonner ce combat</);
    assert.match(h, /compte comme un abandon/);
  });
});
