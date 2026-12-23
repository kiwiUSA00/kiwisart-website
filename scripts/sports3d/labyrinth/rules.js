/* Labyrinth: rules. A daily wooden tilting maze. Roll the steel ball from the start to the finish without dropping it down a hole.
   Board units are cells: x across (0..C), y up the board (0..R). The ball's radius is RAD. */
const LB=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const RAD=.2,WT=.08,G=20,DAMP=.5,VMAX=7,PEN=3;
  const CFG={easy:{t:'Birch · 5 × 7',C:5,R:7,dead:.7,off:.22,onp:9,line:true,v:1.0},medium:{t:'Oak · 6 × 8',C:6,R:8,dead:.85,off:.3,onp:6,line:true,v:1.1},hard:{t:'Walnut · 7 × 10',C:7,R:10,dead:.95,off:.4,onp:4,line:false,v:1.2},insane:{t:'Ebony · 8 × 11',C:8,R:11,dead:1,off:.5,onp:3,line:false,v:1.3}};
  const NAMES=['Pip','Juno','Bodhi','Marlo','Etta','Soren','Wren','Idris','Calla','Finn'];
  function day(seed,lv){const cf=CFG[lv],C=cf.C,R=cf.R,r=rng(seed*43+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const id=(i,j)=>j*C+i,N=C*R,open=Array.from({length:N},()=>[0,0,0,0]),DX=[1,0,-1,0],DY=[0,1,0,-1];   // right, up, left, down
    const seen=new Array(N).fill(false),st=[[0,0]];seen[0]=true;while(st.length){const [i,j]=st[st.length-1],opt=[];for(let d=0;d<4;d++){const a=i+DX[d],b=j+DY[d];if(a>=0&&b>=0&&a<C&&b<R&&!seen[id(a,b)])opt.push(d);}if(!opt.length){st.pop();continue;}const d=opt[Math.floor(r()*opt.length)],a=i+DX[d],b=j+DY[d];open[id(i,j)][d]=1;open[id(a,b)][(d+2)%4]=1;seen[id(a,b)]=true;st.push([a,b]);}
    for(let k=0;k<Math.round(N*.1);k++){const i=Math.floor(r()*C),j=Math.floor(r()*R),d=Math.floor(r()*4),a=i+DX[d],b=j+DY[d];if(a<0||b<0||a>=C||b>=R)continue;open[id(i,j)][d]=1;open[id(a,b)][(d+2)%4]=1;}
    /* the finish is the cell furthest from the start; the route is the shortest way there */
    const dist=new Array(N).fill(-1),prev=new Array(N).fill(-1),q=[0];dist[0]=0;for(let h=0;h<q.length;h++){const c=q[h],i=c%C,j=(c-i)/C;for(let d=0;d<4;d++)if(open[c][d]){const n=id(i+DX[d],j+DY[d]);if(dist[n]<0){dist[n]=dist[c]+1;prev[n]=c;q.push(n);}}}
    let fin=0;for(let c=0;c<N;c++)if(dist[c]>dist[fin])fin=c;const path=[];for(let c=fin;c>=0;c=prev[c])path.unshift(c);const onPath=new Set(path),P=path.map(c=>[c%C+.5,Math.floor(c/C)+.5]);
    const walls=[[-WT/2,-WT/2,C+WT,WT],[-WT/2,R-WT/2,C+WT,WT],[-WT/2,-WT/2,WT,R+WT],[C-WT/2,-WT/2,WT,R+WT]];for(let j=0;j<R;j++)for(let i=0;i<C;i++){const o=open[id(i,j)];if(i<C-1&&!o[0])walls.push([i+1-WT/2,j-WT/2,WT,1+WT]);if(j<R-1&&!o[1])walls.push([i-WT/2,j+1-WT/2,1+WT,WT]);}
    const holes=[],cps=[];for(let c=1;c<N;c++){if(onPath.has(c))continue;const deg=open[c][0]+open[c][1]+open[c][2]+open[c][3];if((deg===1&&r()<cf.dead)||(deg>1&&r()<cf.off))holes.push({x:c%C+.5,y:Math.floor(c/C)+.5,r:.27});}
    const every=Math.max(5,Math.round(path.length/5));for(let k=every;k<path.length-3;k+=every)cps.push({k,x:P[k][0],y:P[k][1]});
    if(cf.onp)for(let k=3;k<path.length-2;k+=cf.onp){if(cps.some(c=>Math.abs(c.k-k)<2))continue;const a=P[k-1],b=P[k+1],p=P[k];if(Math.abs(a[0]-b[0])>.1&&Math.abs(a[1]-b[1])>.1)continue;const vert=Math.abs(a[0]-b[0])<.1,s=r()<.5?-1:1;holes.push({x:p[0]+(vert?s*.22:0),y:p[1]+(vert?0:s*.22),r:.2,on:true});}
    const name=NAMES[Math.floor(r()*NAMES.length)],rt=+((path.length-1)/cf.v*(1+(r()-.5)*.16)).toFixed(1);
    return {lv,cf,seed,C,R,walls,holes,cps,path:P,start:P[0],fin:{x:P[P.length-1][0],y:P[P.length-1][1],r:.3},rival:{name,time:rt}};}
  /* where the rival's ghost ball is t seconds into the run */
  function ghost(D,t){const P=D.path,u=Math.max(0,Math.min(1,t/D.rival.time))*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),k=u-i;return [P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k];}
  /* move the ball b {x,y,vx,vy} for dt seconds with the board tilted (tx,ty), each -1..1. Returns {hit (speed into a wall), hole (the hole it dropped into), fin} */
  function step(D,b,tx,ty,dt){let hit=0;const n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n;
    for(let s=0;s<n;s++){b.vx+=tx*G*h;b.vy+=ty*G*h;const dm=Math.max(0,1-DAMP*h);b.vx*=dm;b.vy*=dm;const sp=Math.hypot(b.vx,b.vy);if(sp>VMAX){b.vx*=VMAX/sp;b.vy*=VMAX/sp;}b.x+=b.vx*h;b.y+=b.vy*h;
      for(const w of D.walls){if(b.x<w[0]-RAD||b.x>w[0]+w[2]+RAD||b.y<w[1]-RAD||b.y>w[1]+w[3]+RAD)continue;const cx=Math.max(w[0],Math.min(w[0]+w[2],b.x)),cy=Math.max(w[1],Math.min(w[1]+w[3],b.y));let dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);if(d>=RAD)continue;
        if(d<1e-6){const l=b.x-w[0],rr=w[0]+w[2]-b.x,dn=b.y-w[1],up=w[1]+w[3]-b.y,m=Math.min(l,rr,dn,up);dx=m===l?-1:m===rr?1:0;dy=m===dn?-1:m===up?1:0;d=0;}else{dx/=d;dy/=d;}
        b.x=cx+dx*RAD;b.y=cy+dy*RAD;const vn=b.vx*dx+b.vy*dy;if(vn<0){b.vx-=(1+.32)*vn*dx;b.vy-=(1+.32)*vn*dy;hit=Math.max(hit,-vn);}}
      if(Math.hypot(b.x-D.fin.x,b.y-D.fin.y)<D.fin.r*.8)return {hit,fin:true};for(const o of D.holes)if(Math.hypot(b.x-o.x,b.y-o.y)<o.r*.92)return {hit,hole:o};}
    return {hit};}
  /* a careful robot, to check every maze can be finished: steers at the next point of the route, staying clear of holes */
  function bot(D,gain){const b={x:D.start[0],y:D.start[1],vx:0,vy:0};let t=0,k=1,falls=0,cp=0;const P=D.path;while(t<240){const tg=P[Math.min(P.length-1,k)];let ax=tg[0]-b.x,ay=tg[1]-b.y;for(const o of D.holes){const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy);if(d<o.r+.42){ax+=dx/d*(o.r+.42-d)*3.2;ay+=dy/d*(o.r+.42-d)*3.2;}}
      const tx=Math.max(-1,Math.min(1,(ax*gain-b.vx*.55)/2)),ty=Math.max(-1,Math.min(1,(ay*gain-b.vy*.55)/2)),r=step(D,b,tx,ty,1/60);t+=1/60;if(Math.hypot(tg[0]-b.x,tg[1]-b.y)<.3&&k<P.length-1)k++;D.cps.forEach((c,i)=>{if(i>=cp&&Math.hypot(b.x-c.x,b.y-c.y)<.4)cp=i+1;});
      if(r.fin)return {t,falls};if(r.hole){falls++;t+=PEN;const c=cp?D.cps[cp-1]:null;b.x=c?c.x:D.start[0];b.y=c?c.y:D.start[1];b.vx=b.vy=0;k=c?c.k+1:1;}}return {t:999,falls};}
  return {RAD,WT,G,PEN,CFG,day,ghost,step,bot,rng};
})();
if(typeof module!=='undefined')module.exports=LB;
