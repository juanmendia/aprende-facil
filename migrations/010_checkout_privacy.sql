alter table accounts add column if not exists access_code_mailed_at timestamptz;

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

update accounts
   set access_code_plain = null
 where access_code_plain is not null
   and (
     access_code_until is null
     or access_code_until <= now()
     or (
       access_mail_status = 'sent'
       and access_code_mailed_at is not null
       and access_code_mailed_at <= now() - interval '7 days'
     )
   );
