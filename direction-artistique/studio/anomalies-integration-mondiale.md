# Anomalies restantes — intégration mondiale (0.36.0, 29/11/2026)

Aucune ressource n'a été isolée : les 480 illustrations des 80 lutteurs sont intégrées.

**Traité le 30/11/2026** (validé par Corentin) :
1. Netteté : l'outil d'import recompresse moins fort toute image sous 32 dB (qualité 90, puis 95). 66 images réécrites depuis les originaux du studio (empreintes SHA256 vérifiées) ; 11 restent entre 29 et 32 dB même en qualité 95 (images très détaillées : limite du format WebP, qui garde les couleurs en plus basse résolution ; le « sans perte » les rendrait 6 fois plus lourdes). Poids : +2,9 Mo.
2. Cadrages : les 80 visages contrôlés sur planche ; 69 gardent le cadrage par défaut (validé), 11 recadrés (afrique-defenseur, europe, europe-puissant, georgie-2, -4, -5, -6, kazakhstan-1, -6, turquie-2, -4). Tous notés dans reglages.json.
3. Noms : 11 lutteurs renommés (les 8 ci-dessous et 3 paires proches trouvées ensuite : Rashad Velzari → Orkhan Velzari, Tural Kazveri → Nijat Kazveri, Amadou Darsané → Moussa Darsané). Écarts notés dans reglages.json.
4. Maquette : « Hugo Delmas » remplacé par Lukas Müller.

Le détail d'origine reste ci-dessous pour mémoire.

## 1. Netteté après compression WebP (sous le seuil de 32 dB)

55 images converties pour le jeu. Les originaux PNG du studio ne sont pas en cause.

| Identifiant | Ressource | Qualité | Correction recommandée |
|---|---|---|---|
| kazakhstan-10 | presentation-mini.webp | 28.1 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-9 | presentation-mini.webp | 28.4 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-3 | presentation-mini.webp | 28.5 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-7 | presentation-mini.webp | 29.0 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-2 | presentation-mini.webp | 29.3 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-4 | presentation-mini.webp | 29.5 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-1 | presentation-mini.webp | 29.6 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-6 | presentation-mini.webp | 29.8 dB | Prioritaire : réimporter avec une compression moins forte (qualité WebP plus élevée) |
| kazakhstan-2 | champion.webp | 30.0 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-5 | presentation-mini.webp | 30.1 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-8 | presentation-mini.webp | 30.4 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-9 | commune.webp | 30.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-9 | champion.webp | 30.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-7 | epique.webp | 30.6 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-10 | epique.webp | 30.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-9 | presentation-mini.webp | 30.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-1 | presentation-mini.webp | 30.8 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-puissant | presentation-mini.webp | 30.8 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-7 | champion.webp | 30.9 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-9 | epique.webp | 31.0 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| afrique-explosif | presentation-mini.webp | 31.0 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-10 | commune.webp | 31.1 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-8 | presentation-mini.webp | 31.2 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-8 | presentation-mini.webp | 31.2 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-7 | presentation-mini.webp | 31.2 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-3 | champion.webp | 31.3 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-5 | visage.webp | 31.3 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| afrique-5 | champion.webp | 31.3 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-3 | champion.webp | 31.4 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-1 | champion.webp | 31.4 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-10 | presentation-mini.webp | 31.4 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-10 | presentation-mini.webp | 31.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-4 | champion.webp | 31.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-1 | champion.webp | 31.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-6 | presentation-mini.webp | 31.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-puissant | champion.webp | 31.5 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-4 | presentation-mini.webp | 31.6 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-6 | champion.webp | 31.6 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-4 | epique.webp | 31.6 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| afrique-5 | presentation-mini.webp | 31.6 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-5 | champion.webp | 31.6 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-6 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-1 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-2 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-3 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-10 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| afrique-8 | champion.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-4 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-6 | presentation-mini.webp | 31.7 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-7 | presentation-mini.webp | 31.8 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-8 | presentation-mini.webp | 31.8 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kazakhstan-8 | champion.webp | 31.8 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| azerbaidjan-3 | presentation-mini.webp | 31.9 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| kirghizistan-4 | presentation-mini.webp | 31.9 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |
| europe-5 | presentation-mini.webp | 32.0 dB | Revoir à l'œil ; si flou visible, réimporter avec une compression moins forte pour cette image |

