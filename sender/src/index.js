/* Bryce Notifier: sends pushes to the Notifications tester in Bryce App, now or later.
   GET /key    the public key a phone subscribes with
   POST /send  {sub,messages:[{title,body,app,after}]}, after is in seconds
   POST /clear {endpoint}, forgets what is still waiting for that phone
   It makes its own keys on first use. A phone's address is kept only while a message is waiting for it. */
import{makeKeys,push,unb64}from'./push.js';
const HOSTS=/(^|\.)push\.apple\.com$|^fcm\.googleapis\.com$|(^|\.)push\.services\.mozilla\.com$|(^|\.)notify\.windows\.com$/;
const DAY=86400,ROOM=100;
class Bad extends Error{}

export default{async fetch(req,env){
  const origin=req.headers.get('origin'),ok=origin===env.APP_ORIGIN;
  const cors={'access-control-allow-origin':env.APP_ORIGIN,'access-control-allow-headers':'content-type','access-control-allow-methods':'GET,POST','access-control-max-age':'86400',vary:'origin','cache-control':'no-store'};
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  const path=new URL(req.url).pathname;
  if(path==='/')return new Response('Bryce Notifier is running. Paste this address into Bryce App, under Utilities, Notifications.');
  if(origin&&!ok||req.method==='POST'&&!ok)return Response.json({error:'Only Bryce App can use this sender.'},{status:403,headers:cors});
  const r=await env.OUTBOX.get(env.OUTBOX.idFromName('main')).fetch(req);
  return new Response(r.body,{status:r.status,headers:{...cors,'content-type':'application/json'}});
}};

const text=(v,n)=>String(v??'').slice(0,n);
function checkSub(s){
  try{const u=new URL(s.endpoint);if(u.protocol==='https:'&&!u.port&&HOSTS.test(u.hostname)&&s.endpoint.length<2000&&unb64(s.keys.p256dh).length===65&&unb64(s.keys.auth).length===16)return{endpoint:s.endpoint,keys:{p256dh:s.keys.p256dh,auth:s.keys.auth}}}catch(e){}
  throw new Bad('This phone’s push address wasn’t accepted.');
}

export class Outbox{
  constructor(state,env){this.store=state.storage;this.env=env;state.blockConcurrencyWhile(async()=>{this.keys=await this.store.get('keys');if(!this.keys)await this.store.put('keys',this.keys=await makeKeys())})}
  deliver(sub,m){return push(sub,m,this.keys,this.env.APP_ORIGIN)}
  async fetch(req){
    try{
      const path=new URL(req.url).pathname;
      if(path==='/key'&&req.method==='GET')return Response.json({key:this.keys.pub});
      if(req.method!=='POST')throw new Bad('Nothing here.');
      const raw=await req.text();if(raw.length>20000)throw new Bad('That’s too long.');
      let b;try{b=JSON.parse(raw)}catch(e){}if(!b)throw new Bad('That request wasn’t readable.');
      if(path==='/send')return Response.json(await this.send(b));
      if(path==='/clear')return Response.json(await this.clear(b));
      throw new Bad('Nothing here.');
    }catch(e){if(!(e instanceof Bad))console.error(e);return Response.json({error:e instanceof Bad?e.message:'The sender had a problem.'},{status:e instanceof Bad?400:500})}
  }
  async send({sub,messages}){
    const to=checkSub(sub);if(!Array.isArray(messages)||!messages.length||messages.length>10)throw new Bad('Send between 1 and 10 messages.');
    const now=Date.now(),all=messages.map(m=>({after:Math.min(DAY,Math.max(0,Number(m?.after)||0)),m:{title:text(m?.title,80),body:text(m?.body,300),app:text(m?.app,40)}}));
    const later=all.filter(x=>x.after);
    if(later.length){const q=await this.store.get('queue')||[];if(q.length+later.length>ROOM)throw new Bad('Too many messages are already waiting.');await this.set([...q,...later.map(x=>({at:now+x.after*1000,to,m:x.m}))])}
    for(const x of all.filter(x=>!x.after)){const r=await this.deliver(to,x.m);if(!r.ok){console.error('push',r.status,await r.text());throw new Bad(`The push service said no (${r.status}).`)}}
    return{waiting:later.length};
  }
  async clear({endpoint}){const q=await this.store.get('queue')||[],left=q.filter(x=>x.to.endpoint!==endpoint);await this.set(left);return{cleared:q.length-left.length}}
  async set(q){q.sort((a,b)=>a.at-b.at);await this.store.put('queue',q);if(q.length)await this.store.setAlarm(q[0].at);else await this.store.deleteAlarm()}
  /* Taken off the list before sending, so a hiccup can never repeat a message. */
  async alarm(){
    const q=await this.store.get('queue')||[],now=Date.now(),due=q.filter(x=>x.at<=now);await this.set(q.filter(x=>x.at>now));
    for(const x of due)try{const r=await this.deliver(x.to,x.m);if(!r.ok)console.error('push',r.status,await r.text())}catch(e){console.error(e)}
  }
}
