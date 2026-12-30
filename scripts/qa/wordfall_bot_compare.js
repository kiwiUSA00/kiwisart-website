const fs=require('fs');const src=fs.readFileSync('/home/claude/kiwisart-website/scripts/sports3d/wordfall/rules.src.js','utf8');
const html=fs.readFileSync('/home/claude/kiwisart-website/wordfall/index.html','utf8');
const OLD=/const WORDS="([^"]*)"/.exec(html)[1],NEW=fs.readFileSync('/tmp/wf/wf_new.txt','utf8');
function load(words){const code=src.replace(/const WORDS=[^;]*;|\/\*WORDS\*\/[^;]*;/,'const WORDS='+JSON.stringify(words)+';');const m={exports:{}};new Function('module',code.includes('const WORDS=')?code:('const WORDS='+JSON.stringify(words)+';'+code))(m);return m.exports;}
function bot(WF,seed,lv,look){const D=WF.day(seed,lv);const st=WF.start(D);const clone=s=>({g:s.g.map(c=>c.slice()),idx:s.idx,hold:s.hold,held:s.held,score:s.score,words:s.words.slice(),best:s.best,maxCombo:s.maxCombo,over:s.over,full:s.full});
  while(!st.over){let best=null;for(let c=0;c<WF.W;c++){if(!WF.canPlace(D,st,c))continue;const D2=Object.assign({},D,{seq:D.seq.slice()});const s2=clone(st);WF.place(D2,s2,c);let v=s2.score-st.score;
      if(look&&!s2.over){let b2=0;for(let c2=0;c2<WF.W;c2++){if(!WF.canPlace(D2,s2,c2))continue;const D3=Object.assign({},D2,{seq:D2.seq.slice()});const s3=clone(s2);WF.place(D3,s3,c2);b2=Math.max(b2,s3.score-s2.score);}v+=b2*.9;}
      v-=s2.g[c].length*2;if(!best||v>best.v)best={v,c};}
    if(!best)break;WF.place(D,st,best.c);}
  return st;}
for(const [nm,words] of [['old',OLD],['new',NEW]]){const WF=load(words);const out=[];for(const lv of ['easy','medium','hard','insane']){let a=0,b=0,w3=0,nw=0,full=0;const n=40;for(let d=0;d<n;d++){const s1=bot(WF,20261206+30+d,lv,false),s2=bot(WF,20261206+30+d,lv,true);a+=s1.score;b+=s2.score;nw+=s2.words.length;w3+=s2.words.filter(x=>x.length===3).length;full+=s2.full?1:0;}
  out.push(lv+': greedy '+Math.round(a/n)+', look-ahead '+Math.round(b/n)+', words/run '+(nw/n).toFixed(1)+' (3-letter '+(w3/n).toFixed(1)+'), filled up '+full+'/'+n+', target '+WF.CFG[lv].target);}
 console.log(nm,'\n  '+out.join('\n  '));}
