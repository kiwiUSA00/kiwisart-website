/* Penalty: rules. A shootout against today's rival: five kicks each, then sudden death. You take a kick, then you keep goal.
   The keeper learns where you like to shoot. The rival's run-up usually gives away his side, but not always.
   Goal units are metres: x across (-3.66..3.66), y up (0..2.44). */
const PK=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const GW=3.66,GH=2.44,BR=.11,MAXR=10;
  const CFG={easy:{t:'Sunday league',wob:.3,reach:.95,learn:.25,tell:.9,acc:.5,you:1.35},medium:{t:'County cup',wob:.38,reach:1.05,learn:.4,tell:.8,acc:.62,you:1.22},hard:{t:'Pro',wob:.46,reach:1.15,learn:.55,tell:.7,acc:.74,you:1.1},insane:{t:'World final',wob:.54,reach:1.25,learn:.7,tell:.6,acc:.84,you:1.0}};
  const NAMES=['Rovers','Athletic','United','Wanderers','City','Albion','Rangers','Harriers','Town','Corinthians'];
  /* the rival's kicks are fixed for the day: where each one goes, and whether the run-up tells the truth */
  function day(seed,lv){const C=CFG[lv],r=rng(seed*41+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const name=NAMES[Math.floor(r()*NAMES.length)],fav=r()<.5?-1:1,g=()=>(r()+r()+r()+r()-2)*.87,kicks=[];
    for(let i=0;i<MAXR;i++){const u=r(),side=u<.5?fav:u<.85?-fav:0,good=r()<C.acc,hi=r()<.4,off=r()<.07;let x=side*(good?2.9:1.9)+g()*.5,y=(hi?1.75:.5)+g()*.35;if(off){x=side?side*(GW+.5+r()*.6):x;y=side?y:GH+.5;}y=Math.max(BR,y);
      kicks.push({x:+x.toFixed(2),y:+y.toFixed(2),side,tell:r()<C.tell?side:(side===0?(r()<.5?-1:1):-side)});}
    return {lv,C,seed,name,kicks,ph:[r()*6.28,r()*6.28,r()*6.28,r()*6.28],ks:Array.from({length:MAXR},()=>[r(),r()])};}
  /* nerves: the aim sways, settles for a moment, and sways more as the shootout tightens */
  const TB=1.7,MOVE=.7;
  function wob(D,t,press){const p=((t+.4)%TB)/TB,still=p>=MOVE,env=still?.25:.45+.55*Math.sin(Math.PI*p/MOVE),a=D.C.wob*(press?1.3:1),q=D.ph;
    return {x:a*env*(Math.sin(t*2.1+q[0])*.6+Math.sin(t*3.7+q[1])*.4),y:a*.6*env*(Math.cos(t*1.8+q[2])*.6+Math.sin(t*4.3+q[3])*.4),still};}
  /* where the keeper goes for your kick number i, given the kicks you have already taken (hist: [[x,y],...]). He leans toward your habits. */
  function dive(D,i,hist){const u=D.ks[i%MAXR],w=[1,.7,1];hist.forEach(h=>{w[h[0]<-1.2?0:h[0]>1.2?2:1]+=D.C.learn*3;});const tot=w[0]+w[1]+w[2];let s=u[0]*tot,k=0;while(k<2&&s>w[k]){s-=w[k];k++;}
    const hi=hist.filter(h=>h[1]>1.2).length,ph=hist.length?(.4*(1-D.C.learn)+D.C.learn*hi/hist.length):.4;return {x:(k-1)*2.45,y:u[1]<ph?1.7:.65,side:k-1};}
  /* your kick: aimed at (ax,ay) at time t. Returns {x,y,res:'goal'|'save'|'post'|'bar'|'wide'|'over', k:{x,y}} */
  function kick(D,i,hist,ax,ay,t,press){const w=wob(D,t,press),r=rng(D.seed*313+i*17+hist.length*5+3);r();const g=()=>(r()+r()+r()+r()-2)*.87,x=ax+w.x+g()*.12,y=Math.max(BR,ay+w.y+g()*.1),k=dive(D,i,hist);
    let res='goal';if(Math.abs(x)>GW+BR)res='wide';else if(y>GH+BR)res='over';else if(Math.abs(x)>GW-BR)res='post';else if(y>GH-BR)res='bar';else if(Math.hypot((x-k.x)/D.C.reach,(y-k.y)/.8)<1)res='save';return {x,y,res,k,sx:ax+w.x,sy:ay+w.y};}
  /* the rival's kick number i against your dive at (dx,dy), or null if you did not move */
  function face(D,i,dx,dy){const k=D.kicks[i%MAXR];let res='goal';if(Math.abs(k.x)>GW+BR)res='wide';else if(k.y>GH+BR)res='over';else if(Math.abs(k.x)>GW-BR)res='post';else if(k.y>GH-BR)res='bar';else{const px=dx==null?0:dx,py=dy==null?1:dy;if(Math.hypot((k.x-px)/D.C.you,(k.y-py)/.85)<1)res='save';}return {x:k.x,y:k.y,res};}
  /* the state of the shootout from the two lists of results (true = scored). {over, win, lose, round, turn:'you'|'riv'} */
  function status(me,riv){const a=me.filter(Boolean).length,b=riv.filter(Boolean).length,n=me.length,m=riv.length;let over=false;
    if(n<=5&&m<=5){if(a>b+(5-m)||b>a+(5-n))over=true;if(n===5&&m===5&&a!==b)over=true;}else if(n===m&&a!==b)over=true;if(!over&&n>=MAXR&&m>=MAXR)over=true;
    return {over,win:over&&a>b,lose:over&&b>a,gf:a,ga:b,turn:n===m?'you':'riv',round:Math.min(n,m)};}
  return {GW,GH,BR,MAXR,TB,MOVE,CFG,day,wob,dive,kick,face,status,rng};
})();
if(typeof module!=='undefined')module.exports=PK;
