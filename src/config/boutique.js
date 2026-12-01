// Catalogue de la boutique, piloté par les données.
// Prix : commun 30-60, peu-commun 80-150, rare 200-300. Prix moyen visé ≈ 100,
// affiché et débité sans multiplicateur caché (voir `config/economie.js`).
//
// `emplacement` pour Goblet : tete | cou | visage | dos | main | compagnon | effet
// `emplacement` pour la classe : mur | bureau | sol | fenetre
// Les objets `conditionOr` ne se débloquent qu'avec assez de médailles d'or :
// tous les objets `rare` en demandent, pour que les plus beaux objets se
// méritent par les bonnes parties plutôt que par la seule épargne.

export const CATEGORIES = [
  { id: 'chapeaux', nom: 'Chapeaux', cible: 'goblet' },
  { id: 'tenues', nom: 'Tenues', cible: 'goblet' },
  { id: 'accessoires', nom: 'Accessoires', cible: 'goblet' },
  { id: 'animaux', nom: 'Animaux', cible: 'goblet' },
  { id: 'effets', nom: 'Effets', cible: 'goblet' },
  { id: 'mobilier', nom: 'Mobilier', cible: 'classe' },
  { id: 'decorations', nom: 'Décorations', cible: 'classe' },
]

export const EMPLACEMENTS_CLASSE = [
  { id: 'mur', nom: 'Le mur', x: 0.5, y: 0.26 },
  { id: 'fenetre', nom: 'La fenêtre', x: 0.82, y: 0.3 },
  { id: 'bureau', nom: 'Le bureau', x: 0.24, y: 0.62 },
  { id: 'sol', nom: 'Le sol', x: 0.78, y: 0.74 },
]

