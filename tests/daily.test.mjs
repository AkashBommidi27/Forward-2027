import test from 'node:test';
import assert from 'node:assert/strict';
import '../daily-questions.js';
const q=globalThis.ForwardQuestions;
test('365 calendar days produce one deterministic valid question per topic',()=>{
 for(let i=0;i<365;i++){
  const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
  for(const topic of Object.keys(q.topics)){
   const item=q.question(day,topic);
   assert.ok(item.prompt&&item.explanation);
   assert.equal(item.options.length,4);
   assert.equal(item.options.filter(o=>o.correct).length,1);
   assert.equal(new Set(item.options.map(o=>o.text)).size,4,day+' '+topic);
   assert.deepEqual(q.questionForRecord(day,{id:item.id}),item);
  }
 }
});
test('daily challenge uses IST boundary and persists topic-specific ID',()=>{
 assert.equal(q.dayNow(Date.parse('2026-12-31T18:29:59Z')),'2026-12-31');
 assert.equal(q.dayNow(Date.parse('2026-12-31T18:30:00Z')),'2027-01-01');
 const day=q.START,a=q.question(day,'ai');assert.deepEqual(q.questionForRecord(day,{id:a.id}),a);
 const records={'2027-01-01':{correct:true},'2027-01-02':{correct:false},'2027-01-03':{correct:true}};
 assert.deepEqual(q.stats(records,'2027-01-04'),{answered:3,correct:2,streak:3,accuracy:67});
 assert.equal(q.stats(records,'2027-01-05').streak,0);
});
import {readFileSync} from 'node:fs';
test('server and offline bank remain byte-identical; service worker handles challenge push',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.equal(read('daily-questions.js'),read('supabase/functions/forward-daily-push/daily-questions.js'));
 assert.match(read('sw.js'),/addEventListener\('push'/);
 const db=read('supabase/migrations/20261221155930_forward_daily_challenge_push.sql');
 assert.match(db,/enable row level security/);
 assert.match(db,/revoke all on function public\.claim_forward_daily_push\(\) from public,anon,authenticated/);
 assert.match(db,/skip locked/);
 assert.match(db,/2027-01-01/);
 assert.match(read('learning.js'),/Notification\.requestPermission\(\)/);
});
