/* Bryce App shell, VERSION='1.0.4'
   Home page, folders, saving, updates. Knows nothing about any particular sub app.

   App.folder({id,name,order,colour})
   App.add({id,name,folder,order,colour,icon,theme,css,note,open})
     folder  leave out to sit directly on the home page
     order   lower numbers come first
     icon    an <svg viewBox="0 0 100 100"> string that fills its square
     theme   optional {bg,ink,soft,line,card} colours while it is open
     note    optional saved=>'Level 4', shown under the name
     open    kit=>({close,hide}), draws into kit.stage; both returned functions are optional
   The kit is described at makeKit below. */
const App=(()=>{
const VERSION='1.0.4',KEY='bryce-app:',RETURN=30*60e3;
const $=id=>document.getElementById(id),main=$('main'),root=document.documentElement;
const apps=[],folders=[];
let at={view:'home'},live=null,liveId='';

/* saving: one entry per sub app, on this phone only */
const load=(id,or=null)=>{try{return JSON.parse(localStorage.getItem(KEY+id))??or}catch(e){return or}};
const save=(id,v)=>{try{localStorage.setItem(KEY+id,JSON.stringify(v))}catch(e){}};
const by=(a,b)=>(a.order??50)-(b.order??50);
const inside=f=>apps.filter(a=>a.folder===f).sort(by);
const note=a=>{try{return a.note?.(load(a.id))||''}catch(e){return''}};
const ICON={back:'M15 5l-7 7 7 7',undo:'M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3',again:'M20 11a8 8 0 1 0-2.300 6M20 4.500V11h-6.500',hint:'M9 18h6M10 21h4M8.500 15A6.500 6.500 0 1 1 15.500 15v0h-7z',plus:'M12 5v14M5 12h14',next:'M5 5l8 7-8 7zM18 5v14'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
let toastT=0;const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,2200)};

/* ---------- pages ---------- */
function paint(theme){
  for(const k of['bg','ink','soft','line','card'])theme?.[k]?root.style.setProperty('--'+k,theme[k]):root.style.removeProperty('--'+k);
  $('tc').content=getComputedStyle(document.body).backgroundColor;
}
function shut(){if(!live)return;const l=live;live=null;liveId='';try{l.close?.()}catch(e){}l.stop()}
function go(to){
  shut();at=to;save('_at',{...at,t:Date.now()});$('toast').hidden=true;
  if(at.view==='app'){const a=apps.find(a=>a.id===at.id);if(a)return openApp(a);at={view:'home'}}
  if(at.view==='folder'){const f=folders.find(f=>f.id===at.id);if(f)return folderPage(f);at={view:'home'}}
  homePage();
}
function homePage(){
  paint();
  const items=[...folders.filter(f=>inside(f.id).length),...apps.filter(a=>!folders.some(f=>f.id===a.folder))].sort(by);
  main.innerHTML=`<div class="in"><div class="top"><h1>Bryce App</h1>${syncBtn()}</div>${items.map(i=>{
    if(i.open)return `<button class="solo" data-app="${i.id}" style="--c:${i.colour||'var(--forest)'}"><i class="tile">${i.icon}</i><span>${i.name}${note(i)?`<small>${note(i)}</small>`:''}</span></button>`;
    const l=inside(i.id);
    return `<button class="fold" data-folder="${i.id}" style="--c:${i.colour||'var(--forest)'}"><span>${i.name} <small>${l.length}</small></span><div aria-hidden="true">${l.slice(0,6).map(a=>`<i class="tile">${a.icon}</i>`).join('')}</div></button>`}).join('')}</div>`;
  main.scrollTop=0;
}
function folderPage(f){
  paint();
  main.innerHTML=`<div class="in"><div class="head"><button class="round" data-home aria-label="Back to home">${ic('back')}</button><h1>${f.name}</h1></div><div class="picks">${inside(f.id).map(a=>`<button class="pick" data-app="${a.id}"><i class="tile" aria-hidden="true">${a.icon}</i>${a.name}<small>${note(a)||'Not played yet'}</small></button>`).join('')}</div></div>`;
  main.scrollTop=0;
}
function openApp(a){
  paint(a.theme);
  main.innerHTML=`<style>${a.css||''}</style><div class="app"><div class="bar"><button class="round" data-up aria-label="Back">${ic('back')}</button><h1>${a.name}</h1><div class="stats"></div></div><div class="stage"></div><div class="tools"></div></div>`;
  main.scrollTop=0;const kit=makeKit(a),stop=kit._stop;
  live={stop};liveId=a.id;
  try{live={...a.open(kit),stop}}catch(e){console.error(e);main.querySelector('.stage').innerHTML='<p class="oops">This one couldn’t open. Go back and check for an update.</p>'}
}

/* ---------- what a sub app gets to work with ----------
   stage            the element to draw in
   load(or)/save(v) its own saved data
   stats([[label,value],…])         numbers in the top bar
   tools([[label,icon,fn,off],…])   buttons along the bottom
   card(title,text,[[label,fn],…])  message over the stage, card() removes it
   canvas(draw)     full-size sharp canvas. draw(g,w,h,dt,ms) runs when needed; return true to keep animating.
                    gives back {el,kick,at(event)}
   on(el,type,fn)   listener that is removed when the sub app closes
   later(fn,ms)     timer that is cancelled when the sub app closes
   rng(seed)        repeatable random numbers
   theme({bg,ink,…}) change some of its colours while open */
function makeKit(a){
  const q=s=>main.querySelector(s),stage=q('.stage'),undo=[];let shown='';
  const kit={stage,toast,
    load:or=>load(a.id,or),save:v=>save(a.id,v),
    stats:l=>{const h=l.map(([k,v])=>`<span><small>${k}</small><b>${typeof v==='number'?v.toLocaleString('en-NZ'):v}</b></span>`).join('');if(h!==shown)q('.stats').innerHTML=shown=h},
    tools:l=>{const t=q('.tools');t.innerHTML='';for(const[n,i,fn,off]of l){const b=document.createElement('button');b.innerHTML=ic(i)+n;if(off)b.setAttribute('aria-disabled','true');b.onclick=()=>{if(!off)fn()};t.append(b)}},
    card:(title,text,btns=[])=>{stage.querySelector('.over')?.remove();if(!title)return;$('toast').hidden=true;const d=document.createElement('div');d.className='over';d.setAttribute('role','status');d.innerHTML=`<h2>${title}</h2>${text?`<p>${text}</p>`:''}<div></div>`;for(const[n,fn]of btns){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{kit.card();fn()};d.lastChild.append(b)}for(const n of['pointerdown','pointerup'])d.addEventListener(n,e=>e.stopPropagation());stage.append(d)},
    on:(el,t,fn,o)=>{el.addEventListener(t,fn,o);undo.push(()=>el.removeEventListener(t,fn,o))},
    later:(fn,ms)=>{const t=setTimeout(fn,ms);undo.push(()=>clearTimeout(t));return t},
    rng:s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},
    theme:t=>paint({...a.theme,...t}),
    canvas(draw){
      const el=document.createElement('canvas'),g=el.getContext('2d');stage.prepend(el);let w=0,h=0,f=0,last=0,gone=false;
      const run=t=>{f=0;if(gone||!w)return;const dt=last?Math.min(.05,(t-last)/1000):0,d=Math.min(3,devicePixelRatio||1);g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(draw(g,w,h,dt,t)){last=t;kick()}else last=0};
      const kick=()=>{if(!f&&!gone)f=requestAnimationFrame(run)};
      const size=()=>{const d=Math.min(3,devicePixelRatio||1);w=stage.clientWidth;h=stage.clientHeight;el.width=w*d;el.height=h*d;kick()};
      const ro=new ResizeObserver(size);ro.observe(stage);undo.push(()=>{gone=true;ro.disconnect();cancelAnimationFrame(f)});
      return{el,kick,at:e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}};
    },
    _stop:()=>{undo.forEach(f=>f());undo.length=0}};
  return kit;
}

