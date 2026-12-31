// Ramp: a player who rolls at the same 100 ring every ball ("camper") against one who rolls at the lit ring ("chaser"), both with the same unsteady hand.
// usage: node ramp_camp.js [days] [json: {"unlit100":40,"easy":{"rv":[..]},"BASE":{...}}]
const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/../sports3d/ramp/rules.js','utf8'))(m);const RA=m.exports;
const N=+process.argv[2]||200;const cfg=process.argv[3]?JSON.parse(process.argv[3]):{};for(const lv of ['easy','medium','hard','insane'])if(cfg[lv])Object.assign(RA.CFG[lv],cfg[lv]);
for(const lv of ['easy','medium','hard','insane']){const out=[];
  for(const e of [.04,.07,.1]){let cw=0,hw=0,cs=0,hs=0,tg=0;for(let d=0;d<N;d++){const D=RA.day(20261206+24+d,lv),T=D.rival.score,r=RA.rng(d*131+Math.round(e*1000));tg+=T;let c=0,h=0;
      const C=RA.RINGS[0];for(let n=0;n<D.balls;n++){c+=RA.roll(D,n,C.u+(r()*2-1)*.03,RA.pOf(C.v)+(r()*2-1)*e).pts;const R=RA.RINGS.find(x=>x.k===D.lit[n]);h+=RA.roll(D,n,R.u+(r()*2-1)*.03,RA.pOf(R.v)+(r()*2-1)*e).pts;}
      cw+=c>T;hw+=h>T;cs+=c;hs+=h;}
    out.push('hand ±'+e+': camper '+Math.round(cs/N)+' ('+Math.round(100*cw/N)+'%) chaser '+Math.round(hs/N)+' ('+Math.round(100*hw/N)+'%)');if(e===.04)out.unshift('target '+Math.round(tg/N));}
  console.log(lv,'|',out.join(' | '));}
