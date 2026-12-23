/* Zilch: generator and checker. Usage: node scripts/banks/zilch.js [check|extend]
   zilch-rules.js is the rules code copied from zilch/index.html (scoring and the expected-value solver).
   A puzzle is a line of dice, which of them are face down, and par = the smart policy's score on the real dice. */
const L=require('./lib.js'),ZL=require('./zilch-rules.js'),FILE='zilch/index.html';
const enc=p=>`${p.line.join('')}|${p.hid.join('')}|${p.T}|${p.par}|${p.acts.map(a=>a[0]==='b'?'b':'t'+a[1]+a[2].join('')).join('.')}`;
const dec=s=>{const [l,h,T,par,a]=s.split('|');return {line:[...l].map(Number),hid:[...h].map(Number),T:+T,par:+par,acts:a.split('.').map(x=>x==='b'?['b']:['t',+x[1],[...x.slice(2)].map(Number)])};};
const SPEC={easy:{n:42,q:.14,cap:1},medium:{n:36,q:.27,cap:2},hard:{n:30,q:.3,cap:2},insane:{n:26,q:.42,cap:3}};
/* an ordinary player: throws every die in hand, keeps the best-scoring dice, banks at `bank` points */
function normal(line,T,bank){let p=0,a=6,acc=0,t=T,tot=0;while(t>0){if(acc>=bank||p>=line.length){tot+=acc;acc=0;a=6;t--;if(p>=line.length)break;continue;}const k=Math.min(a,line.length-p),ds=line.slice(p,p+k),K=ZL.keeps(ds);p+=k;if(!K.length){acc=0;a=6;t--;continue;}let b=K[0];for(const o of K)if(o.pts>b.pts||(o.pts===b.pts&&o.keep.length<b.keep.length))b=o;acc+=b.pts;a=a-b.keep.length||6;}return tot;}
const normBest=(line,T)=>Math.max(...[350,450,600].map(b=>normal(line,T,b)));
function make(lv,r){const S=SPEC[lv],line=[],hid=[];for(let i=0;i<S.n;i++){line.push(1+Math.floor(r()*6));let h=r()<S.q?1:0;if(h){let w=1;for(let j=Math.max(0,i-5);j<i;j++)w+=hid[j];if(w>S.cap)h=0;}hid.push(h);}
  const sm=ZL.smart(line,5,hid);if(sm.total<1000||sm.total<normBest(line,5)+250)return null;return {line,hid,T:5,par:sm.total,acts:sm.acts};}
const mode=process.argv[2]||'check',B=L.read(FILE,'ZILCH');
if(mode==='check'){let bad=0;for(const lv of L.LV){let par=0,hid=0,pass=0;const t0=Date.now();B[lv].forEach((s,i)=>{const p=dec(s),sm=ZL.smart(p.line,p.T,p.hid);if(enc(p)!==s||sm.total!==p.par||JSON.stringify(sm.acts)!==JSON.stringify(p.acts)||p.line.length!==SPEC[lv].n){bad++;if(bad<4)console.log('BAD',lv,i,sm.total,p.par);}par+=p.par;hid+=p.hid.reduce((a,b)=>a+b,0);if(p.par>=1000&&p.par>=normBest(p.line,p.T)+250)pass++;});console.log(lv,B[lv].length,'unique',new Set(B[lv].map(s=>s.split('|')[0])).size,'avg par',Math.round(par/B[lv].length),'avg hidden',(hid/B[lv].length).toFixed(1),'pass my filter',pass,((Date.now()-t0)/B[lv].length).toFixed(0)+'ms each');}console.log('bad',bad);}
else{for(const lv of L.LV){const r=L.rng(660000+lv.length*41+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|')[0]));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r);if(!p)continue;const e=enc(p);if(seen.has(e.split('|')[0]))continue;seen.add(e.split('|')[0]);B[lv].push(e);}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(0)+'s');}L.write(FILE,'ZILCH',B);}
