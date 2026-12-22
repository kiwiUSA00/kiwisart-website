const fs=require('fs');const window={};eval(fs.readFileSync(''+__dirname+'/../../lineup/data.js','utf8'));
const {LV_DEFS}=require(__dirname+'/lvdefs.js');const BANK=window.LINEUP_BANK;
const AC={};function answers(L){if(!AC[L]){const lv=L===4?['easy','medium']:L===5?['hard']:['insane'];const s=new Set();lv.forEach(n=>BANK[n].forEach(p=>p.w.forEach(w=>s.add(w))));AC[L]=[...s];}return AC[L];}
function grade(g,a){const n=g.length,r=new Array(n).fill('x'),c={};for(let i=0;i<n;i++){if(g[i]===a[i])r[i]='g';else c[a[i]]=(c[a[i]]||0)+1;}for(let i=0;i<n;i++)if(r[i]!=='g'&&c[g[i]]>0){r[i]='y';c[g[i]]--;}return r.join('');}
const bx=(N,r,c)=>N===4?(r>>1)*2+(c>>1):N===6?(r>>1)*2+Math.floor(c/3):-1;
function play(d,noise){const P=BANK[d.b][Math.floor(Math.random()*BANK[d.b].length)],N=P.w.length,A=answers(N),known={};if(d.gv)P.g.forEach(i=>known[i]=P.w[Math.floor(i/N)][i%N]);
  let used=0,bonus=0,streak=0;const solved=Array(N).fill(false),hist=Array.from({length:N},()=>[]);
  const cands=r=>A.filter(w=>{for(let c=0;c<N;c++){const k=known[r*N+c];if(k&&k!==w[c])return false;for(const i in known){const rr=Math.floor(i/N),cc=i%N;if(rr===r)continue;if(known[i]===w[c]&&(cc===c||(bx(N,r,c)>=0&&bx(N,rr,cc)===bx(N,r,c))))return false;}}
      const H=d.fade?hist[r].slice(-1):hist[r];return H.every(h=>{if(h[0]===w)return false;if(d.noy){for(let c=0;c<N;c++){if((h[1][c]==='g')!==(h[0][c]===w[c]))return false;}return true;}return grade(h[0],w)===h[1];});});
  while(solved.some(x=>!x)&&used<400){let pick=null;
    if(d.order){const r=solved.indexOf(false);pick={r,C:cands(r)};}else for(let r=0;r<N;r++){if(solved[r])continue;const C=cands(r);if(!pick||C.length<pick.C.length)pick={r,C};}
    const {r,C}=pick;const g=(Math.random()<noise||!C.length)?A[Math.floor(Math.random()*A.length)]:C[Math.floor(Math.random()*C.length)];used++;const m=grade(g,P.w[r]);hist[r].push([g,m]);
    for(let c=0;c<N;c++)if(m[c]==='g')known[r*N+c]=g[c];
    if(g===P.w[r]){solved[r]=true;const k=hist[r].length;if(k<=((d.gv&&!d.noy)?2:3)){streak++;if(streak>=2)bonus++;}else streak=0;}}
  return used-bonus;}
const q=(a,p)=>a[Math.floor(p*(a.length-1))];const out=[null];
for(let i=1;i<LV_DEFS.length;i++){const d=LV_DEFS[i];const n=d.b==='insane'?70:140;const a=[],b=[];for(let k=0;k<n;k++){a.push(play(d,.25));b.push(play(d,.45));}a.sort((x,y)=>x-y);b.sort((x,y)=>x-y);
  const N=d.b==='hard'?5:d.b==='insane'?6:4;let s3=Math.max(N+1,q(a,.5)+(d.blind?1:0)),s2=Math.max(s3+2,q(b,.75)+(d.blind?2:0));const cap=d.cap?Math.max(s2+3,q(b,.9)+2):0;
  out.push([s3,s2,cap]);console.error(i,d.t,'| .25 med',q(a,.5),'p75',q(a,.75),'| .45 med',q(b,.5),'p75',q(b,.75),'p90',q(b,.9),'=>',s3,s2,cap);}
console.log(JSON.stringify(out));
