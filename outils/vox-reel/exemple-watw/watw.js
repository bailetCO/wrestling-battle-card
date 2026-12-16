// Reel « Le tour du monde de la lutte » (WATW 2014-2016) — bande-annonce, 114 s.
// Voix : audio/voix/l00…l21 (narrateur), journaliste.mp3, francois.mp3 — instants dans sons.json.
const NB=' ';
window.PLAN={duree:114, media:'file:///tmp/claude-0/s/547433530820/scratchpad/vox/img/',
 carte:'file:///tmp/claude-0/s/547433530820/scratchpad/vox/outils/carte-donnees.js',
 plans:[
  // 0 · accroche
  {a:0,b:3.9,type:'carte',etapes:[0,1],zoom:2.2,centreY:1000,sansCompteur:true},
  {a:0.3,b:3.9,type:'photo',img:'b/equipe2.jpg',y:720,w:920,titre:['15 ados,','[26 pays]'],hlA:1.0,
   tampon:['2014-2016','Un tour du monde'],tamponA:2.0,zoom:[1,1.06]},
  // 1 · « sur le papier » + collage des luttes
  {a:3.9,b:6.0,type:'photo',img:'b/avion.jpg',y:720,w:920,titre:['Sur le','[papier]'],hlA:.4,zoom:[1,1.1]},
  {a:5.9,b:11.2,type:'photo',img:'b/poing.jpg',y:640,w:880,rot:-4,plaque:'HUILE',plaqueY:170,zoom:[1,1.06]},
  {a:6.5,b:11.2,type:'photo',img:'b/neige.jpg',y:700,w:880,rot:3.5,plaque:'NEIGE',plaqueY:250,zoom:[1,1.06]},
  {a:7.6,b:11.2,type:'photo',img:'b/sciure.jpg',y:660,w:880,rot:-2.2,plaque:'SCIURE',plaqueY:330,zoom:[1,1.06]},
  {a:8.5,b:11.2,type:'photo',img:'b/senegal.jpg',y:730,w:880,rot:4,plaque:'SABLE',plaqueY:410,zoom:[1,1.06]},
  {a:9.3,b:11.2,type:'photo',img:'b/mongolie.jpg',y:690,w:880,rot:-3,plaque:'STEPPE',plaqueY:490,zoom:[1,1.08]},
  // 2-3 · 2013 : la lutte menacée, puis sauvée
  {a:11.2,b:18.8,type:'liste',entete:'SPORTS OLYMPIQUES · JEUX 2020',items:['Athlétisme','Boxe','Judo','Lutte','Natation','Tir à l’arc'],
   barre:'Lutte',barreA:3.1,y:560,titre:['La lutte,','[rayée] des Jeux'+NB+'?'],titreY:250,hlA:3.3,tampon:['Menacée','12.02.2013'],tamponA:3.6,tamponY:1040},
  {a:16.0,b:18.8,type:'deco',tampon:['Sauvée','08.09.2013'],tamponA:.7,tamponY:1220},
  // 4 · François Lassuye
  {a:18.8,b:25.4,type:'photo',img:'b/congres.jpg',y:560,w:920,plaque:'FIN 2013',plaqueY:160,titre:['Un','[passionné]'],titreY:250,hlA:2.2,zoom:[1,1.12],foyer:[.5,.55]},
  {a:20.2,b:25.4,type:'deco',plaque:'FRANÇOIS LASSUYE',plaqueY:1150},
  {a:21.4,b:25.4,type:'deco',plaque:'VICE-PRÉSIDENT FFL · PROF DE SPORT',plaqueY:1222},
  {a:25.4,b:28.4,type:'photo',img:'b/gradins.jpg',y:620,w:920,titre:['La nouvelle','[génération]'],hlA:1.9,zoom:[1,1.1],foyer:[.3,.4]},
  // 5 · le projet
  {a:28.4,b:32.1,type:'photo',img:'b/moi.jpg',y:620,w:920,titre:['15 jeunes','[lutteurs]'],hlA:.9,tampon:['Tour du monde','2014 → 2016'],tamponA:2.6,tamponY:1200,zoom:[1,1.1],foyer:[.47,.4]},
  // 6-7 · le dialogue
  {a:32.1,b:36.8,type:'citation',img:'b/groupe.jpg',y:300,w:920,texte:'Les mômes, lorsque tu les prends comme ça et que tu les emmènes… [t’as pas peur'+NB+'?]',auteur:'Un journaliste · 2014',hlA:3.8,zoom:[1,1.08]},
  {a:36.8,b:39.6,type:'citation',img:'b/congres.jpg',y:300,w:920,texte:'J’ai confiance aux gamins, [ça va bien se passer.]',auteur:'François Lassuye · 2014',hlA:1.4,zoom:[1.05,1.12],foyer:[.5,.55]},
  // 8 · le gag de la pluie (musique coupée)
  {a:39.6,b:40.6,type:'photo',img:'b/pluie.jpg',y:660,w:920,coupe:true,reste:true,rot:0,zoom:[1.04,1.08]},
  // 9-10 · départ, bateau, carnet
  {a:40.6,b:43.6,type:'carte',etapes:[0,3],zoom:1.6,centreY:1040,titre:['Avril 2014'+NB+':','[départ]'],titreY:250,hlA:1.3},
  {a:43.6,b:46.0,type:'photo',img:'b/embarque.jpg',y:660,w:920,plaque:'CAP SUR LA GRÈCE',plaqueY:160,zoom:[1,1.1]},
  {a:46.0,b:50.6,type:'carnet',date:'25/04/2014',texte:'Première fois de ma vie que je vois et que je monte dans un tel bateau.',ecritD:4.2,plaque:'LE CARNET ROUGE',plaqueY:470},
  // 11 · Turquie
  {a:50.6,b:53.2,type:'photo',img:'seq/sd_turquie/0001.jpg',seq:['seq/sd_turquie',141],y:660,w:920,plaque:'TURQUIE · 2014',plaqueY:160,tampon:['Huile','Turquie · 2014'],tamponA:.8},
  {a:53.2,b:55.6,type:'photo',img:'b/huile.jpg',y:660,w:920,titre:['Bon','[courage]'],hlA:.5,zoom:[1,1.15],foyer:[.5,.5]},
  // 12 · la tournée
  {a:55.6,b:59.6,type:'carte',etapes:[4,18],zoom:1.0,centreY:1000},
  {a:59.6,b:61.2,type:'photo',img:'b/bulgarie.jpg',y:660,w:880,rot:-3.5,titre:['À chaque pays,','[sa lutte]'],hlA:1.0},
  {a:60.0,b:61.2,type:'photo',img:'b/sumo2.jpg',y:720,w:880,rot:3},
  {a:60.4,b:61.2,type:'photo',img:'seq/sd_neige/0001.jpg',seq:['seq/sd_neige',60],y:690,w:880,rot:-1.5,tampon:['Canada','Lutte inuite · 2015'],tamponA:.2,tamponY:600},
  // 13 · États-Unis, Wrestling Family
  {a:61.2,b:62.6,type:'photo',img:'b/liberte.jpg',y:660,w:920,plaque:'ÉTATS-UNIS · 2015',plaqueY:160,zoom:[1,1.12]},
  {a:62.6,b:64.8,type:'photo',img:'b/repas.jpg',y:660,w:920,titre:['Toute l’équipe','[chez lui]'],hlA:1.8,zoom:[1,1.1]},
  {a:64.8,b:67.9,type:'photo',img:'b/olympie.jpg',y:660,w:920,titre:['Wrestling','[Family]'],hlA:.9,zoom:[1,1.12]},
  {a:67.9,b:70.7,type:'photo',img:'b/ouzbek.jpg',y:660,w:920,titre:['Partout','dans le [monde]'],hlA:1.4,zoom:[1,1.1]},
  // 14 · Bakou
  {a:70.7,b:77.0,type:'citation',img:'b/bakou.jpg',y:280,w:800,texte:'Ça ne s’est jamais fait que des jeunes prennent [l’avenir de leur sport en main.]',auteur:'Un ambassadeur de France · Bakou 2015',hlA:4.2,zoom:[1,1.1]},
  // 15-17 · Suisse, Sénégal, Bretagne, Mongolie
  {a:77.0,b:78.4,type:'photo',img:'b/sciure.jpg',y:660,w:920,tampon:['Suisse','Schwingen · 2015'],tamponA:.6,zoom:[1,1.1]},
  {a:78.4,b:80.4,type:'photo',img:'b/vache.jpg',y:660,w:920,annot:{x:.67,y:.45,r:.1,txt:'le prix'+NB+'!',a:.6,tx:640,ty:530},zoom:[1,1.05],foyer:[.67,.45]},
  {a:80.4,b:82.0,type:'photo',img:'seq/sd_senegal/0001.jpg',seq:['seq/sd_senegal',141],y:660,w:920,tampon:['Sénégal','Laamb · 2015'],tamponA:.3},
  {a:82.0,b:85.2,type:'photo',img:'b/mouton.jpg',y:660,w:920,tampon:['Bretagne','Gouren · 2016'],tamponA:.6,tamponY:1225,annot:{x:.35,y:.18,r:.09,txt:'le prix'+NB+'!',a:2.2,tx:150,ty:530},zoom:[1,1.05],foyer:[.35,.2]},
  {a:85.2,b:87.6,type:'photo',img:'seq/sd_mongolie/0001.jpg',seq:['seq/sd_mongolie',141],y:660,w:920,tampon:['Mongolie','Bökh · 2016'],tamponA:.7},
  // 18 · 26 pays, Rio
  {a:87.6,b:91.2,type:'carte',etapes:[0,27],zoom:.9,dezoom:1.6,compteur:26,toutes:true,centreY:980},
  {a:91.2,b:94.0,type:'photo',img:'b/rio.jpg',y:660,w:920,titre:['Rio 2016'+NB+':','[spectateurs]'],hlA:.4,zoom:[1,1.1]},
  // 19 · la chute
  {a:94.0,b:95.8,type:'photo',img:'b/turquie.jpg',y:660,w:920,zoom:[1,1.08]},
  {a:95.8,b:97.4,type:'photo',img:'b/aeroport.jpg',y:660,w:920,titre:['Une','[famille]'],hlA:.4,zoom:[1,1.08]},
  {a:97.4,b:100.6,type:'photo',img:'b/rocher.jpg',y:660,w:920,zoom:[1,1.1],zoomFin:99.6},
  // 20-21 · la révélation
  {a:100.6,b:102.9,type:'photo',img:'b/moi.jpg',y:620,w:920,zoom:[1,1.2],foyer:[.47,.37],annot:{x:.47,y:.37,r:.14,txt:'moi · 15 ans',a:.5,tx:420,ty:500}},
  {a:102.9,b:106.0,type:'carnet',date:'25/04/2014',texte:'Première fois de ma vie que je vois et que je monte dans un tel bateau.',ecritD:.45,ajout:'c’était le mien.',ajoutA:1.7,plaque:'LE CARNET ROUGE',plaqueY:470},
  {a:106.0,b:109.6,type:'photo',img:'b/createur-buste.jpg',y:340,w:600,h:803,rot:-1.5,titre:['J’avais','[15 ans]'],titreY:110,hlA:.5,plaque:'@cocoach_wrestling',plaqueY:1215,zoom:[1,1.05],foyer:[.5,.3]},
  // fin
  {a:109.6,b:114.5,type:'photo',img:'b/createur-pied.jpg',y:110,w:500,h:670,rot:2,zoom:[1,1.03]},
  {a:109.6,b:114.5,type:'fin',finY:900,finTaille:104,sur:'UNE HISTOIRE VRAIE',titreFin:'Le tour du monde de la [lutte]',episode:'ÉPISODE 1 · BIENTÔT',compte:'@cocoach_wrestling'}
 ],
 st:[
  [0.0,1.9,'15 ados, 26 pays.'],[1.9,3.8,'Qu’allaient-ils chercher si loin'+NB+'?'],
  [3.9,5.2,'Sur le papier'+NB+':'],[5.2,6.9,'découvrir la lutte à l’huile, inuite,'],[6.9,7.6,'sur la neige,'],[7.6,10.9,'la sciure, le sable et la steppe.'],
  [11.4,13.0,'Retour en 2013'+NB+':'],[13.0,15.8,'leur sport a failli quitter les Jeux olympiques.'],
  [16.1,18.6,'Un vote le sauve, de justesse.'],
  [19.0,21.4,'Fin 2013, François Lassuye,'],[21.4,24.2,'alors vice-président de la Fédération française de lutte'],[24.2,25.4,'et professeur de sport,'],[25.4,28.3,'veut faire découvrir le monde à la nouvelle génération.'],
  [28.5,31.9,'Son projet'+NB+': 15 jeunes lutteurs, un tour du monde.'],
  [40.8,42.3,'Avril 2014'+NB+':'],[42.3,43.4,'départ.'],[43.4,46.0,'Dans son carnet rouge, l’un d’eux écrit'+NB+':'],
  [50.8,52.9,'En Turquie, on lutte couvert d’huile.'],[52.9,55.2,'Bon courage pour attraper l’adversaire.'],
  [55.8,59.1,'Bulgarie, Ouzbékistan, Japon, Canada'+NB+':'],[59.1,60.9,'à chaque pays, sa lutte.'],
  [61.4,64.7,'Aux États-Unis, un entraîneur accueille toute l’équipe chez lui.'],
  [64.9,66.7,'C’est ça, la Wrestling Family'+NB+':'],[66.7,67.9,'un état d’esprit,'],[67.9,69.4,'une vraie famille sportive,'],[69.4,70.5,'partout dans le monde.'],
  [70.8,73.9,'À Bakou, un ambassadeur de France relève une première'+NB+':'],
  [77.1,80.0,'En Suisse, on lutte… pour une vache.'],
  [82.1,85.1,'En Bretagne… cette fois, pour un mouton.'],
  [85.3,87.1,'En Mongolie, dans la steppe.'],
  [88.0,89.6,'26 pays plus tard'+NB+':'],[89.6,90.9,'les Jeux de Rio.'],[90.9,93.5,'En spectateurs, drapeaux français en main.'],
  [94.0,95.8,'Ils sont partis chercher des luttes.'],[95.8,97.4,'Ils ont trouvé une famille.'],[97.4,98.9,'Plus forte que prévu.'],
  [103.0,105.8,'Le carnet rouge… c’était le mien.'],
  [106.2,107.3,'J’avais 15 ans.'],[107.3,109.3,'La suite, je vous la raconte.']
 ]};
