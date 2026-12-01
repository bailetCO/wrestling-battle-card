# Compte rendu — Analyse de sécurité et de qualité de Wrestling Battle Card

*Analyse en lecture seule (aucun fichier du jeu modifié). Branche `claude/vigilant-pasteur-p8xk4t`, version 0.65.0.
Tests automatiques : 598/598 au vert. Vérification des types : propre. `npm run verifier-cahier` : aucune différence sur les 120 lutteurs.*

> ⚠️ Pendant l'analyse, `main` a avancé (0.65.1, puis 0.65.2 sur d'autres branches). Je n'ai pas fusionné pour ne pas fausser les numéros de ligne de ce rapport. Bonne nouvelle au passage : le correctif du message « En attente de synchronisation… » (signalé au tour précédent) est déjà fait sur `origin/refonte-visuelle` (0.65.2).

---

## 1. Verdict en une phrase

**Le jeu est bien plus solide que la moyenne pour un projet de cette taille.** Il y a un vrai travail de sécurité (audits C1, S1–S11 déjà menés). Je n'ai trouvé **aucune faille critique** : personne ne peut se fabriquer des pièces, un pass, des cartes payantes, ni forger une victoire « sortie de nulle part ». Les problèmes restants sont de gravité **moyenne** et tournent tous autour du même principe : **par endroits, le serveur fait confiance à ce que le téléphone déclare au lieu de le vérifier.** Cela ouvre de la triche qui gêne les *autres* joueurs (classements, guerres de clan), sans permettre de voler de l'argent réel.

---

## 2. Ce qui est déjà solide (à ne pas casser)

