const fs=require('fs');const html=fs.readFileSync('/home/claude/kiwisart-website/wordfall/index.html','utf8');
const a=html.indexOf('const WF=(function(){'),b=html.indexOf("if(typeof module!=='undefined')module.exports=WF;",a);
const m={exports:{}};new Function('module',html.slice(a,b)+';module.exports=WF;')(m);const WF=m.exports;const S=WF.dict();
let n=0,bad=[];const ok=(c,msg)=>{n++;if(!c)bad.push(msg);};
const J='vkvkvk';   // filler that spells nothing
for(const lv of ['easy','medium','hard','insane']){const D=WF.day(20261230,lv),H=D.H,W=WF.W;
  const empty=()=>[...Array(W)].map(()=>[]);
  const words=['cat','owl','sun','tree','bird','stone','plant','garden','bridge'].filter(w=>w.length<=W);
  // rows: every row, every start column, junk on both sides and junk underneath
  for(const w of words)for(let r=0;r<H;r++)for(let c0=0;c0+w.length<=W;c0++){const g=empty();for(let c=0;c<W;c++){for(let k=0;k<r;k++)g[c].push(J[(c+k)%2===0?0:1]);}
      // filler rows must not spell anything: alternate v/k by column parity per row
      for(let c=0;c<W;c++){const ch=c>=c0&&c<c0+w.length?w[c-c0]:null;if(ch)g[c].push(ch);}
      const f=WF.find(D,g);ok(f&&f.w===w&&f.cells.length===w.length&&f.cells.every(([c,rr],i)=>c===c0+i&&rr===r),lv+' row '+r+' col '+c0+' '+w+' -> '+(f&&f.w));
      // the same letters right to left must not count
      const g2=empty();for(let c=0;c<W;c++){for(let k=0;k<r;k++)g2[c].push(J[(c+k)%2===0?0:1]);const ch=c>=c0&&c<c0+w.length?w[w.length-1-(c-c0)]:null;if(ch)g2[c].push(ch);}
      const f2=WF.find(D,g2);const rev=w.split('').reverse().join('');ok(!f2||f2.w!==w,lv+' reversed row counted '+w);}
  // columns: every column, word read from the top down, any height of filler under it
  for(const w of ['cat','owl','hen','tree','bird','stone','plant','garden','bridge','thunder'].filter(w=>w.length<=H))for(let c=0;c<W;c++)for(let base=0;base+w.length<=H;base++){
      // filler under the word must not join onto it in either direction, so try a few fillers
      let down=false,up=false;for(const [p,q] of [['v','k'],['k','v'],['w','v'],['h','v'],['f','k'],['y','v'],['v','v'],['b','v'],['g','g'],['d','d'],['m','m'],['p','p'],['r','r'],['g','v'],['d','k']]){
        const g=empty();for(let k=0;k<base;k++)g[c].push(k%2?q:p);for(let i=w.length-1;i>=0;i--)g[c].push(w[i]);
        const f=WF.find(D,g);if(f&&f.w===w&&f.cells[0][1]===base+w.length-1&&f.cells[w.length-1][1]===base)down=true;
        const g2=empty();for(let k=0;k<base;k++)g2[c].push(k%2?q:p);for(let i=0;i<w.length;i++)g2[c].push(w[i]);
        const f2=WF.find(D,g2);if(f2&&f2.w===w&&f2.cells[0][1]===base&&f2.cells[w.length-1][1]===base+w.length-1)up=true;}
      ok(down,lv+' column top-down '+c+' base '+base+' '+w);ok(up,lv+' column bottom-up '+c+' base '+base+' '+w);}
  // a gap splits a row
  {const g=empty();g[0].push('c');g[1].push('a');g[3].push('t');ok(!WF.find(D,g),lv+' gap ignored');}
  // the longest word wins, and a chain scores double
  {const g=empty();'plants'.split('').forEach((ch,i)=>g[i].push(ch));const f=WF.find(D,g);ok(f&&f.w==='plants',lv+' longest '+(f&&f.w));}
  {const D2=Object.assign({},D,{seq:['t'],N:1});const st=WF.start(D2);st.g=[['c','o'],['a','w'],[],[],[],[]];st.g[2]=[];st.g[2].push();/* row0: c a _ ; row1: o w _ */
   const D3=Object.assign({},D,{seq:['t','l'],N:2});const s3=WF.start(D3);s3.g=[['c','o'],['a','w'],[],[],[],[]];const r1=WF.place(D3,s3,2);ok(r1.steps.length===1&&r1.steps[0].word==='cat'&&s3.score===90,lv+' place cat '+JSON.stringify(r1.steps.map(x=>x.word))+s3.score);
   const r2=WF.place(D3,s3,2);ok(r2.steps.length===1&&r2.steps[0].word==='owl'&&s3.score===180,lv+' then owl (dropped a row) '+JSON.stringify(r2.steps.map(x=>x.word))+s3.score);}
  {const D3=Object.assign({},D,{seq:['t'],N:1});const s3=WF.start(D3);s3.g=[['s','c'],['u','a'],['n'],[],[],[]];/* row0 s u n would already be clear; build: row0 = s u n? use chain: row1 c a t clears, nothing below */
   s3.g=[['d','c'],['o','a'],['v','k'],['g'],[],[]];s3.g[2]=['v'];const r=WF.place(D3,s3,2);ok(r.steps.length===1&&r.steps[0].word==='cat',lv+' chain setup '+JSON.stringify(r.steps.map(x=>x.word)));}
}
// every word in the list is findable in a row and in a column (as long as it fits)
{const D=WF.day(20261230,'easy');let miss=0,cnt=0;for(const w of S){if(w.length<=WF.W){cnt++;const g=[...Array(WF.W)].map(()=>[]);for(let i=0;i<w.length;i++)g[i].push(w[i]);const f=WF.find(D,g);if(!f||f.w.length<w.length)miss++;}
   if(w.length<=D.H){cnt+=2;const g=[...Array(WF.W)].map(()=>[]);for(let i=w.length-1;i>=0;i--)g[0].push(w[i]);const f=WF.find(D,g);if(!f||f.w.length<w.length)miss++;const g2=[...Array(WF.W)].map(()=>[]);for(let i=0;i<w.length;i++)g2[0].push(w[i]);const f2=WF.find(D,g2);if(!f2||f2.w.length<w.length)miss++;}}
 ok(miss===0,'list words not found: '+miss);console.log('list words laid out and found:',cnt,'missed',miss);}
// letters that can fall vs letters in the list
{const can=new Set('eaioutnrsldgbcmphfwykv');let dead=0;for(const w of S)if([...w].some(ch=>!can.has(ch)))dead++;console.log('words in the list that can never be spelled (letter never falls):',dead,'of',S.size);}
console.log('checks',n,'failed',bad.length,bad.slice(0,8));
