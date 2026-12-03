-- Données de démo pour « Mes camarades » : 3 camarades fictifs + un 4e
-- personnage nommé « Toi » (pas relié à une vraie sauvegarde locale, juste
-- pour voir la galerie peuplée). À coller une fois dans le SQL Editor
-- Supabase, après avoir appliqué `schema.sql`. Sans effet si rejoué
-- (upsert sur device_id).

insert into personnages (device_id, classe_id, prenom, equipes, pieces, nombre_medailles, coeurs_recus, pieces_recues, xp, niveau)
values
  (
    'demo-emma',
    'classe-unique',
    'Emma',
    '{"tete": "couronne-fleurs", "tenue": "pull-arcenciel", "compagnon": "chaton-roux"}'::jsonb,
    120,
    6,
    2,
    5,
    950,
    5
  ),
  (
    'demo-liam',
    'classe-unique',
    'Liam',
    '{"tete": "bonnet-ciel", "main": "baguette-etoile", "dos": "cape-nuit"}'::jsonb,
    75,
    3,
    0,
    0,
    320,
    3
  ),
  (
    'demo-zoe',
    'classe-unique',
    'Zoé',
    '{"tete": "bonnet-menthe", "cou": "echarpe-lilas", "visage": "lunettes-coeur"}'::jsonb,
    200,
    9,
    4,
    10,
    1800,
    6
  ),
  (
    'demo-toi',
    'classe-unique',
    'Toi',
    '{"tete": "bonnet-pompon", "cou": "echarpe-rayee"}'::jsonb,
    50,
    1,
    1,
    5,
    80,
    1
  )
on conflict (device_id) do update set
  prenom = excluded.prenom,
  equipes = excluded.equipes,
  pieces = excluded.pieces,
  nombre_medailles = excluded.nombre_medailles,
  coeurs_recus = excluded.coeurs_recus,
  pieces_recues = excluded.pieces_recues,
  xp = excluded.xp,
  niveau = excluded.niveau,
  updated_at = now();
