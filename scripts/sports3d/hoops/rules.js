/* Hoops: rules. A shooting contest: five spots round the arc, three balls at each, the last ball of every rack gold and worth 2.
   A shot is a direction and a speed, always released at the same angle. The ring is arcade-sized, wider than a real one. The ball flies under gravity and bounces off the rim and the
   backboard; it counts when it drops through the ring. Spots move a little every day and sit farther out on harder levels.
   The hoop's center is the origin at rim height; x is right, y is up, z runs out into the court. Shared by the page and the test bots. */
const HP=(function(){
  const RIM_Y=3.05,RIM_R=.3,BALL=.118,TUBE=.011,BB_Z=-.39,BB_W=.92,BB_Y0=2.9,BB_Y1=3.97,G=9.81,EL=55*Math.PI/180,DT=1/240,HAND=2.15,VMIN=5,VMAX=11.5;
  const CFG={easy:{t:'Shootaround',d:[4.2,4.8],show:.8,rv:[8,10]},medium:{t:'Pick-up game',d:[5.3,6.0],show:.5,rv:[9,11]},hard:{t:'Three-point line',d:[6.5,6.95],show:.3,rv:[10,12]},insane:{t:'Downtown',d:[7.3,8.1],show:.16,rv:[11,13]}};
  const NAMES=['Ace','Dee','Swish','Lefty','Sky','Tank','Jet','Bones','Flash','Coach'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function day(seed,lv){const C=CFG[lv],r=rng(seed*233+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const spots=[];
    [-50,-26,0,26,50].forEach(a0=>{const a=(a0+(r()-.5)*10)*Math.PI/180,d=C.d[0]+r()*(C.d[1]-C.d[0]);spots.push({a,d,x:Math.sin(a)*d,z:Math.cos(a)*d});});
    return {lv,C,seed,spots,per:3,total:15,max:20,show:C.show,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:C.rv[0]+Math.floor(r()*(C.rv[1]-C.rv[0]+1))}};}
  /* where the ball leaves the hands at a spot, and the straight-at-the-hoop direction */
  const hand=s=>{const k=(s.d-.35)/s.d;return [s.x*k,HAND,s.z*k];},aimAt=s=>Math.atan2(-s.x,s.z);
  /* fly one shot: az is the compass direction (0 = toward -z), v the speed. Returns the path and what happened. */
  function shoot(D,si,az,v,maxT,quick){const s=D.spots[si],p=hand(s),ch=Math.cos(EL)*v;let x=p[0],y=p[1],z=p[2],vx=Math.sin(az)*ch,vy=Math.sin(EL)*v,vz=-Math.cos(az)*ch;/* az=0 points at -z; positive az swings toward +x */
    const path=[],hits=[];let made=false,t=0,n=0,rim=0,board=0,madeT=null,floorT=null,bn=0;const lim=(maxT||7)/DT;
    while(n<lim){const py=y;vy-=G*DT;x+=vx*DT;y+=vy*DT;z+=vz*DT;t+=DT;n++;
      /* backboard: a flat rectangle facing the court */
      if(z-BALL<BB_Z&&z>BB_Z-.2&&vz<0&&Math.abs(x)<BB_W&&y>BB_Y0-BALL*.5&&y<BB_Y1+BALL*.5){z=BB_Z+BALL;vz=-vz*.62;vx*=.92;vy*=.95;board++;hits.push({t,k:'board',v:Math.abs(vz)});}
      /* rim: nearest point on the ring */
      {const h=Math.hypot(x,z)||1e-6,qx=x/h*RIM_R,qz=z/h*RIM_R,dx=x-qx,dy=y-RIM_Y,dz=z-qz,d=Math.hypot(dx,dy,dz),m=BALL+TUBE;if(d<m&&d>1e-6){const nx=dx/d,ny=dy/d,nz=dz/d,vn=vx*nx+vy*ny+vz*nz;x=qx+nx*m;y=RIM_Y+ny*m;z=qz+nz*m;if(vn<0){vx-=1.38*vn*nx;vy-=1.38*vn*ny;vz-=1.38*vn*nz;vx*=.94;vz*=.94;rim++;if(!hits.length||t-hits[hits.length-1].t>.05)hits.push({t,k:'rim',v:-vn});}}}
      if(!made&&py>=RIM_Y&&y<RIM_Y&&Math.hypot(x,z)<RIM_R){made=true;madeT=t;/* the net slows it */vx*=.35;vz*=.35;vy*=.7;}
      if(n%4===0)path.push([+x.toFixed(3),+y.toFixed(3),+z.toFixed(3)]);
      /* the floor: it bounces a few times and rolls on, so the picture can follow it */
      if(y<BALL&&vy<0){y=BALL;if(floorT==null)floorT=t;if(quick)break;bn++;hits.push({t,k:'floor',v:-vy});vy=-vy*.7;vx*=.82;vz*=.82;if(vy<.6)vy=0;}
      if(z<BB_Z-.6&&vz<0){z=BB_Z-.6;vz=-vz*.4;}/* the padding behind the basket */
      if(quick&&made&&t-madeT>.3)break;if(floorT!=null&&t-floorT>1.5)break;}
    return {made,swish:made&&!rim&&!board,rim,board,hits,path,T:t,madeT,floorT,step:DT*4,from:p};}
  /* the first part of the flight with nothing in the way, for the aiming arc */
  function arc(D,si,az,v,frac){const s=D.spots[si],p=hand(s),ch=Math.cos(EL)*v,vx=Math.sin(az)*ch,vz=-Math.cos(az)*ch,vy0=Math.sin(EL)*v,T=(s.d-.35)/Math.max(.1,ch)*frac,o=[];for(let i=0;i<=14;i++){const t=T*i/14;o.push([p[0]+vx*t,p[1]+vy0*t-.5*G*t*t,p[2]+vz*t]);}return o;}
  /* the speed that drops it clean through, straight on */
  function solve(D,si){const az=aimAt(D.spots[si]);let best=null;for(let v=VMIN;v<=VMAX;v+=.01){const r=shoot(D,si,az,v,3,true);if(r.swish){if(!best)best={lo:v,hi:v};best.hi=v;}else if(best)break;}return best?{az,v:(best.lo+best.hi)/2,lo:best.lo,hi:best.hi}:null;}
  const worth=(D,n)=>n%D.per===D.per-1?2:1;
  return {RIM_Y,RIM_R,BALL,BB_Z,BB_W,BB_Y0,BB_Y1,EL,VMIN,VMAX,HAND,CFG,day,hand,aimAt,shoot,arc,solve,worth,rng};
})();
if(typeof module!=='undefined')module.exports=HP;
