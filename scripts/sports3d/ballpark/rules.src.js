/* Ballpark: the rules. Five "how many, how far, what year" questions a day. You give a number and say how sure you are:
   a tight band scores more than a wide one, but only if the true answer falls inside it.
   Questions come from facts.txt (hand-written) and from figures worked out from map data: straight-line distances between cities,
   distances from the equator, and country populations (2019 estimates from Natural Earth). rules.js is built by build_rules.py. */
const BP=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const LV=['easy','medium','hard','insane'],N=5,PTS=[30,20,10],NAMES=['Tight','Fair','Wide'],
    CFG={easy:{t:'Easy',pct:[10,25,50],yrs:[5,20,60]},medium:{t:'Medium',pct:[7,20,40],yrs:[4,15,50]},hard:{t:'Hard',pct:[5,15,30],yrs:[3,10,35]},insane:{t:'Expert',pct:[3,10,25],yrs:[2,7,25]}};
  const FACTS=__FACTS__,CITIES=__CITIES__,COUNTRIES=__COUNTRIES__,H=FACTS.length,RAD=Math.PI/180;
  const PERM=(()=>{const R=rng(771177),p=FACTS.map((_,i)=>i);for(let i=H-1;i>0;i--){const j=Math.floor(R()*(i+1));[p[i],p[j]]=[p[j],p[i]];}return p;})();
  const miles=(a,b,c,d)=>{const dl=(c-a)*RAD,dn=(d-b)*RAD,h=Math.sin(dl/2)**2+Math.cos(a*RAD)*Math.cos(c*RAD)*Math.sin(dn/2)**2;return 3958.8*2*Math.asin(Math.min(1,Math.sqrt(h)));};
  const fact=i=>{const f=FACTS[i];return {q:f[0],a:f[1],unit:f[2],kind:f[3],src:'fact'};};
  function dist(R,used){for(let t=0;t<200;t++){const a=CITIES[Math.floor(R()*CITIES.length)],b=CITIES[Math.floor(R()*CITIES.length)];if(a===b||a[1]===b[1]||used[a[0]]||used[b[0]])continue;const m=miles(a[2],a[3],b[2],b[3]);if(m<300)continue;used[a[0]]=used[b[0]]=1;return {q:'How many miles is it from '+a[0]+' to '+b[0]+', in a straight line over the Earth?',a:Math.round(m),unit:'miles',kind:'n',src:'dist'};}}
  function north(R,used){for(let t=0;t<200;t++){const a=CITIES[Math.floor(R()*CITIES.length)];if(used[a[0]]||Math.abs(a[2])<8)continue;used[a[0]]=1;return {q:'How many miles is '+a[0]+' from the equator?',a:Math.round(miles(a[2],a[3],0,a[3])),unit:'miles',kind:'n',src:'north'};}}
  function pop(R){const c=COUNTRIES[Math.floor(R()*COUNTRIES.length)];return {q:'How many million people live in '+c[0]+'? (2019 estimate)',a:c[1],unit:'million people',kind:'n',src:'pop'};}
  /* a day: two facts and three worked-out figures. Each level starts a quarter of the way further round the fact list, so no two levels share a fact on one day. */
  function day(seed,lv){const li=LV.indexOf(lv),d=seed-20261206,R=rng(seed*37+li*1009+3),used={};let f0,f1;if(d>=0&&d<40000){const at=(d*2+li*Math.floor(H/4))%H;f0=PERM[at];f1=PERM[(at+1)%H];}else{f0=Math.floor(R()*H);f1=(f0+1+Math.floor(R()*(H-1)))%H;}
    const qs=[fact(f0),dist(R,used),pop(R),fact(f1),(d+li)%2?north(R,used):dist(R,used)];return {seed,lv,C:CFG[lv],qs};}
  /* the three bands round a guess */
  function bands(Q,lv,g){const C=CFG[lv];return [0,1,2].map(i=>{const lo=Q.kind==='y'?g-C.yrs[i]:g*(1-C.pct[i]/100),hi=Q.kind==='y'?g+C.yrs[i]:g*(1+C.pct[i]/100);return {name:NAMES[i],pts:PTS[i],lo,hi,tag:Q.kind==='y'?'±'+C.yrs[i]+' years':'±'+C.pct[i]+'%'};});}
  function judge(Q,lv,g,b){const B=bands(Q,lv,g)[b],hit=Q.a>=B.lo-1e-9&&Q.a<=B.hi+1e-9;return {g,b,lo:B.lo,hi:B.hi,hit,pts:hit?B.pts:0,off:Math.abs(g-Q.a),pct:Q.a?Math.abs(g-Q.a)/Math.abs(Q.a)*100:0};}
  function start(D){return {i:0,res:[]};}
  function answer(D,g,guess,b){const r=judge(D.qs[g.i],D.lv,guess,b);g.res[g.i]=r;g.i++;return r;}
  const total=g=>g.res.reduce((n,r)=>n+(r?r.pts:0),0);
  /* numbers the way people read them */
  function show(v,kind){if(kind==='y')return String(Math.round(v));const a=Math.abs(v),dp=a>=1000?0:a>=100?0:a>=10?1:2;let s=(Math.round(v*Math.pow(10,dp))/Math.pow(10,dp)).toFixed(dp);if(dp)s=s.replace(/\.?0+$/,'');const p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return p.join('.');}
  return {CFG,LV,N,PTS,NAMES,FACTS,CITIES,COUNTRIES,day,bands,judge,start,answer,total,show,miles,rng,MAX:N*PTS[0]};
})();
if(typeof module!=='undefined')module.exports=BP;
