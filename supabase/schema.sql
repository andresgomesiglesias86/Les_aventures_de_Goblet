-- Galerie de classe en ligne : chaque enfant upserte sa propre ligne
-- (identifiée par son deviceId local), tout le monde peut lire la liste.
-- Une seule classe pour l'instant : classe_id fixe, pas de système de
-- code de classe. Facile à étendre plus tard (ajouter une vraie table
-- `classes` et un `classe_id` choisi) sans migrer les lignes existantes.

create table if not exists personnages (
  device_id text primary key,
  classe_id text not null default 'classe-unique',
  prenom text not null,
  -- Nom de famille : avec le prénom, identifie l'enfant de façon unique dans
  -- la classe (deux « Emma » de familles différentes sont deux profils
  -- distincts). Normalisé côté client avec une majuscule initiale ; la
  -- comparaison d'identité (voir `trouverCamarade`) reste insensible à la casse.
  nom text not null default 'Goblet',
  sexe text not null default 'fille' check (sexe in ('fille', 'garcon')),
  equipes jsonb not null default '{}'::jsonb,
  pieces integer not null default 0,
  nombre_medailles integer not null default 0,
  coeurs_recus integer not null default 0,
  -- Pièces reçues en cadeau d'un camarade (distinct de `pieces`, qui est le
  -- solde gagné en jouant : un don ajoute aussi à `pieces` côté bénéficiaire,
  -- ce compteur ne sert qu'à l'affichage « reçu de la classe »).
  pieces_recues integer not null default 0,
  -- Détail de progression (aventures, maîtrise par compétence, erreurs
  -- fréquentes, tests blancs faits) : permet de reprendre son personnage sur
  -- un autre appareil sans perdre les niveaux déjà joués. Fusionné (jamais
  -- écrasé) côté client à chaque synchronisation, voir `engine/fusion.js`.
  progression jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Migration : la table `coeurs_envoyes` (cœurs uniquement) devient
-- `cadeaux_envoyes` (cœurs ou pièces), ci-dessous. Si ce schéma a déjà été
-- appliqué sans cadeaux de pièces, on migre les lignes existantes puis on
-- nettoie l'ancien nom pour ne pas avoir deux tables.
do $$
begin
  if to_regclass('public.coeurs_envoyes') is not null and to_regclass('public.cadeaux_envoyes') is null then
    alter table coeurs_envoyes rename to cadeaux_envoyes;
    alter table cadeaux_envoyes add column if not exists type text not null default 'coeur';
    alter table cadeaux_envoyes drop constraint if exists coeurs_envoyes_device_id_de_device_id_vers_jour_key;
    alter table cadeaux_envoyes add constraint cadeaux_envoyes_device_id_de_device_id_vers_jour_type_key
      unique (device_id_de, device_id_vers, jour, type);
  end if;
end $$;

alter table personnages add column if not exists pieces_recues integer not null default 0;
alter table personnages add column if not exists sexe text not null default 'fille';
alter table personnages drop constraint if exists personnages_sexe_check;
alter table personnages add constraint personnages_sexe_check check (sexe in ('fille', 'garcon'));
alter table personnages add column if not exists nom text not null default 'Goblet';
alter table personnages add column if not exists progression jsonb not null default '{}'::jsonb;
-- Expérience cumulée et niveau global (voir `config/economie.js`) : `niveau`
-- est dérivé de `xp` côté client à chaque synchronisation, stocké à part pour
-- rester lisible directement dans la table sans recalcul.
alter table personnages add column if not exists xp integer not null default 0;
alter table personnages add column if not exists niveau integer not null default 1;
drop function if exists incrementer_coeurs_recus(text);

create index if not exists personnages_classe_id_idx on personnages (classe_id);
-- Un (nom, prénom) identifie l'enfant : utilisé pour détecter un profil
-- existant à reprendre plutôt que de créer un doublon.
create index if not exists personnages_identite_idx on personnages (classe_id, nom, prenom);

