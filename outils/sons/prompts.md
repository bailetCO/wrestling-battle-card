# Sons du jeu : les prompts (lot son, audit premium du 13/12/2026)

Générés sur Higgsfield (compte de Corentin), sans voix ni paroles. Le fichier brut téléchargé prend le nom de la
colonne « brut » (`<brut>.mp3`), puis `bash outils/sons/fabriquer.sh <dossier des bruts>` fabrique `public/sons/`.
Licence : sons générés par Corentin sur son abonnement Higgsfield (usage commercial). Les bruitages de la bibliothèque
Epidemic Sound proposée par Higgsfield n'ont pas été pris : leur licence couvre « une piste dans une vidéo », pas un jeu.

## Bruitages (12C) : modèle `mirelo_text_to_audio` (Mirelo SFX)

| brut | durée demandée | prompt |
|---|---|---|
| clic2 | 1 s | close-up loud single click of a small plastic button, one short sharp transient then complete silence |
| action3 | 1 s | one loud short whoosh of a fast swinging arm, close-up, single swish then silence |
| marque | 2 s | wrestler scores a takedown: solid body thud on a foam wrestling mat followed by a short burst of crowd cheering, no words |
| encaisse3 | 1 s | one single heavy body slam on a gym mat, loud deep thud with a slap, one impact then complete silence |
| bloque3 | 1 s | loud close-up single hit on a thick leather punching pad, dull muffled thump, one impact then complete silence |
| rate | 1 s | fast whoosh through empty air, missed grab, light swish, short |
| periode | 2 s | referee whistle, two short sharp blasts, sports gym |
| alerte | 1 s | soft deep heartbeat, two muffled thumps, tension warning, short |
| tombe | 3 s | huge wrestling pin: very heavy body slam on a wrestling mat, deep boom impact, then an excited arena crowd roar, no words |
| victoire | 3 s | arena crowd cheering and clapping in celebration, short excited burst, no words |
| defaite | 2 s | gentle short descending marimba notes, soft disappointment jingle, mobile game lose sound, warm and not harsh |
| niveau | 2 s | level up sound for a mobile game, bright ascending sparkling chimes and bells, magical and rewarding |
| palier | 2 s | achievement unlocked, warm ascending harp glissando with golden bell shimmer, triumphant and short |
| booster | 2 s | trading card booster pack being torn open, shiny foil wrapper rip and crinkle, short |
| gain | 1 s | a few gold coins clinking and dropping into a pile, bright reward jingle, short |
| pop3 | 1 s | single cute cartoon pop sound, loud and round, like a cork popping softly, then complete silence |
| commune2 | 1 s | close-up loud single playing card flip, one sharp paper snap on a table, then silence |
| cloche3 | 2 s | one clear bright small bell ding with a soft shimmer tail, loud, close-up, clean (carte rare, avec commune2) |
| epique2 | 2 s | loud magical sparkle: rising shimmering chimes swell ending on a bright bell, close-up, clean studio sound |
| legendaire2 | 3 s | loud bright golden magical reveal: quick whoosh into a big shimmering chime chord with sparkles, triumphant, clean studio sound |
| champion | 3 s | epic champion card reveal: deep cinematic boom impact followed by triumphant shimmering bells and sparkles, short |

## Bruits du monde (12A) : modèle `mirelo_text_to_audio`, 30 s chacun

| brut | fichier | prompt |
|---|---|---|
| amb-plage | fond-plage | calm tropical beach ambience in daytime: gentle ocean waves rolling on sand, light sea breeze, a few distant seagulls, steady and peaceful, no music, no voices |
| amb-nuit | fond-nuit | calm tropical island at night ambience: very soft gentle waves on the shore, crickets and tree frogs chirping, warm quiet night, steady, no music, no voices |
| amb-salle | fond-salle | indoor wrestling gym room tone: soft distant murmur of people training, occasional muffled thuds on foam mats, shoes squeaking softly, large hall reverb, steady background, no music, no clear words |
| amb-ville | fond-ville | distant New York city street ambience: soft steady traffic rumble, faraway car horns, light wind between buildings, calm background, no music, no clear words |

## Musiques (12B) : modèle `elevenlabs_music_v2_5`, instrumental (`force_instrumental: true`)

| brut | fichier | durée demandée | prompt |
|---|---|---|---|
| mus-monde | musique-monde | 60 s | Light, sunny Caribbean sports theme for a mobile game world map: steel drums, marimba, ukulele, soft shaker and light hand percussion, bouncy relaxed groove at 100 BPM, positive and adventurous, gentle unobtrusive background music, instrumental only, steady energy from start to end so it can loop seamlessly |
| mus-combat | musique-combat | 45 s | Energetic sports battle music for a mobile wrestling card game: driving drums, punchy bass, Caribbean percussion accents, short brass stabs, steady 128 BPM, tense and motivating, instrumental only, constant intensity from start to end so it can loop seamlessly |
| mus-victoire | musique-victoire | 6 s | Short triumphant victory fanfare for a sports game: bright brass and timpani roll with a steel drum flourish, celebratory and joyful, ends on a clear final chord, instrumental only |
