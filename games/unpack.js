/* Unpack, VERSION='1.0.7' */
App.add({id:'unpack',name:'Unpack',folder:'games',order:4,
theme:{bg:'#0e4a52',ink:'#eafcf9',soft:'#9fd0cd',line:'#2f737a',card:'#17606a'},
icon:`<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#0e4a52"/><path d="m50 12 32 18-32 18-32-18z" fill="#ffd58a"/><path d="m18 30 32 18v38L18 68z" fill="#f2a03d"/><path d="m82 30-32 18v38l32-18z" fill="#c9741a"/><path d="M34 74V54m-9 5 9-9 9 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="m58 66 16-9m-9-4 10 3-2 11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="m41 33 18-6m-9-2 10 2-3 8" fill="none" stroke="#a4590c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
note:s=>s?.level?`Level ${s.level}`:'',
open(kit){
  const D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],HUE=[[255,178,72],[255,120,130],[120,214,178]]; /* one colour per axis */
  let s=kit.load({level:1,gone:[]}),blocks,at,ext,fly=[],glow=null,done=false,quads=[],R,vel=[0,0],size=[3,3,3];
  const key=(x,y,z)=>x+y*16+z*256;
  const SETS=[[2,3,2],[3,3,3],[3,4,3],[3,4,4],[4,4,4],[4,5,4],[5,5,5,'cross'],[5,5,5,'corners'],[4,6,4],[5,5,5],[5,6,5,'steps'],[5,6,5],[6,6,6,'corners'],[6,6,6]];
  const KEEP={cross:(x,y,z,a,b,c)=>[x>0&&x<a-1,y>0&&y<b-1,z>0&&z<c-1].filter(Boolean).length>1,corners:(x,y,z,a,b,c)=>![x,a-1-x].includes(0)||![y,b-1-y].includes(0)||![z,c-1-z].includes(0),steps:(x,y,z,a)=>x+y<a+2-(z>>1)};
  /* Played forwards while deciding: take off any block that has a clear way out, and that way becomes its arrow. */
  function build(level){
    const[a,b,c,m]=level<=SETS.length?SETS[level-1]:SETS[6+(level*5)%(SETS.length-6)],r=kit.rng(level*6007+11),cells=[];
    for(let x=0;x<a;x++)for(let y=0;y<b;y++)for(let z=0;z<c;z++)if(!m||KEEP[m](x,y,z,a,b,c))cells.push([x,y,z]);
    const full=new Set(cells.map(p=>key(...p))),left=new Set(full),out=[],dirs=new Map();
    const go=p=>D.flatMap((d,i)=>{let[x,y,z]=p,was=0;for(;;){x+=d[0];y+=d[1];z+=d[2];if(x<0||y<0||z<0||x>=a||y>=b||z>=c)return[[i,was]];if(left.has(key(x,y,z)))return[];if(full.has(key(x,y,z)))was++}});
    let todo=cells.slice();while(todo.length){const o=todo.map((p,i)=>[i,go(p)]).filter(q=>q[1].length),[i,ds]=o[r()*o.length|0],top=Math.max(...ds.map(d=>d[1])),good=r()<.85?ds.filter(d=>d[1]===top):ds;dirs.set(todo[i],good[r()*good.length|0][0]);left.delete(key(...todo[i]));todo.splice(i,1)}
    return{size:[a,b,c],list:cells.map(p=>({p,d:dirs.get(p)}))};
  }
  const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
  const turn=(x,y)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y);R=mul(mul([[1,0,0],[0,c,-d],[0,d,c]],[[a,0,b],[0,1,0],[-b,0,a]]),R);
    const n=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},p=n(R[0]),t=R[1],k=p[0]*t[0]+p[1]*t[1]+p[2]*t[2],q=n(t.map((v,i)=>v-k*p[i]));R=[p,q,[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]]};
  function begin(){
    const p=build(s.level);size=p.size;at=new Map();blocks=p.list.map((b,i)=>({...b,i,off:s.gone.includes(i)}));for(const b of blocks)if(!b.off)at.set(key(...b.p),b);
    R=[[1,0,0],[0,1,0],[0,0,1]];turn(-.62,.52);vel=[0,0];fly=[];glow=null;done=false;kit.card();hud();cv.kick();if(!at.size)win();
  }
  const hud=()=>{kit.stats([['Level',s.level],['Left',at.size]]);kit.tools([['Hint','hint',hint,done],['Skip level','next',next,done]])};
  function room(b){let[x,y,z]=b.p,n=0;const d=D[b.d];for(;;n++){x+=d[0];y+=d[1];z+=d[2];if(x<0||y<0||z<0||x>=size[0]||y>=size[1]||z>=size[2])return-1;if(at.has(key(x,y,z)))return n}}
  function hint(){const f=[...at.values()].filter(b=>room(b)<0),seen=f.filter(b=>quads.some(q=>q.b===b));const l=seen.length?seen:f;if(!l.length)return;glow={b:l[Math.random()*l.length|0],t:0};if(!seen.length)kit.toast('Turn it around, one is free on the other side');cv.kick()}
  function next(){s={level:s.level+1,gone:[]};kit.save(s);begin()}
  function win(){done=true;hud();kit.later(()=>kit.card('All unpacked',`Level ${s.level} done.`,[['Next level',next]]),420)}
  function poke(b){
    const n=room(b);if(glow?.b===b)glow=null;
    if(n>=0){if(!fly.some(f=>f.b===b))fly.push({b,t:0,bump:n+.16,m:0})}
    else{b.off=true;at.delete(key(...b.p));s.gone.push(b.i);fly=fly.filter(f=>f.b!==b);fly.push({b,t:0,m:0});kit.save(s);hud();if(!at.size)win()}
    cv.kick();
  }
  const cv=kit.canvas((g,w,h,dt)=>{
    if(!at)return;
    if(!hold&&(Math.abs(vel[0])>.02||Math.abs(vel[1])>.02)){turn(vel[0]*dt,vel[1]*dt);const k=Math.pow(.02,dt);vel=[vel[0]*k,vel[1]*k]}
    const span=Math.hypot(...size),k=Math.min(w*1.080/span,h*.92/span,78),mid=size.map(v=>(v-1)/2);
    const items=[...at.values()].filter(b=>!fly.some(f=>f.b===b)).map(b=>({b,p:b.p,z:R[2][0]*b.p[0]+R[2][1]*b.p[1]+R[2][2]*b.p[2]})).sort((a,b)=>a.z-b.z);
    for(const f of fly){f.t+=dt;if(f.bump!=null){const q=Math.min(1,f.t/.26);f.m=Math.sin(q*Math.PI)*f.bump;if(q>=1)f.end=1}else{f.m=f.t*5+f.t*f.t*46;if(f.m>span*1.700)f.end=1}
      const d=D[f.b.d],p=f.b.p.map((v,i)=>v+d[i]*f.m),z=R[2][0]*p[0]+R[2][1]*p[1]+R[2][2]*p[2];
      /* goes in after the last block that is behind it on every side that separates them */
      let i=0;items.forEach((o,j)=>{let any=false,all=true;for(let a=0;a<3;a++){const e=p[a]-o.p[a];if(Math.abs(e)>.99){any=true;if(e*R[2][a]<0)all=false}}if(any&&all)i=j+1});
      items.splice(i,0,{b:f.b,p,z,f})}
    quads=[];g.lineCap=g.lineJoin='round';const d0=Math.min(3,devicePixelRatio||1);
    for(const o of items){
      const{b,p,f}=o,c=p.map((v,i)=>v-mid[i]),X=w/2+k*(R[0][0]*c[0]+R[0][1]*c[1]+R[0][2]*c[2]),Y=h/2-k*(R[1][0]*c[0]+R[1][1]*c[1]+R[1][2]*c[2]),dir=D[b.d],hue=HUE[b.d>>1];
      const bad=f?.bump!=null,on=glow?.b===b?Math.abs(Math.sin(glow.t*6)):0;g.globalAlpha=f&&!bad?Math.max(0,1-f.m/(span*1.500)):1;
      for(let n=0;n<6;n++){
        const N=D[n],face=R[2][0]*N[0]+R[2][1]*N[1]+R[2][2]*N[2];if(face<.02)continue;
        if(!f){const q=at.get(key(p[0]+N[0],p[1]+N[1],p[2]+N[2]));if(q&&!fly.some(v=>v.b===q))continue}
        /* u points along the arrow when the arrow lies on this face */
        const ax=n>>1,flat=(b.d>>1)!==ax,u=flat?dir:D[((ax+1)%3)*2],v=[N[1]*u[2]-N[2]*u[1],N[2]*u[0]-N[0]*u[2],N[0]*u[1]-N[1]*u[0]];
        const pr=q=>[k*(R[0][0]*q[0]+R[0][1]*q[1]+R[0][2]*q[2]),-k*(R[1][0]*q[0]+R[1][1]*q[1]+R[1][2]*q[2])],U=pr(u),V=pr(v),C=pr(N),cx=X+C[0]/2,cy=Y+C[1]/2;
        const ny=R[1][0]*N[0]+R[1][1]*N[1]+R[1][2]*N[2],nx=R[0][0]*N[0]+R[0][1]*N[1]+R[0][2]*N[2],l=.66+.2*face+.2*ny-.1*nx,col=m=>`rgb(${(bad?[235,60,60]:hue).map(q=>Math.min(255,q*m+on*70)|0)})`;
        g.setTransform(U[0]*d0,U[1]*d0,V[0]*d0,V[1]*d0,cx*d0,cy*d0);
        g.fillStyle=col(l*.72);g.fillRect(-.505,-.505,1.010,1.010);
        g.fillStyle=col(l);g.beginPath();g.roundRect(-.455,-.455,.91,.91,.13);g.fill();
        g.strokeStyle=g.fillStyle='#fff';g.lineWidth=.12;g.beginPath();
        if(flat){g.moveTo(-.26,0);g.lineTo(.24,0);g.moveTo(.04,-.21);g.lineTo(.26,0);g.lineTo(.04,.21);g.stroke()}
        else if(n===b.d){g.arc(0,0,.14,0,7);g.fill()}
        else{g.globalAlpha*=.45;g.arc(0,0,.13,0,7);g.stroke();g.globalAlpha=f&&!bad?Math.max(0,1-f.m/(span*1.500)):1}
        if(!f)quads.push({b,cx,cy,U,V});
      }}
    g.globalAlpha=1;fly=fly.filter(f=>!f.end);if(glow&&(glow.t+=dt)>1.800)glow=null;
    return fly.length||glow||!hold&&Math.hypot(...vel)>.02;
  });
  let hold=null;
  kit.on(kit.stage,'pointerdown',e=>{if(e.target!==cv.el||hold)return;const p=cv.at(e);hold={id:e.pointerId,p,o:p,t:e.timeStamp,far:0};vel=[0,0];try{kit.stage.setPointerCapture(e.pointerId)}catch(x){}});
  kit.on(kit.stage,'pointermove',e=>{if(hold?.id!==e.pointerId)return;const p=cv.at(e),x=(p[0]-hold.p[0])*.0095,y=(p[1]-hold.p[1])*.0095,dt=Math.max(4,e.timeStamp-hold.t)/1000;hold.far=Math.max(hold.far,Math.hypot(p[0]-hold.o[0],p[1]-hold.o[1]));if(hold.far<9)return;turn(x,y);vel=[Math.max(-8,Math.min(8,x/dt)),Math.max(-8,Math.min(8,y/dt))];hold.p=p;hold.t=e.timeStamp;cv.kick()});
  kit.on(kit.stage,'pointercancel',()=>hold=null);
  kit.on(kit.stage,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return;const h=hold;hold=null;if(h.far>=9){if(e.timeStamp-h.t>90)vel=[0,0];cv.kick();return}if(done)return;
    for(let i=quads.length-1;i>=0;i--){const q=quads[i],x=h.o[0]-q.cx,y=h.o[1]-q.cy,det=q.U[0]*q.V[1]-q.U[1]*q.V[0],a=(x*q.V[1]-y*q.V[0])/det,b=(y*q.U[0]-x*q.U[1])/det;if(Math.abs(a)<=.5&&Math.abs(b)<=.5)return q.b.off?0:poke(q.b)}
  });
  begin();
  kit.stage._t={get at(){return at},room,build,get quads(){return quads}};
}});