main.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='sync')tapSync();else if(d.app)go({view:'app',id:d.app});else if(d.folder)go({view:'folder',id:d.folder});else if('home'in d)go({view:'home'});
  else if('up'in d){const f=apps.find(a=>a.id===liveId)?.folder;go(folders.some(x=>x.id===f)?{view:'folder',id:f}:{view:'home'})}
});
document.addEventListener('contextmenu',e=>{if(!e.target.matches('input,textarea'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save('_at',{...at,t:Date.now()});try{live?.hide?.()}catch(e){}}});

/* ---------- offline and updates ----------
   sw.js keeps a copy of the app on the phone. When there is a connection it looks for a newer VERSION and
   stores it. The page reloads into it by itself, but never while a sub app is open. */
let pending='',running=null,syncOpen=false,syncNote='',syncT=0;
let net=navigator.onLine===false?'offline':'setup';
const NET={ok:['Up to date, works offline','Check for updates','M6 12.5l4 4 8-9'],offline:['Offline, using the saved copy','Try again','M7 12h10'],setup:['Getting ready to work offline','Check for updates','M12 7v6M12 17v.01'],ready:['New version found','Refresh now','M12 17V7M7.5 11.5 12 7l4.5 4.5']};
const syncIn=()=>{const[a,b,d]=NET[net],t=running&&syncOpen?['Checking for updates','One moment…']:syncNote?syncNote.split('|'):[a,b];return `<span aria-live="polite"><small>${t[0]}</small><b>${t[1]}</b></span><i><svg class="spin" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-3.800L4 9M4 4.500V9h4.500M4 13a8 8 0 0 0 14.500 3.800L20 15M20 19.500V15h-4.500"/></svg><svg class="dot ${net}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i>`};
const syncBtn=()=>`<button class="sync ${running?'busy':''}" id="sync" aria-expanded="${syncOpen}" ${syncOpen?'':`aria-label="App updates. ${NET[net][0]}"`}>${syncIn()}</button>`;
/* patch in place so the circle can animate open and shut */
const paintSync=()=>{const b=$('sync');if(!b)return;b.setAttribute('aria-expanded',syncOpen);b.classList.toggle('busy',!!running);if(syncOpen)b.removeAttribute('aria-label');else b.setAttribute('aria-label','App updates. '+NET[net][0]);
  if(syncOpen)b.innerHTML=syncIn();else{b.querySelector('.dot').setAttribute('class','dot '+net);b.querySelector('.dot path').setAttribute('d',NET[net][2])}};
const closeSync=(ms=0)=>{clearTimeout(syncT);syncT=setTimeout(()=>{syncOpen=false;syncNote='';paintSync()},ms)};
async function tapSync(){
  if(running&&syncOpen)return;
  if(!syncOpen){syncOpen=true;syncNote='';paintSync();if(!running)closeSync(5000);return}
  clearTimeout(syncT);if(pending)return location.reload();
  const t=Date.now(),p=checkUpdate();paintSync();const r=await p;await new Promise(ok=>setTimeout(ok,Math.max(0,700-(Date.now()-t))));
  if(pending)return;syncNote=r==='ok'?`Version ${VERSION}|You're up to date`:r==='offline'?'No connection|Still works offline':'Still getting ready|Try again soon';paintSync();closeSync(2600);
}
const swapIn=()=>{if(!pending||at.view==='app'||document.hidden)return;try{if(sessionStorage.getItem('ba-tried')===pending)return;sessionStorage.setItem('ba-tried',pending)}catch(e){return}save('_at',{...at,t:Date.now()});location.reload()};
const checkUpdate=()=>running??=ask().then(r=>{running=null;net=pending?'ready':r;paintSync();swapIn();return r});
async function ask(){
  await 0;paintSync();const w=(await navigator.serviceWorker?.getRegistration().catch(()=>null))?.active;if(!w)return navigator.onLine===false?'offline':'setup';
  const m=await new Promise(ok=>{const c=new MessageChannel();c.port1.onmessage=e=>ok(e.data);setTimeout(()=>ok({cached:1}),12000);w.postMessage('check',[c.port2])});
  if(typeof m.cached==='string'&&newer(m.cached,VERSION))pending=m.cached;
  return m.online?'ok':m.cached?'offline':'setup';
}
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};

