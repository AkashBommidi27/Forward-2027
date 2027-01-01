import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(resolve(root,path),'utf8');

test('browser cloud stays opt-in, never exposes server secrets',()=>{
 const frontend=read('cloud.js');const config=read('cloud-config.js');const html=read('index.html');
 assert.match(frontend,/supabaseUrl/);
 assert.match(frontend,/supabasePublishableKey/);
 assert.match(frontend,/forward2027-cloud-dirty/);
 assert.match(frontend,/forward_revision_conflict/);
 assert.match(frontend,/p_expected_revision/);
 assert.match(frontend,/user_snapshots/);
 assert.match(html,/cloud-status-global/);
 assert.ok(!config.includes('sk-'));
 assert.ok(!config.includes('service_role'));
});
test('database migration isolates accounts and prevents stale overwrites',()=>{
 const sql=read('supabase/migrations/20261221000100_forward_cloud.sql').toLowerCase();
 for(const phrase of ['enable row level security','user_id = (select auth.uid())','revoke all','security definer','p_expected_revision','forward_revision_conflict','grant execute','consume_forward_agent_quota','delete_forward_account_data']){
  assert.ok(sql.includes(phrase),phrase);
 }
});
test('cloud AI validates authentication, category consent and human approval',()=>{
 const edge=read('supabase/functions/forward-agent/index.ts');const app=read('companion.js');
 assert.match(edge,/auth\.getUser\(token\)/);
 assert.match(edge,/prefs\.allowAi/);
 for(const option of ['aiShareNotes','aiShareJournal','aiShareWellness','aiShareFinances']) assert.ok(edge.includes(option));
 assert.match(edge,/consume_forward_agent_quota/);
 assert.match(edge,/allowedOrigin/);
 assert.match(app,/Approve action/);
 assert.match(app,/decideAgentAction/);
 assert.match(app,/api\.transact\(action,payload\)/);
 assert.ok(!edge.includes('SUPABASE_SERVICE_ROLE_KEY'));
});
test('Vercel hosting, CI and PWA assets are configured',()=>{
 const app=JSON.parse(read('vercel.json'));
 assert.equal(app.outputDirectory,'dist');
 assert.equal(app.buildCommand,'npm run build');
 const workflow=read('.github/workflows/checks.yml');
 assert.match(workflow,/npm run check/);
 const sw=read('sw.js');
 assert.match(sw,/cloud\.js/);
 assert.match(sw,/cloud-config\.js/);
});

test('OpenRouter free model guard prevents accidental paid inference',()=>{
 const edge=read('supabase/functions/forward-agent/index.ts');
 assert.match(edge,/OPENROUTER_API_KEY/);
 assert.match(edge,/OPENROUTER_MODEL'\)\|\|'openrouter\/free'/);
 assert.match(edge,/models:\[model,'openrouter\/free'\]/);
 assert.match(edge,/openrouter\/free/);
 assert.match(edge,/Only OpenRouter free models are supported/);
 assert.doesNotMatch(edge,/api\.openai\.com/);
});


test('hosted AI system prompt closes before model fetch',()=>{
 const edge=read('supabase/functions/forward-agent/index.ts');
 const line=edge.split('\n').find(s=>s.includes('const instructions ='));
 assert.ok(line?.trimEnd().endsWith('`;' ),'system instructions template literal must be complete');
 assert.equal((edge.match(/const upstream=await fetch/g)||[]).length,1,'exactly one model fetch should exist');
});

test('account recovery supports reset email and verified-password update',()=>{
 const cloud=read('cloud.js');
 assert.match(cloud,/resetPasswordForEmail\(email,/);
 assert.match(cloud,/PASSWORD_RECOVERY/);
 assert.match(cloud,/forward-password-reset/);
 assert.match(cloud,/updateUser\(\{password:nextPassword\}\)/);
 assert.match(cloud,/nextPassword!==confirmPassword/);
});

test('Google OAuth sign-in uses the browser origin, not a hardcoded custom domain',()=>{
 const cloud=read('cloud.js');
 assert.match(cloud,/id="forward-google-signin"/);
 assert.match(cloud,/signInWithOAuth\(\{provider:'google'/);
 assert.match(cloud,/redirectTo:location\.origin\+location\.pathname/);
});

test('Google sign-in appears near the top of Settings',()=>{
 const cloud=read('cloud.js');
 assert.match(cloud,/id="forward-google-signin"/);
 assert.match(cloud,/firstGrid\.insertAdjacentHTML\('beforebegin',panel\(\)\)/);
 assert.match(cloud,/signInWithOAuth\(\{provider:'google'/);
});
test('PWA uses network-first resources to avoid permanently stale sign-in UI',()=>{
 const sw=read('sw.js');
 assert.match(sw,/forward-2027-v17/);
 assert.match(sw,/fetch\(request,\{cache:'no-cache'\}\)/);
 assert.match(sw,/fetch\(request,\{cache:'no-store'\}\)/);
 assert.match(sw,/caches\.match\(request\)/);
});

test('Google sign-in forces account chooser so an alternate Gmail can be selected',()=>{
 const cloud=read('cloud.js');
 assert.match(cloud,/signInWithOAuth\(\{provider:'google'/);
 assert.match(cloud,/queryParams:\{prompt:'select_account'\}/);
 assert.match(cloud,/redirectTo:location\.origin\+location\.pathname/);
});
