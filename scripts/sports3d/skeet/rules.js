/* Skeet: rules. Clay targets fly from a high house on the left and a low house on the right; you stand between them with two shells per launch.
   The shot takes time to get there, so on all but the first level you must aim ahead of the clay (lead it). The day's breeze bends every flight.
   A launch is one clay or, later in the round, a pair. Everything is worked out here so the page and the test bots share it.
   x is right, y is up, z is toward you (targets are at negative z). */
const SK=(function(){
  const EYE=[0,1.6,0],HOUSE={H:[-7.2,3.4,-14],L:[7.2,1.15,-14]},G=3.8,R=.055;
  const CFG={easy:{t:'Club day',one:10,two:0,spd:8,vs:300,pat:2.8,wind:.25,rate:[.55,.65]},medium:{t:'Open shoot',one:8,two:2,spd:9.4,vs:190,pat:2.3,wind:.5,rate:[.58,.68]},
    hard:{t:'County final',one:8,two:4,spd:10.8,vs:150,pat:1.9,wind:.8,rate:[.6,.7]},insane:{t:'Grand prix',one:8,two:6,spd:12,vs:125,pat:1.6,wind:1.1,rate:[.64,.74]}};
  const NAMES=['Birdie','Colt','Hazel','Remy','Sloane','Dale','Wren','Brock','Ivy','Gage'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function clay(C,D,from,r){const p0=HOUSE[from],c=[(r()-.5)*3,4.6+r()*1.5,-14+(r()-.5)*4.5],sp=C.spd*(.94+r()*.12),d=Math.hypot(c[0]-p0[0],c[1]-p0[1],c[2]-p0[2]),tc=d/sp,a=[D.wx,-G,D.wz];
    return {from,p0:p0.slice(),v:[0,1,2].map(i=>(c[i]-p0[i])/tc-.5*a[i]*tc),a,tc};}
  function day(seed,lv){const C=CFG[lv],r=rng(seed*211+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const wa=r()*6.283,wm=C.wind*(.5+.5*r()),D={lv,C,seed,wx:+(Math.cos(wa)*wm).toFixed(3),wz:+(Math.sin(wa)*wm*.6).toFixed(3),vs:C.vs,pat:C.pat*Math.PI/180};
    /* singles first, alternating houses with the odd repeat; pairs to finish */
    const L=[];let last='L';for(let i=0;i<C.one;i++){const f=r()<.72?(last==='H'?'L':'H'):last;last=f;L.push({delay:.35+r()*.75,clays:[clay(C,D,f,r)]});}
    for(let i=0;i<C.two;i++)L.push({delay:.35+r()*.75,clays:[clay(C,D,'H',r),clay(C,D,'L',r)]});
    D.launches=L;D.total=C.one+C.two*2;D.rival={name:NAMES[Math.floor(r()*NAMES.length)],score:Math.round(D.total*(C.rate[0]+r()*(C.rate[1]-C.rate[0])))};return D;}
  const pos=(c,t)=>[0,1,2].map(i=>c.p0[i]+c.v[i]*t+.5*c.a[i]*t*t),vel=(c,t)=>[0,1,2].map(i=>c.v[i]+c.a[i]*t);
  /* when the clay comes back to the ground */
  function tEnd(c){let t=c.tc;for(let i=0;i<400&&pos(c,t)[1]>.1;i++)t+=.02;return t;}
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
  /* the moment a shot fired at tf (seconds after launch) reaches the clay's distance */
  function meet(D,c,tf){let t=tf;for(let i=0;i<6;i++)t=tf+len(sub(pos(c,t),EYE))/D.vs;return t;}
  /* fire along dir at tf: did it break this clay, and if not, where did the shot go relative to it */
  function shot(D,c,tf,dir){const t=meet(D,c,tf),te=c.te||(c.te=tEnd(c));if(t>te)return {hit:false,late:true,t};const p=pos(c,t),to=sub(p,EYE),d=len(to),u=unit(to),ang=Math.acos(Math.max(-1,Math.min(1,dot(unit(dir),u))));
    const q=[0,1,2].map(i=>EYE[i]+dir[i]/len(dir)*d),dl=sub(q,p),v=vel(c,t),vp=sub(v,u.map(x=>x*dot(v,u))),vh=unit(vp),along=dot(dl,vh),up=dl[1]-vh[1]*along;
    return {hit:ang<D.pat,t,ang,d,along,up,p};}
  /* the direction that would break it */
  const aimFor=(D,c,tf)=>unit(sub(pos(c,meet(D,c,tf)),EYE));
  return {EYE,HOUSE,G,R,CFG,day,pos,vel,tEnd,meet,shot,aimFor,rng,unit,sub,len};
})();
if(typeof module!=='undefined')module.exports=SK;
