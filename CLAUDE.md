# Les Aventures de Goblet — consignes pour Claude Code

Web app éducative pour une enfant de 8 ans (4H, Suisse romande). Le cahier des charges complet est dans
`docs/cahier-des-charges.md` : lis-le en entier avant de commencer. Ce fichier-ci liste ce qui a changé
depuis, et ces changements priment sur le cahier des charges.

## Décisions prises pendant la maquette (prioritaires)

- **Le personnage s'appelle Goblet** (plus « Grelot »). Nom de l'app : « Les Aventures de Goblet ».
- **Aventure** : chaque monde a **10 niveaux** de 6 questions (au lieu de 6), puis le château (10 questions).
  La carte est plus haute que l'écran et défile ; elle s'ouvre sur le niveau en cours.
  Sous le château : bandeau « Sauve la princesse ! », et une petite princesse (originale) à la fenêtre.
- **Devoir** : plusieurs tests et devoirs, affichés en liste triée par date avec compte à rebours (J-5, J-6).
  Chaque entrée a un type « Test » ou « Devoir ». On en choisit un, le détail s'affiche dessous.
  Second bouton : « Test blanc » pour un test, « Devoir blanc » pour un devoir.
  Données d'exemple : TS Maths 04.12.2026 (prérempli du cahier des charges) et « Fiche des bonds »
  05.12.2026 (compter de 2 en 2, de 5 en 5, de 10 en 10 ; 8 questions).
- **Progression visible par la joueuse** : 0 à 5 étoiles par compétence et une jauge « Prête pour le jour J »
  (étoiles gagnées / étoiles possibles) avec un message d'encouragement.
  Les étoiles affichent le **meilleur niveau atteint** et ne baissent jamais ; la baisse de difficulté
  reste invisible. Le parent voit le niveau réel dans Paramètres.
- **« Révision » s'appelle maintenant « Exercice »** : écran `src/screens/Exercice.jsx`, clé d'écran
  `exercice`, mode de session `'exercice'`, `LONGUEURS.questionsExercice`, action `demarrerExercice`.
- **Fiches d'exercices à imprimer** : côté Parents (pas l'écran Exercice), une section liste tous les
  sujets avec une icône de petit livre qui ouvre les fiches de ce sujet (plusieurs pages, feuilletables),
  avec « Télécharger en PDF » et « Imprimer ». Le contenu vit dans `src/data/fiches.json` (une entrée
  par compétence, pages figées, pas de tirage aléatoire) ; `src/data/fiches.js` l'expose et
  `src/utils/impressionFiches.js` fabrique la page A4. PDF et impression passent par la fenêtre
  d'impression du navigateur, qui propose les deux : aucune bibliothèque PDF embarquée, l'app reste
  légère et hors ligne.
- **Écran Parents**, dans l'ordre : `Prénom` (section fixe, non repliable) ; `Tests` (repliable,
  **ouverte** par défaut) ; `Progression` (repliable, **ouverte** par défaut) ; `Menu Exercice`
  (repliable, **fermée** par défaut) ; `Fiches d'exercices à imprimer` (repliable, **fermée** par
  défaut) ; `Transférer ma partie` (section fixe) ; `Réinitialisation` (section fixe). Les sections
  repliables utilisent le composant générique `SectionRepliable` (`src/components/Ui.jsx`), qui accepte
  une prop `description` affichant une ligne d'explication sous le titre (visible même repliée) ;
  `Prénom`, `Transférer ma partie` et `Réinitialisation` restent de simples `<section>` toujours
  visibles, avec la même ligne d'explication sous leur titre. La section « Écriture de 80 » a été
  retirée de l'écran (le réglage `huitante` reste dans les données, seul le toggle UI a disparu). La
  section « Tests » ne montre plus que la liste en lecture (plus d'ajout, modification ni suppression
  depuis cet écran — `FormulaireDevoir.jsx` a été supprimé) ; cliquer sur un test déplie ses sujets.
