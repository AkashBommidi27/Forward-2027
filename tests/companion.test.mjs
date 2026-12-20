import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
function createHarness(){
 const entries={profile:{privacyMode:false},goals:[{id:'g1',title:'Practice speaking',target:12,current:2}],habits:[{id:'h1',title:'Read',days:[1,2,3]}],notes:[],tasks:[{id:'t1',title:'Write project notes',due:'2027-03-01',done:false}],journal:[],reminders:[],milestones:[],checkins:{},weeklyReviews:[],focusSessions:[],transactions:[]};
 const actions=[];
 const api={snapshot:()=>structuredClone(entries),today:()=> '2027-03-01',navigate:x=>actions.push(['navigate',x]),refresh:()=>{},transact:(action,data)=>{actions.push([action,data]);if(action==='note.create')entries.notes.push({id:'n1',...data});if(action==='task.create')entries.tasks.push({id:'t2',...data,done:false});if(action==='task.complete'){entries.tasks.find(t=>t.id===data.id).done=true;}if(action==='goal.increment')entries.goals[0].current++;return 'Saved.';}};
 const window={ForwardAPI:api,__FORWARD_TEST__:true};
 vm.runInNewContext(readFileSync(resolve(root,'companion.js'),'utf8'),{window,Date,console,structuredClone}, {filename:'companion.js'});
 return {api,entries,actions,execute:window.ForwardCompanion.execute,renderNotes:window.ForwardCompanion.renderNotes};
}
test('assistant summarizes real state without external provider',()=>{
 const {execute}=createHarness();const response=execute('today');assert.match(response,/1 open tasks/);assert.match(response,/Write project notes/);
});
test('assistant creates note with title and body using validated tool bridge',()=>{
 const {execute,actions}=createHarness();assert.equal(execute('add note Project idea: Local AI coach'),'Saved.');assert.equal(actions.at(-1)[0],'note.create');assert.equal(actions.at(-1)[1].title,'Project idea');assert.equal(actions.at(-1)[1].body,'Local AI coach');
});
test('assistant completes a uniquely matched task',()=>{
 const {execute,actions}=createHarness();assert.equal(execute('complete task project notes'),'Saved.');assert.equal(actions.at(-1)[0],'task.complete');assert.equal(actions.at(-1)[1].id,'t1');
});
test('assistant rejects ambiguous tasks instead of guessing',()=>{
 const {execute,entries,actions}=createHarness();entries.tasks.push({id:'t3',title:'Review project notes',done:false});assert.match(execute('complete task project notes'),/multiple matches/);assert.equal(actions.length,0);
});
test('notes render escapes user-provided HTML',()=>{
 const {entries,renderNotes}=createHarness();entries.notes.push({id:'n1',title:'<img src=x onerror=alert(1)>',body:'<script>attack</script>',tags:'web, security',createdAt:'2027-01-01',updatedAt:'2027-01-01'});const html=renderNotes();assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img src=x'));
});
test('reminders, finances and wellness require supported structured commands',()=>{
 const {execute,actions}=createHarness();execute('remind me at 14:00 to hydrate');assert.equal(actions.at(-1)[0],'reminder.create');execute('log expense ₹250 for Groceries');assert.equal(actions.at(-1)[0],'transaction.create');execute('log sleep 8 hours');assert.equal(actions.at(-1)[0],'wellness.sleep');
});
