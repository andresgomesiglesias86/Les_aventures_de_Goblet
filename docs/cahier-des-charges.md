# Projet : « Les Aventures de Goblet » — web app éducative pour une enfant de 8 ans

> Version mise à jour le 12 décembre 2026 d'après l'application en service (schéma de sauvegarde v14).
> Ce document décrit l'app telle qu'elle est. En cas d'écart, le code fait foi.

## Rôle
Tu es un développeur full-stack senior (front-end React, back-end Supabase, Django prévu à terme) et game designer
spécialisé dans les jeux éducatifs pour enfants.
L'application est évolutive et multi-matières : Maths et Français ont une aventure complète, et d'autres sujets d'école
(Musique pour l'instant) sont regroupés dans un menu « Autre ». Le nom, les menus et le moteur ne sont propres à aucune
matière : ajouter une matière revient à ajouter un dossier dans `src/subjects/`.

## Public et ton
- Joueuse : fille de 8 ans (4H / 4P, Suisse romande), lit encore lentement. Ses camarades de classe peuvent aussi jouer.
- Interface en français de Suisse romande, textes courts et lisibles, gros boutons (min. 56 px).
- Pas de lecture vocale. De petits effets sonores synthétisés (voir « Sons »), aucun fichier audio.
- Jamais punitif : une erreur = un indice et un nouvel essai, pas de perte de pièces. Des encouragements écrits,
  des animations de réussite et des confettis.

## Nombres en français de Suisse romande (important)
- Toujours « septante » (70) et « nonante » (90), jamais « soixante-dix » ni « quatre-vingt-dix ».
  Exemples : 71 = septante et un, 77 = septante-sept, 91 = nonante et un, 99 = nonante-neuf.
- 80 : « huitante » par défaut. Le réglage `huitante` (« huitante » / « quatre-vingts ») reste dans les données,
  mais il n'est plus proposé dans l'interface.
- Une seule fonction `nombreEnLettres(n, options)` (`src/utils/nombreEnLettres.js`), testée de 0 à 100,
  utilisée partout (exercices, explications, indices, dictées).

## Appareils (responsive obligatoire)
- PC, tablette et téléphone, conception mobile-first. Utilisable au doigt comme à la souris, sans survol indispensable.
- Carte d'aventure plus haute que l'écran, qui défile et s'ouvre sur le niveau en cours ; pavé numérique toujours
  entièrement visible ; scène de la classe qui garde ses proportions.
- Testé aux largeurs 360, 768 et 1280 px (`src/test/responsive.ecran.test.jsx`).
- Bouton retour physique du téléphone pris en charge.

## Stack technique
- Front-end : React 18 en JavaScript (pas de TypeScript) + Vite 6.
- CSS : Tailwind CSS 3, thème personnalisé (voir « Style »).
- État global : Zustand (`src/state/store.js`). Animations : Framer Motion.
- Sauvegarde locale dans `localStorage` via une couche isolée `src/storage/` (`load`, `save`, `export`, `import`,
  migrations de schéma).
- En ligne : Supabase (`src/services/supabase.js`, `src/services/classe.js`) pour la galerie de classe, la synchronisation
  du personnage entre appareils, les cadeaux, défis, encouragements, réglages globaux et le journal. Tout est
  « best-effort » : l'app reste entièrement jouable hors ligne. Les clés Supabase sont passées au build.
- Pas de mot de passe pour l'enfant : on s'identifie avec prénom + nom.
- PWA installable (manifest + service worker, `vite-plugin-pwa`) avec une invite d'installation.
- Déploiement : GitHub Pages via un workflow GitHub Actions.
- Graphismes en SVG uniquement (`src/assets/svg/`), superposables et recolorables. Pas d'emojis dans l'interface.
- Contenu piloté par des données : matières, mondes, compétences, objets, devoirs et réglages d'équilibrage sont décrits
  dans des fichiers JS/JSON, jamais codés en dur dans les composants.
- Tests : Vitest + Testing Library (happy-dom), Playwright disponible.

## Style
Fond crème #FFF8EC, texte #3A2E39, texte doux #6B5E68, ciel #CFE9FA, herbe #BFE3A8, corail #F2655F
(texte corail #C2413B), menthe #BDEBD6, lilas #DCCFF7, pêche #FFD8BF, jaune #FFE49A,
bouton principal #2B7A45 (ombre #1E5A32), or #F2B632, argent #C9D1D9, bronze #D68A4F.
Police Nunito 700–900. Coins 24–32 px, ombres plates `0 5px 0`. Boutons ≥ 56 px.

## Sons
Petits effets synthétisés à la volée avec la Web Audio API (`src/utils/sons.js`) : bonne / mauvaise réponse, achat ou
équipement d'un objet, envoi d'un cœur ou de pièces, toucher un camarade dans la galerie. Pas de son sur la simple
navigation. L'`AudioContext` est créé au premier appel (exigence de Safari iOS). Aucun élément `<audio>` / `<video>`.

## Personnage : Goblet (original, ne copie aucun personnage existant)
Petit aventurier chaleureux aux grands yeux, aux joues rondes et aux proportions de bébé (grosse tête, petit corps).
- Style plat et pastel, formes simples et arrondies, ombres légères en aplat. Pas de 3D ni de dégradés complexes.
- Version fille ou garçon (réglage `sexe`, choisi dans la Classe).
- Dessiné en SVG par calques partageant le viewBox `0 0 200 250` : corps, tenue, tête/chapeau, cou, visage,
  accessoire main, dos, compagnon, effet.
- Animations : respiration, saut à la réussite, tête qui se gratte à l'erreur, marche entre les cases de la carte.

## Premier lancement et identité
- Écran Bienvenue : la joueuse saisit son prénom et son nom (tous deux obligatoires, la paire l'identifie de façon unique).
- Si un personnage de ce nom existe déjà dans la galerie de classe, il est repris avec toute sa progression (changement
  d'appareil). Sinon un nouveau personnage est créé. Un petit mot d'accueil est tiré au sort.
- Si le personnage a été supprimé de la galerie pendant que l'app était fermée, le même écran redemande le nom
  (« Oups, il faut te reconnecter ! »).
- Chaque appareil garde les personnages précédents en archive (restaurables depuis Parents).

## Pages

### 1. Accueil
- En haut : Goblet avec son fond d'écran équipé, prénom, pièces, médailles, cœurs, et le niveau global avec sa barre d'XP.
- Sélecteur de matière : Maths, Français, Autre.
- Bloc « Exercice journalier » (voir plus bas).
- Pour Maths et Français, 4 tuiles : Classe · Aventure · Exercice · Tests.
  Pour « Autre », `MenuAutre` remplace ces tuiles : « Classe » puis une tuile par sujet (ex. Musique).
- Accès Parents. Un code mène à l'écran Administrateur.
- Notifications à l'ouverture : cœurs ou pièces reçus, défi reçu, résultat d'un défi lancé, encouragement reçu,
  et pop-up « Quoi de neuf » après une mise à jour notable.

### 2. Aventure
- `AventureListe` : plusieurs parties d'aventure indépendantes par matière (10 au plus), chacune avec sa progression.
- `AventureConfig` : on choisit les sujets travaillés et une difficulté (Facile, Moyen, Difficile, gardée dans
  `reglageDifficulte`). Les longueurs (niveaux, questions) sont fixes, dans `LONGUEURS` (`src/config/economie.js`).
- `IntroMonde` : courte scène d'introduction de chaque monde, vue une seule fois par partie.
- Carte vue de dessus, points reliés par un chemin. Goblet se déplace de point en point.
- Chaque monde = 6 niveaux de 4 questions, à difficulté de base croissante (`difficulteBase` → `difficulteMax`),
  puis un château de 10 questions à libérer (bandeau « Sauve le château des méchants mots ! », petite princesse à la
  fenêtre). La question bonus du château est en difficulté 5 et ses points comptent double.
- Un niveau se débloque quand le précédent est terminé (bronze minimum).
- Mondes Maths (7, toujours dans cet ordre) :
  1. Campagne des Nombres — suite numérique jusqu'à 100, nombre avant / après
  2. Forêt des Dizaines — dénombrer par paquets de 10, unités et dizaines
  3. Village des Mots-Nombres — du nombre en lettres à l'écriture chiffrée, et inversement, dictée
  4. Ville des Comparaisons — <, >, =, ranger, encadrer, intercaler
  5. Plage des Bonds — compter de 2 en 2, de 5 en 5, de 10 en 10
  6. Désert des Additions — additions jusqu'à 100
  7. Montagne des Calculs — soustractions jusqu'à 100
- Mondes Français (5) :
  1. Campagne des Mots — nom, verbe, adjectif ; synonymes et contraires
  2. Forêt des Histoires — lecture et compréhension
  3. Ville de l'Orthographe — mots invariables, sons complexes
  4. Plage des Verbes — conjugaison au présent (être, avoir, aller, verbes en -er)
  5. Montagne du Grand Défi — mélange des quatre compétences
- Musique n'a pas d'aventure.
- Terminer les châteaux de tous les mondes rapporte un gros bonus unique.

### 3. Score et médailles
- Pendant un niveau, une jauge de score se remplit avec trois repères : bronze, argent, or.
- Points : bonne réponse du 1er coup = 100, au 2e essai = 50, avec indice = 25.
- Combo ×1 → ×2 → ×3 pour les bonnes réponses consécutives, remis à ×1 en cas d'erreur.
- Seuils en % du score maximum du niveau : bronze 40 %, argent 65 %, or 85 %.
- Écran de fin de niveau (`Resultat`) animé : jauge, médaille qui tombe, pièces gagnées, meilleur score.
- Rejouer un niveau peut améliorer sa médaille ; seul le meilleur score est gardé. La carte affiche la meilleure médaille.
- Score (médailles) et pièces (boutique) sont deux systèmes séparés.

### 4. Économie (`src/config/economie.js`)
Tous les chiffres sont dans ce fichier. Valeurs actuelles :
- Pièces par question : 1 au 1er essai, 0 sinon.
- Bonus de médaille, versé une seule fois par niveau et cumulable : bronze +1, argent +2, or +4.
- Rejouer un niveau déjà terminé ne redonne pas de bonus de médaille.
- Bonus de test blanc : +2 la première fois qu'un test blanc est terminé.
- Bonus d'aventure terminée (tous les châteaux) : +15, une seule fois.
- Prix des objets : commun 30–60, peu commun 80–150, rare 200–300 (prix affiché = prix débité, sans multiplicateur).
- Envoyer un cœur ou un don de pièces à un camarade : 5 pièces.
- XP et niveau global : chaque bonne réponse rapporte autant d'XP que de points de score. Le niveau 2 demande 100 XP,
  chaque niveau suivant 50 XP de plus. L'XP ne baisse jamais. Le niveau est visible sur l'accueil et dans la galerie.

### 5. Exercice (ex-« Révision »)
- La joueuse choisit un ou plusieurs sujets de la matière, ou « Tout mélanger ».
- Session de 10 questions générées à la volée, difficulté adaptative. Pièces gagnées, sans médaille.
- Chaque sujet affiche sa médaille de sujet (en creux tant qu'il n'est pas assez travaillé) et ses points cumulés.
- Seuls les sujets autorisés apparaissent (voir « Configuration des sujets »). Si aucun ne l'est, un message invite
  le parent à en activer.

### 6. Exercice journalier
- Sur l'accueil : 5 questions par jour sur les sujets au programme.
- Toutes réussies du premier coup = un cœur, au plus un cœur par jour (`exerciceJournalierFaitLe`).

### 7. Tests (Devoir / Tests)
- Écran `EcranTests` (`src/screens/Devoir.jsx`), partagé par Maths, Français et les sujets « Autre ».
- Liste des tests et devoirs triée par date avec compte à rebours (J-5, J-6). Chaque entrée est de type « Test » ou
  « Devoir ». On en choisit un, son détail s'affiche dessous.
- Deux modes :
  - « Entraînement » : questions sur les compétences du test, difficulté adaptative, en boucle sans fin ;
    on s'arrête quand on veut avec la croix, les pièces sont gardées.
  - « Test blanc » / « Devoir blanc » : difficulté fixe (`difficulteTest`), sans indice, bilan par compétence à la fin.
- Jauge « Prête pour le jour J » (étoiles gagnées / étoiles possibles) avec un message d'encouragement.
- Tests pré-remplis (`devoirsParDefaut`, `src/storage/schema.js`) :
  - TS Maths — 04.12.2026 — MSN 12 « Poser et résoudre des problèmes pour construire et structurer des représentations
    des nombres naturels » : suite numérique, dizaines et unités, mots-nombres, comparaisons, bonds de 2 et de 5,
    additions (jusqu'à 99), soustractions (jusqu'à 20). 12 questions.
  - Les instruments de musique — 10.12.2026 : reconnaître les instruments, les classer par famille. 8 questions.
  - Test de lecture — 18.12.2026 — L1 21 « Lire et comprendre des phrases et des petits textes ». 10 questions.
- Les devoirs d'exemple retirés du code sont aussi retirés des sauvegardes existantes (`DEVOIRS_RETIRES`).

### 8. Classe
- Scène de salle de classe (tableau, bureaux, fenêtre, étagère, sol) avec Goblet, même style plat et pastel.
- Le tableau affiche une affiche décorative à icônes, au choix (`src/config/tableauClasse.js`).
- Choix fille / garçon pour Goblet.
- Boutons Boutique et Mes objets.
- Galerie de classe en ligne : les camarades de la même classe avec leur Goblet habillé, leurs pièces, médailles,
  cœurs et niveau. En touchant un camarade, on peut :
  - envoyer un cœur ou un don de pièces (5 pièces, un cadeau de chaque type par jour et par camarade) ;
  - lancer un défi de 3 questions : celui qui fait le meilleur score gagne un cœur ;
  - envoyer un encouragement gratuit, choisi dans une liste de phrases fixes (`src/config/encouragements.js`,
    pas de texte libre).
- Classes : « Invité » par défaut, et « H4 ». Seul l'administrateur déplace un élève d'une classe à l'autre.
  Chaque enfant ne voit que les camarades de sa classe.

### 9. Boutique et Mes objets (`src/config/boutique.js`)
- Onglets : Chapeaux, Tenues, Héros, Accessoires, Animaux, Effets (pour Goblet) ; Mobilier, Décorations (pour la classe) ;
  Fonds d'écran (pour la bannière de l'accueil). Environ 160 objets.
- Aperçu sur Goblet avant achat.
- Trois monnaies :
  - pièces pour la plupart des objets (une dizaine sont gratuits pour qu'il y ait toujours de quoi personnaliser) ;
  - médailles pour les 20 déguisements « Héros » (médailles réellement dépensées) ;
  - cœurs reçus des camarades pour les fonds d'écran.
- Les objets rares (hors Héros) demandent en plus un seuil de 5 médailles (seuil atteint, pas dépensé : `conditionOr`).
- Mes objets : équiper / déséquiper. Les objets de classe se posent sur des emplacements prédéfinis (fenêtre, étagère
  sous la fenêtre, bureau, sol) qui n'acceptent que les objets prévus pour eux. Pas de glisser-déposer libre.

### 10. Parents (`src/screens/Parents.jsx`)
Accès libre, sans mot de passe. Sections dans l'ordre :
1. **Nom et prénom de l'enfant** (fixe) : charger un personnage existant, modifier le nom, créer un nouveau personnage.
2. **Personnages précédents sur cet appareil** (si archives) : restaurer ou supprimer.
3. **Futurs tests** (repliable) : liste en lecture seule ; un test déplié montre ses sujets.
4. **Analyse de l'élève** (repliable) : erreurs fréquentes regroupées par sujet, niveau réel par compétence.
5. **Configuration des sujets** (repliable) : un interrupteur par compétence du catalogue pour la retirer du menu
   Exercice (`reglages.sujetsExerciceMasques`). Les sujets désactivés pour toute la classe par l'admin peuvent être
   réactivés pour son enfant (`reglages.sujetsReactivesParParent`).
6. **Fiches d'exercices à imprimer** (repliable) : tous les sujets, avec une icône de petit livre qui ouvre les fiches
   du sujet. Fiches générées à la volée à partir des mêmes générateurs que le jeu (`src/utils/genererFiche.js`), en
   trois niveaux (Facile, Moyen, Difficile), plusieurs pages feuilletables, pleines sans déborder d'une page A4.
   « Télécharger en PDF » et « Imprimer » passent par la fenêtre d'impression du navigateur
   (`src/utils/impressionFiches.js`), sans bibliothèque PDF embarquée.
7. **Réinitialisation** (fixe).
8. **Contact** (fixe) : lien mail.

Chaque section porte une ligne d'explication visible même repliée (`SectionRepliable`, prop `description`).
Le transfert de sauvegarde, l'écran d'aide et le réglage « Écriture de 80 » ont été retirés de l'interface.

### 11. Administrateur (`AdminConnexion`, `Admin`)
- Protégé par un code : simple verrou anti-enfant, pas une vraie sécurité.
- **Élèves** : liste de tous les personnages ; modifier prénom, nom, pièces, médailles, cœurs et classe ; supprimer
  définitivement un élève.
- **Journal** : les logs envoyés par les appareils (`src/services/logs.js`).
- **Configuration des sujets** : désactiver un sujet pour toute la classe (`reglages_globaux`). Un sujet archivé encore
  utilisé par un test en cours reste listé dans « Sujets archivés ».

### 12. Quoi de neuf
Pop-up (`src/components/NouveautesVersion.jsx`) affiché une fois par appareil après une mise à jour notable. Chaque
nouveauté ajoute une entrée à `NOUVEAUTES` **et** change `VERSION_NOUVEAUTES`, sinon rien ne s'affiche. Le pop-up est
marqué comme vu dès son affichage.

## Progression visible par la joueuse
- 0 à 5 étoiles par compétence, qui montrent le **meilleur niveau atteint** et ne baissent jamais.
- Une baisse de difficulté reste invisible ; seule une montée peut être célébrée (« Tu deviens fort·e en dizaines ! »).
- Le parent voit le niveau réel dans Parents.

## Moteur d'exercices
- Organisation par matière : `src/subjects/maths/`, `src/subjects/francais/`, `src/subjects/musique/`. Chaque module
  exporte `{ id, nom, competences, listeCompetences, mondes, genererQuestion }`. Les matières sont déclarées dans
  `MATIERES` (Maths, Français) et `SUJETS_AUTRES` (Musique) dans `src/state/store.js`.
- Chaque compétence = un ou plusieurs générateurs `generate(difficulte, options) → question`, jamais une liste fixe.
  `difficulte` va de 1 à 5. `options` permet de décliner un générateur (ex. `{ pas: 5 }` pour les bonds,
  `{ operation: 'addition' }` pour les calculs).
- `src/engine/serie.js` tire les questions d'une série en évitant les doublons : jamais deux fois la même question.
- Format d'une question : énoncé, réponse attendue, type de saisie, indice, explication, compétence, difficulté.
- Types de saisie (`src/components/saisies/`) :
  - Pavé numérique géant à l'écran (pas de clavier système)
  - QCM à 3–4 grosses réponses (seul type utilisé en Français et en Musique)
  - Rangement de nombres, compatible tactile
  - Droite numérique
  - Sélection multiple (« touche les nombres qui se trouvent entre 23 et 73 »)
- Générateurs Maths : nombre avant / après, suite à trous, bandes numériques, droite numérique ; compter des blocs base 10
  (saisie ou QCM), compter des objets groupés par 10 (bonhommes de neige), décomposer en dizaines et unités ; mot → chiffre,
  chiffre → mot, dictée de nombres ; comparer (<, >, =), ranger, encadrer / intercaler, nombres entre deux bornes, plus
  petit / plus grand ; bonds en avant et en arrière ; calculs et petits problèmes.
- Les mauvaises réponses des QCM sont plausibles (inversion unités/dizaines, ±1, ±10).
- Pour ajouter un sujet : skill `/nouvel-exercice` (générateurs à 3 niveaux avec indice et explication, ajout au
  catalogue, SVG, tests).

## Difficulté
### Adaptative (`src/engine/adaptatif.js`, réglages `ADAPTATIF`)
- Chaque compétence a un niveau de maîtrise de 1 à 5, sauvegardé (départ à 1).
- 3 bonnes réponses du 1er coup d'affilée → +1. 2 erreurs d'affilée → −1, et la question suivante est plus simple
  avec un indice déjà affiché.
- Aventure : la difficulté de base du niveau n'est décalée que de ±1.
- Exercice et Entraînement : la difficulté suit entièrement la maîtrise.
- Test blanc : difficulté fixe, pas d'adaptation.

### Niveaux affichés (`src/config/niveaux.js`)
La joueuse et le parent ne voient jamais les 5 paliers, seulement trois niveaux (choix de difficulté de l'aventure,
fiches à imprimer) : Facile (paliers 1–2), Moyen (2–4), Difficile (4–5).

`src/config/objectifs.js` (objectifs Débutant / Moyen / Expert / Rien par compétence, avec répartition pondérée des
questions) existe et est testé, mais aucun écran ne l'utilise aujourd'hui.

## Données sauvegardées
### Sur l'appareil (`localStorage`, `src/storage/schema.js`, version 14)
- `version`, `updatedAt`, `deviceId`, `classeId`.
- **Profil** : prénom, nom, date de création.
- **Réglages** : `huitante`, `sujetsExerciceMasques`, `sujetsReactivesParParent`, `texteTableauId`, `sexe`.
- **Économie** : `pieces`, `coeursRecus`, `coeursVusIds`, `medaillesTotal`, `xp`, `exerciceJournalierFaitLe`.
- **Aventures** : liste de parties (10 au plus)
  `{ id, creeLe, idMatiere, competencesChoisies, mondeActifIndex, reglageDifficulte, resultats, terminee, termineeLe, cinematiquesVues }`.
  `resultats` contient le meilleur score, la médaille et les bonus déjà versés par niveau.
  `resultats` au premier niveau de la sauvegarde est hérité, conservé mais plus alimenté.
- **Objets** : `possedes`, `equipes` (`{ emplacement: idObjet }`).
- **Maîtrise** par compétence :
  `{ niveau, meilleurNiveau, bonnesDAffilee, erreursDAffilee, repondues, reussies, reussiesPremierCoup, points }`.
- **Erreurs** fréquentes : `{ [competence]: { [etiquette]: nombre } }`.
- **Devoirs** et `testsBlancsTermines`.
- `dernierExport`.
- Migrations successives v1 → v14 (éclatement de compétences, mondes renommés, devoirs retirés, etc.).
- Archives des personnages précédents de l'appareil.

### En ligne (Supabase, `supabase/schema.sql`)
- `personnages` : identité, classe, apparence, pièces, médailles, cœurs, XP / niveau et progression (aventures, maîtrise,
  erreurs, tests blancs).
- `cadeaux_envoyes`, `defis_envoyes`, `encouragements_envoyes`.
- `reglages_globaux` : sujets désactivés pour toute la classe.
- `logs` : journal technique.

Au chargement, l'app relit son personnage en ligne : pièces, cœurs, médailles et apparence font foi, la progression est
**fusionnée** avec la version locale (`src/engine/fusion.js`), jamais remplacée, car un appareil a pu progresser hors ligne.
Les devoirs et réglages du parent restent propres à chaque appareil.

### Futurs modèles Django
Profil, Classe, Matière, Monde, Niveau, AventureInstance, Résultat, Compétence, Maîtrise, Erreur, Devoir, Objet,
ObjetPossédé, Cadeau, Défi, Encouragement, RéglageGlobal. Chaque clé de premier niveau de la sauvegarde correspond déjà
à un modèle ou à un endpoint REST.

## Points ouverts
- Maquettes tablette et PC à dériver des écrans téléphone. Les maquettes `docs/maquettes/*.dc.html` datent de la première
  version (mise à jour avec `/updatemaq`).
- Passage éventuel de Supabase à une API Django.
