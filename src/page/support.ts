// Page Support avec JARVIS (Corentin, 02/12/2026, maquette C avec A et B) : sans IA payante. JARVIS répond avec
// des textes écrits à l'avance : questions fréquentes, problèmes connus et leur solution, choix rapides qui
// préparent le signalement. Ce fichier ne contient que les textes et les règles (aucun affichage) : il est
// testé (tests/support.test.ts) et tenu à jour par JARVIS-admin (skill /jarvis) quand un problème est corrigé.

import type { StatutSignalement, ThemeSignalement } from '../../functions/src/signalements-regles';
import { CHAMPIONNAT, DEFI_JOUR, EVENEMENT_NOEL, REGLES } from '../moteur';

// Les 7 visages de JARVIS (public/personnages/jarvis/visage-<humeur>.webp).
export const HUMEURS_JARVIS = ['sourire', 'fier', 'rire', 'serieux', 'etonne', 'malin', 'reflechit'] as const;
export type HumeurJarvis = (typeof HUMEURS_JARVIS)[number];
export const visageJarvis = (h: HumeurJarvis) => `personnages/jarvis/visage-${h}.webp`;
export const POSES_JARVIS = ['presente', 'bras-croises', 'accueil', 'tablette', 'idee', 'victoire', 'desole'] as const;
export type PoseJarvis = (typeof POSES_JARVIS)[number];
export const poseJarvis = (p: PoseJarvis) => `personnages/jarvis/pose-${p}.webp`;

export const ACCUEIL_SUPPORT = 'Bonjour, coach. Je suis JARVIS, l\'assistant du jeu. Dis-moi ce qui t\'amène : je connais les questions les plus fréquentes et les problèmes déjà repérés.';

// ---------- Questions fréquentes ----------

export interface QuestionSupport { id: string; question: string; reponse: string; humeur: HumeurJarvis; mots?: string[] } // mots : reconnus dans le chat général (sans accents, en minuscules)

