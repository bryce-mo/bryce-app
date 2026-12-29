/* 2048, VERSION='1.0.6' */
App.add({id:'2048',name:'2048',folder:'games',order:1,
theme:{bg:'#f3e3bf',ink:'#3a2708',soft:'#7a5c2a',line:'#d5bb85',card:'#fff6e0'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#f3e3bf"/><g font-family="Gabarito" font-weight="800" font-size="30" text-anchor="middle"><rect x="11" y="11" width="37" height="37" rx="9" fill="#a98044"/><text x="29.500" y="40" fill="#fff">2</text><rect x="52" y="11" width="37" height="37" rx="9" fill="#dcc48f"/><rect x="11" y="52" width="37" height="37" rx="9" fill="#6f9a4e"/><text x="29.500" y="81" fill="#fff">4</text><rect x="52" y="52" width="37" height="37" rx="9" fill="#2d6c37"/><text x="70.500" y="81" fill="#fff">8</text></g></svg>`,
note:s=>s?.best?`Best ${s.best.toLocaleString('en-NZ')}`:'',
css:`.b48{position:absolute;inset:0;margin:clamp(8px,5cqh,40px) auto auto;width:min(100% - 24px,100cqh - 20px,520px);aspect-ratio:1;background:#d9c08a;border-radius:22px;padding:5px}
.stage:has(.b48){container-type:size}
.b48>div{position:relative;width:100%;height:100%;background:conic-gradient(#0000 0 0)}
.b48 .slot,.b48 .t{position:absolute;width:25%;height:25%;padding:5px}
.b48 .slot::after,.b48 .t i{content:"";display:grid;place-items:center;width:100%;height:100%;border-radius:15px;font-style:normal;font-weight:800;letter-spacing:-.03em}
.b48 .slot::after{background:#e9d6a9}
.b48 .t{transform:translate(calc(var(--c)*100%),calc(var(--r)*100%));transition:transform .11s ease-out}
.b48 .t i{background:var(--k);color:var(--f);font-size:var(--s)}
.b48 .new i{animation:n48 .16s .06s backwards}.b48 .pop i{animation:p48 .2s}
@keyframes n48{from{transform:scale(0)}}@keyframes p48{45%{transform:scale(1.16)}}`,
open(kit){
  /* gold warming up, then green, then deep pink and navy for the big ones */
  const K=['#fff3d6','#f7dd9d','#e6b968','#c99648','#a98044','#a9bf6a','#7aa550','#4c8a45','#2d6c37','#1b4c27','#c2185b','#8c1046','#5a2a91','#2f2a86','#14205c','#0b0b1f'];
  let s=kit.load(null)||{best:0,score:0,cells:null,won:false,past:[]},id=0;
  kit.stage.innerHTML='<div class="b48"><div></div></div>';const box=kit.stage.querySelector('.b48>div'),els=new Map();
  for(let i=0;i<16;i++)box.insertAdjacentHTML('beforeend',`<div class="slot" style="left:${i%4*25}%;top:${(i>>2)*25}%"></div>`);
  let cells=Array(16).fill(null);
  const vals=()=>cells.map(c=>c?c.v:0),snap=()=>({cells:vals(),score:s.score,won:s.won});
  const keep=()=>{s.cells=vals();kit.save({...s,past:s.past.slice(-60)})};
  const face=(el,v)=>{const n=Math.log2(v),i=el.firstChild;i.textContent=v;i.style.setProperty('--k',K[Math.min(n-1,K.length-1)]);i.style.setProperty('--f',n<4||n===6?'#3a2708':'#fff');i.style.setProperty('--s',`min(${[0,11,10,8.4,6.600,5.400,4.600][String(v).length]}vw,${[0,58,52,44,35,28,24][String(v).length]}px)`)};
  const put=(t,i)=>{t.el.style.setProperty('--c',i%4);t.el.style.setProperty('--r',i>>2)};
  function make(v,i,cls){const el=document.createElement('div');el.className='t '+(cls||'');el.innerHTML='<i></i>';const t={id:++id,v,el};face(el,v);put(t,i);box.append(el);els.set(t.id,t);return cells[i]=t}
  function show(vs){for(const t of els.values())t.el.remove();els.clear();cells=Array(16).fill(null);vs.forEach((v,i)=>v&&make(v,i))}
  const spawn=()=>{const e=cells.flatMap((c,i)=>c?[]:[i]);if(e.length)make(Math.random()<.9?2:4,e[Math.random()*e.length|0],'new')};
  const stuck=()=>cells.every((c,i)=>c&&(i%4===3||cells[i+1]?.v!==c.v)&&(i>11||cells[i+4]?.v!==c.v));
  const hud=()=>{kit.stats([['Score',s.score],['Best',s.best]]);kit.tools([['Undo','undo',undo,!s.past.length],['New game','again',fresh]])};
  function undo(){const p=s.past.pop();if(!p)return;s.score=p.score;s.won=p.won;show(p.cells);kit.card();keep();hud()}
  /* starting over can be undone too, so there is nothing to confirm */
  function fresh(){if(s.cells)s.past.push(snap());s.score=0;s.won=false;show(Array(16).fill(0));spawn();spawn();kit.card();keep();hud()}
  function move(d){
    const before=snap();let moved=false;const next=Array(16).fill(null),pops=[];
    for(let l=0;l<4;l++){
      const at=k=>d==='L'?l*4+k:d==='R'?l*4+3-k:d==='U'?k*4+l:(3-k)*4+l;let n=0,last=null;
      for(let k=0;k<4;k++){const t=cells[at(k)];if(!t)continue;
        if(last&&last.v===t.v){last.v*=2;s.score+=last.v;pops.push(last);put(t,at(n-1));els.delete(t.id);t.el.style.zIndex=0;kit.later(()=>t.el.remove(),110);last=null;moved=true}
        else{next[at(n)]=t;if(n!==k){put(t,at(n));moved=true}last=t;n++}}}
    if(!moved)return;cells=next;s.past.push(before);if(s.past.length>120)s.past.shift();s.best=Math.max(s.best,s.score);
    kit.later(()=>pops.forEach(t=>{face(t.el,t.v);t.el.classList.remove('new','pop');void t.el.offsetWidth;t.el.classList.add('pop')}),80);
    spawn();kit.card();
    if(!s.won&&cells.some(c=>c?.v===2048)){s.won=true;kit.card('2048!','Keep going for 4096, or start again.',[['New game',fresh],['Keep going',()=>{}]])}
    else if(stuck())kit.card('No moves left',`You scored ${s.score.toLocaleString('en-NZ')}.`,[['Undo',undo],['New game',fresh]]);
    keep();hud();
  }
  /* moves as soon as the swipe is clear, and again if the finger keeps going */
  let from=null;
  kit.on(kit.stage,'pointerdown',e=>{from=[e.clientX,e.clientY];try{kit.stage.setPointerCapture(e.pointerId)}catch(x){}});
  kit.on(kit.stage,'pointermove',e=>{if(!from)return;const x=e.clientX-from[0],y=e.clientY-from[1],a=Math.abs(x),b=Math.abs(y);if(Math.max(a,b)<26||Math.max(a,b)<1.2*Math.min(a,b))return;from=null;move(a>b?x>0?'R':'L':y>0?'D':'U')});
  for(const n of['pointerup','pointercancel'])kit.on(kit.stage,n,()=>from=null);
  kit.on(window,'keydown',e=>{const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[e.key];if(d){e.preventDefault();move(d)}});
  if(s.cells){show(s.cells);hud();if(stuck())kit.card('No moves left',`You scored ${s.score.toLocaleString('en-NZ')}.`,[['Undo',undo],['New game',fresh]])}else fresh();
}});
