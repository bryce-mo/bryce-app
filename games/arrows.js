/* Arrows, VERSION='1.0.2' */
App.add({id:'arrows',name:'Arrows',folder:'games',order:3,
theme:{bg:'#e4e9ff',ink:'#17205c',soft:'#515c9c',line:'#b7c1ee',card:'#fff'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#e4e9ff"/><g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 82V46h24V28" stroke="#2f49d1"/><path d="M42 80V64h22" stroke="#e0447c"/><path d="M82 22H66v24h14v14" stroke="#0f8f7e"/></g><path d="M46 10 34 28h24z" fill="#2f49d1"/><path d="M82 64 64 53v22z" fill="#e0447c"/><path d="M80 78 91 60H69z" fill="#0f8f7e"/></svg>`,
note:s=>s?.level?`Level ${s.level}`:'',
open(kit){
  const INK=['#2f49d1','#e0447c','#0f8f7e','#d9780a','#7b3fc4','#17205c'],DX=[1,0,-1,0],DY=[0,1,0,-1];
  let s=kit.load({level:1,gone:[]}),W,Hh,arrows,grid,fly=[],glow=null,done=false,geo;
  const SIZES=[[5,7],[6,9],[8,11],[9,13],[10,14],[11,16],[12,17],[13,19],[14,20],[15,22]];
  /* Built backwards. Each new arrow must have a clear run past everything already placed, so taking them
     off newest first always works, and an empty space can never block anyone. No puzzle can get stuck. */
  function build(level){
    let best=null;const[w,h]=SIZES[Math.min(level,SIZES.length)-1];
    for(let go=0;go<10;go++){const r=kit.rng(level*7919+go*104729),t=attempt(w,h,r);if(!best||t.fill*1.500-t.easy>best.fill*1.500-best.easy)best=t}
    return best;
  }
  function attempt(w,h,r){
    const at=new Int16Array(w*h).fill(-1),list=[],I=(x,y)=>y*w+x,inb=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
    const ray=(x,y,d)=>{const o=[];for(x+=DX[d],y+=DY[d];inb(x,y);x+=DX[d],y+=DY[d])o.push(I(x,y));return o};
    const order=[...Array(w*h).keys()].map(i=>[i,Math.hypot((i%w-w/2+.5)/w,((i/w|0)-h/2+.5)/h)+r()*.35]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
    for(const min of[3,2])for(const c of order){
      if(at[c]>=0)continue;const x=c%w,y=c/w|0;let pick=null;
      for(const d of[0,1,2,3].sort(()=>r()-.5)){
        const run=ray(x,y,d);if(run.some(i=>at[i]>=0))continue;const no=new Set(run),nx=x-DX[d],ny=y-DY[d];if(!inb(nx,ny)||at[I(nx,ny)]>=0)continue;
        const body=[c,I(nx,ny)],own=new Set(body),len=min+(r()*(w>9?9:6)|0);let q=[nx,ny],dir=(d+2)%4;
        while(body.length<len){const o=[0,1,2,3].filter(k=>{const a=q[0]+DX[k],b=q[1]+DY[k];return inb(a,b)&&at[I(a,b)]<0&&!own.has(I(a,b))&&!no.has(I(a,b))});if(!o.length)break;const k=o.includes(dir)&&r()<.45?dir:o[r()*o.length|0];dir=k;q=[q[0]+DX[k],q[1]+DY[k]];body.push(I(...q));own.add(I(...q))}
        if(body.length>=min&&(!pick||run.length>pick.run.length||r()<.3))pick={d,body,run};
      }
      if(!pick)continue;pick.body.forEach(i=>at[i]=list.length);list.push(pick);
    }
    /* stretch tails into leftover spaces where that can't get in the way of an arrow that leaves sooner */
    for(let more=true,n=0;more&&n<30;n++){more=false;list.forEach((a,k)=>{const t=a.body.at(-1);for(const d of[0,1,2,3].sort(()=>r()-.5)){const x=t%w+DX[d],y=(t/w|0)+DY[d];if(!inb(x,y))continue;const i=I(x,y);if(at[i]>=0||a.run.includes(i)||list.some((b,j)=>j>k&&b.run.includes(i)))continue;a.body.push(i);at[i]=k;more=true;break}})}
    const easy=list.filter(a=>!a.run.some(i=>at[i]>=0)).length/list.length;
    return{w,h,list,fill:at.filter(v=>v>=0).length/(w*h),easy};
  }
  function begin(){
    const p=build(s.level);W=p.w;Hh=p.h;grid=new Int16Array(W*Hh).fill(-1);let last=-1;const r=kit.rng(s.level);
    arrows=p.list.map((a,i)=>{let c;do c=r()*INK.length|0;while(c===last);last=c;return{i,d:a.d,pts:a.body.map(k=>[k%W,k/W|0]).reverse(),cells:a.body,c:INK[c],off:false}});
    for(const a of arrows){if(s.gone.includes(a.i)){a.off=true;continue}a.cells.forEach(k=>grid[k]=a.i)}
    fly=[];glow=null;done=false;kit.card();hud();cv.kick();if(!left())win();
  }
  const left=()=>arrows.filter(a=>!a.off).length;
  const hud=()=>{kit.stats([['Level',s.level],['Left',left()]]);kit.tools([['Hint','hint',hint,done],['Skip level','next',next,done]])};
  /* empty spaces before something is in the way, or -1 for a clear run */
  function room(a){let[x,y]=a.pts.at(-1),n=0;for(;;n++){x+=DX[a.d];y+=DY[a.d];if(x<0||y<0||x>=W||y>=Hh)return-1;if(grid[y*W+x]>=0)return n}}
  function hint(){const f=arrows.filter(a=>!a.off&&room(a)<0);if(!f.length)return;glow={a:f[Math.random()*f.length|0],t:0};cv.kick()}
  function next(){s={level:s.level+1,gone:[]};kit.save(s);begin()}
  function win(){done=true;hud();kit.later(()=>kit.card('All clear',`Level ${s.level} done.`,[['Next level',next]]),420)}
  function poke(a){
    const n=room(a);if(glow?.a===a)glow=null;
    if(n>=0){if(!fly.some(f=>f.a===a))fly.push({a,t:0,bump:n+.3})}
    else{a.off=true;a.cells.forEach(k=>grid[k]=-1);s.gone.push(a.i);fly=fly.filter(f=>f.a!==a);fly.push({a,t:0});kit.save(s);hud();if(!left())win()}
    cv.kick();
  }
  function line(g,a,k,shift,col,wide){
    /* draws the arrow moved along its own path */
    const p=a.pts,n=p.length-1,h=p[n],at=q=>q<=n?[p[Math.floor(q)][0]+(p[Math.min(n,Math.ceil(q))][0]-p[Math.floor(q)][0])*(q%1),p[Math.floor(q)][1]+(p[Math.min(n,Math.ceil(q))][1]-p[Math.floor(q)][1])*(q%1)]:[h[0]+DX[a.d]*(q-n),h[1]+DY[a.d]*(q-n)];
    const e=at(n+shift),tx=DX[a.d],ty=DY[a.d];g.strokeStyle=g.fillStyle=col;g.lineWidth=k*wide;g.beginPath();const o=at(shift);g.moveTo(o[0]*k,o[1]*k);
    for(let q=Math.floor(shift)+1;q<n+shift;q++){const v=at(q);g.lineTo(v[0]*k,v[1]*k)}g.lineTo((e[0]-tx*.05)*k,(e[1]-ty*.05)*k);g.stroke();
    const z=wide*1.050;g.lineWidth=k*.1;g.beginPath();g.moveTo((e[0]+tx*.42)*k,(e[1]+ty*.42)*k);g.lineTo((e[0]-tx*.1-ty*z)*k,(e[1]-ty*.1+tx*z)*k);g.lineTo((e[0]-tx*.1+ty*z)*k,(e[1]-ty*.1-tx*z)*k);g.closePath();g.fill();g.stroke();
  }
  const cv=kit.canvas((g,w,h,dt)=>{
    if(!arrows)return;const k=Math.min((w-14)/W,(h-14)/Hh,52),ox=(w-(W-1)*k)/2,oy=(h-(Hh-1)*k)/2;geo={k,ox,oy};
    g.translate(ox,oy);g.lineCap=g.lineJoin='round';
    g.fillStyle='#17205c22';for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(grid[y*W+x]<0){g.beginPath();g.arc(x*k,y*k,k*.07,0,7);g.fill()}
    for(const a of arrows)if(!a.off&&!fly.some(f=>f.a===a)){const on=glow?.a===a,p=on?Math.abs(Math.sin(glow.t*6)):0;line(g,a,k,0,a.c,.32+p*.2)}
    for(const f of fly){f.t+=dt;if(f.bump!=null){const q=Math.min(1,f.t/.26);line(g,f.a,k,Math.sin(q*Math.PI)*f.bump,'#d3202f',.36);if(q>=1)f.end=1}else{const m=f.t*9+f.t*f.t*70;line(g,f.a,k,m,f.a.c,.32);if(m>f.a.pts.length+Math.max(w,h)/k)f.end=1}}
    fly=fly.filter(f=>!f.end);if(glow&&(glow.t+=dt)>1.600)glow=null;return fly.length||glow;
  });
  let down=null;
  kit.on(kit.stage,'pointerdown',e=>{down=e.target===cv.el?cv.at(e):null});
  kit.on(kit.stage,'pointerup',e=>{
    if(!down||done)return;const p=cv.at(e),d0=down;down=null;if(Math.hypot(p[0]-d0[0],p[1]-d0[1])>24)return;
    const x=(d0[0]-geo.ox)/geo.k,y=(d0[1]-geo.oy)/geo.k;let hit=null,best=.95;
    for(const a of arrows)if(!a.off)for(let i=0;i<a.pts.length;i++){const[ax,ay]=a.pts[i],[bx,by]=a.pts[Math.min(i+1,a.pts.length-1)],l=(bx-ax)**2+(by-ay)**2,q=l?Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l)):0,d=Math.hypot(x-ax-q*(bx-ax),y-ay-q*(by-ay));if(d<best){best=d;hit=a}}
    if(hit)poke(hit);
  });
  begin();
  kit.stage._t={get arrows(){return arrows},room,get geo(){return geo},build};
}});
