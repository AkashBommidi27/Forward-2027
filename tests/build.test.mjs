import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const exec=(env={})=>spawnSync(process.execPath,['scripts/build.mjs'],{cwd:root,env:{...process.env,SUPABASE_URL:'',SUPABASE_PUBLISHABLE_KEY:'',...env},encoding:'utf8'});
test('build makes explicit local-only config without cloud variables',()=>{
 const r=exec();assert.equal(r.status,0,r.stderr);
 const config=readFileSync(resolve(root,'dist/cloud-config.js'),'utf8');
 assert.match(config,/"supabaseUrl":""/);
 assert.ok(existsSync(resolve(root,'dist/cloud.js')));
});
test('build embeds only public credentials when provided',()=>{
 const r=exec({SUPABASE_URL:'https://demo-project.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_demo12345'});
 assert.equal(r.status,0,r.stderr);
 const config=readFileSync(resolve(root,'dist/cloud-config.js'),'utf8');
 assert.ok(config.includes('demo-project.supabase.co'));
 assert.ok(!config.includes('OPENAI_API_KEY'));
});
test('build rejects incomplete or non-Supabase cloud config',()=>{
 assert.notEqual(exec({SUPABASE_URL:'https://demo-project.supabase.co'}).status,0);
 assert.notEqual(exec({SUPABASE_URL:'https://attacker.example.com',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_demo12345'}).status,0);
});
