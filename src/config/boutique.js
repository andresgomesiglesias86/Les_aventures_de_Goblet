// Catalogue de la boutique, piloté par les données.
// Prix : commun 30-60, peu-commun 80-150, rare 200-300. Prix moyen visé ≈ 100,
// affiché et débité sans multiplicateur caché (voir `config/economie.js`).
// Une dizaine d'objets sont gratuits (prix 0) pour que la joueuse ait toujours
// de quoi personnaliser Goblet et sa classe même sans pièces.
//
// `emplacement` pour Goblet : tete | cou | visage | dos | main | compagnon | effet | tenue
// `emplacement` pour la classe : bureau | sol | etagere | rideaux
// `emplacement` pour la bannière d'accueil : banniere
// Chaque emplacement de la scène n'accepte que les objets qui lui correspondent
// (ex. un tapis ne peut pas se poser sur l'étagère sous la fenêtre).
// Les objets `conditionOr` ne se débloquent qu'avec assez de médailles
// (seuil à atteindre, pas dépensé) : tous les objets `rare` autres que
// « Héros » en demandent 5.
// Les objets `monnaie: 'coeurs'` (catégorie « Fonds d'écran ») se payent avec
// les cœurs reçus des camarades (`donnees.coeursRecus`), et les 20
// déguisements « Héros » avec des médailles (`monnaie: 'medailles'`,
// voir `config/store.js` → `compterMedaillesTotal`) — dans ces deux cas
// `prix` est le nombre réellement dépensé (déduit du solde), pas un simple
// seuil comme `conditionOr`.

export const CATEGORIES = [
  { id: 'chapeaux', nom: 'Chapeaux', cible: 'goblet' },
  { id: 'tenues', nom: 'Tenues', cible: 'goblet' },
  { id: 'heros', nom: 'Héros', cible: 'goblet' },
  { id: 'accessoires', nom: 'Accessoires', cible: 'goblet' },
  { id: 'animaux', nom: 'Animaux', cible: 'goblet' },
  { id: 'effets', nom: 'Effets', cible: 'goblet' },
  { id: 'mobilier', nom: 'Mobilier', cible: 'classe' },
  { id: 'decorations', nom: 'Décorations', cible: 'classe' },
  { id: 'fonds-ecran', nom: 'Fonds d’écran', cible: 'banniere' },
]

export const EMPLACEMENTS_CLASSE = [
  { id: 'rideaux', nom: 'La fenêtre', x: 0.82, y: 0.22 },
  { id: 'etagere', nom: 'L’étagère sous la fenêtre', x: 0.82, y: 0.42 },
  { id: 'bureau', nom: 'Le bureau', x: 0.24, y: 0.56 },
  { id: 'sol', nom: 'Le sol', x: 0.78, y: 0.74 },
]

// Conditions d'achat particulières, ajoutées à la fin d'une ligne du catalogue.
const OR = { conditionOr: 5 }
const MEDAILLES = { monnaie: 'medailles' }
const COEURS = { monnaie: 'coeurs' }
const OR_MEDAILLES = { ...MEDAILLES, ...OR }
const OR_COEURS = { ...COEURS, ...OR }

/**
 * Objets qui partagent `commun` (catégorie, emplacement, forme, calque SVG).
 * Une ligne : [id, nom, prix, couleur principale, couleur secondaire, rareté, conditions?].
 */
function serie(commun, lignes) {
  return lignes.map(([id, nom, prix, principale, secondaire, rarete, conditions]) => ({
    id,
    nom,
    ...commun,
    prix,
    rarete,
    ...conditions,
    couleurs: { principale, secondaire },
  }))
}

/** Déguisements « Héros » : [id, nom, motif, couleur principale, couleur secondaire]. */
function heros(lignes) {
  return serie(
    { categorie: 'heros', emplacement: 'tenue', forme: 'costume-heros' },
    lignes.map(([id, nom, motif, p, s]) => [id, nom, 20, p, s, 'rare', { ...MEDAILLES, motif }]),
  )
}

