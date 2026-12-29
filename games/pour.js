/* Pour, VERSION='1.0.1' */
App.add({id:'pour',name:'Pour',folder:'games',order:6,
theme:{bg:'#251a3d',ink:'#f5efff',soft:'#b3a3d4',line:'#54437a',card:'#36285a'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#251a3d"/><g><path d="M14 52h18v24a9 9 0 0 1-18 0z" fill="#ff5d73"/><path d="M14 34h18v18H14z" fill="#ffc53d"/><path d="M41 34h18v42a9 9 0 0 1-18 0z" fill="#37c8ae"/><path d="M68 64h18v12a9 9 0 0 1-18 0z" fill="#ffc53d"/><path d="M68 46h18v18H68z" fill="#5b8cff"/></g><g fill="none" stroke="#f5efff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18v58a11 11 0 0 0 22 0V18M39 18v58a11 11 0 0 0 22 0V18M66 18v58a11 11 0 0 0 22 0V18"/></g></svg>`,
note:s=>s?.level?`Level ${s.level}`:'',
css:`.pour{position:absolute;inset:0;display:grid;place-content:center;justify-content:center;gap:calc(var(--w)*.62) calc(var(--w)*.34);grid-template-columns:repeat(var(--n),var(--w));--w:min((100cqw - 40px)/(var(--n)*1.340),(100cqh - 40px)/(var(--rows)*4.700),58px)}
.stage:has(.pour){container-type:size}
.tb{width:var(--w);height:calc(var(--w)*3.700);min-height:0;padding:0;border:0;background:none;border-radius:0;position:relative;transition:transform .2s cubic-bezier(.3,.8,.4,1);transform-origin:50% 0}
.tb::before{content:"";position:absolute;inset:-10px calc(var(--w)*-.17)}
.tb span{position:absolute;inset:0;border:3px solid #f5efffb0;border-top:0;border-radius:4px 4px calc(var(--w)*.5) calc(var(--w)*.5);overflow:hidden;display:flex;flex-direction:column-reverse;background:#ffffff12}
.tb span::after{content:"";position:absolute;left:14%;top:6%;bottom:16%;width:9%;border-radius:9px;background:#ffffff59}
.tb i{display:block;height:22.500%;flex:none;background:var(--k);transition:height .24s linear}.tb i.z{height:0}
.tb.up{transform:translateY(-16px)}.tb.up span{border-color:#fff}
.tb.full span{border-color:#fff}.tb.full::after{content:"";position:absolute;left:-7%;right:-7%;top:-5%;height:9%;border-radius:6px;background:#ecd9b4;animation:cork .22s}
@keyframes cork{from{transform:translateY(-22px);opacity:0}}
.tb.nope{animation:nope .24s}@keyframes nope{25%{translate:-5px}75%{translate:5px}}`,
open(kit){
  const K=['#ff5d73','#ffc53d','#37c8ae','#5b8cff','#ff8f3a','#b05cff','#a6e34c','#ff9fd0','#8c5a3c','#dfe6f5','#1f8f4d','#3b3fc0'];
  let s=kit.load({level:1,tubes:null,past:[],extra:0}),sel=-1,busy=new Set(),els=[],done=false;
  const top=t=>{let n=0;while(n<t.length&&t[t.length-1-n]===t.at(-1))n++;return n};
  const ready=t=>t.length===4&&top(t)===4,solved=T=>T.every(t=>!t.length||ready(t));
  const can=(T,a,b)=>a!==b&&T[a].length&&!ready(T[a])&&T[b].length<4&&(!T[b].length||T[b].at(-1)===T[a].at(-1));
  const pour=(T,a,b)=>{const N=T.map(t=>t.slice()),n=Math.min(top(N[a]),4-N[b].length);for(let i=0;i<n;i++)N[b].push(N[a].pop());return N};
  /* only moves that make sense, for checking a level and for giving hints */
  const good=T=>{const o=[];let e=T.findIndex(t=>!t.length);T.forEach((t,a)=>{if(!t.length||ready(t))return;T.forEach((u,b)=>{if(!can(T,a,b))return;if(!u.length&&(b!==e||top(t)===t.length))return;o.push([a,b,u.length?2+(top(t)<=4-u.length?1:0):0])})});return o.sort((x,y)=>y[2]-x[2])};
  function solve(T,max=30000){const seen=new Set();let n=0;const go=(T,way)=>{if(solved(T))return way;const k=T.map(t=>t.join()).sort().join('|');if(seen.has(k)||++n>max)return null;seen.add(k);for(const[a,b]of good(T)){const r=go(pour(T,a,b),[...way,[a,b]]);if(r)return r}return null};return go(T,[])}
  function build(level){
    const n=Math.min([3,4,5,5,6,7,7,8,8,9][level-1]??9+level%4,12);
    for(let g=0;;g++){const r=kit.rng(level*4099+g*31),l=[...Array(n*4).keys()].map(i=>i%n);for(let i=l.length-1;i>0;i--){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}
      const T=[...Array(n)].map((_,i)=>l.slice(i*4,i*4+4));T.push([],[]);if(!T.some(t=>t.length&&ready(t))&&solve(T))return T}
  }
  const box=document.createElement('div');box.className='pour';kit.stage.append(box);
  function draw(){
    const n=s.tubes.length,rows=n>5?2:1;box.style.setProperty('--rows',rows);box.style.setProperty('--n',Math.ceil(n/rows));box.innerHTML='';
    els=s.tubes.map((t,i)=>{const b=document.createElement('button');b.className='tb'+(ready(t)?' full':'');b.setAttribute('aria-label','Tube '+(i+1));b.innerHTML='<span>'+t.map(c=>`<i style="--k:${K[c]}"></i>`).join('')+'</span>';b.onpointerdown=e=>{e.preventDefault();tap(i)};b.onclick=e=>{if(!e.detail)tap(i)};box.append(b);return b});
  }
  const hud=()=>{kit.stats([['Level',s.level]]);kit.tools([['Undo','undo',undo,!s.past.length||done],['Hint','hint',hint,done],['Tube','plus',more,s.extra>1||done]])};
  const keep=()=>kit.save({...s,past:s.past.slice(-80)});
  function begin(){sel=-1;busy.clear();done=false;kit.card();draw();hud();keep()}
  function next(){s={level:s.level+1,tubes:null,past:[],extra:0};s.tubes=build(s.level);begin()}
  function undo(){const p=s.past.pop();if(!p)return;s.tubes=p;while(s.tubes.length<els.length)s.tubes.push([]);begin()}
  function more(){s.tubes.push([]);s.extra++;begin()}
  function hint(){
    const w=solve(s.tubes,60000);if(!w?.length)return kit.toast(s.extra<2?'Stuck from here. Undo, or add a tube.':'Stuck from here. Try undoing a few.');
    pick(-1);const[a,b]=w[0];els[a].classList.add('up');kit.later(()=>els[b]?.classList.add('up'),260);kit.later(()=>{if(sel!==a)els[a]?.classList.remove('up');if(sel!==b)els[b]?.classList.remove('up')},1100);
  }
  const pick=i=>{els[sel]?.classList.remove('up');sel=i;els[sel]?.classList.add('up')};
  function tap(i){
    if(done||busy.has(i))return;
    if(sel<0){if(s.tubes[i].length&&!ready(s.tubes[i]))pick(i);return}
    if(sel===i)return pick(-1);
    if(!can(s.tubes,sel,i)){const t=s.tubes[i];if(t.length&&!ready(t))return pick(i);const e=els[i];e.classList.remove('nope');void e.offsetWidth;e.classList.add('nope');return}
    const a=sel,b=i,n=Math.min(top(s.tubes[a]),4-s.tubes[b].length),c=s.tubes[a].at(-1);sel=-1;s.past.push(s.tubes);s.tubes=pour(s.tubes,a,b);
    const A=els[a],B=els[b],dx=B.offsetLeft-A.offsetLeft,dy=B.offsetTop-A.offsetTop,w=A.offsetWidth,cols=Math.ceil(els.length/(els.length>5?2:1)),side=b%cols===0?1:b%cols===cols-1||b===els.length-1?-1:dx<0?1:-1;
    busy.add(a);A.classList.remove('up');A.style.zIndex=5;A.style.transform=`translate(${dx+side*w*.62}px,${dy-w*.62}px) rotate(${side*-58}deg)`;
    const full=ready(s.tubes[b]),win=solved(s.tubes);
    kit.later(()=>{const at=B.firstChild;[...A.firstChild.children].filter(e=>!e.dataset.x).slice(-n).forEach(e=>{e.dataset.x=1;e.classList.add('z');kit.later(()=>e.remove(),260)});for(let k=0;k<n;k++){const e=document.createElement('i');e.className='z';e.style.setProperty('--k',K[c]);at.append(e);void e.offsetHeight;e.classList.remove('z')}},190);
    kit.later(()=>{A.style.transform='';if(full&&els[b]===B)B.classList.add('full')},440);
    kit.later(()=>{A.style.zIndex='';if(els[a]===A)busy.delete(a)},620);
    keep();
    if(win){done=true;kit.later(()=>kit.card('All sorted',`Level ${s.level} done.`,[['Next level',next]]),900)}
    else if(!s.tubes.some((_,x)=>s.tubes.some((_,y)=>can(s.tubes,x,y))))kit.later(()=>kit.toast(s.extra<2?'No moves left. Undo, or add a tube.':'No moves left. Try undoing a few.'),700);
    hud();
  }
  if(!s.tubes||!Array.isArray(s.tubes))s.tubes=build(s.level);
  if(solved(s.tubes))next();else begin();
  kit.stage._t={solve,build,get s(){return s}};
}});
