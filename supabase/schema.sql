-- Galerie de classe en ligne : chaque enfant upserte sa propre ligne
-- (identifiée par son deviceId local), tout le monde peut lire la liste.
-- Classes : une liste fixe côté code (voir `services/classe.js`), pas de
-- table `classes` ni de code de classe saisi par l'enfant. Tout nouvel
-- élève arrive dans 'invite' ; seul l'écran Admin (protégé par mot de
-- passe) peut le déplacer vers une autre classe ('h4').

create table if not exists personnages (
  device_id text primary key,
  classe_id text not null default 'invite',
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

-- Migration : l'ancienne classe fixe unique devient la classe 'invite' (tous
-- les nouveaux élèves y arrivent par défaut ; seul l'admin les déplace vers
-- 'h4' depuis l'écran Admin).
update personnages set classe_id = 'invite' where classe_id = 'classe-unique';
alter table personnages alter column classe_id set default 'invite';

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
  classe_id text not null default 'invite',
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

-- Défis envoyés d'un enfant à un autre : un vrai duel en deux manches sur la
-- même compétence, 3 questions chacun. L'expéditeur choisit son sujet parmi 3
-- tirés au hasard (`competences_proposees`) et joue tout de suite ses 3
-- questions : son score part avec le défi (`score_de`). Le destinataire
-- reçoit le défi, joue à son tour 3 questions sur le même sujet
-- (`competence_id`) : son score est écrit dans `score_vers`, et `resultat`
-- ('gagne_de' | 'gagne_vers' | 'egalite') est calculé à ce moment-là. Le
-- gagnant reçoit un cœur (égalité = rien), voir `terminerSession` côté client.
-- `vu` (notification côté destinataire) et `vu_resultat_de` (notification du
-- résultat côté expéditeur) sont deux flags distincts : un même défi notifie
-- les deux enfants, à des moments différents, chacun une seule fois.
create table if not exists defis_envoyes (
  id uuid primary key default gen_random_uuid(),
  classe_id text not null default 'invite',
  device_id_de text not null references personnages (device_id) on delete cascade,
  device_id_vers text not null references personnages (device_id) on delete cascade,
  competence_id text not null,
  competences_proposees jsonb not null default '[]'::jsonb,
  score_de integer not null default 0,
  score_vers integer,
  resultat text check (resultat in ('gagne_de', 'gagne_vers', 'egalite')),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'releve', 'ignore')),
  jour date not null default current_date,
  vu boolean not null default false,
  vu_resultat_de boolean not null default false,
  envoye_le timestamptz not null default now(),
  unique (device_id_de, device_id_vers, jour)
);

-- Rejoue ces colonnes si la table existait déjà avant le passage au duel en
-- deux manches (même raisonnement que pour `personnages.sexe` plus haut).
alter table defis_envoyes add column if not exists competences_proposees jsonb not null default '[]'::jsonb;
alter table defis_envoyes add column if not exists score_de integer not null default 0;
alter table defis_envoyes add column if not exists score_vers integer;
alter table defis_envoyes add column if not exists resultat text;
alter table defis_envoyes drop constraint if exists defis_envoyes_resultat_check;
alter table defis_envoyes add constraint defis_envoyes_resultat_check
  check (resultat in ('gagne_de', 'gagne_vers', 'egalite'));
alter table defis_envoyes add column if not exists vu_resultat_de boolean not null default false;

create index if not exists defis_envoyes_vers_idx on defis_envoyes (device_id_vers, vu);
create index if not exists defis_envoyes_de_idx on defis_envoyes (device_id_de, vu_resultat_de);

alter table defis_envoyes enable row level security;

drop policy if exists "Lecture publique des défis" on defis_envoyes;
drop policy if exists "Écriture publique des défis" on defis_envoyes;
drop policy if exists "Mise à jour publique des défis" on defis_envoyes;

create policy "Lecture publique des défis"
  on defis_envoyes for select
  using (true);

create policy "Écriture publique des défis"
  on defis_envoyes for insert
  with check (true);

-- Mise à jour publique : `vu` passe à true une fois la notification fermée,
-- `statut` passe à `releve`/`ignore` une fois l'enfant a réagi.
create policy "Mise à jour publique des défis"
  on defis_envoyes for update
  using (true)
  with check (true);

grant select, insert, update on public.defis_envoyes to anon;
grant select, insert, update, delete on public.defis_envoyes to service_role;

