const GM=(function(){
  const cp=a=>a.slice();
  const wHome=w=>{for(let p=7;p<=25;p++)if(w[p])return false;return true;};
  const kHome=k=>{for(let p=0;p<=18;p++)if(k[p])return false;return true;};
  // one white move with die d from point f. returns null if illegal, else {f,t,hit}
  function wMove(w,k,f,d){
    if(!w[f])return null;
    if(w[25]&&f!==25)return null;
    if(f===25){const t=25-d;if(k[t]>=2)return null;return {f,t,hit:k[t]===1};}
    const t=f-d;
    if(t>=1){if(k[t]>=2)return null;return {f,t,hit:k[t]===1};}
    if(!wHome(w))return null;
    if(t===0)return {f,t:0,hit:false};
    for(let p=f+1;p<=6;p++)if(w[p])return null;     // overshoot only from the highest point
    return {f,t:0,hit:false};
  }
  function kMove(w,k,f,d){
    if(!k[f])return null;
    if(k[0]&&f!==0)return null;
    if(f===0){const t=d;if(w[t]>=2)return null;return {f,t,hit:w[t]===1};}
    const t=f+d;
    if(t<=24){if(w[t]>=2)return null;return {f,t,hit:w[t]===1};}
    if(!kHome(k))return null;
    if(t===25)return {f,t:25,hit:false};
    for(let p=f-1;p>=19;p--)if(k[p])return null;
    return {f,t:25,hit:false};
  }
  function wApply(w,k,m){w[m.f]--;w[m.t]++;if(m.hit){k[m.t]--;k[0]++;}}
  function kApply(w,k,m){k[m.f]--;k[m.t]++;if(m.hit){w[m.t]--;w[25]++;}}
  function wList(w,k,d){const o=[];for(let f=25;f>=1;f--){const m=wMove(w,k,f,d);if(m)o.push(m);}return o;}
  function kList(w,k,d){const o=[];for(let f=0;f<=24;f++){const m=kMove(w,k,f,d);if(m)o.push(m);}return o;}
  const dice=r=>r[0]===r[1]?[r[0],r[0],r[0],r[0]]:[Math.max(r[0],r[1]),Math.min(r[0],r[1])];
  // black's whole turn, in place. returns the moves made
  function botTurn(w,k,r){const out=[];
    for(const d of dice(r)){const L=kList(w,k,d);if(!L.length)continue;
      const h=L.filter(m=>m.hit);const m=h.length?h[0]:L[0];  // lists run back-most first
      kApply(w,k,m);out.push(Object.assign({d},m));if(k[25]===total(k))break;}
    return out;}
  const total=a=>{let s=0;for(let i=0;i<26;i++)s+=a[i];return s;};
  const keyOf=(w,k)=>w.join(',')+'/'+k.join(',');
  // every distinct end position white can reach this turn: [{w,k,moves}]
  function wTurns(w0,k0,r){return wTurnsD(w0,k0,dice(r));}
  function wTurnsD(w0,k0,D){const res=new Map();
    const n0=total(w0);
    function rec(w,k,left,moves){
      if(w[0]===n0||!left.length){const kk=keyOf(w,k);if(!res.has(kk))res.set(kk,{w:cp(w),k:cp(k),moves:moves.slice()});return;}
      const tried=new Set();let any=false;
      for(let i=0;i<left.length;i++){const d=left[i];if(tried.has(d))continue;tried.add(d);
        const L=wList(w,k,d);if(!L.length)continue;any=true;
        const rest=left.slice(0,i).concat(left.slice(i+1));
        for(const m of L){const w2=cp(w),k2=cp(k);wApply(w2,k2,m);moves.push(Object.assign({d},m));rec(w2,k2,rest,moves);moves.pop();}}
      if(!any){const kk=keyOf(w,k);if(!res.has(kk))res.set(kk,{w:cp(w),k:cp(k),moves:moves.slice()});}
    }
    rec(w0,k0,D,[]);return [...res.values()];}
  const pips=(w,k)=>{let a=0,b=0;for(let p=1;p<=25;p++)a+=w[p]*p;for(let p=0;p<=24;p++)b+=k[p]*(25-p);return [a,b];};
  // can white still win from here, with white to roll R[ti]? memo of losing states. returns winning move line or null
  function solve(w,k,R,ti,memo,budget){
    budget=budget||{n:5e6};memo=memo||new Map();
    const nw=total(w),nk=total(k);
    const CAP=[];CAP[R.length]=CAP[R.length+1]=0;for(let t=R.length-1;t>=0;t--)CAP[t]=(t%2===ti%2?(R[t][0]===R[t][1]?4*R[t][0]:R[t][0]+R[t][1]):0)+CAP[t+1];
    function rec(w,k,ti){
      if(budget.n--<=0)return null;
      if(ti>=R.length)return null;
      if(pips(w,k)[0]>CAP[ti])return null;
      const kk=ti+'|'+keyOf(w,k);if(memo.has(kk))return null;
      const opts=wTurns(w,k,R[ti]);
      // try positions that look best first: fewest white pips, most black pips
      opts.sort((a,b)=>{const pa=pips(a.w,a.k),pb=pips(b.w,b.k);return (pa[0]-pa[1])-(pb[0]-pb[1]);});
      for(const o of opts){
        if(o.w[0]===nw)return [o.moves];
        if(ti+1>=R.length)continue;
        const w2=cp(o.w),k2=cp(o.k);botTurn(w2,k2,R[ti+1]);
        if(k2[25]===nk)continue;
        const r=rec(w2,k2,ti+2);if(r)return [o.moves].concat(r);
      }
      memo.set(kk,1);return null;}
    return rec(w,k,ti);}
  return {wTurnsD,wMove,kMove,wApply,kApply,wList,kList,dice,botTurn,wTurns,solve,pips,total,keyOf,wHome,kHome};})();
module.exports=GM;
