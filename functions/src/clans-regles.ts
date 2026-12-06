// Règles des clans (étape C1, 29/11/2026), sans accès au serveur : utilisées par la fonction « clan »
// (functions/src/index.ts), par le jeu pour l'affichage et par les tests. Aucun import : ce fichier
// est lu tel quel par le serveur (Node) et par le jeu (Vite).
//
// Choix de Corentin : 30 membres au plus ; Coach (créateur) et Coachs adjoints (promus par le Coach)
// acceptent les demandes, invitent et excluent ; Élève = membre depuis plus d'un jour, Stagiaire =
// nouveau ; un joueur rejoint un clan par une demande acceptée ou par le lien d'invitation du clan ;
// si le Coach part, le rôle passe au plus ancien adjoint, sinon au plus ancien membre.

export type Role = 'coach' | 'adjoint' | 'membre';
export interface Membre {
  pseudo: string;
  idCoach: string;
  role: Role;
  depuis: number; // date d'entrée (ms)
  perso: Record<string, unknown> | null; // fiche de sa carte Personnage (vérifiée par le jeu à la lecture)
  medailles?: number; // médailles de son club, plafonnées à celles du niveau 50 : puissance du clan (1er/12/2026)
}
export interface Clan {
  nom: string;
  nomCle: string; // nom sans accents ni espaces, en minuscules : unique
  // Code du lien d'invitation : depuis le 30/11/2026 (audit S1), gardé à part dans clanSecrets/<id>,
  // que seul le serveur lit (le document du clan est lisible par tous les joueurs connectés). Ce champ
  // n'existe plus que dans les clans créés avant, le temps que le serveur le déplace.
  code?: string;
  membres: Record<string, Membre>; // par identifiant de joueur (uid)
  cree: number;
  interclub?: string[]; // étape C3 : membres dont le lutteur est dans l'Interclub (10 au plus), dans l'ordre d'entrée
  interclubSemaine?: string; // semaine de ces inscriptions (l'Interclub repart de zéro chaque semaine)
  volontaires?: string[]; // étape C3 : membres qui proposent leur lutteur alors que l'Interclub est plein
}
export interface Demande { pseudo: string; idCoach: string; perso: Record<string, unknown> | null; quand: number }

export const MAX_MEMBRES = 30;
export const MEDAILLES_CLUB_PLAFOND = 2600; // = medaillesPourNiveau(50) de puissance-clan.ts (test : tests/club10.test.ts)
export const JOUR = 24 * 3600 * 1000;
export const TAILLE_NOM = { min: 3, max: 20 };
export const TAILLE_FICHE = 1500; // caractères, une fois la fiche du personnage mise en texte

// Mots refusés dans les noms de clan (et plus tard dans le chat). Liste courte, à compléter.
const GROS_MOTS = [
  'merde', 'putain', 'pute', 'connard', 'connasse', 'salope', 'encule', 'enculer', 'batard', 'bite', 'couille', 'nique', 'niquer',
  'pd', 'tapette', 'negre', 'bougnoul', 'nazi', 'hitler', 'fuck', 'shit', 'bitch', 'cunt', 'dick', 'pussy', 'nigger', 'nigga', 'fdp', 'ntm',
];

export const sansAccents = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const normaliserNom = (n: string) => n.trim().replace(/\s+/g, ' ');
export const cleNom = (n: string) => sansAccents(normaliserNom(n)).toLowerCase().replace(/[^a-z0-9]/g, '');

// Un gros mot, même collé à d'autres lettres ou écrit avec des accents.
export function contientGrosMot(t: string): boolean {
  const mots = sansAccents(t).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const colle = mots.join('');
  return GROS_MOTS.some((g) => mots.includes(g) || (g.length >= 5 && colle.includes(g)));
}

// Audit S8 (30/11/2026) : un pseudo venant d'un autre joueur (classement, ami, parrain, adversaire en
// ligne) s'affiche « Coach » s'il contient un gros mot.
export const pseudoAffichable = (p: string) => (contientGrosMot(p) ? 'Coach' : p);

// null si le nom est permis, sinon la raison.
export function verifierNom(nom: unknown): string | null {
  if (typeof nom !== 'string') return 'Choisis un nom de pôle.';
  const n = normaliserNom(nom);
  if (n.length < TAILLE_NOM.min || n.length > TAILLE_NOM.max) return `Le nom fait ${TAILLE_NOM.min} à ${TAILLE_NOM.max} caractères.`;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} '\-]*$/u.test(n)) return 'Lettres, chiffres, espaces, apostrophes et tirets seulement.';
  if (cleNom(n).length < TAILLE_NOM.min) return `Il faut au moins ${TAILLE_NOM.min} lettres ou chiffres.`;
  if (contientGrosMot(n)) return 'Ce nom n\'est pas permis.';
  return null;
}

