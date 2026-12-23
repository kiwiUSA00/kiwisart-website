/* Jam: rules. A 6 x 6 car park. Cars (2 squares) and trucks (3) only move along their own length. Slide them out of the way
   so the red car in row 3 can drive out of the exit on the right. A move is one vehicle slid any distance.
   Every board in the bank was made by scripts/banks/jam-gen.c, which explores every reachable position and keeps the one
   that needs the most moves; the number after each board is that fewest-moves count. */
const JM=(function(){
  const BANK=/*BANK*/{};
  const CFG={easy:{t:'Side street',slack:2},medium:{t:'Car park',slack:3},hard:{t:'Rush hour',slack:4},insane:{t:'Gridlock',slack:5}};
  const HINT=3,NAMES=['Rex','Dot','Gus','Ivy','Mack','Nell','Otto','Bea','Finn','Skye'];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function parse(g){const seen={},V=[];for(let i=0;i<36;i++){const ch=g[i];if(ch==='.'||seen[ch])continue;seen[ch]=1;const r=Math.floor(i/6),c=i%6,hor=c<5&&g[i+1]===ch;let len=1;while(hor?(c+len<6&&g[i+len]===ch):(r+len<6&&g[i+len*6]===ch))len++;V.push({ch,len,hor,fix:hor?r:c,pos:hor?c:r});}
    V.sort((a,b)=>a.ch<b.ch?-1:1);return V;}
  function day(seed,lv){const b=BANK[lv],n=b.length/38,i=(((seed-20261206)%n)+n)%n,s=b.substr(i*38,38),V=parse(s.slice(0,36)),par=+s.slice(36),r=rng(seed*53+{easy:1,medium:2,hard:3,insane:4}[lv]);r();
    return {lv,C:CFG[lv],seed,idx:i,V,par,rival:{name:NAMES[Math.floor(r()*NAMES.length)],moves:par+CFG[lv].slack}};}
  const start=D=>({pos:D.V.map(v=>v.pos),moves:0,hist:[],hints:0});
  function grid(D,pos,skip){const g=new Int8Array(36).fill(-1);D.V.forEach((v,i)=>{if(i===skip)return;for(let k=0;k<v.len;k++)g[v.hor?v.fix*6+pos[i]+k:(pos[i]+k)*6+v.fix]=i;});return g;}
  /* how far vehicle i can slide: [lowest, highest] position */
  function range(D,pos,i){const v=D.V[i],g=grid(D,pos,i);let lo=pos[i],hi=pos[i];while(lo>0&&g[v.hor?v.fix*6+lo-1:(lo-1)*6+v.fix]<0)lo--;while(hi+v.len<6&&g[v.hor?v.fix*6+hi+v.len:(hi+v.len)*6+v.fix]<0)hi++;return [lo,hi];}
  function move(D,st,i,to){if(to===st.pos[i])return false;const r=range(D,st.pos,i);if(to<r[0]||to>r[1])return false;st.hist.push([i,st.pos[i]]);st.pos[i]=to;st.moves++;return true;}
  function undo(D,st){const h=st.hist.pop();if(!h)return null;st.pos[h[0]]=h[1];st.moves--;return h;}
  const solved=st=>st.pos[0]===4;
  /* fewest moves from this position, and the first of them (a search over every position that can be reached) */
  function solve(D,pos){const V=D.V,n=V.length,P=[1];for(let i=1;i<n;i++)P.push(P[i-1]*5);const key=p=>{let k=0;for(let i=0;i<n;i++)k+=p[i]*P[i];return k;},seen=new Map(),q=[pos.slice()],g=new Int8Array(36);seen.set(key(pos),null);let head=0;
    while(head<q.length){const p=q[head++],k0=key(p);if(p[0]===4){let k=k0,first=null,d=0;while(seen.get(k)){const pr=seen.get(k);first=[pr[1],pr[2]];k=pr[0];d++;}return {moves:d,first};}
      g.fill(0);for(let i=0;i<n;i++){const v=V[i];for(let c=0;c<v.len;c++)g[v.hor?v.fix*6+p[i]+c:(p[i]+c)*6+v.fix]=1;}
      for(let i=0;i<n;i++){const v=V[i],f=v.fix,base=k0-p[i]*P[i];for(let to=p[i]-1;to>=0;to--){if(g[v.hor?f*6+to:to*6+f])break;const k=base+to*P[i];if(!seen.has(k)){seen.set(k,[k0,i,to]);const np=p.slice();np[i]=to;q.push(np);}}
        for(let to=p[i]+1;to+v.len<=6;to++){if(g[v.hor?f*6+to+v.len-1:(to+v.len-1)*6+f])break;const k=base+to*P[i];if(!seen.has(k)){seen.set(k,[k0,i,to]);const np=p.slice();np[i]=to;q.push(np);}}}}
    return null;}
  return {BANK,CFG,HINT,parse,day,start,range,move,undo,solved,solve,rng};
})();
if(typeof module!=='undefined')module.exports=JM;
