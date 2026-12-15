// Banques de contenu pédagogique fixe pour la matière Français (niveau 4H, Suisse
// romande). Contrairement aux maths (nombres calculés), le français travaille sur des
// listes de mots/phrases/verbes écrites à la main, organisées par difficulté (1 à 5).
//
// Contenu à relire par un enseignant avant mise en production : les choix de mots et
// les règles d'orthographe retenues ici sont plausibles pour une 4H mais n'ont pas été
// validés par une ressource officielle du plan d'études romand.

export const CLASSES_MOTS = {
  1: [
    { mot: 'chat', classe: 'nom' },
    { mot: 'mange', classe: 'verbe' },
    { mot: 'joli', classe: 'adjectif' },
    { mot: 'table', classe: 'nom' },
    { mot: 'saute', classe: 'verbe' },
    { mot: 'grand', classe: 'adjectif' },
    { mot: 'maison', classe: 'nom' },
    { mot: 'chante', classe: 'verbe' },
  ],
  2: [
    { mot: 'école', classe: 'nom' },
    { mot: 'joue', classe: 'verbe' },
    { mot: 'petit', classe: 'adjectif' },
    { mot: 'jardin', classe: 'nom' },
    { mot: 'dessine', classe: 'verbe' },
    { mot: 'rapide', classe: 'adjectif' },
    { mot: 'cahier', classe: 'nom' },
    { mot: 'regarde', classe: 'verbe' },
  ],
  3: [
    { mot: 'forêt', classe: 'nom' },
    { mot: 'cherche', classe: 'verbe' },
    { mot: 'froid', classe: 'adjectif' },
    { mot: 'montagne', classe: 'nom' },
    { mot: 'écoute', classe: 'verbe' },
    { mot: 'lourd', classe: 'adjectif' },
    { mot: 'rivière', classe: 'nom' },
    { mot: 'construit', classe: 'verbe' },
  ],
  4: [
    { mot: 'courage', classe: 'nom' },
    { mot: 'réfléchit', classe: 'verbe' },
    { mot: 'curieux', classe: 'adjectif' },
    { mot: 'voyage', classe: 'nom' },
    { mot: 'découvre', classe: 'verbe' },
    { mot: 'patient', classe: 'adjectif' },
    { mot: 'silence', classe: 'nom' },
    { mot: 'surveille', classe: 'verbe' },
  ],
  5: [
    { mot: 'aventure', classe: 'nom' },
    { mot: 'explique', classe: 'verbe' },
    { mot: 'généreux', classe: 'adjectif' },
    { mot: 'habitude', classe: 'nom' },
    { mot: 'organise', classe: 'verbe' },
    { mot: 'prudent', classe: 'adjectif' },
    { mot: 'exercice', classe: 'nom' },
    { mot: 'remarque', classe: 'verbe' },
  ],
}

export const SYNONYMES_CONTRAIRES = {
  1: [
    { mot: 'grand', type: 'contraire', reponse: 'petit', leurres: ['gros', 'joli', 'rapide'] },
    { mot: 'content', type: 'synonyme', reponse: 'heureux', leurres: ['triste', 'fatigué', 'calme'] },
    { mot: 'chaud', type: 'contraire', reponse: 'froid', leurres: ['humide', 'sec', 'doux'] },
  ],
  2: [
    { mot: 'rapide', type: 'synonyme', reponse: 'vite', leurres: ['lent', 'calme', 'fort'] },
    { mot: 'triste', type: 'contraire', reponse: 'content', leurres: ['fatigué', 'calme', 'curieux'] },
    { mot: 'beau', type: 'synonyme', reponse: 'joli', leurres: ['laid', 'grand', 'vieux'] },
  ],
  3: [
    { mot: 'facile', type: 'contraire', reponse: 'difficile', leurres: ['rapide', 'joli', 'calme'] },
    { mot: 'commencer', type: 'synonyme', reponse: 'débuter', leurres: ['terminer', 'arrêter', 'continuer'] },
    { mot: 'gentil', type: 'contraire', reponse: 'méchant', leurres: ['triste', 'timide', 'curieux'] },
  ],
  4: [
    { mot: 'courageux', type: 'synonyme', reponse: 'brave', leurres: ['peureux', 'timide', 'calme'] },
    { mot: 'propre', type: 'contraire', reponse: 'sale', leurres: ['rangé', 'neuf', 'joli'] },
    { mot: 'rapidement', type: 'synonyme', reponse: 'vite', leurres: ['lentement', 'souvent', 'parfois'] },
  ],
  5: [
    { mot: 'généreux', type: 'contraire', reponse: 'avare', leurres: ['curieux', 'patient', 'prudent'] },
    { mot: 'minuscule', type: 'synonyme', reponse: 'tout petit', leurres: ['énorme', 'moyen', 'carré'] },
    { mot: 'prudent', type: 'contraire', reponse: 'imprudent', leurres: ['patient', 'curieux', 'poli'] },
  ],
}

