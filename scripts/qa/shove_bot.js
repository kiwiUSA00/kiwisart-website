// Shove: a player who never moves the mark, against one who corrects after each shove, both against the day's rival.
// usage: node shove_bot.js [days] ['{"easy":{"noise":[.15,.4]}}']
const fs=require('fs');
function load(cfg){const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/../sports3d/shove/rules.js','utf8'))(m);const SH=m.exports;for(const lv in cfg)Object.assign(SH.CFG[lv],cfg[lv]);return SH;}
// a good player: knows the table (has read the speed and lean), picks the best mark, then misses it by a little
function pick(SH,D,w,r){let best=null;for(const sx of SH.STARTS)for(let i=0;i<7;i++){const tx=-.45+i*.15;for(let k=0;k<12;k++){const ty=SH.FOUL+.45+k*.34;const c={p:w.p.map(p=>Object.assign({},p)),t:0};SH.shoot(c,0,sx,tx,ty);SH.run(D,c);
    let v=SH.diff(c,0)*10;const me=c.p[c.p.length-1];if(me.on)v+=me.y*.6-Math.abs(me.x)*.8;else v-=4;if(me.on&&me.y>SH.Z3+.45)v-=1.5;if(!best||v>best.v)best={v,sx,tx,ty};}}
  return {sx:best.sx,tx:best.tx+SH.gauss(r)*.07,ty:best.ty+SH.gauss(r)*.2};}
function game(SH,seed,lv,mode){const rr=SH.rng(seed*977+5);const D=SH.day(seed,lv);let me=0,riv=0,shot=0,adj={x:0,y:0};const T={tx:0,ty:SH.Z3-.15};
  for(let e=0;e<D.ends;e++){const w=SH.world();for(let k=0;k<D.per;k++){
      const pk=SH.rivalPick(D,w,shot++);SH.shoot(w,1,pk.sx,pk.tx,pk.ty);SH.run(D,w);
      let tx=T.tx,ty=T.ty;if(mode==='adapt'){tx-=adj.x;ty-=adj.y;}
      let sx=SH.STARTS[1];if(mode==='good'){const g=pick(SH,D,w,rr);sx=g.sx;tx=g.tx;ty=g.ty;}
      const p=SH.shoot(w,0,sx,tx,ty);const n=w.p.length;SH.run(D,w);
      if(mode==='adapt'){/* saw where it stopped (or that it fell off): move the mark by most of the miss */
        if(p.on){adj.x+=(p.x-T.tx)*.8;adj.y+=(p.y-T.ty)*.8;}else adj.y+=.5;}}
    const sc=SH.score(w);if(sc.who===0)me+=sc.pts;else if(sc.who===1)riv+=sc.pts;}
  return {me,riv};}
const N=+process.argv[2]||60,cfg=process.argv[3]?JSON.parse(process.argv[3]):{};const SH=load(cfg);
for(const lv of ['easy','medium','hard','insane']){const o=[];for(const mode of ['lazy','adapt','good']){let w=0,t=0,sm=0,sr=0;for(let d=24;d<24+N;d++){const g=game(SH,d,lv,mode);w+=g.me>g.riv;t+=g.me===g.riv;sm+=g.me;sr+=g.riv;}
    o.push(mode+' wins '+Math.round(100*w/N)+'% ties '+Math.round(100*t/N)+'% avg '+(sm/N).toFixed(1)+'-'+(sr/N).toFixed(1));}
  console.log(lv,JSON.stringify(SH.CFG[lv].noise),'|',o.join(' | '));}
