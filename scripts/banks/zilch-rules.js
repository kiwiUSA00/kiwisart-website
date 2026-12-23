const ZL=(function(){
  const memo=new Map();
  // best score using ALL of these dice (or -1 if some die can't score); counts c[1..6]
  function scoreC(c){const k=c.join();if(memo.has(k))return memo.get(k);let n=c.reduce((a,b)=>a+b,0),best=-1;
    if(!n)best=0;else{
      if(n===6&&c.slice(1).every(x=>x===1))best=Math.max(best,1500);
      if(n===6&&c.slice(1).filter(x=>x===2).length===3)best=Math.max(best,750);
      for(let f=1;f<=6;f++){if(c[f]>=3){for(let m=3;m<=c[f];m++){const b=(f===1?1000:f*100)*(m-2);const d=c.slice();d[f]-=m;const r=scoreC(d);if(r>=0)best=Math.max(best,b+r);}}}
      if(c[1]){const d=c.slice();d[1]--;const r=scoreC(d);if(r>=0)best=Math.max(best,100+r);}
      if(c[5]){const d=c.slice();d[5]--;const r=scoreC(d);if(r>=0)best=Math.max(best,50+r);}}
    memo.set(k,best);return best;}
  const counts=ds=>{const c=[0,0,0,0,0,0,0];ds.forEach(d=>c[d]++);return c;};
  const score=ds=>scoreC(counts(ds));
  // distinct keepable choices from a throw: [{keep:[indices],pts}]
  function keeps(ds){const out=new Map(),n=ds.length;for(let m=1;m<(1<<n);m++){const idx=[];for(let i=0;i<n;i++)if(m>>i&1)idx.push(i);
      const v=idx.map(i=>ds[i]),s=score(v);if(s>0){const k=v.slice().sort().join();if(!out.has(k)||out.get(k).pts<s)out.set(k,{keep:idx,pts:s});}}
    return [...out.values()];}
  const KM=new Map();function keepsM(ds){const k=ds.join('');if(!KM.has(k))KM.set(k,keeps(ds));return KM.get(k);}
  // expected-best total from a state when some dice are hidden (hid[i]=1: face down until thrown; each face 1 in 6).
  // V(p,a,acc,t) -> {v, act}; act = ['b'] or ['t',k]. bestKeep(...) picks the keep once the dice are seen.
  function solver(line,T,hid){hid=hid||line.map(()=>0);const M=new Map();
    function after(p,a,acc,t,k,ds){const K=keepsM(ds);if(!K.length)return {v:V(p+k,6,0,t-1).v,keep:null};let b=null;
      for(const o of K){const na=a-o.keep.length||6,v=V(p+k,na,acc+o.pts,t).v;if(!b||v>b.v)b={v,keep:o.keep};}return b;}
    function V(p,a,acc,t){if(t<=0)return {v:0};const key=((p*8+a)*2000+acc/50)*8+t;const m=M.get(key);if(m)return m;
      let best={v:-1};if(acc>0)best={v:acc+V(p,6,0,t-1).v,act:['b']};
      for(let k=1;k<=Math.min(a,line.length-p);k++){const hi=[];for(let i=0;i<k;i++)if(hid[p+i])hi.push(i);const base=line.slice(p,p+k);let ev=0;
        const n=Math.pow(6,hi.length);for(let c=0;c<n;c++){const ds=base.slice();let x=c;for(const i of hi){ds[i]=x%6+1;x=Math.floor(x/6);}ev+=after(p,a,acc,t,k,ds).v;}
        ev/=n;if(ev>best.v)best={v:ev,act:['t',k]};}
      if(best.v<0)best={v:acc,act:acc>0?['b']:null};M.set(key,best);return best;}
    V.after=after;return V;}
  // play the smart policy on the real dice: returns {total, acts:[['b']|['t',k,keep]]}
  function smart(line,T,hid){const V=solver(line,T,hid);let p=0,a=6,acc=0,t=T,tot=0;const acts=[];
    for(let g=0;g<300&&t>0;g++){const r=V(p,a,acc,t);if(!r||!r.act)break;
      if(r.act[0]==='b'){acts.push(['b']);tot+=acc;acc=0;a=6;t--;continue;}
      const k=r.act[1],ds=line.slice(p,p+k),b=V.after(p,a,acc,t,k,ds);
      if(!b.keep){acts.push(['t',k,[]]);p+=k;acc=0;a=6;t--;continue;}
      acts.push(['t',k,b.keep]);acc+=score(b.keep.map(i=>ds[i]));a=a-b.keep.length||6;p+=k;}
    return {total:tot,acts,V};}
  function bestLine(line,T){const r=smart(line,T,null);return {v:r.total,acts:r.acts,V:r.V};}
  return {score,keeps,solver,smart,bestLine,counts};})();
module.exports=ZL;
