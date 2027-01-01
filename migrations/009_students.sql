alter table accounts add column if not exists account_kind text not null default 'familia';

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

create index if not exists students_account_idx on students (account_id);

alter table entitlements add column if not exists student_id text;
alter table orders add column if not exists student_id text;
alter table link_codes add column if not exists student_id text;
alter table devices add column if not exists student_id text;

insert into students (id, account_id, name, jurisdiction, canonical_year, orientation, school)
select 'stu_' || a.id, a.id, a.display_name, 'LPA', 7, 'comun', ''
  from accounts a
 where a.is_owner = false
   and not exists (select 1 from students s where s.account_id = a.id);

update entitlements e
   set student_id = s.id
  from students s
 where e.student_id is null
   and s.account_id = e.account_id
   and s.id = 'stu_' || e.account_id;

update orders o
   set student_id = s.id
  from students s
 where o.student_id is null
   and s.account_id = o.account_id
   and s.id = 'stu_' || o.account_id;

alter table entitlements drop constraint if exists entitlements_account_id_topic_id_key;
create unique index if not exists entitlements_student_topic_idx on entitlements (student_id, topic_id);
