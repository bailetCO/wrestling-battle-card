// Les événements d'un tour, dans l'ordre, pour les montrer l'un après l'autre en combat (29/11/2026).
// Avant, un tour n'affichait qu'un seul mot (« SAUVÉ ! » cachait l'amenée qui venait de réussir) ;
// maintenant : « AMENÉE ! +4 », puis « SAUVÉ ! ». Sans affichage : lu depuis le récit du moteur.
//
// Chaque événement a son illustration (public/ui/combat/NN-rouge|bleu.webp : le lutteur de cette
// couleur fait l'action) et des insignes posés par le jeu (attaque spéciale, ratée, Vision de jeu,
// combos). Une illustration absente : l'annonce écrite seule.

import { ACTIONS } from '../moteur';
import type { Choix } from '../moteur/types';

export type CoteEvt = 'rouge' | 'bleu' | 'neutre';
export interface Insigne { id: string; texte: string; image: string | null }
export interface EvenementTour {
  num: number | null; // numéro de l'illustration (liste validée par Corentin le 29/11/2026)
  image: string | null; // nom du fichier dans ui/combat, sans extension
  cote: CoteEvt;
  texte: string;
  fort: boolean;
  points: number; // points marqués par `cote` pendant cet événement
  detail: string;
  insignes: Insigne[];
}

// Illustrations présentes dans public/ui/combat (à compléter quand une image arrive).
const NUMS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 19, 20];
export const ILLUSTRATIONS = new Set<string>([
  ...NUMS.map((n) => `${String(n).padStart(2, '0')}-rouge`),
  ...NUMS.filter((n) => n !== 18).map((n) => `${String(n).padStart(2, '0')}-bleu`),
  '11-rouge-b', '11-bleu-b', '22',
]);

const INSIGNES: Record<string, Omit<Insigne, 'id'>> = {
  speciale: { texte: 'Attaque spéciale', image: 'speciale' },
  ratee: { texte: 'Attaque spéciale ratée', image: 'speciale-ratee' },
  vision: { texte: 'Vision de jeu', image: null },
  combo: { texte: 'Combo', image: 'combo' },
  'Passage arrière amenée au sol': { texte: 'Passage arrière amenée au sol', image: 'combo-passage-dos' },
  'Enchaînement aux jambes': { texte: 'Enchaînement aux jambes', image: 'combo-jambes' },
  'Contre-temps': { texte: 'Contre-temps', image: 'combo-contre-temps' },
  'Esquive et relance': { texte: 'Esquive et relance', image: 'combo-esquive-contre' },
  'Feinte et contre': { texte: 'Feinte et contre', image: 'combo-feinte-contre' },
  // Combos du 09/12/2026 : pas encore d'illustration à eux, l'image générique des combos.
  'Feinte puis Simple jambe': { texte: 'Feinte puis Simple jambe', image: 'combo' },
  'Bras roulé puis 1 jambe 2 jambe': { texte: 'Bras roulé puis 1 jambe 2 jambe', image: 'combo' },
  'Changement de niveau puis Double jambe': { texte: 'Changement de niveau puis Double jambe', image: 'combo' },
  'Parade puis Tour de hanche': { texte: 'Parade puis Tour de hanche', image: 'combo' },
  'Double sortie de zone': { texte: 'Double sortie de zone', image: 'combo' },
  Tricotage: { texte: 'Tricotage', image: 'combo' },
};
const insigne = (id: string): Insigne => ({ id, ...(INSIGNES[id] ?? { texte: id, image: 'combo' }) });

function imageDe(num: number | null, cote: CoteEvt, variante: boolean): string | null {
  if (num === null) return null;
  const n = String(num).padStart(2, '0');
  if (num === 22) return ILLUSTRATIONS.has('22') ? '22' : null;
  if (cote === 'neutre') return null;
  const nom = `${n}-${cote}${variante ? '-b' : ''}`;
  if (ILLUSTRATIONS.has(nom)) return nom;
  return ILLUSTRATIONS.has(`${n}-${cote}`) ? `${n}-${cote}` : null;
}

// Illustration d'une attaque réussie, selon les points de base de l'action.
function numAttaque(nomAction: string): number {
  const a = Object.values(ACTIONS).find((x) => x.nom === nomAction);
  const p = a?.points ?? 2;
  // La Ceinture arrière (5 points depuis le 09/12/2026) reste une amenée au sol, pas une projection.
  return p <= 1 ? 5 : p >= 5 && a?.id !== 'ceinture_arriere' ? 3 : p >= 4 ? 2 : 1;
}

