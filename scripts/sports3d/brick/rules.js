/* Brick: rules. A paddle, a ball and a wall. Clear every brick as fast as you can; where the ball meets the paddle sets the angle it leaves at.
   Units: the court is W wide and H tall, y up. Bricks are BW x BH. */
const BR=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const W=10,H=15,COLS=8,BW=W/COLS,BH=.5,RAD=.2,PY=.9,PH=.3,TOP=H-1.6,PEN=5;
  const CFG={easy:{t:'Warm-up · 4 rows',rows:4,pw:2.6,sp:7.5,hard:0,per:1.3},medium:{t:'Club · 5 rows',rows:5,pw:2.3,sp:8.5,hard:.15,per:1.22},hard:{t:'Arcade · 6 rows',rows:6,pw:2.0,sp:9.5,hard:.25,per:1.15},insane:{t:'Legend · 7 rows',rows:7,pw:1.7,sp:10.5,hard:.35,per:1.1}};
  const NAMES=['Dot','Rico','Pixel','Bea','Atari?','Juno','Max','Zed','Lux','Kit'].map(n=>n.replace('?','')),SHAPES=['full','gaps','pyramid','diamond','columns','checker'];
  function day(seed,lv){const C=CFG[lv],r=rng(seed*53+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const shape=SHAPES[Math.floor(r()*SHAPES.length)],bricks=[];
    for(let j=0;j<C.rows;j++)for(let i=0;i<COLS;i++){const m=Math.min(i,COLS-1-i);let on=true;if(shape==='gaps')on=(i+j*3)%4!==0;else if(shape==='pyramid')on=m>=C.rows-1-j-1||j===0?m>=Math.max(0,j-1)*0&&m>=(C.rows-1-j)*.5-.5:m>=(C.rows-1-j)*.5-.5;else if(shape==='diamond')on=Math.abs(i-3.5)+Math.abs(j-(C.rows-1)/2)*1.4<4.2;else if(shape==='columns')on=i%3!==2;else if(shape==='checker')on=(i+j)%2===0||j===C.rows-1;
      if(on)bricks.push({i,j,x:i*BW,y:TOP-(j+1)*BH,hp:(u=>u<C.hard*.35?3:u<C.hard?2:1)(r())});}
    const n=bricks.reduce((a,b)=>a+b.hp,0),name=NAMES[Math.floor(r()*NAMES.length)];return {lv,C,seed,shape,bricks,hits:n,rival:{name,time:+((62+n*.35)*C.per*(.94+r()*.12)).toFixed(1)}};}
  function start(D){return {b:{x:W/2,y:PY+PH/2+RAD,vx:0,vy:0,stuck:true},px:W/2,hp:D.bricks.map(b=>b.hp),left:D.bricks.length,t:0,lost:0,sp:D.C.sp,hitsN:0};}
  function launch(D,st){if(!st.b.stuck)return;const a=(-.35+.7*((st.hitsN*37%100)/100));st.b.vx=Math.sin(a)*st.sp;st.b.vy=Math.cos(a)*st.sp;st.b.stuck=false;}
  /* advance dt seconds with the paddle centre at px. Returns the events of the step: wall, paddle, brick (index, dead), lost, clear */
  function step(D,st,px,dt){const ev=[],C=D.C,hw=C.pw/2;st.px=Math.max(hw,Math.min(W-hw,px));const b=st.b;if(b.stuck){b.x=st.px;b.y=PY+PH/2+RAD;return ev;}st.t+=dt;
    const n=Math.max(1,Math.ceil(dt*st.sp/(RAD*.6))),h=dt/n;
    for(let s=0;s<n;s++){b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.x<RAD&&b.vx<0){b.x=RAD;b.vx=-b.vx;ev.push({k:'wall'});}else if(b.x>W-RAD&&b.vx>0){b.x=W-RAD;b.vx=-b.vx;ev.push({k:'wall'});}if(b.y>H-RAD&&b.vy>0){b.y=H-RAD;b.vy=-b.vy;ev.push({k:'wall'});}
      if(b.vy<0&&b.y-RAD<PY+PH/2&&b.y>PY-PH/2&&Math.abs(b.x-st.px)<hw+RAD*.8){const u=Math.max(-1,Math.min(1,(b.x-st.px)/hw)),a=u*1.05;st.sp=Math.min(C.sp*1.45,st.sp*1.012);b.vx=Math.sin(a)*st.sp;b.vy=Math.cos(a)*st.sp;b.y=PY+PH/2+RAD;ev.push({k:'paddle',u});}
      if(b.y<-.6){st.lost++;b.stuck=true;b.vx=b.vy=0;st.sp=Math.max(C.sp,st.sp*.9);ev.push({k:'lost'});return ev;}
      if(b.y+RAD>TOP-C.rows*BH-.01&&b.y-RAD<TOP+.01){for(let k=0;k<D.bricks.length;k++){if(st.hp[k]<=0)continue;const q=D.bricks[k],cx=Math.max(q.x+.03,Math.min(q.x+BW-.03,b.x)),cy=Math.max(q.y+.03,Math.min(q.y+BH-.03,b.y)),dx=b.x-cx,dy=b.y-cy;if(dx*dx+dy*dy>=RAD*RAD)continue;
          if(Math.abs(dx)>Math.abs(dy)){b.vx=dx>0?Math.abs(b.vx):-Math.abs(b.vx);}else{b.vy=dy>0?Math.abs(b.vy):-Math.abs(b.vy);}st.hp[k]--;st.hitsN++;const dead=st.hp[k]<=0;if(dead)st.left--;ev.push({k:'brick',i:k,dead});if(st.left<=0){ev.push({k:'clear'});b.stuck=true;return ev;}break;}}
      if(Math.abs(b.vy)<st.sp*.18){b.vy=(b.vy<0?-1:1)*st.sp*.18;const l=Math.hypot(b.vx,b.vy);b.vx*=st.sp/l;b.vy*=st.sp/l;}}
    return ev;}
  /* a stand-in player: follows the ball with a lag and some aim toward the remaining bricks */
  function sim(D,skill){const st=start(D);let px=W/2,g=0;const r=rng(D.seed+99);launch(D,st);while(st.left>0&&st.t<600&&st.lost<50){const b=st.b;if(b.stuck){launch(D,st);}let tx=b.x;if(b.vy<0){const live=D.bricks.filter((q,k)=>st.hp[k]>0),tg=live[Math.floor(live.length/2)]||{x:W/2},want=Math.max(-.8,Math.min(.8,(tg.x+BW/2-b.x)/6));tx=b.x-want*D.C.pw/2;}
      px+=Math.max(-skill*.3,Math.min(skill*.3,tx-px+ (r()-.5)*(1-skill)*1.2));const ev=step(D,st,px,1/60);g++;}return {t:st.t+st.lost*PEN,lost:st.lost,left:st.left};}
  return {W,H,COLS,BW,BH,RAD,PY,PH,TOP,PEN,CFG,day,start,launch,step,sim,rng};
})();
if(typeof module!=='undefined')module.exports=BR;