export const FAQ_SUPPORT: QuestionSupport[] = [
  { id: 'sauvegarde', mots: ['perdre ma collection','perdu ma collection','sauvegarde','nouveau telephone','changer de telephone','mon compte'], humeur: 'serieux', question: 'Comment ne pas perdre ma collection ?',
    reponse: 'Crée un compte (Profil, Plus, « Mon compte ») : ta collection est alors gardée en ligne. Sur un nouveau téléphone, choisis « J\'ai déjà un compte » et connecte-toi avec la même adresse.' },
  { id: 'pieces', mots: ['pieces','gagner des boosters','avoir des boosters','gagner des cartes','argent'], humeur: 'malin', question: 'Comment gagner des pièces et des boosters ?',
    reponse: 'En gagnant des combats, avec les quêtes du jour et de la semaine, la saison, les tournois et les événements. La boutique propose aussi des offres chaque jour.' },
  { id: 'classe', mots: ['combat classe','classes','classement','division'], humeur: 'fier', question: 'C\'est quoi un combat classé ?',
    reponse: 'Un combat en ligne qui compte pour le classement. Si aucun joueur n\'est libre, je te trouve un adversaire de ton niveau parmi les lutteurs des autres joueurs, joué par l\'ordinateur.' },
  { id: 'semaine', mots: ['code createur','carte createur','codes createurs'], humeur: 'fier', question: 'Comment gagner un code créateur ?',
    reponse: 'Les meilleurs joueurs de chaque classement de la semaine reçoivent des cartes créateurs, le dimanche à midi. Les pôles les mieux classés du mois aussi.' },
  { id: 'photo', mots: ['ma photo','photo sur ma carte','illustration','image stylisee'], humeur: 'sourire', question: 'Quand ma photo apparaîtra-t-elle sur ma carte ?',
    reponse: 'Ta photo est transformée en illustration avant d\'apparaître sur ta carte Personnage. Ça peut prendre quelques jours. Ta photo d\'origine n\'est jamais montrée aux autres joueurs.' },
  { id: 'noel', mots: ['cartes de noel','carte noel','cartes noel','serie noel'], humeur: 'rire', question: 'Où trouver les cartes de Noël ?',
    reponse: 'Dans le calendrier de l\'Avent (un cadeau par jour) et, jusqu\'au 31 décembre, parfois dans les boosters : plus le booster est rare, plus la chance est grande.' },
  { id: 'en-ligne', mots: ['jouer avec mes amis','jouer avec un ami','ajouter un ami','ajouter des amis','defier'], humeur: 'sourire', question: 'Comment jouer avec mes amis ?',
    reponse: 'Affronte un ami avec un code de salle (Combat entre amis), sur le tapis ou aux cartes, puis ajoute-le en ami. Si vous êtes amis tous les deux, « Défier » (sur le tapis ou aux cartes), échange et message apparaissent à côté de son pseudo. Rejoins aussi un pôle pour son Championnat par équipe.' },
  { id: 'endurance', mots: ['endurance','zone verte','zone rouge','precision','rate mon action','action ratee'], humeur: 'reflechit', question: 'Pourquoi mon action rate-t-elle ?',
    reponse: `Regarde la barre d'endurance : en zone verte, l'action réussit à coup sûr ; en orange, ${Math.round(REGLES.precision.chanceOrange * 100)} % de chances ; en rouge, ${Math.round(REGLES.precision.chanceRouge * 100)} %. Une défense ou une feinte de temps en temps te laisse récupérer.` },
  { id: 'objets', mots: ['objet','objets','maillot','casque','ecouteurs','chaussures','equiper'], humeur: 'malin', question: 'Comment marchent les objets ?',
    reponse: 'Touche une carte Lutteur : ses objets sont dans le cadre « Objets », ton stock dans l\'onglet Objets de la Collection. 4 emplacements (maillot, casque ou écouteurs, outil, chaussures), 3 niveaux. Tu peux les retirer quand tu veux. On les gagne aux événements : quêtes, défi du jour, Marché.' },
  { id: 'defi-jour', mots: ['defi du jour','defi de claude','defi quotidien'], humeur: 'fier', question: 'C\'est quoi le Défi du jour ?',
    reponse: `Un combat imposé chaque jour, dans l'écran Combat. En semaine : ${DEFI_JOUR.semaine.medailles} médailles et ${DEFI_JOUR.semaine.pieces} pièces ; le week-end : un booster. Moins tu fais d'essais, plus tu gagnes (le 1er essai ne compte pas).` },
  { id: 'jetons', mots: ['jeton','jetons','marche de noel','flocon'], humeur: 'rire', question: 'À quoi servent les jetons ❄ ?',
    reponse: `Pendant Noël, ils se dépensent au Marché de Noël (Boutique) : styles, cartes, boosters et objets. Après l'événement, chaque jeton restant devient ${EVENEMENT_NOEL.jetons.piecesParJeton} pièces.` },
  { id: 'equipes', mots: ['plusieurs equipes','nouvelle equipe','bonus d equipe','bonus equipe','mon equipe'], humeur: 'sourire', question: 'Comment avoir plusieurs équipes et un bonus ?',
    reponse: `Mon équipe en compte jusqu'à ${REGLES.equipe.niveauxEquipes.length}, ouvertes aux niveaux de compte ${REGLES.equipe.niveauxEquipes.join(', ')}. Bonus pour des cartes d'une même nation, spéciale ou série (coach compris) : ${REGLES.equipe.paliers.map((p) => `${p.cartes} = +${p.bonus} %`).join(', ')}.` },
  { id: 'reactions', mots: ['reaction','reactions','badge','badges','emoji'], humeur: 'sourire', question: 'Comment avoir des réactions et des badges ?',
    reponse: 'Dans Profil, « Mes réactions » : 8 sont offertes, 8 autres se gagnent avec ton niveau et tes badges. Les badges se débloquent au fil de tes exploits et restent à vie dans ton profil.' },
  { id: 'd1', mots: ['d1','championnat par equipe','championnat','inscrire mon equipe','inscription equipe'], humeur: 'fier', question: 'C\'est quoi la D1 par équipe ?',
    reponse: `Un championnat entre joueurs, annoncé par Darius et dans le chat quand les inscriptions ouvrent. Inscris Mon équipe (5 lutteurs et ton coach) dans Tournois, pour ${CHAMPIONNAT.inscription} pièces. Puis un tour tous les ${CHAMPIONNAT.tourJours} jours : tes 5 duels contre l'équipe d'un autre joueur, jouée par l'ordinateur. Chaque match gagné rapporte ${CHAMPIONNAT.match.medailles} médailles et ${CHAMPIONNAT.match.pieces} pièces.` },
  { id: 'entrainement-pole', mots: ['entrainement du jour','stage de la semaine','quete du pole','quetes du pole'], humeur: 'sourire', question: 'C\'est quoi l\'Entraînement du jour et le Stage de la semaine ?',
    reponse: 'Les quêtes de ton pôle, dans Mon pôle : une nouvelle chaque jour, une autre pour la semaine. Chaque membre qui réussit gagne des pièces, et les 3 premiers du pôle gagnent des boosters en plus. Les récompenses arrivent juste après minuit.' },
  { id: 'bouton-bug', mots: ['petit rond','bouton jarvis','bouton rond'], humeur: 'reflechit', question: 'À quoi sert le petit rond avec mon visage ?',
    reponse: 'Il m\'appelle depuis n\'importe quel écran. Si tu signales un problème, je joins une photo de l\'écran où tu étais : c\'est le meilleur moyen de me le montrer. Sur l\'accueil, fais-le glisser où tu veux. Tu peux aussi le masquer (Profil, Plus).' },
];

