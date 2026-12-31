/* Ramp: rules. An arcade ball-roll. Nine balls up a lane, over a hop and onto a sloped board of rings: 10 at the bottom, a big 20 ring,
   30, 40 and 50 stacked up the middle, and a small 100 in each top corner. Where the ball lands decides the score.
   Aim sets the column. A power meter swings up and down; where you stop it sets how far up the board the ball lands.
   Each ball has one lit ring that pays double, the same sequence for everyone that day. u runs across the board, v runs up it. */
const RP=(function(){
  const BW=1,BH=1.36,BR=.04,BALLS=9,V0=-.3,V1=1.95,DT=1/240;
  const RINGS=[{k:'100L',pts:100,u:-.33,v:1.27,r:.075},{k:'100R',pts:100,u:.33,v:1.27,r:.075},{k:'50',pts:50,u:0,v:1.07,r:.085},{k:'40',pts:40,u:0,v:.855,r:.098},{k:'30',pts:30,u:0,v:.62,r:.108}];
  const BIG={u:0,v:.75,r:.43,hu:0,hv:.345,hr:.07},TEN={u:0,v:.11,r:.075};
  const CFG={easy:{t:'Boardwalk',T:1.2,lit:['30','40','40','30','50'],rv:[.74,.82]},medium:{t:'Arcade',T:.95,lit:['30','40','50','50'],rv:[.8,.88]},hard:{t:'Midway',T:.76,lit:['40','50','50','100L','100R'],rv:[1.0,1.08]},insane:{t:'High roller',T:.62,lit:['50','50','100L','100R'],rv:[1.14,1.24]}};
  /* what a steady hand scores on each level, about what a steady hand scores, found by simulation */
  const BASE={easy:500,medium:480,hard:520,insane:500};
  const NAMES=['Skip','Trixie','Gus','Lola','Zeke','Dot','Vern','Kit','Roxy','Mack'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function day(seed,lv){const C=CFG[lv],r=rng(seed*197+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const lit=[];for(let i=0;i<BALLS;i++){let k;do{k=C.lit[Math.floor(r()*C.lit.length)];}while(i&&k===lit[i-1]&&r()<.7);lit.push(k);}
    const target=Math.round(BASE[lv]*(C.rv[0]+r()*(C.rv[1]-C.rv[0]))/10)*10;return {lv,C,seed,lit,T:C.T,phase:r()*2,balls:BALLS,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:target}};}
  /* the meter: a triangle wave between 0 and 1; t in seconds */
  const meter=(D,t)=>{const x=((t/D.T+D.phase)%2+2)%2;return x<1?x:2-x;};
  const vOf=p=>V0+p*V1,pOf=v=>(v-V0)/V1;
  /* what a landing at (u,v) scores */
  function classify(u,v){if(v<.02)return {k:'short',pts:0};if(v>BH)return {k:'over',pts:10};for(const R of RINGS)if(Math.hypot(u-R.u,v-R.v)<R.r-.012)return {k:R.k,pts:R.pts,direct:true};if(Math.hypot(u-BIG.u,v-BIG.v)<BIG.r-.02)return {k:'20',pts:20};return {k:'10',pts:10};}
  const ringOf=k=>RINGS.find(R=>R.k===k);
  /* roll one ball: the result, and the path it takes across the board for the picture */
  /* prev: the points value of the ring the ball before went straight into (0 if none). The same value twice running pays only 10, unless the ring is lit:
     rolling at one 100 ring all game used to beat the rival (Dec 30 2026) */
  function roll(D,n,u,p,prev){u=Math.max(-.44,Math.min(.44,u));p=Math.max(0,Math.min(1,p));const v=vOf(p),c=classify(u,v),lit=D.lit[n]===c.k,rep=!!c.direct&&!lit&&!!prev&&c.pts===prev,res={u,v,p,k:c.k,base:c.pts,lit,rep,pts:rep?10:c.pts*(lit?2:1),direct:!!c.direct,path:[]};
    if(c.k==='short'||c.direct)return res;
    let x=u,y=Math.min(v,BH-.05),vx=u*.25,vy=c.k==='over'?-.6:.45;const inside=c.k==='20',path=res.path;
    for(let i=0;i<1700;i++){vy-=3.4*DT;if(!inside&&y<.24)vx+=(TEN.u-x)*9*DT;if(!inside&&y>=.24)vx+=(x>=0?.5:-.5)*DT;vx*=1-.5*DT;vy*=1-.5*DT;x+=vx*DT;y+=vy*DT;
      if(Math.abs(x)>BW/2-BR){x=Math.sign(x)*(BW/2-BR);vx*=-.4;}if(y>BH-BR){y=BH-BR;vy*=-.3;}
      for(const R of RINGS){const dx=x-R.u,dy=y-R.v,d=Math.hypot(dx,dy),m=R.r+BR;if(d<m&&d>0){const nx=dx/d,ny=dy/d,vn=vx*nx+vy*ny;x=R.u+nx*m;y=R.v+ny*m;if(vn<0){vx-=1.4*vn*nx;vy-=1.4*vn*ny;}}}
      {const dx=x-BIG.u,dy=y-BIG.v,d=Math.hypot(dx,dy)||1e-6,nx=dx/d,ny=dy/d,vn=vx*nx+vy*ny;if(inside){const m=BIG.r-BR;if(d>m){x=BIG.u+nx*m;y=BIG.v+ny*m;if(vn>0){vx-=1.35*vn*nx;vy-=1.35*vn*ny;}}}else{const m=BIG.r+BR;if(d<m){x=BIG.u+nx*m;y=BIG.v+ny*m;if(vn<0){vx-=1.35*vn*nx;vy-=1.35*vn*ny;}}}}
      if(i%4===0)path.push([+x.toFixed(4),+y.toFixed(4)]);
      if(inside?Math.hypot(x-BIG.hu,y-BIG.hv)<BIG.hr-.02:(y<.17&&Math.abs(x-TEN.u)<.06)||y<.07)break;}
    const H=inside?[BIG.hu,BIG.hv]:[TEN.u,TEN.v];path.push(H);res.hole=H;return res;}
  return {BW,BH,BR,BALLS,RINGS,BIG,TEN,CFG,DT,day,meter,vOf,pOf,classify,ringOf,roll,rng};
})();
if(typeof module!=='undefined')module.exports=RP;