-- Cadeaux envoyés d'un enfant à un autre : un cœur ou un don de pièces. Un
-- enfant ne peut envoyer qu'un cadeau d'un type donné par jour à un même
-- camarade (contrainte unique sur de/vers/jour/type), et `vu` passe à true
-- une fois l'animation de réception jouée côté destinataire.
create table if not exists cadeaux_envoyes (
  id uuid primary key default gen_random_uuid(),
  classe_id text not null default 'classe-unique',
  type text not null check (type in ('coeur', 'pieces')),
  device_id_de text not null references personnages (device_id) on delete cascade,
  device_id_vers text not null references personnages (device_id) on delete cascade,
  jour date not null default current_date,
  vu boolean not null default false,
  envoye_le timestamptz not null default now(),
  unique (device_id_de, device_id_vers, jour, type)
);

create index if not exists cadeaux_envoyes_vers_idx on cadeaux_envoyes (device_id_vers, vu);

alter table personnages enable row level security;

-- `create policy` n'a pas de `if not exists` : on supprime d'abord l'ancienne
-- version pour pouvoir rejouer ce script sans erreur « already exists ».
drop policy if exists "Lecture publique des personnages" on personnages;
drop policy if exists "Écriture publique des personnages" on personnages;
drop policy if exists "Mise à jour publique des personnages" on personnages;

-- Lecture publique : la galerie doit afficher tous les camarades de la classe.
create policy "Lecture publique des personnages"
  on personnages for select
  using (true);

-- Écriture publique : pas de compte/mot de passe pour les enfants, donc pas
-- moyen de vérifier côté serveur que `device_id` appartient à qui l'envoie.
-- Accepté pour ce contexte (une seule classe de confiance, pas de données
-- sensibles) ; à durcir avec de vrais comptes si l'app s'ouvre à d'autres classes.
create policy "Écriture publique des personnages"
  on personnages for insert
  with check (true);

create policy "Mise à jour publique des personnages"
  on personnages for update
  using (true)
  with check (true);

-- RLS ne remplace pas les privilèges SQL : sans ces GRANT, le rôle `anon`
-- (utilisé par la clé publishable côté client) reçoit "permission denied"
-- avant même que les policies ci-dessus soient évaluées.
grant select, insert, update on public.personnages to anon;
grant select, insert, update, delete on public.personnages to service_role;

alter table cadeaux_envoyes enable row level security;

drop policy if exists "Lecture publique des cadeaux" on cadeaux_envoyes;
drop policy if exists "Écriture publique des cadeaux" on cadeaux_envoyes;
drop policy if exists "Mise à jour publique des cadeaux" on cadeaux_envoyes;

-- Lecture publique : chaque enfant doit pouvoir lire les cadeaux qui lui sont
-- destinés (pas de compte, donc pas de filtre serveur par identité).
create policy "Lecture publique des cadeaux"
  on cadeaux_envoyes for select
  using (true);

-- Écriture publique, même raisonnement que pour `personnages` ci-dessus.
create policy "Écriture publique des cadeaux"
  on cadeaux_envoyes for insert
  with check (true);

-- Mise à jour publique : seul le champ `vu` change une fois l'animation jouée.
create policy "Mise à jour publique des cadeaux"
  on cadeaux_envoyes for update
  using (true)
  with check (true);

grant select, insert, update on public.cadeaux_envoyes to anon;
grant select, insert, update, delete on public.cadeaux_envoyes to service_role;

-- Incrémentation atomique des compteurs affichés (accueil, galerie) : évite
-- une course lecture-puis-écriture si deux cadeaux arrivent au même moment.
-- Un don de pièces crédite à la fois le solde `pieces` (vraiment dépensable)
-- et `pieces_recues` (compteur d'affichage).
create or replace function appliquer_cadeau(cible text, type_cadeau text, montant integer default 0)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if type_cadeau = 'coeur' then
    update personnages set coeurs_recus = coeurs_recus + 1 where device_id = cible;
  elsif type_cadeau = 'pieces' then
    update personnages
      set pieces = pieces + montant, pieces_recues = pieces_recues + montant
      where device_id = cible;
  end if;
end;
$$;

grant execute on function appliquer_cadeau(text, text, integer) to anon;
