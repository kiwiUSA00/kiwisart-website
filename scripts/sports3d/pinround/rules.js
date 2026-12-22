/* Pin Round: nine greens, played like golf. Every hole starts with a long putt, and you keep putting from where the ball
   stops until it drops. The putting physics are Pin's own (PN, unchanged). One hidden set of conditions holds for the whole
   round (how quick the greens are, how much the slopes take, and how hard the wind pushes), so each hole teaches the next. */
const PN=(function(){
  const G=32.2,D0=1.8,DT=1/120,CUP=0.30,VCAP=4.2,FR=4.0;
  function h(p,x,y){let z=p.pl[0]*x+p.pl[1]*y;for(const b of p.bm){const c=Math.cos(b[5]),s=Math.sin(b[5]),dx=x-b[0],dy=y-b[1],u=(dx*c+dy*s)/b[3],v=(-dx*s+dy*c)/b[4];z+=b[2]*Math.exp(-(u*u+v*v));}return z;}
  function grad(p,x,y){let gx=p.pl[0],gy=p.pl[1];for(const b of p.bm){const c=Math.cos(b[5]),s=Math.sin(b[5]),dx=x-b[0],dy=y-b[1],u=(dx*c+dy*s)/b[3],v=(-dx*s+dy*c)/b[4];
      const e=b[2]*Math.exp(-(u*u+v*v)),du=-2*u/b[3]*e,dv=-2*v/b[4]*e;gx+=du*c-dv*s;gy+=du*s+dv*c;}return [gx,gy];}
  function onGreen(p,x,y,m){const a=x/(p.rx*(m||1)),b=y/(p.ry*(m||1));return a*a+b*b<=1;}
  // hidden model h = {K, SPD, GS}; override parts (e.g. GS:0) for "what if" comparisons
  function roll(p,hm,bx,by,ang,pace,keepPath){const K=hm.K,D=D0/hm.SPD,gs=hm.GS||0,gx0=gs*Math.cos(p.ga),gy0=gs*Math.sin(p.ga);
    let x=bx,y=by,v=Math.sqrt(2*D0*Math.max(pace,0.05)),vx=v*Math.cos(ang),vy=v*Math.sin(ang),t=0,minD=1e9,minAt=0;
    const path=keepPath?[[x,y]]:null;let res='stop';
    for(let i=0;i<6000;i++){const g=grad(p,x,y),off=!onGreen(p,x,y),dd=off?D*FR:D;
      const ax=-G*K*g[0]+gx0,ay=-G*K*g[1]+gy0;const sp=Math.hypot(vx,vy);
      if(sp<0.12){if(Math.hypot(ax,ay)<dd*1.05){res=off?'fringe':'stop';break;}}
      const fx=sp>1e-9?-dd*vx/sp:0,fy=sp>1e-9?-dd*vy/sp:0;
      let nvx=vx+(ax+fx)*DT,nvy=vy+(ay+fy)*DT;
      // friction cannot reverse the ball on its own
      if(sp>1e-9&&(nvx*vx+nvy*vy)<0&&Math.hypot(ax,ay)<dd){nvx=0;nvy=0;}
      const nx=x+nvx*DT,ny=y+nvy*DT;
      // closest approach to the cup on this step; a faster ball needs to be nearer the centre to drop
      const sx=nx-x,sy=ny-y,L2=sx*sx+sy*sy;let u=L2>0?((p.px-x)*sx+(p.py-y)*sy)/L2:0;u=u<0?0:u>1?1:u;
      const cx=x+u*sx-p.px,cy=y+u*sy-p.py,dc=Math.hypot(cx,cy);
      if(dc<minD){minD=dc;minAt=i;}
      x=nx;y=ny;vx=nvx;vy=nvy;t+=DT;if(path&&i%3===0)path.push([x,y]);
      const vv=Math.hypot(vx,vy),cr=(p.cup||CUP)*(1-(vv/VCAP)*(vv/VCAP));if(vv<VCAP&&dc<cr){x=p.px;y=p.py;res='in';if(path)path.push([x,y]);break;}
      if(!onGreen(p,x,y,1.22)){res='off';break;}}
    if(path&&res!=='in')path.push([x,y]);
    return {res,x,y,minD,t,path};}
  // flat-green prediction: straight line, length = pace
  function flat(bx,by,ang,pace){return [bx+pace*Math.cos(ang),by+pace*Math.sin(ang)];}
  function aimAt(p,b){return Math.atan2(p.py-b[1],p.px-b[0]);}
  return {h,grad,roll,flat,aimAt,onGreen,CUP,D0};})();