const LETTRES_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans O, 0, I, 1 (confusions)
export const codeValide = (c: unknown): c is string => typeof c === 'string' && /^[A-HJ-NP-Z2-9]{6}$/.test(c);
export function nouveauCode(hasard: () => number): string {
  let c = '';
  for (let i = 0; i < 6; i++) c += LETTRES_CODE[Math.floor(hasard() * LETTRES_CODE.length)];
  return c;
}

// Profil d'un joueur envoyé au serveur (pseudo, identifiant de coach, fiche du personnage) : vérifié.
export function verifierProfil(x: unknown): { pseudo: string; idCoach: string; perso: Record<string, unknown> | null; medailles?: number } | string {
  if (!x || typeof x !== 'object') return 'Profil manquant.';
  const p = x as Record<string, unknown>;
  if (typeof p.pseudo !== 'string' || p.pseudo.trim().length < 3 || p.pseudo.trim().length > 16) return 'Pseudo invalide.';
  if (contientGrosMot(p.pseudo)) return 'Ce pseudo n\'est pas permis : change-le dans ton profil.';
  if (typeof p.idCoach !== 'string' || !p.idCoach || p.idCoach.length > 40) return 'Identifiant de coach invalide.';
  if (!p.perso || typeof p.perso !== 'object' || Array.isArray(p.perso)) return 'Il faut avoir créé ton lutteur pour entrer dans un pôle.';
  if (JSON.stringify(p.perso).length > TAILLE_FICHE) return 'Fiche du lutteur trop grande.';
  // Médailles de club (1er/12/2026) : un nombre entier positif, plafonné à celles du niveau 50 (2 600,
  // REGLES.club ; ce fichier n'importe rien, le plafond est rappelé ici et vérifié par un test).
  const medailles = typeof p.medailles === 'number' && Number.isFinite(p.medailles) && p.medailles > 0 ? Math.min(MEDAILLES_CLUB_PLAFOND, Math.floor(p.medailles)) : undefined;
  return { pseudo: p.pseudo.trim(), idCoach: p.idCoach, perso: p.perso as Record<string, unknown>, ...(medailles !== undefined ? { medailles } : {}) };
}

export const nbMembres = (c: Clan) => Object.keys(c.membres).length;
export const roleDe = (c: Clan, uid: string): Role | null => c.membres[uid]?.role ?? null;
export const peutGerer = (c: Clan, uid: string) => roleDe(c, uid) === 'coach' || roleDe(c, uid) === 'adjoint';

// Rôle affiché : Coach, Coach adjoint, Élève (membre depuis plus d'un jour) ou Stagiaire.
export function roleAffiche(m: Membre, maintenant: number): string {
  if (m.role === 'coach') return 'Coach';
  if (m.role === 'adjoint') return 'Coach adjoint';
  return maintenant - m.depuis >= JOUR ? 'Élève' : 'Stagiaire';
}

export function nouveauClan(uid: string, nom: string, profil: Omit<Membre, 'role' | 'depuis'>, maintenant: number): Clan {
  return { nom: normaliserNom(nom), nomCle: cleNom(nom), cree: maintenant, membres: { [uid]: { ...profil, role: 'coach', depuis: maintenant } } };
}

// Ajoute un membre (Stagiaire). null si c'est fait, sinon la raison.
export function ajouterMembre(c: Clan, uid: string, profil: Omit<Membre, 'role' | 'depuis'>, maintenant: number): string | null {
  if (c.membres[uid]) return 'Tu fais déjà partie de ce pôle.';
  if (nbMembres(c) >= MAX_MEMBRES) return `Ce pôle est complet (${MAX_MEMBRES} membres).`;
  c.membres[uid] = { ...profil, role: 'membre', depuis: maintenant };
  return null;
}

// Le plus ancien parmi ces membres (à égalité, l'identifiant le plus petit : toujours le même choix).
function plusAncien(c: Clan, uids: string[]): string | null {
  return [...uids].sort((a, b) => c.membres[a].depuis - c.membres[b].depuis || (a < b ? -1 : 1))[0] ?? null;
}

