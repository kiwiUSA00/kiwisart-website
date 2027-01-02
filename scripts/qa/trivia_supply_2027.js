// Content supply for the seven trivia games, every day from today's puzzle to 31 Dec 2027, every level.
// For each game: does every day build, how big is the content, how soon does something come back, and are any whole rounds identical.
//   node scripts/qa/trivia_supply_2027.js [first day index]     (day 0 = 6 Dec 2026; 390 = 31 Dec 2027)
const D0=+(process.argv[2]||27),D1=+(process.argv[3]||390),S=20261206,R='../sports3d/';
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:null;},min=a=>a.length?Math.min(...a):null;
function run(name,mod,items,size){const M=require(R+name+'/rules.js'),out=[];let fail=0;
  for(const lv of M.LV){const last={},gaps=[],rounds={};let same=0,n=0,per=0;
    for(let d=D0;d<=D1;d++){let D=null;try{D=M.day(S+d,lv);}catch(e){}if(!D){fail++;continue;}const ks=items(D,M);per=ks.length;if(new Set(ks).size!==ks.length)fail++;
      const rk=ks.slice().sort().join('|');if(rounds[rk]!==undefined)same++;rounds[rk]=d;ks.forEach(k=>{n++;if(last[k]!==undefined)gaps.push(d-last[k]);last[k]=d;});}
    out.push({lv,perDay:per,different:Object.keys(last).length,comesBackSoonest:min(gaps),comesBackTypical:med(gaps),identicalRounds:same});}
  console.log('\n'+name+'  (content: '+size(require(R+name+'/rules.js'))+')'+(fail?'  *** '+fail+' days failed to build or repeated an item inside a round':''));console.table(out);return fail;}
let bad=0;
bad+=run('outlier',0,D=>D.prompts.map(p=>p.text+' (first '+p.ban.length+' banned)'),M=>Object.keys(M).join(',').slice(0,0)+'prompt lists');
bad+=run('globe',0,D=>(D.places||[]).map(p=>p.name+','+p.region+','+p.country),M=>M.PLACES.length+' places');
bad+=run('ballpark',0,D=>D.qs.map(q=>q.q||q.text||JSON.stringify(q).slice(0,90)),M=>'facts + worked-out distances and populations');
bad+=run('timeline',0,D=>D.ev.map(e=>e.name),M=>(M.EVENTS?M.EVENTS.length:'?')+' events');
bad+=run('higher',0,D=>D.rounds.map(r=>[r.k,[r.a.n,r.b.n].sort().join(' / ')].join(': ')),M=>M.CATS.length+' subjects, '+M.CATS.reduce((a,c)=>a+c.it.length,0)+' things');
bad+=run('connect',0,D=>D.puzzles.map(p=>p.opts[p.ans]+' = '+p.items.join(',')),M=>M.LINKS.length+' links');
bad+=run('whoami',0,D=>D.subjects.map(s=>s.ans),M=>M.SUBS.length+' subjects');
// Connect by link (the clues drawn differ each time) and across all levels of a day
{const M=require(R+'connect/rules.js'),last={},g=[];for(let d=D0;d<=D1;d++)M.deal(S+d).forEach(i=>{if(last[i]!==undefined)g.push(d-last[i]);last[i]=d;});console.log('\nconnect, any level: a link comes back soonest after',min(g),'days, typically',med(g));}
{const M=require(R+'whoami/rules.js'),last={},g=[];for(let d=D0;d<=D1;d++)M.deal(S+d).forEach(i=>{if(last[i]!==undefined)g.push(d-last[i]);last[i]=d;});console.log('who am i, any level: a subject comes back soonest after',min(g),'days, typically',med(g));}
console.log('\nDAYS THAT FAILED',bad);
