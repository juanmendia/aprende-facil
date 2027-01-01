alter table accounts add column if not exists access_code_hash text;
alter table accounts add column if not exists access_code_plain text;
alter table accounts add column if not exists access_code_until timestamptz;
alter table accounts add column if not exists access_mail_status text;

alter table orders add column if not exists view_token_hash text;
alter table orders add column if not exists buyer_email text;

alter table password_resets add column if not exists kind text not null default 'password';
