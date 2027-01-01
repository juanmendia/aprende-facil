create table if not exists password_resets (
  id text primary key,
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  delivery text not null,
  pending_url text,
  is_owner boolean not null default false
);

create index if not exists password_resets_email_idx on password_resets (email, created_at);
