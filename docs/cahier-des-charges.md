# Projet : « Les Aventures de Grelot » — web app éducative pour une enfant de 8 ans

## Rôle
Tu es un développeur full-stack senior (front-end React, back-end Python/Django) et game designer
spécialisé dans les jeux éducatifs pour enfants.
Construis une web application évolutive, multi-matières. On commence par les mathématiques (cycle 1, programme romand / PER),
puis on ajoutera d'autres matières (français, allemand, etc.) sans réécrire le moteur.
Les mathématiques sont donc un « module matière » parmi d'autres, et le nom, les menus et le moteur ne doivent pas être propres aux maths.

## Public et ton
- Joueuse : fille de 8 ans (4H, Suisse romande), lit encore lentement.
- Interface en français de Suisse romande, textes courts et lisibles, gros boutons (min. 56px).
- Aucun son dans l'application : pas de lecture vocale, pas de bouton audio, pas d'effets sonores. Tout le retour se fait visuellement.
- Jamais punitif : une erreur = un indice et un nouvel essai, pas de perte de pièces. Des encouragements écrits, des animations de réussite et des confettis.

## Nombres en français de Suisse romande (important)
- Toujours utiliser « septante » (70) et « nonante » (90), jamais « soixante-dix » ni « quatre-vingt-dix ».
  Exemples : 71 = septante et un, 77 = septante-sept, 91 = nonante et un, 99 = nonante-neuf.
- Pour 80, un réglage dans les Paramètres : « huitante » (par défaut) ou « quatre-vingts ».
  Exemples : 81 = huitante et un / quatre-vingt-un ; 80 = huitante / quatre-vingts.
- Écrire une seule fonction utilitaire `nombreEnLettres(n, options)`, couverte par des tests unitaires sur 0 à 100,
  et l'utiliser partout (exercices, explications, indices).

## Appareils (responsive obligatoire)
- L'app doit se jouer sur PC, tablette et téléphone. Conception mobile-first.
- Utilisable au doigt (tactile) comme à la souris, sans survol (hover) indispensable.
- Adapter les écrans : grille de l'accueil 2×2 sur tous les formats ; carte d'aventure qui défile ou zoome sur petit écran ;
  pavé numérique toujours entièrement visible ; scène de la classe qui garde ses proportions.
- Tester aux largeurs 360px, 768px et 1280px, en portrait et en paysage.

## Stack technique
- Front-end : React en JavaScript (pas de TypeScript) + Vite.
- CSS : Tailwind CSS (thème personnalisé : couleurs pastel, coins très arrondis, typographie ronde et lisible, ex. « Nunito »).
- État global : Zustand. Animations : Framer Motion.
- Back-end : aucun en v1. Sauvegarde dans localStorage via une couche `storage` isolée,
  pour pouvoir brancher plus tard une API Django (Django + Django REST Framework) sans toucher aux composants.
