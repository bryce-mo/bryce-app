/* Works Out admin, VERSION='1.0.8'
   Runs the live game: puzzles, messages, testing and launch. Everything real lives on the Works Out server;
   this phone only keeps the key that lets it in. */
App.add({id:'works-out-admin',name:'Admin',folder:'works-out',order:2,
theme:{bg:'#ffffff',ink:'#2b161b',soft:'#75636a',line:'#e6dfe0',card:'#ffffff'},
icon:`<svg viewBox="0 0 100 100"><path fill="#86192f" d="M0 0h100v100H0z"/><g stroke-width="7" stroke-linecap="round"><path stroke="#f6c9d0" d="M22 30h56"/><path stroke="#ee9fac" d="M22 50h56"/><path stroke="#e26d82" d="M22 70h56"/></g><g fill="#fff"><circle cx="62" cy="30" r="9"/><circle cx="36" cy="50" r="9"/><circle cx="54" cy="70" r="9"/></g></svg>`,
note:s=>s?.key?'Puzzles, tests, messages':'Connect this phone',
css:`.woa{height:100%;display:flex;flex-direction:column}.woa .pg{flex:1;min-height:0;overflow:hidden auto;touch-action:pan-y;padding:16px 18px 28px}.woa .pg>div{max-width:560px;margin:auto}
.woa h2{font-size:25px;font-weight:800;line-height:1.15;letter-spacing:-.02em}.woa h3{font-size:19px;font-weight:800;margin:28px 0 6px}.woa p{margin:4px 0 12px;color:var(--soft)}
.woa button,.woa input,.woa select,.woa textarea{width:100%;border-radius:14px}.woa .main{background:#c9334f;border-color:#c9334f;color:#fff}.woa button:disabled{opacity:.45}.woa button.sm{width:auto}
.woa input,.woa select,.woa textarea{display:block;font:inherit;font-weight:500;color:inherit;background:var(--card);border:2px solid var(--line);min-height:50px;padding:8px 14px;-webkit-appearance:none;appearance:none}.woa select{padding-right:44px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232b161b' stroke-width='2.500' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;background-size:22px}.woa textarea{min-height:92px;resize:none;-webkit-user-select:text;user-select:text}
.woa label{display:block;font-weight:700;margin:0 0 12px}.woa label>*{margin-top:4px}
.woa .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.woa .go{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end}.woa .go label{margin:0}.woa .three{display:grid;grid-template-columns:56px 1fr 56px;gap:8px}.woa .three input{text-align:center;font-weight:800;font-size:20px}
.woa .stack{list-style:none;margin:12px 0;padding:0;border-radius:16px;overflow:hidden}.woa .stack li{display:flex;justify-content:space-between;padding:7px 14px;font-weight:700}.woa .stack li:nth-child(1){background:#f6c9d0}.woa .stack li:nth-child(2){background:#ee9fac}.woa .stack li:nth-child(3){background:#e26d82}.woa .stack li:nth-child(4){background:#c9334f;color:#fff}.woa .stack li:nth-child(5){background:#86192f;color:#fff}.woa .stack span{font-weight:500}
.woa .row{display:flex;align-items:center;gap:12px;text-align:left;border:0;border-top:2px solid var(--line);border-radius:0;background:none;padding:10px 0;font-weight:500;line-height:1.3}.woa .row:last-child{border-bottom:2px solid var(--line)}.woa .row b{display:block;font-size:18px}.woa .row small{display:block;font-size:15px;color:var(--soft)}.woa .row>span{flex:1}.woa .row .n{flex:none;width:58px;font-weight:800;font-size:18px}.woa .row .n small{font-weight:500}.woa .row.now .n{color:#c9334f}
.woa nav{flex:none;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:8px 8px 0;border-top:2px solid var(--line)}.woa nav button{padding:0;font-size:15px;min-height:46px;border:0;background:none;color:var(--soft)}.woa nav [aria-current]{background:#f9e3e7;color:#86192f}
.woa .times{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.woa .times button{padding:0;font-size:16px}.woa .times [aria-pressed=true]{background:#c9334f;border-color:#c9334f;color:#fff}
.wob{position:absolute;inset:0;z-index:60;background:#fff;display:flex;flex-direction:column}.wob iframe{flex:1;width:100%;border:0}.wob button{margin:8px 16px 0;min-height:50px;border-radius:25px}
.woa .opt{display:grid;gap:8px}.woa .opt button{text-align:left}.woa .opt [aria-pressed=true]{border-color:#c9334f;box-shadow:inset 0 0 0 1px #c9334f}
.woa .say{color:var(--ink);font-weight:700;margin-top:10px}.woa .code{font-size:30px;font-weight:800;letter-spacing:.06em;color:var(--ink);-webkit-user-select:all;user-select:all}.woa .hide{border:0;background:none;text-decoration:underline;text-underline-offset:3px;width:auto;padding:0;min-height:40px}`,
open(kit){
  const API='https://works-out.brycemo.workers.dev/admin',HOURS=['7 am','10 am','1 pm','4 pm','7 pm'];
  const s={key:'',tester:'',push:true,...kit.load({})},keep=()=>kit.save({key:s.key,tester:s.tester,push:s.push});
  let d=null,tab='today',busy=false,gone=false,peek=false,edit=null,who=null,find='',past=false,code='',pos=1,stage=1,here='',note='',got=0,to='all',msg={title:'',body:''};
  const box=document.createElement('div');box.className='woa';kit.stage.append(box);
  const $=q=>box.querySelector(q),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  const add=(day,n)=>new Date(Date.parse(day+'T00:00Z')+n*864e5).toISOString().slice(0,10),show=(day,o={weekday:'short',day:'numeric',month:'short'})=>new Date(day+'T00:00Z').toLocaleDateString('en-NZ',{...o,timeZone:'UTC'}).replace(',','');
  const on=n=>add(d.settings.start,n-1),z=n=>{const l=d.puzzles.length;return d.puzzles[(((n-1)%l)+l)%l]},called=p=>p.name||'Player '+p.tag,tester=()=>{const l=d.players.filter(p=>p.id!==here);return l.find(p=>p.id===s.tester)||l.find(p=>p.test)||l.find(p=>/bryce/i.test(p.name))};

  async function ask(op,b={}){
    let r;try{r=await fetch(API,{method:'POST',body:JSON.stringify({...b,op,key:s.key,tz:zone()}),signal:AbortSignal.timeout(20000)})}catch(e){throw Error(navigator.onLine===false?'You’re offline. The portal needs a connection.':'Couldn’t reach Works Out. Try again.')}
    const j=await r.json().catch(()=>null);if(r.status===401&&op!=='pair'){s.key='';keep();d=null}if(!r.ok||!j)throw Error(j?.error||'That didn’t work. Try again.');return j;
  }
  /* The full puzzle list only comes back when it has changed, so ordinary taps stay small. */
  async function run(op,b,then){
    if(busy)return;busy=true;note='';box.querySelectorAll('button').forEach(x=>x.disabled=true);
    try{const j=await ask(op,b);if(op!=='pair'){d={...d,...j,puzzles:j.puzzles||d?.puzzles};got=Date.now()}const t=then?.(j);if(typeof t==='string')kit.toast(t)}catch(e){note=e.message;kit.toast(e.message)}
    busy=false;if(!gone)draw(true);
  }
  const sure=(title,text,label,fn)=>kit.card(title,text,[['Cancel',()=>{}],[label,fn]]);

  const V={
    today(){
      const n=d.todayN,c=n>0?z(n):null,b=d.settings.beta,days={};for(const r of d.days)(days[r.day]||={})[r.result]=r.n;
      return `<h2>${b?`Beta, day ${n}`:n<1?`Launches ${show(d.settings.start)}`:`No. ${n}, ${show(d.today)}`}</h2>${c?`<ol class="stack">${c[2].map((t,i)=>`<li>${esc(t)}<span>${HOURS[i]}</span></li>`).join('')}</ol>${peek?`<b>${esc(c[1])}</b>${c[4]?`<p>${esc(c[4])}</p>`:''}`:'<button class="hide" data-do="peek">Show the answer</button>'}`:''}
      <h3>Players</h3>${d.players.length?d.players.map(p=>`<button class="row" data-who="${p.id}"><span><b>${esc(called(p))}</b><small>${p.test?`Testing puzzle ${p.test.pos}`:p.done===1?`Solved on clue ${p.clue}`:p.done===2?'Didn’t get it':p.guesses.length?`${p.guesses.length} wrong, on clue ${p.open}`:'Not started today'}</small></span><small>${[p.streak?`${p.streak} day streak`:'',p.notify?'':'no alerts'].filter(Boolean).join(', ')}</small></button>`).join(''):'<p>Nobody yet. People show up here once they’ve made a guess, turned on notifications or saved their name.</p>'}
      ${Object.keys(days).length?`<h3>Last two weeks</h3>${Object.entries(days).map(([k,r])=>{const won=[1,2,3,4,5].reduce((t,i)=>t+(r[i]||0),0),avg=[1,2,3,4,5].reduce((t,i)=>t+i*(r[i]||0),0)/won;return `<div class="row"><span><b>${show(k)}</b></span><small>${won} solved${won?`, usually clue ${avg.toFixed(1).replace('.0','')}`:''}${r[0]?`, ${r[0]} missed`:''}</small></div>`}).join('')}`:''}
      <h3>Running costs</h3><p>About ${d.use.toLocaleString('en-NZ')} of today’s 100,000 free requests used. ${d.puzzles.length-Math.max(0,n)+1>0?`${d.puzzles.length-Math.max(1,n)+1} puzzles to go before they start repeating.`:'Puzzles are repeating now.'}</p><button data-do="reload">Refresh</button>`},
    puzzles(){
      if(edit)return V.edit();const q=find.trim().toLowerCase(),n=Math.max(1,d.todayN),l=d.puzzles.map((p,i)=>[i+1,p]).filter(([i,p])=>q?(p[1]+' '+p[2].join(' ')+' '+i+' '+show(on(i))).toLowerCase().includes(q):past||i>=n);
      return `<h2>${d.puzzles.length} puzzles</h2><div class="go" style="margin:12px 0"><input id="find" type="search" autocomplete="off" aria-label="Search puzzles" placeholder="Word, clue, number or date" value="${esc(find)}"><button class="sm main" data-do="add">Add</button></div><div id="list">${V.list(l)}</div>${!q&&n>1?`<button data-do="past" style="margin-top:14px">${past?'Hide earlier days':'Show earlier days'}</button>`:''}`},
    list(l){return l.map(([i,p])=>`<button class="row ${i===d.todayN?'now':''}" data-edit="${i}"><span class="n">${i}<small>${show(on(i),{day:'numeric',month:'short'})}</small></span><span><b>${esc(p[1])}</b><small>${esc(p[2].join(', '))}</small></span></button>`).join('')||'<p>Nothing matches that.</p>'},
    edit(){
      const p=edit.p,n=edit.n,played=n&&n<=d.live;
      return `<h2>${n?`No. ${n}, ${show(on(n))}`:'New puzzle'}</h2>${played?'<p>This day has already been played, so it can’t move. Changes to its words still show up straight away.</p>':n?'':'<p>It goes to the end of the list. You can move it once it’s saved.</p>'}
      <label style="margin-top:14px">Answer<input id="ea" maxlength="12" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false" value="${esc(p[1])}"></label>
      ${[0,1,2,3,4].map(i=>`<label>${HOURS[i]}${i===0?', hardest':i===4?', easiest':''}<input class="ec" maxlength="18" autocomplete="off" value="${esc(p[2][i])}"></label>`).join('')}
      <label>Also accept<input id="el" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Other spellings, with commas" value="${esc(p[3].join(', '))}"></label>
      <label>Explain it<input id="en" maxlength="140" autocomplete="off" placeholder="Optional, shown after the answer" value="${esc(p[4])}"></label>
      <div class="two"><button data-do="unedit">Cancel</button><button class="main" data-do="save">Save</button></div>
      ${n&&!played?`<h3>Move it</h3><p>Swaps places with the puzzle on that day.</p><div class="go"><label>To number<input id="em" type="number" inputmode="numeric" min="1" max="${d.puzzles.length}"></label><button class="sm" data-do="swap">Swap</button></div><h3>Delete it</h3><p>Everything after it moves up a day.</p><button data-do="remove">Delete puzzle</button>`:''}`},
    send(){
      const l=d.players.filter(p=>p.notify);return `<h2>Send a notification</h2><p>${l.length?`${l.length} player${l.length===1?' has':'s have'} notifications on.`:'Nobody has notifications on yet, so there’s no one to send to.'}</p>
      <label>To<select id="st"><option value="all">Everyone</option>${l.map(p=>`<option value="${p.id}" ${to===p.id?'selected':''}>${esc(called(p))}</option>`).join('')}</select></label>
      <label>Title<input id="sa" maxlength="60" autocomplete="off" placeholder="Works Out" value="${esc(msg.title)}"></label><label>Message<textarea id="sb" maxlength="180">${esc(msg.body)}</textarea></label><button class="main" data-do="send" ${l.length?'':'disabled'}>Send</button>
      <h3>Daily clues</h3><p>Clue notifications go out by themselves at 7 am, 10 am, 1 pm, 4 pm and 7 pm in each player’s own time zone, and stop once they’ve solved it.</p>${V.opt('push',[[true,'On'],[false,'Paused for everyone']],d.settings.push)}`},
    opt:(k,l,v)=>`<div class="opt">${l.map(([x,t])=>`<button data-set="${k}" data-v="${x}" aria-pressed="${x===v}">${t}</button>`).join('')}</div>`,
    test(){
      const p=tester(),t=p?.test,all=d.players.filter(x=>x.id!==here);
      return `<h2>Testing</h2><p>Play any puzzle as if it were any time of day. Test games never count, and everyone else carries on as normal.</p>
      <h3>Puzzle</h3><div class="three"><button data-do="less" aria-label="One back">−</button><input id="tn" type="number" inputmode="numeric" aria-label="Puzzle number" min="1" max="${d.puzzles.length}" value="${pos}"><button data-do="plus" aria-label="One on">+</button></div>
      <h3>Time of day</h3><div class="times">${HOURS.map((h,i)=>`<button data-stage="${i+1}" aria-pressed="${stage===i+1}">${h}</button>`).join('')}</div>
      <button class="main" data-do="here" style="margin-top:16px">Play it here</button>
      <h3>Or on a real phone</h3>${all.length?`<p>For trying it with notifications. Works Out on that phone switches over as soon as it’s opened.</p>
      <label>Phone<select id="tp"><option value="">Choose one</option>${all.map(x=>`<option value="${x.id}" ${x.id===p?.id?'selected':''}>${esc(called(x))}${x.notify?'':' (no notifications)'}</option>`).join('')}</select></label>
      ${t?`<p class="say">${esc(called(p))} is on puzzle ${t.pos}, clue ${t.open} of 5${t.step&&t.open<5?`, with the next one within ${t.step} seconds`:''}${p.done===1?'. Solved.':p.done===2?'. Missed.':'.'}</p><div style="display:grid;gap:10px"><button class="main" data-do="clue" ${t.open>4?'disabled':''}>Send the next clue</button><button data-do="stop">Put it back to the real puzzle</button></div><h3>Start a different test</h3>`:''}
      ${p?`<div style="display:grid;gap:10px"><button data-do="start">Start puzzle ${pos} at ${HOURS[stage-1]}</button><button data-step="20">Run the whole day in 80 seconds</button><button data-step="120">Run the whole day in 8 minutes</button></div>
      <div style="margin-top:14px">${V.opt('ping',[[true,'Send each clue as a notification'],[false,'Keep quiet']],s.push)}</div>${s.push&&!p.notify?'<p class="say">This phone has notifications off. Turn them on in Works Out first.</p>':''}`:''}`:'<p>Open Works Out from your Home Screen and add your name. It’ll show up here.</p><button data-do="reload">Refresh</button>'}`},
    setup(){
      const b=d.settings.beta;return `<h2>${b?'Launch':'Launched'}</h2>${b?`<p>You’re in beta. Puzzles have no number, and results are only practice. Launching makes your chosen day puzzle No. 1 and wipes everyone’s results and streaks.</p><div class="go"><label>First day<input id="ld" type="date" min="${d.today}" value="${add(d.today,1)}"></label><button class="sm main" data-do="launch">Launch</button></div>`:`<p>No. 1 was set for ${show(d.settings.start,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}.</p><button data-do="relaunch">Go back to beta</button>`}
      <h3>Today’s number</h3><p>Change which puzzle today is. Scores stay as they are, and anyone who has already guessed today finishes the one they’re on.</p><div class="go"><label>Today is No.<input id="tnw" type="number" inputmode="numeric" min="1" value="${d.todayN}"></label><button class="sm" data-do="number">Set</button></div>
      <h3>How many letters</h3><p>When players see how long the answer is.</p>${V.opt('letters',[['last','With the last clue'],['always','From the start'],['never','Never']],d.settings.letters)}
      <h3>Phones that can use this portal</h3>${d.devices.map(x=>`<div class="row"><span><b>${esc(x.name)}</b><small>Added ${show(x.added,{day:'numeric',month:'long'})}</small></span>${x.me?'<small>This phone</small>':`<button class="sm" data-unpair="${x.id}">Remove</button>`}</div>`).join('')}${code?`<p class="code">${code}</p><p>Type this into the portal on the other phone within 15 minutes.</p>`:'<button data-do="code" style="margin-top:12px">Connect another phone</button>'}
      <h3>Backup</h3><p>Save every puzzle to a file, or replace them all from one.</p><div class="two"><button data-do="export">Save a copy</button><button data-do="import">Load a copy</button></div><input id="file" type="file" accept=".json,application/json" hidden>`}};
  function person(){const p=d.players.find(p=>p.id===who);if(!p){who=null;return V.today()}
    return `<h2>${esc(called(p))}</h2><p>${p.played?`${p.played} played, ${p.points} point${p.points===1?"":"s"}, ${p.streak} day streak.`:'No finished puzzles yet.'} Time zone ${esc(p.tz.replace(/_/g,' '))}. ${p.seen?`Last opened ${show(p.seen)}. `:''}Notifications ${p.notify===1?'on for every clue':p.notify===2?'on for the first clue':'off'}.${p.last?` The last one was sent ${new Date(p.last.at).toLocaleString('en-NZ',{weekday:'short',hour:'numeric',minute:'2-digit'})} and ${p.last.status<300?'accepted for delivery':`turned away (${p.last.status})`}.`:''}</p>${p.guesses.length?`<p class="say">Today’s guesses: ${esc(p.guesses.join(', ').toLowerCase())}</p>`:''}
    <div style="display:grid;gap:10px"><button data-do="message" ${p.notify?'':'disabled'}>Send a message</button><button data-do="ping" ${p.notify?'':'disabled'}>Send a test notification</button>${p.guesses.length||p.done?'<button data-do="resetday">Reset today</button>':''}<button data-do="usetest">Test on this phone</button><button data-do="forget">Remove player</button><button data-do="unwho">Back</button></div>`}
  function draw(same){
    const y=same&&$('.pg')?.scrollTop||0;
    if(!s.key){box.innerHTML=`<div class="pg"><div><h2>Connect this phone</h2><p>Enter your setup code. It works once, and this phone stays connected after that.</p><label>Setup code<input id="pc" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false"></label><button class="main" data-do="pair">Connect</button>${note?`<p class="say" role="alert">${esc(note)}</p>`:''}</div></div>`;return}
    if(!d){box.innerHTML=`<div class="pg"><div>${note?`<p class="say" role="alert">${esc(note)}</p><button data-do="reload">Try again</button>`:'<p>Loading…</p>'}</div></div>`;return}
    box.innerHTML=`<div class="pg"><div>${d.puzzles.length?who&&tab==='today'?person():V[tab]():'<h2>No puzzles yet</h2><p>Load a copy to begin.</p><button data-do="import">Load a copy</button><input id="file" type="file" accept=".json,application/json" hidden>'}</div></div><nav>${[['today','Today'],['puzzles','Puzzles'],['send','Send'],['test','Test'],['setup','Setup']].map(([k,t])=>`<button data-tab="${k}" ${k===tab?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`;
    $('.pg').scrollTop=y;
  }
  const load=()=>{if(s.key)run('load')};
  const start=(b,t)=>{const p=tester();if(!p)return kit.toast('Choose a phone first.');s.tester=p.id;keep();run('test',{id:p.id,do:'start',push:s.push,...b},j=>{pos=b.pos;return t||(j.sent?'Started. The clue is on its way.':'Started. Open Works Out on that phone to play it.')})};
  /* The game inside Bryce App is a player of its own, on this same phone, so it can be tested right here. */
  const mine=async()=>{let me;try{me=localStorage.getItem('works-out:me')}catch(e){}if(!/^[a-f0-9]{32}$/.test(me||'')){me=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('works-out:me',me)}
    return[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(me)))].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,32)};
  mine().then(id=>{here=id;if(d&&tab==='test')draw(true)}).catch(()=>{});
  function playHere(){try{localStorage.setItem('works-out:seen','1')}catch(e){}const o=document.createElement('div');o.className='wob';o.innerHTML='<iframe title="Works Out, testing"></iframe><button>Done testing</button>';o.firstChild.src=new URL('../Works-Out/#play',document.baseURI).href;
    o.lastChild.onclick=()=>{o.remove();run('test',{id:here,do:'stop'},()=>'Test finished.')};kit.stage.append(o)}
  const DO={
    here(){if(!here)return kit.toast('One moment, then try again.');run('test',{id:here,make:true,do:'start',pos,open:stage},()=>{playHere()})},
    reload:load,peek(){peek=true;draw(true)},past(){past=!past;draw(true)},add(){edit={p:['','',['','','','',''],[],''],n:0};draw()},unedit(){edit=null;draw()},
    pair(){const c=$('#pc').value;run('pair',{code:c,name:/iPad/.test(navigator.userAgent)?'iPad':/iPhone/.test(navigator.userAgent)?'iPhone':/Android/.test(navigator.userAgent)?'Android phone':'Computer'},j=>{s.key=j.key;keep();kit.later(load,0);return'Connected.'})},
    save(){const p=[edit.p[0],$('#ea').value,[...box.querySelectorAll('.ec')].map(i=>i.value.trim()),$('#el').value.split(',').map(x=>x.trim()).filter(Boolean),$('#en').value.trim()];edit.p=p;run('save',{id:p[0]||undefined,answer:p[1],clues:p[2],also:p[3],note:p[4]},()=>{edit=null;return'Saved.'})},
    swap(){const b=Math.round(+$('#em').value),a=edit.n;if(!z(b)||!(b>=1&&b<=d.puzzles.length)||a===b)return kit.toast('Pick another day’s number.');run('swap',{a,b},()=>{edit=null;return`Moved to No. ${b}, ${show(on(b))}.`})},
    remove(){const e=edit;sure(`Delete ${esc(e.p[1])}?`,'This can’t be undone.','Delete',()=>run('remove',{id:e.p[0]},()=>{edit=null;return'Deleted.'}))},
    send(){msg={title:$('#sa').value.trim(),body:$('#sb').value.trim()};to=$('#st').value;if(!msg.title&&!msg.body)return kit.toast('Write a message first.');const p=d.players.find(p=>p.id===to);sure('Send it?',`Goes to ${p?esc(called(p)):'everyone with notifications on'} right away.`,'Send',()=>run('send',{to,...msg},j=>{msg={title:'',body:''};return`Sent to ${j.sent}.`}))},
    start(){start({pos,open:stage})},
    clue(){run('test',{id:tester().id,do:'clue',push:s.push},j=>j.sent?'Clue sent.':'Clue added.')},stop(){run('test',{id:tester().id,do:'stop'},()=>'Back to the real puzzle.')},
    less(){pos=Math.max(1,pos-1);draw(true)},plus(){pos=Math.min(d.puzzles.length,pos+1);draw(true)},
    launch(){const v=$('#ld').value;if(!v)return kit.toast('Pick a date.');sure(`Launch ${show(v)}?`,'That day becomes No. 1. Everyone’s beta results and streaks are wiped, which can’t be undone.','Launch',()=>run('launch',{date:v},()=>'You’re live. It always works out.'))},
    relaunch(){sure('Go back to beta?','Numbers are hidden again. Results stay until the next launch.','Go back',()=>run('set',{beta:true},()=>'Back in beta.'))},
    number(){run('number',{n:+$('#tnw').value},j=>`Today is now No. ${j.todayN}.`)},code(){run('code',{},j=>{code=j.code})},
    message(){to=who;who=null;tab='send';draw()},usetest(){s.tester=who;keep();who=null;tab='test';draw()},unwho(){who=null;draw()},ping(){run('ping',{id:who},()=>'Coming in 5 seconds. Lock the phone to see it.')},resetday(){const p=d.players.find(p=>p.id===who);sure('Reset today?',`${esc(called(p))} can play today’s puzzle again from scratch. Their streak and points go back to how they were this morning.`,'Reset',()=>run('resetday',{id:p.id},()=>'Today is reset.'))},forget(){const p=d.players.find(p=>p.id===who);sure(`Remove ${esc(called(p))}?`,'Their streak and results are deleted for good. They can still play, but start from zero.','Remove',()=>run('forget',{id:p.id},()=>{who=null;return'Removed.'}))},
    async export(){const f=new File([JSON.stringify(d.puzzles.map(p=>[p[1],p[2],p[3].join(' '),p[4]]))],`works-out-puzzles-${d.today}.json`,{type:'application/json'});if(navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()},
    import(){$('#file').click()}};
  kit.on(box,'click',e=>{const b=e.target.closest('button');if(!b||busy)return;const t=b.dataset;
    if(t.tab){tab=t.tab;edit=who=null;code='';if(tab==='test')pos=tester()?.test?.pos||Math.max(1,Math.min(d.puzzles.length,d.todayN));draw();if(tab==='test'||tab==='today')load()}
    else if(t.stage){stage=+t.stage;draw(true)}else if(t.edit){const n=+t.edit;edit={n,p:structuredClone(d.puzzles[n-1])};draw()}else if(t.who){who=t.who;draw()}else if(t.step)start({pos,step:+t.step},'Off it goes.');
    else if(t.unpair)sure('Remove that phone?','It won’t be able to use this portal.','Remove',()=>run('unpair',{id:t.unpair},()=>'Removed.'));
    else if(t.set){const v={true:true,false:false}[t.v]??t.v;if(t.set==='ping'){s.push=v;keep();draw(true)}else run('set',{[t.set]:v},()=>'Saved.')}else DO[t.do]?.()});
  kit.on(box,'input',e=>{const{id,value}=e.target;if(id==='find'){find=value;const q=find.trim().toLowerCase(),n=Math.max(1,d.todayN);$('#list').innerHTML=V.list(d.puzzles.map((p,i)=>[i+1,p]).filter(([i,p])=>q?(p[1]+' '+p[2].join(' ')+' '+i+' '+show(on(i))).toLowerCase().includes(q):past||i>=n))}else if(id==='sa')msg.title=value;else if(id==='sb')msg.body=value;else if(id==='tn'){pos=Math.min(d.puzzles.length,Math.max(1,Math.round(+value)||1));const b=$('[data-do=start]');if(b)b.textContent=`Start puzzle ${pos} at ${HOURS[stage-1]}`}});
  kit.on(box,'change',async e=>{const{id,value,files}=e.target;if(id==='tp'){s.tester=value;keep();draw(true)}else if(id==='st')to=value;else if(id==='file'&&files[0]){let l;try{l=JSON.parse(await files[0].text())}catch(x){}e.target.value='';if(!Array.isArray(l))return kit.toast('That file doesn’t hold any puzzles.');sure(`Replace all ${d.puzzles.length} puzzles?`,`The file has ${l.length}. Save a copy first if you’re not sure.`,'Replace',()=>run('import',{puzzles:l},j=>`${j.puzzles.length} puzzles loaded.`))}});
  /* Watching a timed test, or coming back after a while, is worth a fresh look. Nothing else polls. */
  const tick=()=>{if(!document.hidden&&!busy&&d&&tab==='test'&&tester()?.test?.step&&tester().test.open<5&&!box.contains(document.activeElement))load();kit.later(tick,10000)};kit.later(tick,10000);
  kit.on(document,'visibilitychange',()=>{if(!document.hidden&&s.key&&!edit&&Date.now()-got>60000&&!box.contains(document.activeElement))load()});
  draw();load();
  return{close:()=>gone=true};
}});
