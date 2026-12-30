/* Hexes, VERSION='1.0.9' */
App.add({id:'hexes',name:'Hexes',folder:'games',order:7,
theme:{bg:'#dcefd6',ink:'#143a20',soft:'#47684f',line:'#a9cba4',card:'#f7fdf4'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#dcefd6"/><g stroke-linejoin="round" stroke-width="5"><path d="m31 60 20 9v14l-20 9-20-9V69z" fill="#1d5cb0" stroke="#1d5cb0"/><path d="m31 53 20 9v13l-20 9-20-9V62z" fill="#2f7de1" stroke="#2f7de1"/><path d="m69 60 20 9v14l-20 9-20-9V69z" fill="#b8740b" stroke="#b8740b"/><path d="m69 53 20 9v13l-20 9-20-9V62z" fill="#f5a524" stroke="#f5a524"/><path d="m50 32 20 9v14l-20 9-20-9V41z" fill="#a82a38" stroke="#a82a38"/><path d="m50 23 20 9v14l-20 9-20-9V32z" fill="#c93746" stroke="#c93746"/><path d="m50 14 20 9v13l-20 9-20-9V23z" fill="#ea5160" stroke="#ea5160"/></g></svg>`,
note:s=>s?.best?`Best ${s.best.toLocaleString('en-NZ')}`:'',
open(kit){
  /* tile colours: top, side */
  const K=[['#ea5160','#b02c3a'],['#f5a524','#bb7409'],['#2f7de1','#1b57a6'],['#8b4fd0','#61309a'],['#2ba56d','#17734a'],['#f291c0','#c25a8d'],['#4a3b34','#251b17']];
  const FULL=10,SQ=.78; /* tiles that make a full stack, and how flat the board is drawn */
  const C=[];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(Math.abs(x+y)<3)C.push({q:x,r:y,x:1.732*(x+y/2),y:1.5*y});
  const NB=C.map(a=>C.flatMap((b,i)=>{const q=a.q-b.q,r=a.r-b.r;return(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2===1?[i]:[]}));
  let s=kit.load(null)||{best:0,score:0,cells:null,hand:[],past:[]};

  /* ---- rules ---- */
  const top=l=>l[l.length-1],run=l=>{let n=0;while(n<l.length&&l[l.length-1-n]===top(l))n++;return n},kinds=l=>l.filter((c,i)=>c!==l[i-1]).length;
  /* Touching stacks with the same top colour pour together, then a full colour clears. Repeats until nothing changes,
     and returns the list of moves for the screen to play back. */
  function settle(S,start){
    const ops=[],todo=[start];let got=0,chain=0;
    while(todo.length){
      const a=todo.shift();if(!S[a].length)continue;
      const c=top(S[a]),set=[a];for(const i of set)for(const j of NB[i])if(S[j].length&&top(S[j])===c&&!set.includes(j))set.push(j);
      if(set.length<2){const n=run(S[a]);if(n>=FULL){S[a].length-=n;chain++;const p=n*chain;got+=p;ops.push({k:'clear',a,n,p});todo.unshift(a)}continue}
      /* gather on the stack with the fewest colours, so the others uncover what is underneath */
      const to=set.reduce((x,y)=>kinds(S[y])<kinds(S[x])||kinds(S[y])===kinds(S[x])&&S[y].length>S[x].length?y:x);
      const tree=[[to,-1]];for(const[i]of tree)for(const j of NB[i])if(set.includes(j)&&!tree.some(t=>t[0]===j))tree.push([j,i]);
      for(const[i,p]of tree.slice(1).reverse()){const n=run(S[i]);S[i].length-=n;S[p].push(...Array(n).fill(c));ops.push({k:'move',a:i,b:p,n,c});todo.push(i)}
      todo.unshift(to);
    }
    return[ops,got];
  }
  const colours=()=>s.score<60?3:s.score<240?4:s.score<700?5:s.score<1600?6:7;
  function stack(){
    const n=colours(),k=Math.random()<.34?1:Math.random()<.75?2:3,l=[];let was=-1;
    for(let i=0;i<k;i++){let c;do c=Math.random()*n|0;while(c===was);was=c;l.push(...Array(k===1?2+(Math.random()*3|0):1+(Math.random()*3|0)).fill(c))}
    return l;
  }
  const deal=()=>[stack(),stack(),stack()],free=()=>s.cells.some(l=>!l.length);

  /* ---- playing ---- */
  const copy=l=>l.map(x=>x&&x.slice()),snap=()=>({cells:copy(s.cells),hand:copy(s.hand),score:s.score});
  const keep=()=>kit.save({...s,past:s.past.slice(-40)});
  const hud=()=>{kit.stats([['Score',s.score],['Best',s.best]]);kit.tools([['Undo','undo',undo,!s.past.length],['New game','again',fresh]])};
  let V=[],ops=[],now=null,fly=[],pops=[],drag=null,back=null,born=0; /* V is what is on screen while the moves play */
  function show(){V=copy(s.cells);ops=[];now=null;fly=[];pops=[];drag=back=null;kit.card();hud();cv.kick()}
  function undo(){const p=s.past.pop();if(!p)return;Object.assign(s,p);keep();show()}
  function fresh(){if(s.cells)s.past.push(snap());s.cells=C.map(()=>[]);s.score=0;s.hand=deal();born=1;keep();show()}
  function place(i,c){
    s.past.push(snap());if(s.past.length>80)s.past.shift();
    const l=s.hand[i];s.hand[i]=null;s.cells[c]=l.slice();ops.push({k:'put',a:c,l});
    const[o,got]=settle(s.cells,c);ops.push(...o);s.score+=got;s.best=Math.max(s.best,s.score);
    if(s.hand.every(h=>!h)){s.hand=deal();born=1}
    keep();hud();
  }
  const over=()=>{if(!free())kit.card('No space left',`You scored ${s.score.toLocaleString('en-NZ')}.`,[['Undo',undo],['New game',fresh]])};

  /* ---- drawing, measured in hexagon radiuses ---- */
  let R=40,ox=0,oy=0,hy=0;
  const rise=n=>1.7*(1-Math.exp(-n/12.500)); /* tall stacks bunch up, so they don't hide the row behind */
  const at=i=>[ox+C[i].x*R,oy+C[i].y*R*SQ],hand=i=>[ox+(i-1)*2.500*R,hy];
  const hex=(g,x,y,r,f=1)=>{g.beginPath();for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*SQ*f)}g.closePath()};
  const LIP=.1;
  function tile(g,x,y,c,z=1,f=1){
    const r=.84*z*R;g.lineWidth=.13*z*R;g.fillStyle=g.strokeStyle=K[c][1];hex(g,x,y,r,f);g.fill();g.stroke();
    g.fillStyle=g.strokeStyle=K[c][0];hex(g,x,y-LIP*R,r,f);g.fill();g.stroke();
  }
  function pile(g,x,y,l,z=1,label=true){
    l.forEach((c,i)=>tile(g,x,y-rise(i)*R*z,c,z));
    if(label&&l.length){g.fillStyle='#fff';g.font=`800 ${.56*R*z}px Gabarito`;g.fillText(run(l),x,y-(rise(l.length-1)*z+LIP)*R+R*.03)}
  }
  const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
  function start(o){
    now=o;o.t=0;
    if(o.k==='put'){V[o.a]=o.l.slice();o.end=.09}
    if(o.k==='move'){V[o.a].length-=o.n;const h=V[o.a].length,m=V[o.b].length;for(let i=0;i<o.n;i++)fly.push({o,i,from:h+o.n-1-i,to:m+i});o.end=.24+.04*(o.n-1)}
    if(o.k==='clear'){o.end=.22+.035*(o.n-1)}
  }
  const cv=kit.canvas((g,w,h,dt)=>{
    R=Math.min((w-20)/8.900,(h-12)/11.400,62);ox=w/2;const all=11.200*R;oy=(h-all)/2+(1.500+4*SQ)*R;hy=(h+all)/2-1.050*R;
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    born=Math.max(0,born-dt*4);
    /* play the moves back, quicker when more are waiting */
    if(!now&&ops.length)start(ops.shift());
    if(now){now.t+=dt*(1+ops.length*.06);
      if(now.t>=now.end){
        if(now.k==='move'){V[now.b].push(...Array(now.n).fill(now.c));fly=[]}
        if(now.k==='clear'){V[now.a].length-=now.n;const[x,y]=at(now.a);pops.push({x,y:y-rise(V[now.a].length)*R,p:now.p,t:0})}
        now=null;if(ops.length)start(ops.shift());else over()}}
    if(!s.best){g.fillStyle='#47684f';g.font=`700 ${.46*R}px Gabarito`;g.fillText('Matching tops join up. Ten in a stack clears.',ox,oy-(1.500+4*SQ)*R+.1*R,w-24)}
    const aim=drag?.to??-1;
    C.forEach((_,i)=>{const[x,y]=at(i);g.fillStyle=i===aim?'#fff':'#c2dfba';hex(g,x,y,.93*R);g.fill();if(i===aim){g.strokeStyle='#2ba56d';g.lineWidth=.09*R;g.stroke()}});
    C.forEach((_,i)=>{ /* already in order from the back row to the front */
      const l=V[i];if(!l.length)return;const[x,y]=at(i);
      if(now?.k==='clear'&&now.a===i){const m=l.length-now.n;l.forEach((c,j)=>{const t=j<m?0:Math.max(0,Math.min(1,(now.t-(l.length-1-j)*.035)/.2));if(t<1)tile(g,x,y-(rise(j)+t*.5)*R,c,1-t*t)})}
      else if(now?.k==='move'&&(now.a===i||now.b===i))pile(g,x,y,l,1,false);
      else if(now?.k==='put'&&now.a===i)pile(g,x,y-(1-now.t/now.end)*.25*R,l);
      else pile(g,x,y,l);
    });
    for(const f of fly){ /* each tile flips over the edge it shares with its new stack */
      const t=Math.max(0,Math.min(1,(now.t-f.i*.04)/.24)),e=ease(t),[ax,ay]=at(f.o.a),[bx,by]=at(f.o.b),y0=ay-rise(f.from)*R,y1=by-rise(f.to)*R;
      f.y=y0+(y1-y0)*e-Math.sin(t*Math.PI)*.75*R;f.x=ax+(bx-ax)*e;f.f=Math.max(.12,Math.abs(Math.cos(t*Math.PI)));f.t=t}
    for(const f of[...fly].sort((a,b)=>(a.t<.5)-(b.t<.5)||(a.t<.5?b.i-a.i:a.i-b.i)))tile(g,f.x,f.y,f.o.c,1,f.f);
    s.hand.forEach((l,i)=>{const[x,y]=hand(i);g.fillStyle='#cbe5c4';g.beginPath();g.ellipse(x,y+.06*R,.95*R,.95*R*SQ,0,0,7);g.fill();if(!l||drag?.i===i||back?.i===i)return;pile(g,x,y+born*born*2*R,l)});
    if(back){back.t+=dt*7;const[x,y]=hand(back.i),e=Math.min(1,back.t);if(s.hand[back.i])pile(g,back.x+(x-back.x)*e,back.y+(y-back.y)*e,s.hand[back.i]);if(e>=1)back=null}
    if(drag){g.globalAlpha=.18;g.fillStyle='#143a20';hex(g,drag.x,drag.y+.25*R,.9*R);g.fill();g.globalAlpha=1;pile(g,drag.x,drag.y,s.hand[drag.i],1.04)}
    for(const p of pops){p.t+=dt;g.globalAlpha=Math.min(1,3*(1-p.t));g.font=`800 ${.95*R}px Gabarito`;g.lineWidth=.22*R;g.strokeStyle='#dcefd6';g.fillStyle='#143a20';const y=p.y-(.3+p.t*.9)*R;g.strokeText('+'+p.p,p.x,y);g.fillText('+'+p.p,p.x,y);g.globalAlpha=1}pops=pops.filter(p=>p.t<1);
    return!!(now||ops.length||pops.length||back||born);
  });
  function move(e){
    const[x,y]=cv.at(e);drag.x=x;drag.y=y-(e.pointerType==='mouse'?0:1.150*R);let best=1.050,to=null;
    C.forEach((_,i)=>{if(s.cells[i].length)return;const[a,b]=at(i),d=Math.hypot(a-drag.x,(b-drag.y)/SQ)/R;if(d<best){best=d;to=i}});drag.to=to;cv.kick();
  }
  kit.on(kit.stage,'pointerdown',e=>{
    if(drag)return;const[x,y]=cv.at(e);let i=-1,d=1.400*R;for(let k=0;k<3;k++){const q=Math.abs(hand(k)[0]-x);if(s.hand[k]&&q<d&&y>hy-2.100*R){d=q;i=k}}
    if(i<0)return;e.preventDefault();back=null;drag={i,id:e.pointerId,to:null};move(e)});
  kit.on(window,'pointermove',e=>{if(drag?.id===e.pointerId)move(e)});
  const end=ok=>e=>{if(drag?.id!==e.pointerId)return;if(ok)move(e);const d=drag;drag=null;if(ok&&d.to!=null)place(d.i,d.to);else back={i:d.i,x:d.x,y:d.y,t:0};cv.kick()};
  kit.on(window,'pointerup',end(true));kit.on(window,'pointercancel',end(false));
  if(s.cells){show();over()}else fresh();
}});
