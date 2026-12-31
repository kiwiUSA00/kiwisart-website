/* Puck: rules. Air hockey against today's rival. Units: the table is W wide and H long, y up the table; you defend y = 0. */
const PU=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const W=6,H=10,MR=.52,PR=.3,GW=1.1,VMAX=20,MSP=34;
  const CFG={easy:{t:'Rec room · first to 5',to:5,sp:3.0,aim:1.8,lag:.34},medium:{t:'Arcade · first to 5',to:5,sp:4.3,aim:1.3,lag:.24},hard:{t:'League · first to 7',to:7,sp:5.8,aim:.9,lag:.16},insane:{t:'Final · first to 7',to:7,sp:7.8,aim:.55,lag:.09}};
  const NAMES=['Blitz','Sasha','Rook','Mika','Dash','Nova','Tank','Ivy','Jett','Piper'];
  function day(seed,lv){const r=rng(seed*59+{easy:1,medium:2,hard:3,insane:4}[lv]);r();return {lv,C:CFG[lv],seed,name:NAMES[Math.floor(r()*NAMES.length)]};}
  function start(D){const st={p:{x:W/2,y:H*.3,vx:0,vy:0},m:[{x:W/2,y:1.3,vx:0,vy:0},{x:W/2,y:H-1.3,vx:0,vy:0}],score:[0,0],t:0,pause:.8,over:false,win:-1,r:rng(D.seed+17),ai:{tx:W/2,ty:H-1.3,n:0,ax:0},still:0};st.r();return st;}
  function reset(st,toward){st.hold=0;st.p.x=W/2;st.p.y=toward===0?H*.3:H*.7;st.p.vx=st.p.vy=0;st.pause=1;st.still=0;}
  function moveM(m,tx,ty,sp,dt,lo,hi){tx=Math.max(MR,Math.min(W-MR,tx));ty=Math.max(lo,Math.min(hi,ty));let dx=tx-m.x,dy=ty-m.y;const d=Math.hypot(dx,dy),mx=Math.max(0,sp*dt);if(d>mx){const k=d>0?mx/d:0;dx*=k;dy*=k;}const ox=m.x,oy=m.y;m.x+=dx;m.y+=dy;if(dt>0){const k=Math.min(1,dt*30);m.vx+=((m.x-ox)/dt-m.vx)*k;m.vy+=((m.y-oy)/dt-m.vy)*k;}}
  /* the rival: guards its goal when the puck is in your half, and comes through the puck toward your goal when it is in its own */
  function think(D,st,dt){const C=D.C,p=st.p,a=st.ai,m=st.m[1];a.n-=dt;if(a.n<=0){a.n=C.lag;a.ax=(st.r()-.5)*2*C.aim;
      if(p.y>H/2-.2&&(p.vy>-3||p.y>H*.72)){const gx=W/2+a.ax,dx=p.x-gx,dy=p.y-0,d=Math.hypot(dx,dy)||1,behind=m.y>p.y+.15;a.tx=behind?p.x-dx/d*.1:p.x+(p.x<W/2?.9:-.9)*(Math.abs(m.x-p.x)<.7?1:0);a.ty=behind?p.y-dy/d*.1:Math.min(H-MR,p.y+1.1);a.hit=behind;}
      else{const tt=p.vy>.5?(H-1.6-p.y)/p.vy:9;let x=p.x+p.vx*Math.min(tt,1.2);while(x<0||x>W)x=x<0?-x:2*W-x;a.tx=W/2+(x-W/2)*.75+a.ax*.3;a.ty=H-1.5;a.hit=false;}}
    moveM(m,a.tx,a.ty,a.hit?C.sp*1.35:C.sp,dt,H/2+MR,H-MR);}
  /* advance dt seconds with your mallet heading for (tx,ty). Returns events: hit (who, speed), wall, goal (who scored), win */
  function step(D,st,tx,ty,dt){const ev=[];if(st.over)return ev;const p=st.p;moveM(st.m[0],tx,ty,MSP,dt,MR,H/2-MR);if(st.pause>0){st.pause-=dt;moveM(st.m[1],W/2,H-1.5,D.C.sp,dt,H/2+MR,H-MR);return ev;}st.t+=dt;think(D,st,dt);
    const n=Math.max(1,Math.ceil(dt*Math.max(6,Math.hypot(p.vx,p.vy))/(PR*.5))),h=dt/n;
    for(let s=0;s<n;s++){const sp=Math.hypot(p.vx,p.vy);if(sp>0){const ns=Math.max(0,sp-.55*h);p.vx*=ns/sp;p.vy*=ns/sp;}p.x+=p.vx*h;p.y+=p.vy*h;
      for(let w=0;w<2;w++){const m=st.m[w],dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);if(d>=MR+PR||d===0)continue;const nx=dx/d,ny=dy/d,rv=(p.vx-m.vx)*nx+(p.vy-m.vy)*ny;p.x=Math.max(PR,Math.min(W-PR,m.x+nx*(MR+PR)));p.y=m.y+ny*(MR+PR);/* a mallet cannot press the puck into the side rail */if(rv<0){p.vx-=(1.86)*rv*nx;p.vy-=(1.86)*rv*ny;ev.push({k:'hit',w,sp:-rv});}}
      const v=Math.hypot(p.vx,p.vy);if(v>VMAX){p.vx*=VMAX/v;p.vy*=VMAX/v;}
      if(p.x<PR&&p.vx<0){p.x=PR;p.vx*=-.88;ev.push({k:'wall',sp:Math.abs(p.vx)});}else if(p.x>W-PR&&p.vx>0){p.x=W-PR;p.vx*=-.88;ev.push({k:'wall',sp:Math.abs(p.vx)});}
      const inMouth=Math.abs(p.x-W/2)<GW-PR*.4;
      if(p.y<PR&&p.vy<0){if(inMouth){if(p.y<-PR){st.score[1]++;ev.push({k:'goal',w:1});reset(st,0);break;}}else{p.y=PR;p.vy*=-.88;ev.push({k:'wall',sp:Math.abs(p.vy)});}}
      else if(p.y>H-PR&&p.vy>0){if(inMouth){if(p.y>H+PR){st.score[0]++;ev.push({k:'goal',w:0});reset(st,1);break;}}else{p.y=H-PR;p.vy*=-.88;ev.push({k:'wall',sp:Math.abs(p.vy)});}}}
    /* seven-second rule: the puck may not sit in your half. Leaving it there used to freeze the match at 0-0 for good (Dec 31 2026) */
    if(p.y<H/2-.25){const h0=st.hold||0;st.hold=h0+dt;if(h0<4&&st.hold>=4)ev.push({k:'hurry'});if(st.hold>7){st.hold=0;st.score[1]++;ev.push({k:'goal',w:1,slow:1});reset(st,0);}}else st.hold=0;
    if(Math.hypot(p.vx,p.vy)<.25&&Math.abs(p.y-H/2)<.25){st.still+=dt;if(st.still>2.5){p.vy=st.r()<.5?-1.5:1.5;st.still=0;}}else st.still=0;
    if(st.score[0]>=D.C.to||st.score[1]>=D.C.to){st.over=true;st.win=st.score[0]>st.score[1]?0:1;ev.push({k:'win',w:st.win});}return ev;}
  /* a stand-in player for testing: the same idea as the rival, mirrored, at a chosen speed */
  function sim(D,sp,aim){const st=start(D),r=rng(D.seed+5);let tx=W/2,ty=1.3,n=0,k=0;while(!st.over&&st.t<400){const p=st.p,m=st.m[0];k-=1/60;if(k<=0){k=.15;const ax=(r()-.5)*2*aim;if(p.y<H/2+.2&&(p.vy<3||p.y<H*.28)){const gx=W/2+ax,dx=p.x-gx,dy=p.y-H,d=Math.hypot(dx,dy)||1,behind=m.y<p.y-.15;tx=behind?p.x-dx/d*.1:p.x+(p.x<W/2?.9:-.9);ty=behind?p.y-dy/d*.1:Math.max(MR,p.y-1.1);}else{tx=W/2+(p.x-W/2)*.75;ty=1.5;}}
      const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),mx=sp/60;step(D,st,d>mx?m.x+dx/d*mx:tx,d>mx?m.y+dy/d*mx:ty,1/60);}return {win:st.win,score:st.score,t:st.t};}
  return {W,H,MR,PR,GW,CFG,day,start,step,sim,rng};
})();
if(typeof module!=='undefined')module.exports=PU;
