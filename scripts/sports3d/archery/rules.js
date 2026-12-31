/* Archery: rules. Three ends of three arrows. Draw, let the sight settle, and loose before your arm tires.
   The wind pushes every arrow sideways: read the flags and aim off. Target units are metres from the centre, y up. */
const AR=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const N=9;
  const CFG={easy:{t:'Club · 30 m',dist:30,face:.4,wind:2.2,show:2,dk:6.5},medium:{t:'County · 50 m',dist:50,face:.61,wind:3.2,show:1,dk:3},hard:{t:'Olympic · 70 m',dist:70,face:.61,wind:4.5,show:1,dk:1.55},insane:{t:'Championship · 90 m',dist:90,face:.61,wind:6,show:0,dk:1.15}};
  function day(seed,lv){const C=CFG[lv],r=rng(seed*29+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const w=(r()<.5?-1:1)*C.wind*(.35+.65*r());
    return {lv,C,seed,wind:+w.toFixed(1),gust:Array.from({length:N},()=>+(1+(r()-.5)*.36).toFixed(2)),ph:[r()*6.28,r()*6.28,r()*6.28,r()*6.28]};}
  /* dk: how hard the wind pushes at this range. Without it the short ranges barely drifted and an archer who never moved the sight off the gold won nearly every day (Dec 30 2026) */
  const dK=D=>.03*Math.pow(D.C.dist/70,1.6)*(D.C.dk||1),drift=(D,k)=>D.wind*D.gust[k%N]*dK(D);
  function score(D,x,y){const r=Math.hypot(x,y),F=D.C.face;return r>=F?{v:0,X:false}:{v:10-Math.floor(r/(F/10)),X:r<F/20};}
  /* how steady the bow arm is h seconds after reaching full draw: wild at first, calm for a while, then it tires */
  const DRAW=.75,S0=1.0,S1=2.5;
  function env(h){return h<.9?2.4-1.6*(h/.9):h<2.6?.8-.3*Math.sin(Math.PI*(h-.9)/1.7):.8+(h-2.6)*1.1;}
  function wob(D,t,h){const a=.0023*D.C.dist*env(Math.max(0,h)),q=D.ph,tr=h>2.6?Math.min(1,(h-2.6)/1.5)*a*.35:0;
    return {x:a*(Math.sin(t*1.7+q[0])*.6+Math.sin(t*3.9+q[1])*.4)+tr*Math.sin(t*33),y:a*(Math.cos(t*1.3+q[2])*.6+Math.sin(t*4.7+q[3])*.4)+tr*Math.cos(t*29),still:h>=S0&&h<=S1};}
  /* arrow k (0..8) loosed at time t, h seconds into the hold, with the sight at (ax,ay) */
  function shot(D,ax,ay,t,h,k){const w=wob(D,t,h),r=rng(D.seed*211+k*13+5);r();const g=()=>(r()+r()+r()+r()-2)*.87,s=.0002*D.C.dist;
    const x=ax+w.x+drift(D,k)+g()*s,y=ay+w.y+g()*s;return Object.assign({x,y,sx:ax+w.x,sy:ay+w.y},score(D,x,y));}
  function bot(D,know){let tot=0,xs=0;for(let k=0;k<N;k++){const s=shot(D,know?-D.wind*dK(D):0,0,3.1+k*7.3,1.75,k);tot+=s.v;xs+=s.X?1:0;}return [tot,xs];}
  const NEED={easy:80,medium:78,hard:74,insane:68};
  /* today's rival shoots at the next target: nine arrows worked out from the day. Returns {name, a:[{x,y,v,X}], total, xs} */
  const NAMES=['Kit','Aroha','Sven','Lucia','Tomas','Yuki','Noor','Hale','Petra','Jude'],SIG={easy:1.05,medium:1.25,hard:1.6,insane:2.1};
  function rival(D){const r=rng(D.seed*613+{easy:21,medium:22,hard:23,insane:24}[D.lv]);r();const name=NAMES[Math.floor(r()*NAMES.length)],g=()=>(r()+r()+r()+r()-2)*.87,ring=D.C.face/10,a=[];
    for(let k=0;k<N;k++){const x=g()*SIG[D.lv]*ring*1.6,y=g()*SIG[D.lv]*ring*1.6;a.push(Object.assign({x,y},score(D,x,y)));}return {name,a,total:a.reduce((t,v)=>t+v.v,0),xs:a.filter(v=>v.X).length};}
  return {CFG,N,DRAW,S0,S1,day,drift,score,env,wob,shot,bot,rival,NEED,rng};
})();
if(typeof module!=='undefined')module.exports=AR;
