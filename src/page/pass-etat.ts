// État du Pass Lutteur gardé dans la collection (29/11/2026). Séparé de pass.ts pour éviter une boucle
// d'imports avec collection.ts.

export interface QuetePass { id: string; param: string; progres: number; faite: boolean }
export interface EtatPass {
  mois: string; // saison en cours (AAAA-MM)
  points: number; // points de pass de la saison
  gratuits: number[]; // paliers dont la récompense gratuite a été prise
  premium: number[]; // paliers dont la récompense du pass a été prise
  jour: string; // jour des quêtes du pass
  quetes: QuetePass[]; // quêtes du jour du pass
  semaine: string; // semaine des quêtes de la semaine (AAAA-Snn)
  hebdo: QuetePass[]; // quêtes de la semaine du pass
  achete: boolean; // pass de cette saison acheté avec des pièces (valable jusqu'à la fin du mois)
}

export const passVide = (): EtatPass => ({ mois: '', points: 0, gratuits: [], premium: [], jour: '', quetes: [], semaine: '', hebdo: [], achete: false });

const entiers = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x) && x > 0 && x <= 100) : []);
const quetes = (v: unknown): QuetePass[] => (Array.isArray(v) ? v : []).filter((q) => q && typeof q.id === 'string').slice(0, 10)
  .map((q) => ({ id: String(q.id), param: typeof q.param === 'string' ? q.param : '', progres: Math.max(0, Number(q.progres) || 0), faite: q.faite === true }));

export function passDepuis(v: unknown): EtatPass {
  if (!v || typeof v !== 'object') return passVide();
  const o = v as Record<string, unknown>;
  const texte = (x: unknown) => (typeof x === 'string' ? x : '');
  return {
    mois: texte(o.mois), points: Math.max(0, Math.floor(Number(o.points) || 0)),
    gratuits: entiers(o.gratuits), premium: entiers(o.premium),
    jour: texte(o.jour), quetes: quetes(o.quetes), semaine: texte(o.semaine), hebdo: quetes(o.hebdo), achete: o.achete === true,
  };
}