- Pas de compte, pas de mot de passe, pas de connexion : une seule joueuse en v1.
- PWA installable (manifest + service worker) pour jouer hors ligne et l'ajouter à l'écran d'accueil du téléphone ou de la tablette.
- Graphismes en SVG (pas d'images externes) pour que le personnage et les objets soient superposables et recolorables.
- Contenu piloté par des données : matières, mondes, niveaux, exercices, objets et devoirs décrits dans des fichiers JS/JSON,
  jamais codés en dur dans les composants.

## Sauvegarde sur plusieurs appareils
La joueuse utilise un PC, une tablette et un téléphone. Comme il n'y a pas de back-end en v1 :
- Dans Paramètres, un bloc « Transférer ma partie » :
  - « Exporter » : télécharge un fichier `grelot-sauvegarde-AAAA-MM-JJ.json` et propose aussi un code texte à copier
    (sauvegarde compressée + encodée en base64), pour l'envoyer par message à l'autre appareil.
  - « Importer » : charger un fichier ou coller un code. Avant d'écraser, afficher un résumé comparatif
    (pièces, médailles, date de dernière partie) des deux sauvegardes et demander confirmation.
- Chaque sauvegarde contient `version`, `updatedAt` et un `deviceId`, pour préparer la future synchronisation.
- Afficher discrètement à l'accueil la date de la dernière sauvegarde exportée.
- Étape future (Django) : synchronisation automatique via l'API ; la couche `storage` doit déjà exposer
  `load()`, `save()`, `export()` et `import()` pour que ce passage soit transparent.

## Personnage : Grelot (original, ne pas copier de personnage existant)
Grelot est un petit aventurier chaleureux aux grands yeux, aux joues rondes et aux proportions de bébé (grosse tête, petit corps).
Il porte un casque-cloche en laiton surmonté d'un gyrophare rouge sur ressort, une veste verte, un short marron et des bottines.
- Style : illustration plate (flat design) et pastel, formes simples et arrondies, contours doux, ombres légères en aplat.
  Pas de rendu 3D ni de dégradés complexes. Même style que les décors (ciel bleu clair, herbe vert tendre, éléments simples).
- Dessiné en SVG par calques : corps, tenue, tête/chapeau, accessoire main, dos, effet.
- Animations simples : respiration (idle), saut à la réussite (le gyrophare clignote), tête qui se gratte à l'erreur, marche entre les cases.

## Pages

### 1. Accueil
- 4 grandes tuiles carrées centrées (grille 2×2) : 🗺️ Aventure · 🎲 Révision · 📝 Devoir · 🏫 Classe.
- En haut : prénom, compteur de pièces 🪙, nombre total de médailles.
- Petite roue ⚙️ dans un coin → Paramètres.
- Prévoir un sélecteur de matière (seulement « Maths » activé en v1) pour l'Aventure et la Révision.

### 2. Aventure (carte façon Super Mario Bros. 3)
- Carte du monde vue de dessus avec des points reliés par un chemin. Grelot se déplace de point en point.
- Chaque point = un niveau de 6 questions, avec une difficulté de base croissante. Un château/boss en fin de monde (10 questions).
- Un niveau se débloque quand le précédent est terminé (bronze minimum).
- Mondes de départ en maths (thème visuel + compétence) :
  1. Prairie des Nombres — suite numérique jusqu'à 100, nombre avant/après
  2. Forêt des Dizaines — dénombrer par paquets de 10, unités/dizaines, passer du nombre écrit en lettres à l'écriture chiffrée
  3. Montagne des Comparaisons — <, >, =, ranger du plus petit au plus grand et inversement, encadrer, intercaler
  4. Rivière des Bonds — compter de 2 en 2, de 5 en 5, de 10 en 10
  5. Château des Calculs — additions et soustractions jusqu'à 100 (à étendre plus tard)

### 3. Score et médailles (inspiré de Sackboy: A Big Adventure)
- Pendant un niveau, une jauge de score se remplit, avec trois repères : bronze, argent, or.
- Points de score : bonne réponse du 1er coup = 100, au 2e essai = 50, avec indice = 25.
- Multiplicateur de combo (×1 → ×2 → ×3) pour les bonnes réponses consécutives, remis à ×1 en cas d'erreur.
- Seuils de médaille calculés en % du score maximum du niveau : bronze 40 %, argent 65 %, or 85 %.
- Fin de niveau : écran de résultat animé (la jauge se remplit, la médaille tombe), pièces gagnées, meilleur score.
- On peut rejouer n'importe quel niveau pour améliorer sa médaille. Seul le meilleur score est gardé.
- Sur la carte, chaque point affiche sa meilleure médaille.
- Le score (pour les médailles) et les pièces (pour la boutique) sont deux systèmes séparés.

### 4. Économie des pièces (équilibrage)
Objectif : un objet moyen = environ 3 à 4 niveaux joués ; tout le catalogue v1 = environ 3 à 4 semaines de jeu régulier (15–20 min par jour).
- Pièces par question : 5 (1er essai), 3 (2e essai), 1 (avec indice), 0 si ratée.
- Bonus unique de médaille, versé seulement la première fois qu'elle est obtenue sur un niveau :
  bronze +10, argent +20 (cumulable), or +40 (cumulable). Un niveau parfait la première fois ≈ 30 + 70 = 100 pièces.
- Rejouer un niveau déjà terminé rapporte seulement les pièces de réponses (pas de nouveau bonus), pour éviter de farmer un niveau facile.
- Révision : pièces par question uniquement (≈ 30–50 pièces pour 10 questions).
- Devoir : pièces par question + bonus de 20 pièces la première fois qu'un test blanc est terminé.
- Prix des objets : commun 30–60, peu commun 80–150, rare 200–300. Prix moyen visé ≈ 100.
- Mettre tous ces chiffres dans un seul fichier de configuration (`config/economie.js`) pour pouvoir les ajuster facilement.

### 5. Révision
- La joueuse choisit la matière, un type d'exercice (ou « Tout mélanger »).
- Session de 10 questions aléatoires générées à la volée, avec difficulté adaptative (voir plus bas). Pièces gagnées, sans médaille.

### 6. Devoir
- Liste des devoirs/tests ajoutés par le parent, avec la date et un compte à rebours (« J-5 »).
- Chaque devoir = une matière, un titre, une date, un objectif, une liste de compétences liées aux générateurs d'exercices, un nombre de questions.
- Un mode « Entraînement » (aléatoire sur les compétences du devoir, difficulté adaptative)
  et un mode « Test blanc » (difficulté fixe, sans indice, bilan par compétence à la fin).
- Devoir pré-rempli :
  - Titre : Test significatif (TS) Maths — 04.12.2026
  - Objectif : MSN 12 — Poser et résoudre des problèmes pour construire et structurer des représentations des nombres naturels
  - Compétences : suite numérique jusqu'à 100 ; dénombrement par paquets de 10 ; du mot-nombre à l'écriture chiffrée, décomposition en unités et dizaines ; comparaison, classement, encadrement, intercalation ; compter de 2 en 2 et de 5 en 5.

### 7. Classe (personnalisation)
- Scène : la salle de classe (tableau, bureaux, fenêtre, étagères, murs, sol) avec Grelot au centre, dans le même style plat et pastel.
- Deux gros boutons en bas : 🏪 Boutique et 🧺 Mes objets.
- Boutique : objets classés par onglets (Chapeaux, Tenues, Accessoires, Animaux de compagnie, Mobilier de classe, Décorations),
  avec le prix en pièces et un aperçu sur Grelot avant achat.
- Mes objets : équiper/déséquiper un objet. Les objets de classe se placent sur des emplacements prédéfinis (simple pour un enfant, pas de drag libre en v1).
- Catalogue v1 : 25 objets soignés et cohérents avec le style de Grelot (environ 13 pour Grelot, 12 pour la classe).
  Définis dans un fichier de données (id, nom, catégorie, emplacement, prix, rareté, SVG) pour en ajouter facilement plus tard.
  2 ou 3 objets rares se débloquent uniquement avec un certain nombre de médailles d'or.

### 8. Paramètres
- Accès libre (pas de mot de passe en v1).
- Prénom de l'enfant.
- Écriture de 80 : « huitante » ou « quatre-vingts ».
- Gestion des devoirs : ajouter, modifier ou supprimer un devoir en choisissant la matière, la date et en cochant les compétences.
- Tableau de progression : taux de réussite et niveau actuel par compétence, erreurs fréquentes.
- Transférer ma partie (export/import, voir plus haut) et réinitialisation.

## Moteur d'exercices (le cœur évolutif)
- Organisation par matière : `subjects/maths/`, plus tard `subjects/francais/`, etc. Chaque matière fournit ses générateurs et ses mondes.
- Chaque compétence = un générateur paramétrable `generate(difficulty) → question`, et non une liste fixe de questions.
  `difficulty` va de 1 à 5 (ex. pour la suite numérique : 1 = jusqu'à 20, 3 = jusqu'à 50, 5 = jusqu'à 100 avec passages de dizaine).
- Format d'une question : énoncé, réponse attendue, type de saisie, indice, explication, compétence, difficulté.
- Types de saisie à prévoir :
  - Pavé numérique géant à l'écran (pas de clavier système, notamment sur téléphone)
  - QCM à 3–4 grosses réponses
  - Glisser-déposer pour ranger des nombres (compatible tactile)
  - Droite numérique (placer ou lire un nombre)
  - Blocs de base 10 (barres de dizaines + cubes d'unités) à compter ou à construire
  - Nombre écrit en lettres (« septante-trois ») → écrire en chiffres, et inversement
- Les mauvaises réponses proposées dans les QCM doivent être plausibles (inversion unités/dizaines, ±1, ±10).
- Ajouter une nouvelle matière = ajouter un dossier de générateurs et de mondes, sans toucher au moteur.

## Difficulté adaptative
- Chaque compétence a un niveau de maîtrise de 1 à 5, sauvegardé (départ à 1).
- 3 bonnes réponses du 1er coup d'affilée sur une compétence → niveau +1.
- 2 erreurs d'affilée sur une compétence → niveau −1, et la question suivante est une version plus simple avec un indice visuel déjà affiché.
- Aventure : chaque niveau a une difficulté de base, et l'adaptation peut l'ajuster de ±1 seulement (pour garder une progression de la carte lisible).
- Révision et Devoir « Entraînement » : la difficulté suit entièrement le niveau de maîtrise.
- Devoir « Test blanc » : difficulté fixe, pas d'adaptation (pour refléter le vrai test).
- Les changements de niveau sont invisibles pour l'enfant (pas de message « tu descends de niveau »).
  Seule une montée peut être célébrée (« Tu deviens fort·e en dizaines ! »).
- Visible pour le parent dans le tableau de progression.

## Données sauvegardées
Profil, réglages, pièces, objets possédés/équipés, meilleur score et médaille par niveau, bonus déjà versés,
niveau de maîtrise par compétence, devoirs, statistiques par compétence.
Versionner le schéma de sauvegarde (`version: 1`) et prévoir les migrations.
Structurer ces données comme de futurs modèles Django (Profil, Matière, Monde, Niveau, Résultat,