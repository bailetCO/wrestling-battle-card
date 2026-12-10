// Rangement à part de la bêta (Corentin, 10/12/2026). La bêta du monde ouvert est publiée à côté du vrai jeu
// (…/wrestling-battle-card/beta/), donc sur le même site : sans précaution, elle lirait et écraserait la vraie
// sauvegarde du joueur, gardée dans le navigateur sous les mêmes noms. Ici, tout ce que la bêta range dans le
// navigateur reçoit un préfixe : elle ne voit et ne touche que ses propres affaires.
// Chargé en tout premier (première importation de apercu.ts). Si le rangement à part ne peut pas être installé,
// la bêta ne démarre pas : mieux vaut un écran d'excuse qu'une vraie sauvegarde abîmée.
// Hors bêta (aperçu claude.ai, essais locaux : construction sans BETA=1), ce fichier ne fait rien.

declare const __BETA__: boolean | undefined;

export const PREFIXE_BETA = 'beta2:';

/** Un rangement qui ne voit que les noms préfixés du vrai rangement. Sans affichage : testé dans tests/rangement-beta.test.ts. */
export function rangementAPart(vrai: Storage, prefixe: string): Storage {
  const miens = () => { const k: string[] = []; for (let i = 0; i < vrai.length; i++) { const n = vrai.key(i); if (n?.startsWith(prefixe)) k.push(n.slice(prefixe.length)); } return k; };
  const outils = {
    getItem: (k: string) => vrai.getItem(prefixe + k),
    setItem: (k: string, v: string) => vrai.setItem(prefixe + k, String(v)),
    removeItem: (k: string) => vrai.removeItem(prefixe + k),
    clear: () => { for (const k of miens()) vrai.removeItem(prefixe + k); },
    key: (i: number) => miens()[i] ?? null,
  };
  return new Proxy(outils as unknown as Storage, {
    get: (o, nom) => (nom === 'length' ? miens().length : typeof nom === 'string' && !(nom in o) ? vrai.getItem(prefixe + nom) ?? undefined : Reflect.get(o, nom)),
    set: (o, nom, v) => { if (typeof nom === 'string' && !(nom in o)) vrai.setItem(prefixe + nom, String(v)); return true; },
    deleteProperty: (_o, nom) => { if (typeof nom === 'string') vrai.removeItem(prefixe + nom); return true; },
    ownKeys: () => miens(),
    getOwnPropertyDescriptor: (_o, nom) => (typeof nom === 'string' && vrai.getItem(prefixe + nom) !== null ? { value: vrai.getItem(prefixe + nom), enumerable: true, configurable: true, writable: true } : undefined),
    has: (o, nom) => nom in o || (typeof nom === 'string' && vrai.getItem(prefixe + nom) !== null),
  });
}

if (typeof __BETA__ !== 'undefined' && __BETA__ && typeof window !== 'undefined') {
  let pret = false;
  try {
    for (const nom of ['localStorage', 'sessionStorage'] as const) {
      const a_part = rangementAPart(window[nom], PREFIXE_BETA);
      Object.defineProperty(window, nom, { value: a_part, configurable: true });
      if (window[nom] !== a_part) throw new Error('rangement non remplacé');
    }
    pret = true;
  } catch { pret = false; }
  if (!pret) {
    document.body.innerHTML = '<p style="font:16px sans-serif;padding:24px;color:#fff;background:#0b1d3a;min-height:100vh;margin:0">La bêta ne peut pas s’ouvrir sur ce navigateur sans risque pour ta vraie partie. Rien n’a été modifié.</p>';
    throw new Error('Bêta : rangement à part impossible, arrêt.');
  }
}