-- Encouragements envoyés d'un enfant à un autre : une phrase pré-écrite
-- choisie dans un catalogue fixe côté client (`src/config/encouragements.js`)
-- — seule la clé de la phrase est stockée, jamais de texte libre.
create table if not exists encouragements_envoyes (
  id uuid primary key default gen_random_uuid(),
  classe_id text not null default 'invite',
  device_id_de text not null references personnages (device_id) on delete cascade,
  device_id_vers text not null references personnages (device_id) on delete cascade,
  cle_phrase text not null,
  jour date not null default current_date,
  vu boolean not null default false,
  envoye_le timestamptz not null default now(),
  unique (device_id_de, device_id_vers, jour)
);

create index if not exists encouragements_envoyes_vers_idx on encouragements_envoyes (device_id_vers, vu);

alter table encouragements_envoyes enable row level security;

drop policy if exists "Lecture publique des encouragements" on encouragements_envoyes;
drop policy if exists "Écriture publique des encouragements" on encouragements_envoyes;
drop policy if exists "Mise à jour publique des encouragements" on encouragements_envoyes;

create policy "Lecture publique des encouragements"
  on encouragements_envoyes for select
  using (true);

create policy "Écriture publique des encouragements"
  on encouragements_envoyes for insert
  with check (true);

create policy "Mise à jour publique des encouragements"
  on encouragements_envoyes for update
  using (true)
  with check (true);

grant select, insert, update on public.encouragements_envoyes to anon;
grant select, insert, update, delete on public.encouragements_envoyes to service_role;

-- Réglages globaux côté admin : une seule ligne fixe (id = 'global'), pour
-- l'instant seulement la liste des sujets désactivés pour toute la classe
-- (voir écran Admin). Facile à étendre plus tard avec d'autres réglages.
create table if not exists reglages_globaux (
  id text primary key default 'global',
  sujets_desactives jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Décoration de Noël (sapin, guirlandes, tenue de Père Noël offerte) activée
-- ou non pour toute la classe depuis l'écran Admin. Ajoutée après coup :
-- `add column if not exists` pour les bases déjà créées.
alter table reglages_globaux add column if not exists decor_noel boolean not null default false;

alter table reglages_globaux enable row level security;

drop policy if exists "Lecture publique des réglages globaux" on reglages_globaux;
drop policy if exists "Écriture publique des réglages globaux" on reglages_globaux;

create policy "Lecture publique des réglages globaux"
  on reglages_globaux for select
  using (true);

create policy "Écriture publique des réglages globaux"
  on reglages_globaux for all
  using (true)
  with check (true);

grant select, insert, update on public.reglages_globaux to anon;
grant select, insert, update, delete on public.reglages_globaux to service_role;

insert into reglages_globaux (id) values ('global') on conflict (id) do nothing;

-- Journal technique pour l'écran Admin : erreurs JS côté client, erreurs
-- réseau déjà avalées silencieusement ailleurs (sync, envoi de cadeau), et
-- cadeaux envoyés entre enfants (pour le filtre « qui a envoyé à qui »).
-- Écriture publique comme le reste (pas de comptes), lecture publique aussi :
-- seul le lien discret + mot de passe côté client protège l'écran Admin.
create table if not exists logs (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('erreur', 'coeur_envoye', 'pieces_envoyees', 'defi_envoye', 'encouragement_envoye')),
  message text not null,
  details jsonb not null default '{}'::jsonb,
  device_id text,
  cree_le timestamptz not null default now()
);

-- Rejoue la contrainte au cas où `logs` existait déjà avant l'ajout des
-- types `defi_envoye`/`encouragement_envoye` (même raisonnement que pour
-- `personnages_sexe_check` plus haut).
alter table logs drop constraint if exists logs_type_check;
alter table logs add constraint logs_type_check
  check (type in ('erreur', 'coeur_envoye', 'pieces_envoyees', 'defi_envoye', 'encouragement_envoye'));

create index if not exists logs_type_idx on logs (type);
create index if not exists logs_cree_le_idx on logs (cree_le desc);

alter table logs enable row level security;

drop policy if exists "Lecture publique des logs" on logs;
drop policy if exists "Écriture publique des logs" on logs;
drop policy if exists "Suppression publique des logs" on logs;

create policy "Lecture publique des logs"
  on logs for select
  using (true);

create policy "Écriture publique des logs"
  on logs for insert
  with check (true);

create policy "Suppression publique des logs"
  on logs for delete
  using (true);

grant select, insert, delete on public.logs to anon;
grant select, insert, update, delete on public.logs to service_role;
