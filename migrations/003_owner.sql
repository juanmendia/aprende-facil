alter table accounts add column if not exists is_owner boolean not null default false;

create table if not exists owner_credentials (
  email text primary key,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
