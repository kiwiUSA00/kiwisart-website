/* Rack: generator and checker. Usage: node scripts/banks/rack.js [check|extend]
   52 tiles: index = colour*13 + (number-1). A set is a run (3+ in a row, one colour) or a group (3-4 of one number, different colours).
   A puzzle is some sets on the table plus rack tiles; a finish puts every tile in a valid set.
   "Break" = the fewest starting sets that any finish has to split up. */
const L=require('./lib.js'),FILE='rack/index.html',CH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const es=a=>a.map(g=>g.map(t=>CH[t]).join('')).join('.'),ds=s=>s.split('.').map(g=>[...g].map(c=>CH.indexOf(c)));
const enc=p=>es(p.start)+'|'+p.rack.map(t=>CH[t]).join('')+'|'+es(p.sol),dec=s=>{const [a,b,c]=s.split('|');return {start:ds(a),rack:[...b].map(c=>CH.indexOf(c)),sol:ds(c)};};
const isSet=g=>{if(g.length<3)return false;const s=g.slice().sort((a,b)=>a-b),col=s.map(t=>Math.floor(t/13)),num=s.map(t=>t%13);if(col.every(c=>c===col[0]))return num.every((n,i)=>!i||n===num[i-1]+1);return g.length<=4&&num.every(n=>n===num[0])&&new Set(col).size===g.length;};
/* every way to put all of `tiles` into valid sets (stops at cap) */
function finishes(tiles,cap){const have=new Set(tiles),out=[],cur=[];
  (function rec(){if(out.length>=cap)return;let f=-1;for(const t of tiles)if(have.has(t)){f=t;break;}if(f<0){out.push(cur.map(g=>g.slice()));return;}
    const col=Math.floor(f/13),num=f%13,opts=[];
    /* runs through f: f is the lowest free tile, so it starts the run */
    for(let len=3;num+len<=13;len++){const g=[];for(let i=0;i<len;i++)g.push(f+i);if(g.every(t=>have.has(t)))opts.push(g);else break;}
    /* runs where f is not the lowest: impossible, lower tiles of this colour come first in `tiles` order only if tiles is sorted */
    const others=[0,1,2,3].filter(c=>c!==col).map(c=>c*13+num).filter(t=>have.has(t));
    for(let m=1;m<1<<others.length;m++){const g=[f];others.forEach((t,i)=>{if(m>>i&1)g.push(t);});if(g.length>=3)opts.push(g);}
    for(const g of opts){g.forEach(t=>have.delete(t));cur.push(g);rec();cur.pop();g.forEach(t=>have.add(t));if(out.length>=cap)return;}})();return out;}
const breaks=(start,fin)=>{const where={};fin.forEach((g,i)=>g.forEach(t=>where[t]=i));return start.filter(g=>new Set(g.map(t=>where[t])).size>1).length;};
function study(p){const all=p.start.flat().concat(p.rack).sort((a,b)=>a-b),F=finishes(all,20000);let mn=99,best=null;for(const f of F){const b=breaks(p.start,f);if(b<mn){mn=b;best=f;}}return {n:F.length,min:mn,best};}
const SPEC={easy:{rack:2,sets:[3,5],brk:[1,2]},medium:{rack:3,sets:[4,5],brk:[2,3]},hard:{rack:3,sets:[6,7],brk:[3,4]},insane:{rack:4,sets:[7,8],brk:[3,4]}};
function make(lv,r,S){const pick=a=>a[Math.floor(r()*a.length)],used=new Set(),fin=[],K=S.sets[0]+Math.floor(r()*(S.sets[1]-S.sets[0]+1))+1;
  let g=0;while(fin.length<K&&g++<300){let s;if(r()<.6){const c=Math.floor(r()*4),len=3+Math.floor(r()*r()*3),a=Math.floor(r()*(14-len));s=[];for(let i=0;i<len;i++)s.push(c*13+a+i);}else{const n=Math.floor(r()*13),cs=[0,1,2,3];if(r()<.6)cs.splice(Math.floor(r()*4),1);s=cs.map(c=>c*13+n);}if(s.some(t=>used.has(t)))continue;s.forEach(t=>used.add(t));fin.push(s);}
  if(fin.length<K)return null;const all=[...used].sort((a,b)=>a-b),rack=[];while(rack.length<S.rack){const t=pick(all);if(!rack.includes(t))rack.push(t);}
  const table=all.filter(t=>!rack.includes(t)),starts=finishes(table,400);if(!starts.length)return null;const start=pick(starts);if(start.length<S.sets[0]||start.length>S.sets[1])return null;
  const p={start,rack:rack.sort((a,b)=>a-b),sol:null},st=study(p);if(st.n>=20000||st.min<S.brk[0]||st.min>S.brk[1])return null;p.sol=st.best;return p;}
const mode=process.argv[2]||'check',B=L.read(FILE,'RACK');
if(mode==='check'){let bad=0;for(const lv of L.LV){const m={},ns={},rk={};B[lv].forEach((s,i)=>{const p=dec(s),all=p.start.flat().concat(p.rack).sort((a,b)=>a-b),ok=enc(p)===s&&p.start.every(isSet)&&p.sol.every(isSet)&&JSON.stringify(p.sol.flat().sort((a,b)=>a-b))===JSON.stringify(all)&&new Set(all).size===all.length,st=study(p);if(!ok||breaks(p.start,p.sol)!==st.min){bad++;if(bad<4)console.log('BAD',lv,i,ok,breaks(p.start,p.sol),st.min);}m[st.min]=(m[st.min]||0)+1;ns[p.start.length]=(ns[p.start.length]||0)+1;rk[p.rack.length]=(rk[p.rack.length]||0)+1;});console.log(lv,B[lv].length,'unique',new Set(B[lv]).size,'min break',JSON.stringify(m),'start sets',JSON.stringify(ns),'rack',JSON.stringify(rk));}console.log('bad',bad);}
else{for(const lv of L.LV){const S=SPEC[lv],r=L.rng(880000+lv.length*17+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|').slice(0,2).join('|')));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r,S);if(!p)continue;const e=enc(p),k=e.split('|').slice(0,2).join('|');if(seen.has(k))continue;seen.add(k);B[lv].push(e);}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(1)+'s');}L.write(FILE,'RACK',B);}
