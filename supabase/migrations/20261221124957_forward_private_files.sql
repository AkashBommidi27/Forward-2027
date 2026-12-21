insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('forward-files','forward-files',false,6291456,ARRAY[
'application/pdf','image/png','image/jpeg','image/webp','image/gif','text/plain','text/csv',
'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
'application/vnd.openxmlformats-officedocument.presentationml.presentation',
'audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/wav','audio/aac','audio/flac'
]);
create policy "Forward files read own" on storage.objects for select to authenticated
using (bucket_id = 'forward-files' and (storage.foldername(name))[1] = (select auth.uid()::text) and cardinality(storage.foldername(name)) = 1);
create policy "Forward files upload own" on storage.objects for insert to authenticated
with check (bucket_id = 'forward-files' and (storage.foldername(name))[1] = (select auth.uid()::text) and cardinality(storage.foldername(name)) = 1);
create policy "Forward files delete own" on storage.objects for delete to authenticated
using (bucket_id = 'forward-files' and (storage.foldername(name))[1] = (select auth.uid()::text) and cardinality(storage.foldername(name)) = 1);
