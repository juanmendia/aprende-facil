alter table orders add column if not exists payment_provider text not null default 'transfer';
alter table orders add column if not exists mp_preference_id text;
alter table orders add column if not exists mp_payment_id text;
alter table orders add column if not exists mp_status text;
alter table orders add column if not exists mp_status_detail text;
create index if not exists orders_mp_payment_id_idx on orders (mp_payment_id);