// Retire un membre. Si c'était le Coach, le rôle passe au plus ancien adjoint, sinon au plus ancien
// membre. Rend false si le clan est vide (à dissoudre).
export function retirerMembre(c: Clan, uid: string): boolean {
  const etait = c.membres[uid]?.role;
  delete c.membres[uid];
  retirerDeLInterclub(c, uid, false); // pas de remplaçant automatique (l'Interclub peut être verrouillé)
  const restants = Object.keys(c.membres);
  if (!restants.length) return false;
  if (etait === 'coach') {
    const adjoints = restants.filter((u) => c.membres[u].role === 'adjoint');
    const nouveau = plusAncien(c, adjoints.length ? adjoints : restants)!;
    c.membres[nouveau].role = 'coach';
  }
  return true;
}

// Exclusion : le Coach exclut n'importe qui (sauf lui-même) ; un adjoint, seulement un simple membre.
export function peutExclure(c: Clan, par: string, cible: string): string | null {
  if (!c.membres[cible]) return 'Ce joueur ne fait pas partie du pôle.';
  if (par === cible) return 'Pour partir, utilise « Quitter le pôle ».';
  const r = roleDe(c, par);
  if (r === 'coach') return null;
  if (r === 'adjoint' && c.membres[cible].role === 'membre') return null;
  return 'Tu n\'as pas le droit d\'exclure ce membre.';
}

// Le Coach nomme ou retire un Coach adjoint.
export function promouvoir(c: Clan, par: string, cible: string, adjoint: boolean): string | null {
  if (roleDe(c, par) !== 'coach') return 'Seul le Coach peut nommer des Coachs adjoints.';
  const m = c.membres[cible];
  if (!m || m.role === 'coach') return 'Choisis un membre du pôle.';
  m.role = adjoint ? 'adjoint' : 'membre';
  return null;
}

// ---------- Chat du clan (étape C2, 29/11/2026) ----------
// Réservé aux 15 ans et plus (déclaré par le joueur). Messages de 300 caractères au plus, les 100
// derniers gardés, un message toutes les 3 secondes au plus. Refusés : gros mots, liens, numéros de
// téléphone. Le Coach et les adjoints suppriment un message ; tout membre peut le signaler.
// Proposition de transfert : un message spécial (carte proposée et code de la salle de transfert).

export const TAILLE_MESSAGE = 300;
export const MAX_MESSAGES = 100;
export const DELAI_MESSAGE = 3000; // ms entre deux messages d'un même joueur

export interface MessageClan {
  uid: string;
  pseudo: string;
  texte: string;
  quand: number;
  type: 'texte' | 'transfert' | 'demande';
  carte?: string; // transfert : identifiant de la carte proposée (un double) ; demande : la carte demandée
  code?: string; // transfert : code de la salle de transfert (4 lettres)
  // Demande de carte (étape 5, 04/12/2026, règles : src/page/dons-pole.ts) : rareté, exemplaires voulus et reçus,
  // fin de la demande (ms) et pseudos des donneurs.
  rarete?: string; voulu?: number; recus?: number; fin?: number; donneurs?: string[];
  reaction?: string; // réaction (0.97.0) : son identifiant (REACTIONS) ; le texte est sa phrase
}

const LIEN = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\s?(\.|\(point\)|\bpoint\b)\s?(com|fr|net|org|io|gg|ly|be|ch|ca|me|tv|xyz|app|link|co)\b|@[a-z0-9_]{3,}|discord|snap(chat)?|insta(gram)?|whats ?app|telegram|tiktok)/i;

// Un numéro de téléphone : au moins 8 chiffres à la suite, même séparés par des espaces, points ou tirets.
export function contientNumero(t: string): boolean {
  for (const m of t.match(/\+?\d[\d\s.\-]{6,}\d/g) ?? []) if (m.replace(/\D/g, '').length >= 8) return true;
  return false;
}

// Le texte d'un message, nettoyé, ou la raison du refus.
export function verifierMessage(x: unknown): { texte: string } | string {
  if (typeof x !== 'string') return 'Écris un message.';
  const texte = x.replace(/\s+/g, ' ').trim();
  if (!texte) return 'Écris un message.';
  if (texte.length > TAILLE_MESSAGE) return `Ton message fait plus de ${TAILLE_MESSAGE} caractères.`;
  if (contientGrosMot(texte)) return 'Ce message contient un mot interdit.';
  if (LIEN.test(texte)) return 'Les liens et les réseaux sociaux ne sont pas permis dans le chat.';
  if (contientNumero(texte)) return 'Les numéros de téléphone ne sont pas permis dans le chat.';
  return { texte };
}

// Proposition de transfert : carte (identifiant simple) et code de salle (4 lettres).
export function verifierTransfert(carte: unknown, code: unknown): { carte: string; code: string } | string {
  if (typeof carte !== 'string' || !/^[a-z0-9-]{2,40}$/.test(carte)) return 'Carte invalide.';
  if (typeof code !== 'string' || !/^[a-z]{4}$/.test(code)) return 'Code de salle invalide.';
  return { carte, code };
}

