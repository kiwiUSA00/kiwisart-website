const fs=require('fs'),cand=require('./cand.json');
function rng(s){return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const r=rng(20261223),sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const LV={insane:[12,26],hard:[18,34],medium:[24,44],easy:[30,60]},used=new Map(),taken=new Set(),out={};
for(const lv of ['insane','hard','medium','easy']){const [lo,hi]=LV[lv],pool=sh(cand.filter(c=>c.n>=lo&&c.n<=hi&&c.vow>=2&&c.vow<=4)),mine=new Set(),pick=[];
  for(const pass of [1,2,3]){for(const c of pool){if(pick.length>=406)break;if(mine.has(c.b)||taken.has(c.b+c.c))continue;if((used.get(c.b)||0)>=pass)continue;mine.add(c.b);taken.add(c.b+c.c);used.set(c.b,(used.get(c.b)||0)+1);pick.push(c);}}
  out[lv]=pick;console.log(lv,pick.length,'avg words',(pick.reduce((a,c)=>a+c.n,0)/pick.length).toFixed(1),'avg max',(pick.reduce((a,c)=>a+c.max,0)/pick.length).toFixed(0),'avg bonus',(pick.reduce((a,c)=>a+c.bon,0)/pick.length).toFixed(1));}
const bank={};for(const lv of ['easy','medium','hard','insane'])bank[lv]=out[lv].map(c=>c.c+[...c.L7].filter(x=>x!==c.c).join('')).join('');
fs.writeFileSync('bank.json',JSON.stringify(bank));console.log('sets used twice or more',[...used.values()].filter(x=>x>1).length,'of',used.size,'sample',bank.easy.slice(0,35));
