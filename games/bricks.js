/* Bricks, VERSION='1.0.9' */
App.add({id:'bricks',name:'Bricks',folder:'games',order:10,
theme:{bg:'#c4e8e4',ink:'#0c3b45',soft:'#3d6a72',line:'#8dc3c2',card:'#f0fbf9'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#c4e8e4"/><rect x="10" y="12" width="24" height="24" rx="6" fill="#7a2f8f"/><rect x="38" y="12" width="24" height="24" rx="6" fill="#d93a6a"/><rect x="66" y="12" width="24" height="24" rx="6" fill="#ffb938"/><rect x="10" y="40" width="24" height="24" rx="6" fill="#f2743a"/><g fill="#0c3b45"><circle cx="30" cy="90" r="5"/><circle cx="40" cy="78" r="5"/><circle cx="50" cy="66" r="5"/><circle cx="60" cy="54" r="5"/><circle cx="72" cy="50" r="5"/><circle cx="82" cy="62" r="5"/></g></svg>`,
note:s=>s?.best?`Best round ${s.best}`:'',
open(kit){
  /* one brick space is 1 wide; the box is COLS by ROWS with y going down. The floor is y=ROWS. */
  const COLS=7,ROWS=10,R=.13,FLOOR=ROWS-R,SPEED=12.500,GAP=.075;
  const HEAT=[['#ffd257','#4a3200'],['#ffab3d','#4a2500'],['#f2743a','#fff'],['#d93a6a','#fff'],['#a93391','#fff'],['#6a2c91','#fff']];
  let s=kit.load(null)||{best:0,round:0,balls:1,x:COLS/2,items:null,past:[]};
  let items=[],grid=[],B=[],bits=[],beams=[],mode='aim',aim=null,left=0,next=0,flown=0,home=null,got=0,slide=1,geo,drawn=0;

  const pack=()=>items.map(i=>[i.c,i.r,i.k,i.n]);
  const index=()=>{grid=Array.from({length:ROWS+1},()=>Array(COLS).fill(null));for(const i of items)grid[i.r][i.c]=i};
  const snap=()=>({items:pack(),round:s.round,balls:s.balls,x:s.x});
  /* saved between shots only, so leaving mid-shot just gives the shot back */
  const keep=()=>kit.save({...s,past:s.past.slice(-25)});
  const hud=()=>{kit.stats([['Round',s.round],['Best',s.best]]);kit.tools([['Undo','undo',undo,!s.past.length],['Recall','next',recall,mode!=='fly'],['New','again',fresh]])};
  function show(){items=s.items.map(([c,r,k,n])=>({c,r,k,n,hit:0}));index();B=[];bits=[];beams=[];mode='aim';aim=null;got=0;slide=1;kit.card();hud();cv.kick();if(lost())finish()}
  function undo(){const p=s.past.pop();if(!p)return;Object.assign(s,p);show();keep()}
  function fresh(){if(s.items&&s.round>1)s.past.push(snap());s.round=0;s.balls=1;s.x=COLS/2;items=[];s.items=[];mode='aim';kit.card();descend()}
  const lost=()=>items.some(i=>i.k==='b'&&i.r>=ROWS-1);
  function finish(){mode='over';hud();kit.card('They reached the floor',`You got to round ${s.round}.`,[['Undo',undo],['New game',fresh]])}
  /* everything moves down one and a new row comes in, always with an extra ball in it */
  function descend(){
    s.round++;s.best=Math.max(s.best,s.round);items=items.filter(i=>!i.used);for(const i of items)i.r++;items=items.filter(i=>i.k==='b'||i.r<ROWS-1);
    const free=[...Array(COLS).keys()].sort(()=>Math.random()-.5),many=Math.min(COLS-2,2+(Math.random()*3|0)+(s.round>15?1:0));
    items.push({c:free.pop(),r:1,k:'+',n:0,hit:0});if(s.round>3&&Math.random()<.28)items.push({c:free.pop(),r:1,k:Math.random()<.5?'h':'v',n:0,hit:0});
    for(let i=0;i<many&&free.length;i++)items.push({c:free.pop(),r:1,k:'b',n:s.round*(s.round>5&&Math.random()<.16?2:1),hit:0});
    index();s.items=pack();mode='aim';slide=0;keep();hud();if(lost())finish();cv.kick();
  }

  /* ---- balls ---- */
  /* moves a ball a short way and bounces it off the first thing it meets; gives back the brick, true for a wall, or null */
  function go(b,d){
    b.x+=b.vx*d;b.y+=b.vy*d;let met=null;
    if(b.x<R){b.x=2*R-b.x;b.vx=Math.abs(b.vx);met=true}else if(b.x>COLS-R){b.x=2*(COLS-R)-b.x;b.vx=-Math.abs(b.vx);met=true}
    if(b.y<R){b.y=2*R-b.y;b.vy=Math.abs(b.vy);met=true}
    const cx=Math.floor(b.x),cy=Math.floor(b.y);let best=R*R,hit=null,hx,hy;
    for(let r=Math.max(0,cy-1);r<=cy+1&&r<=ROWS;r++)for(let c=Math.max(0,cx-1);c<=cx+1&&c<COLS;c++){const i=grid[r][c];if(i?.k!=='b')continue;
      const nx=Math.max(c+.03,Math.min(c+.97,b.x)),ny=Math.max(r+.03,Math.min(r+.97,b.y)),dx=b.x-nx,dy=b.y-ny,q=dx*dx+dy*dy;if(q<best){best=q;hit=i;hx=dx;hy=dy}}
    if(hit){
      if(!hx&&!hy){b.x-=b.vx*d;b.y-=b.vy*d;hx=b.x-hit.c-.5;hy=b.y-hit.r-.5}
      if(Math.abs(hx)>Math.abs(hy)){b.vx=Math.sign(hx)*Math.abs(b.vx);b.x=hit.c+(hx>0?.97+R:.03-R)}else{b.vy=Math.sign(hy)*Math.abs(b.vy);b.y=hit.r+(hy>0?.97+R:.03-R)}
      return hit}
    return met;
  }
  function hurt(i){
    if(i.n<=0)return;i.n--;i.hit=1;if(i.n)return;grid[i.r][i.c]=null;items.splice(items.indexOf(i),1);const col=heat(1)[0];
    for(let k=0;k<9;k++)bits.push({x:i.c+.2+.3*(k%3),y:i.r+.2+.3*(k/3|0),vx:(k%3-1)*2.400+Math.random()-.5,vy:-1-Math.random()*3+(k/3|0),a:Math.random()*3,w:Math.random()*14-7,z:.13+Math.random()*.1,t:0,col:i.col||col});
  }
  function fire(){
    if(!aim||mode!=='aim')return;s.past.push(snap());if(s.past.length>50)s.past.shift();
    mode='fly';left=s.balls;next=0;flown=0;home=null;got=0;B=[];s.dir=null;shot=[aim.vx,aim.vy];aim=null;hud();cv.kick();
  }
  let shot;
  function recall(){if(mode!=='fly')return;left=0;for(const b of B)if(!b.back)b.fast=true;if(!B.length)land();cv.kick()}
  function land(){s.x=home??s.x;s.balls+=got;B=[];descend()}
  function step(dt){
    flown+=dt;if(flown>45)recall();
    next-=dt;while(left&&next<=0){left--;next+=GAP;B.push({x:s.x,y:FLOOR,px:s.x,py:FLOOR,vx:shot[0],vy:shot[1]})}
    for(const b of B){b.px=b.x;b.py=b.y;
      if(b.back){b.x+=(home-b.x)*Math.min(1,dt*14);if(Math.abs(b.x-home)<.02)b.done=true;continue}
      if(b.fast){b.y+=30*dt;if(b.y>=FLOOR){b.y=FLOOR;b.back=true;home??=b.x}continue}
      const n=Math.ceil(SPEED*dt/.06),d=SPEED*dt/n;
      for(let k=0;k<n;k++){
        const m=go(b,d);if(m&&m!==true)hurt(m);
        if(m&&Math.abs(b.vy)<.07){const y=b.vy<0?-1:1;b.vy=y*.07;b.vx=Math.sign(b.vx||1)*Math.sqrt(1-.0049)} /* never gets stuck going side to side */
        const i=grid[Math.max(0,Math.floor(b.y))]?.[Math.max(0,Math.min(COLS-1,Math.floor(b.x)))];
        if(i&&i.k!=='b'&&Math.hypot(b.x-i.c-.5,b.y-i.r-.5)<.36){
          if(i.k==='+'){got++;grid[i.r][i.c]=null;items.splice(items.indexOf(i),1);beams.push({k:'+',c:i.c,r:i.r,t:0})}
          else if(b.zap!==i){b.zap=i;i.used=true;i.hit=1;beams=beams.filter(q=>q.i!==i);beams.push({k:i.k,c:i.c,r:i.r,t:0,i});for(const o of items.filter(o=>o.k==='b'&&(i.k==='h'?o.r===i.r:o.c===i.c)))hurt(o)}
        }else if(b.zap&&i!==b.zap)b.zap=null;
        if(b.y>=FLOOR&&b.vy>0){b.y=FLOOR;b.back=true;home??=Math.max(R,Math.min(COLS-R,b.x));break}
      }}
    B=B.filter(b=>!b.done);if(!left&&!B.length)land();
  }

  /* ---- drawing ---- */
  const heat=n=>HEAT[Math.min(HEAT.length-1,Math.floor(HEAT.length*.86*Math.min(1.200,(n-1)/Math.max(5,s.round))))];
  let acc=0;
  const cv=kit.canvas((g,w,h,dt)=>{
    if(!s.items)return;
    /* long shots speed up by themselves */
    const pace=mode==='fly'?1+Math.max(0,Math.min(2,(flown-4)/7)):1;acc+=dt*pace;while(acc>=1/60){acc-=1/60;if(mode==='fly')step(1/60)}
    const k=mode==='fly'?acc*60:1;slide=Math.min(1,slide+dt*6);
    const u=Math.min((w-24)/COLS,(h-40)/ROWS,64),ox=(w-COLS*u)/2,oy=Math.max(4,(h-34-ROWS*u)/2);geo={u,ox,oy};
    g.save();g.translate(ox,oy);g.scale(u,u);
    g.fillStyle='#dcf4f0';g.beginPath();g.roundRect(-.1,-.1,COLS+.2,ROWS+.2,.24);g.fill();
    g.textAlign='center';g.textBaseline='middle';const lift=1-(1-slide)**3;
    for(const i of items){const x=i.c+.5,y=i.r+.5-(1-lift);i.hit=Math.max(0,i.hit-dt*7);
      if(i.k==='b'){const[bg,ink]=heat(i.n);i.col=bg;const z=.94-i.hit*.09;g.globalAlpha=i.r===1?lift:1;g.fillStyle=bg;g.beginPath();g.roundRect(x-z/2,y-z/2,z,z,.2);g.fill();if(i.hit){g.fillStyle='#fff';g.globalAlpha*=i.hit*.5;g.fill();g.globalAlpha=1}
        g.fillStyle=ink;g.font=`800 ${i.n>999?.32:i.n>99?.38:.46}px Gabarito`;g.fillText(i.n,x,y+.02);g.globalAlpha=1}
      else{g.globalAlpha=i.used?.45:1;g.strokeStyle='#0c3b45';g.lineWidth=.07;g.lineCap=g.lineJoin='round';g.beginPath();
        if(i.k==='+'){g.arc(x,y,.27,0,7);g.moveTo(x-.11,y);g.lineTo(x+.11,y);g.moveTo(x,y-.11);g.lineTo(x,y+.11)}
        else{g.save();g.translate(x,y);if(i.k==='v')g.rotate(Math.PI/2);g.moveTo(-.3,0);g.lineTo(.3,0);g.moveTo(-.18,-.12);g.lineTo(-.3,0);g.lineTo(-.18,.12);g.moveTo(.18,-.12);g.lineTo(.3,0);g.lineTo(.18,.12);g.restore()}
        g.stroke();g.globalAlpha=1}}
    for(const b of beams){b.t+=dt;const e=b.t/.32;g.globalAlpha=Math.max(0,1-e);g.fillStyle='#fff';g.strokeStyle='#0c3b45';const z=.34*(1-e);if(b.k==='h')g.fillRect(0,b.r+.5-z/2,COLS,z);else if(b.k==='v')g.fillRect(b.c+.5-z/2,0,z,ROWS);else{g.lineWidth=.08*(1-e)+.01;g.beginPath();g.arc(b.c+.5,b.r+.5,.27+e*.35,0,7);g.stroke()}}beams=beams.filter(b=>b.t<.32);
    for(const p of bits){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=17*dt;g.globalAlpha=Math.max(0,1-p.t/.6);g.fillStyle=p.col;g.save();g.translate(p.x,p.y);g.rotate(p.a+p.w*p.t);g.fillRect(-p.z/2,-p.z/2,p.z,p.z);g.restore()}bits=bits.filter(p=>p.t<.6);g.globalAlpha=1;
    g.fillStyle='#0c3b45';const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    if(aim){const b={x:s.x,y:FLOOR,vx:aim.vx,vy:aim.vy};let turns=0,run=0;for(let q=0;q<900&&run<1.900;q++){if(q%7===0&&q){g.globalAlpha=turns?.5*(1-run/1.900):.75;dot(b.x,b.y,turns?.055:.065)}if(turns)run+=.05;if(go(b,.05))turns++;if(b.y>FLOOR)break}g.globalAlpha=1}
    for(const b of B)dot(b.px+(b.x-b.px)*k,b.py+(b.y-b.py)*k,R);
    const wait=mode==='fly'?left:s.balls;if(wait||mode==='aim')dot(s.x,FLOOR,R);if(mode==='fly'&&home!=null)dot(home,FLOOR,R);
    g.font='800 .36px Gabarito';if(wait)g.fillText('x'+wait,Math.max(.4,Math.min(COLS-.4,s.x)),ROWS+.36);
    if(s.round===1&&mode==='aim'&&!aim){g.font='700 .4px Gabarito';g.fillText('Drag to aim, let go to fire',COLS/2,ROWS*.62)}
    g.restore();
    return mode==='fly'||slide<1||bits.length>0||beams.length>0||items.some(i=>i.hit>0);
  });
  let id=null;
  const point=e=>{const p=cv.at(e),x=(p[0]-geo.ox)/geo.u-s.x,y=(p[1]-geo.oy)/geo.u-FLOOR;if(y>-.3)aim=null;else{const t=Math.max(-1.430,Math.min(1.430,Math.atan2(x,-y)));aim={vx:Math.sin(t),vy:-Math.cos(t)}}cv.kick()};
  kit.on(kit.stage,'pointerdown',e=>{if(mode!=='aim'||id!==null||e.target!==cv.el||!geo)return;e.preventDefault();id=e.pointerId;point(e)});
  kit.on(window,'pointermove',e=>{if(e.pointerId===id&&mode==='aim')point(e)});
  kit.on(window,'pointerup',e=>{if(e.pointerId!==id)return;id=null;if(mode==='aim')fire()});
  kit.on(window,'pointercancel',e=>{if(e.pointerId===id){id=null;aim=null;cv.kick()}});
  if(s.items)show();else fresh();
  kit.stage._t={get s(){return s},get mode(){return mode},get items(){return items},get B(){return B},get geo(){return geo},
    /* plays a whole shot at once, for testing */
    shoot(t){aim={vx:Math.sin(t),vy:-Math.cos(t)};fire();const r=s.round;let n=0;while(mode==='fly'&&s.round===r&&n++<6000)step(1/60);return n},try(t){const b={x:s.x,y:FLOOR,vx:Math.sin(t),vy:-Math.cos(t)};let n=0;for(let q=0;q<700;q++){const m=go(b,.06);if(m&&m!==true)n+=1+m.r*.6;if(b.y>FLOOR&&b.vy>0)break}return n}};
}});
