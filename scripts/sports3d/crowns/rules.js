/* Crowns: rules. An N x N board is cut into N colored regions. Place N crowns: one in every row, every column and every region,
   and no two crowns may touch, not even at a corner. Every daily board has exactly one answer and can be worked out without guessing:
   the maker only keeps boards that its own step-by-step solver finishes. */
const CW=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const CFG={easy:{N:5,t:'5 × 5',K:1,per:7},medium:{N:6,t:'6 × 6',K:2,per:9},hard:{N:8,t:'8 × 8',K:3,per:12},insane:{N:10,t:'10 × 10',K:3,per:15}};
  const HINT=15,NAMES=['Regent','Duchess','Baron','Countess','Viscount','Marquis','Empress','Squire','Herald','Page'];
  const sh=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  /* a random answer: one column per row, all different, neighbors in rows at least two columns apart */
  function answer(N,r){const p=[],used=new Array(N).fill(0);function go(i){if(i===N)return true;const cs=sh([...Array(N).keys()],r);for(const c of cs){if(used[c]||(i&&Math.abs(c-p[i-1])<2))continue;used[c]=1;p[i]=c;if(go(i+1))return true;used[c]=0;}return false;}return go(0)?p:null;}
  /* grow the regions outward from the crowns, at uneven speeds so the shapes vary */
  function grow(N,p,r){const reg=new Int8Array(N*N).fill(-1),w=[];for(let i=0;i<N;i++){reg[i*N+p[i]]=i;w.push(.25+r()*r()*3);}let left=N*N-N;
    while(left>0){let tot=0;for(let i=0;i<N;i++)tot+=w[i];let x=r()*tot,g=0;for(;g<N-1;g++){x-=w[g];if(x<=0)break;}const fr=[];for(let c=0;c<N*N;c++){if(reg[c]!==-1)continue;const y=Math.floor(c/N),q=c%N;if((q>0&&reg[c-1]===g)||(q<N-1&&reg[c+1]===g)||(y>0&&reg[c-N]===g)||(y<N-1&&reg[c+N]===g))fr.push(c);}
      if(!fr.length){w[g]*=.5;if(w[g]<1e-6)w[g]=1e-6;let any=false;for(let c=0;c<N*N&&!any;c++)if(reg[c]===-1)any=true;if(!any)break;continue;}reg[fr[Math.floor(r()*fr.length)]]=g;left--;}
    return reg;}
  /* up to `lim` answers of a board */
  function answers(N,reg,lim){const out=[],p=[],uc=new Array(N).fill(0),ur=new Array(N).fill(0);(function go(i){if(out.length>=lim)return;if(i===N){out.push(p.slice());return;}for(let c=0;c<N;c++){const g=reg[i*N+c];if(uc[c]||ur[g]||(i&&Math.abs(c-p[i-1])<2))continue;uc[c]=ur[g]=1;p[i]=c;go(i+1);uc[c]=ur[g]=0;}})(0);return out;}
  function connectedWithout(N,reg,g,cut){let start=-1,n=0;for(let c=0;c<N*N;c++)if(reg[c]===g&&c!==cut){n++;if(start<0)start=c;}if(!n)return false;const seen=new Uint8Array(N*N),st=[start];seen[start]=1;let m=0;while(st.length){const c=st.pop();m++;const y=Math.floor(c/N),q=c%N;[[q>0,c-1],[q<N-1,c+1],[y>0,c-N],[y<N-1,c+N]].forEach(([ok,d])=>{if(ok&&!seen[d]&&d!==cut&&reg[d]===g){seen[d]=1;st.push(d);}});}return m===n;}
  /* a second answer exists: hand one of its squares to a neighboring region, which breaks that answer and leaves ours alone */
  function unique(N,reg,p,r){for(let it=0;it<400;it++){const A=answers(N,reg,2),o=A.find(a=>a.some((c,i)=>c!==p[i]));if(!o)return true;const cells=sh(o.map((c,i)=>i*N+c).filter((c,i)=>o[i]!==p[i]),r);let done=false;
      for(const c of cells){const g=reg[c],y=Math.floor(c/N),q=c%N,nb=sh([[q>0,c-1],[q<N-1,c+1],[y>0,c-N],[y<N-1,c+N]].filter(a=>a[0]&&reg[a[1]]!==g).map(a=>reg[a[1]]),r);if(!nb.length||!connectedWithout(N,reg,g,c))continue;reg[c]=nb[0];done=true;break;}
      if(!done)return false;}return false;}
  /* ---------- the step-by-step solver (also used for hints) ---------- */
  function units(N,reg){const U=[];for(let i=0;i<N;i++){const a=[],b=[];for(let j=0;j<N;j++){a.push(i*N+j);b.push(j*N+i);}U.push({k:'row',i,c:a});U.push({k:'col',i,c:b});}const R=[...Array(N)].map(()=>[]);for(let c=0;c<N*N;c++)R[reg[c]].push(c);R.forEach((c,i)=>U.push({k:'reg',i,c}));return U;}
  function kills(N,reg,c){const y=Math.floor(c/N),q=c%N,o=[];for(let d=0;d<N*N;d++){if(d===c)continue;const y2=Math.floor(d/N),q2=d%N;if(y2===y||q2===q||reg[d]===reg[c]||(Math.abs(y2-y)<=1&&Math.abs(q2-q)<=1))o.push(d);}return o;}
  /* cand: 1 = still possible. crown: cells with crowns. Returns {ok,solved,steps,maxK,first} */
  function solve(N,reg,cand0,crown0,K,one){const U=units(N,reg),cand=cand0?cand0.slice():new Uint8Array(N*N).fill(1),crown=crown0?crown0.slice():new Uint8Array(N*N);let steps=0,maxK=0,first=null;const KL=[];for(let c=0;c<N*N;c++)KL.push(kills(N,reg,c));
    const has=u=>u.c.some(c=>crown[c]);const place=(c,why)=>{crown[c]=1;cand[c]=0;KL[c].forEach(d=>cand[d]=0);if(!first)first={c,why};};
    for(let c=0;c<N*N;c++)if(crown[c]){cand[c]=0;KL[c].forEach(d=>cand[d]=0);}
    const combos=(n,k)=>{const o=[];(function go(s,a){if(a.length===k){o.push(a.slice());return;}for(let i=s;i<n;i++){a.push(i);go(i+1,a);a.pop();}})(0,[]);return o;};
    for(let guard=0;guard<400;guard++){let n=0;for(let c=0;c<N*N;c++)n+=crown[c];if(n===N)return {ok:true,solved:true,steps,maxK,first,crown};
      let moved=false;
      for(const u of U){if(has(u))continue;const cs=u.c.filter(c=>cand[c]);if(!cs.length)return {ok:false,steps,maxK,first};if(cs.length===1){place(cs[0],u.k);steps++;moved=true;break;}}
      if(moved){if(one&&first)return {ok:true,steps,maxK,first};continue;}
      /* a crown here would leave some row, column or region with nowhere to go */
      for(let c=0;c<N*N&&!moved;c++){if(!cand[c])continue;const dead=new Set(KL[c]);for(const u of U){if(has(u)||u.c.includes(c))continue;if(!u.c.some(d=>cand[d]&&!dead.has(d))){cand[c]=0;steps+=2;moved=true;break;}}}
      if(moved)continue;
      /* k regions squeezed into k rows (or columns) own those rows; and the other way round */
      for(let k=1;k<=K&&!moved;k++){for(const dir of [0,1]){if(moved)break;const lineOf=c=>dir?c%N:Math.floor(c/N),R=[];for(let g=0;g<N;g++){const u=U[2*N+g];if(has(u))continue;R.push({g,lines:[...new Set(u.c.filter(c=>cand[c]).map(lineOf))]});}
          const L=[];for(let l=0;l<N;l++){const u=U[2*l+dir];if(has(u))continue;L.push({l,regs:[...new Set(u.c.filter(c=>cand[c]).map(c=>reg[c]))]});}
          if(R.length>k)for(const cb of combos(R.length,k)){const ls=new Set();cb.forEach(i=>R[i].lines.forEach(l=>ls.add(l)));if(ls.size!==k)continue;const gs=new Set(cb.map(i=>R[i].g));let hit=false;for(let c=0;c<N*N;c++)if(cand[c]&&ls.has(lineOf(c))&&!gs.has(reg[c])){cand[c]=0;hit=true;}if(hit){steps+=2+k*2;maxK=Math.max(maxK,k);moved=true;break;}}
          if(!moved&&L.length>k)for(const cb of combos(L.length,k)){const gs=new Set();cb.forEach(i=>L[i].regs.forEach(g=>gs.add(g)));if(gs.size!==k)continue;const ls=new Set(cb.map(i=>L[i].l));let hit=false;for(let c=0;c<N*N;c++)if(cand[c]&&gs.has(reg[c])&&!ls.has(lineOf(c))){cand[c]=0;hit=true;}if(hit){steps+=2+k*2;maxK=Math.max(maxK,k);moved=true;break;}}}}
      if(!moved)return {ok:true,solved:false,steps,maxK,first};}
    return {ok:true,solved:false,steps,maxK,first};}
  function day(seed,lv){const C=CFG[lv],N=C.N,base=seed*71+{easy:1,medium:2,hard:3,insane:4}[lv];let best=null;
    for(let t=0;t<300;t++){const r=rng(base+t*7919);r();const p=answer(N,r);if(!p)continue;const reg=grow(N,p,r);if(!unique(N,reg,p,r))continue;let small=N*N;const sz=new Array(N).fill(0);for(let c=0;c<N*N;c++)sz[reg[c]]++;small=Math.min(...sz);
      const s=solve(N,reg,null,null,C.K);if(!s.solved){if(!best)best={reg,p,s,t};continue;}
      const ones=sz.filter(x=>x===1).length;if(ones>(N>=8?2:1)&&t<200)continue;   /* one-square regions give the game away */
      if(lv!=='easy'&&s.steps<N*2.2&&t<120)continue;                                  /* too quick: nothing to think about */
      return fin(seed,lv,C,reg,p,s,r,true);}
    const r=rng(base);return fin(seed,lv,C,best.reg,best.p,best.s,r,false);}
  function fin(seed,lv,C,reg,p,s,r,logic){const N=C.N,sol=new Uint8Array(N*N);p.forEach((c,i)=>sol[i*N+c]=1);
    /* shuffle which region gets which color, so the colors carry no hint */
    const map=sh([...Array(N).keys()],r),rg=Array.from(reg,g=>map[g]);
    return {lv,C,seed,N,reg:rg,sol,p,logic,steps:s.steps,rival:{name:NAMES[Math.floor(r()*NAMES.length)],time:Math.round((12+N*C.per+s.steps*1.6)*(.95+r()*.1))}};}
  /* ---------- play ---------- */
  const start=D=>({m:new Uint8Array(D.N*D.N),hist:[],pen:0,hints:0});          /* m: 0 empty, 1 crossed out, 2 crown */
  function set(D,st,c,v,group){if(st.m[c]===v)return false;st.hist.push([c,st.m[c],group||0]);st.m[c]=v;return true;}
  function undo(D,st){const h=st.hist.pop();if(!h)return false;st.m[h[0]]=h[1];if(h[2])while(st.hist.length&&st.hist[st.hist.length-1][2]===h[2]){const q=st.hist.pop();st.m[q[0]]=q[1];}return true;}
  /* squares a crown rules out (same row, column, region, or touching) */
  function ruled(D,st){const N=D.N,o=new Uint8Array(N*N);for(let c=0;c<N*N;c++)if(st.m[c]===2)kills(N,D.reg,c).forEach(d=>{if(st.m[d]!==2)o[d]=1;});return o;}
  /* crowns that break a rule */
  function clashes(D,st){const N=D.N,o=new Uint8Array(N*N),cs=[];for(let c=0;c<N*N;c++)if(st.m[c]===2)cs.push(c);for(let a=0;a<cs.length;a++)for(let b=a+1;b<cs.length;b++){const c=cs[a],d=cs[b],y=Math.floor(c/N),q=c%N,y2=Math.floor(d/N),q2=d%N;if(y===y2||q===q2||D.reg[c]===D.reg[d]||(Math.abs(y-y2)<=1&&Math.abs(q-q2)<=1))o[c]=o[d]=1;}return o;}
  const count=st=>{let n=0;for(let c=0;c<st.m.length;c++)if(st.m[c]===2)n++;return n;};
  function won(D,st){if(count(st)!==D.N)return false;for(let c=0;c<D.N*D.N;c++)if((st.m[c]===2)!==(D.sol[c]===1))return false;return true;}
  /* hint: take off a wrong crown if there is one; otherwise show the next crown the solver can prove from what is on the board */
  function hint(D,st){const N=D.N;for(let c=0;c<N*N;c++)if(st.m[c]===2&&!D.sol[c])return {wrong:c};const crown=new Uint8Array(N*N);for(let c=0;c<N*N;c++)if(st.m[c]===2)crown[c]=1;
    const s=solve(N,D.reg,null,crown,3,true);if(s.first&&D.sol[s.first.c])return {crown:s.first.c,why:s.first.why};
    const full=solve(N,D.reg,null,crown,3);if(full.first&&D.sol[full.first.c])return {crown:full.first.c,why:full.first.why};for(let c=0;c<N*N;c++)if(D.sol[c]&&st.m[c]!==2)return {crown:c,why:'reg'};return null;}
  return {CFG,HINT,NAMES,day,start,set,undo,ruled,clashes,count,won,hint,solve,answers,rng};
})();
if(typeof module!=='undefined')module.exports=CW;
