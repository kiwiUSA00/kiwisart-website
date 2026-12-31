// Ramp: a player who rolls at the same 100 ring every ball ("camper") against one who rolls at the lit ring ("chaser"), both with the same unsteady hand.
// usage: node ramp_camp.js [days] [json: {"unlit100":40,"easy":{"rv":[..]},"BASE":{...}}]
const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/../sports3d/ramp/rules.js','utf8'))(m);const RA=m.exports;
const N=+process.argv[2]||200,REP=process.argv[4]?+process.argv[4]:null;const cfg=process.argv[3]?JSON.parse(process.argv[3]):{};for(const lv of ['easy','medium','hard','insane'])if(cfg[lv])Object.assign(RA.CFG[lv],cfg[lv]);
for(const lv of ['easy','medium','hard','insane']){const out=[];
  for(const e of [.04,.07,.1]){let cw=0,hw=0,cs=0,hs=0,tg=0,aw=0,as=0;for(let d=0;d<N;d++){const D=RA.day(20261206+24+d,lv),T=D.rival.score,r=RA.rng(d*131+Math.round(e*1000));tg+=T;let c=0,h=0,al=0;
      const C=RA.RINGS[0],F=RA.RINGS[2];let pc=0,ph=0,pa=0;const pv=x=>x.direct?x.base:0;const fix=x=>REP!=null&&x.rep?Object.assign(x,{pts:REP}):x;
      for(let n=0;n<D.balls;n++){let x=RA.roll(D,n,C.u+(r()*2-1)*.03,RA.pOf(C.v)+(r()*2-1)*e,pc);fix(x);c+=x.pts;pc=pv(x);
        const R=RA.RINGS.find(z=>z.k===D.lit[n]);x=RA.roll(D,n,R.u+(r()*2-1)*.03,RA.pOf(R.v)+(r()*2-1)*e,ph);fix(x);h+=x.pts;ph=pv(x);
        /* alternator: 100, then 50, then 100 ... never looks at the lit ring */const A=n%2?F:C;x=RA.roll(D,n,A.u+(r()*2-1)*.03,RA.pOf(A.v)+(r()*2-1)*e,pa);fix(x);al+=x.pts;pa=pv(x);}
      cw+=c>T;hw+=h>T;aw+=al>T;as+=al;cs+=c;hs+=h;}
    out.push('hand ±'+e+': camper '+Math.round(cs/N)+' ('+Math.round(100*cw/N)+'%) chaser '+Math.round(hs/N)+' ('+Math.round(100*hw/N)+'%)');if(e===.04)out.unshift('target '+Math.round(tg/N));}
  console.log(lv,'|',out.join(' | '));}
