import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
const source=stripTypeScriptTypes(readFileSync(new URL('../supabase/functions/forward-agent/index.ts',import.meta.url),'utf8').replace(/^import .*;$/m,''));
function harness({allowAi=true,model,valid=true,providerStatus=200,answer='{"answer":"Hello","proposal":null}',sequence}={}){
 let handler,body,requests=0,quota=0;const bodies=[];
 const snapshot={profile:{allowAi},notes:[{title:'Private note'}],workspaceItems:[{title:'Private project'}],tasks:[]};
 const env={SUPABASE_URL:'https://test.example',SUPABASE_ANON_KEY:'synthetic',OPENROUTER_API_KEY:'synthetic',OPENROUTER_MODEL:model};
 const client={auth:{getUser:async()=>({data:{user:valid?{id:'synthetic'}:null}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{data:snapshot}})})})}),rpc:async()=>{quota++;return {}}};
 vm.runInNewContext(source,{Deno:{env:{get:k=>env[k]},serve:h=>handler=h},createClient:()=>client,Request,Response,AbortSignal,console:{warn(){},error(){}},fetch:async(_,opts)=>{requests++;body=JSON.parse(opts.body);bodies.push(body);const next=sequence?.[requests-1]||{status:providerStatus,content:answer};return new Response(JSON.stringify({choices:[{finish_reason:next.finish,message:{content:next.content}}]}),{status:next.status||200})}});
 return {call:async()=>{const r=await handler(new Request('https://test.example',{method:'POST',headers:{authorization:'Bearer synthetic','content-type':'application/json'},body:JSON.stringify({prompt:'Hello'})}));return {status:r.status,data:await r.json()}},body:()=>body,requests:()=>requests,bodies:()=>bodies,quota:()=>quota};
}
test('free router preserves consent, authentication and private optional context',async()=>{
 for(const options of [{allowAi:false},{valid:false},{model:'provider/paid'}]){
  const h=harness(options);assert.notEqual((await h.call()).status,200);assert.equal(h.requests(),0);
 }
 const h=harness();assert.equal((await h.call()).status,200);assert.equal(h.body().model,'openrouter/free');assert.doesNotMatch(h.body().messages[1].content,/Private note|Private project/);
 const explicit=harness({model:'synthetic/model:free'});assert.equal((await explicit.call()).status,200);assert.deepEqual(explicit.body().models,['synthetic/model:free','openrouter/free']);
});
test('fenced JSON validates a single proposal, plain text stays read-only',async()=>{
 const h=harness({answer:'```json\n{"answer":"Add one","proposal":{"action":"task.create","payload":{"title":"Test"}}}\n```'});
 assert.equal((await h.call()).data.proposal.payload.title,'Test');
 const invalid=harness({answer:'{"answer":"No","proposal":{"action":"task.delete","payload":{"id":"x"}}}'});
 assert.equal((await invalid.call()).data.proposal,null);
 const plain=harness({answer:'Here is an answer.'});assert.deepEqual((await plain.call()).data,{answer:'Here is an answer.',proposal:null});
});
test('provider failure returns a diagnostic and no proposal',async()=>{
 for(const [providerStatus,code] of [[429,'provider_rate_limit'],[401,'provider_access'],[502,'provider_unavailable']]){
  const h=harness({providerStatus});assert.equal((await h.call()).data.code,code);assert.equal(h.requests(),1);
 }
 const malformed=harness({answer:'{bad JSON'});assert.equal((await malformed.call()).data.code,'invalid_answer');
});


test('empty response recovers once, still free-only and read-only, with one app quota check',async()=>{
 const h=harness({sequence:[{content:null,finish:'length'},{content:'{"answer":"Recovered","proposal":{"action":"task.create","payload":{"title":"Ignore"}}}'}]});
 const r=await h.call();assert.deepEqual(r.data,{answer:'Recovered',proposal:null});assert.equal(h.requests(),2);assert.equal(h.quota(),1);
 assert.equal(h.bodies()[1].model,'openrouter/free');assert.equal(h.bodies()[1].response_format,undefined);assert.equal(h.bodies()[1].reasoning.effort,'low');
 assert.equal(h.bodies()[0].messages[1].content,h.bodies()[1].messages[1].content);
});
test('two empty responses produce a clear diagnostic; refusals and rate limits do not retry',async()=>{
 const empty=harness({answer:''});const e=await empty.call();assert.equal(e.status,502);assert.match(e.data.error,/automatic retry/);assert.equal(empty.requests(),2);
 const refusal=harness({sequence:[{content:null,finish:'content_filter'}]});assert.equal((await refusal.call()).data.code,'provider_refusal');assert.equal(refusal.requests(),1);
 const limited=harness({sequence:[{content:null},{status:429,content:null}]});assert.equal((await limited.call()).data.code,'provider_rate_limit');assert.equal(limited.requests(),2);
});
