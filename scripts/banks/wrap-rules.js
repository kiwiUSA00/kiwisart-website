const WR=(function(){
  function apply(n,g,m){const [k,i]=m;const h=g.slice();
    if(k===4){if(h[i]!=='.')return null;h[i]='X';return h;}
    for(let j=0;j<n;j++){
      if(k===0)h[i*n+j]=g[i*n+(j+1)%n];else if(k===1)h[i*n+j]=g[i*n+(j-1+n)%n];
      else if(k===2)h[j*n+i]=g[((j+1)%n)*n+i];else h[j*n+i]=g[((j-1+n)%n)*n+i];}
    return h;}
  const D=[[0,1],[1,0],[1,1],[1,-1]];
  function win(n,L,g){for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const [a,b]of D){const cells=[];
      for(let t=0;t<L;t++){const rr=r+a*t,cc=c+b*t;if(rr<0||rr>=n||cc<0||cc>=n||g[rr*n+cc]!=='X')break;cells.push(rr*n+cc);}
      if(cells.length===L)return cells;}return null;}
  function state(p,mv){let g=p.g.split(''),s=p.s,bad=false;
    for(const m of mv){if(m[0]===4){if(s<=0){bad=true;break;}s--;}const h=apply(p.n,g,m);if(!h){bad=true;break;}g=h;}
    const line=win(p.n,p.L,g),left=p.N-mv.length;
    return {g,s,line,left,res:line?'win':left<=0?'out':null,bad};}
  function moves(n,g,s){const o=[];for(let k=0;k<4;k++)for(let i=0;i<n;i++)o.push([k,i]);if(s>0)for(let c=0;c<n*n;c++)if(g[c]==='.')o.push([4,c]);return o;}
  // shortest win from here within the moves left (iterative deepening), or null
  function solve(p,mv,budget){const st=state(p,mv);if(st.line)return [];let nodes=0;const cap=budget||400000;
    const nx=g=>g.reduce((a,c)=>a+(c==='X'),0);
    function dfs(g,s,d,pk,pi){if(++nodes>cap)throw 0;if(win(p.n,p.L,g))return [];if(!d||nx(g)+s<p.L)return null;
      for(const m of moves(p.n,g,s)){const [k,i]=m;
        if(pk>=0&&pk<4&&k<4){if((pk^1)===k&&pi===i)continue;if((pk>>1)===(k>>1)&&i<pi)continue;if(pk===k&&pi===i&&p.n===3)continue;}
        if(pk===4&&k===4&&i<pi)continue;
        const r=dfs(apply(p.n,g,m),k===4?s-1:s,d-1,k,i);if(r)return [m].concat(r);}
      return null;}
    try{for(let d=1;d<=st.left;d++){const r=dfs(st.g,st.s,d,-1,-1);if(r)return r;}}catch(e){return undefined;}
    return null;}
  return {apply,win,state,moves,solve};})();
module.exports=WR;
