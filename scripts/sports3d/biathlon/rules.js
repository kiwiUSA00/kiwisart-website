/* Biathlon: rules. Ski three legs, shoot twice (lying down, then standing). The harder you ski, the more the sight shakes.
   Pure functions shared by the page and the node checks. Target plane units are metres on the target board. */
const BI=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const CFG={easy:{t:'Sprint',leg:125,r:.085,wob:.045,wind:.5,show:2,pen:10},medium:{t:'Pursuit',leg:140,r:.074,wob:.06,wind:1,show:1,pen:12},hard:{t:'Individual',leg:155,r:.064,wob:.075,wind:1.6,show:1,pen:14},insane:{t:'Mass start',leg:170,r:.056,wob:.09,wind:2.2,show:0,pen:16}};
  const SPACE=.3,WK=.05;                                  // gap between targets; metres of drift per m/s of cross wind
  function day(seed,lv){const C=CFG[lv],R=rng(seed*17+{easy:1,medium:2,hard:3,insane:4}[lv]);R();
    const legs=[0,1,2].map(()=>{const segs=[];let left=C.leg,up=R()<.5;while(left>1){const len=Math.min(left,22+R()*34),sl=up?.03+R()*.07:-(.02+R()*.07);segs.push({len,sl:R()<.2?0:sl});left-=len;up=!up;}return segs;});
    const wind=+(((R()*2-1)*C.wind)).toFixed(2);return {lv,C,legs,wind:Math.abs(wind)<.15?(wind<0?-.2:.2):wind,ph:[R()*6.28,R()*6.28,R()*6.28,R()*6.28]};}
  function slopeAt(D,leg,d){let x=0;for(const s of D.legs[leg]){if(d<x+s.len)return s.sl;x+=s.len;}return 0;}
  function heightAt(D,leg,d){let x=0,y=0;for(const s of D.legs[leg]){const u=Math.min(s.len,Math.max(0,d-x));y+=u*s.sl;x+=s.len;if(d<x)break;}return y;}
  /* one step on skis. st: {d, v, H (effort 0..1), t}. push = holding the button */
  function ski(D,leg,st,push,dt){const sl=slopeAt(D,leg,st.d),red=st.H>=.985?.62:1,want=Math.max(1.8,(push?10.4*red:5.6)-sl*40+(push?0:Math.max(0,-sl)*30));st.v+=(want-st.v)*Math.min(1,dt*1.6);
    st.H=Math.max(0,Math.min(1,st.H+(push?(.1+Math.max(0,sl)*1.6):-(.1+Math.max(0,-sl)*.7))*dt));st.d+=st.v*dt;st.t+=dt;return st;}
  /* where the sight wanders, for effort H at time t; standing is shakier */
  /* breathing: the sight lifts as you breathe in, sinks as you breathe out, then rests for a moment. A racing heart shortens the rest. */
  function breath(D,H,t,stand){const T=2.7-H*1.1,p=((t+.9)%T)/T,move=.66+H*.12,amp=(.05+H*.05)*(stand?1.25:1);return p<move?{y:amp*Math.sin(Math.PI*p/move),still:false,p}:{y:0,still:true,p};}
  function wob(D,H,t,stand){const a=(D.C.wob+H*H*.23)*(stand?1.55:1)*.8,f=1.1+H*2.6,p=D.ph;return [a*(Math.sin(t*f*2.1+p[0])*.62+Math.sin(t*f*3.7+p[1])*.38),a*(Math.cos(t*f*1.7+p[2])*.6+Math.sin(t*f*4.3+p[3])*.4)+breath(D,H,t,stand).y];}
  const radius=(D,stand)=>D.C.r*(stand?1.35:1);
  /* a shot aimed at (x,y) on the board. Returns {x,y (where it struck), hit (target 0..4 or -1)} */
  function shot(D,x,y,H,t,stand,down){const w=wob(D,H,t,stand),ix=x+w[0]+D.wind*WK,iy=y+w[1],r=radius(D,stand);let hit=-1;for(let i=0;i<5;i++){if(down[i])continue;if(Math.hypot(ix-(i-2)*SPACE,iy)<=r){hit=i;break;}}return {x:ix,y:iy,hit};}
  /* a well-paced race for setting the target: push unless nearly spent, wait at the range until steady */
  function par(D){let T=0,H=0;for(let leg=0;leg<3;leg++){const st={d:0,v:5,H,t:0};while(st.d<D.C.leg)ski(D,leg,st,st.H<(leg<2?.6:.97)||slopeAt(D,leg,st.d)<-.01&&false,1/30);T+=st.t;H=st.H;if(leg<2){const wait=Math.max(0,(H-.3)/.1);T+=wait+5*2.2;H=Math.max(0,H-(wait+11)*.1);}}return T;}
  const need=D=>Math.round(par(D)*{easy:1.3,medium:1.25,hard:1.22,insane:1.2}[D.lv]+D.C.pen*{easy:3,medium:2,hard:2,insane:2}[D.lv]);
  return {CFG,SPACE,WK,day,slopeAt,heightAt,ski,wob,breath,radius,shot,par,need,rng};
})();
if(typeof module!=='undefined')module.exports=BI;
