const fs=require('fs');
function load(cfg){let src=fs.readFileSync('/home/claude/kiwisart-website/scripts/sports3d/toss/rules.js','utf8');const m={exports:{}};new Function('module',src)(m);const TO=m.exports;for(const lv in cfg)Object.assign(TO.CFG[lv],cfg[lv]);return TO;}
// a player who has already worked out today's breeze and board. hint=true: told whether this gust is strong, light or normal
function myPick(TO,D,w,n,hint){const G=D.C.gust||0,g=TO.gust(D,n);let gh=1;if(hint&&G){gh=g>1+G/3?1+G*2/3:g<1-G/3?1-G*2/3:1;}
  let best=null;for(let loft=0;loft<2;loft++)for(let i=0;i<9;i++){const tx=-.2+i*.05;for(let k=0;k<13;k++){const ty=.3+k*.07;const c=TO.copy(w);const kk=(loft?1.7:1)*gh;
      // simulate with the guessed gust by shifting the mark
      const b=TO.toss(Object.assign({},D,{C:Object.assign({},D.C,{gust:0})}),c,0,tx-D.wx*kk+D.wx*(loft?1.7:1)*(gh-1)*0,ty-D.wy*kk,loft);b.lx=TO.plan(tx-D.wx*kk,ty-D.wy*kk,loft).lx+D.wx*kk;b.ly=TO.plan(tx-D.wx*kk,ty-D.wy*kk,loft).ly+D.wy*kk;
      TO.run(D,c);let v=TO.diff(c,0)*10;if(b.on)v+=1.2-Math.hypot(b.x-TO.HX,b.y-TO.HY)*1.6;if(b.off)v-=3;if(!best||v>best.v)best={v,tx:tx-D.wx*kk,ty:ty-D.wy*kk,loft};}}
  return best;}
function game(TO,seed,lv,hint){const D=TO.day(seed,lv);let me=0,riv=0,shot=0,n=0,holes=0;for(let e=0;e<D.frames;e++){const w=TO.world();for(let k=0;k<D.per;k++){
      const pk=TO.rivalPick(D,w,shot++);TO.toss(D,w,1,pk.tx,pk.ty,pk.loft,n++);TO.run(D,w);
      const mp=myPick(TO,D,w,n,hint);const b=TO.toss(D,w,0,mp.tx,mp.ty,mp.loft,n++);TO.run(D,w);if(b.inn)holes++;}
    const sc=TO.score(w);if(sc.who===0)me+=sc.pts;else if(sc.who===1)riv+=sc.pts;}
  return {me,riv,holes,bags:D.frames*D.per};}
const sets=JSON.parse(process.argv[2]||'{}');const N=+process.argv[3]||40;
for(const [name,cfg] of Object.entries(sets)){const TO=load(cfg);const out=[];for(const lv of ['easy','medium','hard','insane']){let w=0,t=0,l=0,mg=0,h=0,bg=0;for(let d=0;d<N;d++){const r=game(TO,20261206+25+d,lv,!!TO.CFG[lv].hint);if(r.me>r.riv)w++;else if(r.me===r.riv)t++;else l++;mg+=r.me-r.riv;h+=r.holes;bg+=r.bags;}
  out.push(lv+': win '+Math.round(w/N*100)+'% tie '+Math.round(t/N*100)+'% lose '+Math.round(l/N*100)+'%, margin '+(mg/N).toFixed(1)+', holes '+Math.round(h/bg*100)+'%');}
 console.log(name+'\n  '+out.join('\n  '));}
