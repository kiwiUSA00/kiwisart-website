/* Twofold: generator and checker. Usage: node scripts/banks/twofold.js check | extend
   A 6 x 8 letter grid holding two themes. Each theme has a span word (touches the left and the right edge) and three or four more words.
   The words cover every square once, except two ringed squares where a Theme B word starts or ends on a letter of a Theme A word.
   Built from a random path that visits every square, cut into the words; a puzzle is kept only when no word can be traced
   a second way (at most two spare routes in the whole grid). Themes are in twofold-themes.js. */
const L=require('./lib.js'),TH=require('./twofold-themes.js'),FILE='twofold/index.html',W=6,H=8,N=48;
const nb8=[],nb4=[];for(let c=0;c<N;c++){const x=c%W,y=(c-x)/W,a=[],b=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;a.push(Y*W+X);if(!dx||!dy)b.push(Y*W+X);}nb8.push(a);nb4.push(b);}
/* a random path through every square: start from a snake and shuffle it with backbite moves */
function hpath(r,moves){let p=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)p.push(y*W+(y%2?W-1-x:x));for(let i=0;i<(moves||900);i++){if(r()<.5)p.reverse();const end=p[N-1],o=nb4[end].filter(c=>c!==p[N-2]),c=o[Math.floor(r()*o.length)],k=p.indexOf(c);p=p.slice(0,k+1).concat(p.slice(k+1).reverse());}return p;}
/* how many ways a word can be traced (stops at cap) */
function routes(g,w,cap){let n=0;const used=new Uint8Array(N);const go=(c,i)=>{if(i===w.length){n++;return;}for(const d of nb8[c]){if(used[d]||g[d]!==w[i])continue;used[d]=1;go(d,i+1);used[d]=0;if(n>=cap)return;}};for(let c=0;c<N&&n<cap;c++){if(g[c]!==w[0])continue;used[c]=1;go(c,1);used[c]=0;}return n;}
function valid(p){const g=p.g.join(''),use=new Array(N).fill(0);if(p.g.length!==H||p.g.some(r=>r.length!==W))return 'shape';
  for(const w of p.w){if(w.c.length!==w.w.length)return 'len';for(let i=0;i<w.c.length;i++){if(g[w.c[i]]!==w.w[i])return 'letter '+w.w;if(i&&!nb8[w.c[i-1]].includes(w.c[i]))return 'step '+w.w;use[w.c[i]]++;}if(new Set(w.c).size!==w.c.length)return 'reuse';if(w.s&&!(w.c.some(c=>c%W===0)&&w.c.some(c=>c%W===W-1)))return 'span '+w.w;}
  const dbl=[];for(let c=0;c<N;c++){if(!use[c])return 'empty';if(use[c]>2)return 'triple';if(use[c]===2)dbl.push(c);}if(dbl.length!==2||dbl.slice().sort().join()!==p.x.slice().sort().join())return 'rings';
  for(const c of p.x){const ws=p.w.filter(w=>w.c.includes(c)),b=ws.find(w=>w.t==='B'),a=ws.find(w=>w.t==='A');if(!a||!b||!(b.c[0]===c||b.c[b.c.length-1]===c))return 'cross';}
  for(const k of ['A','B'])if(p.w.filter(w=>w.t===k&&w.s).length!==1)return 'spans';return '';}