// Supprimer un message : son auteur, ou le Coach et les adjoints.
export const peutSupprimer = (c: Clan, par: string, m: Pick<MessageClan, 'uid'>) => m.uid === par || peutGerer(c, par);

// ---------- Interclub et guerre de clan (étape C3, 30/11/2026) ----------
// Choix de Corentin : l'Interclub réunit au plus 10 lutteurs (le personnage d'un membre chacun) ;
// tant qu'il y a de la place, le lutteur d'un membre volontaire entre tout seul, sinon le Coach et
// les adjoints choisissent parmi les volontaires. Chaque semaine (lundi 0 h à dimanche 24 h, heure de
// Paris), chaque membre de l'Interclub joue une guerre : 5 lutteurs de l'Interclub contre une équipe de
// l'ordinateur, les 5 duels sont toujours joués ; victoire (3 duels gagnés ou plus) = duels gagnés + 2
// points, défaite = duels gagnés. Inscriptions lundi et mardi, combats de mercredi à dimanche midi,
// résultats ensuite (voir phaseGuerre). Le dimanche à 12 h 05, chaque participant reçoit 50 pièces et un booster rare, les 10
// meilleurs clans un booster épique en plus, le 1er un autre booster épique.

export const MAX_INTERCLUB = 10;
export const DUELS_GUERRE = 5;
export const VICTOIRES_GUERRE = 3; // duels gagnés pour gagner la guerre
export const BONUS_VICTOIRE = 2;
export const RECOMPENSES_GUERRE = { pieces: 50, rares: 1, top: 10, epiquesTop: 1, epiquesPremier: 1 };
export const FUSEAU_CLANS = 'Europe/Paris';

// Date et heure à Paris (année, mois, jour, heure).
function jourParis(ms: number): { a: number; m: number; j: number; h: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: FUSEAU_CLANS, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date(ms)).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]));
  return { a: p.year, m: p.month, j: p.day, h: p.hour };
}

// Les trois temps de la semaine (Corentin, 30/11/2026), heure de Paris :
//   préparation : lundi 0 h à mardi minuit, les membres inscrivent (ou retirent) leur lutteur ;
//   combats : mercredi 0 h à dimanche midi, l'Interclub est verrouillé, ses membres jouent leur guerre ;
//   résultats : dimanche midi à lundi 0 h, le classement de la semaine s'affiche (récompenses données).
export type PhaseGuerre = 'preparation' | 'combats' | 'resultats';
export function phaseGuerre(ms: number): PhaseGuerre {
  const { a, m, j, h } = jourParis(ms);
  const jour = (new Date(Date.UTC(a, m - 1, j)).getUTCDay() + 6) % 7; // lundi = 0 … dimanche = 6
  if (jour <= 1) return 'preparation';
  if (jour < 6 || h < 12) return 'combats';
  return 'resultats';
}

// Semaine de la guerre (semaine ISO, heure de Paris) : « 2026-S49 ».
export function semaineDe(ms: number): string {
  const { a, m, j } = jourParis(ms);
  const d = new Date(Date.UTC(a, m - 1, j));
  const jourSemaine = (d.getUTCDay() + 6) % 7; // lundi = 0
  d.setUTCDate(d.getUTCDate() - jourSemaine + 3); // le jeudi de la semaine donne l'année
  const annee = d.getUTCFullYear();
  const premierJeudi = new Date(Date.UTC(annee, 0, 4));
  premierJeudi.setUTCDate(premierJeudi.getUTCDate() - ((premierJeudi.getUTCDay() + 6) % 7) + 3);
  const n = 1 + Math.round((d.getTime() - premierJeudi.getTime()) / (7 * JOUR));
  return `${annee}-S${String(n).padStart(2, '0')}`;
}
export const semaineValide = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-S\d{2}$/.test(x);

// Lundi et dimanche de la semaine de cet instant (dates de Paris, pour l'affichage : « 2026-11-30 »).
export function bornesSemaine(ms: number): { lundi: string; dimanche: string } {
  const { a, m, j } = jourParis(ms);
  const d = new Date(Date.UTC(a, m - 1, j));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const lundi = d.toISOString().slice(0, 10);
  d.setUTCDate(d.getUTCDate() + 6);
  return { lundi, dimanche: d.toISOString().slice(0, 10) };
}

// ----- Lutteurs de l'Interclub -----

