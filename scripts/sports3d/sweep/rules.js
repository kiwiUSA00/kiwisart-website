/* Sweep: rules. Minesweeper wrapped around a cube. Every board can be finished by logic alone from the opened starting square: no guessing.
   A cell is face*N*N + j*N + i. Cells are neighbours when they touch, including round the edges and corners of the cube. */
const SW=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const FACES=[{n:[0,0,1],a:[1,0,0],b:[0,1,0]},{n:[0,0,-1],a:[-1,0,0],b:[0,1,0]},{n:[1,0,0],a:[0,0,-1],b:[0,1,0]},{n:[-1,0,0],a:[0,0,1],b:[0,1,0]},{n:[0,1,0],a:[1,0,0],b:[0,0,-1]},{n:[0,-1,0],a:[1,0,0],b:[0,0,1]}],PEN=10;
  const CFG={easy:{t:'Small cube · 4 × 4',N:4,m:11},medium:{t:'Cube · 5 × 5',N:5,m:22},hard:{t:'Big cube · 6 × 6',N:6,m:38},insane:{t:'Monster · 7 × 7',N:7,m:58}};
  const NAMES=['Sapper','Tilly','Bodie','Ghost','Minnie','Radar','Flagg','Dusty','Echo','Sable'],cache={};
  function graph(N){if(cache[N])return cache[N];const pos=[],nb=[];for(let f=0;f<6;f++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const F=FACES[f],u=(i+.5)/N*2-1,v=(j+.5)/N*2-1;pos.push([F.n[0]+F.a[0]*u+F.b[0]*v,F.n[1]+F.a[1]*u+F.b[1]*v,F.n[2]+F.a[2]*u+F.b[2]*v]);}
    const th=(2/N*1.45)**2;for(let c=0;c<pos.length;c++){const l=[];for(let d=0;d<pos.length;d++){if(c===d)continue;const dx=pos[c][0]-pos[d][0],dy=pos[c][1]-pos[d][1],dz=pos[c][2]-pos[d][2];if(dx*dx+dy*dy+dz*dz<th)l.push(d);}nb.push(l);}return cache[N]={pos,nb};}
  /* can the board be finished from the start by simple counting and by comparing two numbers? */
  function solvable(nb,mine,num,start){const n=nb.length,st=new Int8Array(n);const open=c=>{const q=[c];while(q.length){const x=q.pop();if(st[x])continue;st[x]=1;if(num[x]===0)nb[x].forEach(y=>{if(!st[y])q.push(y);});}};open(start);
    for(let guard=0;guard<400;guard++){let prog=false;const info=[];for(let c=0;c<n;c++){if(st[c]!==1||num[c]===0)continue;const U=nb[c].filter(x=>st[x]===0);if(!U.length)continue;const need=num[c]-nb[c].filter(x=>st[x]===2).length;if(need===0){U.forEach(open);prog=true;}else if(need===U.length){U.forEach(x=>{st[x]=2;});prog=true;}else info.push({c,U,need});}
      if(!prog){for(const A of info){for(const y of nb[A.c].concat(...A.U.map(u=>nb[u]))){const B=info.find(q=>q.c===y);if(!B||B===A||A.U.length>=B.U.length)continue;if(!A.U.every(x=>B.U.includes(x)))continue;const diff=B.U.filter(x=>!A.U.includes(x)),dm=B.need-A.need;if(dm===0){diff.forEach(open);prog=true;break;}if(dm===diff.length){diff.forEach(x=>{st[x]=2;});prog=true;break;}}if(prog)break;}}
      if(!prog)break;}
    for(let c=0;c<n;c++)if(!mine[c]&&st[c]!==1)return false;return true;}
  function day(seed,lv){const C=CFG[lv],N=C.N,G=graph(N),n=G.nb.length,r=rng(seed*67+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const start=Math.floor(N/2)*N+Math.floor(N/2);let mine,num,tries=0,ok=false;
    for(;tries<400&&!ok;tries++){mine=new Uint8Array(n);const ban=new Set([start,...G.nb[start]]);let k=0;while(k<C.m){const c=Math.floor(r()*n);if(mine[c]||ban.has(c))continue;mine[c]=1;k++;}num=new Int8Array(n);for(let c=0;c<n;c++)num[c]=G.nb[c].reduce((a,x)=>a+mine[x],0);ok=solvable(G.nb,mine,num,start);}
    const safe=n-C.m,D={lv,C,seed,N,nb:G.nb,pos:G.pos,mine,num,start,ok,tries,safe},left=safe-startState(D).open;D.rival={name:NAMES[Math.floor(r()*NAMES.length)],time:Math.round((20+left*.9+C.m)*{easy:1,medium:.95,hard:.9,insane:.85}[lv]*(.95+r()*.1))};return D;}
  function startState(D){const st={s:new Int8Array(D.nb.length),open:0,flags:0,boom:0,over:false};reveal(D,st,D.start);return st;}   // s: 0 hidden, 1 open, 2 flagged, 3 a mine you set off
  /* open a cell. Returns {opened:[cells], boom, win} */
  function reveal(D,st,c){const out={opened:[]};if(st.over||st.s[c]!==0)return out;if(D.mine[c]){st.s[c]=3;st.boom++;out.boom=true;return out;}const q=[c];while(q.length){const x=q.pop();if(st.s[x]!==0||D.mine[x])continue;st.s[x]=1;st.open++;out.opened.push(x);if(D.num[x]===0)D.nb[x].forEach(y=>{if(st.s[y]===0)q.push(y);});}
    if(st.open>=D.safe){st.over=true;out.win=true;}return out;}
  function flag(D,st,c){if(st.over)return false;if(st.s[c]===0){st.s[c]=2;st.flags++;return true;}if(st.s[c]===2){st.s[c]=0;st.flags--;return true;}return false;}
  /* tapping an open number whose flags are all placed opens the rest round it */
  function chord(D,st,c){const out={opened:[]};if(st.over||st.s[c]!==1||!D.num[c])return out;const marked=D.nb[c].filter(x=>st.s[x]===2||st.s[x]===3).length;if(marked!==D.num[c])return out;for(const x of D.nb[c]){if(st.s[x]!==0)continue;const r=reveal(D,st,x);out.opened.push(...r.opened);if(r.boom){out.boom=true;out.at=x;}if(r.win)out.win=true;}return out;}
  return {FACES,PEN,CFG,day,start:startState,reveal,flag,chord,graph,rng};
})();
if(typeof module!=='undefined')module.exports=SW;