export const MOTS_INVARIABLES = {
  1: [
    { correct: 'dans', leurre: 'don' },
    { correct: 'avec', leurre: 'avek' },
    { correct: 'pour', leurre: 'pours' },
    { correct: 'sur', leurre: 'sure' },
  ],
  2: [
    { correct: 'sous', leurre: 'soue' },
    { correct: 'alors', leurre: 'allors' },
    { correct: 'toujours', leurre: 'toujour' },
    { correct: 'jamais', leurre: 'jammais' },
  ],
  3: [
    { correct: 'beaucoup', leurre: 'beaucou' },
    { correct: 'maintenant', leurre: 'maintenent' },
    { correct: 'souvent', leurre: 'souvant' },
    { correct: 'pourquoi', leurre: 'pourkoi' },
  ],
  4: [
    { correct: 'longtemps', leurre: 'longtan' },
    { correct: 'ensemble', leurre: 'ensembe' },
    { correct: 'aujourd’hui', leurre: 'aujourdui' },
    { correct: 'quelquefois', leurre: 'quelquefoi' },
  ],
  5: [
    { correct: 'cependant', leurre: 'cependan' },
    { correct: 'néanmoins', leurre: 'néanmoin' },
    { correct: 'désormais', leurre: 'désormait' },
    { correct: 'autrefois', leurre: 'autrefoi' },
  ],
}

// Sons complexes classiques du programme 4H (on/om, an/am, in/im...).
export const SONS_COMPLEXES = {
  1: [
    { correct: 'maison', leurre: 'maizon' },
    { correct: 'bonbon', leurre: 'bombon' },
    { correct: 'lapin', leurre: 'lapim' },
  ],
  2: [
    { correct: 'montagne', leurre: 'montaigne' },
    { correct: 'campagne', leurre: 'canpagne' },
    { correct: 'simple', leurre: 'sinple' },
  ],
  3: [
    { correct: 'nombre', leurre: 'nonbre' },
    { correct: 'ensemble', leurre: 'ensenble' },
    { correct: 'important', leurre: 'inportant' },
  ],
  4: [
    { correct: 'ombre', leurre: 'onbre' },
    { correct: 'exemple', leurre: 'exenple' },
    { correct: 'printemps', leurre: 'pintemps' },
  ],
  5: [
    { correct: 'symphonie', leurre: 'simfonie' },
    { correct: 'comprendre', leurre: 'conprendre' },
    { correct: 'emprunter', leurre: 'enpreunter' },
  ],
}

// ───────────────────────── Conjugaison au présent ─────────────────────────
// Pas de phrases toutes faites : le générateur `accorderVerbe` assemble un sujet,
// un verbe et un complément, puis calcule la forme juste. Les compléments sont
// choisis pour aller avec toutes les personnes (rien à accorder).

/** Sujets, avec la personne qu'ils commandent (0 = je … 5 = ils). */
export const SUJETS_PRONOMS = [
  { sujet: 'je', personne: 0 },
  { sujet: 'tu', personne: 1 },
  { sujet: 'il', personne: 2 },
  { sujet: 'elle', personne: 2 },
  { sujet: 'nous', personne: 3 },
  { sujet: 'vous', personne: 4 },
  { sujet: 'ils', personne: 5 },
  { sujet: 'elles', personne: 5 },
]

/** Groupes nominaux, pour les difficultés hautes (il faut trouver la personne). */
export const SUJETS_NOMS = [
  { sujet: 'le chien', personne: 2 },
  { sujet: 'la maîtresse', personne: 2 },
  { sujet: 'Léo', personne: 2 },
  { sujet: 'les enfants', personne: 5 },
  { sujet: 'mes parents', personne: 5 },
  { sujet: 'Zoé et Lina', personne: 5 },
]