function build(A,B,r){/* pick words so the letters come to 50 */
  const pick=(t,n)=>{const a=t.words.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);};let wa,wb,g=0;
  do{const na=r()<.12?4:3,nb=r()<.12?4:3;wa=pick(A,na);wb=pick(B,nb);}while(g++<400&&A.span.length+B.span.length+wa.concat(wb).reduce((s,w)=>s+w.length,0)!==50);if(g>400)return null;if(wa.some(w=>B.words.includes(w))||wb.some(w=>A.words.includes(w)))return null;
  const items=[{w:A.span,t:'A',s:1}].concat(wa.map(w=>({w,t:'A',s:0})),[{w:B.span,t:'B',s:1}],wb.map(w=>({w,t:'B',s:0})));
  const spans=items.filter(o=>o.s),rest=items.filter(o=>!o.s),bw=rest.filter(o=>o.t==='B'),touch=(path,i,n)=>{let l=false,rt=false;for(let k=i;k<i+n;k++){const x=path[k]%W;if(!x)l=true;if(x===W-1)rt=true;}return l&&rt;};
  for(let pi=0;pi<500;pi++){const path=hpath(r,30+Math.floor(r()*260)),good=spans.map(o=>{const a=[];for(let i=0;i+o.w.length<=N;i++)if(touch(path,i,o.w.length))a.push(i);return a;});if(!good[0].length||!good[1].length)continue;
    for(let ar=0;ar<80;ar++){const s0=good[0][Math.floor(r()*good[0].length)],s1=good[1][Math.floor(r()*good[1].length)],e0=s0+spans[0].w.length,e1=s1+spans[1].w.length;if(!(e0<=s1||e1<=s0))continue;
      const first=s0<s1?0:1,gaps=[Math.min(s0,s1),Math.max(s0,s1)-Math.min(e0,e1),N-Math.max(e0,e1)],cross=bw.slice().sort(()=>r()-.5).slice(0,2);
      /* put the other six words into the three gaps so that each gap is filled exactly */
      let order=null;for(let t=0;t<40&&!order;t++){const sh=rest.slice().sort(()=>r()-.5);let k=0,sum=0,gi=0,ok=true;const parts=[[],[],[]];for(const o of sh){const len=o.w.length-(cross.includes(o)?1:0);while(gi<3&&sum===gaps[gi]){gi++;sum=0;}if(gi>2){ok=false;break;}if(sum+len>gaps[gi]){ok=false;break;}parts[gi].push(o);sum+=len;}while(gi<3&&sum===gaps[gi]){gi++;sum=0;}if(ok&&gi===3)order=parts[0].concat([spans[first]],parts[1],[spans[1-first]],parts[2]);}
      if(!order)continue;
      for(let v=0;v<6;v++){const grid=new Array(N).fill(''),owner=new Array(N).fill(null);let k=0;order=order.map(o=>({...o,at:undefined}));const cr=order.filter(o=>cross.some(q=>q.w===o.w));
        for(const o of order){o.rev=r()<.5;o.drop=cr.includes(o)?(r()<.5?'s':'e'):null;let letters=o.w.split('');if(o.rev)letters.reverse();const dps=o.drop&&((o.drop==='s')!==o.rev),seg=o.drop?letters.length-1:letters.length,cells=path.slice(k,k+seg);k+=seg;if(o.drop)letters=dps?letters.slice(1):letters.slice(0,-1);cells.forEach((c,i)=>{grid[c]=letters[i];owner[c]=o;});o.cells=cells;o.dps=dps;}
        if(k!==N)break;let ok=true;
        for(const o of cr){const need=o.drop==='s'?o.w[0]:o.w[o.w.length-1],from=o.dps?o.cells[0]:o.cells[o.cells.length-1],opts=nb8[from].filter(c=>grid[c]===need&&owner[c].t==='A'&&!cr.some(q=>q!==o&&q.at===c));if(!opts.length){ok=false;break;}o.at=opts[Math.floor(r()*opts.length)];}
        if(!ok)continue;
        const w=order.map(o=>{let c=o.cells.slice();if(o.drop){if(o.dps)c.unshift(o.at);else c.push(o.at);}if(o.rev)c.reverse();return {w:o.w,t:o.t,s:o.s,c};});
        const p={g:[],A:{clue:A.clue,name:A.name},B:{clue:B.clue,name:B.name},x:cr.map(o=>o.at),w};for(let y=0;y<H;y++)p.g.push(grid.slice(y*W,y*W+W).join(''));
        if(p.x[0]===p.x[1]||valid(p))continue;const gs=grid.join('');let spare=0;for(const q of w){spare+=routes(gs,q.w,4)-1;if(spare>2)break;}if(spare>2)continue;return p;}}}
  return null;}
