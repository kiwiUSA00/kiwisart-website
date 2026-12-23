const HP=(function(){
  const D=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],BC={};
  function board(n){if(BC[n])return BC[n];const cells=[],ix=new Map();
    for(let q=-2*n;q<=2*n;q++)for(let r=-2*n;r<=2*n;r++){const s=-q-r;const t1=q>=-n&&r>=-n&&s>=-n,t2=q<=n&&r<=n&&s<=n;if(t1||t2){ix.set(q+','+r,cells.length);cells.push([q,r]);}}
    const nb=cells.map(([q,r])=>D.map(([a,b])=>{const k=ix.get((q+a)+','+(r+b));return k===undefined?-1:k;}));
    const start=[],goal=[],hex=[];cells.forEach(([q,r],i)=>{if(r>n)start.push(i);else if(r<-n)goal.push(i);const s=-q-r;if(Math.abs(q)<=n&&Math.abs(r)<=n&&Math.abs(s)<=n)hex.push(i);});
    const isGoal=new Uint8Array(cells.length);goal.forEach(i=>isGoal[i]=1);
    // best possible depth score of the goal point, for the heuristic
    const gr=goal.map(i=>cells[i][1]).sort((a,b)=>a-b);
    return BC[n]={n,cells,ix,nb,start,goal,hex,isGoal,gr};}
  // every destination for the marble at `from`: Map dest -> path [from,...,dest]; occ: Uint8Array 0 empty, 1 yours, 2 grey
  function dests(B,occ,from){const out=new Map(),o=occ[from];occ[from]=0;
    for(let d=0;d<6;d++){const t=B.nb[from][d];if(t>=0&&!occ[t])out.set(t,[from,t]);}
    const par=new Map([[from,-1]]),q=[from];
    while(q.length){const c=q.shift();for(let d=0;d<6;d++){const m=B.nb[c][d];if(m<0||!occ[m])continue;const t=B.nb[m][d];if(t<0||occ[t]||par.has(t))continue;par.set(t,c);q.push(t);
        if(!out.has(t)||out.get(t).length>2){const p=[t];let x=c;while(x!==-1){p.push(x);x=par.get(x);}p.reverse();if(!out.has(t))out.set(t,p);}}}
    occ[from]=o;out.delete(from);return out;}
  function occOf(B,mine,grey){const o=new Uint8Array(B.cells.length);for(const i of grey)o[i]=2;for(const i of mine)o[i]=1;return o;}
  function done(B,mine){return mine.every(i=>B.isGoal[i]);}
  // heuristic: how far the marbles still have to climb, plus a pull toward the middle line
  function hval(B,mine){const rs=mine.map(i=>B.cells[i][1]).sort((a,b)=>a-b);let h=0;for(let k=0;k<rs.length;k++)h+=Math.max(0,rs[k]-B.gr[k]);
    let w=0;for(const i of mine){const [q,r]=B.cells[i];w+=Math.abs(q+r/2);}return h+0.15*w;}
  function apply(mine,from,to){return mine.map(i=>i===from?to:i);}
  // beam search for a short way home; returns list of [from,to] (or null)
  function solve(B,mine0,grey,beam,maxd){beam=beam||200;maxd=maxd||80;let lay=[{m:mine0.slice().sort((a,b)=>a-b),path:[]}];const seen=new Set([lay[0].m.join()]);
    for(let d=0;d<maxd;d++){const nx=[];
      for(const st of lay){const occ=occOf(B,st.m,grey);
        for(const f of st.m){for(const [t] of dests(B,occ,f)){const m=apply(st.m,f,t).sort((a,b)=>a-b),k=m.join();if(seen.has(k))continue;seen.add(k);
            const p=st.path.concat([[f,t]]);if(done(B,m))return p;nx.push({m,path:p,h:hval(B,m)});}}}
      if(!nx.length)return null;nx.sort((a,b)=>a.h-b.h);lay=nx.slice(0,beam);}
    return null;}
  return {board,dests,occOf,done,hval,apply,solve,D};})();module.exports=HP;