const liste = (x: string[] | undefined) => (Array.isArray(x) ? x : []);
// Les lutteurs inscrits (avec `semaine` : seulement s'ils sont inscrits pour cette semaine-là).
export const interclubDe = (c: Clan, semaine?: string) =>
  (semaine && c.interclubSemaine !== semaine ? [] : liste(c.interclub).filter((u) => c.membres[u]?.perso));
export const volontairesDe = (c: Clan, semaine?: string) =>
  (semaine && c.interclubSemaine !== semaine ? [] : liste(c.volontaires).filter((u) => c.membres[u]));

// Nouvelle semaine : l'Interclub repart de zéro (chacun réinscrit son lutteur).
export function semaineInterclub(c: Clan, semaine: string) {
  if (c.interclubSemaine === semaine) return;
  c.interclub = [];
  c.volontaires = [];
  c.interclubSemaine = semaine;
}

// Inscriptions ouvertes (préparation) : null, sinon la raison.
export const inscriptionsOuvertes = (ms: number): string | null =>
  (phaseGuerre(ms) === 'preparation' ? null : 'Les inscriptions à l\'équipe du Championnat sont fermées : elles rouvrent lundi (jusqu\'à mardi minuit).');

// Un membre propose son lutteur : il entre s'il reste de la place, sinon il devient volontaire.
export function proposerLutteur(c: Clan, uid: string): 'interclub' | 'volontaire' | string {
  if (!c.membres[uid]) return 'Tu ne fais pas partie de ce pôle.';
  if (!c.membres[uid].perso) return 'Il faut avoir créé ton lutteur.';
  const ic = liste(c.interclub), vo = liste(c.volontaires);
  if (ic.includes(uid)) return 'Ton lutteur est déjà dans l\'équipe du Championnat.';
  if (vo.includes(uid)) return 'Ton lutteur est déjà proposé.';
  if (ic.length < MAX_INTERCLUB) { c.interclub = [...ic, uid]; return 'interclub'; }
  c.volontaires = [...vo, uid];
  return 'volontaire';
}

// Retire un lutteur de l'Interclub (ou des volontaires) ; le plus ancien volontaire prend la place
// (sauf `remplacer` faux : membre qui quitte le clan pendant que l'Interclub est verrouillé).
export function retirerDeLInterclub(c: Clan, uid: string, remplacer = true) {
  const etait = liste(c.interclub).includes(uid);
  c.interclub = liste(c.interclub).filter((u) => u !== uid);
  c.volontaires = liste(c.volontaires).filter((u) => u !== uid && c.membres[u]);
  if (remplacer && etait && c.volontaires.length && c.interclub.length < MAX_INTERCLUB) {
    c.interclub.push(c.volontaires[0]);
    c.volontaires = c.volontaires.slice(1);
  }
}

// Retirer un lutteur : son propriétaire, ou le Coach et les adjoints. null si permis, sinon la raison.
export function peutRetirerLutteur(c: Clan, par: string, cible: string): string | null {
  if (!liste(c.interclub).includes(cible) && !liste(c.volontaires).includes(cible)) return 'Ce lutteur n\'est pas dans l\'équipe du Championnat.';
  if (par === cible || peutGerer(c, par)) return null;
  return 'Seuls le Coach et les adjoints retirent le lutteur d\'un autre membre.';
}

// Le Coach ou un adjoint fait entrer un volontaire (il faut une place libre).
export function choisirVolontaire(c: Clan, par: string, cible: string): string | null {
  if (!peutGerer(c, par)) return 'Seuls le Coach et les adjoints choisissent les lutteurs de l\'équipe du Championnat.';
  if (!liste(c.volontaires).includes(cible) || !c.membres[cible]) return 'Ce lutteur n\'est pas proposé.';
  if (liste(c.interclub).length >= MAX_INTERCLUB) return `L'équipe du Championnat est complète (${MAX_INTERCLUB} lutteurs) : retire d'abord un lutteur.`;
  c.interclub = [...liste(c.interclub), cible];
  c.volontaires = liste(c.volontaires).filter((u) => u !== cible);
  return null;
}

// ----- Guerre de la semaine -----

// Seuls les membres dont le lutteur est dans l'Interclub jouent la guerre (10 au plus : choix de
// Corentin, 30/11/2026), et au plus 10 guerres par clan et par semaine. null si permis.
export function peutJouerGuerre(c: Clan, uid: string, participants: Record<string, unknown> = {}, semaine?: string, phase: PhaseGuerre = 'combats'): string | null {
  if (participants[uid]) return 'Tu as déjà joué ta rencontre cette semaine.';
  if (phase === 'preparation') return 'Les combats commencent mercredi : d\'ici là, inscris ton lutteur dans l\'équipe du Championnat.';
  if (phase === 'resultats') return 'Les combats sont finis (dimanche midi) : la prochaine rencontre se prépare lundi.';
  if (!interclubDe(c, semaine).includes(uid)) return 'Seuls les membres de l\'équipe du Championnat jouent la rencontre : mets ton lutteur dans l\'équipe du Championnat (ou demande au Coach de le choisir).';
  if (Object.keys(participants).length >= MAX_INTERCLUB) return `Les ${MAX_INTERCLUB} rencontres du pôle ont déjà été jouées cette semaine.`;
  return null;
}

