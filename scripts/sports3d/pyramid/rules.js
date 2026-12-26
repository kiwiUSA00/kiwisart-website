/* Pyramid: the rules. 28 cards in a pyramid, 24 in the stock. Remove pairs that add to 13 (a King goes alone).
   A pyramid card is free once both cards resting on it have gone. Every deal is checked by a solver, so it can always be cleared. */
const PY=(()=>{
  const rng=s=>{s=(s>>>0)||9;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
  const CFG={easy:{t:'Easy',pass:3,spare:1},medium:{t:'Medium',pass:3,spare:0},hard:{t:'Hard',pass:2,spare:0},insane:{t:'Expert',pass:1,spare:0}};
  const val=c=>c%13+1,suit=c=>Math.floor(c/13),RK='A23456789TJQK',lab=c=>{const r=RK[c%13];return r==='T'?'10':r;};
  const ROW=[],COL=[];for(let r=0;r<7;r++)for(let c=0;c<=r;c++){ROW.push(r);COL.push(c);}
  const kid=i=>{const r=ROW[i];return r===6?null:[(r+1)*(r+2)/2+COL[i],(r+1)*(r+2)/2+COL[i]+1];};
  const KIDS=ROW.map((_,i)=>kid(i));
  function deal(seed){const R=rng(seed),d=[];for(let i=0;i<52;i++)d.push(i);for(let i=51;i>0;i--){const j=Math.floor(R()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return {pyr:d.slice(0,28),stock:d.slice(28)};}
  /* can this deal be cleared within `pass` trips through the stock (no spare)? A bounded search; the same answer on every device. */
  function solve(dl,pass,cap){const pv=dl.pyr.map(val),sv=dl.stock.map(val),seen=new Set();let nodes=0,path=[];cap=cap||60000;
    const freeList=a=>{const f=[];for(let i=0;i<28;i++)if(a>>i&1){const k=KIDS[i];if(!k||(!(a>>k[0]&1)&&!(a>>k[1]&1)))f.push(i);}return f;};
    function go(a,g,k,p){if(a===0)return true;if(++nodes>cap)return false;const key=a+'|'+g+'|'+k+'|'+p;if(seen.has(key))return false;seen.add(key);
      let w=-1;for(let j=k-1;j>=0;j--)if(!(g>>j&1)){w=j;break;}const f=freeList(a);
      /* a King can always go at once */
      for(const i of f)if(pv[i]===13){path.push(['k',i]);if(go(a&~(1<<i),g,k,p))return true;path.pop();return false;}
      if(w>=0&&sv[w]===13){path.push(['kw']);if(go(a,g|1<<w,k,p))return true;path.pop();return false;}
      for(let x=0;x<f.length;x++)for(let y=x+1;y<f.length;y++)if(pv[f[x]]+pv[f[y]]===13){path.push(['pp',f[x],f[y]]);if(go(a&~(1<<f[x])&~(1<<f[y]),g,k,p))return true;path.pop();}
      if(w>=0)for(const i of f)if(pv[i]+sv[w]===13){path.push(['pw',i]);if(go(a&~(1<<i),g|1<<w,k,p))return true;path.pop();}
      let n=-1;for(let j=k;j<24;j++)if(!(g>>j&1)){n=j;break;}
      if(n>=0){path.push(['d']);if(go(a,g,n+1,p))return true;path.pop();}
      else if(p<pass){path.push(['r']);if(go(a,g,0,p+1))return true;path.pop();}
      return false;}
    const ok=go((1<<28)-1,0,0,1);return {ok,nodes,path:ok?path.slice():null};}
  /* which try gave a clearable deal for each day from Dec 6, 2026 (worked out ahead so the page opens at once) */
  const SALT={"easy":[0,0,2,1,0,0,1,0,0,0,6,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,5,0,0,1,0,1,0,1,0,0,1,2,2,0,0,0,0,1,0,0,0,2,4,0,0,0,1,0,2,3,0,0,0,2,3,0,0,0,2,1,0,0,2,0,0,1,0,0,5,1,1,2,0,1,0,4,3,0,1,0,0,1,1,2,0,0,1,0,0,7,0,0,1,1,0,1,0,4,0,0,0,0,0,2,0,0,1,0,0,0,0,0,1,1,2,1,0,1,2,0,0,2,6,1,0,2,0,0,0,0,4,1,0,1,2,1,0,2,0,0,0,0,4,6,2,2,0,0,0,1,4,0,0,1,0,0,1,2,0,0,3,1,0,0,1,0,0,0,0,0,0,1,0,4,0,3,3,0,2,0,1,0,0,3,0,0,0,0,1,1,0,1,0,1,0,0,0,0,0,4,2,0,2,1,0,0,2,0,1,0,1,1,2,1,3,0,1,1,0,1,0,0,0,0,0,1,2,1,0,0,1,0,0,1,1,0,1,2,1,1,0,0,0,0,0,1,0,0,0,1,0,3,0,0,1,1,2,0,0,2,0,0,0,3,0,2,0,2,2,2,0,0,1,0,0,2,0,0,0,1,0,4,0,1,0,2,0,2,0,0,3,1,2,1,1,0,1,0,0,0,0,5,0,0,1,1,0,0,0,0,1,3,1,1,1,0,1,0,0,1,1,0,0,2,0,2,0,0,0,1,0,2,0,1,1,2,0,0,0,0,7,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,0,6,1,0,2,4,0,0,0,8,0,0,0,3,0,1,0,2,0,0,0,0,0,1,1,1,0,0,0,0,1,0,0,1,3,2],"medium":[1,2,3,0,2,5,4,4,0,0,1,1,0,1,0,0,1,0,2,1,0,2,0,0,0,0,2,0,0,0,0,0,2,0,0,0,1,0,0,5,2,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,2,1,0,2,1,4,1,2,0,0,0,1,0,1,2,1,0,0,1,0,0,0,1,0,1,0,0,0,0,3,0,0,0,1,0,0,1,3,0,0,0,3,1,0,2,1,0,2,0,0,1,2,4,0,0,0,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,2,0,1,5,1,0,0,0,4,0,0,0,1,1,2,1,0,1,0,0,1,0,4,1,0,5,0,0,1,0,0,0,0,2,0,1,2,2,7,2,0,1,1,0,0,0,0,0,1,0,0,2,0,0,2,1,2,0,1,2,2,0,0,0,0,1,0,1,1,0,1,1,2,0,0,2,2,0,0,0,0,0,2,0,0,3,0,0,0,2,0,1,0,1,0,2,0,0,1,1,0,0,0,0,0,1,0,0,4,0,0,1,0,0,1,0,1,0,0,1,0,3,1,0,0,0,0,3,0,1,0,2,3,2,1,0,1,0,0,0,0,4,0,0,0,8,0,1,2,1,3,0,1,0,2,0,0,1,0,1,0,1,2,0,1,1,0,0,1,0,1,5,1,5,1,0,0,2,1,0,0,1,0,0,0,1,0,0,1,1,2,0,1,0,2,1,0,2,1,0,0,0,2,0,3,2,0,1,0,0,0,1,0,0,0,0,0,4,2,1,1,3,0,1,2,0,0,2,0,0,0,0,1,0,0,1,0,1,1,0,0,1,1,3,0,0,1,0,0,1,1,0,3,4,2,4,0,0,0,0,0,1,1,1,0,1,0,0,0],"hard":[7,0,1,1,0,0,0,0,1,0,4,1,3,1,0,12,0,0,0,2,1,0,0,2,2,5,2,1,2,3,1,1,3,0,2,3,0,1,4,0,2,2,0,4,2,1,2,6,1,1,0,0,5,0,3,4,0,1,2,0,3,1,0,0,0,1,0,0,3,7,0,1,2,1,0,1,1,0,0,4,1,1,1,3,0,5,0,0,7,2,0,2,1,0,0,2,4,1,5,0,0,0,0,1,0,1,1,1,1,0,0,1,2,2,3,5,1,0,0,2,3,2,2,2,3,2,3,0,1,4,2,5,0,0,4,9,1,4,0,0,2,1,0,0,4,1,2,1,5,3,2,2,0,8,1,4,0,1,0,2,0,4,1,0,1,1,2,5,0,1,5,0,0,9,1,0,3,7,0,2,1,1,2,0,5,3,1,1,0,2,3,2,0,6,1,0,0,1,1,3,2,8,3,2,2,0,0,6,0,6,6,0,2,6,0,0,3,4,4,2,0,2,0,0,1,0,3,2,1,1,1,4,0,0,1,2,2,2,1,0,2,2,2,3,0,1,1,1,0,2,4,4,0,0,3,0,0,0,2,0,0,0,0,0,0,4,0,2,1,3,0,6,0,2,0,0,0,6,0,5,4,1,2,1,0,0,1,2,1,1,2,0,7,0,5,3,1,3,3,2,3,4,2,2,1,1,0,0,1,0,3,1,3,1,9,1,1,0,2,0,4,2,0,1,2,0,7,0,1,7,2,6,0,7,0,4,1,5,4,0,2,1,0,0,1,3,2,1,10,0,0,0,2,0,0,0,2,5,6,0,0,8,6,0,0,0,2,6,2,3,2,0,1,1,4,5,1,0,4,1,1,0,0,0,1,16,4,4,1,1,6,0,3,1,2,2,0,5,0,2,0],"insane":[17,54,9,46,62,17,34,24,7,9,14,1,43,22,82,24,107,33,92,12,40,11,13,7,9,26,62,22,7,27,3,42,72,54,7,77,19,11,18,23,84,122,2,27,104,140,36,11,60,3,4,10,49,13,7,0,12,8,40,45,24,24,6,14,93,5,74,58,62,22,13,170,96,5,10,13,1,25,76,44,8,15,9,13,0,1,33,17,2,0,5,70,11,18,36,98,7,29,3,49,40,11,77,9,18,34,26,61,39,10,0,21,1,2,40,49,11,43,7,16,12,3,14,70,10,40,18,9,9,23,11,73,34,17,4,10,2,7,2,11,28,9,27,1,10,40,1,121,18,39,11,52,2,9,7,20,39,93,59,10,20,44,20,12,58,19,13,65,27,35,54,58,0,27,64,5,9,17,126,40,32,84,37,9,22,2,0,7,14,19,8,25,4,1,2,12,3,2,43,3,14,69,24,39,57,38,7,10,51,55,16,19,69,59,54,53,66,48,40,97,4,27,33,5,59,10,39,131,21,43,25,22,15,0,17,68,3,14,9,37,3,6,69,7,52,1,7,8,25,21,15,43,0,65,29,3,33,3,14,17,69,14,16,7,11,12,90,41,12,8,1,22,51,40,12,4,11,38,10,6,25,36,10,26,9,10,24,11,7,24,44,76,3,22,10,25,9,18,44,46,49,96,22,3,0,12,3,28,5,93,20,71,20,6,54,1,92,21,4,13,5,33,7,33,112,20,3,14,10,13,2,23,6,16,23,11,27,27,3,32,95,48,63,11,25,90,2,64,94,8,35,7,26,22,18,29,25,27,12,14,12,87,25,48,2,7,85,144,32,20,40,2,6,17,63,31,23,4,49,8,85,30,18,19,17,27,2,116,38,3,14,154,10,115,0,13,7,24,54,9,2]};
  function day(seed,lv){const C=CFG[lv],li=['easy','medium','hard','insane'].indexOf(lv),d=seed-20261206,mk=s=>deal(seed*7919+li*104729+s*1299709);let dl=null;
    if(d>=0&&d<SALT[lv].length)dl=mk(SALT[lv][d]);else for(let s=0;s<400;s++){dl=mk(s);if(solve(dl,C.pass,8000).ok)break;}
    return {seed,lv,C,pyr:dl.pyr,stock:dl.stock};}
  /* ---- a game in progress ---- */
  function start(D){return {a:D.pyr.map(()=>1),gone:D.stock.map(()=>0),k:0,pass:1,spare:-1,moves:0,draws:0,hints:0,hist:[]};}
  const snap=g=>({a:g.a.slice(),gone:g.gone.slice(),k:g.k,pass:g.pass,spare:g.spare,draws:g.draws});
  const free=(g,i)=>!!g.a[i]&&(!KIDS[i]||(!g.a[KIDS[i][0]]&&!g.a[KIDS[i][1]]));
  const wtop=g=>{for(let j=g.k-1;j>=0;j--)if(!g.gone[j])return j;return -1;};
  const left=g=>g.a.reduce((n,x)=>n+x,0),stockLeft=g=>{let n=0;for(let j=g.k;j<24;j++)if(!g.gone[j])n++;return n;};
  /* a pick is ['p',i] for a pyramid card, ['w'] for the top of the waste, ['x'] for the spare */
  function cardOf(D,g,t){if(!t)return -1;if(t[0]==='p')return free(g,t[1])?D.pyr[t[1]]:-1;if(t[0]==='w'){const w=wtop(g);return w<0?-1:D.stock[w];}return g.spare;}
  function take(D,g,t){if(t[0]==='p')g.a[t[1]]=0;else if(t[0]==='w')g.gone[wtop(g)]=1;else g.spare=-1;}
  const same=(s,t)=>s[0]===t[0]&&(s[0]!=='p'||s[1]===t[1]);
  function pair(D,g,s,t){const cs=cardOf(D,g,s);if(cs<0)return {ok:false};if(val(cs)===13&&(!t||same(s,t))){g.hist.push(snap(g));take(D,g,s);g.moves++;return {ok:true,king:true,won:left(g)===0};}
    if(!t||same(s,t))return {ok:false};const ct=cardOf(D,g,t);if(ct<0||val(cs)+val(ct)!==13)return {ok:false,sum:ct<0?0:val(cs)+val(ct)};g.hist.push(snap(g));take(D,g,s);take(D,g,t);g.moves++;return {ok:true,won:left(g)===0};}
  function draw(D,g){for(let j=g.k;j<24;j++)if(!g.gone[j]){g.hist.push(snap(g));g.k=j+1;g.draws++;return {ok:true};}
    if(g.pass<D.C.pass&&g.gone.some(x=>!x)){g.hist.push(snap(g));g.k=0;g.pass++;return {ok:true,turned:true};}return {ok:false};}
  function stash(D,g,s){if(!D.C.spare||g.spare>=0||s[0]==='x')return {ok:false};const c=cardOf(D,g,s);if(c<0)return {ok:false};g.hist.push(snap(g));take(D,g,s);g.spare=c;g.moves++;return {ok:true};}
  function undo(g){const h=g.hist.pop();if(!h)return false;Object.assign(g,h);return true;}
  const canDraw=(D,g)=>stockLeft(g)>0||(g.pass<D.C.pass&&g.gone.some(x=>!x));
  /* every pair that could be taken right now */
  function pairs(D,g){const T=[];for(let i=0;i<28;i++)if(free(g,i))T.push(['p',i]);if(wtop(g)>=0)T.push(['w']);if(g.spare>=0)T.push(['x']);const out=[];
    T.forEach((s,x)=>{const v=val(cardOf(D,g,s));if(v===13)out.push([s,s]);for(let y=x+1;y<T.length;y++)if(v+val(cardOf(D,g,T[y]))===13)out.push([s,T[y]]);});return out;}
  const stuck=(D,g)=>left(g)>0&&!pairs(D,g).length&&!canDraw(D,g);
  return {CFG,val,suit,lab,RK,ROW,COL,KIDS,deal,solve,day,start,free,wtop,left,stockLeft,cardOf,pair,draw,stash,undo,canDraw,pairs,stuck,same,rng};
})();
if(typeof module!=='undefined')module.exports=PY;