/** Sujets pièges de la difficulté 5 : « Léa et moi » = nous, « toi et Tom » = vous. */
export const SUJETS_PIEGES = [
  { sujet: 'Léa et moi', personne: 3 },
  { sujet: 'mon frère et moi', personne: 3 },
  { sujet: 'toi et Tom', personne: 4 },
  { sujet: 'ta sœur et toi', personne: 4 },
]

/** Être, avoir, aller : formes du présent, de « je » à « ils ». */
export const VERBES_IRREGULIERS = [
  {
    infinitif: 'être',
    formes: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
    complements: ['à la maison', 'dans la cour', 'en retard', 'à l’école', 'en vacances', 'de bonne humeur'],
  },
  {
    infinitif: 'avoir',
    formes: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    complements: ['faim', 'froid', 'un vélo rouge', 'un petit chat', 'une bonne idée', 'mal au ventre'],
  },
  {
    infinitif: 'aller',
    formes: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    complements: ['à la piscine', 'au marché', 'chez le dentiste', 'à l’école', 'au parc', 'à la montagne'],
  },
]

/** Verbes en -er réguliers (radical + e, es, e, ons, ez, ent). Sans -ger ni -cer. */
export const VERBES_ER = [
  { infinitif: 'jouer', complements: ['au ballon', 'dans la cour', 'aux cartes'] },
  { infinitif: 'chanter', complements: ['une chanson', 'très fort', 'avec la classe'] },
  { infinitif: 'danser', complements: ['dans le salon', 'à la fête', 'en rond'] },
  { infinitif: 'regarder', complements: ['les nuages', 'un dessin animé', 'par la fenêtre'] },
  { infinitif: 'dessiner', complements: ['un château', 'une maison', 'un dragon'] },
  { infinitif: 'parler', complements: ['avec la maîtresse', 'tout doucement', 'au téléphone'] },
  { infinitif: 'écouter', complements: ['une histoire', 'la musique', 'la maîtresse'] },
  { infinitif: 'aimer', complements: ['les fraises', 'le chocolat', 'la neige'] },
  { infinitif: 'marcher', complements: ['dans la forêt', 'jusqu’à l’école', 'sous la pluie'] },
  { infinitif: 'sauter', complements: ['dans les flaques', 'à la corde', 'très haut'] },
  { infinitif: 'raconter', complements: ['une histoire', 'une blague', 'sa journée'] },
  { infinitif: 'préparer', complements: ['le goûter', 'un exposé', 'son sac'] },
  { infinitif: 'fermer', complements: ['la porte', 'la fenêtre', 'son cahier'] },
  { infinitif: 'trouver', complements: ['un trésor', 'une plume', 'la réponse'] },
  { infinitif: 'arriver', complements: ['à l’heure', 'en retard', 'à la gare'] },
]

/** Terminaisons du présent des verbes en -er, de « je » à « ils ». */
export const TERMINAISONS_ER = ['e', 'es', 'e', 'ons', 'ez', 'ent']

// ───────────────────────── Lecture et compréhension ─────────────────────────
// Un même petit texte porte souvent plusieurs questions : chacune devient une
// entrée { lignes, question, correct, leurres }.

/** Déplie un texte et ses questions en entrées de la banque. */
function texte(lignes, questions) {
  return questions.map(([question, correct, leurres]) => ({ lignes, question, correct, leurres }))
}