// ---------- Problèmes connus (B) ----------

export interface ProblemeConnu {
  id: string; theme: ThemeSignalement; titre: string; solution: string; humeur: HumeurJarvis;
  mots: string[]; // mots qui le font reconnaître dans la description du joueur (sans accents, en minuscules)
}

// Tenu à jour par JARVIS-admin : un problème corrigé dans une version reste ici quelques semaines avec la
// solution « mets le jeu à jour », puis est retiré.
export const PROBLEMES_CONNUS: ProblemeConnu[] = [
  { id: 'avent', theme: 'boutique', humeur: 'reflechit', titre: 'Le calendrier de l\'Avent ne s\'affiche pas',
    solution: 'Le cadeau du jour arrive à minuit (heure de Paris). Si la bannière manque, le jeu réessaie tout seul toutes les 2 minutes : ferme et rouvre le jeu pour aller plus vite.',
    mots: ['avent', 'calendrier', 'banniere', 'cadeau du jour'] },
  { id: 'pastille', theme: 'affichage', humeur: 'etonne', titre: 'Un chiffre sur un bouton, mais rien dedans',
    solution: 'C\'était un défaut d\'une ancienne version. Recharge le jeu (ferme-le et rouvre-le) pour avoir la dernière version.',
    mots: ['pastille', 'chiffre', 'rien dedans', 'notification', 'badge', 'modes'] },
  { id: 'photo', theme: 'cartes', humeur: 'sourire', titre: 'Ma photo n\'apparaît pas sur ma carte',
    solution: 'Ta photo est d\'abord transformée en illustration, puis validée : ça prend quelques jours. Si le jeu te demande de la renvoyer, c\'est qu\'elle était trop petite pour une belle carte.',
    mots: ['photo', 'ma carte', 'personnage', 'illustration', 'renvoyer'] },
  { id: 'partie-arretee', theme: 'combat', humeur: 'serieux', titre: 'Ma partie s\'est arrêtée toute seule',
    solution: 'Une mise à jour du jeu arrête la partie en cours : elle n\'est ni gagnée ni perdue, tu peux la relancer.',
    mots: ['arrete', 'arretee', 'coupe', 'mise a jour', 'partie perdue'] },
  { id: 'collection', theme: 'cartes', humeur: 'serieux', titre: 'J\'ai perdu ma collection',
    solution: 'Sans compte, la collection reste sur le téléphone. Si tu avais un compte : « J\'ai déjà un compte » et connecte-toi avec la même adresse. Sinon, envoie un signalement avec ton pseudo.',
    mots: ['perdu', 'collection', 'disparu', 'nouveau telephone', 'sauvegarde', 'efface'] },
  { id: 'achat', theme: 'boutique', humeur: 'serieux', titre: 'J\'ai payé mais je n\'ai rien reçu',
    solution: 'Vérifie que tu es connecté au compte qui a payé, puis recharge le jeu : l\'achat arrive en quelques secondes. Sinon, envoie un signalement avec l\'adresse de ton compte : on vérifie chaque paiement.',
    mots: ['paye', 'achat', 'rien recu', 'pas recu', 'argent', 'euros', 'pass'] },
  { id: 'reseau', theme: 'en-ligne', humeur: 'reflechit', titre: 'Pas d\'adversaire ou pas de connexion',
    solution: 'Le jeu en ligne a besoin d\'internet. En combat classé, si personne n\'est libre, un adversaire joué par l\'ordinateur arrive. Tes messages partent tout seuls à la prochaine connexion.',
    mots: ['connexion', 'reseau', 'internet', 'adversaire', 'attente', 'en ligne', 'charge'] },
  { id: 'ecran-blanc', theme: 'affichage', humeur: 'etonne', titre: 'L\'écran reste blanc ou figé',
    solution: 'Ferme complètement le jeu et rouvre-le. Si tu l\'as installé, ouvre-le depuis son icône. Ta collection est gardée.',
    mots: ['blanc', 'fige', 'bloque', 'noir', 'plante', 'ne charge pas'] },
  { id: 'capture', theme: 'autre', humeur: 'reflechit', titre: 'La capture automatique n\'a pas marché',
    solution: 'Prends une capture d\'écran avec ton téléphone, puis ajoute-la dans le signalement avec « Ajouter une capture d\'écran ».',
    mots: ['capture', 'photo de l\'ecran'] },
];

