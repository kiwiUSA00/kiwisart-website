// Wordfall: players who do not read the letters at all (always the same column; left to right in turn; a random column) against the day's target.
// usage: node wordfall_lazy.js [days] [json targets {"easy":900,...}]
const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/../sports3d/wordfall/rules.js','utf8'))(m);const WF=m.exports;
const N=+process.argv[2]||60,tg=process.argv[3]?JSON.parse(process.argv[3]):{};
function run(seed,lv,pick){const D=WF.day(seed,lv),st=WF.start(D);let i=0;while(!st.over){let c=pick(i++,st,D),k=0;while(!WF.canPlace(D,st,c)&&k++<WF.W)c=(c+1)%WF.W;if(k>WF.W)break;WF.place(D,st,c);if(i>2000)break;}return st.score;}
for(const lv of ['easy','medium','hard','insane']){const T=tg[lv]||WF.CFG[lv].target,o=[];
  const modes={'same column (middle)':()=>Math.floor(WF.W/2),'same column (left)':()=>0,'columns in turn':i=>i%WF.W,'random':null};
  for(const k in modes){let w=0,s=0,mx=0;for(let d=0;d<N;d++){const r=WF.rng?WF.rng(d*77+3):null;let z=d*9301+49297;const rnd=()=>{z=(z*9301+49297)%233280;return z/233280;};
      const sc=run(20261206+24+d,lv,modes[k]||(()=>Math.floor(rnd()*WF.W)));w+=sc>=T;s+=sc;mx=Math.max(mx,sc);}
    o.push(k+': avg '+Math.round(s/N)+' max '+mx+' wins '+Math.round(100*w/N)+'%');}
  console.log(lv,'target',T,'|',o.join(' | '));}
