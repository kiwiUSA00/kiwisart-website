const SL=(function(){
  const W=36,HW=18,BASE=3.2,BR=1.1,DT=1/60,CF=0.33,CL=2.6,CW=2.4,KT=0.9,CD=0.36,TOUCH=2,MISS=15,POLE=0.95;
  const soft=(dx,dy,rx,ry)=>{const d=(dx*dx)/(rx*rx)+(dy*dy)/(ry*ry);return d>=1?0:(1-d)*(1-d);};
  function flow(R,wt,x,y){const F=wt.F;const e=Math.min(1,Math.abs(x)/HW);let uy=BASE*F*(1-0.75*Math.pow(e,4)),ux=0;
    if(R.tongues)for(const t of R.tongues){const w=soft(x-t[0],y-t[1],t[2],t[3]);if(w)uy+=BASE*F*0.55*w;}
    if(R.rocks)for(const r of R.rocks){const ey=r[1]+r[2]+r[2]*2.2,w=soft(x-r[0],y-ey,r[2]*1.35,r[2]*2.6);if(w){uy-=BASE*F*(1+wt.E*1.15)*w;ux+=-(x-r[0])*0.35*wt.E*w;}
      const s=soft(x-r[0],y-r[1],r[2]*2.2,r[2]*1.6);if(s&&y<r[1]){ux+=Math.sign(x-r[0]||1)*BASE*F*0.4*s;}}
    if(R.jets)for(const j of R.jets){const w=soft(x-j[0],y-j[1],j[2],j[3]);if(w)ux+=j[4]*BASE*F*0.45*wt.J*w;}
    return [ux,uy];}
  function start(R){return {x:R.sx||0,y:-2,th:0,vf:0,vl:0,w:0,t:0,g:0,touched:0,missed:0,cd:0,side:1,q:null,done:false,n:0,ev:[]};}
  const STROKE={p:[1.3,0.24],l:[0.4,-1.45],r:[0.4,1.45]};
  function act(s,a){if(s.done)return;if(s.cd>0){s.q=a;return;}doStroke(s,a);}
  function doStroke(s,a){const k=STROKE[a];if(!k)return;s.vf+=k[0];if(a==='p'){s.w+=s.side*k[1];s.side=-s.side;}else s.w+=k[1];s.cd=CD;s.n++;s.ev.push(['stroke',a,s.t]);}
  // advance one tick
  function step(R,wt,s){if(s.done)return s;const dt=DT;
    if(s.cd>0){s.cd-=dt;if(s.cd<=0&&s.q){const a=s.q;s.q=null;s.cd=0;doStroke(s,a);}}
    const hx=Math.sin(s.th),hy=Math.cos(s.th),nx=hy,ny=-hx; // n: to the boat's right... (+th side)
    const [ux,uy]=flow(R,wt,s.x,s.y);
    // the current twists the boat when bow and stern sit in different water (eddy lines spin you)
    const [bx,by]=flow(R,wt,s.x+hx*4,s.y+hy*4),[tx,ty]=flow(R,wt,s.x-hx*4,s.y-hy*4);
    s.w+=KT*(((bx-tx)*nx+(by-ty)*ny)/8)*dt;
    s.vf*=Math.exp(-CF*dt);s.vl*=Math.exp(-CL*dt);s.w*=Math.exp(-CW*dt);s.th+=s.w*dt;
    const vx=s.vf*hx+s.vl*nx+ux,vy=s.vf*hy+s.vl*ny+uy;let x=s.x+vx*dt,y=s.y+vy*dt;
    if(R.rocks)for(const r of R.rocks){const dx=x-r[0],dy=y-r[1],d=Math.hypot(dx,dy),rr=r[2]+0.9;if(d<rr){x=r[0]+dx/d*rr;y=r[1]+dy/d*rr;s.vf*=0.5;if(!s.bump||s.t-s.bump>0.6){s.bump=s.t;s.ev.push(['rock',s.t]);}}}
    if(x<-HW+BR){x=-HW+BR;}if(x>HW-BR){x=HW-BR;}if(y<-8)y=-8;
    const n=R.gates.length;
    const crossOK=(G,py,ny,px,nx)=>{const gy=G[1],hw=G[2]/2;if(!(G[3]?(py>gy&&ny<=gy):(py<gy&&ny>=gy)))return false;const k=(gy-py)/(ny-py),cx=px+(nx-px)*k;return Math.abs(cx-G[0])<hw;};
    if(s.g<n){const G=R.gates[s.g];
      if(crossOK(G,s.y,y,s.x,x)){s.ev.push(['gate',s.g,s.t]);s.g++;}
      // skipping a gate: making the next one counts this one as missed
      else if(s.g+1<n&&crossOK(R.gates[s.g+1],s.y,y,s.x,x)){s.missed|=1<<s.g;s.ev.push(['miss',s.g,s.t]);s.g++;s.ev.push(['gate',s.g,s.t]);s.g++;}
      // pole touches on the gate you are working on
      if(s.g<n){const G2=R.gates[s.g],hw2=G2[2]/2;for(const px of [G2[0]-hw2,G2[0]+hw2]){if(Math.hypot(x-px,y-G2[1])<POLE&&!(s.touched&(1<<s.g))){s.touched|=1<<s.g;s.ev.push(['touch',s.g,s.t]);}}}
      // missed: well past the next gate (or nearly at the finish) without making this one
      if(s.g<n){const lim=Math.max(s.g+1<n?R.gates[s.g+1][1]+4:R.L-3,R.gates[s.g][1]+16);if(y>lim){s.missed|=1<<s.g;s.ev.push(['miss',s.g,s.t]);s.g++;}}}
    s.x=x;s.y=y;s.t+=dt;
    if(s.y>=R.L){for(let i=s.g;i<n;i++){s.missed|=1<<i;}s.g=n;s.done=true;s.ev.push(['finish',s.t]);}
    if(s.t>180){s.done=true;for(let i=s.g;i<n;i++)s.missed|=1<<i;s.g=n;}
    return s;}
  const bits=m=>{let n=0;while(m){n+=m&1;m>>>=1;}return n;};
  const touches=s=>bits(s.touched&~s.missed),misses=s=>bits(s.missed);
  const score=s=>Math.round((s.t+TOUCH*touches(s)+MISS*misses(s))*10)/10;
  // replay a log of [tick, action] from the start; returns the final state and (if keep) a path
  function replay(R,wt,log,keep,maxT){const s=start(R),path=keep?[[s.x,s.y,s.th]]:null;let i=0,tick=0;
    while(!s.done&&s.t<(maxT||180)){while(i<log.length&&log[i][0]===tick){act(s,log[i][1]);i++;}step(R,wt,s);tick++;if(keep&&tick%3===0)path.push([s.x,s.y,s.th]);}
    return {s,path};}
  // ---- the autopilot (sets par with the true water; with normal water it shows what ignoring the river costs) ----
  // waypoints: downstream gate = line up above it, then drive through; upstream gate = drop into the eddy below it, then drive up through it
  function wp(R,s){const n=R.gates.length;if(s.wg!==s.g){s.wg=s.g;s.ph=0;}
    if(s.g>=n)return [s.x*0.6,R.L+12];const G=R.gates[s.g];
    if(!G[3]){// downstream gate: from above, line up then drive through; if you are below it, climb back above it first
      if(s.y>G[1])return [G[0],G[1]-6];if(!s.ph&&s.y>G[1]-5&&Math.abs(s.x-G[0])<G[2])s.ph=1;if(s.y<G[1]-8)s.ph=0;return s.ph?[G[0],G[1]+6]:[G[0],G[1]-6];}
    // upstream gate: get below it (into the eddy), then drive up through it
    if(s.y<G[1]){s.ph=0;}if(!s.ph&&s.y>G[1]+4.5&&Math.abs(s.x-G[0])<G[2]/2)s.ph=1;return s.ph?[G[0],G[1]-6]:[G[0],G[1]+7];}
  function steer(R,wt,s,V,TOL){const [tx,ty]=wp(R,s),[ux,uy]=flow(R,wt,s.x,s.y);let dx=tx-s.x,dy=ty-s.y;const d=Math.hypot(dx,dy)||1;
    const Vd=Math.min(V,d*1.1+1.5),wx=dx/d*Vd-ux,wy=dy/d*Vd-uy;const want=Math.atan2(wx,wy);let err=want-s.th;while(err>Math.PI)err-=2*Math.PI;while(err<-Math.PI)err+=2*Math.PI;
    const lead=err-s.w*0.35;if(Math.abs(lead)>TOL)return lead>0?'r':'l';if(Math.hypot(wx,wy)>1.0||Math.abs(s.vf)<2)return 'p';return null;}
  const clone=s=>({...s,ev:[]});
  function value(R,s){const [tx,ty]=wp(R,{...s});return s.g*300-bits(s.missed)*900-bits(s.touched)*60-Math.hypot(tx-s.x,ty-s.y)*3+(s.ph||0)*40-s.t*2;}
  function pilot(R,wt,o){o=o||{};const V=o.V||7.2,TOL=o.tol||0.3,H=o.H||70,bel=o.believe||wt;const s=start(R),log=[],path=[];let tick=0;
    while(!s.done&&s.t<180){
      if(s.cd<=0&&!s.q){let best=null,bv=-1e18;
        for(const a of [null,'p','l','r']){const c=clone(s);if(a)act(c,a);else c.cd=0.18;for(let k=0;k<H&&!c.done;k++){if(c.cd<=0&&!c.q){const b=steer(R,bel,c,V,TOL);if(b)act(c,b);}step(R,bel,c);}
          const v=value(R,c);if(v>bv){bv=v;best=a;}}
        if(best){log.push([tick,best]);act(s,best);}}
      wp(R,s);step(R,wt,s);tick++;if(tick%3===0)path.push([s.x,s.y,s.th]);}
    return {s,log,path,score:score(s)};}
  function bestPilot(R,wt,believe){let best=null;for(const V of [6.5,8])for(const H of [55,85]){const r=pilot(R,wt,{V,H,believe});if(!best||r.score<best.score)best=r;}return best;}
  const NORMAL={F:1,E:1,J:1};
  return {W,HW,BASE,DT,TOUCH,MISS,POLE,flow,start,act,step,replay,pilot,bestPilot,touches,misses,score,NORMAL};})();
module.exports=SL;
