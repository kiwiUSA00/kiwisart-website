/* Gammon: generator and checker. Usage: node scripts/banks/gammon.js check | extend
   gammon-rules.js is the rules code copied from gammon/index.html (moves, Red's fixed rule, exact solver).
   A puzzle is a position, every roll for both sides, and T turns to bear off before Red. Kept only when few first plays still win
   and simple ways of playing (race, hit most, leave fewest blots) lose. */
const L=require('./lib.js'),GM=require('./gammon-rules.js'),FILE='gammon/index.html';
const b=n=>n.toString(36),pts=a=>{let s='';for(let i=0;i<26;i++)for(let j=0;j<a[i];j++)s+=b(i);return s;};
const enc=p=>`${pts(p.w)}|${pts(p.k)}|${p.R.map(r=>r.join('')).join('')}|${p.sol.map(t=>t.map(m=>b(m[0])+b(m[1])+b(m[2])).join('')).join('.')}`;
const dec=s=>{const [w,k,r,so]=s.split('|'),arr=x=>{const a=new Array(26).fill(0);[...x].forEach(c=>a[parseInt(c,36)]++);return a;},R=[];for(let i=0;i<r.length;i+=2)R.push([+r[i],+r[i+1]]);
  return {w:arr(w),k:arr(k),R,sol:so.split('.').map(t=>{const o=[];for(let i=0;i<t.length;i+=3)o.push([parseInt(t[i],36),parseInt(t[i+1],36),parseInt(t[i+2],36)]);return o;}),T:(R.length+1)/2};};
const SPEC={easy:{n:3,T:4,wb:.21,kb:.33,frac:.5,simple:1},medium:{n:4,T:5,wb:.25,kb:.3,frac:.35,simple:3},hard:{n:5,T:6,wb:.27,kb:.26,frac:.25,simple:3},insane:{n:5,T:7,wb:-2,kb:-2,frac:.15,simple:3}};
/* does this end-of-turn position still win? ti = index of the white roll just played */
function stillWins(o,R,ti,nw,nk){if(o.w[0]===nw)return true;if(ti+1>=R.length)return false;const w=o.w.slice(),k=o.k.slice();GM.botTurn(w,k,R[ti+1]);if(k[25]===nk)return false;return !!GM.solve(w,k,R,ti+2,null,{n:3e6});}
const blots=a=>{let n=0;for(let i=1;i<=24;i++)if(a[i]===1)n++;return n;};
const PLAYERS=[(a,c)=>GM.pips(a.w,a.k)[0]-GM.pips(c.w,c.k)[0],(a,c)=>(GM.pips(c.w,c.k)[1]-GM.pips(a.w,a.k)[1])||(GM.pips(a.w,a.k)[0]-GM.pips(c.w,c.k)[0]),(a,c)=>(blots(a.w)-blots(c.w))||(GM.pips(a.w,a.k)[0]-GM.pips(c.w,c.k)[0])];
function simple(p,cmp){let w=p.w.slice(),k=p.k.slice();const nw=GM.total(w),nk=GM.total(k);for(let ti=0;ti<p.R.length;ti+=2){const o=GM.wTurns(w,k,p.R[ti]).sort(cmp)[0];w=o.w;k=o.k;if(w[0]===nw)return true;if(ti+1>=p.R.length)return false;GM.botTurn(w,k,p.R[ti+1]);if(k[25]===nk)return false;}return false;}
function replay(p){let w=p.w.slice(),k=p.k.slice();const nw=GM.total(w),nk=GM.total(k);for(let i=0;i<p.sol.length;i++){const ti=i*2,w2=w.slice(),k2=k.slice();for(const [d,f,t] of p.sol[i]){const m=GM.wMove(w2,k2,f,d);if(!m||m.t!==t)return false;GM.wApply(w2,k2,m);}
    if(!GM.wTurns(w,k,p.R[ti]).some(o=>GM.keyOf(o.w,o.k)===GM.keyOf(w2,k2)))return false;w=w2;k=k2;if(w[0]===nw)return i===p.sol.length-1;if(ti+1>=p.R.length)return false;GM.botTurn(w,k,p.R[ti+1]);if(k[25]===nk)return false;}return false;}
function frac(p){const nw=GM.total(p.w),nk=GM.total(p.k),O=GM.wTurns(p.w,p.k,p.R[0]);let win=0;for(const o of O)if(stillWins(o,p.R,0,nw,nk))win++;return [win,O.length];}
function make(lv,r){const S=SPEC[lv],w=new Array(26).fill(0),k=new Array(26).fill(0),ri=(a,c)=>a+Math.floor(r()*(c-a+1));
  for(let i=0;i<S.n;i++){const back=S.wb<0?i<2:r()<S.wb;let pt,g=0;do{pt=back?ri(19,24):ri(1,15);}while(g++<30&&(w[pt]>=2||(w[pt]===1&&r()<.75)));w[pt]++;}
  for(let i=0;i<S.n;i++){const back=S.kb<0?i<2:r()<S.kb;let pt,g=0;do{pt=back?ri(1,6):ri(10,24);}while(g++<30&&(w[pt]||k[pt]>=2||(k[pt]===1&&r()<.6)));if(w[pt])return null;k[pt]++;}
  const R=[];for(let i=0;i<2*S.T-1;i++)R.push([ri(1,6),ri(1,6)]);const p={w,k,R,T:S.T};
  let cap=0;for(let t=0;t<R.length;t+=2)cap+=R[t][0]===R[t][1]?4*R[t][0]:R[t][0]+R[t][1];if(GM.pips(w,k)[0]>cap)return null;
  for(let i=0;i<S.simple;i++)if(simple(p,PLAYERS[i]))return null;
  const sol=GM.solve(w.slice(),k.slice(),R,0,null,{n:3e6});if(!sol)return null;p.sol=sol.map(t=>t.map(m=>[m.d,m.f,m.t]));if(!replay(p))return null;
  const [win,n]=frac(p);if(!win||win/n>S.frac)return null;return p;}
const mode=process.argv[2]||'check',B=L.read(FILE,'GAMMON');
if(mode==='check'){const every=+(process.argv[3]||1);let bad=0;for(const lv of L.LV){let simp=0,over=0,n=0;const t0=Date.now();B[lv].forEach((s,i)=>{const p=dec(s);if(enc(p)!==s||!replay(p)){bad++;if(bad<4)console.log('BAD',lv,i);}if(i%every===0){n++;for(let j=0;j<SPEC[lv].simple;j++)if(simple(p,PLAYERS[j])){simp++;break;}const [w,t]=frac(p);if(!w||w/t>SPEC[lv].frac)over++;}});
    console.log(lv,B[lv].length,'unique',new Set(B[lv].map(s=>s.split('|').slice(0,3).join('|'))).size,'of',n,'sampled: a simple player wins',simp,'too many winning first plays',over,((Date.now()-t0)/1000).toFixed(0)+'s');}console.log('bad',bad);}
else{for(const lv of L.LV){const r=L.rng(330000+lv.length*71+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|').slice(0,3).join('|')));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r);if(!p)continue;const e=enc(p),key=e.split('|').slice(0,3).join('|');if(seen.has(key))continue;seen.add(key);B[lv].push(e);}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(0)+'s');}L.write(FILE,'GAMMON',B);}
