/* Wrap: generator and checker. Usage: node scripts/banks/wrap.js [check|extend]
   wrap-rules.js is the rules code copied from wrap/index.html. A puzzle is an n x n board of X, O and gaps; rows and columns slide and
   wrap round; sometimes one spare X can be placed. Line up L X's in exactly N moves: N is the fewest that works. */
const L=require('./lib.js'),WR=require('./wrap-rules.js'),FILE='wrap/index.html';
const enc=p=>`${p.n}|${p.L}|${p.N}|${p.g}|${p.s}|${p.line.map(m=>m[0]+m[1].toString(36)).join('')}`;
const dec=s=>{const [n,Ln,N,g,sp,l]=s.split('|'),line=[];for(let i=0;i<l.length;i+=2)line.push([+l[i],parseInt(l[i+1],36)]);return {n:+n,L:+Ln,N:+N,g,s:+sp,line};};
const SPEC={easy:{n:3,L:3,N:2,spare:0,O:[1,3]},medium:{n:4,L:3,N:3,spare:.11,O:[2,5]},hard:{n:4,L:4,N:4,spare:.32,O:[2,4]},insane:{n:5,L:4,N:5,spare:.04,O:[3,6]}};
const good=p=>{const st=WR.state(p,p.line);return !st.bad&&!!st.line&&p.line.length===p.N;};
function make(lv,r){const S=SPEC[lv],s=r()<S.spare?1:0,nx=S.L-s,no=S.O[0]+Math.floor(r()*(S.O[1]-S.O[0]+1)),g=new Array(S.n*S.n).fill('.');
  const put=(ch,k)=>{while(k>0){const c=Math.floor(r()*g.length);if(g[c]==='.'){g[c]=ch;k--;}}};put('X',nx);put('O',no);
  const p={n:S.n,L:S.L,N:S.N,g:g.join(''),s};if(WR.win(S.n,S.L,g))return null;const sol=WR.solve(p,[],lv==='insane'?3000000:400000);if(!sol||sol.length!==S.N)return null;if(s&&!sol.some(m=>m[0]===4))return null;p.line=sol;return p;}
const mode=process.argv[2]||'check',B=L.read(FILE,'WRAP');
if(mode==='check'){let bad=0;for(const lv of L.LV){B[lv].forEach((s,i)=>{const p=dec(s);if(enc(p)!==s||!good(p)){bad++;if(bad<4)console.log('BAD',lv,i,s,enc(p));}});console.log(lv,B[lv].length,'unique boards',new Set(B[lv].map(s=>s.split('|')[3])).size);}console.log('bad',bad);}
else{for(const lv of L.LV){const r=L.rng(550000+lv.length*53+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|')[3]));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r);if(!p||seen.has(p.g))continue;seen.add(p.g);B[lv].push(enc(p));}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(0)+'s');}L.write(FILE,'WRAP',B);}