## 2. Cadrage du visage par défaut

80 lutteurs utilisent le cadrage par défaut (visage et vignette). Correction recommandée : contrôler la planche de chaque délégation (`--planche`) et régler les visages mal centrés dans `direction-artistique/studio/reglages.json` (« cadrages »), puis relancer l'importateur avec `--ecrire`.

afrique, afrique-10, afrique-4, afrique-5, afrique-6, afrique-7, afrique-8, afrique-9, afrique-defenseur, afrique-explosif, azerbaidjan-1, azerbaidjan-10, azerbaidjan-2, azerbaidjan-3, azerbaidjan-4, azerbaidjan-5, azerbaidjan-6, azerbaidjan-7, azerbaidjan-8, azerbaidjan-9, europe, europe-10, europe-4, europe-5, europe-6, europe-7, europe-8, europe-9, europe-puissant, europe-technicien, georgie-1, georgie-10, georgie-2, georgie-3, georgie-4, georgie-5, georgie-6, georgie-7, georgie-8, georgie-9, kazakhstan-1, kazakhstan-10, kazakhstan-2, kazakhstan-3, kazakhstan-4, kazakhstan-5, kazakhstan-6, kazakhstan-7, kazakhstan-8, kazakhstan-9, kirghizistan-1, kirghizistan-10, kirghizistan-2, kirghizistan-3, kirghizistan-4, kirghizistan-5, kirghizistan-6, kirghizistan-7, kirghizistan-8, kirghizistan-9, ouzbekistan-1, ouzbekistan-10, ouzbekistan-2, ouzbekistan-3, ouzbekistan-4, ouzbekistan-5, ouzbekistan-6, ouzbekistan-7, ouzbekistan-8, ouzbekistan-9, turquie-1, turquie-10, turquie-2, turquie-3, turquie-4, turquie-5, turquie-6, turquie-7, turquie-8, turquie-9

## 3. Noms à revoir

| Identifiant | Nom | Nature | Correction recommandée |
|---|---|---|---|
| turquie-6 | Cem Yilmaz | Nom d'une personnalité réelle très connue (humoriste turc) | Demander un autre nom au studio |
| afrique-9 | Amadou Diallo | Nom porté par des personnes réelles connues | Vérifier, éventuellement renommer |
| azerbaidjan-6 | Azad Mammadov | Nom courant, possiblement porté par une personne réelle | Vérifier (règle : jamais le nom d'un vrai lutteur) |
| ouzbekistan-6 | Rustam Akhmedov | Nom courant, possiblement porté par une personne réelle | Vérifier (règle : jamais le nom d'un vrai lutteur) |
| ouzbekistan-4 / ouzbekistan-5 | Sardor Mirzavel / Sardor Mirzanel | Noms presque identiques dans la même délégation | Changer l'un des deux |
| afrique-4 / afrique-6 | Bakary N’Dale / Bakary N’Darven | Noms très proches dans la même délégation | Changer l'un des deux |
| turquie-3 / turquie-7 | Emre Yildizhan / Emre Yildarven | Noms très proches dans la même délégation | Changer l'un des deux |
| kirghizistan-6 / kazakhstan-10 | Nurlan Temirbek / Bauran Temirbek | Même nom de famille, deux délégations | Facultatif |

## 4. Documents de conception

La maquette `direction-artistique/refonte-v1/maquette/Tutoriel.dc.html` cite encore « Hugo Delmas » (ancien nom de `europe`, aujourd'hui Lukas Müller). Document de travail seulement, sans effet sur le jeu.