- **Menu Exercice (paramétrage parent)** : section Parents listant tout le catalogue de compétences
  avec un interrupteur (`Interrupteur`, `src/components/Ui.jsx`, `role="switch"`) par sujet, pour le
  retirer du menu Exercice vu par l'enfant. Stocké dans `donnees.reglages.sujetsExerciceMasques`
  (tableau d'ids de compétences), réglé par l'action du store `reglerSujetExercice(id, visible)`.
  `competencesAuProgramme` (`src/state/store.js`) applique ce filtre après celui des devoirs/tests,
  donc l'écran `Exercice.jsx` n'a rien à savoir de ce réglage.
- **Icônes** : SVG plats (dans `src/assets/svg/`) à la place des emojis du cahier des charges.
- **Pop-up « Quoi de neuf »** (`src/components/NouveautesVersion.jsx`) : chaque fois qu'une nouveauté
  notable est ajoutée à l'app (nouvel écran, nouvelle fonctionnalité de jeu, etc.), ajoute une entrée au
  tableau `NOUVEAUTES` **et** change la constante `VERSION_NOUVEAUTES` (ex. date du jour + suffixe) —
  c'est ce changement de valeur, comparé à ce qui est stocké en `localStorage`, qui fait réapparaître le
  pop-up au lancement suivant pour les joueuses qui l'avaient déjà vu. Oublier de changer
  `VERSION_NOUVEAUTES` revient à ne rien annoncer du tout.

## Références visuelles

- `docs/maquettes/*.dc.html` : les 10 écrans téléphone (390 × 844) validés. Ce sont des maquettes au format
  d'un éditeur de design, pas du code à réutiliser tel quel : reprends-en la mise en page, les textes,
  les couleurs et les tailles, et réécris en composants React + Tailwind.
- `src/assets/svg/` : tous les graphismes en SVG (Goblet, calque écharpe, icônes, médailles, objets,
  décors) et `palette.txt`. Goblet et ses calques partagent le viewBox `0 0 200 250` pour se superposer.
  Découpe Goblet en calques (corps, tenue, tête/chapeau, accessoire main, dos, effet) comme le demande
  le cahier des charges.

## Style

Fond crème #FFF8EC, texte #3A2E39, texte doux #6B5E68, ciel #CFE9FA, herbe #BFE3A8, corail #F2655F
(texte corail #C2413B), menthe #BDEBD6, lilas #DCCFF7, pêche #FFD8BF, jaune #FFE49A,
bouton principal #2B7A45 (ombre #1E5A32), or #F2B632, argent #C9D1D9, bronze #D68A4F.
Police Nunito 700–900. Coins 24–32 px, ombres plates `0 5px 0`. Boutons ≥ 56 px.

## Sons

Petits effets sonores synthétisés à la volée avec la Web Audio API (`src/utils/sons.js`), pas de
fichier audio à charger : bonne/mauvaise réponse à une question, achat ou équipement d'un objet dans
la Boutique, envoi d'un cœur/de pièces à un camarade, et un petit bruit en touchant un camarade dans
la galerie de classe. Pas de son sur la simple navigation/clic de menu. Le contexte audio
(`AudioContext`) est créé au premier appel, pas au chargement du module (politique des navigateurs,
notamment Safari iOS, qui exige un geste utilisateur direct). Aucun élément `<audio>`/`<video>` n'est
créé : le test `src/test/responsive.ecran.test.jsx` qui vérifie leur absence reste valide tel quel.

## Points à compléter

- La fin du cahier des charges est coupée (section « Données sauvegardées », liste des futurs modèles Django
  après « Profil, Matière, Monde, Niveau, Résultat, »). Demande à la personne de la compléter avant
  d'écrire la couche `storage` et le schéma de sauvegarde.
- Maquettes tablette et PC à dériver des écrans téléphone (mobile-first, tests à 360, 768 et 1280 px).

## Ordre de travail conseillé

1. Projet Vite + React (JavaScript) + Tailwind + Zustand + Framer Motion, PWA.
2. `nombreEnLettres(n, options)` + tests unitaires 0 à 100 (septante, nonante, huitante/quatre-vingts).
3. Moteur d'exercices (`subjects/maths/` : générateurs `generate(difficulty)`), difficulté adaptative,
   `config/economie.js`.
4. Couche `storage` (`load`, `save`, `export`, `import`, version, updatedAt, deviceId).
5. Écrans dans l'ordre : Accueil, Question, Fin de niveau, Aventure, Devoir, Classe/Boutique, Paramètres.
