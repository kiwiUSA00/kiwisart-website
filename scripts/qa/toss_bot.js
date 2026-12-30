const fs=require('fs');
function load(cfg){const m={exports:{}};new Function('module',fs.readFileSync('/home/claude/kiwisart-website/scripts/sports3d/toss/rules.js','utf8'))(m);const TO=m.exports;for(const lv in cfg)Object.assign(TO.CFG[lv],cfg[lv]);return TO;}
// best mark for a believed breeze (bx,by): grid search on a copy of the board
function pick(TO,D,w,bx,by){const Db=Object.assign({},D,{wx:bx,wy:by,C:Object.assign({},D.C,{gust:0,turn:0})});let best=null;
  for(let loft=0;loft<2;loft++)for(let i=0;i<9;i++){const tx=-.2+i*.05;for(let k=0;k<13;k++){const ty=.3+k*.07,kk=loft?1.7:1;const c=TO.copy(w),b=TO.toss(Db,c,0,tx-bx*kk,ty-by*kk,loft);TO.run(Db,c);
      let v=TO.diff(c,0)*10;if(b.on)v+=1.2-Math.hypot(b.x-TO.HX,b.y-TO.HY)*1.6;if(b.off)v-=3;if(!best||v>best.v)best={v,tx:tx-bx*kk,ty:ty-by*kk,loft};}}return best;}
function game(TO,seed,lv,mode,rs){const D=TO.day(seed,lv);let me=0,riv=0,shot=0,n=0,holes=0,fixed=null;for(let e=0;e<D.frames;e++){const w=TO.world();for(let k=0;k<D.per;k++){
      const pk=TO.rivalPick(D,w,shot++,n);TO.toss(D,w,1,pk.tx,pk.ty,pk.loft,n++);TO.run(D,w);
      let mp;const wd=TO.wind(D,n);
      if(mode==='same'){if(!fixed)fixed=pick(TO,D,TO.world(),D.wx,D.wy);mp=fixed;}            // found the spot for today's average breeze once, never moves
      else if(mode==='read'){mp=pick(TO,D,w,wd.wx,wd.wy);}                                      // reads every gust exactly
      else {const a=(rs()*2-1)*.35,g=1+(rs()*2-1)*.3,c=Math.cos(a),s=Math.sin(a);mp=pick(TO,D,w,(wd.wx*c-wd.wy*s)*g,(wd.wx*s+wd.wy*c)*g);}   // reads the pennant roughly: 20 degrees and 30% out
      const b=TO.toss(D,w,0,mp.tx,mp.ty,mp.loft,n++);TO.run(D,w);if(b.inn)holes++;}
    const sc=TO.score(w);if(sc.who===0)me+=sc.pts;else if(sc.who===1)riv+=sc.pts;}
  return {me,riv,holes,bags:D.frames*D.per};}
const sets=JSON.parse(process.argv[2]||'{}');const N=+process.argv[3]||30;
for(const [name,cfg] of Object.entries(sets)){const TO=load(cfg);console.log(name);for(const lv of ['easy','medium','hard','insane']){const o=[];for(const mode of ['same','rough','read']){let w=0,t=0,h=0,bg=0;const rs=TO.rng(99);for(let d=0;d<N;d++){const r=game(TO,20261206+25+d,lv,mode,rs);if(r.me>r.riv)w++;else if(r.me===r.riv)t++;h+=r.holes;bg+=r.bags;}
    o.push(mode+' win '+Math.round(w/N*100)+'% (holes '+Math.round(h/bg*100)+'%)');}console.log('  '+lv+': '+o.join(' | '));}}