export function evenementsDuTour(lignes: string[], nomRouge: string, nomBleu: string, choixRouge: Choix, choixBleu: Choix): EvenementTour[] {
  const evts: EvenementTour[] = [];
  const de = (l: string): CoteEvt => (l.startsWith(nomRouge) ? 'rouge' : l.startsWith(nomBleu) ? 'bleu' : 'neutre');
  const nomDe = (c: CoteEvt) => (c === 'rouge' ? nomRouge : nomBleu);
  const autre = (c: CoteEvt): CoteEvt => (c === 'rouge' ? 'bleu' : c === 'bleu' ? 'rouge' : 'neutre');
  const choix = (c: CoteEvt) => (c === 'rouge' ? choixRouge : c === 'bleu' ? choixBleu : undefined);
  const special = (c: CoteEvt) => !!choix(c)?.speciale;
  const variante = lignes.join('').length % 2 === 1; // 2 illustrations du renversement : l'une ou l'autre
  const percee = new Set<CoteEvt>();
  let feinteDissipee = false;

  const dernier = (c: CoteEvt) => [...evts].reverse().find((x) => x.cote === c);
  // « Plus frais » (29/11/2026, Corentin) : sans point marqué, l'illustration de l'arbitre bras à
  // l'horizontale (n° 22) ; si son action marque ensuite, l'illustration de cette action la remplace.
  let evFrais: EvenementTour | null = null;
  const ajouter = (num: number | null, cote: CoteEvt, texte: string, o: Partial<EvenementTour> = {}): EvenementTour => {
    if (evFrais && cote === evFrais.cote && (o.points ?? 0) > 0) {
      evts.splice(evts.indexOf(evFrais), 1);
      o = { ...o, detail: o.detail ? `${o.detail} · plus frais` : 'Plus frais : son action l\'emporte' };
      evFrais = null;
    }
    const prec = evts[evts.length - 1];
    // Même illustration, même lutteur, à la suite (ex. « tente de percer, sans succès » puis
    // « la défense l'emporte ») : un seul événement.
    if (prec && num !== null && prec.num === num && prec.cote === cote) {
      prec.points += o.points ?? 0;
      vider(prec);
      for (const i of o.insignes ?? []) if (!prec.insignes.some((x) => x.id === i.id)) prec.insignes.push(i);
      if (o.fort) prec.fort = true;
      return prec;
    }
    const ev: EvenementTour = { num, image: imageDe(num, cote, variante), cote, texte, fort: false, points: 0, detail: '', insignes: [], ...o };
    vider(ev);
    evts.push(ev);
    return ev;
  };
  // Insignes (combo, Vision de jeu) : notés en attente, posés sur le prochain événement du lutteur, ou
  // à la fin sur son dernier événement (le combo est annoncé avant l'attaque, la Vision de jeu après).
  const enAttente: Record<CoteEvt, string[]> = { rouge: [], bleu: [], neutre: [] };
  // Le combo nommé attend l'action qui suit ; la Vision de jeu et le combo de 3 actions vont sur
  // l'action qui vient d'être montrée.
  const ptsEnAttente: Record<CoteEvt, number> = { rouge: 0, bleu: 0, neutre: 0 };
  const poser = (c: CoteEvt, id: string, attendre = false) => {
    const ev = attendre ? undefined : dernier(c);
    if (ev) { if (!ev.insignes.some((x) => x.id === id)) ev.insignes.push(insigne(id)); }
    else if (!enAttente[c].includes(id)) enAttente[c].push(id);
  };
  const vider = (ev: EvenementTour) => {
    for (const id of enAttente[ev.cote]) if (!ev.insignes.some((x) => x.id === id)) ev.insignes.push(insigne(id));
    enAttente[ev.cote] = [];
    ev.points += ptsEnAttente[ev.cote];
    ptsEnAttente[ev.cote] = 0;
  };

  for (const l of lignes.slice(1)) {
    const c = de(l);
    let m: RegExpMatchArray | null;
    if ((m = l.match(/ marque (\d+) points? \((.+)\)\.$/))) {
      const pts = Number(m[1]);
      const r = m[2];
      if (r === 'passivité adverse') ajouter(19, c, 'PASSIVITÉ !', { points: pts, detail: `${nomDe(autre(c))} est resté passif` });
      else if (r === 'Lutte') ajouter(null, c, 'ÇA PASSE !', { points: pts, detail: 'À bout de forces, il renverse son adversaire' });
      else if (/souffle pendant l'attaque/.test(r)) ptsEnAttente[c] += pts; // ajoutés à son attaque, qui suit
      else if (/spéciale : renversement/.test(r)) ajouter(11, c, 'RENVERSEMENT !', { points: pts, fort: true, insignes: [insigne('speciale')] });
      else if (/spéciale : l'adversaire glisse/.test(r)) ajouter(20, c, 'GLISSADE !', { points: pts, insignes: [insigne('speciale')] });
      else if (/^Sprawl/.test(r)) ajouter(8, c, 'SPRAWL !', { points: pts });
      else if (/renvoyés|la défense est surprise| réussi :/.test(r)) ajouter(10, c, 'CONTRE !', { points: pts, fort: true });
      else {
        const nom = r.replace(/ \+ bonus de feinte$/, '');
        const num = numAttaque(nom);
        const ev = ajouter(num, c, percee.has(c) ? 'PERCÉE !' : num === 5 ? 'SORTIE !' : num === 3 ? 'PROJECTION !' : 'AMENÉE !', {
          points: pts, fort: pts >= 4, detail: nom, insignes: special(c) ? [insigne('speciale')] : [],
        });
        if (feinteDissipee) ev.detail = `${nom} : la feinte adverse est dissipée`;
      }
    } else if (/son attaque spéciale perce /.test(l)) percee.add(c);
    else if (/tente de percer .* sans succès/.test(l)) ajouter(7, autre(c), 'BLOQUÉ !', { insignes: [insigne('ratee')] });
    else if (/rate son action/.test(l)) ajouter(4, c, 'DANS LE VENT…', { insignes: special(c) ? [insigne('ratee')] : [] });
    else if ((m = l.match(/^La défense de (.+) l'emporte/))) {
      const g = m[1] === nomRouge ? 'rouge' : 'bleu';
      const a = choix(g)?.action;
      if (a === 'sprawl') continue; // la ligne « marque (Sprawl) » suit
      ajouter(a === 'esquive' ? 9 : 7, g, a === 'esquive' ? 'ESQUIVE !' : 'BLOQUÉ !', { insignes: special(autre(g)) ? [insigne('ratee')] : [] });
    } else if ((m = l.match(/^Le contre (?:spécial )?de (.+?) (?:l'emporte|prend)/))) {
      const g = m[1] === nomRouge ? 'rouge' : 'bleu';
      ajouter(10, g, 'CONTRE !', { fort: true, insignes: special(g) ? [insigne('speciale')] : [] });
    } else if ((m = l.match(/^La feinte de (.+) l'emporte/))) ajouter(12, m[1] === nomRouge ? 'rouge' : 'bleu', 'FEINTE !');
    else if (/est dissipée/.test(l)) feinteDissipee = true;
    else if (/est plus frais/.test(l) && !/n'est plus frais/.test(l)) { // « personne n'est plus frais » : blocage, plus bas
      evFrais = ajouter(22, c, 'PLUS FRAIS !', { detail: 'Deux fois plus d\'endurance : son action l\'emporte' });
      evFrais.image = imageDe(22, c, variante);
    }
    else if (/personne ne marque/.test(l) && !/^Deux défenses/.test(l)) ajouter(22, 'neutre', 'BLOCAGE');
    else if (/reprend son souffle/.test(l)) ajouter(18, c, 'SECOND SOUFFLE', { detail: l.replace(/^.*: /, '') });
    else if (/tente un tombé, sans succès/.test(l)) ajouter(15, c, 'TOMBÉ RATÉ', { detail: `${nomDe(autre(c))} garde les épaules décollées` });
    else if (/il s'en sort\.$/.test(l)) ajouter(15, c, 'SAUVÉ !', { fort: true, detail: `${nomDe(autre(c))} s'en sort` });
    else if (/: TOMBÉ\.$/.test(l)) ajouter(14, c, 'TOMBÉ !', { fort: true });
    else if (/se fait tomber/.test(l)) ajouter(16, autre(c), 'TOMBÉ !', { fort: true, detail: `${nomDe(c)} est épuisé` });
    else if (/la Vision de jeu pour le prochain/.test(l)) poser(c, 'vision');
    else if ((m = l.match(/^Combo « (.+?) »/))) poser(l.includes(nomRouge) ? 'rouge' : 'bleu', m[1], true);
    else if ((m = l.match(/^Combo pour (.+) !$/))) poser(m[1] === nomRouge ? 'rouge' : 'bleu', 'combo');
    else if (/lutte sans résultat/.test(l)) ajouter(null, c, 'LUTTE…');
    else if ((m = l.match(/(le contre|la feinte|la défense) l'emporte\.$/))) {
      // Même famille, gagnée par priorité, précision ou force : le gagnant est le premier nommé.
      const g = l.indexOf(nomRouge) >= 0 && (l.indexOf(nomBleu) < 0 || l.indexOf(nomRouge) < l.indexOf(nomBleu)) ? 'rouge' : 'bleu';
      const num = m[1] === 'le contre' ? 10 : m[1] === 'la feinte' ? 12 : choix(g)?.action === 'esquive' ? 9 : 7;
      if (choix(g)?.action !== 'sprawl') ajouter(num, g, num === 10 ? 'CONTRE !' : num === 12 ? 'FEINTE !' : num === 9 ? 'ESQUIVE !' : 'BLOQUÉ !', { fort: num === 10 });
    }
  }
  for (const c of ['rouge', 'bleu'] as const) {
    if (!enAttente[c].length && !ptsEnAttente[c]) continue;
    const ev = dernier(c);
    if (ev) vider(ev);
    else ajouter(null, c, ptsEnAttente[c] ? 'PÉNALITÉ' : enAttente[c].includes('vision') ? 'VISION DE JEU' : 'COMBO !',
      ptsEnAttente[c] ? { detail: 'L\'adversaire soufflait pendant l\'attaque' } : {});
  }
  return evts;
}
