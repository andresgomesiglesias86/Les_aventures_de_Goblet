# Les Aventures de Goblet — consignes pour Claude Code

Web app éducative pour une enfant de 8 ans (4H, Suisse romande). Le cahier des charges complet est dans
`docs/cahier-des-charges.md` : lis-le en entier avant de commencer. Ce fichier-ci liste ce qui a changé
depuis, et ces changements priment sur le cahier des charges.

## Équipe d'agents

La session principale est le **chef de projet** : elle découpe chaque demande, la confie au bon agent
(`.claude/agents/`), fait relire le résultat, puis l'intègre et le résume. Elle ne valide jamais seule
un travail qu'elle a délégué.

| Agent | Rôle | Écrit du code ? |
| --- | --- | --- |
| `professeur` | Sujets, compétences et générateurs de questions (PER 4H) | Oui, dans `src/subjects/` |
| `pedagogue` | Relit et valide tout contenu destiné à l'enfant | Non (lecture seule) |
| `ux-enfants` | Parcours, écrans, ergonomie, mise en page tablette/PC | Retouches de style seulement |
| `graphiste` | Illustrations SVG : Goblet, objets, icônes, décors, saisons | Oui, dans `src/assets/svg/` |
| `ingenieur` | Code de l'app : store, moteur, écrans, sauvegarde, Supabase, PWA | Oui, seul à toucher à l'architecture |
| `qa-securite` | Relit le code, écrit les tests, audite la sécurité | Tests seulement |

Enchaînements habituels :

- **Nouveau sujet ou exercice** : `professeur` → `pedagogue` → (`ingenieur` si le moteur ou un écran
  doit changer) → `qa-securite` → chef.
- **Nouvelle fonctionnalité ou écran** : `ux-enfants` (spec) → `graphiste` (si illustrations) →
  `ingenieur` → `qa-securite` → chef.
- **Bug ou sécurité** : `ingenieur` → `qa-securite` → chef.
- **Nouvel objet, décor ou saison** : `graphiste` → `ingenieur` (branchement) → `qa-securite` → chef.

Règles communes à tous les agents : l'app reste **hors ligne** et **sans IA** ; elle n'est **jamais
punitive** ; **peu de données sur les enfants** ; aucun secret dans le code client ; `npm test` vert
avant de rendre la main. Un travail marqué « À corriger » ou « Bloquant » repart chez son auteur.

## Décisions prises pendant la maquette (prioritaires)

- **Le personnage s'appelle Goblet** (plus « Grelot »). Nom de l'app : « Les Aventures de Goblet ».
- **Aventure** : des mondes fixes (7 en Maths, 5 en Français), chacun de `LONGUEURS.niveauxParMonde` (6)
  niveaux de `questionsParNiveau` (4) questions, puis le château (`questionsChateau`, 10) à libérer
  (bandeau « Sauve le château des méchants mots ! », petite princesse à la fenêtre). Plus de choix de
  difficulté à la création : les valeurs vivent dans `src/config/economie.js` (`LONGUEURS`). La carte est
  plus haute que l'écran et défile ; elle s'ouvre sur le niveau en cours. Écrans : `AventureListe`,
  `AventureConfig`, `Aventure`, `IntroMonde`.
- **Devoir / Tests** : plusieurs tests et devoirs, affichés en liste triée par date avec compte à rebours
  (J-5, J-6). Chaque entrée a un type « Test » ou « Devoir ». On en choisit un, le détail s'affiche
  dessous. Second bouton : « Test blanc » / « Devoir blanc ». L'écran est `EcranTests` dans
  `src/screens/Devoir.jsx`, partagé par Maths, Français et le menu « Autre ». Les devoirs d'exemple
  retirés du code sont aussi retirés des sauvegardes existantes par migration (`DEVOIRS_RETIRES`,
  `src/storage/schema.js`).
- **Matières et menu « Autre »** : Maths et Français (`MATIERES`) plus des sujets d'école « Autre »
  (`SUJETS_AUTRES`, ex. Musique, sans système de difficulté) dans `src/state/store.js`. Sur l'Accueil, `MenuAutre`
  (`src/screens/MenuAutre.jsx`) remplace les 4 tuiles principales : « Classe » puis une tuile par sujet.
- **Progression visible par la joueuse** : 0 à 5 étoiles par compétence et une jauge « Prête pour le jour J »
  (étoiles gagnées / étoiles possibles) avec un message d'encouragement.
  Les étoiles affichent le **meilleur niveau atteint** et ne baissent jamais ; la baisse de difficulté
  reste invisible. Le parent voit le niveau réel dans Paramètres.
- **« Révision » s'appelle maintenant « Exercice »** : écran `src/screens/Exercice.jsx`, clé d'écran
  `exercice`, mode de session `'exercice'`, `LONGUEURS.questionsExercice`, action `demarrerExercice`.
