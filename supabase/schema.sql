-- Galerie de classe en ligne : chaque enfant upserte sa propre ligne
-- (identifiée par son deviceId local), tout le monde peut lire la liste.
-- Une seule classe pour l'instant : classe_id fixe, pas de système de
-- code de classe. Facile à étendre plus tard (ajouter une vraie table
-- `classes` et un `classe_id` choisi) sans migrer les lignes existantes.

create table if not exists personnages (
  device_id text primary key,
  classe_id text not null default 'classe-unique',
  prenom text not null,
  equipes jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists personnages_classe_id_idx on personnages (classe_id);

alter table personnages enable row level security;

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
