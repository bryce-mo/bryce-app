/* Fit, VERSION='1.0.2' */
App.add({id:'fit',name:'Fit',folder:'games',order:5,
theme:{bg:'#e9def9',ink:'#34175c',soft:'#6b4f94',line:'#c5b0e6',card:'#fbf7ff'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#e9def9"/><g fill="#6d35c9"><rect x="11" y="63" width="24" height="24" rx="6"/><rect x="38" y="63" width="24" height="24" rx="6"/><rect x="65" y="63" width="24" height="24" rx="6"/><rect x="11" y="36" width="24" height="24" rx="6"/></g><g fill="#f0a020"><rect x="38" y="13" width="24" height="24" rx="6"/><rect x="65" y="13" width="24" height="24" rx="6"/><rect x="65" y="36" width="24" height="24" rx="6"/></g></svg>`,
note:s=>s?.best?`Best ${s.best.toLocaleString('en-NZ')}`:'',
css:`.fit{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:10px 0;--u:min((100cqw - 32px)/8,(100cqh - 46px)/11.500,58px)}
.stage:has(.fit){container-type:size}
.fit .bd{width:calc(var(--u)*8 + 8px);height:calc(var(--u)*8 + 8px);padding:4px;border-radius:16px;background:#cdb9ec;display:grid;grid-template-columns:repeat(8,1fr);flex:none}
.fit .bd i,.fit .pc i{display:block;border-radius:22%;margin:4%}
.fit .bd i{background:#ddcdf4}
.fit .bd i.on,.fit .pc i.on{background:var(--k);box-shadow:inset 0 -.18em 0 #0002,inset 0 .12em 0 #ffffff4d}
.fit .bd i.gh{background:var(--k);opacity:.42}.fit .bd i.ln{background:var(--k)!important;opacity:1;filter:brightness(1.18)}
.fit .bd i.bye{animation:bye .34s var(--w) both}@keyframes bye{30%{transform:scale(1.12)}to{transform:scale(0) rotate(40deg)}}
.fit .hd{display:grid;grid-template-columns:repeat(3,1fr);width:calc(var(--u)*8 + 8px);height:calc(var(--u)*3);flex:none}
.fit .sl{display:grid;place-items:center;touch-action:none}
.pc{display:grid;grid-auto-rows:var(--q);--q:calc(var(--u)*.55)}
.pc.no{opacity:.35}
.fit .pc.fly{position:absolute;left:0;top:0;z-index:60;--q:var(--u);pointer-events:none}
.pc.in{animation:pcin .22s backwards}@keyframes pcin{from{transform:scale(.3);opacity:0}}`,
open(kit){
  const K=['','#6d35c9','#f0a020','#e0447c','#1f9d8b','#2f6fe0','#d9552b','#5d9c2f'];
  /* rows of each shape, its colour, and how often it turns up */
  const S=[['1',2,1],['11',5,2],['1/1',5,2],['111',5,3],['1/1/1',5,3],['1111',4,2],['1/1/1/1',4,2],['11111',3,1],['1/1/1/1/1',3,1],['11/11',2,4],['111/111',6,2],['11/11/11',6,2],['111/111/111',1,2],['10/11',7,2],['01/11',7,2],['11/10',7,2],['11/01',7,2],['100/111',1,2],['001/111',1,2],['111/100',1,2],['111/001',1,2],['10/10/11',1,1],['11/01/01',1,1],['010/111',3,2],['111/010',3,2],['10/11/10',3,1],['01/11/01',3,1],['110/011',4,1],['011/110',4,1],['100/100/111',6,1],['111/001/001',6,1]].map(([r,c,w])=>{const m=r.split('/');return{c,w,h:m.length,wd:m[0].length,at:m.flatMap((l,y)=>[...l].flatMap((v,x)=>v==='1'?[[x,y]]:[]))}});
  const bag=S.flatMap((p,i)=>Array(p.w).fill(i));
  let s=kit.load(null)||{best:0,score:0,run:0,grid:null,hand:[],past:[]};
  kit.stage.innerHTML='<div class="fit"><div class="bd">'+'<i></i>'.repeat(64)+'</div><div class="hd"><div class="sl"></div><div class="sl"></div><div class="sl"></div></div></div>';
  const bd=kit.stage.querySelector('.bd'),cell=[...bd.children],slot=[...kit.stage.querySelectorAll('.sl')];
  const fits=(g,p,x,y)=>x>=0&&y>=0&&x+p.wd<=8&&y+p.h<=8&&p.at.every(([a,b])=>!g[(y+b)*8+x+a]);
  const spots=(g,p)=>{const o=[];for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.wd;x++)if(fits(g,p,x,y))o.push([x,y]);return o};
  const lines=g=>{const o=[];for(let i=0;i<8;i++){const r=[...Array(8).keys()].map(k=>i*8+k),c=r.map((_,k)=>k*8+i);if(r.every(k=>g[k]))o.push(r);if(c.every(k=>g[k]))o.push(c)}return o};
  const drop=(g,p,x,y)=>{const n=g.slice();p.at.forEach(([a,b])=>n[(y+b)*8+x+a]=p.c);const l=lines(n);l.flat().forEach(k=>n[k]=0);return[n,l]};
  /* deals three that can all be placed, whenever the board still allows it */
  function deal(){
    const can=(g,l)=>{if(!l.length)return true;for(let i=0;i<l.length;i++){const o=spots(g,S[l[i]]);for(let t=0;t<Math.min(6,o.length);t++){const[x,y]=o[Math.random()*o.length|0];if(can(drop(g,S[l[i]],x,y)[0],l.filter((_,j)=>j!==i)))return true}}return false};
    let h;for(let n=0;n<40;n++){h=[0,1,2].map(()=>bag[Math.random()*bag.length|0]);if(can(s.grid,h))return h}
    const ok=bag.filter(i=>spots(s.grid,S[i]).length);if(ok.length)h[0]=ok[Math.random()*ok.length|0];return h;
  }
  const html=p=>{const on=new Set(p.at.map(([a,b])=>b*p.wd+a));return Array.from({length:p.wd*p.h},(_,i)=>`<i class="${on.has(i)?'on':''}"></i>`).join('')};
  const piece=(p,cls)=>{const d=document.createElement('div');d.className='pc '+(cls||'');d.style.cssText=`--k:${K[p.c]};grid-template-columns:repeat(${p.wd},var(--q))`;d.innerHTML=html(p);return d};
  const drawBoard=()=>cell.forEach((e,i)=>{e.className=s.grid[i]?'on':'';e.style.setProperty('--k',K[s.grid[i]]||'')});
  const drawHand=neu=>slot.forEach((e,i)=>{e.innerHTML='';const h=s.hand[i];if(h==null)return;const p=S[h];e.append(piece(p,(neu?'in ':'')+(spots(s.grid,p).length?'':'no')))});
  const snap=()=>({grid:s.grid,hand:s.hand.slice(),score:s.score,run:s.run});
  const keep=()=>kit.save({...s,past:s.past.slice(-40)});
  const hud=()=>{kit.stats([['Score',s.score],['Best',s.best]]);kit.tools([['Undo','undo',undo,!s.past.length],['New game','again',fresh]])};
  const over=()=>s.hand.every(h=>h==null||!spots(s.grid,S[h]).length);
  const end=()=>{if(over())kit.card('Nothing fits',`You scored ${s.score.toLocaleString('en-NZ')}.`,[['Undo',undo],['New game',fresh]])};
  function undo(){const p=s.past.pop();if(!p)return;Object.assign(s,p);kit.card();drawBoard();drawHand();keep();hud()}
  function fresh(){if(s.grid)s.past.push(snap());s.grid=Array(64).fill(0);s.score=s.run=0;s.hand=deal();kit.card();drawBoard();drawHand(true);keep();hud()}
  function place(i,x,y){
    const p=S[s.hand[i]];s.past.push(snap());if(s.past.length>80)s.past.shift();
    const full=s.grid.slice();p.at.forEach(([a,b])=>full[(y+b)*8+x+a]=p.c);const[g,l]=drop(s.grid,p,x,y);
    s.score+=p.at.length;if(l.length){s.run++;s.score+=10*l.length*l.length*s.run}else s.run=0;s.best=Math.max(s.best,s.score);
    s.grid=full;drawBoard();s.grid=g;
    [...new Set(l.flat())].forEach(k=>{const e=cell[k],c=full[k];e.style.setProperty('--w',Math.hypot(k%8-x,(k>>3)-y)*22+'ms');e.classList.add('bye');kit.later(()=>{if(e.classList.contains('bye')&&!s.grid[k]){e.className='';e.style.setProperty('--k','')}},620)});
    if(l.length&&(s.run>1||l.length>1))kit.toast(l.length>1?`${l.length} lines at once`:`${s.run} clears in a row`);
    s.hand[i]=null;const neu=s.hand.every(h=>h==null);if(neu)s.hand=deal();drawHand(neu);keep();hud();kit.later(end,l.length?500:150);
  }
  let d=null;
  const mark=()=>{cell.forEach((e,i)=>{if(e.classList.contains('gh')||e.classList.contains('ln')){e.classList.remove('gh','ln');e.style.setProperty('--k',K[s.grid[i]]||'')}});if(!d?.to)return;const p=S[d.h],[x,y]=d.to;p.at.forEach(([a,b])=>{const e=cell[(y+b)*8+x+a];e.classList.add('gh');e.style.setProperty('--k',K[p.c])});drop(s.grid,p,x,y)[1].flat().forEach(k=>{cell[k].classList.add('ln');cell[k].style.setProperty('--k',K[p.c])})};
  function drag(e){
    const p=S[d.h],r=bd.getBoundingClientRect(),u=(r.width-8)/8,o=kit.stage.getBoundingClientRect(),L=e.clientX-p.wd*u/2,T=e.clientY-p.h*u-(e.pointerType==='mouse'?0:u*1.200);d.el.style.transform=`translate(${L-o.left}px,${T-o.top}px)`;
    /* snaps to the nearest place it fits, if one is close */
    const fx=(L-r.left-4)/u,fy=(T-r.top-4)/u;let best=.95,to=null;for(const[x,y]of spots(s.grid,p)){const q=Math.hypot(x-fx,y-fy);if(q<best){best=q;to=[x,y]}}
    if(String(to)!==String(d.to)){d.to=to;mark()}
  }
  slot.forEach((e,i)=>kit.on(e,'pointerdown',ev=>{if(d||s.hand[i]==null)return;ev.preventDefault();cell.forEach((c,k)=>{if(c.classList.contains('bye')&&!s.grid[k]){c.className='';c.style.setProperty('--k','')}});d={i,h:s.hand[i],id:ev.pointerId,to:null,el:piece(S[s.hand[i]],'fly')};kit.stage.querySelector('.fit').append(d.el);e.firstChild.style.visibility='hidden';drag(ev)}));
  kit.on(window,'pointermove',e=>{if(d?.id===e.pointerId)drag(e)});
  const letGo=ok=>e=>{if(d?.id!==e.pointerId)return;const g=d;if(ok)drag(e);const to=d.to;d.to=null;mark();d=null;g.el.remove();if(ok&&to)place(g.i,...to);else drawHand()};
  kit.on(window,'pointerup',letGo(true));kit.on(window,'pointercancel',letGo(false));
  if(s.grid){drawBoard();drawHand();hud();end()}else fresh();
}});
