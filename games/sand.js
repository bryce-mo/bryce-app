/* Sand, VERSION='1.0.9' */
App.add({id:'sand',name:'Sand',folder:'games',order:9,
theme:{bg:'#43211d',ink:'#fff0dc',soft:'#dcb39c',line:'#7d4a3f',card:'#5a302a'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#43211d"/><path d="M0 100V80q18-14 38-6t36-2 26-6v34z" fill="#ff6f4e"/><path d="M0 81V68q14-9 30 0t34-6 36-6v11q-14 1-26 6t-36 2-38 6z" fill="#ffc94d"/><path d="M26 14h36v18h18v18H44V32H26z" fill="#2fc4b2"/><g fill="#2fc4b2"><circle cx="49" cy="56" r="2.600"/><circle cx="58" cy="54" r="2"/><circle cx="67" cy="57" r="2.600"/><circle cx="75" cy="53" r="2"/><circle cx="31" cy="38" r="2.600"/><circle cx="37" cy="45" r="2"/><circle cx="29" cy="50" r="2"/><circle cx="37" cy="54" r="2.400"/></g></svg>`,
note:s=>s?.best?`Best ${s.best.toLocaleString('en-NZ')}`:'',
open(kit){
  /* Everything is counted in grains. A block is C grains square and the box is W by H.
     A grain is colour + 8 * shade, and 0 is empty. */
  const C=12,W=96,H=126,LINE=24,N=W*H,ROLL=20,LOOSE=4;
  const INK=[null,[255,111,78],[255,201,77],[47,196,178],[238,226,205],[168,104,214]],SHADE=[.8,.92,1,1.090];
  const SHAPES=['11','1/1','111','1/1/1','11/11','10/11','01/11','11/10','11/01','010/111','111/010','10/11/10','01/11/01','110/011','011/110','100/111','111/001','11/10/10','01/01/11'].map(r=>{const m=r.split('/');return{w:m[0].length,h:m.length,at:m.flatMap((l,y)=>[...l].flatMap((v,x)=>v==='1'?[[x,y]]:[]))}});
  let s=kit.load(null)||{best:0,score:0,clears:0,sand:null,hand:[],past:[]};
  let a=new Uint8Array(N),end=new Float32Array(N),roll=new Uint8Array(N),now=0,ending=0,rest=false,tick=0,chain=0,over=false,held=null,fx=[],geo;
  const speck=()=>1+(Math.random()*3|0);

  /* saved as runs of each colour; the speckle is made up again */
  const pack=()=>{let o='',i=0;while(i<N){const c=end[i]?0:a[i]&7;let n=1;while(i+n<N&&(end[i+n]?0:a[i+n]&7)===c)n++;o+=c+n.toString(36)+' ';i+=n}return o.trim()};
  const unpack=t=>{a.fill(0);end.fill(0);roll.fill(0);ending=0;let i=0;for(const r of t.split(' ')){const c=+r[0],n=parseInt(r.slice(1),36);for(let k=0;k<n&&i<N;k++,i++)a[i]=c?c+8*speck():0}};
  const colours=()=>s.clears<8?3:s.clears<45?4:5;
  const deal=()=>{let h;do h=[0,1,2].map(()=>[Math.random()*SHAPES.length|0,1+(Math.random()*colours()|0)]);while(h[0][1]===h[1][1]&&h[1][1]===h[2][1]);return h};
  const snap=()=>({sand:pack(),hand:s.hand.slice(),score:s.score,clears:s.clears});
  const keep=()=>{s.sand=pack();kit.save({...s,past:s.past.slice(-20)})};
  const hud=()=>{kit.stats([['Score',s.score],['Best',s.best]]);kit.tools([['Undo','undo',undo,!s.past.length],['New game','again',fresh]])};
  function show(){unpack(s.sand);over=rest=false;held=null;fx=[];chain=0;pics.clear();kit.card();hud();cv.kick()}
  function undo(){const p=s.past.pop();if(!p)return;Object.assign(s,p);show();keep()}
  function fresh(){if(s.sand&&/[1-5]/.test(s.sand.replace(/\B\w+/g,'')))s.past.push(snap());s.score=s.clears=0;s.sand='0'+N.toString(36);s.hand=deal();show();keep()}

  /* ---- sand ----
     A grain rolls down gentle slopes only ROLL times before it sets, though it always tumbles off steep ones.
     Without that every block would run to both walls and clear by itself. */
  function fall(){
    let moved=false;tick++;
    for(let y=H-2;y>=0;y--){const flip=(tick+y)&1;
      for(let q=0;q<W;q++){const x=flip?q:W-1-q,i=y*W+x,v=a[i];if(!v||end[i])continue;
        let to=-1;const b=i+W;
        if(!a[b])to=b;
        else{let d=Math.random()<.5?1:-1;for(let k=0;k<2&&to<0;k++,d=-d){const x1=x+d;if(x1<0||x1>=W||a[i+d])continue;if(!a[b+d]&&(roll[i]||y+3<H&&!a[b+W+d]&&!a[b+2*W+d]))to=b+d;}}
        if(to>=0){roll[to]=to===b||!roll[i]?roll[i]:roll[i]-1;a[to]=v;a[i]=0;moved=true}}}
    return moved;
  }
  /* any colour that joins the left wall to the right wall goes, sweeping across from the left */
  const dist=new Int16Array(N),line=new Int32Array(N);
  function join(){
    let hit=false;dist.fill(-1);
    for(let sy=0;sy<H;sy++){const st=sy*W;if(!a[st]||end[st]||dist[st]>=0)continue;const c=a[st]&7;let n=0,far=false,sum=0;
      for(let y=0;y<H;y++){const i=y*W;if((a[i]&7)===c&&a[i]&&!end[i]&&dist[i]<0){dist[i]=0;line[n++]=i}}
      const own=flood(c,n);
      for(const g of own){if(!g.far)continue;hit=true;chain++;s.clears++;for(const i of g.l){end[i]=now+.12+Math.min(.75,dist[i]*.0042);ending++;sum+=i/W|0}
        const pts=Math.round(g.l.length/12)*chain;s.score+=pts;s.best=Math.max(s.best,s.score);fx.push({t:0,y:sum/g.l.length,s:'+'+pts.toLocaleString('en-NZ')+(chain>1?` x${chain}`:'')});sum=0}
    }
    return hit;
  }
  /* spreads from every left-wall grain of one colour, then splits the result into separate patches */
  function flood(c,n){
    for(let h=0;h<n;h++){const i=line[h],x=i%W,y=i/W|0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(dist[j]<0&&a[j]&&(a[j]&7)===c&&!end[j]){dist[j]=dist[i]+1;line[n++]=j}}}
    const all=line.slice(0,n),left=new Set(all),out=[];
    if(!all.some(i=>i%W===W-1))return out;
    for(const st of all){if(!left.delete(st))continue;const l=[st];let far=false;for(let h=0;h<l.length;h++){const i=l[h],x=i%W;if(x===W-1)far=true;for(let dy=-W;dy<=W;dy+=W)for(let dx=-1;dx<2;dx++)if(x+dx>=0&&x+dx<W&&left.delete(i+dy+dx))l.push(i+dy+dx)}out.push({l,far})}
    return out;
  }
  function run(dt){
    now+=dt;
    const some=ending;if(ending)for(let i=0;i<N;i++)if(end[i]&&end[i]<=now){end[i]=0;a[i]=0;ending--;rest=false}
    if(some&&!ending)for(let i=0;i<N;i++)if(a[i]&&roll[i]<LOOSE)roll[i]=LOOSE; /* a clear shakes the rest loose a little */
    if(rest)return;
    let m=false;for(let k=0;k<4;k++)m=fall()||m;
    if(!m||tick%12===0){if(join()){hud();return}}
    if(!m&&!ending){rest=true;chain=0;keep();hud();
      if(!over){for(let i=0;i<LINE*W;i++)if(a[i]){over=true;held=null;kit.card('Filled to the line',`You scored ${s.score.toLocaleString('en-NZ')}.`,[['Undo',undo],['New game',fresh]]);break}}}
  }

  /* ---- blocks ---- */
  const pics=new Map(); /* each block's speckle is made once, so it is the same in the hand, in the air and as it lands */
  function pic(k){
    if(pics.has(k))return pics.get(k);const[n,c]=s.hand[k],p=SHAPES[n],w=p.w*C,h=p.h*C,g=new Uint8Array(w*h),on=new Set(p.at.map(String));
    for(const[bx,by]of p.at)for(let y=0;y<C;y++)for(let x=0;x<C;x++){const edge=!x&&!on.has([bx-1,by]+'')||x===C-1&&!on.has([bx+1,by]+'')||!y&&!on.has([bx,by-1]+'')||y===C-1&&!on.has([bx,by+1]+'');g[(by*C+y)*w+bx*C+x]=c+8*(edge?0:speck())}
    const o={w,h,g,cv:paint(g,w,h)};pics.set(k,o);return o;
  }
  const RGB=new Uint32Array(64);INK.forEach((q,c)=>q&&SHADE.forEach((m,z)=>{const[r,g,b]=q.map(v=>Math.min(255,v*m)|0);RGB[c+8*z]=(255<<24|b<<16|g<<8|r)>>>0}));
  function paint(src,w,h,el=document.createElement('canvas')){
    if(el.width!==w||el.height!==h){el.width=w;el.height=h}const g=el.getContext('2d'),d=el._d||(el._d=g.createImageData(w,h)),p=new Uint32Array(d.data.buffer);
    for(let i=0;i<src.length;i++)p[i]=RGB[src[i]];if(src===a&&ending)for(let i=0;i<N;i++)if(end[i]){const z=end[i]-now;if(z<.13)p[i]=0xffffffff}
    g.putImageData(d,0,0);return el;
  }
  /* where the held block would land in the box: under the finger, or lifted clear of the sand */
  function aim(){
    const p=pic(held.k),x=Math.round(Math.max(0,Math.min(W-p.w,(held.x-geo.x)/geo.u-p.w/2)));let y=Math.round(Math.max(0,Math.min(H-p.h,(held.y-geo.y)/geo.u-p.h)));
    const hit=()=>{for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++)if(p.g[j*p.w+i]&&a[(y+j)*W+x+i])return true};while(y>0&&hit())y--;return{p,x,y};
  }
  function place(){const{p,x,y}=aim();land(held.k,p,x,y)}
  function land(n,p,x,y){
    s.past.push(snap());if(s.past.length>40)s.past.shift();
    for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){const v=p.g[j*p.w+i],k=(y+j)*W+x+i;if(v&&!a[k]){a[k]=v;roll[k]=ROLL}}
    s.hand[n]=null;pics.delete(n);if(s.hand.every(h=>!h))s.hand=deal();chain=0;rest=false;keep();hud();
  }

  const box=document.createElement('canvas');let acc=0;
  const cv=kit.canvas((g,w,h,dt)=>{
    if(!s.sand)return;acc+=dt;while(acc>=1/60){acc-=1/60;run(1/60)}
    const u=Math.min((w-28)/W,(h-26)/(H+C*2),5),x=(w-W*u)/2,y=6,hy=y+H*u+10,hh=h-hy;geo={u,x,y,hy,hh,w};
    g.imageSmoothingEnabled=false;
    g.fillStyle='#2c1412';g.beginPath();g.roundRect(x-4,y-4,W*u+8,H*u+8,14);g.fill();
    g.save();g.beginPath();g.roundRect(x,y,W*u,H*u,10);g.clip();g.drawImage(paint(a,W,H,box),x,y,W*u,H*u);g.restore();
    g.strokeStyle='#fff0dc';g.globalAlpha=.4;g.lineWidth=2;g.lineCap='round';g.setLineDash([1,8]);g.beginPath();g.moveTo(x+8,y+LINE*u);g.lineTo(x+W*u-8,y+LINE*u);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff0dc';
    if(!s.clears&&!s.past.length&&!held){g.font='700 19px Gabarito';g.fillText('Join one colour',w/2,y+H*u*.42);g.fillText('from wall to wall',w/2,y+H*u*.42+25)}
    const z=Math.min(u*.62,(hh-6)/(C*3),w/3/(C*3.400));
    s.hand.forEach((q,k)=>{if(!q||held?.k===k)return;const p=pic(k),cx=w*(k+.5)/3;g.globalAlpha=over?.35:1;g.drawImage(p.cv,cx-p.w*z/2,hy+(hh-p.h*z)/2,p.w*z,p.h*z);g.globalAlpha=1});
    if(held){const{p,x:bx,y:by}=aim();
      g.fillStyle='#fff0dc';g.globalAlpha=.09;g.fillRect(x+bx*u,y+by*u,p.w*u,(H-by)*u);g.globalAlpha=1; /* shows which way it will fall */
      g.drawImage(p.cv,x+bx*u,y+by*u,p.w*u,p.h*u)}
    for(const f of fx){f.t+=dt;const e=f.t/1.100;g.globalAlpha=Math.max(0,Math.min(1,3-3*e));g.font=`800 ${30+8*Math.min(1,f.t*8)}px Gabarito`;g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#43211d';const fy=y+f.y*u-e*34;g.strokeText(f.s,w/2,fy);g.fillStyle='#fff';g.fillText(f.s,w/2,fy)}fx=fx.filter(f=>f.t<1.100);g.globalAlpha=1;
    return !rest||ending>0||fx.length>0;
  });
  const LIFT=e=>e.pointerType==='mouse'?0:46;
  kit.on(kit.stage,'pointerdown',e=>{
    if(over||held||e.target!==cv.el||!geo)return;const[x,y]=cv.at(e);if(y<geo.hy-6)return;const k=Math.max(0,Math.min(2,x/geo.w*3|0));if(!s.hand[k])return;
    e.preventDefault();held={k,id:e.pointerId,x,y:y-LIFT(e),x0:x,y0:y,far:false};cv.kick()});
  const move=e=>{const[x,y]=cv.at(e);if(Math.hypot(x-held.x0,y-held.y0)>12)held.far=true;held.x=x;held.y=y-LIFT(e);cv.kick()};
  kit.on(window,'pointermove',e=>{if(held?.id===e.pointerId)move(e)});
  kit.on(window,'pointerup',e=>{if(held?.id!==e.pointerId)return;move(e);if(held.far)place();held=null;cv.kick()});
  kit.on(window,'pointercancel',e=>{if(held?.id===e.pointerId){held=null;cv.kick()}});
  if(s.sand)show();else fresh();
  kit.stage._t={get geo(){return geo},get rest(){return rest&&!ending},get a(){return a},get s(){return s},SHAPES,W,H,C,
    /* for testing: tries a block without playing it, and plays one through to the end */
    look(k,x){const was=a,e0=end,r0=roll;a=a.slice();roll=roll.slice();end=new Float32Array(N);const p=pic(k);drop(p,x);for(let n=0;n<400&&fall();n++);const r=a;a=was;end=e0;roll=r0;return r},
    play(k,x){held={k};const y=drop(pic(k),x,true);held=null;let n=0;do{run(1/60);n++}while(n<3000&&(!rest||ending));return over}};
  function drop(p,x,real){let y=0;const hit=y=>{for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++)if(p.g[j*p.w+i]&&a[(y+j)*W+x+i])return true};while(y<H-p.h&&!hit(y+1))y++;if(real)return land(held.k,p,x,y);for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){const v=p.g[j*p.w+i];const k=(y+j)*W+x+i;if(v&&!a[k]){a[k]=v;roll[k]=ROLL}}}
  return{hide:keep,close:keep};
}});
