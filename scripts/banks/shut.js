/* Shut: generator and checker. Usage: node scripts/banks/shut.js [check|extend]
   A puzzle is a grid of tiles (1-9, -1 = no tile) and a list of two-dice rolls. Every roll is matched by a group of tiles that touch
   side to side and add up to it; every tile and roll is used; exactly one way works. */
const L=require('./lib.js'),FILE='shut/index.html';
const enc=p=>`${p.w}|${p.c.map(v=>v<0?'.':v).join('')}|${p.rolls.map(r=>r.join('')).join('')}|${p.sol.map(g=>g.join('-')).join('.')}`;
const dec=s=>{const [w,c,r,so]=s.split('|');const cc=[...c].map(ch=>ch==='.'?-1:+ch),rolls=[];for(let i=0;i<r.length;i+=2)rolls.push([+r[i],+r[i+1]]);return {w:+w,h:cc.length/+w,c:cc,rolls,sol:so.split('.').map(g=>g.split('-').map(Number))};};
function nbrs(w,h){const o=[];for(let i=0;i<w*h;i++){const x=i%w,y=(i-x)/w,l=[];if(x)l.push(i-1);if(x<w-1)l.push(i+1);if(y)l.push(i-w);if(y<h-1)l.push(i+w);o.push(l);}return o;}
/* count the ways to match every roll, stopping at `cap` */
function count(p,cap){const N=p.c.length,nb=nbrs(p.w,p.h),left=new Array(13).fill(0);p.rolls.forEach(r=>left[r[0]+r[1]]++);const used=p.c.map(v=>v<0);let n=0;
  function rec(){let f=-1;for(let i=0;i<N;i++)if(!used[i]){f=i;break;}if(f<0){n++;return;}
    /* every connected group that contains f and only cells after f that are free */
    const grp=[f],ban=new Set();(function grow(sum,front){if(left[sum]){left[sum]--;grp.forEach(c=>used[c]=true);rec();grp.forEach(c=>used[c]=false);left[sum]++;if(n>=cap)return;}
      const cand=[];for(const c of grp)for(const d of nb[c])if(!used[d]&&d>f&&!grp.includes(d)&&!ban.has(d)&&!cand.includes(d))cand.push(d);
      const added=[];for(const d of cand){if(sum+p.c[d]<=12){grp.push(d);grow(sum+p.c[d]);grp.pop();if(n>=cap)break;}ban.add(d);added.push(d);}added.forEach(d=>ban.delete(d));})(p.c[f]);}
  rec();return n;}
const validSol=p=>{const nb=nbrs(p.w,p.h),sums=p.rolls.map(r=>r[0]+r[1]).sort((a,b)=>a-b),got=[],seen=new Set();for(const g of p.sol){let s=0;for(const c of g){if(seen.has(c)||p.c[c]<0)return false;seen.add(c);s+=p.c[c];}const q=[g[0]],v=new Set(q);while(q.length){const x=q.pop();for(const d of nb[x])if(g.includes(d)&&!v.has(d)){v.add(d);q.push(d);}}if(v.size!==g.length)return false;got.push(s);}
  return seen.size===p.c.filter(v=>v>0).length&&JSON.stringify(got.sort((a,b)=>a-b))===JSON.stringify(sums);};
