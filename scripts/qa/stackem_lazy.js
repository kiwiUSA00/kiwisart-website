// Stack 'Em: how tall does a player get who never moves the crane or turns a block, against one who stands some blocks on end?
// usage: node stackem_lazy.js [days] [k.easy,k.medium,k.hard,k.insane]
const fs=require('fs'),vm=require('vm');const src=fs.readFileSync(__dirname+'/../sports3d/stackem/rules.js','utf8');
const SE=vm.runInNewContext(src+';SE',{require,console,Math});
const N=+process.argv[2]||30,K=(process.argv[3]||'').split(',').map(Number);
const h=(D,drops)=>{const W=SE.play(D,drops);return {h:SE.height(W),n:W.bodies.length};};
function lazy(D,off){return D.pieces.map((t,i)=>[off?D.C.sway*Math.sin(i*2.3+1):0,0]);}
// a sensible builder: lays wide pieces flat in the middle, stands each concrete block and (from medium) one slab on end on top of something flat
function sens(D,nUp){let up=0;return D.pieces.map(t=>{const T=SE.TYPES[t];if(T.r||T.tri)return [SE.reach(D),0];if(t==='block'&&up<nUp){up++;return [0,1];}return [0,T.w>=T.h?0:1];});}
// greedy: at each block try a few spots and both turns, keep whichever stands tallest right now
function greedy(D){const drops=[];for(let i=0;i<D.pieces.length;i++){const T=SE.TYPES[D.pieces[i]];let best=null;const c=T.r||T.tri?[[SE.reach(D),0]]:[[0,0],[0,1],[-.25,1],[.25,1]];
  for(const x of c){const W=SE.play(D,drops.concat([x]),true);const v=SE.height(W)-(i+1-W.bodies.length)*3;if(!best||v>best.v+.01)best={v,x};}drops.push(best.x);}return drops;}
for(const lv of SE.LV){const i=SE.LV.indexOf(lv);if(K[i])SE.CFG[lv].k=K[i];let r={lazy:0,lazySway:0,s1:0,s2:0,s3:0,greedy:0},rat=[],gr=[];
  for(let d=24;d<24+N;d++){const D=SE.day(d,lv);if(K[i])D.target=Math.round(D.flat*K[i]*10)/10;
    const a=h(D,lazy(D,0)),b=h(D,lazy(D,1));r.lazy+=a.h>=D.target;r.lazySway+=b.h>=D.target;rat.push(a.h/D.flat);
    [1,2,3].forEach(n=>{r['s'+n]+=h(D,sens(D,n)).h>=D.target;});const g=h(D,greedy(D));r.greedy+=g.h>=D.target;gr.push(g.h/D.flat);}
  const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2);
  console.log(lv,'k',SE.CFG[lv].k,'| wins of',N,JSON.stringify(r),'| lazy/flat',av(rat),'min',Math.min(...rat).toFixed(2),'max',Math.max(...rat).toFixed(2),'| greedy/flat',av(gr),'min',Math.min(...gr).toFixed(2));}
