/* Spikes, VERSION='1.0.9' */
App.add({id:'spikes',name:'Spikes',folder:'games',order:2,
theme:{bg:'#ffd9d2',ink:'#5b1022',soft:'#8f3a48',line:'#e79a95',card:'#fff0ed'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#ffd9d2"/><path d="M100 2 78 15l22 13zM100 28 78 41l22 13zM100 72 78 85l22 13zM0 40l22 13L0 66z" fill="#d4364f"/><circle cx="48" cy="58" r="17" fill="#5b1022"/><circle cx="54" cy="53" r="6.500" fill="#fff"/><circle cx="56" cy="53" r="3" fill="#5b1022"/><g fill="#5b1022"><circle cx="30" cy="78" r="4.500"/><circle cx="20" cy="88" r="3"/></g></svg>`,
note:s=>s?.best?`Best ${s.best}`:'',
open(kit){
  const s=kit.load({best:0,plays:0});
  const WORLD=[['#ffd9d2','#d4364f'],['#ffe7b0','#c77700'],['#d6efc9','#2d7a3a'],['#c9ecf2','#127a91'],['#d9dcff','#4450c8'],['#f3d5f5','#9a2fa5'],['#2b2140','#ff8fa3'],['#0f2d33','#ffd166']];
  const R=4.700,SP=11,DEEP=7.500,EDGE=7.500; /* everything is measured with the stage 100 wide */
  let H=150,b,score,mode='ready',walls,trail,bits,since=0,puff=0,next=0;
  const slots=()=>Math.floor((H-2*EDGE-4)/SP),top0=()=>(H-slots()*SP)/2;
  function reset(){b={x:50,y:H/2,vx:58,vy:0,px:50,py:H/2,tilt:0,sq:0,sqv:0};puff=0;score=0;walls=[{on:[],t:1},{on:[],t:1}];trail=[];bits=[];mode='ready';since=0;kit.card();paint();hud()}
  const hud=()=>kit.stats([['Best',s.best]]);
  const world=()=>WORLD[(score/5|0)%WORLD.length];
  const night=()=>(score/5|0)%WORLD.length>5;
  const paint=()=>kit.theme(night()?{bg:world()[0],ink:'#fff',soft:'#d6cfe6',line:'#6a5f86',card:'#3a2f55'}:{bg:world()[0]});
  /* It gets quicker and spikier for about the first 40 points, then holds there. */
  const pace=()=>58+12*Math.min(1,score/40);
  /* Every wall has a gap of three spaces that an unhurried run of taps can get to from where the ball is now:
     CLIMB is about three and a half taps a second, SINK leaves time to catch the fall again. */
  const CLIMB=44,SINK=62;
  function grow(side){
    const n=slots(),want=Math.min(1+Math.floor(score/4)+(Math.random()*2|0),Math.round(n*.62)),time=(100-2*R-DEEP)/pace();
    const ok=[...Array(n-2).keys()].filter(i=>{const d=top0()+(i+1.5)*SP-b.y;return d>-CLIMB*time&&d<SINK*time}),gap=ok.length?ok[Math.random()*ok.length|0]:Math.max(0,Math.min(n-3,Math.round((b.y-top0())/SP-1.5)));
    const free=[...Array(n).keys()].filter(i=>i<gap||i>gap+2);for(let i=free.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[free[i],free[j]]=[free[j],free[i]]}
    walls[side]={on:free.slice(0,want),t:0};walls[1-side]={...walls[1-side],out:true};
  }
  const near=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,k=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-k*dx,py-ay-k*dy)};
  function hit(){
    if(b.y<EDGE+R*.8||b.y>H-EDGE-R*.8)return true;
    const side=b.vx>0?1:0,w=walls[side];if(w.out)return false;
    for(const i of w.on){const y=top0()+i*SP,x=side?100:0,tip=side?100-DEEP:DEEP;if(Math.min(near(b.x,b.y,x,y+.8,tip,y+SP/2),near(b.x,b.y,x,y+SP-.8,tip,y+SP/2))<R*.82)return true}
    return false;
  }
  function die(){
    mode='over';since=0;s.plays++;const best=score>s.best;if(best)s.best=score;kit.save(s);hud();
    for(let i=0;i<16;i++){const a=i/16*6.283;bits.push({x:b.x,y:b.y,vx:Math.cos(a)*(30+Math.random()*50),vy:Math.sin(a)*(30+Math.random()*50),r:.8+Math.random()*1.600,t:0})}
  }
  function step(dt){
    since+=dt;b.px=b.x;b.py=b.y;
    /* the tap stretch is a small spring and the tilt eases, so neither ever jumps between frames */
    b.sqv-=(560*b.sq+20*b.sqv)*dt;b.sq+=b.sqv*dt;b.tilt+=(Math.max(-.38,Math.min(.5,b.vy/230))-b.tilt)*Math.min(1,dt*13);
    for(const w of walls)w.t=w.out?Math.max(0,w.t-dt*6):Math.min(1,w.t+dt*6);
    for(const p of bits){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt}bits=bits.filter(p=>p.t<.8);
    if(mode==='ready'){b.y=H/2+Math.sin(since*3.500)*2.500;b.tilt=0;return}
    if(mode!=='play')return;
    b.vy+=262*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(puff&&(next-=dt)<=0){trail.push({x:b.x,y:b.y+R*.7,r:.7+puff*.32,t:0});puff--;next=.05}
    if(hit())return die();
    if(b.x>100-R&&b.vx>0||b.x<R&&b.vx<0){score++;const side=b.vx>0?0:1;b.vx=(side?1:-1)*pace();b.x=side?R:100-R;grow(side);if(score%5===0)paint()}
  }
  function tap(){
    if(mode==='over'){if(since>.45)reset();return}
    if(mode==='ready'||mode==='paused')mode='play';
    b.vy=-84;b.sqv=5.500;puff=4;next=0;
  }
  let acc=0;
  const cv=kit.canvas((g,w,h,dt)=>{
    const u=w>h*.72?h*.72/100:w/100,ox=(w-100*u)/2,nh=h/u;if(Math.abs(nh-H)>.5){H=nh;if(b&&mode==='ready')b.y=H/2}if(!b)reset();
    acc+=dt;while(acc>1/120){step(1/120);acc-=1/120}
    /* draw between the last two steps: whole steps alone make the ball stutter, more so the faster it goes */
    const k=acc*120,bx=b.px+(b.x-b.px)*k,by=b.py+(b.y-b.py)*k;
    const[bg,fg]=world(),dark=night();
    g.save();g.translate(ox,0);g.scale(u,u);if(ox>1){g.beginPath();g.rect(0,0,100,H);g.clip()}
    g.fillStyle=fg;g.globalAlpha=.16;g.fillRect(0,0,100,H);g.globalAlpha=1;
    g.textAlign='center';g.textBaseline='middle';
    if(mode!=='ready'){g.globalAlpha=.28;g.font='800 52px Gabarito';g.fillText(score,50,H*.42);g.globalAlpha=1}
    const tri=(a,b2,c,d,e,f)=>{g.moveTo(a,b2);g.lineTo(c,d);g.lineTo(e,f);g.closePath()};
    g.beginPath();for(let x=0;x<9;x++){const a=x*100/9,m=100/9;tri(a+.4,0,a+m-.4,0,a+m/2,EDGE);tri(a+.4,H,a+m-.4,H,a+m/2,H-EDGE)}g.fill();
    walls.forEach((wl,side)=>{g.beginPath();for(const i of wl.on){const y=top0()+i*SP,d=DEEP*wl.t,x=side?100:0;tri(x,y+.8,x,y+SP-.8,side?100-d:d,y+SP/2)}g.fill()});
    const body=dark?'#fff':'#2a1020';g.fillStyle=body;
    for(const p of trail){p.t+=dt;g.globalAlpha=Math.max(0,.55-p.t);g.beginPath();g.arc(p.x,p.y,Math.max(.1,p.r*(1-p.t/.45)),0,7);g.fill()}trail=trail.filter(p=>p.t<.45);g.globalAlpha=1;
    if(mode!=='over'){
      const f=b.vx>0?1:-1;g.save();g.translate(bx,by);g.scale(f*(1-b.sq*.8),1+b.sq);g.rotate(b.tilt);
      g.beginPath();g.arc(0,0,R,0,7);g.fill();g.fillStyle=dark?'#2b2140':'#fff';g.beginPath();g.arc(1.600,-1.300,1.900,0,7);g.fill();g.fillStyle=body;g.beginPath();g.arc(2.200,-1.300,.9,0,7);g.fill();g.restore()}
    for(const p of bits){g.globalAlpha=Math.max(0,1-p.t/.8);g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}g.globalAlpha=1;
    const say=(t,y,z)=>{g.fillStyle=dark?'#fff':'#2a1020';g.font=`800 ${z}px Gabarito`;g.fillText(t,50,y)};
    if(mode==='ready')say('Tap to jump',H*.66,7.500);if(mode==='paused')say('Tap to carry on',H*.66,7.500);
    if(mode==='over'&&since>.25){say(score===s.best&&score?'New best!':'Ouch',H*.6,10);say('Tap to go again',H*.68,6.500)}
    g.restore();return true;
  });
  cv.kick();
  kit.on(kit.stage,'pointerdown',e=>{e.preventDefault();if(b)tap()});
  kit.on(window,'keydown',e=>{if(e.key===' '&&!e.repeat){e.preventDefault();tap()}});
  return{hide(){if(mode==='play')mode='paused'}};
}});