const SPEC={easy:{sh:[[3,3,9]],rolls:[4,4],single:1,big:1},medium:{sh:[[4,4,12],[3,4,12],[4,3,12]],rolls:[5,6],single:1,big:1},hard:{sh:[[5,4,14],[5,4,14],[5,4,16],[5,4,18]],rolls:[5,7],single:1,big:2},insane:{sh:[[6,4,20],[6,4,20],[5,5,21],[5,4,20]],rolls:[8,10],single:2,big:3}};
function make(lv,r){const S=SPEC[lv],[w,h,T]=S.sh[Math.floor(r()*S.sh.length)],N=w*h,nb=nbrs(w,h),on=new Array(N).fill(true);
  /* knock out cells, keeping the shape in one piece */
  let holes=N-T,g=0;while(holes>0&&g++<400){const c=Math.floor(r()*N);if(!on[c])continue;on[c]=false;const s=on.indexOf(true),q=[s],v=new Set(q);while(q.length){const x=q.pop();for(const d of nb[x])if(on[d]&&!v.has(d)){v.add(d);q.push(d);}}if(v.size===on.filter(Boolean).length)holes--;else on[c]=true;}if(holes)return null;
  /* split into touching groups */
  const R=S.rolls[0]+Math.floor(r()*(S.rolls[1]-S.rolls[0]+1)),own=new Array(N).fill(-1),free=[];for(let i=0;i<N;i++)if(on[i])free.push(i);if(R>T/1.5)return null;
  const seeds=[];while(seeds.length<R){const c=free[Math.floor(r()*free.length)];if(own[c]<0){own[c]=seeds.length;seeds.push(c);}}
  let left=T-R;g=0;while(left>0&&g++<4000){const c=free[Math.floor(r()*free.length)];if(own[c]>=0)continue;const o=nb[c].filter(d=>own[d]>=0);if(!o.length)continue;own[c]=own[o[Math.floor(r()*o.length)]];left--;}if(left)return null;
  const sol=seeds.map((_,k)=>free.filter(c=>own[c]===k));if(sol.filter(q=>q.length===1).length>S.single||sol.filter(q=>q.length>=3).length<S.big||sol.some(q=>q.length>5))return null;
  const c=new Array(N).fill(-1);
  if(lv==='easy'){const vals=[1,2,3,4,5,6,7,8,9];for(let i=8;i>0;i--){const j=Math.floor(r()*(i+1));[vals[i],vals[j]]=[vals[j],vals[i]];}free.forEach((x,i)=>c[x]=vals[i]);}
  else for(const q of sol){let ok=false;for(let t=0;t<40&&!ok;t++){const vs=q.map(()=>1+Math.floor(r()*9)),s=vs.reduce((a,b)=>a+b,0);if(s>=(q.length===1?4:3)&&s<=12){q.forEach((x,i)=>c[x]=vs[i]);ok=true;}}if(!ok)return null;}
  const rolls=[];for(const q of sol){const s=q.reduce((a,x)=>a+c[x],0);if(s<2||s>12)return null;const lo=Math.max(1,s-6),hi=Math.min(6,s-1),a=lo+Math.floor(r()*(hi-lo+1));rolls.push(r()<.5?[a,s-a]:[s-a,a]);}
  for(let i=rolls.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[rolls[i],rolls[j]]=[rolls[j],rolls[i]];}
  const p={w,h,c,rolls,sol:sol.map(q=>q.sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0])};return count(p,2)===1?p:null;}
const mode=process.argv[2]||'check',B=L.read(FILE,'SHUT');
if(mode==='check'){let bad=0,n=0;for(const lv of L.LV)B[lv].forEach((s,i)=>{const p=dec(s);n++;if(enc(p)!==s||!validSol(p)||count(p,2)!==1){bad++;if(bad<4)console.log('BAD',lv,i,enc(p)===s,validSol(p),count(p,3));}});console.log('checked',n,'bad',bad,L.LV.map(l=>l+':'+B[l].length+'/'+new Set(B[l]).size).join(' '));}
else{for(const lv of L.LV){const r=L.rng(770000+lv.length*131+B[lv].length),seen=new Set(B[lv].map(s=>s.split('|').slice(0,2).join('|')));let tries=0;const t0=Date.now();while(B[lv].length<L.NEED){tries++;const p=make(lv,r);if(!p)continue;const k=enc(p).split('|').slice(0,2).join('|');if(seen.has(k))continue;seen.add(k);B[lv].push(enc(p));}console.log(lv,'now',B[lv].length,'tries',tries,((Date.now()-t0)/1000).toFixed(1)+'s');}L.write(FILE,'SHUT',B);}
