// Banques de contenu pour les générateurs de musique (voir `generateurs.js`).
// Chaque instrument appartient à une famille : percussion, vent ou cordes.

export const INSTRUMENTS = {
  1: [
    { nom: 'Tambour', famille: 'percussion' },
    { nom: 'Maracas', famille: 'percussion' },
    { nom: 'Triangle', famille: 'percussion' },
    { nom: 'Violon', famille: 'cordes' },
    { nom: 'Guitare', famille: 'cordes' },
    { nom: 'Flûte', famille: 'vent' },
  ],
  2: [
    { nom: 'Tambour', famille: 'percussion' },
    { nom: 'Maracas', famille: 'percussion' },
    { nom: 'Triangle', famille: 'percussion' },
    { nom: 'Cymbales', famille: 'percussion' },
    { nom: 'Batterie', famille: 'percussion' },
    { nom: 'Xylophone', famille: 'percussion' },
    { nom: 'Violon', famille: 'cordes' },
    { nom: 'Guitare', famille: 'cordes' },
    { nom: 'Violoncelle', famille: 'cordes' },
    { nom: 'Harpe', famille: 'cordes' },
    { nom: 'Ukulélé', famille: 'cordes' },
    { nom: 'Flûte', famille: 'vent' },
    { nom: 'Trompette', famille: 'vent' },
    { nom: 'Saxophone', famille: 'vent' },
  ],
  3: [
    { nom: 'Tambour', famille: 'percussion' },
    { nom: 'Maracas', famille: 'percussion' },
    { nom: 'Triangle', famille: 'percussion' },
    { nom: 'Cymbales', famille: 'percussion' },
    { nom: 'Batterie', famille: 'percussion' },
    { nom: 'Xylophone', famille: 'percussion' },
    { nom: 'Violon', famille: 'cordes' },
    { nom: 'Guitare', famille: 'cordes' },
    { nom: 'Violoncelle', famille: 'cordes' },
    { nom: 'Harpe', famille: 'cordes' },
    { nom: 'Ukulélé', famille: 'cordes' },
    { nom: 'Guitare électrique', famille: 'cordes' },
    { nom: 'Flûte', famille: 'vent' },
    { nom: 'Trompette', famille: 'vent' },
    { nom: 'Saxophone', famille: 'vent' },
    { nom: 'Clarinette', famille: 'vent' },
    { nom: 'Flûte de Pan', famille: 'vent' },
  ],
}

export const NOMS_FAMILLES = {
  percussion: 'instruments à percussion',
  cordes: 'instruments à cordes',
  vent: 'instruments à vent',
}
