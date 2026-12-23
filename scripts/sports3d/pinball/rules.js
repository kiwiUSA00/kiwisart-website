/* Pinball: rules and physics. The table is flat: x across (0 to 10), y up the table (0 at the drain, 18 at the top), and gravity
   pulls the ball down the slope. The ball is a disc that bounces off wall segments, posts, bumpers and two flippers, stepped 480
   times a second so a fast ball cannot pass through anything. Everyone gets the same table set-up each day. */
const PB=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const W=10,H=18,R=.27,DT=1/480,CX=4.6,FL=1.5,FR=.17,FREST=-.52,FUP=.56,FW=34;
  const CFG={easy:{t:'Free play',balls:5,G:10.5,save:14},medium:{t:'Arcade',balls:4,G:11.5,save:10},hard:{t:'Tournament',balls:3,G:12.5,save:7},insane:{t:'Wizard mode',balls:3,G:13.8,save:4}};
  const NAMES=['Tilt','Bumper','Ace','Flip','Lucky','Sparks','Duke','Roxy','Zap','Comet'];
  const FEATS=[{id:'bumpers',t:'Bumpers score double'},{id:'targets',t:'Targets score double'},{id:'lanes',t:'Top lanes score double'},{id:'spinner',t:'Spinner scores double'},{id:'saucer',t:'Saucer scores double'}];
  /* ----- the table ----- */
  const SEG=[],POST=[],mir=x=>2*CX-x,seg=(x1,y1,x2,y2,o)=>{SEG.push(Object.assign({x1,y1,x2,y2},o||{}));};
  /* outer walls: left side, shooter lane, and the arch over the top */
  seg(.3,0,.3,13.3);seg(9.7,0,9.7,13.3);seg(8.96,0,8.96,13.3,{lane:1});seg(9.02,.62,9.68,.62);
  {const n=22,cx=5,cy=13.3,r=4.7;for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n;seg(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r,cx+Math.cos(a1)*r,cy+Math.sin(a1)*r,{arch:1});}}
  /* the gate that shuts the shooter lane once the ball is out */
  const GATE={x1:8.96,y1:13.3,x2:9.7,y2:14.05,gate:1};SEG.push(GATE);
  /* a rubber stop on the arch: a launched ball hits it and drops into the top lanes instead of running all the way round */
  seg(2.72,17.42,3.0,16.72,{stop:1});POST.push({x:3.0,y:16.72,r:.13});
  /* a deflector low on the left that turns a ball coming down the wall into play */
  seg(.3,13.3,.9,12.2);
  /* lane guides and slingshots, mirrored left and right */
  const SLING=[];[0,1].forEach(side=>{const m=x=>side?mir(x):x;seg(m(1.05),5.2,m(1.05),3.45,{guide:1});seg(m(1.05),3.45,m(2.47),2.6,{guide:1});
    const A=[m(1.95),5.45],B=[m(1.95),3.95],C=[m(2.95),3.3];seg(A[0],A[1],B[0],B[1],{sl:1});seg(B[0],B[1],C[0],C[1],{sl:1});const k={x1:C[0],y1:C[1],x2:A[0],y2:A[1],kick:side,sl:1};SEG.push(k);SLING.push({A,B,C,side});
    POST.push({x:m(1.05),y:5.2,r:.08});POST.push({x:A[0],y:A[1],r:.1});POST.push({x:C[0],y:C[1],r:.1});POST.push({x:B[0],y:B[1],r:.1});});
  /* top lanes: three gaps between four short guides */
  const LANEX=[3.55,4.6,5.65],LANEY=15.35;[3.02,4.08,5.12,6.18].forEach(x=>{seg(x,14.85,x,15.85,{guide:1});POST.push({x,y:14.85,r:.1});POST.push({x,y:15.85,r:.1});});
  const BUMP=[{x:3.2,y:12.25,r:.55},{x:6.0,y:12.25,r:.55},{x:4.6,y:10.55,r:.55}];
  /* drop targets on the left, stand-up targets on the right (each a short wall facing the middle) */
  const DROP=[8.3,9.15,10.0].map(y=>({x:.72,y,h:.62})),STAND=[8.3,9.15,10.0].map(y=>({x:8.54,y,h:.62}));
  seg(.3,8.05,.72,7.7);seg(.3,11.1,.72,10.5);seg(8.96,8.05,8.54,7.7);seg(8.96,11.1,8.54,10.5);
  const SPIN={x1:.42,y1:12.0,x2:1.2,y2:11.4},SAUCER={x:7.55,y:14.0,r:.36};
  POST.push({x:1.3,y:11.3,r:.12});POST.push({x:7.0,y:8.2,r:.14});POST.push({x:2.2,y:8.2,r:.14});
  const PIV=[{x:CX-2.05,y:2.3},{x:CX+2.05,y:2.3}],START={x:9.35,y:.62+R+.01};
  const GEO={W,H,R,CX,FL,FR,SEG,POST,SLING,BUMP,DROP,STAND,LANEX,LANEY,SPIN,SAUCER,PIV,START,GATE};
  function day(seed,lv){const C=CFG[lv],r=rng(seed*97+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const feat=FEATS[Math.floor(r()*FEATS.length)],hot=Math.floor(r()*3),lit=Math.floor(r()*3);
    return {lv,C,seed,G:C.G,balls:C.balls,save:C.save,feat,hot,lit,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:Math.round({easy:50000,medium:40000,hard:25000,insane:20000}[lv]*(.94+r()*.12)/500)*500}};}
  function start(D){const w={t:0,score:0,mult:1,left:D.balls,ballNo:0,lanes:[0,0,0],drops:[1,1,1],stand:[0,0,0],jack:0,saveT:0,fl:[{a:FREST,up:0,w:0},{a:FREST,up:0,w:0}],ev:[],spinV:0,spinA:0,hold:0,still:0,sx:0,sy:0,over:false,stats:{bump:0,lanes:0,drops:0,jack:0,spin:0,loops:0},b:null,inLane:false};w.lanes[D.lit]=1;newBall(D,w);return w;}
  function newBall(D,w){w.b={x:START.x,y:START.y,vx:0,vy:0,st:'lane'};w.inLane=true;w.ballNo++;w.mult=1;w.cool=0;}
  const add=(D,w,p,kind,x,y)=>{const dbl=D.feat.id===kind?2:1,pts=p*w.mult*dbl;w.score+=pts;w.ev.push({k:'score',pts,x,y});return pts;};
  /* pull back and let go: power 0 to 1 */
  function launch(D,w,power){const b=w.b;if(w.over||!b||b.st!=='lane')return false;if(Math.abs(b.y-START.y)>.2||Math.abs(b.vy)>.5)return false;b.vy=19.5+Math.max(0,Math.min(1,power))*11;b.vx=0;b.st='play';if(w.saveT<=0)w.saveT=D.save;w.ev.push({k:'launch',p:power});return true;}
  function flip(w,side,down){const f=w.fl[side];if(down&&!f.up)w.ev.push({k:'flip',side});f.up=down?1:0;}
  function hitSeg(b,s,e,D,w){const dx=s.x2-s.x1,dy=s.y2-s.y1,l2=dx*dx+dy*dy;let t=((b.x-s.x1)*dx+(b.y-s.y1)*dy)/l2;t=t<0?0:t>1?1:t;const px=s.x1+dx*t,py=s.y1+dy*t,ox=b.x-px,oy=b.y-py,d2=ox*ox+oy*oy;if(d2>=R*R||d2<1e-12)return 0;const d=Math.sqrt(d2),nx=ox/d,ny=oy/d,vn=b.vx*nx+b.vy*ny;b.x=px+nx*R;b.y=py+ny*R;if(vn>=0)return 0;
    b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty;b.vx-=vt*.03*tx;b.vy-=vt*.03*ty;return -vn;}
  function hitCircle(b,c,rad,e){const ox=b.x-c.x,oy=b.y-c.y,rr=rad+R,d2=ox*ox+oy*oy;if(d2>=rr*rr||d2<1e-12)return null;const d=Math.sqrt(d2),nx=ox/d,ny=oy/d,vn=b.vx*nx+b.vy*ny;b.x=c.x+nx*rr;b.y=c.y+ny*rr;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;}return {nx,ny,v:-vn};}
  function tip(side,a){const p=PIV[side],s=side?-1:1;return [p.x+s*Math.cos(a)*FL,p.y+Math.sin(a)*FL];}
  function step(D,w){if(w.over)return;const b=w.b;w.t+=DT;if(w.saveT>0&&b.st!=='lane')w.saveT-=DT;if(w.cool>0)w.cool-=DT;
    /* flippers swing toward where they are told to be */
    for(let i=0;i<2;i++){const f=w.fl[i],to=f.up?FUP:FREST,a0=f.a;f.a+=Math.max(-FW*DT*.6,Math.min(FW*DT,to-f.a));f.w=(f.a-a0)/DT;}
    w.spinA+=w.spinV*DT;w.spinV*=1-1.6*DT;
    if(b.st==='held'){w.hold-=DT;if(w.hold<=0){b.st='play';b.vx=-7-(w.t*7%1)*2;b.vy=-4;w.scool=1.2;w.ev.push({k:'eject'});}return;}
    b.vy-=D.G*DT;b.vx*=1-.05*DT;b.vy*=1-.05*DT;const sp=Math.hypot(b.vx,b.vy);if(sp>34){b.vx*=34/sp;b.vy*=34/sp;}const y0=b.y,x0=b.x;b.x+=b.vx*DT;b.y+=b.vy*DT;
    /* in the shooter lane the ball rests on the plunger; once it clears the top the gate shuts behind it */
    if(w.inLane&&(b.x<8.9||b.y>14.6)){w.inLane=false;}if(!w.inLane&&b.x>9.0&&b.y<13&&b.y>.6&&b.st==='play'){w.inLane=true;b.st='lane';}
    if(b.st==='lane'&&b.y<=START.y&&b.vy<0){b.y=START.y;b.vy=0;b.vx=0;}
    for(let i=0;i<SEG.length;i++){const s=SEG[i];if(s.gate&&w.inLane)continue;const v=hitSeg(b,s,s.kick!=null?.3:s.arch?.25:.45,D,w);if(v>0){if(s.kick!=null&&v>1.6&&w.cool<=0){const dx=s.x2-s.x1,dy=s.y2-s.y1,l=Math.hypot(dx,dy);let nx=-dy/l,ny=dx/l;if((s.kick?-1:1)*nx<0){nx=-nx;ny=-ny;}b.vx+=nx*7.5;b.vy+=ny*7.5+1.5;w.cool=.12;add(D,w,30,'sling',b.x,b.y);w.ev.push({k:'sling',side:s.kick});}else if(v>2.5)w.ev.push({k:'wall',v});}}
    for(let i=0;i<POST.length;i++){const h=hitCircle(b,POST[i],POST[i].r,.6);if(h&&h.v>2.5)w.ev.push({k:'wall',v:h.v});}
    for(let i=0;i<BUMP.length;i++){const h=hitCircle(b,BUMP[i],BUMP[i].r,.5);if(h){b.vx+=h.nx*6.5;b.vy+=h.ny*6.5;w.stats.bump++;add(D,w,i===D.hot?200:100,'bumpers',BUMP[i].x,BUMP[i].y);w.ev.push({k:'bumper',i});}}
    /* drop targets fall when hit; all three down scores big, relights the ball saver and resets them */
    for(let i=0;i<3;i++){const t=DROP[i];if(w.drops[i]){const v=hitSeg(b,{x1:t.x,y1:t.y-t.h/2,x2:t.x,y2:t.y+t.h/2},.35);if(v>.8){w.drops[i]=0;w.stats.drops++;add(D,w,500,'targets',t.x,t.y);w.ev.push({k:'drop',i});if(!w.drops[0]&&!w.drops[1]&&!w.drops[2]){add(D,w,5000,'targets',t.x,9.15);w.saveT=Math.max(w.saveT,D.save);w.reset=1.2;w.ev.push({k:'drops'});}}}
      const s=STAND[i],v=hitSeg(b,{x1:s.x,y1:s.y-s.h/2,x2:s.x,y2:s.y+s.h/2},.5);if(v>.8){add(D,w,250,'targets',s.x,s.y);if(!w.stand[i]){w.stand[i]=1;w.ev.push({k:'stand',i});if(w.stand[0]&&w.stand[1]&&w.stand[2]){w.jack=1;w.ev.push({k:'jacklit'});}}else w.ev.push({k:'stand',i,again:1});}}
    if(w.reset>0){w.reset-=DT;if(w.reset<=0){w.drops=[1,1,1];w.ev.push({k:'dropsup'});}}
    /* top lanes: roll through to light a letter; all three lit raises the multiplier */
    if(y0>LANEY!==b.y>LANEY){for(let i=0;i<3;i++)if(Math.abs(b.x-LANEX[i])<.45){add(D,w,300,'lanes',LANEX[i],LANEY);w.stats.lanes++;if(!w.lanes[i]){w.lanes[i]=1;w.ev.push({k:'lane',i});if(w.lanes[0]&&w.lanes[1]&&w.lanes[2]){w.mult=Math.min(6,w.mult+1);add(D,w,2000,'lanes',CX,LANEY);w.lanes=[0,0,0];w.ev.push({k:'lanes',mult:w.mult});}}else w.ev.push({k:'lane',i,again:1});}}
    /* spinner: a ball passing under it sets it spinning, and it scores as it turns */
    {const s=SPIN,side=(x,y)=>(s.x2-s.x1)*(y-s.y1)-(s.y2-s.y1)*(x-s.x1),a=side(x0,y0),c=side(b.x,b.y);if(a*c<0){const mx=(s.x1+s.x2)/2,my=(s.y1+s.y2)/2;if(Math.hypot(b.x-mx,b.y-my)<.55){const v=Math.hypot(b.vx,b.vy);w.spinV=(c>0?1:-1)*Math.min(60,v*5);const n=Math.max(1,Math.round(v/2.5));w.stats.spin+=n;add(D,w,50*n,'spinner',mx,my);w.ev.push({k:'spin',n});}}}
    /* saucer: a slow ball drops in, scores, and is thrown back out */
    {const dx=b.x-SAUCER.x,dy=b.y-SAUCER.y;if(w.scool>0)w.scool-=DT;else if(dx*dx+dy*dy<.3*.3&&Math.hypot(b.vx,b.vy)<9&&b.st==='play'){b.x=SAUCER.x;b.y=SAUCER.y;b.vx=b.vy=0;b.st='held';w.hold=.9;const p=add(D,w,w.jack?10000:1500,'saucer',SAUCER.x,SAUCER.y);if(w.jack){w.stats.jack++;w.jack=0;w.stand=[0,0,0];}w.ev.push({k:'saucer',pts:p,jack:p>=10000});}}
    /* flippers */
    for(let i=0;i<2;i++){const f=w.fl[i],p=PIV[i],s=i?-1:1,ex=s*Math.cos(f.a)*FL,ey=Math.sin(f.a)*FL;let t=((b.x-p.x)*ex+(b.y-p.y)*ey)/(FL*FL);t=t<0?0:t>1?1:t;const qx=p.x+ex*t,qy=p.y+ey*t,ox=b.x-qx,oy=b.y-qy,rr=R+FR*(1-.35*t),d2=ox*ox+oy*oy;if(d2>=rr*rr||d2<1e-12)continue;
      const d=Math.sqrt(d2),nx=ox/d,ny=oy/d,om=s*f.w,svx=-om*(qy-p.y),svy=om*(qx-p.x),rvx=b.vx-svx,rvy=b.vy-svy,vn=rvx*nx+rvy*ny;b.x=qx+nx*rr;b.y=qy+ny*rr;if(vn<0){const e=Math.abs(f.w)>1?.55:.3;b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;if(Math.abs(f.w)>1&&-vn>3)w.ev.push({k:'shot',side:i,v:-vn});}}
    /* a ball that has stopped dead somewhere gets a nudge */
    if(b.st==='play'){if(Math.hypot(b.x-w.sx,b.y-w.sy)>.25){w.sx=b.x;w.sy=b.y;w.still=0;}else{w.still+=DT;if(w.still>3.5){b.vx+=(w.t*13%1-.5)*5;b.vy+=3.5;w.still=0;w.ev.push({k:'nudge'});}}}
    /* drain */
    if(b.y<-.6){if(w.saveT>0){w.ev.push({k:'drain',saved:1});w.saveT=Math.min(w.saveT,2.5);w.ballNo--;newBall(D,w);w.mult=Math.max(1,w.multKeep||1);}else{w.left--;w.ev.push({k:'drain',saved:0,left:w.left});if(w.left<=0){w.over=true;w.b.st='gone';w.ev.push({k:'over'});}else newBall(D,w);}}
    if(!(b.x===b.x)||b.x<-2||b.x>12||b.y>20){w.ev.push({k:'lost'});newBall(D,w);w.ballNo--;}}
  return {GEO,CFG,DT,FREST,FUP,day,start,step,launch,flip,tip,rng};
})();
if(typeof module!=='undefined')module.exports=PB;
