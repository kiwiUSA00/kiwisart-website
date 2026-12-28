/* Drift: the rules. One flying-start-free lap of a daily circuit against a rival's time.
   The car is a real vehicle model: a two-axle chassis with tire slip angles, a grip circle shared between
   cornering and braking or power, weight transfer under braking, engine power and air drag, stepped at a fixed rate. */
const DR=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],HZ=120,GR=9.81,M=1150,IZ=1500,A=1.2,B=1.4,WB=A+B,CGH=.5,FMAX=7400,PWR=175000,VTOP=62,DS=2,RUNOFF=8,
    CFG={easy:{t:'Easy',len:400,w:12.5,mu:1.06,n:8,amp:.2,skill:.5,tries:3},medium:{t:'Medium',len:500,w:11.5,mu:1.02,n:10,amp:.3,skill:.57,tries:3},
      hard:{t:'Hard',len:620,w:10.5,mu:1.0,n:12,amp:.38,skill:.63,tries:3},insane:{t:'Insane',len:680,w:10,mu:.8,n:13,amp:.42,skill:.68,tries:3,wet:1}};
  const wrap=(i,n)=>((i%n)+n)%n,clamp=(v,a,b)=>v<a?a:v>b?b:v;
  /* ---- the circuit: a closed loop through points set around an oval ---- */
  function loop(R,C,salt){const n=C.n,cp=[],ea=1.25+R()*.35,rot=R()*Math.PI*2;let prev=1;
    for(let j=0;j<n;j++){const th=j/n*Math.PI*2+(R()-.5)*.5*(Math.PI*2/n),r=clamp(.6*(1+C.amp*(R()*2-1)*1.6)+.4*prev,.55,1.5);prev=r;cp.push([Math.cos(th)*r*ea,Math.sin(th)*r]);}
    /* closed Catmull-Rom, sampled finely, then resampled to even steps */
    const fine=[];for(let j=0;j<n;j++){const p0=cp[wrap(j-1,n)],p1=cp[j],p2=cp[wrap(j+1,n)],p3=cp[wrap(j+2,n)];for(let k=0;k<40;k++){const t=k/40,t2=t*t,t3=t2*t;fine.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);}}
    let len=0;for(let i=0;i<fine.length;i++){const a=fine[i],b=fine[(i+1)%fine.length];len+=Math.hypot(b[0]-a[0],b[1]-a[1]);}const sc=C.len/len,cr=Math.cos(rot),sr=Math.sin(rot);
    const F=fine.map(p=>[(p[0]*cr-p[1]*sr)*sc,(p[0]*sr+p[1]*cr)*sc]),N=Math.round(C.len/DS),ds=C.len/N,P=[];let i=0,acc=0,need=0;
    for(let k=0;k<N;k++){while(true){const a=F[i%F.length],b=F[(i+1)%F.length],sl=Math.hypot(b[0]-a[0],b[1]-a[1]);if(acc+sl>=need){const t=(need-acc)/sl;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);break;}acc+=sl;i++;}need+=ds;}
    return {P,ds,N};}
  function day(seed,lv){const C=CFG[lv];let T=null;
    for(let salt=0;salt<60;salt++){const R=rng(seed*67+LV.indexOf(lv)*5381+salt*7907+5),L=loop(R,C,salt),P=L.P,N=L.N,tan=[],nrm=[],kap=[];
      for(let i=0;i<N;i++){const a=P[wrap(i-1,N)],b=P[wrap(i+1,N)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);tan.push([dx/l,dy/l]);nrm.push([-dy/l,dx/l]);}
      let kmax=0;for(let i=0;i<N;i++){const a=tan[wrap(i-2,N)],b=tan[wrap(i+2,N)],k=(a[0]*b[1]-a[1]*b[0])/(4*L.ds);kap.push(k);kmax=Math.max(kmax,Math.abs(k));}
      if(kmax>1/11.5)continue;
      /* the track must not come near itself */
      let ok=true;for(let i=0;i<N&&ok;i+=3)for(let j=i+Math.ceil((C.w+2*RUNOFF+6)/L.ds*1.6);j<N-Math.ceil((C.w+2*RUNOFF+6)/L.ds*1.6)+i&&j<N;j+=3){if(Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])<C.w+RUNOFF*2+3){ok=false;break;}}
      if(!ok)continue;
      /* start on the straightest stretch */
      let best=0,bs=1e9;for(let i=0;i<N;i++){let s=0;for(let k=-8;k<28;k++)s+=Math.abs(kap[wrap(i+k,N)]);if(s<bs){bs=s;best=i;}}
      const rot=a=>a.slice(best).concat(a.slice(0,best));T={seed,lv,C,P:rot(P),tan:rot(tan),nrm:rot(nrm),kap:rot(kap),N,ds:L.ds,L:C.len,w:C.w,mu:C.mu,salt};break;}
    if(!T)return null;const g=ghost(T);T.rival=g.time;T.ghost=g.rec;return T;}
  /* where is a point relative to the track: nearest sample, distance along, and offset to the left of the center line */
  function locate(T,x,y,hint){let bi=hint,bd=1e18;for(let k=-12;k<=36;k++){const i=wrap(hint+k,T.N),p=T.P[i],d=(x-p[0])*(x-p[0])+(y-p[1])*(y-p[1]);if(d<bd){bd=d;bi=i;}}
    const p=T.P[bi],t=T.tan[bi],n=T.nrm[bi],dx=x-p[0],dy=y-p[1];return {i:bi,d:dx*n[0]+dy*n[1],s:bi*T.ds+dx*t[0]+dy*t[1]};}
  function start(T){const p=T.P[0],t=T.tan[0];return {x:p[0],y:p[1],psi:Math.atan2(t[1],t[0]),vx:0,vy:0,r:0,d:0,ax:0,i:0,sp:0,prog:0,off:0,slip:0,time:0,done:false,lat:0};}
  const dmax=v=>.5/(1+Math.pow(Math.max(0,v)/16,2))+.03;
  /* one step. inp = {s: steering -1..1, b: brake 0..1, t: throttle 0..1, or leave t out for the automatic throttle that eases off as you steer} */
  function step(c,inp,T){const dt=1/HZ,loc=locate(T,c.x,c.y,c.i);c.i=loc.i;c.lat=loc.d;const off=Math.abs(loc.d)>T.w/2+.5,mu=T.mu*(off?.55:1);c.off=off?1:0;
    const tgt=clamp(inp.s,-1,1)*dmax(c.vx),dd=clamp(tgt-c.d,-2.6*dt,2.6*dt);c.d+=dd;
    /* the automatic throttle: flat out in a straight line, easing off as cornering load nears the limit of grip and when the rear starts to slide.
       It will hold a corner for you, but it will not brake for one */
    const brk=clamp(inp.b||0,0,1),load=Math.abs(c.vx*c.r)/(mu*GR),thr=inp.t!=null?clamp(inp.t,0,1):(brk?0:clamp((.9-load)/.2,0,1)*(1-.75*clamp((c.slip-.09)/.12,0,1)));c.thr=thr;
    const Fzf=Math.max(600,M*GR*B/WB-M*c.ax*CGH/WB),Fzr=Math.max(600,M*GR*A/WB+M*c.ax*CGH/WB),vxs=Math.max(c.vx,2);
    const af=c.d-Math.atan2(c.vy+A*c.r,vxs),ar=-Math.atan2(c.vy-B*c.r,vxs),capf=mu*Fzf,capr=mu*Fzr*1.15,mov=c.vx>.4?1:0;
    let Fxf=-brk*M*GR*1.12*.62*mov,Fxr=thr*Math.min(FMAX,PWR/Math.max(c.vx,4))-brk*M*GR*1.12*.38*mov;Fxf=clamp(Fxf,-capf*.98,capf);Fxr=clamp(Fxr,-capr*.98,capr*.8);
    const lf=Math.sqrt(Math.max(.04,1-(Fxf/capf)*(Fxf/capf))),lr=Math.sqrt(Math.max(.04,1-(Fxr/capr)*(Fxr/capr)));
    const Fyf=capf*lf*Math.sin(1.35*Math.atan(9*af)),Fyr=capr*lr*Math.sin(1.35*Math.atan(10.5*ar)),cd=Math.cos(c.d),sd=Math.sin(c.d);
    const drag=.44*c.vx*Math.abs(c.vx)+(off?700+150*c.vx:150)*mov;
    const ax=(Fxr+Fxf*cd-Fyf*sd-drag)/M,ay=(Fyr+Fyf*cd+Fxf*sd)/M,rz=(A*(Fyf*cd+Fxf*sd)-B*Fyr)/IZ;
    c.vx+=(ax+c.vy*c.r)*dt;c.vy+=(ay-c.vx*c.r)*dt;c.r+=rz*dt;c.ax+=(ax-c.ax)*.2;if(c.vx<0)c.vx=0;if(c.vx<2){c.vy*=.92;c.r*=.92;}
    c.psi+=c.r*dt;const cp=Math.cos(c.psi),sp=Math.sin(c.psi);c.x+=(c.vx*cp-c.vy*sp)*dt;c.y+=(c.vx*sp+c.vy*cp)*dt;
    /* the tire wall beyond the run-off */
    const lim=T.w/2+RUNOFF-1;if(Math.abs(loc.d)>lim){const n=T.nrm[c.i],over=Math.abs(loc.d)-lim,sg=loc.d>0?1:-1;c.x-=n[0]*sg*over;c.y-=n[1]*sg*over;
      /* scrape along it: lose the speed into the wall and a little of the rest */
      let wx=c.vx*cp-c.vy*sp,wy=c.vx*sp+c.vy*cp;const into=(wx*n[0]+wy*n[1])*sg;if(into>0){wx-=n[0]*sg*into*1.2;wy-=n[1]*sg*into*1.2;c.hitWall=Math.min(1,into/6)+.01;}else c.hitWall=0;wx*=.992;wy*=.992;c.vx=Math.max(0,wx*cp+wy*sp);c.vy=-wx*sp+wy*cp;c.r*=.97;}else c.hitWall=0;
    c.slip=Math.max(Math.abs(ar),Math.abs(af)*.7)*(c.vx>4?1:0);c.spin=thr>.5&&Fxr>=capr*.79&&c.vx>2?1:0;
    /* progress round the lap, measured along the center line */
    let dsn=loc.s-c.sp;if(dsn<-T.L/2)dsn+=T.L;else if(dsn>T.L/2)dsn-=T.L;if(Math.abs(dsn)<30)c.prog+=dsn;c.sp=loc.s;c.time+=dt;
    if(!c.done&&c.prog>=T.L){c.done=true;c.lap=c.time-(c.prog-T.L)/Math.max(1,c.vx);}}
  /* the speed a careful driver can carry at each point: corner speed from the grip, then braking distances worked backwards */
  function profile(T,skill){const N=T.N,v=new Array(N);for(let i=0;i<N;i++)v[i]=Math.min(VTOP,Math.sqrt(skill*T.mu*GR/Math.max(Math.abs(T.kap[i]),1e-4)));const dec=7.2*T.mu*skill;for(let pass=0;pass<2;pass++)for(let i=N-1;i>=0;i--){const nx=v[(i+1)%N];v[i]=Math.min(v[i],Math.sqrt(nx*nx+2*dec*T.ds));}return v;}
  /* a driver: follows the center line. auto=true uses the same automatic throttle the player has */
  function drive(T,skill,auto){const c=start(T),pv=profile(T,skill),rec=[];for(let n=0;n<HZ*200&&!c.done;n++){const v=Math.max(c.vx,1),look=5+.4*v,si=wrap(c.i+Math.round(look/T.ds),T.N),p=T.P[si],dx=p[0]-c.x,dy=p[1]-c.y,cp=Math.cos(c.psi),sp=Math.sin(c.psi),lx=dx*cp+dy*sp,ly=-dx*sp+dy*cp,eta=Math.atan2(ly,lx),want=Math.atan2(2*WB*Math.sin(eta),Math.hypot(lx,ly));
      const vt=pv[wrap(c.i+Math.round(v*.12/T.ds),T.N)],s=clamp(want/dmax(c.vx),-1,1),inp={s,b:auto?(v>vt+.8?1:0):clamp((v-vt)/1.5,0,1)};if(!auto)inp.t=inp.b>0?0:Math.min(1-.65*Math.pow(Math.abs(s),1.2),v>vt-.5?.3:1);if(n%6===0)rec.push([Math.round(c.x*100)/100,Math.round(c.y*100)/100,Math.round(c.psi*1000)/1000,Math.round(c.prog*10)/10]);step(c,inp,T);}
    return {time:c.done?c.lap:999,rec,car:c};}
  function ghost(T){return drive(T,T.C.skill,false);}
  /* the rival's time at a distance round the lap, for the gap readout */
  function ghostAt(T,prog){const g=T.ghost;let lo=0,hi=g.length-1;while(lo<hi){const m=(lo+hi)>>1;if(g[m][3]<prog)lo=m+1;else hi=m;}return lo*6/HZ;}
  const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return (m?m+':':'')+(m&&s<10?'0':'')+s.toFixed(2);};
  return {LV,CFG,HZ,WB,A,B,RUNOFF,VTOP,day,locate,start,step,profile,drive,ghost,ghostAt,dmax,fmt,rng,wrap};
})();
if(typeof module!=='undefined')module.exports=DR;
