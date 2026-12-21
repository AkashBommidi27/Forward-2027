import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import webpush from 'npm:web-push@3.6.7';
import './daily-questions.js';
const questions=(globalThis as any).ForwardQuestions;
const publicKey='BBahw6s9OfaJ_42wFDeVC63cG68LVHY5mN7HAEZhGX7-n8FM-pthN0iDiX3YhQdxi8YAY2up23lSPnJHXLns3gg';
const validEndpoint=/^https:\/\/fcm\.googleapis\.com\/fcm\/send\/[A-Za-z0-9_:%.-]+$/;
const reply=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
Deno.serve(async req=>{
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const ts=req.headers.get('x-forward-timestamp')||'',sig=req.headers.get('x-forward-signature')||'';
 if(!/^\d{10}$/.test(ts)||!/^[a-fA-F0-9]{64}$/u.test(sig)||Math.abs(Date.now()/1000-Number(ts))>300)return reply({error:'Unauthorized'},401);
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:secret,error:secretError}=await db.rpc('forward_daily_push_secrets');
 if(secretError||!secret?.cron||!secret?.vapid_private)return reply({error:'Scheduler not provisioned'},503);
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret.cron),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const signature=Uint8Array.from(sig.match(/../g)!,x=>parseInt(x,16));
 if(!await crypto.subtle.verify('HMAC',key,signature,new TextEncoder().encode(ts)))return reply({error:'Unauthorized'},401);
 const {data:rows,error}=await db.rpc('claim_forward_daily_push');
 if(error)return reply({error:'Unable to claim deliveries'},500);
 let sent=0,failed=0;
 const list=rows||[];
 for(let i=0;i<list.length;i+=8)await Promise.all(list.slice(i,i+8).map(async(row:any)=>{
  if(!validEndpoint.test(row.endpoint)){failed++;return}
  try{
   const q=questions.question(row.day,questions.normalizeTopic(row.topic));
   await webpush.sendNotification({endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth}},JSON.stringify({kind:'daily-challenge',date:row.day,body:q.prompt}),{vapidDetails:{subject:'https://forward-2027.vercel.app',publicKey,privateKey:secret.vapid_private},TTL:3600,urgency:'normal',timeout:7000});
   sent++;await db.from('forward_daily_push').update({last_sent_date:row.day}).eq('endpoint',row.endpoint);
  }catch(e:any){failed++;if([404,410].includes(e?.statusCode))await db.from('forward_daily_push').delete().eq('endpoint',row.endpoint)}
 }));
 return reply({claimed:list.length,sent,failed});
});