// Texte sans accents, en minuscules (pour reconnaître les mots du joueur).
export const simplifier = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '\'');

// Les problèmes connus qui ressemblent à ce que dit le joueur (thème choisi et/ou description), au plus `max`.
// Chaque mot reconnu vaut 2 points, le même thème 1 point ; sans description, tous ceux du thème.
export function chercherProblemes(texte: string, theme: string = '', max = 3): ProblemeConnu[] {
  const t = simplifier(texte);
  const notes = PROBLEMES_CONNUS.map((p, i) => {
    const mots = p.mots.filter((m) => t.includes(simplifier(m))).length;
    return { p, i, n: mots * 2 + (theme && p.theme === theme ? 1 : 0) };
  });
  return notes.filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, max).map((x) => x.p);
}

// Chat général (04/12/2026) : JARVIS répond quand il reconnaît une question sur le jeu (un « ? » ou un mot de
// question, et au moins un mot connu de sa FAQ ou d'un problème connu). null : il laisse les joueurs discuter.
const MOTS_QUESTION = ['?', 'comment', 'pourquoi', 'ou trouver', 'ou est', 'quand', 'c\'est quoi', 'cest quoi', 'qu\'est-ce', 'quest ce', 'aide', 'help', 'bug', 'marche pas', 'fonctionne pas', 'je comprends pas', 'je trouve pas'];
export function reponseChatJarvis(texte: string): string | null {
  const t = simplifier(texte);
  if (!MOTS_QUESTION.some((m) => t.includes(m))) return null;
  let meilleur: { n: number; r: string } | null = null;
  for (const q of FAQ_SUPPORT) {
    const n = (q.mots ?? []).filter((m) => t.includes(simplifier(m))).length;
    if (n && (!meilleur || n > meilleur.n)) meilleur = { n, r: q.reponse };
  }
  const p = chercherProblemes(texte, '', 1)[0];
  const np = p ? p.mots.filter((m) => t.includes(simplifier(m))).length : 0;
  if (p && np >= 2 && (!meilleur || np > meilleur.n)) meilleur = { n: np, r: `${p.titre} ? ${p.solution}` };
  return meilleur ? meilleur.r : null;
}

// ---------- Choix rapides (A) : préparent le signalement ----------

export interface ChoixRapide { id: string; nom: string; theme: ThemeSignalement; debut: string }

export const CHOIX_RAPIDES: ChoixRapide[] = [
  { id: 'affichage', nom: 'Un écran s\'affiche mal', theme: 'affichage', debut: 'Sur l\'écran ' },
  { id: 'combat', nom: 'Un souci pendant un combat', theme: 'combat', debut: 'Pendant le combat, ' },
  { id: 'cartes', nom: 'Une carte manque ou est fausse', theme: 'cartes', debut: 'La carte ' },
  { id: 'boutique', nom: 'Pièces, boosters, récompenses', theme: 'boutique', debut: 'Je n\'ai pas reçu ' },
  { id: 'en-ligne', nom: 'En ligne, amis, pôles', theme: 'en-ligne', debut: 'En ligne, ' },
  { id: 'textes', nom: 'Un texte est faux', theme: 'textes', debut: 'Le texte ' },
  { id: 'autre', nom: 'Autre chose', theme: 'autre', debut: '' },
];

// Ce que JARVIS dit après un choix rapide, selon qu'il connaît déjà des problèmes de ce thème.
export const repliqueChoix = (n: number) => n
  ? 'Je connais déjà ces problèmes-là. L\'un d\'eux ressemble au tien ?'
  : 'Je ne connais pas encore de problème de ce côté. Décris-moi ce qui s\'est passé : je transmets à Corentin.';

export const REPLIQUE_REGLE = 'Parfait, ravi d\'avoir pu aider. Bon combat, coach !';

// ---------- Mes signalements : ce que le joueur voit du suivi ----------

export function etatPourJoueur(statut: StatutSignalement): { texte: string; humeur: HumeurJarvis } {
  if (statut === 'traite') return { texte: 'Traité', humeur: 'fier' };
  if (statut === 'en-cours') return { texte: 'JARVIS l\'étudie', humeur: 'reflechit' };
  return { texte: 'Bien reçu', humeur: 'sourire' };
}