/** Fonds d'écran : [id, nom, forme, couleur principale, couleur secondaire]. */
function fonds(lignes) {
  return serie(
    { categorie: 'fonds-ecran', emplacement: 'banniere' },
    lignes.map(([id, nom, forme, p, s]) => [id, nom, 10, p, s, 'commun', { ...COEURS, forme }]),
  )
}

export const objets = [
  // ───── Chapeaux ─────
  ...serie({ categorie: 'chapeaux', emplacement: 'tete', forme: 'bonnet' }, [
    ['bonnet-pompon', 'Bonnet à pompon', 0, '#F2655F', '#FFF8EC', 'commun'],
    ['bonnet-sable', 'Bonnet de sable', 30, '#D68A4F', '#FFE49A', 'commun'],
    ['bonnet-ciel', 'Bonnet du ciel', 35, '#6FA8DC', '#FFE49A', 'commun'],
    ['bonnet-corail', 'Bonnet corail', 35, '#FFD8BF', '#C2413B', 'commun'],
    ['bonnet-menthe', 'Bonnet menthe', 40, '#BDEBD6', '#2B7A45', 'commun'],
    ['bonnet-lilas', 'Bonnet lilas', 40, '#DCCFF7', '#F2B632', 'commun'],
    ['bonnet-ardoise', 'Bonnet ardoise', 45, '#3A2E39', '#F2B632', 'commun'],
  ]),
  ...serie({ categorie: 'chapeaux', emplacement: 'tete', forme: 'couronne-fleurs' }, [
    ['couronne-fleurs', 'Couronne de fleurs', 90, '#BDEBD6', '#FFE49A', 'peu-commun'],
    ['couronne-corail', 'Couronne de corail', 95, '#F2655F', '#FFE49A', 'peu-commun'],
    ['couronne-lilas', 'Couronne de lilas', 100, '#DCCFF7', '#F2655F', 'peu-commun'],
  ]),
  ...serie({ categorie: 'chapeaux', emplacement: 'tete', forme: 'chapeau-explorateur' }, [
    ['chapeau-explorateur', 'Chapeau d’explorateur', 120, '#A8774F', '#8A5A3B', 'peu-commun'],
    ['chapeau-marin', 'Chapeau de marin', 125, '#FFF8EC', '#6FA8DC', 'peu-commun'],
    ['chapeau-capitaine', 'Chapeau de capitaine', 130, '#6FA8DC', '#FFF8EC', 'peu-commun'],
    ['chapeau-pirate', 'Chapeau de pirate', 135, '#3A2E39', '#F2B632', 'peu-commun'],
  ]),
  ...serie({ categorie: 'chapeaux', emplacement: 'tete', forme: 'couronne-etoile' }, [
    ['couronne-argent', 'Couronne d’argent', 240, '#C9D1D9', '#6FA8DC', 'rare', OR],
    ['couronne-etoile', 'Couronne étoilée', 20, '#F2B632', '#DCCFF7', 'rare', OR_MEDAILLES],
    ['couronne-menthe', 'Couronne de menthe', 20, '#BDEBD6', '#2B7A45', 'rare', OR_MEDAILLES],
    ['couronne-bronze', 'Couronne de bronze', 20, '#D68A4F', '#3A2E39', 'rare', OR_COEURS],
    ['couronne-corail-rare', 'Couronne de corail royal', 20, '#F2655F', '#FFF8EC', 'rare', OR_COEURS],
  ]),

  // ───── Tenues ─────
  ...serie({ categorie: 'tenues', emplacement: 'cou', forme: 'echarpe', svg: 'calque-echarpe' }, [
    ['echarpe-rayee', 'Écharpe rayée', 0, '#F2655F', '#FFF8EC', 'commun'],
    ['echarpe-corail', 'Écharpe corail', 30, '#C2413B', '#FFD8BF', 'commun'],
    ['echarpe-menthe', 'Écharpe menthe', 35, '#BDEBD6', '#2B7A45', 'commun'],
    ['echarpe-ciel', 'Écharpe du ciel', 35, '#6FA8DC', '#CFE9FA', 'commun'],
    ['echarpe-lilas', 'Écharpe lilas', 40, '#DCCFF7', '#FFE49A', 'commun'],
    ['echarpe-doree', 'Écharpe dorée', 45, '#F2B632', '#3A2E39', 'commun'],
    ['echarpe-tricolore', 'Écharpe tricolore', 85, '#F2655F', '#6FA8DC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'tenues', emplacement: 'tenue', forme: 'pull-etoiles' }, [
    ['pull-menthe', 'Pull menthe à pois', 105, '#BDEBD6', '#3A2E39', 'peu-commun'],
    ['pull-etoiles', 'Pull à étoiles', 110, '#DCCFF7', '#FFE49A', 'peu-commun'],
    ['pull-etoiles-corail', 'Pull à étoiles corail', 110, '#F2655F', '#FFF8EC', 'peu-commun'],
    ['pull-ciel', 'Pull du ciel', 115, '#CFE9FA', '#F2B632', 'peu-commun'],
  ]),
  ...serie({ categorie: 'tenues', emplacement: 'tenue', forme: 'pull-arcenciel' }, [
    ['pull-arcenciel', 'Pull arc-en-ciel', 130, '#F2655F', '#6FA8DC', 'peu-commun'],
    ['pull-arcenciel-pastel', 'Pull arc-en-ciel pastel', 135, '#DCCFF7', '#BDEBD6', 'peu-commun'],
  ]),
  ...serie({ categorie: 'tenues', emplacement: 'dos', forme: 'cape', svg: 'cape-des-champions' }, [
    ['cape-champions', 'Cape des Champions', 220, '#F2B632', '#C2413B', 'rare', OR],
    ['cape-or', 'Cape dorée', 20, '#F2B632', '#FFF8EC', 'rare', OR_MEDAILLES],
    ['cape-menthe', 'Cape de menthe', 20, '#BDEBD6', '#2B7A45', 'rare', OR_MEDAILLES],
    ['cape-nuit', 'Cape de la nuit', 20, '#3A2E39', '#DCCFF7', 'rare', OR_COEURS],
  ]),
  ...serie({ categorie: 'tenues', emplacement: 'tenue', forme: 'pull-arcenciel' }, [
    ['pull-corail-rare', 'Pull royal corail', 20, '#C2413B', '#F2B632', 'peu-commun', COEURS],
  ]),

  // ───── Héros : 20 déguisements originaux inspirés des super-héros, mangas
  // et grands classiques d'animation, sans utiliser de nom ni de design
  // protégés. Tous très rares : s'achètent directement avec 20 médailles
  // (voir `monnaie: 'medailles'` ci-dessous), pas avec des pièces.
  ...heros([
    ['heros-araignee', 'Le Tisseur masqué', 'toile', '#C2413B', '#3A2E39'],
    ['heros-chauve-souris', 'Le Veilleur de nuit', 'eclair', '#3A2E39', '#F2B632'],
    ['heros-ninja-rouge', 'Ninja de braise', 'flamme', '#C2413B', '#FFE49A'],
    ['heros-ninja-bleu', 'Ninja des vagues', 'croissant', '#6FA8DC', '#FFF8EC'],
    ['heros-guerrier-orange', 'Guerrier des cimes', 'eclair', '#F2B632', '#3A2E39'],
    ['heros-lune', 'Gardienne de la Lune', 'croissant', '#DCCFF7', '#F2B632'],
    ['heros-sirene', 'Princesse des mers', 'croissant', '#2BA7A1', '#F2B632'],
    ['heros-reine-glace', 'Reine des frimas', 'etoile', '#CFE9FA', '#6FA8DC'],
    ['heros-eclair-vert', 'L’Éclair vert', 'eclair', '#2B7A45', '#FFE49A'],
    ['heros-archer', 'Archère des forêts', 'losange', '#5FA963', '#3A2E39'],
    ['heros-fer', 'Le Chevalier de fer', 'losange', '#C9D1D9', '#C2413B'],
    ['heros-force-rouge', 'Capitaine Vaillant', 'etoile', '#C2413B', '#6FA8DC'],
    ['heros-pirate', 'Capitaine masqué', 'losange', '#3A2E39', '#F2B632'],
    ['heros-fantome', 'Le Fantôme facétieux', 'etoile', '#DCCFF7', '#FFFFFF'],
    ['heros-phenix', 'L’Oiseau de feu', 'flamme', '#F2B632', '#C2413B'],
    ['heros-dragon-ninja', 'Ninja dragon', 'flamme', '#2B7A45', '#F2B632'],
    ['heros-etoile-cosmique', 'Capitaine Cosmos', 'etoile', '#3A2E39', '#DCCFF7'],
    ['heros-lumiere-doree', 'La Gardienne dorée', 'etoile', '#F2B632', '#FFFFFF'],
    ['heros-ombre-violette', 'L’Ombre violette', 'losange', '#5B4E8A', '#DCCFF7'],
    ['heros-raton-laveur', 'Le Bandit masqué (gentil)', 'eclair', '#6B5E68', '#FFF8EC'],
  ]),

  // ───── Accessoires ─────
  ...serie({ categorie: 'accessoires', emplacement: 'main', forme: 'loupe', svg: 'loupe-explorateur' }, [
    ['loupe-explorateur', 'Loupe d’explorateur', 0, '#6FA8DC', '#A8774F', 'commun'],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'visage', forme: 'lunettes', svg: 'lunettes-aviateur' }, [
    ['lunettes-aviateur', 'Lunettes d’aviateur', 0, '#8A5A3B', '#CFE9FA', 'commun'],
    ['lunettes-coeur', 'Lunettes cœur', 45, '#F2655F', '#FFD8BF', 'commun'],
    ['lunettes-etoile', 'Lunettes étoilées', 50, '#F2B632', '#DCCFF7', 'commun'],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'main', forme: 'loupe', svg: 'loupe-explorateur' }, [
    ['loupe-dorée', 'Loupe dorée', 55, '#F2B632', '#A8774F', 'commun'],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'main', forme: 'montre', svg: 'montre-tournesol' }, [
    ['montre-lilas', 'Montre lilas', 65, '#DCCFF7', '#3A2E39', 'commun'],
    ['montre-tournesol', 'Montre tournesol', 70, '#FFE49A', '#7CC67F', 'commun'],
    ['montre-ciel', 'Montre ciel', 75, '#6FA8DC', '#FFF8EC', 'commun'],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'main', forme: 'baguette', svg: 'baguette-etoile' }, [
    ['baguette-etoile', 'Baguette à étoile', 90, '#FFE49A', '#DCCFF7', 'peu-commun'],
    ['baguette-lune', 'Baguette de lune', 95, '#C9D1D9', '#3A2E39', 'peu-commun'],
    ['baguette-corail', 'Baguette corail', 100, '#F2655F', '#FFF8EC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'dos', forme: 'sac', svg: 'sac-boussole' }, [
    ['sac-menthe', 'Sac menthe', 115, '#BDEBD6', '#2B7A45', 'peu-commun'],
    ['sac-boussole', 'Sac à boussole', 120, '#7CC67F', '#E8B84E', 'peu-commun'],
    ['sac-corail', 'Sac corail', 125, '#F2655F', '#FFE49A', 'peu-commun'],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'main', forme: 'baguette', svg: 'baguette-etoile' }, [
    ['baguette-or', 'Baguette d’or', 20, '#F2B632', '#C2413B', 'rare', OR_MEDAILLES],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'dos', forme: 'sac', svg: 'sac-boussole' }, [
    ['sac-or', 'Sac d’aventurier doré', 20, '#F2B632', '#3A2E39', 'rare', OR_MEDAILLES],
    ['sac-lilas', 'Sac lilas', 20, '#DCCFF7', '#F2655F', 'peu-commun', COEURS],
  ]),
  ...serie({ categorie: 'accessoires', emplacement: 'visage', forme: 'lunettes', svg: 'lunettes-aviateur' }, [
    ['lunettes-or', 'Lunettes dorées', 20, '#F2B632', '#3A2E39', 'rare', OR_COEURS],
  ]),

  // ───── Animaux de compagnie ─────
  ...serie({ categorie: 'animaux', emplacement: 'compagnon', forme: 'oiseau' }, [
    ['oisillon-bleu', 'Oisillon bleu', 80, '#6FA8DC', '#FFE49A', 'peu-commun'],
    ['oisillon-jaune', 'Oisillon jaune', 85, '#FFE49A', '#F2655F', 'peu-commun'],
    ['oisillon-lilas', 'Oisillon lilas', 85, '#DCCFF7', '#F2B632', 'peu-commun'],
    ['oisillon-menthe', 'Oisillon menthe', 85, '#BDEBD6', '#D68A4F', 'peu-commun'],
  ]),
  ...serie({ categorie: 'animaux', emplacement: 'compagnon', forme: 'chat' }, [
    ['chaton-blanc', 'Chaton tout blanc', 95, '#FFFFFF', '#DCCFF7', 'peu-commun'],
    ['chaton-roux', 'Chaton roux', 100, '#F0A868', '#FFF8EC', 'peu-commun'],
    ['chaton-gris', 'Chaton gris', 105, '#C9D1D9', '#3A2E39', 'peu-commun'],
    ['chaton-corail', 'Chaton corail', 110, '#F2655F', '#FFF8EC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'animaux', emplacement: 'compagnon', forme: 'lapin' }, [
    ['lapin-gris', 'Lapin gris souris', 115, '#C9D1D9', '#3A2E39', 'peu-commun'],
    ['lapin-rose', 'Lapin tout rose', 120, '#FFD8BF', '#F2655F', 'peu-commun'],
    ['lapin-menthe', 'Lapin menthe', 125, '#BDEBD6', '#2B7A45', 'peu-commun'],
    ['lapin-nuage', 'Lapin des nuages', 130, '#FFFFFF', '#DCCFF7', 'peu-commun'],
  ]),
  ...serie({ categorie: 'animaux', emplacement: 'compagnon', forme: 'dragon' }, [
    ['petit-dragon', 'Petit dragon', 140, '#7CC67F', '#F2655F', 'peu-commun'],
    ['petit-dragon-glace', 'Petit dragon des glaces', 145, '#6FA8DC', '#FFFFFF', 'peu-commun'],
    ['petit-dragon-lave', 'Petit dragon de lave', 145, '#C2413B', '#F2B632', 'peu-commun'],
  ]),
  ...serie({ categorie: 'animaux', emplacement: 'compagnon', forme: 'grand-dragon' }, [
    ['grand-dragon-or', 'Grand dragon doré', 20, '#F2B632', '#C2413B', 'rare', OR_MEDAILLES],
    ['grand-dragon-nuit', 'Grand dragon de la nuit', 20, '#3A2E39', '#DCCFF7', 'rare', OR_MEDAILLES],
    ['grand-dragon-corail', 'Grand dragon corail', 20, '#F2655F', '#FFE49A', 'rare', OR_COEURS],
    ['grand-dragon-argent', 'Grand dragon d’argent', 20, '#C9D1D9', '#6FA8DC', 'rare', OR_COEURS],
  ]),

  // ───── Effets spéciaux pour Goblet ─────
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'confettis' }, [
    ['confettis-fete', 'Confettis de fête', 0, '#F2655F', '#FFE49A', 'commun'],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'ballons' }, [
    ['ballons-fete', 'Ballons de fête', 0, '#F2655F', '#6FA8DC', 'commun'],
    ['ballons-pastel', 'Ballons pastel', 50, '#DCCFF7', '#BDEBD6', 'commun'],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'confettis' }, [
    ['confettis-menthe', 'Confettis menthe', 55, '#BDEBD6', '#2B7A45', 'commun'],
    ['confettis-glaces', 'Confettis glacés', 60, '#6FA8DC', '#C9D1D9', 'commun'],
    ['confettis-lilas', 'Confettis lilas', 60, '#DCCFF7', '#FFE49A', 'commun'],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'ballons' }, [
    ['ballons-or', 'Ballons dorés', 90, '#F2B632', '#FFF8EC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'confettis' }, [
    ['confettis-arcenciel', 'Confettis arc-en-ciel', 95, '#F2655F', '#6FA8DC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'etincelles' }, [
    ['etincelles-corail', 'Étincelles corail', 105, '#F2655F', '#FFE49A', 'peu-commun'],
    ['etincelles-or', 'Étincelles dorées', 110, '#F2B632', '#FFFFFF', 'peu-commun'],
    ['etincelles-menthe', 'Étincelles menthe', 110, '#BDEBD6', '#F2B632', 'peu-commun'],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'danse' }, [
    ['danse-victoire', 'Danse de la victoire', 20, '#DCCFF7', '#F2655F', 'rare', OR_MEDAILLES],
    ['danse-etoiles', 'Danse étoilée', 20, '#F2B632', '#3A2E39', 'rare', OR_MEDAILLES],
  ]),
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'etincelles' }, [
    ['etincelles-lilas', 'Étincelles lilas', 20, '#DCCFF7', '#F2655F', 'peu-commun', COEURS],
    ['etincelles-argent', 'Étincelles d’argent', 20, '#C9D1D9', '#6FA8DC', 'rare', OR_COEURS],
  ]),

  // ───── Mobilier de classe ─────
  ...serie({ categorie: 'mobilier', emplacement: 'sol', forme: 'tapis' }, [
    ['tapis-rond', 'Tapis rond', 0, '#F2655F', '#FFD8BF', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'lampe' }, [
    ['lampe-bureau', 'Lampe de bureau', 0, '#FFE49A', '#3A2E39', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'rideaux', forme: 'rideaux-paillettes' }, [
    ['rideaux-paillettes', 'Rideaux pailletés', 0, '#F2B632', '#FFF8EC', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'etagere', forme: 'vase-fleurs' }, [
    ['vase-fleurs-roses', 'Vase de fleurs roses', 0, '#F2655F', '#7CC67F', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'etagere', forme: 'petit-cactus' }, [
    ['petit-cactus', 'Petit cactus', 0, '#7CC67F', '#D68A4F', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'sol', forme: 'tapis' }, [
    ['tapis-menthe', 'Tapis menthe', 40, '#BDEBD6', '#FFF8EC', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'etagere', forme: 'vase-fleurs' }, [
    ['vase-fleurs-jaunes', 'Vase de fleurs jaunes', 40, '#FFE49A', '#7CC67F', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'lampe' }, [
    ['lampe-lune', 'Lampe lune', 45, '#DCCFF7', '#3A2E39', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'sol', forme: 'tapis' }, [
    ['tapis-lilas', 'Tapis lilas', 45, '#DCCFF7', '#FFF8EC', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'lampe' }, [
    ['lampe-etoile', 'Lampe étoilée', 50, '#F2B632', '#3A2E39', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'etagere', forme: 'bocal-coquillages' }, [
    ['bocal-coquillages', 'Bocal de coquillages', 60, '#CFE9FA', '#FFD8BF', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'etagere', forme: 'horloge' }, [
    ['horloge-classe', 'Horloge de la classe', 70, '#F2655F', '#FFE49A', 'commun'],
    ['horloge-bleue', 'Horloge bleue', 75, '#6FA8DC', '#FFF8EC', 'commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'sol', forme: 'pouf' }, [
    ['pouf-moelleux', 'Pouf moelleux', 85, '#DCCFF7', '#BBA8EA', 'peu-commun'],
    ['pouf-corail', 'Pouf corail', 90, '#F2655F', '#FFD8BF', 'peu-commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'rideaux', forme: 'rideaux' }, [
    ['rideaux-etoiles', 'Rideaux à étoiles', 95, '#BDEBD6', '#FFF8EC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'sol', forme: 'pouf' }, [
    ['pouf-menthe', 'Pouf menthe', 95, '#BDEBD6', '#2B7A45', 'peu-commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'rideaux', forme: 'rideaux' }, [
    ['rideaux-lilas', 'Rideaux lilas', 100, '#DCCFF7', '#FFF8EC', 'peu-commun'],
    ['rideaux-corail', 'Rideaux corail', 105, '#F2655F', '#FFF8EC', 'peu-commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'mobile' }, [
    ['mobile-nuages', 'Mobile de nuages', 110, '#CFE9FA', '#FFFFFF', 'peu-commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'aquarium' }, [
    ['aquarium', 'Aquarium', 140, '#CFE9FA', '#F2655F', 'peu-commun'],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'vitrine' }, [
    ['vitrine-trophees', 'Vitrine à trophées', 20, '#F2B632', '#D68A4F', 'rare', OR_MEDAILLES],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'rideaux', forme: 'rideaux-paillettes' }, [
    ['rideaux-or', 'Rideaux dorés', 20, '#F2B632', '#C2413B', 'rare', OR_MEDAILLES],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'sol', forme: 'coffre' }, [
    ['coffre-tresors', 'Coffre à trésors', 20, '#D68A4F', '#F2B632', 'rare', OR_COEURS],
  ]),
  ...serie({ categorie: 'mobilier', emplacement: 'bureau', forme: 'aquarium' }, [
    ['aquarium-corail', 'Aquarium corail', 20, '#CFE9FA', '#F2B632', 'peu-commun', COEURS],
  ]),

  // ───── Décorations ─────
  ...serie({ categorie: 'decorations', emplacement: 'sol', forme: 'plante', svg: 'plante-en-pot' }, [
    ['plante-pot', 'Plante en pot', 0, '#7CC67F', '#D68A4F', 'commun'],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'etagere', forme: 'affiche' }, [
    ['affiche-nombres', 'Affiche des nombres', 0, '#6FA8DC', '#3A2E39', 'commun'],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'sol', forme: 'plante', svg: 'plante-en-pot' }, [
    ['plante-grasse', 'Plante grasse', 30, '#BDEBD6', '#2B7A45', 'commun'],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'etagere', forme: 'affiche' }, [
    ['affiche-corail', 'Affiche corail', 35, '#F2655F', '#3A2E39', 'commun'],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'rideaux', forme: 'guirlande' }, [
    ['guirlande-fete', 'Guirlande de fête', 40, '#F2655F', '#FFE49A', 'commun'],
    ['guirlande-pastel', 'Guirlande pastel', 45, '#DCCFF7', '#BDEBD6', 'commun'],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'etagere', forme: 'vase-fleurs' }, [
    ['vase-fleurs-lilas', 'Vase de fleurs lilas', 45, '#DCCFF7', '#7CC67F', 'commun'],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'sol', forme: 'plante', svg: 'plante-en-pot' }, [
    ['plante-fleurie', 'Plante fleurie', 20, '#F2655F', '#FFE49A', 'peu-commun', MEDAILLES],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'rideaux', forme: 'guirlande' }, [
    ['guirlande-or', 'Guirlande dorée', 20, '#F2B632', '#C2413B', 'rare', OR_MEDAILLES],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'etagere', forme: 'petit-cactus' }, [
    ['cactus-fleuri', 'Cactus fleuri', 20, '#7CC67F', '#F2655F', 'commun', COEURS],
  ]),
  ...serie({ categorie: 'decorations', emplacement: 'etagere', forme: 'bocal-coquillages' }, [
    ['bocal-perles', 'Bocal de perles', 20, '#DCCFF7', '#F2B632', 'commun', COEURS],
  ]),

  // ───── Fonds d'écran : la bannière d'accueil, payée en cœurs reçus des
  // camarades plutôt qu'en pièces (voir `monnaie`) — un objectif social plutôt
  // qu'un objectif de jeu solo.
  ...fonds([
    ['fond-chateau', 'Le château au clair de lune', 'chateau', '#5B4E8A', '#F2B632'],
    ['fond-fusee', 'Décollage vers les étoiles', 'fusee', '#3A2E39', '#C2413B'],
    ['fond-parc-attractions', 'Le parc d’attractions', 'parc-attractions', '#F2655F', '#FFE49A'],
    ['fond-piscine', 'La piscine d’été', 'piscine', '#6FA8DC', '#FFE49A'],
    ['fond-plage', 'La plage au soleil couchant', 'plage', '#FFD8BF', '#6FA8DC'],
  ]),
]

// ───── Objets de saison : n'apparaissent dans la boutique que lorsque l'admin
// active la décoration correspondante pour toute la classe (`saison`), et sont
// alors offerts d'office (voir `offrirCadeauxDeSaison` dans state/store.js).
// Une fois reçus, ils restent à la joueuse même après les fêtes.
objets.push(
  ...serie({ categorie: 'tenues', emplacement: 'tenue', forme: 'pere-noel', saison: 'noel' }, [
    ['tenue-pere-noel', 'Tenue de Père Noël', 0, '#D93A35', '#FFFFFF', 'commun'],
  ]),
  ...serie({ categorie: 'chapeaux', emplacement: 'tete', forme: 'bonnet-noel', saison: 'noel' }, [
    ['bonnet-pere-noel', 'Bonnet de Père Noël', 0, '#D93A35', '#FFFFFF', 'commun'],
  ]),
  ...serie({ categorie: 'animaux', emplacement: 'compagnon', forme: 'renne', saison: 'noel' }, [
    ['renne-pere-noel', 'Renne du Père Noël', 0, '#A8774F', '#F3DDBF', 'commun'],
  ]),
  // Un « effet » porté par Goblet (et non un meuble de la classe) : il se
  // trouve ainsi dans « Mes objets », où l'enfant le cherche.
  ...serie({ categorie: 'effets', emplacement: 'effet', forme: 'traineau', saison: 'noel' }, [
    ['traineau-pere-noel', 'Traîneau du Père Noël', 0, '#D93A35', '#F2B632', 'commun'],
  ]),
)

/** Identifiants des objets offerts quand la décoration de Noël est active. */
export const CADEAUX_NOEL = objets.filter((o) => o.saison === 'noel').map((o) => o.id)

/**
 * Un objet apparaît-il dans la boutique ? Les objets de saison seulement quand
 * leur saison est active, ou s'ils ont déjà été reçus (pour pouvoir encore les
 * équiper après les fêtes).
 */
export function visibleEnBoutique(objet, { decorNoel = false, possedes = [] } = {}) {
  if (!objet.saison) return true
  if (possedes.includes(objet.id)) return true
  return objet.saison === 'noel' && decorNoel
}

export const NOMS_RARETE = {
  commun: 'Commun',
  'peu-commun': 'Peu commun',
  rare: 'Rare',
}

/** Objet par son identifiant. */
export function objetParId(id) {
  return objets.find((o) => o.id === id) ?? null
}

/** Objets d'une catégorie. */
export function objetsDe(categorie) {
  return objets.filter((o) => o.categorie === categorie)
}

/** Objets d'un emplacement précis (ex. seulement ceux qui se posent sur l'étagère). */
export function objetsDeEmplacement(emplacement) {
  return objets.filter((o) => o.emplacement === emplacement)
}

/**
 * Un objet est-il disponible à l'achat ? Les objets rares demandent des médailles d'or.
 * @returns {{ disponible: boolean, raison?: string }}
 */
export function disponibilite(objet, medaillesOr) {
  if (objet.conditionOr && medaillesOr < objet.conditionOr) {
    return {
      disponible: false,
      raison: `${objet.conditionOr} médailles d’or`,
    }
  }
  return { disponible: true }
}