export const TEXTES_COMPREHENSION = {
  1: [
    ...texte(['Le chat dort sur le tapis.', 'Il fait beau dehors.'], [
      ['Où dort le chat ?', 'Sur le tapis', ['Sur le lit', 'Dans le jardin', 'Sous la table']],
    ]),
    ...texte(['Goblet mange une pomme.', 'Elle est assise dans la cuisine.'], [
      ['Que mange Goblet ?', 'Une pomme', ['Une poire', 'Un gâteau', 'Du pain']],
    ]),
    ...texte(['Zoé a un chien.', 'Il s’appelle Pilou.'], [
      ['Comment s’appelle le chien ?', 'Pilou', ['Milou', 'Pompon', 'Filou']],
      ['Qui a un chien ?', 'Zoé', ['Léo', 'Goblet', 'Mia']],
    ]),
    ...texte(['Le ballon est rouge.', 'Il est dans la cour.'], [
      ['De quelle couleur est le ballon ?', 'Rouge', ['Bleu', 'Vert', 'Jaune']],
      ['Où est le ballon ?', 'Dans la cour', ['Dans la classe', 'Sur le toit', 'Dans le sac']],
    ]),
    ...texte(['Papa prépare une soupe.', 'Elle est très chaude.'], [
      ['Que prépare Papa ?', 'Une soupe', ['Un gâteau', 'Une salade', 'Des crêpes']],
      ['Comment est la soupe ?', 'Très chaude', ['Très froide', 'Très salée', 'Toute verte']],
    ]),
  ],
  2: [
    ...texte(['Les enfants jouent dans le jardin.', 'Soudain, la pluie commence à tomber.'], [
      ['Que se passe-t-il soudain ?', 'La pluie commence à tomber', ['Le soleil se couche', 'Les enfants rentrent manger', 'Le chat arrive']],
    ]),
    ...texte(['Lina a perdu son crayon rouge.', 'Elle le retrouve sous son cahier.'], [
      ['Où Lina retrouve-t-elle son crayon ?', 'Sous son cahier', ['Dans son sac', 'Sur la table', 'Dans la cour']],
    ]),
    ...texte(['Léo met son bonnet et ses gants.', 'Il fait très froid ce matin.'], [
      ['Pourquoi Léo met-il son bonnet ?', 'Parce qu’il fait très froid', ['Parce qu’il pleut', 'Parce qu’il est malade', 'Parce qu’il va nager']],
      ['Que met Léo avec son bonnet ?', 'Ses gants', ['Son écharpe', 'Ses bottes', 'Son manteau']],
    ]),
    ...texte(['Mamie arrose les fleurs du jardin.', 'Le petit chat la suit partout.'], [
      ['Que fait Mamie ?', 'Elle arrose les fleurs', ['Elle cueille des pommes', 'Elle lit un livre', 'Elle coupe l’herbe']],
      ['Qui suit Mamie ?', 'Le petit chat', ['Le petit chien', 'Le facteur', 'Un oiseau']],
    ]),
    ...texte(['Sami a oublié son goûter à la maison.', 'Son amie Inès partage sa banane avec lui.'], [
      ['Qu’a oublié Sami ?', 'Son goûter', ['Son cahier', 'Sa veste', 'Son ballon']],
      ['Que partage Inès ?', 'Sa banane', ['Sa pomme', 'Son pain', 'Ses biscuits']],
    ]),
  ],
  3: [
    ...texte(['Le petit ours a faim.', 'Il cherche du miel dans la forêt.', 'Enfin, il trouve une ruche pleine.'], [
      ['Pourquoi l’ours cherche-t-il dans la forêt ?', 'Parce qu’il a faim', ['Parce qu’il a peur', 'Parce qu’il est perdu', 'Parce qu’il joue']],
    ]),
    ...texte(['Mia range sa chambre avant de sortir.', 'Puis elle retrouve ses amis au parc.'], [
      ['Que fait Mia avant de sortir ?', 'Elle range sa chambre', ['Elle fait ses devoirs', 'Elle mange', 'Elle appelle ses amis']],
    ]),
    ...texte(
      ['Le matin, Nora prend le bus pour aller à l’école.', 'Aujourd’hui, le bus est en retard.', 'Nora arrive après la cloche.'],
      [
        ['Comment Nora va-t-elle à l’école ?', 'En bus', ['À pied', 'À vélo', 'En voiture']],
        ['Pourquoi Nora arrive-t-elle après la cloche ?', 'Parce que le bus est en retard', ['Parce qu’elle s’est réveillée tard', 'Parce qu’elle a oublié son sac', 'Parce qu’il neige']],
      ],
    ),
    ...texte(['Pour l’anniversaire de Lucas, sa maman fait un gâteau au chocolat.', 'Lucas souffle ses huit bougies.'], [
      ['Quel âge a Lucas ?', 'Huit ans', ['Six ans', 'Sept ans', 'Neuf ans']],
      ['Quel gâteau fait la maman ?', 'Un gâteau au chocolat', ['Une tarte aux pommes', 'Un gâteau aux fraises', 'Un gâteau à la vanille']],
    ]),
    ...texte(['Un écureuil cache des noisettes au pied d’un arbre.', 'Il les garde pour l’hiver.'], [
      ['Où l’écureuil cache-t-il ses noisettes ?', 'Au pied d’un arbre', ['Dans son nid', 'Sous un rocher', 'Dans un trou du mur']],
      ['Pourquoi garde-t-il les noisettes ?', 'Pour l’hiver', ['Pour ses amis', 'Pour les planter', 'Pour jouer']],
    ]),
  ],
  4: [
    ...texte(
      [
        'Chaque matin, Tom nourrit les poules avant l’école.',
        'Ce matin, une poule s’est échappée du poulailler.',
        'Tom court dans tout le jardin pour la retrouver.',
      ],
      [
        ['Pourquoi Tom court-il dans le jardin ?', 'Pour retrouver une poule échappée', ['Pour arriver à l’école à temps', 'Pour jouer avec son chien', 'Pour chercher ses chaussures']],
        ['Quand Tom nourrit-il les poules ?', 'Chaque matin avant l’école', ['Chaque soir après l’école', 'Le dimanche seulement', 'À midi']],
      ],
    ),
    ...texte(
      [
        'Ce samedi, Emma et son papa vont au marché.',
        'Ils achètent des carottes, des pommes et du fromage.',
        'En rentrant, Emma porte le panier, car il n’est pas trop lourd.',
      ],
      [
        ['Quel jour vont-ils au marché ?', 'Samedi', ['Dimanche', 'Mercredi', 'Lundi']],
        ['Qui porte le panier en rentrant ?', 'Emma', ['Son papa', 'Sa maman', 'Son frère']],
        ['Qu’achètent-ils au marché ?', 'Des carottes, des pommes et du fromage', ['Du pain, du lait et des œufs', 'Des fraises, des poires et du beurre', 'Du poisson et des pommes de terre']],
      ],
    ),
    ...texte(
      [
        'Pendant la récréation, Hugo tombe et se fait mal au genou.',
        'La maîtresse le soigne et lui met un pansement.',
        'Hugo retourne ensuite jouer avec ses copains.',
      ],
      [
        ['Où Hugo se fait-il mal ?', 'Au genou', ['Au bras', 'À la tête', 'Au pied']],
        ['Qui soigne Hugo ?', 'La maîtresse', ['Son copain', 'Le directeur', 'Sa maman']],
        ['Que fait Hugo après le pansement ?', 'Il retourne jouer', ['Il rentre chez lui', 'Il reste en classe', 'Il pleure longtemps']],
      ],
    ),
  ],
  5: [
    ...texte(
      [
        'La classe prépare une sortie à la ferme depuis plusieurs semaines.',
        'La maîtresse explique qu’il faudra apporter de bonnes chaussures.',
        'Les élèves sont impatients de découvrir les animaux.',
      ],
      [
        ['Que faut-il apporter pour la sortie ?', 'De bonnes chaussures', ['Un livre', 'Un parapluie', 'Un appareil photo']],
        ['Que vont découvrir les élèves ?', 'Les animaux', ['Les plantes', 'La forêt', 'Un château']],
        ['Depuis quand la classe prépare-t-elle la sortie ?', 'Depuis plusieurs semaines', ['Depuis hier', 'Depuis un an', 'Depuis ce matin']],
      ],
    ),
    ...texte(
      [
        'Julie voulait construire une cabane dans le jardin.',
        'Elle a d’abord ramassé des branches, puis elle les a attachées avec une ficelle.',
        'Le soir, son petit frère est venu y lire une histoire avec elle.',
      ],
      [
        ['Qu’a fait Julie en premier ?', 'Elle a ramassé des branches', ['Elle a attaché une ficelle', 'Elle a lu une histoire', 'Elle a appelé son frère']],
        ['Avec quoi a-t-elle attaché les branches ?', 'Avec une ficelle', ['Avec de la colle', 'Avec des clous', 'Avec du scotch']],
        ['Qui est venu dans la cabane le soir ?', 'Son petit frère', ['Sa grande sœur', 'Son papa', 'Sa copine']],
      ],
    ),
    ...texte(
      [
        'Le vent souffle très fort depuis ce matin.',
        'Le cerf-volant de Malik s’envole et se coince dans un arbre.',
        'Son voisin prend une grande échelle pour aller le chercher.',
      ],
      [
        ['Pourquoi le cerf-volant s’envole-t-il ?', 'Parce que le vent souffle très fort', ['Parce que Malik le lâche', 'Parce qu’il est cassé', 'Parce qu’un oiseau le tire']],
        ['Comment le voisin récupère-t-il le cerf-volant ?', 'Avec une grande échelle', ['En grimpant à l’arbre', 'Avec un bâton', 'En secouant l’arbre']],
      ],
    ),
  ],
}
