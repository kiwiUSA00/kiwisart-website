// Wordfall: how far apart are a player who never reads the letters and one who looks for the best word, under different scoring?
// usage: node wordfall_skill.js [days] [variant A|B|C|D]
const fs=require('fs');let src=fs.readFileSync(__dirname+'/../sports3d/wordfall/rules.js','utf8');
const V={A:null,B:'[0,0,0,30,120,300,600,1000,1500][f.w.length]*combo',C:'[0,0,0,30,120,300,600,1000,1500][f.w.length]*Math.min(combo,3)',D:'[0,0,0,40,140,320,600,1000,1500][f.w.length]*Math.min(combo,4)'};
const v=process.argv[3]||'A';if(V[v]){const a='f.w.length*f.w.length*10*combo';if(!src.includes(a))throw 'scoring line not found';src=src.replace(a,V[v]);}
const m={exports:{}};new Function('module',src)(m);const WF=m.exports;const N=+process.argv[2]||40;
const clone=s=>({g:s.g.map(c=>c.slice()),idx:s.idx,hold:s.hold,held:s.held,score:s.score,words:s.words.slice(),best:s.best,maxCombo:s.maxCombo,over:s.over,full:s.full});
function lazy(seed,lv,pick){const D=WF.day(seed,lv),st=WF.start(D);let i=0;while(!st.over&&i<3000){let c=pick(i++),k=0;while(!WF.canPlace(D,st,c)&&k++<WF.W)c=(c+1)%WF.W;if(k>WF.W)break;WF.place(D,st,c);}return st.score;}
function greedy(seed,lv){const D=WF.day(seed,lv),st=WF.start(D);while(!st.over){let best=null;for(let c=0;c<WF.W;c++){if(!WF.canPlace(D,st,c))continue;const D2=Object.assign({},D,{seq:D.seq.slice()}),s2=clone(st);WF.place(D2,s2,c);const v=s2.score-st.score-s2.g[c].length*2;if(!best||v>best.v)best={v,c};}if(!best)break;WF.place(D,st,best.c);}return st.score;}
const q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(p*a.length))];};
for(const lv of ['easy','medium','hard','insane']){const R=[],L=[],G=[];for(let d=0;d<N;d++){const s=20261206+24+d;let z=d*9301+7;const rnd=()=>{z=(z*9301+49297)%233280;return z/233280;};
    R.push(lazy(s,lv,()=>Math.floor(rnd()*WF.W)));L.push(lazy(s,lv,()=>0));G.push(greedy(s,lv));}
  const mid=Math.round((q(L,.85)+q(G,.25))/2/10)*10,w=(a,t)=>Math.round(100*a.filter(x=>x>=t).length/a.length);
  console.log(v,lv,'| random med',q(R,.5),'p85',q(R,.85),'| left-column med',q(L,.5),'p85',q(L,.85),'| word-finder p25',q(G,.25),'med',q(G,.5),'| a target of',mid,'gives random',w(R,mid)+'%','left',w(L,mid)+'%','finder',w(G,mid)+'%');}
