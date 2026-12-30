/* Drop, VERSION='1.0.9' */
App.add({id:'drop',name:'Drop',folder:'games',order:8,
theme:{bg:'#ffdc5e',ink:'#432c00',soft:'#6f5310',line:'#d9ae1f',card:'#fff8dd'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#ffdc5e"/><path d="M10 34v56h80V34" fill="#fff6d2"/><path d="M50 6v22" stroke="#432c00" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/><circle cx="34" cy="66" r="23" fill="#e8503a"/><path d="M12 60a23 23 0 0 1 43-3z" fill="#fff" opacity=".85"/><circle cx="72" cy="73" r="16" fill="#2a78d6"/><circle cx="72" cy="73" r="7" fill="#fff" opacity=".85"/><circle cx="67" cy="46" r="11" fill="#23a06b"/><path d="M10 34v56h80V34" fill="none" stroke="#432c00" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
note:s=>s?.best?`Best ${s.best.toLocaleString('en-NZ')}`:'',
open(kit){
  /* the tray is 100 wide and DEEP tall, with y going down from its rim */
  const DEEP=120,HOLD=-15,TOP=-41;
  const BALL=[[3.600,'#d6337c'],[4.900,'#23a06b'],[6.400,'#2a78d6'],[7.900,'#f07f1b'],[9.700,'#8446cc'],[11.700,'#e8503a'],[13.900,'#12a3b4'],[16.400,'#b0306a'],[19.200,'#4a9c2d'],[22.300,'#3949c6'],[26,'#2b2320']];
  const LAST=BALL.length-1,rad=k=>BALL[k][0],mass=k=>rad(k)**1.600;
  let s=kit.load(null)||{best:0,score:0,balls:null,now:0,next:0,past:[]};
  let B=[],fx=[],aim=50,held=50,wait=0,over=false,holding=false,want=false,calm=0,warn=0;

  const pick=()=>[0,0,0,1,1,1,2,2,3,4][Math.random()*10|0];
  const make=(x,y,k,o)=>({x,y,k,a:0,vx:0,vy:0,w:0,z:1,high:0,ox:x,oy:y,oa:0,...o});
  const pack=()=>B.map(b=>[+b.x.toFixed(2),+b.y.toFixed(2),+b.a.toFixed(2),b.k]);
  const keep=()=>{s.balls=pack();kit.save({...s,past:s.past.slice(-25)})};
  const hud=()=>{kit.stats([['Score',s.score],['Best',s.best]]);kit.tools([['Undo','undo',undo,!s.past.length],['New game','again',fresh]])};
  const snap=()=>({balls:pack(),score:s.score,now:s.now,next:s.next});
  function show(){B=s.balls.map(([x,y,a,k])=>make(x,y,k,{a,oa:a}));fx=[];over=want=holding=false;wait=warn=calm=0;kit.card();hud();cv.kick()}
  function undo(){const p=s.past.pop();if(!p)return;Object.assign(s,p);show();keep()}
  function fresh(){if(B.length)s.past.push(snap());s.score=0;s.balls=[];s.now=pick();s.next=pick();show();keep()}
  const clampX=x=>Math.max(rad(s.now)+.3,Math.min(99.700-rad(s.now),x));
  function drop(){
    want=false;if(over||!s.balls)return;if(wait>0){want=true;return}
    s.past.push(snap());if(s.past.length>50)s.past.shift();
    held=clampX(aim);B.push(make(held+(Math.random()-.5)*.1,HOLD,s.now,{vy:40}));s.now=s.next;s.next=pick();wait=.42;calm=0;keep();hud();
  }

  /* ---- physics: many small steps, each one moving balls apart and then reading their speed back from where they ended up ---- */
  const SUB=8;
  function step(dt){
    const h=dt/SUB;for(const b of B){b.ox=b.x;b.oy=b.y;b.oa=b.a}
    for(let q=0;q<SUB;q++){
      for(const b of B){b.z=Math.min(1,b.z+h*5);b.r=rad(b.k)*b.z;b.m=1/mass(b.k);b.vy+=300*h;b.px=b.x;b.py=b.y;b.pa=b.a;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}
      const push=150*h; /* overlaps are eased apart, never flung */
      for(let i=0;i<B.length;i++){const p=B[i];
        for(let j=i+1;j<B.length;j++){const o=B[j],dx=o.x-p.x,dy=o.y-p.y,rr=p.r+o.r;if(dx>rr||dx<-rr||dy>rr||dy<-rr)continue;const d2=dx*dx+dy*dy;if(d2>=rr*rr)continue;
          if(p.k===o.k&&!p.gone&&!o.gone){p.gone=o;o.gone=p;continue}if(p.gone||o.gone)continue;
          const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d,W=p.m+o.m,l=Math.min(rr-d,push)/W;p.x-=nx*l*p.m;p.y-=ny*l*p.m;o.x+=nx*l*o.m;o.y+=ny*l*o.m;
          const slip=(p.x-p.px-o.x+o.px)*-ny+(p.y-p.py-o.y+o.py)*nx+p.r*(p.a-p.pa)+o.r*(o.a-o.pa),f=Math.max(-.22*l,Math.min(.22*l,slip/(3*W)));
          p.x+=ny*f*p.m;p.y-=nx*f*p.m;o.x-=ny*f*o.m;o.y+=nx*f*o.m;p.a-=2*f*p.m/p.r;o.a-=2*f*o.m/o.r}
        wall(p,p.x-p.r,-1,0);wall(p,100-p.r-p.x,1,0);wall(p,DEEP-p.r-p.y,0,1)}
      for(const b of B){b.vx=(b.x-b.px)/h;b.vy=(b.y-b.py)/h;b.w=(b.a-b.pa)/h;const v=Math.hypot(b.vx,b.vy),k=v<1.500?.97:v>290?290/v:.9995;b.vx*=k;b.vy*=k;b.w*=v<1.500?.97:.999}
      merge();
    }
  }
  /* gap is how far the ball is from the surface, (nx,ny) points into it */
  function wall(b,gap,nx,ny){
    if(gap>=0)return;b.x+=nx*gap;b.y+=ny*gap;
    const slip=(b.x-b.px)*-ny+(b.y-b.py)*nx+b.r*(b.a-b.pa),f=Math.max(.3*gap,Math.min(-.3*gap,slip/3));b.x+=ny*f;b.y-=nx*f;b.a-=2*f/b.r;
  }
  function merge(){
    if(!B.some(b=>b.gone))return;const add=[];
    for(const b of B){const o=b.gone;if(!o||b.done)continue;b.done=o.done=true;
      const x=(b.x+o.x)/2,y=(b.y+o.y)/2,k=b.k+1;s.score+=k*(k+1)/2;s.best=Math.max(s.best,s.score);fx.push({x,y,k:Math.min(k,LAST),t:0});
      if(b.k<LAST)add.push(make(x,y,k,{z:rad(b.k)/rad(k),r:rad(b.k),vx:(b.vx+o.vx)/2,vy:(b.vy+o.vy)/2,a:b.a,oa:b.a,w:(b.w+o.w)/2}))}
    B=B.filter(b=>!b.gone).concat(add);dirty=true;
  }
  let dirty=false;
  function rules(dt){
    wait=Math.max(0,wait-dt);if(want&&!wait)drop();
    let move=0;warn=0;
    for(const b of B){const v=Math.hypot(b.vx,b.vy);move=Math.max(move,v,b.z<1?9:0);
      b.high=b.y-b.r<0&&v<25?b.high+dt:0;warn=Math.max(warn,b.high)} /* resting above the rim, not just passing it */
    calm=move<.8?calm+dt:0;if(dirty){dirty=false;hud();keep()}
    if(warn>1.600&&!over){over=true;want=holding=false;keep();kit.later(()=>over&&kit.card('Over the top',`You scored ${s.score.toLocaleString('en-NZ')}.`,[['Undo',undo],['New game',fresh]]),350)}
  }

  /* ---- drawing ---- */
  const mark=['dot','band','ring','cap','cross','dot','two','ring','band','cross','star'];
  function ball(g,x,y,k,a,r=rad(k)){
    g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=BALL[k][1];g.fill();g.clip();g.rotate(a);g.scale(r,r);g.fillStyle=g.strokeStyle='#ffffffd9';g.lineWidth=.24;const m=mark[k];g.beginPath();
    if(m==='dot'){g.arc(0,0,.34,0,7);g.fill()}
    if(m==='band')g.fillRect(-1.100,-.2,2.200,.4);
    if(m==='ring'){g.arc(0,0,.52,0,7);g.stroke()}
    if(m==='cap'){g.arc(0,0,1.100,3.500,5.900);g.closePath();g.fill()}
    if(m==='cross'){g.fillRect(-1.100,-.13,2.200,.26);g.fillRect(-.13,-1.100,.26,2.200)}
    if(m==='two'){g.fillRect(-1.100,-.5,2.200,.28);g.fillRect(-1.100,.22,2.200,.28)}
    if(m==='star'){for(let i=0;i<10;i++){const q=i*Math.PI/5,z=i%2?.3:.7;g.lineTo(Math.sin(q)*z,-Math.cos(q)*z)}g.closePath();g.fillStyle='#ffdc5e';g.fill()}
    g.restore();
  }
  let acc=0;
  const cv=kit.canvas((g,w,h,dt)=>{
    acc+=dt;while(acc>1/60){acc-=1/60;step(1/60);rules(1/60)}
    const u=Math.min((w-24)/104,(h-14)/(DEEP-TOP+3)),t=acc*60;U=u;ox=w/2-50*u;oy=(h-(DEEP-TOP+3)*u)/2-TOP*u;
    held+=(clampX(aim)-held)*Math.min(1,dt*30);
    g.save();g.translate(ox,oy);g.scale(u,u);
    g.fillStyle='#fff6d2';g.fillRect(-1,0,102,DEEP+1);
    if(!over){g.strokeStyle='#432c00';g.globalAlpha=holding?.3:.14;g.lineWidth=.7;g.setLineDash([.1,3.200]);g.lineCap='round';g.beginPath();g.moveTo(held,HOLD);g.lineTo(held,DEEP);g.stroke();g.setLineDash([]);g.globalAlpha=1}
    if(warn>.25){g.strokeStyle='#c9281c';g.lineWidth=1;g.setLineDash([3,3]);g.beginPath();g.moveTo(1,0);g.lineTo(99,0);g.stroke();g.setLineDash([])}
    for(const b of B)ball(g,b.ox+(b.x-b.ox)*t,b.oy+(b.y-b.oy)*t,b.k,b.oa+(b.a-b.oa)*t,rad(b.k)*b.z);
    if(!s.best){g.fillStyle='#6f5310';g.font='700 5.800px Gabarito';g.textAlign='center';g.textBaseline='middle';g.fillText('Two the same make a bigger one',50,24)}
    for(const f of fx){f.t+=dt;const e=f.t/.35;g.globalAlpha=Math.max(0,.7*(1-e));g.strokeStyle=BALL[f.k][1];g.lineWidth=1.600*(1-e)+.1;g.beginPath();g.arc(f.x,f.y,rad(f.k)*(1+e*.45),0,7);g.stroke()}fx=fx.filter(f=>f.t<.35);g.globalAlpha=1;
    g.strokeStyle='#432c00';g.lineWidth=2.400;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-1.400,0);g.lineTo(-1.400,DEEP+1.400);g.lineTo(101.400,DEEP+1.400);g.lineTo(101.400,0);g.stroke();
    if(!over&&s.balls)ball(g,held,HOLD,s.now,0,rad(s.now)*Math.min(1,1-wait*1.800));
    g.fillStyle='#432c00';g.font='700 5.200px Gabarito';g.textAlign='right';g.textBaseline='middle';g.fillText('Next',84,TOP+8);ball(g,93,TOP+8,s.next,0,Math.min(6.500,rad(s.next)));
    g.restore();
    /* rests when everything has settled, to save the battery */
    return holding||want||wait>0||fx.length>0||Math.abs(held-clampX(aim))>.05||B.length>0&&calm<.6||warn>0&&!over;
  });
  let U=1,ox=0,oy=0,id=null;
  const point=e=>{aim=(cv.at(e)[0]-ox)/U;cv.kick()};
  kit.on(kit.stage,'pointerdown',e=>{if(over||id!==null)return;e.preventDefault();id=e.pointerId;holding=true;point(e)});
  kit.on(window,'pointermove',e=>{if(e.pointerId===id)point(e)});
  const up=ok=>e=>{if(e.pointerId!==id)return;id=null;if(!holding)return;holding=false;if(ok){point(e);drop()}cv.kick()};
  kit.on(window,'pointerup',up(true));kit.on(window,'pointercancel',up(false));
  if(s.balls)show();else fresh();
  return{hide:keep,close:keep};
}});
