const fs=require('fs'),L=require('./lists.json'),f=require('subtlex-word-frequencies'),m=new Map();f.forEach(x=>{const k=x.word.toLowerCase();m.set(k,(m.get(k)||0)+x.count);});
const REQ=[...new Set([...L.core,...L.mid.filter(w=>(m.get(w)||0)>=30),...L.also.filter(w=>(m.get(w)||0)>=30)])].sort();
const rs=new Set(REQ),BON=[...new Set([...L.mid,...L.also])].filter(w=>!rs.has(w)).sort();
console.log('required',REQ.length,'bonus',BON.length,'bytes',REQ.join(' ').length+BON.join(' ').length);
const mask=w=>{let b=0;for(const c of w)b|=1<<(c.charCodeAt(0)-97);return b;},pc=b=>{let n=0;while(b){n+=b&1;b>>>=1;}return n;};
const RM=REQ.map(w=>[w,mask(w)]),BM=BON.map(w=>[w,mask(w)]);
const pts=(w,full)=>(w.length===4?1:w.length)+(full?7:0);
const sets=new Map();RM.forEach(([w,b])=>{if(pc(b)===7){if(!sets.has(b))sets.set(b,[]);sets.get(b).push(w);}});
console.log('letter sets with a common pangram',sets.size);
const cand=[];
for(const [b,pg] of sets){const sub=RM.filter(([w,x])=>(x&~b)===0);const letters=[...Array(26).keys()].filter(i=>b>>i&1);
  for(const c of letters){const ans=sub.filter(([w,x])=>x>>c&1);const n=ans.length;if(n<12||n>60)continue;const pgs=ans.filter(([w,x])=>x===b).length;if(!pgs)continue;
    const max=ans.reduce((a,[w,x])=>a+pts(w,x===b),0);const ing=ans.filter(([w])=>/ing$|ed$/.test(w)).length/n;if(ing>.45)continue;
    const bon=BM.filter(([w,x])=>(x&~b)===0&&(x>>c&1)).length;const L7=letters.map(i=>String.fromCharCode(97+i)).join('');
    cand.push({b,c:String.fromCharCode(97+c),L7,n,max,pgs,bon,vow:[...L7].filter(ch=>'aeiou'.includes(ch)).length});}}
console.log('candidates',cand.length,'distinct sets',new Set(cand.map(c=>c.b)).size);
const hist={};cand.forEach(c=>{const k=Math.floor(c.n/6)*6;hist[k]=(hist[k]||0)+1;});console.log(hist);
fs.writeFileSync('cand.json',JSON.stringify(cand));fs.writeFileSync('req.txt',REQ.join(' '));fs.writeFileSync('bon.txt',BON.join(' '));