// Envoi du résultat de la rencontre : refusé si elle est déjà comptée cette semaine (renvoi après une coupure
// de réseau, par exemple) ou si elle n'a pas été commencée (06/12/2026 : le premier cas d'abord, pour que le
// joueur lise « déjà joué » et non « pas commencée », car la rencontre en cours est effacée une fois comptée).
export function refusEnvoiGuerre(lien: { guerre?: string; guerreEnCours?: { semaine?: string } } | undefined, semaine: string): string | null {
  if (lien?.guerre === semaine) return 'Tu as déjà joué ta rencontre cette semaine.';
  if (lien?.guerreEnCours?.semaine !== semaine) return 'Cette rencontre n\'a pas été commencée cette semaine : relance-la depuis l\'onglet Championnat par équipe.';
  return null;
}

export const pointsGuerre = (gagnes: number) => gagnes + (gagnes >= VICTOIRES_GUERRE ? BONUS_VICTOIRE : 0);

export interface ResultatGuerre { semaine: string; gagnes: number; points: number; adversaire: string; lutteurs: string[] }

// Résultat envoyé par le jeu : vérifié (semaine en cours, 0 à 5 duels gagnés, 5 lutteurs de
// l'Interclub tous différents). Le serveur recalcule les points.
export function verifierResultat(x: unknown, c: Clan, semaine: string): ResultatGuerre | string {
  if (!x || typeof x !== 'object') return 'Résultat manquant.';
  const r = x as Record<string, unknown>;
  if (r.semaine !== semaine) return 'La rencontre de cette semaine est terminée : rejoue celle de la nouvelle semaine.';
  const g = r.gagnes;
  if (typeof g !== 'number' || !Number.isInteger(g) || g < 0 || g > DUELS_GUERRE) return 'Résultat invalide.';
  const lutteurs = r.lutteurs;
  const ic = interclubDe(c, semaine);
  if (!Array.isArray(lutteurs) || lutteurs.length !== DUELS_GUERRE || new Set(lutteurs).size !== DUELS_GUERRE
    || !lutteurs.every((u) => typeof u === 'string' && ic.includes(u))) return 'Il faut 5 lutteurs différents de l\'équipe du Championnat.';
  const adversaire = typeof r.adversaire === 'string' ? r.adversaire.slice(0, 40) : '';
  return { semaine, gagnes: g, points: pointsGuerre(g), adversaire, lutteurs: lutteurs as string[] };
}

// Ligne d'un clan pour la semaine (un document par clan et par semaine).
export interface GuerreClan {
  semaine: string;
  clan: string;
  nom: string;
  points: number;
  participants: Record<string, { pseudo: string; points: number; gagnes: number; quand: number }>;
  recompense?: boolean; // récompenses du lundi déjà données
}

// Classement de la semaine : plus de points d'abord ; à égalité, moins de participants (plus efficace),
// puis le premier à avoir marqué. Rend les places (1 = premier).
type LigneClassee = { clan: string; points: number; participants: Record<string, { quand: number }> };
export function classerGuerre(lignes: LigneClassee[]): { clan: string; place: number }[] {
  const premier = (l: LigneClassee) => Math.min(...Object.values(l.participants).map((p) => p.quand), Infinity);
  const tri = [...lignes].filter((l) => Object.keys(l.participants).length > 0).sort((a, b) =>
    b.points - a.points || Object.keys(a.participants).length - Object.keys(b.participants).length || premier(a) - premier(b) || (a.clan < b.clan ? -1 : 1));
  return tri.map((l, i) => ({ clan: l.clan, place: i + 1 }));
}

// Récompense de chaque participant selon la place de son clan.
export function recompenseGuerre(place: number): { pieces: number; rares: number; epiques: number } {
  const R = RECOMPENSES_GUERRE;
  return { pieces: R.pieces, rares: R.rares, epiques: (place <= R.top ? R.epiquesTop : 0) + (place === 1 ? R.epiquesPremier : 0) };
}