const PR=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const CFG={easy:{t:'Club nine',cup:.36,amp:.7,wind:0,wet:0,info:2,par:18,need:20},medium:{t:'County nine',cup:.31,amp:.9,wind:.5,wet:.35,info:1,par:18,need:21},
    hard:{t:'Links nine',cup:.28,amp:1.05,wind:1,wet:.5,info:1,par:18,need:22},insane:{t:'Championship nine',cup:.24,amp:1.2,wind:1,wet:.6,info:0,par:18,need:23}};
  const KINDS=['Tilted','Crowned','Bowl','Two-tier','Saddle','Ridge','Double break','Shelf','Turtleback'];
  /* one green. kind decides the shape; amp scales how much it moves */
  function green(R,kind,cup,amp,hm){const rx=28+R()*12,ry=22+R()*9,ta=R()*6.283,tilt=(.006+R()*.012)*amp,pl=[Math.cos(ta)*tilt,Math.sin(ta)*tilt],bm=[],A=amp,a=R()*6.283,B=(x,y,z,sx,sy,r)=>bm.push([x,y,z,sx,sy,r]);
    if(kind==='Tilted'){pl[0]*=1.8;pl[1]*=1.8;B(rx*.3*Math.cos(a),ry*.3*Math.sin(a),.12*A,12,9,a);}
    else if(kind==='Crowned')B(0,0,.42*A,rx*.6,ry*.6,a);
    else if(kind==='Bowl')B(0,0,-.42*A,rx*.6,ry*.6,a);
    else if(kind==='Two-tier'){B(Math.cos(a)*rx*.75,Math.sin(a)*ry*.75,.6*A,rx*.7,ry*1.6,a);B(-Math.cos(a)*rx*.2,-Math.sin(a)*ry*.2,-.08*A,8,8,0);}
    else if(kind==='Saddle'){B(rx*.55,0,.3*A,13,10,0);B(-rx*.55,0,.3*A,13,10,0);B(0,ry*.6,-.26*A,11,9,0);B(0,-ry*.6,-.26*A,11,9,0);}
    else if(kind==='Ridge')B(0,0,.34*A,rx*1.4,6.5,a);
    else if(kind==='Double break'){B(rx*.4*Math.cos(a),ry*.4*Math.sin(a),.3*A,10,8,a);B(-rx*.4*Math.cos(a),-ry*.4*Math.sin(a),-.3*A,10,8,a+1);}
    else if(kind==='Shelf'){B(Math.cos(a)*rx*.5,Math.sin(a)*ry*.5,.34*A,9,14,a);B(-Math.cos(a)*rx*.5,-Math.sin(a)*ry*.5,.1*A,14,9,a+.8);}
    else{B(0,0,.36*A,rx*.5,ry*.5,0);B(rx*.5,ry*.3,-.16*A,8,7,1);B(-rx*.45,-ry*.35,-.16*A,8,7,2);}
    const p={rx,ry,pl,ga:hm.wa,cup,bm,kind};
    // keep it puttable: a ball must be able to stop anywhere, and the ground near the cup must be gentle
    const lim=(1.8/hm.SPD*.72-(hm.GS||0))/(32.2*hm.K);let mx=0;for(let i=0;i<400;i++){const t=R()*6.283,q=Math.sqrt(R())*.98,g=PN.grad(p,rx*q*Math.cos(t),ry*q*Math.sin(t));mx=Math.max(mx,Math.hypot(g[0],g[1]));}
    if(mx>lim){const k=lim/mx;p.pl=[pl[0]*k,pl[1]*k];p.bm.forEach(b=>{b[2]*=k;});}
    // the pin: somewhere gentle, not on the edge; the ball: a long way off
    let best=null;for(let i=0;i<60;i++){const t=R()*6.283,q=.15+R()*.5,x=rx*q*Math.cos(t),y=ry*q*Math.sin(t),g=PN.grad(p,x,y),s=Math.hypot(g[0],g[1]);if(!best||s<best.s)best={x,y,s};if(s<.012&&i>8)break;}
    p.px=best.x;p.py=best.y;let ball=null;for(let i=0;i<80;i++){const t=R()*6.283,q=.72+R()*.2,x=rx*q*Math.cos(t),y=ry*q*Math.sin(t),d=Math.hypot(x-p.px,y-p.py);if(!ball||d>ball.d)ball={x,y,d};if(d>34&&i>10)break;}
    p.start=[ball.x,ball.y];p.len=Math.round(ball.d);return p;}
  /* the day's round */
  function day(seed,lv){const C=CFG[lv],R=rng(seed*13+{easy:1,medium:2,hard:3,insane:4}[lv]);R();const windy=R()<C.wind,wet=R()<C.wet,wa=R()*6.283;
    const hm={K:.82+R()*.4,SPD:wet?.62+R()*.12:.9+R()*.32,GS:windy?.16+R()*.2:(lv==='easy'?0:R()*.07),wa,windy,wet};
    const kinds=KINDS.slice();for(let i=kinds.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]];}
    return {C,lv,hm,holes:kinds.map(k=>green(R,k,C.cup,C.amp,hm))};}
  /* one putt from b. Off the green: the ball is brought back to the edge. */
  function putt(D,h,b,ang,pace){const p=D.holes[h],r=PN.roll(p,D.hm,b[0],b[1],ang,pace,true);let nx=r.x,ny=r.y;
    if(r.res!=='in'){const e=Math.hypot(nx/p.rx,ny/p.ry);if(e>.97){nx*=.97/e;ny*=.97/e;}}return {res:r.res,x:nx,y:ny,path:r.path,minD:r.minD,off:r.res==='off'};}
  /* test players: one who trusts the flat read, one who knows the conditions but strikes imperfectly */
  function bot(D,kind,R){let tot=0,three=0;for(let h=0;h<D.holes.length;h++){const p=D.holes[h];let b=p.start.slice(),n=0;for(;n<6;){const d=Math.hypot(p.px-b[0],p.py-b[1]);let ang=PN.aimAt(p,b),P=d;
        if(kind==='read'){let bs=1e9;for(let da=-14;da<=14;da+=1)for(let k=.7;k<=1.9;k+=.06){const r=PN.roll(p,D.hm,b[0],b[1],PN.aimAt(p,b)+da*Math.PI/180,d*k,false),e=r.res==='in'?-1:Math.hypot(r.x-p.px,r.y-p.py);if(e<bs){bs=e;ang=PN.aimAt(p,b)+da*Math.PI/180;P=d*k;}}ang+=(R()-.5)*.035;P*=1+(R()-.5)*.14;}
        const r=putt(D,h,b,ang,P);n++;if(r.res==='in')break;b=[r.x,r.y];}tot+=n;if(n>=3)three++;}return {tot,three};}
  return {CFG,KINDS,day,green,putt,bot,rng,MAXP:6};})();
if(typeof module!=='undefined')module.exports={PN,PR};
