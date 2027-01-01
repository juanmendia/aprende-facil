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

update students s
   set canonical_year = picked.canonical_year
  from (
    select account_id, canonical_year
      from (
        select account_id, canonical_year,
               row_number() over (partition by account_id order by count(*) desc, canonical_year) as rn
          from (
            select account_id, canonical_year from entitlements
            union all
            select o.account_id, (o.quote_json::json ->> 'canonicalYear')::integer
              from orders o
             where o.quote_json like '%"canonicalYear"%'
          ) src
         where canonical_year is not null
         group by account_id, canonical_year
      ) ranked
     where rn = 1
  ) picked
 where s.account_id = picked.account_id
   and s.id = 'stu_' || s.account_id
   and s.canonical_year = 7
   and picked.canonical_year <> 7;

update students s
   set jurisdiction = picked.jurisdiction
  from (
    select account_id, jurisdiction
      from (
        select o.account_id, o.quote_json::json ->> 'jurisdiction' as jurisdiction,
               row_number() over (partition by o.account_id order by count(*) desc, o.quote_json::json ->> 'jurisdiction') as rn
          from orders o
         where o.quote_json like '%"jurisdiction"%'
         group by o.account_id, o.quote_json::json ->> 'jurisdiction'
      ) ranked
     where rn = 1 and jurisdiction is not null and jurisdiction <> ''
  ) picked
 where s.account_id = picked.account_id
   and s.id = 'stu_' || s.account_id
   and s.jurisdiction = 'LPA'
   and picked.jurisdiction <> 'LPA';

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