export const objets = [
  // ───── Chapeaux (3) ─────
  {
    id: 'bonnet-pompon',
    nom: 'Bonnet à pompon',
    categorie: 'chapeaux',
    emplacement: 'tete',
    prix: 40,
    rarete: 'commun',
    forme: 'bonnet',
    couleurs: { principale: '#F2655F', secondaire: '#FFF8EC' },
  },
  {
    id: 'couronne-fleurs',
    nom: 'Couronne de fleurs',
    categorie: 'chapeaux',
    emplacement: 'tete',
    prix: 90,
    rarete: 'peu-commun',
    forme: 'couronne-fleurs',
    couleurs: { principale: '#BDEBD6', secondaire: '#FFE49A' },
  },
  {
    id: 'chapeau-explorateur',
    nom: 'Chapeau d’explorateur',
    categorie: 'chapeaux',
    emplacement: 'tete',
    prix: 120,
    rarete: 'peu-commun',
    forme: 'chapeau-explorateur',
    couleurs: { principale: '#A8774F', secondaire: '#8A5A3B' },
  },
  {
    id: 'couronne-etoile',
    nom: 'Couronne étoilée',
    categorie: 'chapeaux',
    emplacement: 'tete',
    prix: 260,
    rarete: 'rare',
    conditionOr: 20,
    forme: 'couronne-etoile',
    couleurs: { principale: '#F2B632', secondaire: '#DCCFF7' },
  },

  // ───── Tenues (4) ─────
  {
    id: 'echarpe-rayee',
    nom: 'Écharpe rayée',
    categorie: 'tenues',
    emplacement: 'cou',
    prix: 40,
    rarete: 'commun',
    forme: 'echarpe',
    svg: 'calque-echarpe',
    couleurs: { principale: '#F2655F', secondaire: '#FFF8EC' },
  },
  {
    id: 'pull-etoiles',
    nom: 'Pull à étoiles',
    categorie: 'tenues',
    emplacement: 'tenue',
    prix: 110,
    rarete: 'peu-commun',
    forme: 'pull-etoiles',
    couleurs: { principale: '#DCCFF7', secondaire: '#FFE49A' },
  },
  {
    id: 'cape-champions',
    nom: 'Cape des Champions',
    categorie: 'tenues',
    emplacement: 'dos',
    prix: 220,
    rarete: 'rare',
    conditionOr: 15,
    forme: 'cape',
    svg: 'cape-des-champions',
    couleurs: { principale: '#F2B632', secondaire: '#C2413B' },
  },
  {
    id: 'pull-arcenciel',
    nom: 'Pull arc-en-ciel',
    categorie: 'tenues',
    emplacement: 'tenue',
    prix: 130,
    rarete: 'peu-commun',
    forme: 'pull-arcenciel',
    couleurs: { principale: '#F2655F', secondaire: '#6FA8DC' },
  },

  // ───── Accessoires (5) ─────
  {
    id: 'loupe-explorateur',
    nom: 'Loupe d’explorateur',
    categorie: 'accessoires',
    emplacement: 'main',
    prix: 50,
    rarete: 'commun',
    forme: 'loupe',
    svg: 'loupe-explorateur',
    couleurs: { principale: '#6FA8DC', secondaire: '#A8774F' },
  },
  {
    id: 'lunettes-aviateur',
    nom: 'Lunettes d’aviateur',
    categorie: 'accessoires',
    emplacement: 'visage',
    prix: 60,
    rarete: 'commun',
    forme: 'lunettes',
    svg: 'lunettes-aviateur',
    couleurs: { principale: '#8A5A3B', secondaire: '#CFE9FA' },
  },
  {
    id: 'baguette-etoile',
    nom: 'Baguette à étoile',
    categorie: 'accessoires',
    emplacement: 'main',
    prix: 90,
    rarete: 'peu-commun',
    forme: 'baguette',
    svg: 'baguette-etoile',
    couleurs: { principale: '#FFE49A', secondaire: '#DCCFF7' },
  },
  {
    id: 'sac-boussole',
    nom: 'Sac à boussole',
    categorie: 'accessoires',
    emplacement: 'dos',
    prix: 120,
    rarete: 'peu-commun',
    forme: 'sac',
    svg: 'sac-boussole',
    couleurs: { principale: '#7CC67F', secondaire: '#E8B84E' },
  },
  {
    id: 'montre-tournesol',
    nom: 'Montre tournesol',
    categorie: 'accessoires',
    emplacement: 'main',
    prix: 70,
    rarete: 'commun',
    forme: 'montre',
    svg: 'montre-tournesol',
    couleurs: { principale: '#FFE49A', secondaire: '#7CC67F' },
  },

  // ───── Animaux de compagnie (4) ─────
  {
    id: 'chaton-roux',
    nom: 'Chaton roux',
    categorie: 'animaux',
    emplacement: 'compagnon',
    prix: 100,
    rarete: 'peu-commun',
    forme: 'chat',
    couleurs: { principale: '#F0A868', secondaire: '#FFF8EC' },
  },
  {
    id: 'oisillon-bleu',
    nom: 'Oisillon bleu',
    categorie: 'animaux',
    emplacement: 'compagnon',
    prix: 80,
    rarete: 'peu-commun',
    forme: 'oiseau',
    couleurs: { principale: '#6FA8DC', secondaire: '#FFE49A' },
  },
  {
    id: 'petit-dragon',
    nom: 'Petit dragon',
    categorie: 'animaux',
    emplacement: 'compagnon',
    prix: 280,
    rarete: 'rare',
    conditionOr: 25,
    forme: 'dragon',
    couleurs: { principale: '#7CC67F', secondaire: '#F2655F' },
  },
  {
    id: 'lapin-nuage',
    nom: 'Lapin des nuages',
    categorie: 'animaux',
    emplacement: 'compagnon',
    prix: 240,
    rarete: 'rare',
    conditionOr: 18,
    forme: 'lapin',
    couleurs: { principale: '#FFFFFF', secondaire: '#DCCFF7' },
  },

  // ───── Effets spéciaux pour Goblet (3) ─────
  {
    id: 'confettis-fete',
    nom: 'Confettis de fête',
    categorie: 'effets',
    emplacement: 'effet',
    prix: 60,
    rarete: 'commun',
    forme: 'confettis',
    couleurs: { principale: '#F2655F', secondaire: '#FFE49A' },
  },
  {
    id: 'etincelles-or',
    nom: 'Étincelles dorées',
    categorie: 'effets',
    emplacement: 'effet',
    prix: 110,
    rarete: 'peu-commun',
    forme: 'etincelles',
    couleurs: { principale: '#F2B632', secondaire: '#FFFFFF' },
  },
  {
    id: 'danse-victoire',
    nom: 'Danse de la victoire',
    categorie: 'effets',
    emplacement: 'effet',
    prix: 240,
    rarete: 'rare',
    conditionOr: 20,
    forme: 'danse',
    couleurs: { principale: '#DCCFF7', secondaire: '#F2655F' },
  },

  // ───── Mobilier de classe (7) ─────
  {
    id: 'tapis-rond',
    nom: 'Tapis rond',
    categorie: 'mobilier',
    emplacement: 'sol',
    prix: 50,
    rarete: 'commun',
    forme: 'tapis',
    couleurs: { principale: '#F2655F', secondaire: '#FFD8BF' },
  },
  {
    id: 'etagere-livres',
    nom: 'Étagère à livres',
    categorie: 'mobilier',
    emplacement: 'mur',
    prix: 60,
    rarete: 'commun',
    forme: 'etagere',
    couleurs: { principale: '#A8774F', secondaire: '#F2655F' },
  },
  {
    id: 'lampe-bureau',
    nom: 'Lampe de bureau',
    categorie: 'mobilier',
    emplacement: 'bureau',
    prix: 45,
    rarete: 'commun',
    forme: 'lampe',
    couleurs: { principale: '#FFE49A', secondaire: '#3A2E39' },
  },
  {
    id: 'pouf-moelleux',
    nom: 'Pouf moelleux',
    categorie: 'mobilier',
    emplacement: 'sol',
    prix: 85,
    rarete: 'peu-commun',
    forme: 'pouf',
    couleurs: { principale: '#DCCFF7', secondaire: '#BBA8EA' },
  },
  {
    id: 'aquarium',
    nom: 'Aquarium',
    categorie: 'mobilier',
    emplacement: 'bureau',
    prix: 140,
    rarete: 'peu-commun',
    forme: 'aquarium',
    couleurs: { principale: '#CFE9FA', secondaire: '#F2655F' },
  },
  {
    id: 'rideaux-etoiles',
    nom: 'Rideaux à étoiles',
    categorie: 'mobilier',
    emplacement: 'fenetre',
    prix: 95,
    rarete: 'peu-commun',
    forme: 'rideaux',
    couleurs: { principale: '#BDEBD6', secondaire: '#FFF8EC' },
  },
  {
    id: 'coffre-tresors',
    nom: 'Coffre à trésors',
    categorie: 'mobilier',
    emplacement: 'sol',
    prix: 230,
    rarete: 'rare',
    conditionOr: 12,
    forme: 'coffre',
    couleurs: { principale: '#D68A4F', secondaire: '#F2B632' },
  },

  // ───── Décorations (7) ─────
  {
    id: 'plante-pot',
    nom: 'Plante en pot',
    categorie: 'decorations',
    emplacement: 'sol',
    prix: 35,
    rarete: 'commun',
    forme: 'plante',
    svg: 'plante-en-pot',
    couleurs: { principale: '#7CC67F', secondaire: '#D68A4F' },
  },
  {
    id: 'guirlande-fanions',
    nom: 'Guirlande de fanions',
    categorie: 'decorations',
    emplacement: 'mur',
    prix: 40,
    rarete: 'commun',
    forme: 'guirlande',
    couleurs: { principale: '#F2655F', secondaire: '#BDEBD6' },
  },
  {
    id: 'horloge-hibou',
    nom: 'Horloge hibou',
    categorie: 'decorations',
    emplacement: 'mur',
    prix: 55,
    rarete: 'commun',
    forme: 'horloge',
    couleurs: { principale: '#D68A4F', secondaire: '#FFF8EC' },
  },
  {
    id: 'affiche-nombres',
    nom: 'Affiche des nombres',
    categorie: 'decorations',
    emplacement: 'mur',
    prix: 100,
    rarete: 'peu-commun',
    forme: 'affiche',
    couleurs: { principale: '#FFF8EC', secondaire: '#2B7A45' },
  },
  {
    id: 'mobile-planetes',
    nom: 'Mobile des planètes',
    categorie: 'decorations',
    emplacement: 'fenetre',
    prix: 130,
    rarete: 'peu-commun',
    forme: 'mobile',
    couleurs: { principale: '#DCCFF7', secondaire: '#F2B632' },
  },
  {
    id: 'vitrine-trophees',
    nom: 'Vitrine à trophées',
    categorie: 'decorations',
    emplacement: 'mur',
    prix: 250,
    rarete: 'rare',
    conditionOr: 20,
    forme: 'vitrine',
    couleurs: { principale: '#F2B632', secondaire: '#A8774F' },
  },
  {
    id: 'ballons-fete',
    nom: 'Ballons de fête',
    categorie: 'decorations',
    emplacement: 'fenetre',
    prix: 45,
    rarete: 'commun',
    forme: 'ballons',
    couleurs: { principale: '#F2655F', secondaire: '#FFE49A' },
  },
]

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
