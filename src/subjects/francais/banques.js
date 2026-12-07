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

export const CONJUGAISON = {
  1: [
    { phrase: 'Je ___ content.', correct: 'suis', leurres: ['es', 'est', 'sont'] },
    { phrase: 'Tu ___ une pomme.', correct: 'as', leurres: ['ai', 'a', 'ont'] },
    { phrase: 'Il ___ à l’école.', correct: 'va', leurres: ['vais', 'vas', 'vont'] },
  ],
  2: [
    { phrase: 'Nous ___ dans le jardin.', correct: 'jouons', leurres: ['joue', 'joues', 'jouez'] },
    { phrase: 'Elle ___ une histoire.', correct: 'raconte', leurres: ['racontes', 'racontons', 'racontent'] },
    { phrase: 'Vous ___ beaucoup de livres.', correct: 'avez', leurres: ['as', 'ont', 'a'] },
  ],
  3: [
    { phrase: 'Ils ___ au parc chaque jour.', correct: 'vont', leurres: ['va', 'vas', 'allons'] },
    { phrase: 'Nous ___ très fatigués.', correct: 'sommes', leurres: ['êtes', 'est', 'suis'] },
    { phrase: 'Tu ___ ton goûter avec moi.', correct: 'partages', leurres: ['partage', 'partageons', 'partagent'] },
  ],
  4: [
    { phrase: 'Les enfants ___ leurs devoirs avant de jouer.', correct: 'finissent', leurres: ['finis', 'finissons', 'finit'] },
    { phrase: 'Je ___ mes affaires avant de partir.', correct: 'range', leurres: ['ranges', 'rangeons', 'rangent'] },
    { phrase: 'Vous ___ toujours à l’heure.', correct: 'arrivez', leurres: ['arrive', 'arrivons', 'arrivent'] },
  ],
  5: [
    { phrase: 'Elle ___ attentivement la maîtresse.', correct: 'écoute', leurres: ['écoutes', 'écoutons', 'écoutez'] },
    { phrase: 'Nous ___ un exposé sur les animaux.', correct: 'préparons', leurres: ['prépare', 'préparez', 'préparent'] },
    { phrase: 'Ils ___ fiers de leur travail.', correct: 'sont', leurres: ['est', 'es', 'êtes'] },
  ],
}

export const TEXTES_COMPREHENSION = {
  1: [
    {
      lignes: ['Le chat dort sur le tapis.', 'Il fait beau dehors.'],
      question: 'Où dort le chat ?',
      correct: 'Sur le tapis',
      leurres: ['Sur le lit', 'Dans le jardin', 'Sous la table'],
    },
    {
      lignes: ['Goblet mange une pomme.', 'Elle est assise dans la cuisine.'],
      question: 'Que mange Goblet ?',
      correct: 'Une pomme',
      leurres: ['Une poire', 'Un gâteau', 'Du pain'],
    },
  ],
  2: [
    {
      lignes: ['Les enfants jouent dans le jardin.', 'Soudain, la pluie commence à tomber.'],
      question: 'Que se passe-t-il soudain ?',
      correct: 'La pluie commence à tomber',
      leurres: ['Le soleil se couche', 'Les enfants rentrent manger', 'Le chat arrive'],
    },
    {
      lignes: ['Lina a perdu son crayon rouge.', 'Elle le retrouve sous son cahier.'],
      question: 'Où Lina retrouve-t-elle son crayon ?',
      correct: 'Sous son cahier',
      leurres: ['Dans son sac', 'Sur la table', 'Dans la cour'],
    },
  ],
  3: [
    {
      lignes: ['Le petit ours a faim.', 'Il cherche du miel dans la forêt.', 'Enfin, il trouve une ruche pleine.'],
      question: 'Pourquoi l’ours cherche-t-il dans la forêt ?',
      correct: 'Parce qu’il a faim',
      leurres: ['Parce qu’il a peur', 'Parce qu’il est perdu', 'Parce qu’il joue'],
    },
    {
      lignes: ['Mia range sa chambre avant de sortir.', 'Puis elle retrouve ses amis au parc.'],
      question: 'Que fait Mia avant de sortir ?',
      correct: 'Elle range sa chambre',
      leurres: ['Elle fait ses devoirs', 'Elle mange', 'Elle appelle ses amis'],
    },
  ],
  4: [
    {
      lignes: [
        'Chaque matin, Tom nourrit les poules avant l’école.',
        'Ce matin, une poule s’est échappée du poulailler.',
        'Tom court dans tout le jardin pour la retrouver.',
      ],
      question: 'Pourquoi Tom court-il dans le jardin ?',
      correct: 'Pour retrouver une poule échappée',
      leurres: ['Pour arriver à l’école à temps', 'Pour jouer avec son chien', 'Pour chercher ses chaussures'],
    },
  ],
  5: [
    {
      lignes: [
        'La classe prépare une sortie à la ferme depuis plusieurs semaines.',
        'La maîtresse explique qu’il faudra apporter de bonnes chaussures.',
        'Les élèves sont impatients de découvrir les animaux.',
      ],
      question: 'Que faut-il apporter pour la sortie ?',
      correct: 'De bonnes chaussures',
      leurres: ['Un livre', 'Un parapluie', 'Un appareil photo'],
    },
  ],
}
