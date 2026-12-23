/* Tiles: rules. Tile-matching solitaire on a stacked layout. A tile is free when nothing sits on it and its left or right side is open.
   Tiles are 2 x 2 on a half-step grid at (x,y) on layer z. Every deal is built backwards from an empty table, so it can always be cleared. */
const TL=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const CFG={easy:{t:'Small stack · 16 pairs',L:[[6,4],[4,2]],four:false,per:3.4},medium:{t:'Pyramid · 28 pairs',L:[[6,6],[4,4],[2,2]],four:false,per:3.1},hard:{t:'Tower · 50 pairs',L:[[8,7],[6,5],[4,3],[2,1]],four:true,per:3.0},insane:{t:'Fortress · 80 pairs',L:[[10,8],[8,6],[6,4],[4,2]],four:true,per:2.8}};
  const HINT=5,SHUF=10,NAMES=['Jade','Bamboo','Lotus','Wren','Ivory','Plum','Maple','Orchid','Pearl','Cedar'];
  function layout(C,r){const T=[],W=C.L[0][0],H=C.L[0][1];C.L.forEach((q,z)=>{const ox=W-q[0],oy=H-q[1];for(let j=0;j<q[1];j++)for(let i=0;i<q[0];i++)T.push({x:ox+i*2,y:oy+j*2,z});});
    if(r()<.6){const cut=new Set(['0,0',(W-1)*2+',0','0,'+(H-1)*2,(W-1)*2+','+(H-1)*2]);return T.filter(t=>!(t.z===0&&cut.has(t.x+','+t.y)));}return T;}
  function isFree(T,alive,i){const a=T[i];let L=false,Rr=false;for(let j=0;j<T.length;j++){if(!alive[j]||j===i)continue;const b=T[j],dy=Math.abs(b.y-a.y);if(dy>=2)continue;if(b.z===a.z+1&&Math.abs(b.x-a.x)<2)return false;if(b.z===a.z){if(b.x===a.x-2)L=true;else if(b.x===a.x+2)Rr=true;}}return !(L&&Rr);}
  const frees=(T,alive)=>{const o=[];for(let i=0;i<T.length;i++)if(alive[i]&&isFree(T,alive,i))o.push(i);return o;};
  /* give faces to the tiles that are still alive so that they can all be cleared. Returns false if it cannot be done. */
  function deal(T,alive0,face,four,r){const ids=[];for(let i=0;i<T.length;i++)if(alive0[i])ids.push(i);const pairs=ids.length/2,pool=[];if(four){const old={};ids.forEach(i=>{if(face[i]>=0)old[face[i]]=(old[face[i]]||0)+1;});const ks=Object.keys(old);if(ks.length){ks.forEach(k=>{for(let n=0;n<old[k]/2;n++)pool.push(+k);});}else for(let p=0;p<pairs;p++)pool.push(Math.floor(p/2));}
    else{const old=[...new Set(ids.map(i=>face[i]).filter(f=>f>=0))];for(let p=0;p<pairs;p++)pool.push(old.length?old[p]:p);}
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    for(let tries=0;tries<60;tries++){const alive=alive0.slice(),out=face.slice();let ok=true;for(let p=0;p<pairs;p++){const f=frees(T,alive);if(f.length<2){ok=false;break;}const a=f.splice(Math.floor(r()*f.length),1)[0],b=f[Math.floor(r()*f.length)];out[a]=out[b]=pool[p];alive[a]=alive[b]=0;}if(ok){for(let i=0;i<T.length;i++)face[i]=out[i];return true;}}return false;}
  function day(seed,lv){const C=CFG[lv],r=rng(seed*59+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const T=layout(C,r),alive=T.map(()=>1),face=T.map(()=>-1);deal(T,alive,face,C.four,r);const pairs=T.length/2;
    return {lv,C,seed,T,face0:face,pairs,W:C.L[0][0]*2,H:C.L[0][1]*2,Z:C.L.length,rival:{name:NAMES[Math.floor(r()*NAMES.length)],time:Math.round((12+pairs*C.per)*(.95+r()*.1))}};}
  const start=D=>({alive:D.T.map(()=>1),face:D.face0.slice(),left:D.pairs,hist:[],pen:0,hints:0,shufs:0,n:0});
  const free=(D,st,i)=>!!st.alive[i]&&isFree(D.T,st.alive,i);
  function take(D,st,a,b){if(a===b||!free(D,st,a)||!free(D,st,b)||st.face[a]!==st.face[b])return false;st.alive[a]=st.alive[b]=0;st.left--;st.hist.push([a,b]);return true;}
  function undo(D,st){const h=st.hist.pop();if(!h)return null;st.alive[h[0]]=st.alive[h[1]]=1;st.left++;return h;}
  function move(D,st){const f=frees(D.T,st.alive),seen={};for(const i of f){const k=st.face[i];if(seen[k]!=null)return [seen[k],i];seen[k]=i;}return null;}
  /* no pair left: deal the remaining tiles again. If even that cannot be done (two tiles stacked), the top two are simply cleared. */
  function shuffle(D,st){const r=rng(D.seed*31+(++st.n)*977+st.left);st.shufs++;st.pen+=SHUF;st.hist=[];if(deal(D.T,st.alive,st.face,D.C.four,r))return {dealt:true};const ids=[];for(let i=0;i<D.T.length;i++)if(st.alive[i])ids.push(i);ids.sort((a,b)=>D.T[b].z-D.T[a].z);const a=ids[0],b=ids[1];st.face[b]=st.face[a];st.alive[a]=st.alive[b]=0;st.left--;return {cleared:[a,b]};}
  return {CFG,HINT,SHUF,day,start,free,take,undo,move,shuffle,frees,rng};
})();
if(typeof module!=='undefined')module.exports=TL;
