// Ramp: can one fixed spot (same aim, same power every ball) beat the day's rival? And what does a random-timing player score?
const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/../sports3d/ramp/rules.js','utf8'))(m);const RA=m.exports;
const cfg=process.argv[3]?JSON.parse(process.argv[3]):{};for(const lv in cfg)Object.assign(RA.CFG[lv],cfg[lv]);if(cfg.BASE)Object.assign(RA.BASE||{},cfg.BASE);
const N=+process.argv[2]||60;
for(const lv of ['easy','medium','hard','insane']){const spots=[];for(let u=-.4;u<=.401;u+=.05)for(let p=0;p<=1.001;p+=.025)spots.push([u,p]);const wins=spots.map(()=>0);let rnd=0,sm=0,aimw=0,tg=0;
  for(let d=0;d<N;d++){const D=RA.day(20261206+24+d,lv),T=D.rival.score;tg+=T;
    spots.forEach((s,i)=>{let sc=0;for(let n=0;n<D.balls;n++)sc+=RA.roll(D,n,s[0],s[1]).pts;if(sc>T)wins[i]++;});
    const r=RA.rng(d*31+7);let sc=0;for(let n=0;n<D.balls;n++)sc+=RA.roll(D,n,0,r()).pts;rnd+=sc>T;sm+=sc;
    /* a careful player: aims at the lit ring each ball and misses power by up to 0.06 and aim by 0.03 */
    let a=0;for(let n=0;n<D.balls;n++){const R=RA.RINGS.find(x=>x.k===D.lit[n]);a+=RA.roll(D,n,R.u+(r()*2-1)*.03,RA.pOf(R.v)+(r()*2-1)*.06).pts;}aimw+=a>T;}
  const bi=wins.indexOf(Math.max(...wins)),centre=spots.findIndex(s=>Math.abs(s[0])<1e-9&&Math.abs(s[1]-.5)<1e-9);
  console.log(lv,'target avg',Math.round(tg/N),'| best fixed spot',spots[bi].map(x=>+x.toFixed(2)),'wins',Math.round(100*wins[bi]/N)+'%','| default (0,.5) wins',Math.round(100*wins[centre]/N)+'%','| random power avg',Math.round(sm/N),'wins',Math.round(100*rnd/N)+'%','| careful aimer wins',Math.round(100*aimw/N)+'%');}