- **Paiements (Stripe).** Le prix est fixé par le serveur, le message de paiement est signé et vérifié, chaque paiement n'est crédité qu'une seule fois. Le jeu ne voit jamais la carte bancaire. *(functions/src/paiements.ts)*
- **Portefeuille** (pièces/pass achetés) : écrit **uniquement** par le serveur. Le joueur ne peut que le lire. *(firestore.rules, règle `portefeuilles`)*
- **Combats de guerre de clan : rejoués par le serveur.** Le serveur tire lui-même le hasard, prend les fiches depuis sa base (pas depuis le téléphone), rejoue les 5 duels et compte lui-même les victoires. Impossible de renvoyer un faux score. *(functions/src/verif-guerre.ts, clans.ts:178)*
- **Événements cadeau** : chaque cadeau crédité une seule fois (identifiant unique, transaction) — pas de double réclamation.
- **Rôle administrateur** : double verrou (empreinte d'e-mail + fiche créée à la main dans la console + e-mail vérifié), côté serveur ET côté règles. Le bouton admin côté téléphone n'est que cosmétique ; même affiché de force, le serveur refuse.
- **Gestion de clan** : promouvoir / exclure / changer le code exigent bien le rôle Coach ou adjoint, tout en transaction.
- **Protection anti-XSS cohérente.** Tout texte venu de l'adversaire (pseudo, nom de lutteur, message de chat de clan) est échappé au moment de l'affichage (`echap`), partout où je l'ai tracé : écran de salle, liste d'amis, bandeau de combat, chat de clan. **Pas d'injection de code trouvée.**
- **Classements en ligne** : le serveur limite le débit (au plus +25/combat, 30 combats/jour, 60 s/combat) — on ne peut pas sauter au Top 10 d'un coup.
- **Robustesse des sauvegardes** : `try/catch` partout autour de localStorage (ne plante pas en navigation privée), copie de secours si la sauvegarde est illisible, verrou contre deux onglets ouverts.

---

## 3. Failles réelles, par gravité

### 🟠 MOYEN

#### M1 — Grade et étoiles des cartes « crus sur parole » en combat en ligne (déjà connu : S7)
- **Où** : `src/page/enligne.ts:405` (le téléphone annonce `gr` = grade et `et` = étoiles) et `enligne.ts:623` (l'adversaire reconstruit la carte avec `avecGrade(carte, gr, et)`).
- **Mécanisme** : en mode « nos collections », chaque joueur *déclare* le grade et les étoiles de sa carte. Le téléphone d'en face le croit. La validation borne les valeurs (grade 1–10) mais **ne vérifie pas que le joueur possède vraiment cette carte à ce niveau**.
- **Exploitable** : oui, avec un téléphone/console modifié. Un tricheur joue des cartes au grade et aux étoiles **maximum**, non méritées, contre de vrais humains — et ces combats comptent au classement en ligne.
- **Impact** : équité des combats classés et du classement. **Gêne les autres joueurs.**
- **Piste** : faire porter au combat en ligne une carte vérifiée côté serveur (comme pour la guerre de clan), ou au minimum borner le grade au niveau réellement atteignable.

#### M2 — La « graine » de la guerre de clan est révélée au téléphone → tombé toujours gagné
- **Où** : `functions/src/clans.ts:166` renvoie la guerre complète au téléphone, **graines comprises** (il en a besoin pour rejouer l'animation). Le tombé : `src/moteur/combat.ts:418-419`. La face est crue sur parole : `src/page/partie.ts:183`.
- **Mécanisme** : au pile ou face d'un tombé, la pièce (`piece = pile/face`) est tirée de la graine. Comme le téléphone connaît la graine **à l'avance**, un client modifié peut **toujours annoncer la bonne face et ne jamais se faire tomber** — et, plus largement, connaître les coups de l'ordinateur et jouer parfaitement. Le rejeu serveur valide que les coups sont « permis », mais un joueur en information parfaite gagne beaucoup plus de duels.
- **Exploitable** : oui, de façon fiable pour l'immunité au tombé. Le délai minimal (2 s/tour) n'arrête pas un calcul préparé à l'avance.
- **Impact** : points de guerre et récompenses de clan non mérités. **Gêne tout le classement des clans.**
- **Piste** : garder les graines côté serveur (ne révéler les coups de l'ordinateur que tour par tour), ou tirer le pile/face indépendamment de ce que le client annonce.

#### M3 — Les « médailles » qui font la puissance d'un clan ne sont pas vérifiées
- **Où** : `functions/src/clans-regles.ts:91` (`verifierProfil` prend `medailles` du téléphone, plafonné à 2600) → `functions/src/puissance-clan.ts` (somme) → coffres : `functions/src/guerre.ts:63-77`.
- **Mécanisme** : la puissance d'un clan = somme des médailles **déclarées** par ses membres. Aucun registre serveur ne dit combien de médailles chacun a vraiment gagnées. N'importe quel membre, même nouveau, peut déclarer le maximum (2600).
- **Exploitable** : oui. La puissance du clan est fabricable, ce qui donne chaque semaine, à **tous** les membres, un vrai coffre crédité au portefeuille (jusqu'à 100 pièces + 1 booster épique par membre au palier 5) et un bonus en guerre. L'effet est borné (2600/membre) mais réel et répété chaque semaine.
- **Impact** : pièces et boosters non mérités + classement de puissance des clans faussé. **Gêne les autres.**
- **Piste** : asseoir les récompenses sur une valeur vérifiée par le serveur, pas sur un nombre déclaré.

#### M4 — Salles en ligne sur relais publics + file d'attente lisible (déjà connu : S9)
- **Où** : `src/page/enligne.ts` (relais publics MQTT en secours) ; file d'attente lisible par tout joueur connecté (`firestore.rules`, règle `attente`, `d` = division ; `firebase.ts`).
- **Mécanisme** : les salles de secours passent par des serveurs publics gratuits ; la file d'attente du mode classé est lisible par tout compte connecté (pseudos, codes de salle). De plus, un code de salle ne fait que **4 lettres** (~280 000 possibilités) : un compte connecté qui devine un code peut lire et écrire dans la salle (espionner la présence de l'adversaire, perturber).
- **Exploitable** : oui mais limité — salles éphémères, et le protocole valide chaque présence. Surtout de la gêne/indiscrétion.
- **Impact** : vie privée (pseudo, deck visibles) et possibilité de grief. Faible à moyen.
- **Piste** : prévu « après la bêta » (passage à Firebase pour tout). Allonger le code de salle réduirait déjà le risque de devinette.

---

### 🟡 FAIBLE

#### F1 — Triche locale de la sauvegarde (médailles, pièces, cartes, pass) — mais **solo, sans victime**
- **Où** : `src/page/collection.ts:573` (`medailles`, sans plafond), `:657` (`dollars`/pièces, sans plafond), `:570` (`toutDebloque`), `:563-565` (cartes/grades/étoiles recopiés).
- **Mécanisme** : la sauvegarde locale est du **JSON en clair, sans signature**. Avec la console du navigateur, un joueur se met 1 000 000 de médailles, toutes les cartes légendaires, le pass, etc.
- **Impact** : **aucun sur les autres**, tant que ça reste local — c'est un jeu surtout solo. Le faux pass local reste cosmétique (le vrai droit payant vient du portefeuille serveur). **Devient gênant seulement via M1 et M3** (ce que le joueur déclare ensuite en ligne/clan).
- **Note** : le code lui-même l'assume (« ce n'est pas une protection contre un tricheur décidé »). À ne traiter en priorité que pour la partie qui remonte en ligne (M1/M3).

#### F2 — « Vision de jeu » en ligne : l'aperçu montré n'est pas lié à l'engagement secret
- **Où** : `src/page/enligne.ts` (le champ `ap` = 2 actions montrées à l'adversaire qui a l'initiative).
- **Mécanisme** : le joueur sans initiative publie 2 actions « possibles » censées contenir sa vraie action. Un client modifié peut en montrer **2 fausses**. Le vrai coup, lui, reste verrouillé par l'empreinte secrète (il ne peut pas tricher le résultat), mais il **trompe** l'aperçu « Vision de jeu » de l'adversaire.
- **Impact** : l'adversaire perd l'avantage légitime de la Vision de jeu. Petit déséquilibre, nécessite un client modifié.
- **Piste** : vérifier que les 2 actions montrées contiennent bien l'action révélée ensuite.

#### F3 — Course possible entre l'enregistrement automatique et l'écran « choisir » (cloud ↔ local)
- **Où** : `src/page/compte.ts:166` (enregistrement auto 4 s après chaque changement).
- **Mécanisme** : au moment de choisir entre sauvegarde locale et cloud, l'enregistrement automatique pousse toujours le local vers le cloud (dernier qui écrit gagne). Si un changement survient avant que le joueur ait tranché, un local moindre *pourrait* écraser un meilleur cloud. **À confirmer** selon le verrouillage de l'écran de décision.
- **Impact** : perte de progression possible dans un cas de bordure. Faible.

#### F4 — Détails de durcissement (non exploitables aujourd'hui)
- `echap` n'échappe pas l'apostrophe ni l'accent grave. **Sans conséquence ici** : aucun attribut HTML n'utilise de guillemets simples avec une valeur venue d'un pair (vérifié). À garder en tête si on ajoute des attributs plus tard.
- Le commentaire « pseudo toujours échappé (pseudoAffichable) » dans `enligne.ts:152` est **trompeur** : `pseudoAffichable` filtre seulement les gros mots, c'est `echap` (appelé ailleurs) qui protège. L'affichage est sûr, mais le commentaire mériterait d'être corrigé.
- `d.rapports` (guerre) n'a pas de borne de longueur explicite ; charge négligeable, borné par la taille de requête. À noter sans urgence.

---

## 4. Incohérences / qualité

- **`verifier-cahier` au vert** : les 120 lutteurs du code correspondent au cahier des charges. (Le script ne compare que les lutteurs, pas les règles d'économie ou de sécurité.)
- **Avant d'ouvrir les vrais paiements** : Stripe est encore en mode test ; les mentions légales / CGV contiennent des « [À COMPLÉTER] » (SIRET, adresse, TVA, médiateur). Bloquant pour de l'argent réel.
- **Équilibrage** (signalé dans `AUDIT_AVANT_BETA.md`) : ~14 lutteurs jugés trop forts, 7 trop faibles, 4 trop dépendants du niveau de jeu. Non corrigé — à traiter avec la compétence `/equilibrage` quand tu voudras.
- **Points connus laissés volontairement « après la bêta »** : S6 (hasard de guerre gardé tour par tour côté serveur — partiellement couvert par le rejeu), S7 (= M1 ci-dessus), S9 (= M4), S10/S11 (remboursements et faux parrainages, surveillance manuelle).

---

## 5. Recommandations, par ordre de priorité

1. **Traiter M1 (grades/étoiles vérifiés côté serveur en ligne).** C'est le vecteur de triche qui dégrade le plus l'expérience des autres joueurs en combat classé. C'est aussi ce qui rend la triche locale (F1) « méchante ».
2. **Traiter M2 et M3 (guerre de clan).** Soit garder la graine côté serveur, soit ne pas asseoir des récompenses réelles (pièces, boosters) sur des valeurs déclarées par le téléphone.
3. **M4** : allonger le code de salle et/ou finir le passage à Firebase pour le mode en ligne (déjà prévu).
4. **Avant tout vrai paiement** : compléter les mentions légales et passer Stripe en mode réel.
5. **Petits nettoyages** : corriger le commentaire trompeur (F4), confirmer la course F3, borner `d.rapports`.

Le reste (triche purement locale, solo) est **à basse priorité** : c'est un jeu surtout solo, et un joueur qui se « donne » des cartes ne nuit qu'à son propre plaisir tant que ça ne remonte pas en ligne.

---

## 6. Méthode et portée

- **Comment** : lecture du code (règles Firebase, Cloud Functions, protocole en ligne, affichage), exécution des tests (598 ✅) et de la vérification des types, recherche ciblée des points d'affichage de données venues d'autrui (XSS), analyse du schéma anti-triche du combat en ligne (engagement secret + révélation), et deux explorations parallèles (backend / triche locale).
- **Ce qui n'a pas été fait** : pas de test d'intrusion réel contre le Firebase en production (analyse du code des règles seulement), pas d'exécution des vraies Cloud Functions, pas de revue de l'équilibrage chiffré.
- **Aucun fichier du jeu modifié.** Seul ce rapport a été ajouté.
