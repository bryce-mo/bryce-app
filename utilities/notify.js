/* Notifications tester, VERSION='1.0.7'
   Shows a notification from the phone itself, then real pushes from the small sender in /sender. */
App.add({id:'notify',name:'Notifications',folder:'utilities',order:1,
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#ecd9b4"/><path d="M50 20c-14 0-22 10-22 24 0 16-7 20-7 26h58c0-6-7-10-7-26 0-14-8-24-22-24z" fill="#2d6c37"/><path d="M41 75a9 9 0 0 0 18 0z" fill="#12331c"/><circle cx="72" cy="28" r="13" fill="#c2185b"/></svg>`,
note:s=>s?.url?'Sender connected':'Tap to try',
css:`.ntf{height:100%;overflow:hidden auto;touch-action:pan-y;padding:18px 18px 30px}
.ntf>div{max-width:520px;margin:auto}
.ntf section{padding:0 0 26px}.ntf section+section{border-top:2px solid var(--line);padding-top:22px}
.ntf h2{font-size:24px;font-weight:800;line-height:1.15;letter-spacing:-.02em}
.ntf p{margin:6px 0 14px;color:var(--soft)}
.ntf button,.ntf a.go{display:grid;place-items:center;width:100%;min-height:54px;border-radius:27px}
.ntf .main,.ntf a.go{background:var(--forest);border:0;color:#fff;font-weight:700;text-decoration:none}
.ntf button:disabled{opacity:.45}
.ntf .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ntf .wide{grid-column:1/-1}
.ntf label{display:block;font-weight:700;margin-bottom:12px}
.ntf input{display:block;width:100%;margin-top:4px;padding:8px 14px;font-weight:500}
.ntf a.go{margin-bottom:18px}
.ntf .say{min-height:24px;margin:14px 0 0;color:var(--ink);font-weight:700}`,
open(kit){
  const DEPLOY='https://deploy.workers.cloudflare.com/?url=https://github.com/bryce-mo/bryce-app/tree/main/sender';
  const s={url:'',key:'',title:'Bryce App',body:'Hello from the internet',...kit.load({})},keep=()=>kit.save(s);
  const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  const home=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
  const able='Notification'in window&&'serviceWorker'in navigator&&'PushManager'in window;
  let busy=false,typed='',said='',gone=false;
  const box=document.createElement('div');box.className='ntf';kit.stage.append(box);

  const worker=async()=>{const r=await navigator.serviceWorker.getRegistration();if(!r?.active)throw Error('Still getting ready. Try again in a moment.');return r};
  const say=t=>{said=t;const e=box.querySelector('.say');if(e)e.textContent=t};
  async function run(fn){if(busy)return;busy=true;say('One moment…');box.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{said=await fn()||''}catch(e){said=e.message||'That didn’t work.'}busy=false;if(!gone)draw()}
  async function ask(path,body,url=s.url){
    let r;try{r=await fetch(url+path,{...body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{},signal:AbortSignal.timeout(15000)})}
    catch(e){throw Error(navigator.onLine===false?'No connection.':'Couldn’t reach the sender. Check its address.')}
    const j=await r.json().catch(()=>null);if(!r.ok||!j)throw Error(j?.error||'The sender gave an answer this app didn’t understand.');return j;
  }
  /* The phone’s push address belongs to one sender key, so a different sender needs a new one. */
  async function address(){
    const r=await worker(),old=await r.pushManager.getSubscription(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(old){if(old.options.applicationServerKey&&b64(old.options.applicationServerKey)===s.key)return old.toJSON();await old.unsubscribe()}
    return(await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:s.key})).toJSON();
  }
  const send=(messages,done)=>run(async()=>{const r=await ask('/send',{sub:await address(),messages});return r.waiting?done:'Sent.'});
  const mine=(after,done)=>{s.title=box.querySelector('#nt').value.trim()||'Bryce App';s.body=box.querySelector('#nb').value.trim();keep();send([{title:s.title,body:s.body,after,app:'notify'}],done)};
  const chat=()=>send([['Priya','Nobody tell Mum.'],['Tom','How tall was it?'],['Priya','Four tiers. Now three.'],['Tom','Can we turn it so the good side faces the guests?']].map(([title,body],i)=>({title,body,after:10+i*15,app:'notify'})),'Lock your phone. Four messages, 15 seconds apart.');
  const connect=()=>{
    const t=box.querySelector('#nu').value.trim();let u;
    try{u=new URL(/^https?:\/\//i.test(t)?t:'https://'+t);if(!t||/\s/.test(t)||!u.hostname.includes('.')&&u.hostname!=='localhost'||u.protocol!=='https:'&&u.hostname!=='localhost')throw 0}catch(e){return say('That doesn’t look like a web address.')}
    run(async()=>{const{key}=await ask('/key',null,u.origin);if(!key)throw Error('That address isn’t the sender.');s.url=u.origin;s.key=key;keep();return'Connected.'});
  };

  function draw(){
    const p='Notification'in window?Notification.permission:'default',on=able&&p==='granted';
    const start=!able?[iphone&&!home?'Open it from your Home Screen':'Not available here',iphone&&!home?'iPhones only allow notifications in the Home Screen version. In Safari, tap Share, then Add to Home Screen, and open Bryce App from its icon.':'This browser can’t show web notifications.','']
      :p==='denied'?['Notifications are blocked','Turn them on for Bryce App in your phone’s notification settings, then come back.','']
      :on?['Notifications are on','This one comes from the phone itself, so it works offline.','<button class="main" data-do="local">Show one now</button>']
      :['Turn on notifications','Your phone will ask for permission.','<button class="main" data-do="allow">Turn on</button>'];
    box.innerHTML=`<div><section><h2>${start[0]}</h2><p>${start[1]}</p>${start[2]}${!on?'<p class="say" role="status"></p>':''}</section>${!on?'':s.url?`
    <section><h2>Send a real push</h2><p>It comes over the internet, so you can lock your phone or close the app.</p>
      <label>Title<input id="nt" maxlength="80" autocomplete="off"></label><label>Message<input id="nb" maxlength="300" autocomplete="off"></label>
      <div class="two"><button data-do="s0">Now</button><button data-do="s10">In 10 seconds</button><button data-do="s60">In 1 minute</button><button data-do="s600">In 10 minutes</button><button class="main wide" data-do="chat">Play the group chat</button></div>
      <p class="say" role="status"></p></section>
    <section><h2>Sender</h2><p>${s.url.replace(/^https?:\/\//,'')}</p><div class="two"><button data-do="clear">Cancel waiting</button><button data-do="forget">Disconnect</button></div></section>`:`
    <section><h2>Connect a sender</h2><p>Real pushes need something online to send them. This sets up a free one in your own Cloudflare account. Copy the workers.dev address it gives you.</p>
      <a class="go" href="${DEPLOY}" target="_blank" rel="noopener">Set up the sender</a>
      <label>Sender address<input id="nu" type="url" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="bryce-notifier.name.workers.dev"></label>
      <button data-do="connect">Connect</button><p class="say" role="status"></p></section>`}</div>`;
    if(on&&s.url){box.querySelector('#nt').value=s.title;box.querySelector('#nb').value=s.body}
    else if(on)box.querySelector('#nu').value=typed;
    box.querySelector('.say').textContent=said;
  }
  const DO={
    allow:()=>{const p=Notification.requestPermission();run(async()=>{await p;return''})},
    local:()=>run(async()=>{await(await worker()).showNotification('Bryce App',{body:'This one came from your phone.',data:{app:'notify'}});return'Shown. Check the top of your screen.'}),
    connect,chat,s0:()=>mine(0),s10:()=>mine(10,'Coming in 10 seconds. Lock your phone.'),s60:()=>mine(60,'Coming in 1 minute.'),s600:()=>mine(600,'Coming in 10 minutes.'),
    clear:()=>run(async()=>{const o=await(await worker()).pushManager.getSubscription(),n=o?(await ask('/clear',{endpoint:o.endpoint})).cleared:0;return n?`Cancelled ${n}.`:'Nothing was waiting.'}),
    forget:()=>{s.url=s.key='';keep();said='';draw()}};
  kit.on(box,'click',e=>{const b=e.target.closest('[data-do]');if(b&&!busy)DO[b.dataset.do]()});
  kit.on(box,'input',e=>{const{id,value}=e.target;if(id==='nu')typed=value;else{s[id==='nt'?'title':'body']=value;keep()}});
  kit.on(document,'visibilitychange',()=>{if(!document.hidden&&!busy&&!box.contains(document.activeElement))draw()});
  draw();
  return{close:()=>gone=true};
}});
