import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('private file migration has no public or update grants and scopes all policies to account folder',()=>{
 const sql=read('supabase/migrations/20261221124957_forward_private_files.sql');
 assert.match(sql,/'forward-files','forward-files',false,6291456/);
 assert.equal((sql.match(/to authenticated/g)||[]).length,3);
 assert.equal((sql.match(/\(select auth.uid\(\)::text\)/g)||[]).length,3);
 assert.equal((sql.match(/cardinality\(storage.foldername\(name\)\) = 1/g)||[]).length,3);
 assert.doesNotMatch(sql,/for update|to anon|image\/svg/i);
});
test('file client requires authentication, refuses overwrite and uses account-scoped paths',()=>{
 const cloud=read('cloud.js');
 assert.match(cloud,/if\(!client\|\|!user\)throw Error\('Sign in to access private files/);
 assert.match(cloud,/epoch!==currentAccountEpoch\|\|id!==user\?\.id/);
 assert.match(cloud,/bucket.upload\(id\+'\/'\+key,file,\{contentType:mime,cacheControl:'0',upsert:false\}/);
 assert.match(cloud,/bucket.download\(id\+'\/'\+name\)/);
 assert.doesNotMatch(cloud,/getPublicUrl|createSignedUrl/);
});
test('voice is explicitly started, staged, and stops on account changes or page exit',()=>{
 const media=read('media.js'),policy=read('vercel.json'),html=read('index.html');
 assert.match(media,/getUserMedia\(\{audio:true\}\)/);
 assert.match(media,/Dictation unavailable/);
 assert.match(media,/field.value=\(previous/);
 assert.match(media,/setTimeout\(\(\)=>stopRecording\(\),300000\)/);
 assert.match(media,/forward:account-changed/);
 assert.match(media,/pagehide/);
 assert.match(policy,/microphone=\(self\)/);
 assert.match(html,/media-src 'self' blob:/);
});
