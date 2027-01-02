alter table orders add column if not exists mp_init_point text;
alter table orders add column if not exists mp_preference_lock_until timestamptz;
