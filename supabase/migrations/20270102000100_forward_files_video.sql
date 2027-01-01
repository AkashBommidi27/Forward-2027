-- Extend private forward-files bucket to support rare short video attachments on journal entries.
-- Keeps bucket private (public = false) and leaves all RLS account-folder policies unchanged.
update storage.buckets
set
  file_size_limit = 26214400,
  allowed_mime_types = ARRAY[
    'application/pdf','image/png','image/jpeg','image/webp','image/gif','text/plain','text/csv',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/wav','audio/aac','audio/flac',
    'video/mp4','video/webm','video/quicktime'
  ]
where id = 'forward-files';