/* a tapped notification can name the sub app to open */
const tapped=id=>apps.some(a=>a.id===id)&&{view:'app',id};

function start(){
  /* iPhones drop web apps from memory quickly, so a recent visit picks up where it left off */
  const was=load('_at'),want=tapped(location.hash.slice(1));if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  go(want||(was&&Date.now()-was.t<RETURN?{view:was.view,id:was.id}:{view:'home'}));
  try{if(sessionStorage.getItem('ba-tried')===VERSION){sessionStorage.removeItem('ba-tried');toast('Updated to version '+VERSION)}}catch(e){}
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(at.view!=='app')paint()});
  if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>checkUpdate()).catch(()=>{});
    navigator.serviceWorker.addEventListener('message',e=>{const to=tapped(e.data?.open);if(to&&liveId!==to.id)go(to)});
    navigator.storage?.persist?.().catch(()=>{});
    addEventListener('online',()=>checkUpdate());addEventListener('offline',()=>{if(!pending)net='offline';paintSync()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});setInterval(swapIn,1500);
  }
}
return{add:a=>apps.push(a),folder:f=>folders.push(f),start};
})();

/* Folders. Games sits near the bottom of the home page, so give newer things an order below 90. */
App.folder({id:'works-out',name:'Works Out',order:10,colour:'#c9334f'});
App.folder({id:'utilities',name:'Utilities',order:80,colour:'#7d5c2a'});
App.folder({id:'games',name:'Games',order:90,colour:'#2d6c37'});