const mode=process.argv[2]||'check',B=L.read(FILE,'TWOFOLD');
if(mode==='check'){let bad=0,sp={};B.easy.forEach((p,i)=>{const e=valid(p);if(e){bad++;if(bad<6)console.log('BAD',i,e,p.A.name,p.B.name);}const g=p.g.join('');let s=0;p.w.forEach(w=>s+=routes(g,w.w,6)-1);sp[s]=(sp[s]||0)+1;});const pairs=new Set(B.easy.map(p=>[p.A.name,p.B.name].sort().join('/'))),grids=new Set(B.easy.map(p=>p.g.join('')));let adj=0;for(let i=1;i<B.easy.length;i++){const a=B.easy[i-1],b=B.easy[i];if([b.A.name,b.B.name].some(n=>n===a.A.name||n===a.B.name))adj++;}
  console.log('puzzles',B.easy.length,'bad',bad,'different grids',grids.size,'different theme pairs',pairs.size,'same theme two days running',adj,'spare routes per puzzle',JSON.stringify(sp));}
else if(mode==='respell'){/* rebuild any day from 19 on whose themes or words are no longer in the theme list (after a spelling change) */
  const OLD={Theatre:'Theater',Jewellery:'Jewelry','Sweet shop':'Candy store'},by={};TH.forEach(t=>by[t.name]=t);const r=L.rng(777);let n=0;
  B.easy.forEach((p,i)=>{if(i<19)return;const A=by[OLD[p.A.name]||p.A.name],Bt=by[OLD[p.B.name]||p.B.name],ok=A&&Bt&&A.name===p.A.name&&Bt.name===p.B.name&&p.w.every(w=>{const t=w.t==='A'?A:Bt;return w.s?w.w===t.span:t.words.includes(w.w);});if(ok)return;let q=null;for(let k=0;k<60&&!q;k++)q=build(A,Bt,r);if(!q){/* this pair will not fit: keep the first theme and find it a new partner that is not on the days either side */const near=new Set([i-1,i+1].flatMap(k=>B.easy[k]?[B.easy[k].A.name,B.easy[k].B.name]:[])),pairs=new Set(B.easy.map(x=>[x.A.name,x.B.name].sort().join('/')));for(const t of TH){if(q)break;if(t.group===A.group||near.has(t.name)||near.has(A.name)&&false||pairs.has([A.name,t.name].sort().join('/')))continue;for(let k=0;k<20&&!q;k++)q=build(A,t,r);}}if(!q){console.log('could not rebuild day',i,p.A.name,p.B.name);return;}B.easy[i]=q;n++;});
  console.log('rebuilt',n);L.write(FILE,'TWOFOLD',B);}
else{const r=L.rng(20261223),used={},pairs=new Set(B.easy.map(p=>[p.A.name,p.B.name].sort().join('/')));TH.forEach(t=>used[t.name]=0);const t0=Date.now();let fails=0;
  while(B.easy.length<L.NEED){const last=B.easy[B.easy.length-1],prev=B.easy[B.easy.length-2],recent=new Set([last.A.name,last.B.name,prev.A.name,prev.B.name]);
    /* take the least-used theme that was not on in the last two days, then a partner from another group */
    const pool=TH.filter(t=>!recent.has(t.name)).sort((a,b)=>used[a.name]-used[b.name]||r()-.5),A0=pool[Math.floor(r()*6)],cands=pool.filter(t=>t.group!==A0.group&&!pairs.has([A0.name,t.name].sort().join('/'))),B0=cands[Math.floor(r()*Math.min(10,cands.length))];
    const [A,Bt]=r()<.5?[A0,B0]:[B0,A0],p=build(A,Bt,r);if(!p){fails++;continue;}B.easy.push(p);pairs.add([A.name,Bt.name].sort().join('/'));used[A.name]++;used[Bt.name]++;if(B.easy.length%40===0)console.log(B.easy.length,((Date.now()-t0)/1000).toFixed(0)+'s','failed pairs',fails);}
  console.log('themes used',Object.values(used).filter(v=>v>0).length,'min/max uses',Math.min(...Object.values(used)),Math.max(...Object.values(used)));L.write(FILE,'TWOFOLD',B);}
