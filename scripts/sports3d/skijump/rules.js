/* Ski Jump: rules and flight physics. Pure functions; the page and the node checks share them.
   x = metres out from the take-off edge, y = height (0 at the edge). Fixed steps, so a jump always replays the same. */
const SJ=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const HILL={easy:{t:'Normal hill',K:70,kl:.0021,v0:23.2,ppm:2,gust:1.2,info:2},medium:{t:'Large hill',K:95,kl:.00318,v0:25.3,ppm:2,gust:2,info:1},hard:{t:'Big air',K:125,kl:.00362,v0:27.2,ppm:1.8,gust:2.8,info:1},insane:{t:'Ski flying',K:185,kl:.00408,v0:29.6,ppm:1.2,gust:3.4,info:0}};
  /* landing hill: the slope steepens to 35 degrees, holds to the K point, then runs out flat */
  function hill(K){const N=Math.ceil(K*2.1),ys=[0],b=[];let y=-2.4;for(let x=0;x<=N;x++){const u=x/K,ang=(u<.32?6+29*(u/.32):u<1?35:Math.max(0,35*(1-(u-1)/.62)))*Math.PI/180;b.push(ang);ys[x]=y;y-=Math.tan(ang);}
    const at=x=>{const i=Math.max(0,Math.min(N-1,Math.floor(x))),f=Math.max(0,Math.min(1,x-i));return ys[i]+(ys[i+1]-ys[i])*f;},slope=x=>b[Math.max(0,Math.min(N,Math.round(x)))];
    const S=[0];for(let x=1;x<=N;x++)S[x]=S[x-1]+Math.hypot(1,ys[x]-ys[x-1]);const along=x=>{const i=Math.max(0,Math.min(N-1,Math.floor(x)));return S[i]+(S[i+1]-S[i])*(x-i);};
    let xk=0;while(along(xk)<K&&xk<N)xk+=.25;return {K,N,at,slope,along,xk};}
  /* the day's air: head wind (+) or tail wind (-) in three stretches of the flight, the same for both jumps */
  function day(seed,lv){const H=HILL[lv],R=rng(seed*11+{easy:1,medium:2,hard:3,insane:4}[lv]);R();const z=[0,1,2].map(i=>+((R()*2-1)*H.gust+(lv==='easy'?.6:0)).toFixed(1));
    return {lv,H,wind:z,hill:hill(H.K)};}
  const windAt=(D,x)=>{const u=Math.max(0,Math.min(.999,x/(D.hill.xk*1.08)))*2,i=Math.min(1,Math.floor(u)),f=u-i,e=f*f*(3-2*f);return D.wind[i]+(D.wind[i+1]-D.wind[i])*e;};
  const best=w=>Math.max(.42,Math.min(.93,.66+w*.045));                 // the lean that flies best in a head wind of w m/s
  /* state of one jump. Call step(st, lean, held) every 1/120 s. */
  function start(D,err){const H=D.H,q=Math.max(0,1-Math.abs(err)/.17),early=err<0?Math.min(1,-err/.3):0;                    // err: seconds early (-) or late (+) at the edge
    return {x:0,y:0,vx:H.v0*(1-.035*early)*Math.cos(-.19),vy:H.v0*Math.sin(-.19)+.35+2.75*q-(err>0?Math.min(1.4,err*7):0),t:0,q,lean:.5,air:true,sum:0,n:0,stall:0,landed:false,tele:null,rel:null,lift:0,trace:[]};}
  function step(D,s,lean,held){const dt=1/120;if(!s.air)return s;s.t+=dt;s.lean+=(Math.max(0,Math.min(1,lean))-s.lean)*Math.min(1,dt*9);
    if(!held&&s.rel==null)s.rel=s.t;                                         // let go: stand up for the landing
    const w=windAt(D,s.x),L0=best(w),L=s.rel!=null?Math.max(.15,s.lean-(s.t-s.rel)*2.2):s.lean,d=L-L0,rvx=s.vx+w,rvy=s.vy,v2=rvx*rvx+rvy*rvy,v=Math.sqrt(v2);
    let cl=Math.max(.08,1-(d/.3)*(d/.3)),cd=.42+2.1*d*d+(L<.3?.5:0);if(d>.24){s.stall+=dt;cl*=Math.max(.2,1-(d-.24)*5);}else s.stall=Math.max(0,s.stall-dt*.5);
    const kl=D.H.kl*cl,kd=.0034*cd;s.vx+=(-kd*v*rvx-kl*v*rvy)*dt;s.vy+=(-9.81-kd*v*rvy+kl*v*rvx)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.lift=cl;s.L0=L0;if(s.rel==null){s.sum+=Math.abs(d);s.n++;}
    if((s.trace.length<400)&&Math.round(s.t*120)%6===0)s.trace.push([s.x,s.y,L]);
    const g=D.hill.at(s.x);if(s.y<=g+.25){s.y=g+.25;s.air=false;s.landed=true;const lead=s.rel==null?-1:s.t-s.rel;s.tele=lead;s.dist=Math.round(D.hill.along(s.x)*2)/2;
      s.fall=s.stall>.55||(lead<0&&L>.78);s.style=score(s,D);}
    return s;}
  function score(s,D){const steady=Math.max(0,1-(s.n?s.sum/s.n:.3)/.22),lead=s.tele,tele=lead<0?0:lead<.12?.35:lead<=.65?1:Math.max(.3,1-(lead-.65)*1.6);
    const one=s.fall?7.5:Math.min(20,10.5+5.5*steady+3.5*tele+.5*s.q);return Math.round(one*2)/2*3;}
  const points=(D,s)=>Math.max(0,Math.round((60+(s.dist-D.H.K)*D.H.ppm+s.style)*10)/10);
  /* a jumper who knows the wind: best possible, for setting the target */
  function auto(D,slack){let s=start(D,0);slack=slack||0;for(let i=0;i<120*14&&s.air;i++){const g=D.hill.at(s.x),hgt=s.y-g,held=!(hgt<Math.max(2.2,-s.vy*.33));step(D,s,best(windAt(D,s.x))+slack,held);}return s;}
  function target(D){const a=auto(D,0),mx=points(D,a)*2;return {max:mx,need:Math.round(mx*{easy:.7,medium:.74,hard:.77,insane:.78}[D.lv]),far:a.dist};}
  return {HILL,hill,day,windAt,best,start,step,points,auto,target,rng};
})();
if(typeof module!=='undefined')module.exports=SJ;
