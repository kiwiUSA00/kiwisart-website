/* Knight: rules. One white knight, a board of black pawns. Capture every pawn in as few jumps as you can.
   A pawn guards the two squares diagonally in front of it (toward you, down the board). The knight may not land on a guarded square,
   not even to capture, so a pawn standing behind another must wait until its guard is taken. Some squares are missing.
   Every board is built from the day's seed and solved exactly (search over square x pawns left), so "fewest possible" is exact. */
const KN=(function(){
  const CFG={easy:{t:'Pawn',N:6,pawns:4,holes:[0,2],guard:1,par:[7,11],slack:3},medium:{t:'Bishop',N:7,pawns:6,holes:[2,4],guard:2,par:[11,16],slack:3},
    hard:{t:'Rook',N:8,pawns:8,holes:[4,7],guard:3,par:[15,21],slack:2},insane:{t:'Queen',N:8,pawns:10,holes:[6,10],guard:4,par:[19,27],slack:2}};
  const NAMES=['Morphy','Tal','Vera','Capa','Judit','Mikhail','Nona','Bobby','Hou','Paul'];
  const J=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  /* squares the pawns still standing guard: bit i of mask = pawn i alive */
  function guarded(B,mask){const N=B.N,g=new Uint8Array(N*N);for(let i=0;i<B.pawns.length;i++){if(!(mask>>i&1))continue;const p=B.pawns[i],r=(p/N|0)+1,c=p%N;if(r<N){if(c>0)g[r*N+c-1]=1;if(c<N-1)g[r*N+c+1]=1;}}return g;}
  function moves(B,pos,mask){const N=B.N,g=guarded(B,mask),r0=pos/N|0,c0=pos%N,out=[];for(const [dr,dc] of J){const r=r0+dr,c=c0+dc;if(r<0||c<0||r>=N||c>=N)continue;const q=r*N+c;if(B.hole[q]||g[q])continue;out.push(q);}return out;}
  /* shortest way to take every pawn from (pos, mask). Returns {n, first} or null */
  function solve(B,pos,mask){const N2=B.N*B.N,K=B.pawns.length,S=N2<<K,dist=new Int16Array(S).fill(-1),from=new Int32Array(S).fill(-1),at=new Int16Array(N2).fill(-1);B.pawns.forEach((p,i)=>at[p]=i);
    const s0=(pos<<K)|mask;if(mask===0)return {n:0,first:-1};dist[s0]=0;const q=new Int32Array(S);let h=0,t=0;q[t++]=s0;
    while(h<t){const s=q[h++],p=s>>K,m=s&((1<<K)-1);for(const nq of moves(B,p,m)){const i=at[nq],nm=i>=0&&(m>>i&1)?m&~(1<<i):m,ns=(nq<<K)|nm;if(dist[ns]>=0)continue;dist[ns]=dist[s]+1;from[ns]=s;if(nm===0){let c=ns;while(from[c]!==s0)c=from[c];return {n:dist[ns],first:c>>K};}q[t++]=ns;}}
    return null;}
  function day(seed,lv){const C=CFG[lv],N=C.N,r=rng(seed*211+{easy:1,medium:2,hard:3,insane:4}[lv]);r();let best=null;
    for(let tries=0;tries<400;tries++){const hole=new Uint8Array(N*N),nh=C.holes[0]+Math.floor(r()*(C.holes[1]-C.holes[0]+1));let n=0,guard=0;while(n<nh&&guard++<200){const q=Math.floor(r()*N*N);if(!hole[q]){hole[q]=1;n++;}}
      const start=(N-1)*N+Math.floor(r()*N);if(hole[start])hole[start]=0;const pawns=[];guard=0;
      /* some pawns are placed to stand guard over another: diagonally behind it */
      while(pawns.length<C.pawns&&guard++<400){let q;if(pawns.length>0&&pawns.length<=C.guard&&r()<.85){const p=pawns[Math.floor(r()*pawns.length)],pr=p/N|0,pc=p%N,c=pc+(r()<.5?-1:1);if(pr<1||c<0||c>=N)continue;q=(pr-1)*N+c;}else q=Math.floor(r()*(N*(N-1)));if(hole[q]||q===start||pawns.indexOf(q)>=0)continue;pawns.push(q);}
      if(pawns.length<C.pawns)continue;const B={N,hole,pawns,start},full=(1<<C.pawns)-1,g=guarded(B,full);if(g[start])continue;const ng=pawns.filter(p=>g[p]).length;if(ng<C.guard)continue;
      const sol=solve(B,start,full);if(!sol)continue;B.par=sol.n;B.ng=ng;if(sol.n>=C.par[0]&&sol.n<=C.par[1]){best=B;break;}if(!best||Math.abs(sol.n-(C.par[0]+C.par[1])/2)<Math.abs(best.par-(C.par[0]+C.par[1])/2))best=B;}
    const B=best;return {lv,C,seed,N,hole:Array.from(B.hole),pawns:B.pawns,start:B.start,par:B.par,ng:B.ng,rival:{name:NAMES[Math.floor(r()*NAMES.length)],score:B.par+C.slack}};}
  const start=D=>({pos:D.start,mask:(1<<D.pawns.length)-1,moves:0,hints:0,hist:[]});
  function jump(D,st,q){if(moves(D,st.pos,st.mask).indexOf(q)<0)return null;const i=D.pawns.indexOf(q),took=i>=0&&(st.mask>>i&1)?i:-1;st.hist.push([st.pos,st.mask]);st.pos=q;if(took>=0)st.mask&=~(1<<took);st.moves++;return {took,done:st.mask===0};}
  function undo(D,st){const h=st.hist.pop();if(!h)return false;st.pos=h[0];st.mask=h[1];st.moves--;return true;}
  const score=st=>st.moves+2*st.hints;
  const left=st=>{let n=0,m=st.mask;while(m){n+=m&1;m>>=1;}return n;};
  return {CFG,J,day,start,moves,guarded,solve,jump,undo,score,left,rng};
})();
if(typeof module!=='undefined')module.exports=KN;
