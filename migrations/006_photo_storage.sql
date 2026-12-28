alter table exam_photos alter column image_anon drop not null;
alter table exam_photos add column if not exists storage_path text;
alter table exam_photos add column if not exists image_bytes integer not null default 0;
update exam_photos
   set image_bytes = octet_length(image_anon)
 where image_bytes = 0
   and image_anon is not null;
