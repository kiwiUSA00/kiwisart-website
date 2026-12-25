/* Slugger: rules. A home-run derby: ten pitches, and your score is the total distance of your fair hits in feet, plus 100 for every home run.
   Each pitch has a type (fastball, changeup, curve, slider), a flight time, a spot where it crosses the plate and a late break.
   A swing is a moment and a place: when you swing, and where the barrel of the bat is. Timing sets how squarely you meet it and which way it goes
   (early pulls it left, late pushes it right, too far either way is foul). Height sets the launch: under the ball lifts it, over it tops it.
   x is right, y is up, the plate is at z=0 and the pitcher is at negative z. Shared by the page and the test bots. */
const SL=(function(){
  const REL=[0,1.85,-17.2],ZONE={x:.22,y0:.5,y1:1.1},LEAD=.1,N=10,FT=3.281;
  const CFG={easy:{t:'Batting practice',T:[1.05,1.2],brk:.06,W:.13,bar:.2,show:0,mix:['fast','fast','change'],rv:[.5,.6]},medium:{t:'Sandlot',T:[.86,1.0],brk:.18,W:.1,bar:.17,show:.45,mix:['fast','fast','change','curve'],rv:[.52,.62]},
    hard:{t:'Minor league',T:[.72,.86],brk:.3,W:.082,bar:.15,show:.72,mix:['fast','change','curve','slider'],rv:[.54,.64]},insane:{t:'The show',T:[.6,.74],brk:.42,W:.066,bar:.135,show:2,mix:['fast','fast','change','curve','slider'],rv:[.56,.66]}};
  /* about what a good hitter totals on each level, found by simulation */
  const BASE={easy:3300,medium:3000,hard:2900,insane:2700};
  const NAMES=['Babe','Hank','Dottie','Rube','Cy','Mookie','Satch','Yogi','Lefty','Pee Wee'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function day(seed,lv){const C=CFG[lv],r=rng(seed*239+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const P=[];
    for(let i=0;i<N;i++){const type=C.mix[Math.floor(r()*C.mix.length)],f=r();let T=C.T[0]+f*(C.T[1]-C.T[0])*.5,bx=0,by=0;
      if(type==='change'){T=C.T[1]*(1.08+r()*.1);by=-C.brk*.5;}else if(type==='curve'){T=C.T[0]+(C.T[1]-C.T[0])*(.6+r()*.4);by=-C.brk*(.8+r()*.4);bx=(r()-.5)*C.brk*.5;}else if(type==='slider'){T=C.T[0]+(C.T[1]-C.T[0])*(.3+r()*.4);bx=(r()<.5?-1:1)*C.brk*(.8+r()*.4);by=-C.brk*.25;}else by=C.brk*.25;
      P.push({type,T:+T.toFixed(3),x:+((r()-.5)*.48).toFixed(3),y:+(.5+r()*.6).toFixed(3),bx:+bx.toFixed(3),by:+by.toFixed(3),wind:.75+r()*.35});}
    return {lv,C,seed,P,n:N,W:C.W,bar:C.bar,show:C.show,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:Math.round(BASE[lv]*(C.rv[0]+r()*(C.rv[1]-C.rv[0]))/10)*10}};}
  /* where the ball is, u from 0 (release) to 1 (the plate) and a little beyond */
  function pos(p,u){const k=2*(u*u-u),lift=.5*4*u*(1-u);return [REL[0]+(p.x-REL[0])*u+p.bx*k,REL[1]+(p.y-REL[1])*u+p.by*k+lift*(u<=1?1:0),REL[2]*(1-u)];}
  /* the outfield wall, by direction: 325 ft down the lines, 400 to center */
  const fence=sp=>99+23*Math.cos(sp*2*Math.PI/180);
  /* a swing: dt is how late the barrel reaches the plate (seconds, negative = early); cx,cy where the barrel is */
  function swing(D,p,dt,cx,cy){const W=D.W,B=D.bar,e=Math.hypot(cx-p.x,cy-p.y),at=Math.abs(dt);
    if(at>W*1.7)return {k:'miss',why:dt<0?'early':'late',dt,e};if(e>B*1.45)return {k:'miss',why:Math.abs(cy-p.y)>Math.abs(cx-p.x)?(cy>p.y?'over':'under'):(cx>p.x?'outside':'inside'),dt,e};
    const qt=Math.max(0,1-Math.pow(at/W,1.6)),qp=Math.max(0,1-Math.pow(e/B,1.6)),q=qt*qp,spray=dt/W*40;
    if(q<.04||Math.abs(spray)>45)return {k:'foul',why:Math.abs(spray)>45?(dt<0?'early':'late'):'tip',dt,e,spray,q};
    const ev=26+25*q,la=Math.max(-8,Math.min(58,25+(p.y-cy)/B*30)),lr=la*Math.PI/180;let d;
    if(la<7)d=ev*(.55+Math.max(0,la)/14);else d=ev*ev*Math.sin(2*lr)/9.81*.6;
    const fz=fence(spray),hr=la>=13&&d>fz;return {k:hr?'hr':'hit',d,feet:Math.round(d*FT),la,ev,spray,q,pts:Math.round(d*FT)+(hr?100:0),dt,e,fence:fz};}
  /* the hit ball in flight: s is the distance covered so far */
  const height=(r,s)=>Math.max(0,1*(1-s/r.d)+Math.tan(Math.max(1,r.la)*Math.PI/180)*s*(1-s/r.d)*1.1);
  const hang=r=>r.la<7?.9+r.d/45:1.5+r.d/38;
  const total=got=>got.reduce((a,g)=>a+(g.pts||0),0);
  return {REL,ZONE,LEAD,N,FT,CFG,day,pos,fence,swing,height,hang,total,rng};
})();
if(typeof module!=='undefined')module.exports=SL;
