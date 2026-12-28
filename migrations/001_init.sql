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
  created_at timestamptz not null default now()
);

create table if not exists otp_challenges (
  id text primary key,
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists devices (
  id text primary key,
  account_id text not null references accounts(id),
  label text not null,
  role text not null,
  fingerprint text not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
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
  created_at timestamptz not null default now()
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
  unique (account_id, topic_id)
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
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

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
  image_anon bytea not null,
  mime text not null,
  consent_adult boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists devices_account_idx on devices(account_id);
create index if not exists entitlements_account_idx on entitlements(account_id);
create index if not exists otp_email_idx on otp_challenges(email);