// ---------- Classement des clans et récompenses du mois (étape C4, 30/11/2026) ----------
// Une semaine compte dans le mois de son dimanche (jour des résultats). Le total du mois est la somme
// des points des semaines du mois. Le dernier dimanche du mois, après les résultats de la semaine,
// chaque membre ayant joué au moins une guerre dans le mois reçoit la récompense de la place de son
// clan (choix de Corentin : cartes Champion du Monde pour les 2 premiers, légendaire pour le 3e,
// boosters et pièces pour le top 10 ; équilibre proposé par Claude).

export const RECOMPENSES_MOIS: Record<number, { champions: number; legendaires: number; epiques: number; pieces: number }> = {
  1: { champions: 2, legendaires: 0, epiques: 3, pieces: 400 },
  2: { champions: 1, legendaires: 0, epiques: 2, pieces: 300 },
  3: { champions: 0, legendaires: 1, epiques: 2, pieces: 200 },
};
export const RECOMPENSE_TOP_MOIS = { champions: 0, legendaires: 0, epiques: 1, pieces: 150 }; // 4e à 10e
export const TOP_MOIS = 10;
export const TAILLE_CLASSEMENT = 50;

export function recompenseMois(place: number): { champions: number; legendaires: number; epiques: number; pieces: number } | null {
  if (place < 1 || place > TOP_MOIS) return null;
  return { ...(RECOMPENSES_MOIS[place] ?? RECOMPENSE_TOP_MOIS) };
}

// Le dimanche de la semaine de cet instant (date de Paris « 2026-12-06 »), et le mois de la guerre (« 2026-12 »).
export const dimancheDe = (ms: number) => bornesSemaine(ms).dimanche;
export const moisGuerre = (ms: number) => dimancheDe(ms).slice(0, 7);
export const moisValide = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}$/.test(x);

// Ce dimanche est-il le dernier du mois (la semaine suivante compte dans un autre mois) ?
export const dernierDimancheDuMois = (ms: number) => moisGuerre(ms) !== moisGuerre(ms + 7 * JOUR);

// Total d'un clan pour le mois.
export interface MoisClan {
  mois: string;
  clan: string;
  nom: string;
  points: number;
  participants: Record<string, { pseudo: string; points: number; guerres: number; quand: number }>;
  recompense?: boolean;
  place?: number;
}

// Ajoute une guerre au total du mois du clan (crée la ligne si besoin).
export function ajouterAuMois(l: MoisClan | null, mois: string, clan: string, nom: string, uid: string, pseudo: string, points: number, quand: number): MoisClan {
  const m: MoisClan = l ?? { mois, clan, nom, points: 0, participants: {} };
  const p = m.participants[uid] ?? { pseudo, points: 0, guerres: 0, quand };
  m.participants[uid] = { pseudo, points: p.points + points, guerres: p.guerres + 1, quand: p.quand };
  m.points += points;
  m.nom = nom;
  return m;
}

// Dernière semaine du mois : l'équipe adverse est celle des créateurs (Corentin, 30/11/2026). Cocoach,
// le premier créateur, est intégré au jeu (pas de fiche en ligne) ; les autres viennent de la collection
// « createurs » (5 cartes en tout, tirées au hasard s'il y en a plus).
export const COCOACH = { code: 'COCOACH', nom: 'Cocoach', nation: 'europe', image: '' };

