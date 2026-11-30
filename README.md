# Les Aventures de Globlet

Web app éducative multi-matières pour une enfant de 8 ans (4H, Suisse romande).
Les mathématiques sont le premier module matière ; le moteur n'est pas propre aux maths.

## Démarrer

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production (PWA incluse)
npm run preview  # servir le build
npm test         # 246 tests
```

## Organisation

```
src/
  config/
    economie.js     Tous les chiffres d'équilibrage (score, pièces, médailles, prix)
    boutique.js     Catalogue des 25 objets (données, pas de code en dur)
  engine/
    session.js      Déroulé d'une session : essais, combo, score, bilan
    adaptatif.js    Difficulté adaptative 1→5 par compétence
  subjects/
    maths/
      generateurs.js  Un générateur par type d'exercice : generate(difficulte) → question
      index.js        Catalogue des compétences + les 5 mondes
  storage/
    schema.js       Schéma versionné + migrations, pensé comme de futurs modèles Django
    index.js        load / save / exporter / importer
  state/store.js    Zustand : navigation + toute la logique de jeu
  screens/          Un fichier par écran
  components/       Globlet (SVG par calques), icônes, saisies, UI partagée
  utils/
    nombreEnLettres.js  Septante / nonante / huitante
```

### Ajouter une matière

1. Créer `src/subjects/<matiere>/` qui exporte `{ id, nom, competences, mondes, genererQuestion }`
   (même contrat que `subjects/maths/index.js`).
2. L'enregistrer dans `MATIERES` au début de `src/state/store.js`.
3. Activer le bouton correspondant dans `src/screens/Accueil.jsx`.

Le moteur, les écrans et la sauvegarde n'ont pas à changer.

### Ajouter un type d'exercice

Écrire un générateur `generate(difficulte, options) → question` dans la matière, puis
l'ajouter au tableau `generateurs` de la compétence concernée. Si la question a besoin d'un
affichage inédit, ajouter un cas dans `src/components/Affichage.jsx`.

## Choix à connaître

- **Français de Suisse romande.** `nombreEnLettres` utilise toujours septante et nonante ;
  80 suit le réglage (huitante par défaut). Couvert par 116 tests sur 0 → 100.
- **Jamais punitif.** Une erreur donne un indice et un nouvel essai, jamais de perte de pièces.
  Les tests vérifient que ni le score ni les pièces ne baissent, quoi qu'il arrive.
- **Les étoiles ne baissent jamais.** La joueuse voit `meilleurNiveau` (le meilleur niveau
  atteint) ; le niveau réel, qui peut descendre, n'est visible que dans Paramètres.
- **Aucun son**, nulle part. Tout le retour est visuel.
- **Rangement par touches, pas par glisser.** À 8 ans et au doigt, échanger deux cartes en les
  touchant est beaucoup plus fiable que viser une cible en glissant.
- **Pas de `AnimatePresence mode="wait"`** pour les changements d'écran ni pour le retour de
  réponse : il retient l'élément sortant jusqu'à la fin de son animation, ce qui bloquait
  visiblement l'affichage. Seules les entrées sont animées.

## Économie

Le cahier des charges fixe deux objectifs qui ne tombent pas d'accord : « un objet moyen
= 3 à 4 niveaux joués » et « tout le catalogue = 3 à 4 semaines ». Avec les gains demandés
(5 pièces/question + bonus 10/20/40), un niveau parfait joué la première fois rapporte
exactement 100 pièces, soit un objet moyen : le catalogue se vide en ~1 semaine.

Les gains du cahier des charges sont conservés ; le rythme se règle avec
`multiplicateurPrix` dans `config/economie.js` (2.5 par défaut → objet moyen ≈ 2.5 niveaux
neufs, catalogue ≈ 2.5 semaines). Mettre `1` pour revenir aux prix bruts du catalogue.

## Tests

```
nombreEnLettres   116  table de référence exhaustive 0 → 100, dans les deux modes
generateurs        35  60 000 questions tirées, invariants vérifiés (réponse juste,
                       bornes, pas de NaN, QCM sans doublon, bonds réguliers…)
economie            7  seuils de médaille, combo, bonus versés une seule fois
adaptatif          14  montées, descentes, plafonds, étoiles qui ne baissent pas
session            15  score, combo, « jamais punitif », test blanc, bilan
store              28  boucle de jeu complète, achats, devoirs, persistance
écrans             31  rendu réel des 10 écrans, navigation, saisies, import
responsive          9  cibles tactiles, pavé entier, grille 2×2, absence de son
```

## À compléter

- **Schéma de sauvegarde.** La section « Données sauvegardées » du cahier des charges
  s'arrête au milieu de la liste des futurs modèles Django (« Profil, Matière, Monde,
  Niveau, Résultat, »). `storage/schema.js` couvre tout ce que les écrans utilisent
  aujourd'hui ; la liste complète permettra de figer les noms avant le passage à Django.
- **Maquettes tablette et PC.** Les écrans sont responsives et testés à 360, 768 et 1280 px,
  mais ils dérivent des maquettes téléphone : les mises en page large (deux colonnes sur PC,
  par exemple) restent à dessiner.
