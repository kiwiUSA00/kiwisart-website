// Every trivia game, every level, on dates far outside the normal range and on thousands of random Practice seeds:
// a round must always come back complete, with no repeats inside it and a right answer that is really right.
//   node scripts/qa/trivia_fuzz.js [how many random seeds, default 4000]
const R='../sports3d/',n=+(process.argv[2]||4000);let bad=0,runs=0;const why={};
const note=(g,m)=>{bad++;why[g+': '+m]=(why[g+': '+m]||0)+1;};
const CHECK={
 outlier:(D,M)=>{if(!D||D.prompts.length!==5)return 'wrong number of prompts';if(new Set(D.prompts.map(p=>p.k)).size!==5)return 'a list twice';if(D.prompts.some(p=>!p.text||p.open.length<M.CFG[D.lv].min))return 'too few answers';},
 globe:(D,M)=>{if(!D||D.places.length!==5)return 'wrong number of places';if(new Set(D.places.map(p=>p.country)).size!==5)return 'a country twice';if(D.places.some(p=>!p.name||!isFinite(p.lat)||!isFinite(p.lon)||Math.abs(p.lat)>90||Math.abs(p.lon)>180))return 'bad place';},
 ballpark:(D,M)=>{if(!D||D.qs.length!==5)return 'wrong number of questions';if(D.qs.some(q=>!isFinite(q.a!==undefined?q.a:(q.ans!==undefined?q.ans:q.v))))return 'question without a number';},
 timeline:(D,M)=>{if(!D||D.ev.length!==D.C.n)return 'wrong number of events';if(new Set(D.ev.map(e=>e.year)).size!==D.ev.length)return 'two events in one year';},
 higher:(D,M)=>{if(!D||D.rounds.length!==D.C.n)return 'wrong number of rounds';for(const r of D.rounds){if(r.a.v===r.b.v)return 'a tie';if((r.ans===0)!==(r.a.v>r.b.v))return 'wrong answer marked';}},
 connect:(D,M)=>{if(!D||D.puzzles.length!==D.C.n)return 'wrong number of links';for(const p of D.puzzles){if(p.items.length!==4||new Set(p.items).size!==4)return 'clues';if(p.opts.length!==D.C.o||new Set(p.opts).size!==D.C.o)return 'answers';if(!(p.ans>=0&&p.ans<p.opts.length))return 'no right answer';}if(new Set(D.puzzles.map(p=>p.opts[p.ans])).size!==D.puzzles.length)return 'a link twice';},
 whoami:(D,M)=>{if(!D||D.subjects.length!==D.C.n)return 'wrong number of subjects';if(new Set(D.subjects.map(s=>s.ans)).size!==D.C.n)return 'a subject twice';for(const s of D.subjects){if(s.clues.length!==D.C.c)return 'clues';if(D.C.o&&(s.opts.length!==D.C.o||!s.opts.includes(s.ans)||new Set(s.opts).size!==D.C.o))return 'answers';if(!D.C.o&&!M.find(s.ans.replace(/^The /,'').slice(0,5),40).includes(s.ans))return 'cannot be found by typing';}}};
let x=12345;const rnd=()=>{x=(x*1103515245+12345)>>>0;return x;};
for(const g of Object.keys(CHECK)){const M=require(R+g+'/rules.js'),seeds=[];
  for(const d of [-5,-1,0,1,27,28,29,390,391,760,2000,5000,39999,40000,40001,99999,1e6,5e6])seeds.push(20261206+d);
  for(let i=0;i<n;i++)seeds.push(rnd()%2e9+1);for(let i=0;i<n/4;i++)seeds.push(rnd()%100000+50000);for(let i=0;i<n/4;i++)seeds.push(Math.floor(rnd()/4294967296*9e5+2e7));
  for(const s of seeds)for(const lv of M.LV){runs++;try{const m=CHECK[g](M.day(s,lv),M);if(m)note(g,m+' ('+lv+')');}catch(e){note(g,'threw: '+String(e.message).slice(0,60)+' ('+lv+')');}}}
console.log('rounds built',runs,'| problems',bad);Object.keys(why).forEach(k=>console.log('  ',why[k],'×',k));
