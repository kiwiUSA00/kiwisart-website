/* Tally Stack (overlap): generator and checker. Usage: node scripts/banks/overlap.js check [n] | extend
   An n x n board; ringed squares hold two domino halves (from two different dominoes), every other square one. Every row and column
   must hit its total, every domino is used, some are locked in place. Two dominoes may not sit on the same two squares.
   A puzzle has exactly one answer (exact search below). Bank row: "ring squares|a:b:va:vb,...|locked domino numbers". */
const L=require('./lib.js'),FILE='overlap/index.html';
const dec=s=>{const [st,d,l]=s.split('|');return {stk:st.split(',').map(Number),sol:d.split(',').map(x=>{const [a,b,va,vb]=x.split(':').map(Number);return {a,b,va,vb};}),lock:l?l.split(',').map(Number):[]};};
const enc=p=>p.stk.join(',')+'|'+p.sol.map(d=>[d.a,d.b,d.va,d.vb].join(':')).join(',')+'|'+p.lock.join(',');
const SPEC={easy:{n:4,K:2,locks:[1,4]},medium:{n:5,K:3,locks:[3,6]},hard:{n:6,K:4,locks:[6,10]},insane:{n:6,K:6,locks:[7,11]}};
/* count answers (stops at cap). Returns -1 if the search ran out of budget. */
function count(n,p,cap,budget){const N=n*n,rem=new Array(N).fill(1);p.stk.forEach(c=>rem[c]=2);const rows=new Array(n).fill(0),cols=new Array(n).fill(0);p.sol.forEach(d=>{rows[Math.floor(d.a/n)]+=d.va;cols[d.a%n]+=d.va;rows[Math.floor(d.b/n)]+=d.vb;cols[d.b%n]+=d.vb;});
  const rs=new Array(n).fill(0),cs=new Array(n).fill(0);for(let c=0;c<N;c++){rs[Math.floor(c/n)]+=rem[c];cs[c%n]+=rem[c];}
  const put=(c,v,s)=>{const r=Math.floor(c/n),k=c%n;rem[c]-=s;rs[r]-=s;cs[k]-=s;rows[r]-=s*v;cols[k]-=s*v;},ok=c=>{const r=Math.floor(c/n),k=c%n;return rows[r]>=0&&rows[r]<=6*rs[r]&&cols[k]>=0&&cols[k]<=6*cs[k];};
  const pair=new Set(),free=[];p.sol.forEach((d,i)=>{if(p.lock.includes(i)){put(d.a,d.va,1);put(d.b,d.vb,1);pair.add(Math.min(d.a,d.b)+'-'+Math.max(d.a,d.b));}else free.push([d.va,d.vb]);});
  const used=new Array(free.length).fill(false);let found=0,nodes=0;
  function rec(){if(found>=cap||nodes>budget)return;let f=-1;for(let c=0;c<N;c++)if(rem[c]>0){f=c;break;}if(f<0){found++;return;}
    const dirs=[];if(f%n<n-1&&rem[f+1]>0)dirs.push(f+1);if(f+n<N&&rem[f+n]>0)dirs.push(f+n);
    for(const t of dirs){const key=f+'-'+t;if(pair.has(key))continue;
      /* with two halves still to come on f, take the right-hand one first so the same pair is not counted twice */
      if(rem[f]===2&&t===f+n&&dirs.length===2&&!pair.has(f+'-'+(f+1)))continue;
      const tried=new Set();for(let i=0;i<free.length;i++){if(used[i])continue;const [x,y]=free[i];for(const [va,vb] of x===y?[[x,y]]:[[x,y],[y,x]]){const k=va*7+vb;if(tried.has(k))continue;tried.add(k);nodes++;
          put(f,va,1);put(t,vb,1);if(ok(f)&&ok(t)){used[i]=true;pair.add(key);rec();pair.delete(key);used[i]=false;}put(f,va,-1);put(t,vb,-1);if(found>=cap||nodes>budget)return;}}}}
  rec();return nodes>budget?-1:found;}
function make(lv,r){const S=SPEC[lv],n=S.n,N=n*n,stk=[];while(stk.length<S.K){const c=Math.floor(r()*N);if(!stk.includes(c))stk.push(c);}stk.sort((a,b)=>a-b);
  /* a random cover: every square once, ringed squares twice */
  const rem=new Array(N).fill(1);stk.forEach(c=>rem[c]=2);const pairs=[],seen=new Set();
  const cover=()=>{let f=-1;for(let c=0;c<N;c++)if(rem[c]>0){f=c;break;}if(f<0)return true;const o=[];if(f%n<n-1&&rem[f+1]>0)o.push(f+1);if(f+n<N&&rem[f+n]>0)o.push(f+n);if(o.length===2&&r()<.5)o.reverse();
    for(const t of o){const k=f+'-'+t;if(seen.has(k))continue;seen.add(k);rem[f]--;rem[t]--;pairs.push([f,t]);if(cover())return true;pairs.pop();rem[f]++;rem[t]++;seen.delete(k);}return false;};
  if(!cover())return null;
  const all=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)all.push([a,b]);for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]];}if(pairs.length>28)return null;
  const sol=pairs.map(([a,b],i)=>{const [x,y]=all[i];return r()<.5?{a,b,va:x,vb:y}:{a,b,va:y,vb:x};}).sort((p,q)=>p.a-q.a||p.b-q.b),p={stk,sol,lock:[]};
  /* lock dominoes until one answer is left, then free any lock that is not needed */
  const order=sol.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  const BUD=lv==='easy'?2e5:lv==='medium'?6e5:1.5e6;let k=0;p.lock=order.slice(0,S.locks[1]+2);if(count(n,p,2,BUD)!==1)return null;
  for(const i of p.lock.slice()){if(p.lock.length<=S.locks[0])break;const t=p.lock.filter(x=>x!==i),q={stk,sol,lock:t};if(count(n,q,2,BUD)===1)p.lock=t;}
  if(p.lock.length>S.locks[1])return null;return p;}
const mode=process.argv[2]||'check',B=L.read(FILE,'OVERLAP');
if(mode==='check'){const every=Math.max(1,Math.floor(365/+(process.argv[3]||20)));let bad=0;for(const lv of L.LV){let n=0,one=0,many=0,out=0,t0=Date.now();B[lv].forEach((s,i)=>{const p=dec(s);if(enc(p)!==s){bad++;}if(i%every)return;n++;const c=count(SPEC[lv].n,p,2,4e6);if(c===1)one++;else if(c<0)out++;else many++;});console.log(lv,B[lv].length,'unique',new Set(B[lv].map(s=>s.split('|').slice(0,2).join('|'))).size,'sampled',n,'one answer',one,'more than one',many,'search ran out',out,((Date.now()-t0)/n).toFixed(0)+'ms each');}console.log('bad round trips',bad);}
else{for(const lv of L.LV){const r=L.rng(770011+lv.length*19+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|').slice(0,2).join('|')));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r);if(!p)continue;const e=enc(p);B[lv].push(e);}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(0)+'s');}L.write(FILE,'OVERLAP',B);}
