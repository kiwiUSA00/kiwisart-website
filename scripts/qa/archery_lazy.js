// Archery: an archer who never moves the sight off the gold (ignores the wind), one who also looses at any moment, and one who aims off for the wind.
// usage: node archery_lazy.js [days] [json: {"SIG":{"easy":1.0},"easy":{"wind":3}}]
const fs=require('fs');let src=fs.readFileSync(__dirname+'/../sports3d/archery/rules.js','utf8');const cfg=process.argv[3]?JSON.parse(process.argv[3]):{};
if(cfg.SIG)src=src.replace(/SIG=\{[^}]*\}/,'SIG='+JSON.stringify(Object.assign({easy:1.15,medium:1.35,hard:1.8,insane:2.45},cfg.SIG)));
const m={exports:{}};new Function('module',src)(m);const AR=m.exports;for(const lv of ['easy','medium','hard','insane'])if(cfg[lv])Object.assign(AR.CFG[lv],cfg[lv]);
const N=+process.argv[2]||200;
for(const lv of ['easy','medium','hard','insane']){let w={still:0,any:0,wind:0,rough:0},s={still:0,any:0,wind:0,rough:0,riv:0};
  for(let d=0;d<N;d++){const D=AR.day(20261206+24+d,lv),R=AR.rival(D),r=AR.rng(d*71+9);const off=-AR.drift(D,0)/D.gust[0];
    const play=(ax,hf)=>{let t=0;for(let k=0;k<AR.N;k++)t+=AR.shot(D,ax(k),0,3.1+k*7.3,hf(),k).v;return t;};
    const a={still:play(()=>0,()=>1.75),any:play(()=>0,()=>.3+r()*3.4),wind:play(()=>off,()=>1.75),rough:play(()=>off*(.5+r()),()=>1.1+r()*1.3)};
    for(const k in a){w[k]+=a[k]>R.total;s[k]+=a[k];}s.riv+=R.total;}
  const f=k=>k+' '+(s[k]/N).toFixed(0)+' ('+Math.round(100*w[k]/N)+'%)';
  console.log(lv,'rival avg',(s.riv/N).toFixed(0),'| on the gold, steady hold:',f('still'),'| on the gold, any moment:',f('any'),'| aims off for wind roughly:',f('rough'),'| exactly:',f('wind'));}
