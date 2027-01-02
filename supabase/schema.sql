-- Esquema idempotente de Aprende Fácil para el SQL Editor de Supabase.
-- También se puede aplicar con: npm run db:migrate

create table if not exists schema_migrations (
  name text primary key,
  applied_at timestamptz not null default now()
);

create table if not exists app_secrets (
  name text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

create table if not exists accounts (
  id text primary key,
  email text not null unique,
  display_name text not null,
  holder_code text not null unique,
  replacements_used integer not null default 0,
  is_owner boolean not null default false,
  access_code_hash text,
  access_code_plain text,
  access_code_until timestamptz,
  access_mail_status text,
  access_code_mailed_at timestamptz,
  account_kind text not null default 'familia',
  created_at timestamptz not null default now()
);

alter table accounts add column if not exists is_owner boolean not null default false;

create table if not exists devices (
  id text primary key,
  account_id text not null references accounts(id),
  label text not null,
  role text not null,
  fingerprint text not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  student_id text
);

create table if not exists sessions (
  id text primary key,
  account_id text not null references accounts(id),
  device_id text not null references devices(id),
  role text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists link_codes (
  id text primary key,
  account_id text not null references accounts(id),
  code_hash text not null unique,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  student_id text
);

create table if not exists entitlements (
  id text primary key,
  account_id text not null references accounts(id),
  topic_id text not null,
  subject text not null,
  canonical_year integer not null,
  valid_until timestamptz not null,
  order_id text not null,
  created_at timestamptz not null default now(),
  student_id text,
  unique (student_id, topic_id)
);

create table if not exists students (
  id text primary key,
  account_id text not null references accounts(id),
  name text not null,
  jurisdiction text not null default 'LPA',
  canonical_year integer not null default 7,
  orientation text not null default 'comun',
  school text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists subject_access (
  account_id text not null references accounts(id),
  subject text not null,
  canonical_year integer not null,
  valid_until timestamptz not null,
  primary key (account_id, subject, canonical_year)
);

create table if not exists orders (
  id text primary key,
  account_id text not null references accounts(id),
  status text not null,
  amount_ars integer not null,
  quote_json text not null,
  view_token_hash text,
  buyer_email text,
  student_id text,
  payment_provider text not null default 'transfer',
  mp_preference_id text,
  mp_init_point text,
  mp_preference_lock_until timestamptz,
  mp_payment_id text,
  mp_status text,
  mp_status_detail text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists orders_mp_payment_id_idx on orders (mp_payment_id);

create table if not exists progress (
  account_id text not null references accounts(id),
  topic_id text not null,
  mode text not null,
  payload_json text not null,
  updated_at timestamptz not null default now(),
  primary key (account_id, topic_id, mode)
);

create table if not exists mock_attempts (
  id text primary key,
  account_id text not null references accounts(id),
  exam_id text not null,
  topic_ids text not null,
  variant text not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score integer,
  diagnosis_json text,
  answers_json text,
  unique (account_id, exam_id)
);

create table if not exists exam_photos (
  id text primary key,
  account_id text not null references accounts(id),
  jurisdiction text not null,
  locality text not null,
  school text not null,
  canonical_year integer not null,
  subject text not null,
  instance text not null,
  image_anon bytea,
  mime text not null,
  consent_adult boolean not null,
  storage_path text,
  image_bytes integer not null default 0,
  created_at timestamptz not null default now()
);

alter table exam_photos alter column image_anon drop not null;
alter table exam_photos add column if not exists storage_path text;
alter table exam_photos add column if not exists image_bytes integer not null default 0;

create table if not exists rate_events (
  id text primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);

create table if not exists owner_credentials (
  email text primary key,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists family_credentials (
  email text primary key,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists password_resets (
  id text primary key,
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  delivery text not null,
  pending_url text,
  is_owner boolean not null default false,
  kind text not null default 'password'
);

create index if not exists devices_account_idx on devices(account_id);
create index if not exists entitlements_account_idx on entitlements(account_id);
create index if not exists rate_events_bucket_idx on rate_events (bucket, created_at);
create index if not exists password_resets_email_idx on password_resets (email, created_at);

insert into schema_migrations (name) values
  ('001_init.sql'),
  ('002_rate_events.sql'),
  ('003_owner.sql'),
  ('004_family_passwords.sql'),
  ('005_drop_qa_seed_hash.sql'),
  ('006_photo_storage.sql'),
  ('007_password_resets.sql'),
  ('008_access_codes.sql'),
  ('009_students.sql'),
  ('010_checkout_privacy.sql')
on conflict (name) do nothing;