// L'équipe des créateurs d'une semaine : Cocoach et 4 autres créateurs actifs, toujours les mêmes pour
// une semaine donnée (le serveur et le jeu font le même choix : le jeu peut les montrer à l'avance).
// null s'il n'y a pas assez de créateurs.
type CreateurEquipe = { code: string; nom: string; nation: string; image: string };
export function equipeCreateurs(autres: CreateurEquipe[], semaine: string): CreateurEquipe[] | null {
  const empreinte = (t: string) => { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
  const choisis = autres.filter((x) => x.code !== COCOACH.code)
    .sort((a, b) => empreinte(`${a.code}|${semaine}`) - empreinte(`${b.code}|${semaine}`) || (a.code < b.code ? -1 : 1))
    .slice(0, DUELS_GUERRE - 1);
  return choisis.length === DUELS_GUERRE - 1 ? [COCOACH, ...choisis] : null;
}

// ---------- Protections (audit avant la bêta, 30/11/2026) ----------

// S4 : au plus ACTIONS_PAR_MINUTE actions de clan par joueur et par minute, et au plus
// DEMANDES_PAR_HEURE demandes d'entrée par heure (contre le spam de demandes et la saturation du serveur).
export const ACTIONS_PAR_MINUTE = 30;
export const DEMANDES_PAR_HEURE = 10;
export interface Limites { minute: number; n: number; demandes: number[] }
// Le nouvel état des compteurs, ou la raison du refus.
export function limiter(l: Partial<Limites> | undefined, action: string, maintenant: number): Limites | string {
  const minute = Math.floor(maintenant / 60_000);
  const n = l?.minute === minute ? (l.n ?? 0) + 1 : 1;
  if (n > ACTIONS_PAR_MINUTE) return 'Trop d\'actions d\'un coup : attends une minute.';
  let demandes = (l?.demandes ?? []).filter((t) => typeof t === 'number' && maintenant - t < 3_600_000);
  if (action === 'demander') {
    if (demandes.length >= DEMANDES_PAR_HEURE) return `Tu as déjà envoyé ${DEMANDES_PAR_HEURE} demandes cette heure-ci : attends un peu.`;
    demandes = [...demandes, maintenant];
  }
  return { minute, n, demandes };
}

// S6 : une guerre jouée trop vite pour un humain est refusée. Au moins SECONDES_MIN_PAR_TOUR secondes
// par tour joué depuis le début de la guerre (un tour réel en prend 5 à 10 avec les animations).
export const SECONDES_MIN_PAR_TOUR = 2;
export function guerreTropRapide(debut: number, maintenant: number, rapports: unknown, parfaite = false): boolean {
  const tours = (Array.isArray(rapports) ? rapports : []).reduce((n: number, r) => n + (Array.isArray(r) ? r.length : 0), 0);
  // T4 (0.70.2) : une rencontre parfaite (tous les duels gagnés) doit avoir pris plus de temps, car les
  // graines du hasard sont connues du téléphone et une suite gagnante peut être calculée d'avance.
  return maintenant - debut < tours * SECONDES_MIN_PAR_TOUR * (parfaite ? FACTEUR_PARFAITE : 1) * 1000;
}
export const FACTEUR_PARFAITE = 1.5;
// T4 (0.70.2) : à partir de ce nombre de rencontres parfaites de suite, une alerte apparaît dans le tableau
// de bord de l'administrateur (alertes/<joueur>).
export const PARFAITES_ALERTE = 3;
export function suiteParfaites(avant: number, gagnes: number, duels: number): number {
  return gagnes >= duels ? avant + 1 : 0;
}

// ---------- Invitations depuis la liste des inscrits d'un tournoi (Corentin, 03/12/2026) ----------
// Tout membre d'un pôle peut inviter un inscrit du même tournoi ; l'invité accepte ou refuse (Social › Pôle).
// invitationsPole/<uid de l'invité> : { recues: { <id du pôle>: InvitationPole } }, lu seulement par le serveur.
export interface InvitationPole { nom: string; de: string; quand: number }
export const INVITATIONS_PAR_JOUR = 20; // par membre qui invite
export const DUREE_INVITATION = 7 * JOUR; // une invitation plus ancienne n'est plus montrée

// Pourquoi l'invitation est refusée (null : elle peut partir).
export function refusInvitation(o: { soiMeme: boolean; pleins: boolean; cibleDansPole: boolean; dejaInvite: boolean; envoyeesAujourdhui: number }): string | null {
  if (o.soiMeme) return 'Tu ne peux pas t\'inviter toi-même.';
  if (o.pleins) return `Ton pôle est complet (${MAX_MEMBRES} membres).`;
  if (o.cibleDansPole) return 'Ce joueur fait déjà partie d\'un pôle.';
  if (o.dejaInvite) return 'Ce joueur a déjà une invitation de ton pôle.';
  if (o.envoyeesAujourdhui >= INVITATIONS_PAR_JOUR) return `Tu as déjà envoyé ${INVITATIONS_PAR_JOUR} invitations aujourd'hui : réessaie demain.`;
  return null;
}

// Invitations encore valables, les plus récentes d'abord.
export function invitationsValables(recues: Record<string, InvitationPole> | undefined, maintenant: number): (InvitationPole & { id: string })[] {
  return Object.entries(recues ?? {}).filter(([, v]) => v && maintenant - v.quand < DUREE_INVITATION)
    .map(([id, v]) => ({ id, ...v })).sort((a, b) => b.quand - a.quand);
}

// Identifiant de coach et pseudo envoyés à l'inscription d'un tournoi (null : absents ou invalides).
export function verifierCoach(x: unknown): { pseudo: string; idCoach: string } | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Record<string, unknown>;
  if (typeof p.idCoach !== 'string' || !/^[a-z0-9]{6,40}$/i.test(p.idCoach)) return null;
  if (typeof p.pseudo !== 'string' || p.pseudo.trim().length < 3 || p.pseudo.trim().length > 16) return null;
  return { pseudo: pseudoAffichable(p.pseudo.trim()), idCoach: p.idCoach };
}
