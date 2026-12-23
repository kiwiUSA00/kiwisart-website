/* Glint: generator and checker. Usage: node scripts/banks/glint.js [check|extend]
   glint-rules.js is the rules code copied from glint/index.html. A puzzle is W lanes of gems (H showing, Q waiting above), K colours,
   some starred gems (capital letters) and N swaps. Clear every star; N is the fewest swaps that does it. */
const L=require('./lib.js'),GL=require('./glint-rules.js'),FILE='glint/index.html';
const enc=p=>`${p.W}|${p.H}|${p.Q}|${p.K}|${p.N}|${p.lanes}|${p.line.join(',')}`,dec=s=>{const a=s.split('|');return {W:+a[0],H:+a[1],Q:+a[2],K:+a[3],N:+a[4],lanes:a[5],line:a[6].split(',').map(Number)};};
const SPEC={easy:{W:6,H:6,Q:5,K:4,N:2,stars:2},medium:{W:6,H:6,Q:5,K:5,N:3,stars:3},hard:{W:7,H:7,Q:5,K:5,N:4,stars:3},insane:{W:7,H:7,Q:5,K:5,N:5,stars:4}};
const good=p=>{const st=GL.state(p,p.line);return !st.bad&&st.left===0&&p.line.length===p.N&&GL.matches(p,GL.parse(p)).size===0;};
function make(lv,r){const S=SPEC[lv],cols=[];for(let c=0;c<S.W;c++){const a=[];for(let i=0;i<S.H+S.Q;i++){let k,g=0;do{k=Math.floor(r()*S.K);}while(g++<20&&i<S.H&&((i>=2&&a[i-1]===k&&a[i-2]===k)||(c>=2&&cols[c-1][i]===k&&cols[c-2][i]===k)));a.push(k);}cols.push(a);}
  const star=new Set();while(star.size<S.stars)star.add(Math.floor(r()*S.W)*100+Math.floor(r()*S.H));
  const p={W:S.W,H:S.H,Q:S.Q,K:S.K,N:S.N,lanes:cols.map((a,c)=>a.map((k,i)=>String.fromCharCode((star.has(c*100+i)?65:97)+k)).join('')).join('.')};
  if(GL.matches(p,GL.parse(p)).size)return null;const sol=GL.solve(p,[],600000);if(!sol||sol.length!==S.N)return null;p.line=sol;return p;}
const mode=process.argv[2]||'check',B=L.read(FILE,'GLINT');
if(mode==='check'){let bad=0,short=0;for(const lv of L.LV){const t0=Date.now();B[lv].forEach((s,i)=>{const p=dec(s);if(enc(p)!==s||!good(p)){bad++;if(bad<4)console.log('BAD',lv,i);}if(i%12===0){const q=GL.solve(p,[],600000);if(!q||q.length!==p.N)short++;}});console.log(lv,B[lv].length,'unique',new Set(B[lv].map(s=>s.split('|')[5])).size,((Date.now()-t0)/1000).toFixed(0)+'s');}console.log('bad',bad,'sampled puzzles with a shorter answer than N',short);}
else{for(const lv of L.LV){const r=L.rng(440000+lv.length*61+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|')[5]));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r);if(!p||seen.has(p.lanes))continue;seen.add(p.lanes);B[lv].push(enc(p));}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(0)+'s');}L.write(FILE,'GLINT',B);}
