const GL=(function(){
  function parse(p){let id=0;return p.lanes.split('.').map(s=>[...s].map(ch=>{const up=ch<'a';return {id:id++,c:(up?ch.charCodeAt(0)-65:ch.charCodeAt(0)-97),s:up};}));}
  function swapCells(p,s){const W=p.W,H=p.H;if(s<(W-1)*H)return [s%(W-1),Math.floor(s/(W-1)),s%(W-1)+1,Math.floor(s/(W-1))];s-=(W-1)*H;return [s%W,Math.floor(s/W),s%W,Math.floor(s/W)+1];}
  function swapIndex(p,c,r,c2,r2){const W=p.W,H=p.H;if(r===r2){const a=Math.min(c,c2);return r*(W-1)+a;}const b=Math.min(r,r2);return (W-1)*H+b*W+c;}
  const at=(L,c,r)=>L[c][r];
  // find matched gems on the board part
  function matches(p,L){const W=p.W,H=p.H,m=new Set();
    for(let r=0;r<H;r++){let c=0;while(c<W){const g=at(L,c,r);let e=c+1;if(g)while(e<W&&at(L,e,r)&&at(L,e,r).c===g.c)e++;if(g&&e-c>=3)for(let k=c;k<e;k++)m.add(at(L,k,r).id);c=e;}}
    for(let c=0;c<W;c++){const top=Math.min(L[c].length,H);let r=0;while(r<top){const g=L[c][r];let e=r+1;while(e<top&&L[c][e].c===g.c)e++;if(e-r>=3)for(let k=r;k<e;k++)m.add(L[c][k].id);r=e;}}
    return m;}
  const clone=L=>L.map(a=>a.slice());
  // play one swap: returns null if illegal, else {L, stages:[{clear:Set, L}], stars}
  function play(p,L0,s){const [c,r,c2,r2]=swapCells(p,s);const L=clone(L0);const a=L[c][r],b=L[c2][r2];
    if(!a||!b||r>=p.H||r2>=p.H||a.c===b.c)return null;L[c][r]=b;L[c2][r2]=a;
    const stages=[{swap:true,L:clone(L)}];let stars=0,first=true;
    while(true){const m=matches(p,L);if(!m.size){if(first)return null;break;}first=false;
      for(let k=0;k<p.W;k++){const keep=[];for(let i=0;i<L[k].length;i++){const g=L[k][i];if(i<p.H&&m.has(g.id)){if(g.s)stars++;continue;}keep.push(g);}L[k]=keep;}
      stages.push({clear:m,L:clone(L)});}
    return {L,stages,stars};}
  const starsLeft=(p,L)=>{let n=0;for(const a of L)for(let i=0;i<Math.min(a.length,p.H);i++)if(a[i].s)n++;return n;};
  function state(p,mv){let L=parse(p),bad=false;for(const s of mv){const o=play(p,L,s);if(!o){bad=true;break;}L=o.L;}
    const left=starsLeft(p,L);return {L,left,used:mv.length,res:left===0?'win':mv.length>=p.N?'out':null,bad};}
  function legal(p,L){const o=[];const n=(p.W-1)*p.H+p.W*(p.H-1);for(let s=0;s<n;s++)if(play(p,L,s))o.push(s);return o;}
  function solve(p,mv,budget){const st=state(p,mv);if(!st.left)return [];let nodes=0;const cap=budget||200000;
    function dfs(L,d){if(++nodes>cap)throw 0;if(!starsLeft(p,L))return [];if(!d)return null;const n=(p.W-1)*p.H+p.W*(p.H-1);
      for(let s=0;s<n;s++){const o=play(p,L,s);if(!o)continue;const r=dfs(o.L,d-1);if(r)return [s].concat(r);}return null;}
    try{for(let d=1;d<=p.N-mv.length;d++){const r=dfs(st.L,d);if(r)return r;}}catch(e){return undefined;}return null;}
  return {parse,swapCells,swapIndex,play,state,legal,solve,starsLeft,matches};})();
module.exports=GL;
