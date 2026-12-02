---
name: note
description: Organise les idées que Corentin dépose en vrac (un message, une liste, des captures) pour Wrestling Battle Card - les regroupe par thème, repère doublons et questions, propose un plan complet par idée (taille, dépendances, ordre conseillé), puis lui fait choisir celles à faire maintenant et celles mises en attente, gardées dans IDEES.md. À utiliser quand l'utilisateur dit « /note », « j'ai des idées », « voici mes idées », ou dépose plusieurs idées d'un coup.
---

# /note : organiser les idées de Corentin

Corentin n'est pas développeur : tout en français simple. On ne code rien pendant /note : on organise, on
propose, il choisit.

## Étapes

1. **Lire** toutes les idées du message (et les captures). Relire `IDEES.md` (idées déjà en attente) : une
   idée qui revient y est signalée (« déjà notée le … ») et fusionnée avec l'ancienne.
2. **Organiser** : une idée par point, regroupées par thème (combat, cartes et collection, communauté et
   amis, événements et récompenses, boutique, administration et outils, communication, graphismes). Repérer
   les doublons et les idées qui dépendent d'une autre.
3. **Comprendre ce qui existe** : pour chaque idée, regarder dans le code et le cahier des charges ce qui
   existe déjà (pour la réutiliser ou dire ce qui change). Lire seulement ce qu'il faut.
4. **Proposer un plan par idée**, court :
   - ce que verra le joueur (ou l'administrateur) ;
   - comment on le fait (en mots simples) ;
   - **taille** : petite (quelques heures), moyenne (une étape), grosse (plusieurs étapes) ;
   - ce qu'il faut de Corentin (illustration avec prompt ChatGPT, clé, compte, décision) ;
   - les **risques** : vie privée et mineurs, triche, coût, dépendance à un service extérieur ;
   - les **questions à trancher**, avec une recommandation pour chacune.
5. **Ordre conseillé** : les petites et sans risque d'abord, puis les moyennes, puis les grosses ; en tenant
   compte des dépendances et des dates (événements, publications du Kit communication).
6. **Faire choisir** (outil de questions, choix multiples) : « à faire maintenant », « en attente », et les
   questions à trancher. Recommandation en premier.
7. **Noter** dans `IDEES.md` (à la racine du dépôt) : les idées en attente et abandonnées, datées, avec leur
   plan court et la raison ; retirer celles qui passent « à faire ». Commit en français.
8. **Ensuite** seulement : réaliser les idées choisies, une étape à la fois, en suivant CLAUDE.md (plan validé,
   tests, comment tester, commit), puis /publier quand Corentin le demande.

## Forme de la réponse

- Un tableau ou une liste par thème : idée → taille → ce qu'il faut de Corentin.
- Puis le plan détaillé seulement des idées moyennes et grosses (les petites tiennent en une ligne).
- Pas de jargon ; les noms de fichiers seulement quand ils aident.