- **Questions générées à la volée** : il n'y a plus de banque de questions figée (l'ancien
  `src/data/fiches.json` est supprimé). Chaque compétence de `src/subjects/<matière>/index.js` porte ses
  générateurs `generate(difficulte, options) → question` (difficulté 1 à 5, avec `indice` et
  `explication`). `src/engine/serie.js` en tire une série complète sans doublon (`genererSerie`, clé
  `cleQuestion`) ; le store la génère au démarrage de chaque session (`demarrerSession` → état `serie`),
  regénère la fin de série si la maîtrise monte ou descend, et en tire une nouvelle quand l'entraînement
  boucle. Les niveaux affichés Facile/Moyen/Difficile, leurs couleurs et leurs paliers de difficulté
  vivent dans `src/config/niveaux.js`. Ajouter un sujet ou un type d'exercice ne touche ni le store ni
  les écrans : skill `/nouvel-exercice` (`.claude/skills/nouvel-exercice/SKILL.md`). Le test
  `src/engine/serie.test.js` éprouve automatiquement chaque sujet (réponse juste, choix sans doublon,
  12 questions distinctes par niveau).
- **Fiches d'exercices à imprimer** : côté Parents (pas l'écran Exercice), une section liste tous les
  sujets avec une icône de petit livre ; on choisit un niveau et une fiche toute neuve est générée
  (`src/utils/genererFiche.js`, mêmes générateurs que l'écran), affichée en plein écran (`FicheDetail`)
  avec « Télécharger en PDF », « Imprimer », « Une autre fiche » et « Imprimer 5 fiches ».
  Les questions sans support papier (dictée, objets à compter, droite numérique, instrument à
  reconnaître) sont écartées ; un QCM s'imprime avec ses choix à entourer.
  `src/utils/impressionFiches.js` fabrique la page A4. PDF et impression passent par la fenêtre
  d'impression du navigateur, qui propose les deux : aucune bibliothèque PDF embarquée, l'app reste
  légère et hors ligne.
- **Écran Parents** (`src/screens/Parents.jsx`), dans l'ordre : `Nom et prénom de l'enfant` (section fixe,
  avec charger / modifier / créer un personnage) ; `Personnages précédents sur cet appareil` (si archives) ;
  `Futurs tests` (repliable, liste en lecture seule, un test déplié montre ses sujets) ;
  `Analyse de l'élève` (repliable, erreurs regroupées par sujet) ; `Configuration des sujets`
  (repliable, ex-« Menu Exercice ») ; `Fiches d'exercices à imprimer` (repliable) ; `Réinitialisation`
  (fixe) ; `Contact` (fixe, lien mail). Les sections repliables utilisent `SectionRepliable`
  (`src/components/Ui.jsx`) avec une prop `description` (ligne d'explication visible même repliée) ;
  les sections fixes sont de simples `<section>` avec la même ligne d'explication. Le transfert de
  sauvegarde, l'écran d'aide et le toggle « Écriture de 80 » ont été retirés de l'UI (le réglage
  `huitante` reste dans les données).
- **Configuration des sujets (paramétrage parent)** : section Parents listant tout le catalogue de compétences
  avec un interrupteur (`Interrupteur`, `src/components/Ui.jsx`, `role="switch"`) par sujet, pour le
  retirer du menu Exercice vu par l'enfant (l'admin peut aussi désactiver des sujets pour toute la classe,
  `sujetsDesactivesGlobalement`, réactivables côté parent). Stocké dans `donnees.reglages.sujetsExerciceMasques`
  (tableau d'ids de compétences), réglé par l'action du store `reglerSujetExercice(id, visible)`.
  `competencesAuProgramme` (`src/state/store.js`) applique ce filtre après celui des devoirs/tests,
  donc l'écran `Exercice.jsx` n'a rien à savoir de ce réglage.
- **Décoration de Noël** : réglage global `decor_noel` (table `reglages_globaux`), interrupteur dans l'écran
  Admin, état `decorNoel` du store (dernière valeur gardée en `localStorage`). Actif : sapin à la place de
  l'arbre de l'accueil, neige, guirlandes (bannière, classes, haut des boutons via la classe `noel` sur
  `<html>`), étincelles à l'appui des boutons (`src/components/DecorNoel.jsx`), et objets de saison
  offerts (`saison: 'noel'`, `CADEAUX_NOEL` dans `src/config/boutique.js` : tenue, bonnet, renne,
  traîneau volant) que l'élève garde ensuite. Hors saison, ces objets sont cachés de la boutique.
- **Icônes** : SVG plats (dans `src/assets/svg/`) à la place des emojis du cahier des charges.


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
- Les fichiers `docs/maquettes/*.dc.html` datent de la première version : le code a évolué (Aventure, Parents,
  Accueil) et fait foi quand il diffère.

## Ordre de travail conseillé

1. Projet Vite + React (JavaScript) + Tailwind + Zustand + Framer Motion, PWA.
2. `nombreEnLettres(n, options)` + tests unitaires 0 à 100 (septante, nonante, huitante/quatre-vingts).
3. Moteur d'exercices (`subjects/maths/` : générateurs `generate(difficulty)`), difficulté adaptative,
   `config/economie.js`.
4. Couche `storage` (`load`, `save`, `export`, `import`, version, updatedAt, deviceId).
5. Écrans dans l'ordre : Accueil, Question, Fin de niveau, Aventure, Devoir, Classe/Boutique, Paramètres.
