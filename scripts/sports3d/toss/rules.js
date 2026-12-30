/* Toss: rules. Cornhole. You and a rival take turns tossing four bags each at a sloped board with a hole near the top; the rival goes first.
   A bag on the board is 1, a bag in the hole is 3, and each frame only the difference scores (3 v 1 gives the leader 2).
   A toss is set by a mark (where the bag should come to rest on a still day) and a style: a low Slide that lands short and skids up the board,
   or a high Lob that drops almost dead. Each day has its own breeze (it moves where bags land, lobs most) and its own board (slick or sticky).
   x runs across the board, y runs up it from the front edge. All the physics is here so the page and the test bots share it. */
const TO=(function(){
  const W=.61,L=1.22,HX=0,HY=.99,HR=.076,BR=.082,CAP=.06,A0=3.2,SLIDE=[.5,.1],DT=1/240,THROW=8.2;
  /* Dec 30 2026: harder on every level. Before, the breeze never changed, so one good spot won every time. Now every toss has its own breeze: it blows harder or
     softer than today's (gust = how far, as a fraction) and swings to a side (turn = how far, in radians). The rival reads each toss's breeze, then misses by its
     noise. hint 2: the page says in plain words how strong this breeze is and which way it pushes, never a number. Otherwise the pennant only. */
  const CFG={easy:{t:'Backyard',frames:3,f:[.9,1.12],wind:.11,gust:.6,turn:.9,hint:2,noise:[.06,.095],see:1},medium:{t:'Tailgate',frames:4,f:[.84,1.2],wind:.14,gust:.7,turn:1.2,noise:[.052,.082],see:1},
    hard:{t:'League night',frames:4,f:[.78,1.28],wind:.16,gust:.7,turn:1.5,noise:[.05,.078],see:0},insane:{t:'Championship',frames:5,f:[.72,1.34],wind:.19,gust:.8,turn:1.9,noise:[.045,.07],see:0}};
  const NAMES=['Buck','Daisy','Otis','Mabel','Cooper','Sadie','Hoss','June','Rusty','Pearl'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const gauss=r=>{let u=0;for(let i=0;i<6;i++)u+=r();return (u-3)/.7071;};
  function day(seed,lv){const C=CFG[lv],r=rng(seed*173+{easy:1,medium:2,hard:3,insane:4}[lv]);r();let f=C.f[0]+r()*(C.f[1]-C.f[0]);if(Math.abs(f-1)<.05)f+=f<1?-.05:.05;
    const m=C.wind*(.6+.4*r()),a=(r()<.5?0:Math.PI)+(r()-.5)*1.5;/* mostly across, sometimes with a head or tail part */
    return {lv,C,seed,f:+f.toFixed(3),wx:+(Math.cos(a)*m).toFixed(3),wy:+(Math.sin(a)*m).toFixed(3),frames:C.frames,per:4,rival:{name:NAMES[Math.floor(r()*NAMES.length)]},ns:Math.floor(r()*1e9)};}
  const world=()=>({b:[],t:0});
  /* direction a bag travels along the board, from the thrower's spot to the mark */
  const dirTo=(tx,ty)=>{const dx=tx,dy=ty+THROW,d=Math.hypot(dx,dy);return [dx/d,dy/d];};
  /* where the bag lands on a still day so that it stops on the mark */
  function plan(tx,ty,loft){const d=dirTo(tx,ty),s=SLIDE[loft];return {lx:tx-d[0]*s,ly:ty-d[1]*s,dx:d[0],dy:d[1],s};}
  /* start a toss: returns the bag, in the air, with the spot it will really land on today */
  /* the breeze is never steady. For toss number n of the level (the same for everyone that day) it blows harder or softer than today's breeze (gust) and swings to one side (turn, in radians) */
  function wind(D,n){const G=D.C.gust||0,T=D.C.turn||0;if(n==null||(!G&&!T))return {wx:D.wx,wy:D.wy,g:1};const r=rng(D.ns+(n+1)*104729);r();const g=1+(r()*2-1)*G,a=(r()*2-1)*T,c=Math.cos(a),sn=Math.sin(a);
    return {wx:+((D.wx*c-D.wy*sn)*g).toFixed(4),wy:+((D.wx*sn+D.wy*c)*g).toFixed(4),g:+g.toFixed(3)};}
  const gust=(D,n)=>wind(D,n).g;
  function toss(D,w,who,tx,ty,loft,n){const p=plan(tx,ty,loft),k=loft?1.7:1,wd=wind(D,n),b={who,loft,tx,ty,lx:p.lx+wd.wx*k,ly:p.ly+wd.wy*k,dx:p.dx,dy:p.dy,x:0,y:0,vx:0,vy:0,on:false,air:true,inn:false,off:null,sp:0};w.b.push(b);return b;}
  const onBoard=(x,y)=>Math.abs(x)<=W/2+.02&&y>=-.02&&y<=L+.02;
  /* the bag comes down */
  function land(D,w,b,ev){b.air=false;b.x=b.lx;b.y=b.ly;if(!onBoard(b.x,b.y)){b.off='ground';if(ev)ev.push({k:'ground',b});return;}
    if(Math.hypot(b.x-HX,b.y-HY)<CAP*(b.loft?1:.8)){b.inn=true;b.air=false;b.mail=true;if(ev)ev.push({k:'in',b,mail:true});return;}
    const v=Math.sqrt(2*A0*SLIDE[b.loft]);b.vx=b.dx*v;b.vy=b.dy*v;b.on=true;if(ev)ev.push({k:'land',b});}
  function step(D,w,ev){let moving=false;const a=A0*D.f,bs=w.b;
    for(const b of bs){if(!b.on)continue;const s=Math.hypot(b.vx,b.vy);if(s<.03){b.vx=b.vy=0;continue;}moving=true;const dec=Math.min(s,a*DT);b.vx-=b.vx/s*dec;b.vy-=b.vy/s*dec;b.x+=b.vx*DT;b.y+=b.vy*DT;b.sp+=s*DT;
      if(Math.hypot(b.x-HX,b.y-HY)<CAP&&s<2.6){b.on=false;b.inn=true;if(ev)ev.push({k:'in',b});continue;}
      if(!onBoard(b.x,b.y)){b.on=false;b.off=b.y>L?'back':b.y<0?'front':'side';if(ev)ev.push({k:'off',b});}}
    for(let i=0;i<bs.length;i++){const A=bs[i];if(!A.on)continue;for(let j=i+1;j<bs.length;j++){const B=bs[j];if(!B.on)continue;let dx=B.x-A.x,dy=B.y-A.y,d2=dx*dx+dy*dy;if(d2>=4*BR*BR)continue;if(d2<1e-8){dx=.001;dy=.001;d2=2e-6;}const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,rel=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny,ov=(2*BR-d)/2;A.x-=nx*ov;A.y-=ny*ov;B.x+=nx*ov;B.y+=ny*ov;
        if(rel<0){const jv=-(1+.25)*rel/2;A.vx-=jv*nx;A.vy-=jv*ny;B.vx+=jv*nx;B.vy+=jv*ny;if(ev)ev.push({k:'hit',v:-rel,x:(A.x+B.x)/2,y:(A.y+B.y)/2});}
        else if(ov>.004){/* a bag dropped on top of another: both get shoved apart */A.vx-=nx*.5;A.vy-=ny*.5;B.vx+=nx*.5;B.vy+=ny*.5;}}}
    w.t+=DT;return moving;}
  function run(D,w){for(const b of w.b)if(b.air)land(D,w,b,null);let n=0;while(step(D,w,null)&&n++<4000);}
  const pts=(w,who)=>w.b.reduce((s,b)=>s+(b.who!==who?0:b.inn?3:b.on?1:0),0);
  function score(w){const a=pts(w,0),b=pts(w,1);return {me:a,riv:b,who:a>b?0:b>a?1:-1,pts:Math.abs(a-b)};}
  const diff=(w,who)=>{const s=score(w);return who===0?s.me-s.riv:s.riv-s.me;};
  const copy=w=>({b:w.b.map(b=>Object.assign({},b)),t:0});
  /* the rival: try a grid of tosses on today's real conditions, keep the best, then miss by a little */
  function rivalPick(D,w,shotNo,n){const r=rng(D.ns+shotNo*7919),wd=wind(D,n),D0=D;D=Object.assign({},D0,{wx:wd.wx,wy:wd.wy,C:Object.assign({},D0.C,{gust:0,turn:0})});let best=null;/* the rival reads this toss's breeze too */
    for(let loft=0;loft<2;loft++)for(let i=0;i<7;i++){const tx=-.21+i*.07;for(let k=0;k<11;k++){const ty=.3+k*.085;const c=copy(w),b=toss(D,c,1,tx-D.wx*(loft?1.7:1),ty-D.wy*(loft?1.7:1),loft);run(D,c);let v=diff(c,1)*10;if(b.on)v+=1.2-Math.hypot(b.x-HX,b.y-HY)*1.6;if(b.off)v-=3;v+=r()*.2;if(!best||v>best.v)best={v,tx:b.tx,ty:b.ty,loft};}}
    const C=D.C;return {tx:best.tx+gauss(r)*C.noise[0],ty:best.ty+gauss(r)*C.noise[1],loft:best.loft,plan:best};}
  return {W,L,HX,HY,HR,BR,CAP,A0,SLIDE,DT,THROW,CFG,day,world,plan,wind,gust,toss,land,step,run,pts,score,diff,copy,rivalPick,onBoard,rng,gauss};
})();
if(typeof module!=='undefined')module.exports=TO;
