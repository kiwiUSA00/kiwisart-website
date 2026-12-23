/* Merge: rules and physics. Drop fruit into a jar; two of the same fruit that touch merge into the next fruit up.
   The fruit are discs in a flat world (x across, y up) with gravity, friction and spin, stepped at a fixed 120 Hz so a run plays
   the same on every device. Everyone gets the same order of fruit each day. */
const MG=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const FRUIT=[{n:'Blueberry',r:.25},{n:'Cherry',r:.34},{n:'Strawberry',r:.44},{n:'Feijoa',r:.53},{n:'Mandarin',r:.65},{n:'Kiwifruit',r:.77},{n:'Apple',r:.91},{n:'Peach',r:1.05},{n:'Grapefruit',r:1.21},{n:'Melon',r:1.4},{n:'Watermelon',r:1.62}];
  const PTS=[0,1,3,6,10,15,21,28,36,45,55],TOP=FRUIT.length-1;
  const H=1/120,GR=-20,MU=.32,REST=.12,MAXN=600,MG_M=.03;   /* MG_M: fruit this close already count as touching, so a pile is held before it overlaps */
  /* W: inside width of the jar, LINE: the fill line. A bigger jar holds more, so the run is longer and the target higher. */
  const CFG={easy:{t:'Jam jar',W:3.8,LINE:5.4,target:260},medium:{t:'Preserving jar',W:4.5,LINE:6.4,target:460},hard:{t:'Sweet jar',W:5.2,LINE:7.3,target:850},insane:{t:'Barrel',W:6.0,LINE:8.2,target:1500}};
  const NAMES=['Nana','Pip','Zest','Basil','Clementine','Russet','Plum','Fig','Sorrel','Quince'];
  function day(seed,lv){const C=CFG[lv],r=rng(seed*83+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const seq=[];for(let i=0;i<MAXN;i++){const u=r();seq.push(u<.3?0:u<.56?1:u<.78?2:u<.92?3:4);}
    return {lv,C,seed,seq,N:MAXN,W:C.W,HW:C.W/2,LINE:C.LINE,DROPY:C.LINE+1.15,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:Math.round(C.target*(.94+r()*.12))}};}
  const start=D=>({b:[],t:0,n:0,score:0,idx:0,over:false,full:false,hot:0,rest:0,last:-9,ev:[],big:0,merges:0,id:1});
  const clampX=(D,x,r)=>Math.max(-D.HW+r+.01,Math.min(D.HW-r-.01,x));
  const canDrop=(D,w)=>!w.over&&w.idx<D.N&&w.t-w.last>=.5;
  function drop(D,w,x){if(!canDrop(D,w))return null;const k=D.seq[w.idx++],r=FRUIT[k].r,o={id:w.id++,k,r,x:clampX(D,x,r),y:D.DROPY,vx:0,vy:-2,a:0,w:0,age:0};w.b.push(o);w.last=w.t;w.rest=0;return o;}
  function step(D,w){if(w.over)return;const B=w.b,n=B.length,HW=D.HW,LINE=D.LINE;w.t+=H;w.n++;
    for(let i=0;i<n;i++){const o=B[i];o.vy+=GR*H;o.vx*=.9992;o.vy*=.9992;o.w*=.992;o.age+=H;if(o.g){o.r=Math.min(o.g,o.r+H*2.6);if(o.r>=o.g)o.g=0;}o.jn=0;}
    /* contacts */
    const C=[];for(let i=0;i<n;i++){const a=B[i];for(let j=i+1;j<n;j++){const b=B[j],dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r,rm=rr+MG_M;if(dx>rm||dx<-rm||dy>rm||dy<-rm)continue;const d2=dx*dx+dy*dy;if(d2>=rm*rm)continue;const d=Math.sqrt(d2)||1e-6;C.push({a,b,nx:dx/d,ny:dy/d,pen:rr-d,jn:0,jt:0,key:a.id*100003+b.id});}
      if(a.x-a.r<-HW+MG_M)C.push({a,b:null,nx:-1,ny:0,pen:-HW-(a.x-a.r),jn:0,jt:0,key:-(a.id*4+1)});if(a.x+a.r>HW-MG_M)C.push({a,b:null,nx:1,ny:0,pen:a.x+a.r-HW,jn:0,jt:0,key:-(a.id*4+2)});if(a.y-a.r<MG_M)C.push({a,b:null,nx:0,ny:-1,pen:-(a.y-a.r),jn:0,jt:0,key:-(a.id*4+3)});}
    /* start from the pushes each contact needed last step, so a resting pile holds still instead of slowly sinking */
    const old=w.cache||{},keep={};for(let q=0;q<C.length;q++){const c=C[q],o=old[c.key];if(!o)continue;const a=c.a,b=c.b,nx=c.nx,ny=c.ny,tx=-ny,ty=nx,ma=1/(a.r*a.r),ia=2*ma/(a.r*a.r),mb=b?1/(b.r*b.r):0,ib=b?2*mb/(b.r*b.r):0;c.jn=o[0]*.92;c.jt=o[1]*.92;const px=c.jn*nx+c.jt*tx,py=c.jn*ny+c.jt*ty;
      a.vx-=px*ma;a.vy-=py*ma;a.w-=c.jt*a.r*ia;if(b){b.vx+=px*mb;b.vy+=py*mb;b.w-=c.jt*b.r*ib;}}
    /* velocities: sequential impulses with friction and spin */
    for(let it=0;it<10;it++)for(let q=0;q<C.length;q++){const c=C[q],a=c.a,b=c.b,nx=c.nx,ny=c.ny,tx=-ny,ty=nx,ma=1/(a.r*a.r),ia=2*ma/(a.r*a.r),mb=b?1/(b.r*b.r):0,ib=b?2*mb/(b.r*b.r):0;
        /* speed of the touching points: a's point is at +n*ra, b's at -n*rb */
        let rvx=(b?b.vx+b.w*(ny*b.r):0)-(a.vx-a.w*(ny*a.r)),rvy=(b?b.vy+b.w*(-nx*b.r):0)-(a.vy+a.w*(nx*a.r));
        const vn=rvx*nx+rvy*ny,gap=c.pen<0?-c.pen/H:0;let dj=-((1+(it===0&&vn<-1.2&&c.pen>=0?REST:0))*vn+gap)/(ma+mb);const j0=c.jn;c.jn=Math.max(0,j0+dj);dj=c.jn-j0;a.vx-=dj*nx*ma;a.vy-=dj*ny*ma;if(b){b.vx+=dj*nx*mb;b.vy+=dj*ny*mb;}
        rvx=(b?b.vx+b.w*(ny*b.r):0)-(a.vx-a.w*(ny*a.r));rvy=(b?b.vy+b.w*(-nx*b.r):0)-(a.vy+a.w*(nx*a.r));
        const vt=rvx*tx+rvy*ty,kt=ma+mb+ia*a.r*a.r+(b?ib*b.r*b.r:0);let dt=-vt/kt;const t0=c.jt,mx=MU*c.jn;c.jt=Math.max(-mx,Math.min(mx,t0+dt));dt=c.jt-t0;
        a.vx-=dt*tx*ma;a.vy-=dt*ty*ma;a.w-=dt*a.r*ia;if(b){b.vx+=dt*tx*mb;b.vy+=dt*ty*mb;b.w-=dt*b.r*ib;}
        if(it===0&&vn<-2.5&&dj>0){a.jn=Math.max(a.jn,-vn);if(b)b.jn=Math.max(b.jn,-vn);}}
    for(let q=0;q<C.length;q++)keep[C[q].key]=[C[q].jn,C[q].jt];w.cache=keep;
    for(let i=0;i<n;i++){const o=B[i],sp=Math.hypot(o.vx,o.vy);if(sp>26){o.vx*=26/sp;o.vy*=26/sp;}/* fruit that is barely moving settles instead of creeping or spinning on the spot */if(sp<.25){o.vx*=.9;o.vy*=.9;}if(Math.abs(o.w)<.8)o.w*=.9;o.x+=o.vx*H;o.y+=o.vy*H;o.a+=o.w*H;if(o.jn>0&&o.age>.05)w.ev.push({k:'hit',x:o.x,y:o.y,v:o.jn,id:o.id});}
    /* push overlapping fruit apart */
    for(let it=0;it<12;it++){for(let i=0;i<n;i++){const a=B[i];for(let j=i+1;j<n;j++){const b=B[j],dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r;if(dx>rr||dx<-rr||dy>rr||dy<-rr)continue;const d2=dx*dx+dy*dy;if(d2>=rr*rr)continue;const d=Math.sqrt(d2)||1e-6,pen=rr-d-.004;if(pen<=0)continue;const ma=1,mb=1,s=pen*.45,nx=dx/d,ny=dy/d;a.x-=nx*s*ma;a.y-=ny*s*ma;b.x+=nx*s*mb;b.y+=ny*s*mb;}
        if(a.x-a.r<-HW){a.x=-HW+a.r;if(a.vx<0)a.vx=0;}if(a.x+a.r>HW){a.x=HW-a.r;if(a.vx>0)a.vx=0;}if(a.y-a.r<0){a.y=a.r;if(a.vy<0)a.vy=0;}}}
    /* merges: the same fruit touching */
    let merged=false;for(let i=0;i<B.length;i++){const a=B[i];if(a.dead||a.g)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b.dead||b.g||b.k!==a.k)continue;const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r+.04;if(dx*dx+dy*dy>rr*rr)continue;
        a.dead=b.dead=true;merged=true;const k=a.k+1,x=(a.x+b.x)/2,y=(a.y+b.y)/2;w.merges++;if(a.k===TOP){w.score+=66;w.ev.push({k:'merge',x,y,t:TOP+1,pts:66,ids:[a.id,b.id]});break;}
        const o={id:w.id++,k,r:FRUIT[k].r*.62,g:FRUIT[k].r,x:clampX(D,x,FRUIT[k].r*.62),y:Math.max(FRUIT[k].r*.62,y),vx:(a.vx+b.vx)/2,vy:(a.vy+b.vy)/2,a:a.a,w:(a.w+b.w)/2,age:Math.min(a.age,b.age,1.2)+.3};B.push(o);w.score+=PTS[k];w.big=Math.max(w.big,k);w.ev.push({k:'merge',x,y,t:k,pts:PTS[k],ids:[a.id,b.id],nid:o.id});break;}}
    if(merged){w.b=B.filter(o=>!o.dead);w.rest=0;}
    /* the jar is full when settled fruit stays above the line */
    let high=false,calm=true;for(const o of w.b){if(o.age>1.1&&o.y+o.r>LINE)high=true;if(Math.abs(o.vx)+Math.abs(o.vy)>.35)calm=false;}w.hot=high?w.hot+H:0;w.rest=calm?w.rest+H:0;
    if(w.hot>1.6){w.over=true;w.full=true;w.ev.push({k:'full'});}else if(w.idx>=D.N&&(w.rest>.9||w.t-w.last>7)){w.over=true;w.ev.push({k:'end'});}}
  const next=(D,w)=>w.idx<D.N?D.seq[w.idx]:-1;
  return {FRUIT,PTS,TOP,H,CFG,day,start,drop,step,canDrop,clampX,next,rng};
})();
if(typeof module!=='undefined')module.exports=MG;
