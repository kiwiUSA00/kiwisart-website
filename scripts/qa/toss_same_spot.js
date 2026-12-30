const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync('/home/claude/kiwisart-website/scripts/sports3d/toss/rules.js','utf8'))(m);const TO=m.exports;
const over=JSON.parse(process.argv[2]||'{}');for(const lv in over)Object.assign(TO.CFG[lv],over[lv]);
function game(seed,lv,strat){const D=TO.day(seed,lv);let me=0,riv=0,shot=0,n=0,holes=0,rh=0,ron=0,mon=0;for(let e=0;e<D.frames;e++){const w=TO.world();for(let k=0;k<D.per;k++){
      const pk=TO.rivalPick(D,w,shot++,n);const rb=TO.toss(D,w,1,pk.tx,pk.ty,pk.loft,n++);TO.run(D,w);
      const b=TO.toss(D,w,0,strat.tx,strat.ty,strat.loft,n++);TO.run(D,w);}
    w.b.forEach(b=>{if(b.who===0){if(b.inn)holes++;else if(b.on)mon++;}else{if(b.inn)rh++;else if(b.on)ron++;}});
    const sc=TO.score(w);if(sc.who===0)me+=sc.pts;else if(sc.who===1)riv+=sc.pts;}
  return {me,riv,holes,mon,rh,ron,bags:D.frames*D.per};}
const N=+process.argv[3]||60;
for(const [nm,st] of [['default aim (untouched)',{tx:0,ty:.72,loft:0}],['slide at hole',{tx:0,ty:.99,loft:0}],['lob at hole',{tx:0,ty:.99,loft:1}],['lob mid-board',{tx:0,ty:.7,loft:1}]]){const out=[];
  for(const lv of ['easy','medium','hard','insane']){let w=0,t=0,l=0,h=0,mo=0,rh=0,ro=0,bg=0;for(let d=0;d<N;d++){const r=game(20261206+24+d,lv,st);if(r.me>r.riv)w++;else if(r.me===r.riv)t++;else l++;h+=r.holes;mo+=r.mon;rh+=r.rh;ro+=r.ron;bg+=r.bags;}
    out.push(lv+': win '+Math.round(w/N*100)+'% tie '+Math.round(t/N*100)+'% | my bags: hole '+Math.round(h/bg*100)+'% board '+Math.round(mo/bg*100)+'% | rival: hole '+Math.round(rh/bg*100)+'% board '+Math.round(ro/bg*100)+'%');}
  console.log(nm+'\n  '+out.join('\n  '));}
